import { Transform } from 'stream';

class NdjsonStringifyTransform extends Transform {
  constructor() {
    super({ objectMode: true });
  }

  _transform(record, _encoding, callback) {
    this.push(`${JSON.stringify(record)}\n`);
    callback();
  }
}

export { NdjsonStringifyTransform };
