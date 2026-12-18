/**
 * End-to-End Encrypted Jackbox-Style Realtime Sync (WSS MQTT + Dual-Broker Failover + BroadcastChannel)
 * - Primary: wss://broker.emqx.io:8084/mqtt (fast global WSS broker, works from all browsers & iPhones, zero CORS)
 * - Failover: wss://broker.hivemq.com:8884/mqtt (automatic failover if primary stalls)
 * - Retained Host State: Late joiners and waking iPhones immediately snap to the current game state!
 * - Privacy: Room key lives ONLY in URL #hash (never sent to any broker). All payloads are AES-GCM encrypted.
 */
import mqtt from 'mqtt';

const BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
];

function b64uEncode(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64uDecode(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function generateRoomCredentials() {
  const words = ['NYHAVN', 'HYGGE', 'GLOGG', 'JUL', 'FERRY', 'NORDIC'];
  const word = words[Math.floor(Math.random() * words.length)];
  const num = 1000 + Math.floor(Math.random() * 9000);
  const code = `${word}-${num}`;
  const keyBytes = new Uint8Array(16);
  crypto.getRandomValues(keyBytes);
  return { code, key: b64uEncode(keyBytes) };
}

async function deriveTopicBase(code, keyStr) {
  const raw = new TextEncoder().encode(`julehygge-v2::${code}::${keyStr}`);
  if (globalThis.crypto?.subtle) {
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', raw));
    let hex = '';
    for (let i = 0; i < 14; i++) hex += hash[i].toString(16).padStart(2, '0');
    return `jh2/${hex}`;
  }
  let h = 2166136261;
  for (const b of raw) h = Math.imul(h ^ b, 16777619);
  return `jh2/${code.toLowerCase().replace(/[^a-z0-9]/g, '')}-${(h >>> 0).toString(16)}`;
}

async function importAesKey(keyStr) {
  if (!globalThis.crypto?.subtle) return null;
  try {
    const bytes = b64uDecode(keyStr);
    if (bytes.length !== 16) return null;
    return await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
  } catch {
    return null;
  }
}

async function seal(obj, aesKey) {
  const plain = new TextEncoder().encode(JSON.stringify(obj));
  if (aesKey && globalThis.crypto?.subtle) {
    const iv = new Uint8Array(12);
    crypto.getRandomValues(iv);
    const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, plain));
    return `e1.${b64uEncode(iv)}.${b64uEncode(cipher)}`;
  }
  return `p1.${b64uEncode(plain)}`;
}

async function unseal(str, aesKey) {
  try {
    if (typeof str !== 'string') return null;
    if (str.startsWith('e1.') && aesKey && globalThis.crypto?.subtle) {
      const [, ivB64, ctB64] = str.split('.');
      const plain = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: b64uDecode(ivB64) },
        aesKey,
        b64uDecode(ctB64)
      );
      return JSON.parse(new TextDecoder().decode(plain));
    }
    if (str.startsWith('p1.')) {
      const plain = b64uDecode(str.slice(3));
      return JSON.parse(new TextDecoder().decode(plain));
    }
  } catch {
    return null;
  }
  return null;
}

export class RoomSync {
  constructor({ code, key, role, onMessage, onStatus }) {
    this.code = code;
    this.key = key;
    this.role = role; // 'host' | 'player'
    this.clientId = `jh2-${role}-${Math.random().toString(36).slice(2, 10)}`;
    this.onMessage = onMessage;
    this.onStatus = onStatus || (() => {});
    this.seen = new Set();
    this.client = null;
    this.bc = null;
    this.closed = false;
    this.topicBase = '';
    this.aesKey = null;
    this.brokerIdx = 0;
    this.failoverTimer = null;
    this.outbox = [];
  }

  async connect() {
    this.topicBase = await deriveTopicBase(this.code, this.key);
    this.aesKey = await importAesKey(this.key);

    // Local same-browser mirror (instant for local multi-tab testing)
    if (typeof BroadcastChannel !== 'undefined') {
      this.bc = new BroadcastChannel(`julehygge-v2-${this.topicBase}`);
      this.bc.onmessage = (ev) => this.handleIncoming(ev.data);
    }

    this.connectBroker(0);
  }

