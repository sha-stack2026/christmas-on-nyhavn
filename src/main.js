import './styles.css';
import { parseJoinHash } from './sync.js';
import { bootHost } from './app.js';
import { bootController } from './controller.js';

const joinInfo = parseJoinHash();
if (joinInfo) {
  bootController(joinInfo);
} else {
  bootHost();
}
