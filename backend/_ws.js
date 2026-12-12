/**
 * _ws.js —— 极简 WebSocket 客户端（仅够 CDP 用）
 * 姓名：sjs | 学号：24001011009 | 时间：2026-12-11 | 大模型：DeepSeek-V4.1-Flash
 *
 * 为什么手写：项目没装 ws 依赖，而 CDP 只需要最基础的文本帧收发，
 * 用 Node 自带 net 模块实现即可，不引入新依赖（符合项目「不装多余包」的约定）。
 */
'use strict';

const net = require('net');
const crypto = require('crypto');
const { EventEmitter } = require('events');

class MiniWS extends EventEmitter {
  constructor(url) {
    super();
    const m = url.match(/^ws:\/\/([^:/]+):(\d+)(\/.*)$/);
    if (!m) throw new Error('无法解析 WebSocket 地址: ' + url);

    this.host = m[1];
    this.port = Number(m[2]);
    this.path = m[3];
    this.buffer = Buffer.alloc(0);
    this.socket = null;
  }

  connect() {
    return new Promise((resolve, reject) => {
      const key = crypto.randomBytes(16).toString('base64');

      this.socket = net.connect(this.port, this.host, () => {
        this.socket.write(
          'GET ' + this.path + ' HTTP/1.1\r\n' +
          'Host: ' + this.host + ':' + this.port + '\r\n' +
          'Upgrade: websocket\r\n' +
          'Connection: Upgrade\r\n' +
          'Sec-WebSocket-Key: ' + key + '\r\n' +
          'Sec-WebSocket-Version: 13\r\n' +
          '\r\n'
        );
      });

      this.socket.on('data', (chunk) => {
        this.buffer = Buffer.concat([this.buffer, chunk]);

        if (!this.handshakeDone) {
          const end = this.buffer.indexOf('\r\n\r\n');
          if (end === -1) return;

          const head = this.buffer.slice(0, end).toString('latin1');
          if (!/101/.test(head.split('\r\n')[0])) {
            reject(new Error('握手失败: ' + head.split('\r\n')[0]));
            return;
          }

          this.handshakeDone = true;
          this.buffer = this.buffer.slice(end + 4);
          this.emit('open');
          resolve(this);
        }

        this._drain();
      });

      this.socket.on('error', reject);
      this.socket.on('close', () => this.emit('close'));
    });
  }

  _drain() {
    while (this.buffer.length >= 2) {
      const b1 = this.buffer[1];
      const masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f;
      let offset = 2;

      if (len === 126) {
        if (this.buffer.length < offset + 2) return;
        len = this.buffer.readUInt16BE(offset);
        offset += 2;
      } else if (len === 127) {
        if (this.buffer.length < offset + 8) return;
        len = Number(this.buffer.readBigUInt64BE(offset));
        offset += 8;
      }

      if (masked) {
        if (this.buffer.length < offset + 4) return;
        offset += 4;
      }

      if (this.buffer.length < offset + len) return;

      const payload = this.buffer.slice(offset, offset + len);
      this.buffer = this.buffer.slice(offset + len);

      const opcode = this.buffer.length >= 0 ? (this.buffer, 0) : 0; // eslint-disable-line no-unused-vars
      this.emit('message', payload.toString('utf8'));
    }
  }

  send(text) {
    const payload = Buffer.from(text, 'utf8');
    const len = payload.length;

    let header;
    if (len < 126) {
      header = Buffer.alloc(2);
      header[0] = 0x81;
      header[1] = 0x80 | len;
    } else if (len < 65536) {
      header = Buffer.alloc(4);
      header[0] = 0x81;
      header[1] = 0x80 | 126;
      header.writeUInt16BE(len, 2);
    } else {
      header = Buffer.alloc(10);
      header[0] = 0x81;
      header[1] = 0x80 | 127;
      header.writeBigUInt64BE(BigInt(len), 2);
    }

    const mask = crypto.randomBytes(4);
    const masked = Buffer.allocUnsafe(len);
    for (let i = 0; i < len; i += 1) masked[i] = payload[i] ^ mask[i % 4];

    this.socket.write(Buffer.concat([header, mask, masked]));
  }

  close() {
    try {
      this.socket.end();
    } catch (e) {
      /* 忽略 */
    }
  }
}

module.exports = MiniWS;