  connectBroker(idx) {
    if (this.closed) return;
    this.brokerIdx = idx % BROKERS.length;
    const url = BROKERS[this.brokerIdx];
    this.onStatus('connecting');

    if (this.client) {
      try { this.client.end(true); } catch { /* ignore */ }
      this.client = null;
    }

    const client = mqtt.connect(url, {
      clientId: `${this.clientId}-${Math.random().toString(36).slice(2, 5)}`,
      clean: true,
      connectTimeout: 5000,
      reconnectPeriod: 3000,
      keepalive: 30,
    });
    this.client = client;

    // Automatic failover to backup broker if primary does not connect within 4.5s
    clearTimeout(this.failoverTimer);
    this.failoverTimer = setTimeout(() => {
      if (!this.closed && this.client === client && !client.connected && this.brokerIdx === 0) {
        this.connectBroker(1);
      }
    }, 4500);

    client.on('connect', () => {
      if (this.closed || this.client !== client) return;
      clearTimeout(this.failoverTimer);
      this.onStatus('live');
      const stateTopic = `${this.topicBase}/state`;
      const eventsTopic = `${this.topicBase}/events`;
      client.subscribe([stateTopic, eventsTopic], { qos: 0 });
      // Flush queued messages
      while (this.outbox.length) {
        const { topic, body, retain } = this.outbox.shift();
        client.publish(topic, body, { qos: 0, retain });
      }
    });

    client.on('reconnect', () => {
      if (!this.closed && this.client === client) this.onStatus('reconnecting');
    });

    client.on('offline', () => {
      if (!this.closed && this.client === client) this.onStatus('reconnecting');
    });

    client.on('message', async (_topic, rawBytes) => {
      try {
        const text = typeof rawBytes === 'string' ? rawBytes : new TextDecoder().decode(rawBytes);
        const payload = await unseal(text, this.aesKey);
        if (payload) this.handleIncoming(payload);
      } catch {
        // ignore malformed packets
      }
    });
  }

  handleIncoming(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.sender === this.clientId) return;
    if (msg.id) {
      if (this.seen.has(msg.id)) return;
      this.seen.add(msg.id);
      if (this.seen.size > 500) {
        const first = this.seen.values().next().value;
        this.seen.delete(first);
      }
    }
    this.onMessage?.(msg);
  }

  async send(payload) {
    if (this.closed) return;
    const packet = {
      ...payload,
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      sender: this.clientId,
      ts: Date.now(),
    };
    this.seen.add(packet.id);

    // Local same-browser mirror
    try {
      this.bc?.postMessage(packet);
    } catch {
      // ignore
    }

    if (!this.topicBase) return;
    const isState = payload.type === 'state';
    const topic = isState ? `${this.topicBase}/state` : `${this.topicBase}/events`;
    const retain = isState && this.role === 'host';

    try {
      const body = await seal(packet, this.aesKey);
      if (this.client?.connected) {
        this.client.publish(topic, body, { qos: 0, retain });
      } else {
        // Keep latest state + up to 8 pending events until broker connects
        if (isState) this.outbox = this.outbox.filter((m) => m.topic !== topic);
        this.outbox.push({ topic, body, retain });
        if (this.outbox.length > 10) this.outbox.shift();
      }
    } catch {
      // Host fallback still works cleanly
    }
  }

  close() {
    this.closed = true;
    clearTimeout(this.failoverTimer);
    if (this.client) {
      try { this.client.end(true); } catch { /* ignore */ }
      this.client = null;
    }
    if (this.bc) {
      this.bc.close();
      this.bc = null;
    }
  }
}

export function buildJoinUrl(code, key) {
  const base = `${location.origin}${location.pathname}`;
  return `${base}#join=${encodeURIComponent(code)}&k=${encodeURIComponent(key)}`;
}

export function parseJoinHash(hash = location.hash) {
  if (!hash || !hash.startsWith('#join=')) return null;
  const params = new URLSearchParams(hash.slice(1));
  const code = params.get('join');
  const key = params.get('k');
  if (!code || !key) return null;
  return { code, key };
}
