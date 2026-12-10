/** Common scale formats: +10.31kg, 10.31kg, +123.456g */
import { SerialPort } from 'serialport';

/**
 * Parse serial text stream into complete packets.
 * Packets are delimited by the serial device terminator (normally CRLF / 0D 0A).
 * @see https://developer.chrome.com/docs/capabilities/serial#transform
 */
export class SerialPacketTransformer {
  private buffer = '';
  private onWaiting?: (buffer: string) => void;
  private timeoutHandle?: ReturnType<typeof setTimeout>;

  constructor(onWaiting?: (buffer: string) => void) {
    this.onWaiting = onWaiting;
  }

  transform(chunk: string, controller: TransformStreamDefaultController<string>) {
    this.buffer += chunk;
    this.drain(controller);
    if (this.buffer.length > 0) {
      this.scheduleTimeout(controller);
      this.onWaiting?.(this.buffer);
    } else {
      this.clearTimeout();
    }
  }

  flush(controller: TransformStreamDefaultController<string>) {
    this.clearTimeout();
    this.drain(controller);
    const tail = this.buffer.trim();
    if (tail) {
      controller.enqueue(tail);
    }
    this.buffer = '';
  }

  private scheduleTimeout(controller: TransformStreamDefaultController<string>) {
    this.clearTimeout();
    this.timeoutHandle = setTimeout(() => {
      this.timeoutHandle = undefined;
      const tail = this.buffer.trim();
      this.buffer = '';
      if (tail) {
        controller.enqueue(tail);
      }
    }, 1000);
  }

  private clearTimeout() {
    if (this.timeoutHandle !== undefined) {
      globalThis.clearTimeout(this.timeoutHandle);
      this.timeoutHandle = undefined;
    }
  }

  private drain(controller: TransformStreamDefaultController<string>) {
    let progress = true;
    while (progress && this.buffer.length > 0) {
      progress = false;

      if (this.tryDrainByDelimiter(controller)) {
        progress = true;
        continue;
      }
    }
  }

  private tryDrainByDelimiter(controller: TransformStreamDefaultController<string>) {
    const rn = this.buffer.indexOf('\r\n');
    const n = this.buffer.indexOf('\n');
    const r = this.buffer.indexOf('\r');
    const brace = this.buffer.indexOf('}');

    // 0D 0A is the scale's CRLF packet terminator. When 0D is the last byte
    // currently buffered, wait for the following 0A instead of cutting the
    // packet early at a partial terminator.
    if (r >= 0 && r === this.buffer.length - 1 && rn < 0 && n < 0) {
      return false;
    }

    const candidates = [rn >= 0 ? rn + 2 : -1, n >= 0 ? n + 1 : -1, r >= 0 ? r + 1 : -1, brace >= 0 ? brace + 1 : -1].filter((idx) => idx >= 0);

    if (candidates.length === 0) {
      return false;
    }

    const end = Math.min(...candidates);
    const line = this.buffer.slice(0, end);
    this.buffer = this.buffer.slice(end);
    const trimmed = line.trim();
    if (trimmed) {
      controller.enqueue(trimmed);
    }
    return true;
  }
}

/** @deprecated use SerialPacketTransformer */
export const LineBreakTransformer = SerialPacketTransformer;

/** Set DTR/RTS after open; some USB serial scales need this to transmit. */
export async function applySerialPortSignals(serialPort: SerialPort, signals: { dataTerminalReady?: boolean; requestToSend?: boolean } = {}, logger?: { info: (msg: string, data?: unknown) => void; warn: (msg: string, data?: unknown) => void }) {
  if (typeof serialPort.setSignals !== 'function') {
    logger?.warn('setSignals not supported on this port');
    return;
  }

  const payload: SerialOutputSignals = {};
  if (signals.dataTerminalReady !== undefined) {
    payload.dataTerminalReady = signals.dataTerminalReady;
  }
  if (signals.requestToSend !== undefined) {
    payload.requestToSend = signals.requestToSend;
  }
  if (Object.keys(payload).length === 0) {
    payload.dataTerminalReady = true;
  }

  try {
    await serialPort.setSignals(payload);
    logger?.info('output signals set', payload);
  } catch (error) {
    logger?.warn('Failed to set serial port signals', error);
  }
}

/** @deprecated use applySerialPortSignals */
export async function enableSerialPortDtr(serialPort: SerialPort) {
  await applySerialPortSignals(serialPort, { dataTerminalReady: true });
}
