import initSqlJs from 'sql.js';
import wasm from 'sql.js/dist/sql-wasm.wasm?url';
import { executeFixture } from './sqlExecution';
self.onmessage = async ({ data }) => {
  try {
    const SQL = await initSqlJs({ locateFile: () => wasm });
    self.postMessage(executeFixture(SQL, data.challenge, data.sql));
  } catch {
    self.postMessage(null);
  }
};
