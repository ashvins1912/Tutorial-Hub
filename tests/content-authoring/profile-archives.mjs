import assert from 'node:assert/strict';
import { archiveBytes, archiveLimit, archiveNameValid } from '../../shared/profileArchives.ts';
import { matchesArchive } from '../../server/routes/profileArchives.ts';

export async function exerciseArchives(base, persistent) {
  const zip = Buffer.from(
    'UEsDBBQAAAAAALCelV2GphA2BQAAAAUAAAAIAAAAZmlsZS50eHRoZWxsb1BLAQIUAxQAAAAAALCelV2GphA2BQAAAAUAAAAIAAAAAAAAAAAAAACAAQAAAABmaWxlLnR4dFBLBQYAAAAAAQABADYAAAArAAAAAAA=',
    'base64',
  );
  const tar = Buffer.alloc(2048);
  tar.write('notes.txt');
  tar.write('00000000005', 124);
  tar.write('        ', 148);
  tar.write('0', 156);
  tar.write('ustar', 257);
  tar.write(
    tar
      .reduce((a, b) => a + b, 0)
      .toString(8)
      .padStart(6, '0') + '\0 ',
    148,
  );
  tar.write('hello', 512);
  assert.ok(matchesArchive('project.ZIP', zip));
  assert.ok(matchesArchive('notes.tar', tar));
  assert.ok(!matchesArchive('project.zip', zip.subarray(0, -2)));
  assert.ok(!matchesArchive('notes.tar', zip));
  assert.ok(!archiveNameValid('../notes.tar'));
  const call = (path = '', user = 'first', method = 'GET', body, name = 'notes.zip') =>
    fetch(base + '/api/profile/files' + path, {
      method,
      body,
      headers: {
        Authorization: 'Bearer ' + user,
        'Content-Type': 'application/octet-stream',
        'X-Archive-Name': encodeURIComponent(name),
      },
    });
  const post = (body, name) => call('', 'first', 'POST', body, name);
  assert.equal((await call('', 'expired')).status, 401);
  if (!persistent) {
    assert.equal((await post(zip)).status, 503);
    return;
  }
  assert.equal((await post(zip, '../file.zip')).status, 400);
  assert.equal((await post(zip, 'notes.tar')).status, 415);
  assert.equal((await post(Buffer.alloc(archiveBytes + 1))).status, 413);
  const response = await post(zip, 'मेरी notes.zip');
  assert.equal(response.status, 201);
  const file = await response.json();
  assert.deepEqual(Object.keys(file).sort(), ['createdAt', 'id', 'name', 'size']);
  assert.deepEqual(await (await call()).json(), [file]);
  assert.deepEqual(await (await call('', 'second')).json(), []);
  const path = '/' + file.id;
  assert.equal((await call(path, 'second')).status, 404);
  assert.equal((await call(path, 'second', 'DELETE')).status, 404);
  const download = await call(path);
  assert.match(download.headers.get('content-disposition'), /^attachment/);
  assert.deepEqual(Buffer.from(await download.arrayBuffer()), zip);
  const uploads = await Promise.all(Array.from({ length: archiveLimit }, () => post(tar, 'notes.tar')));
  assert.equal(uploads.filter((r) => r.status === 201).length, archiveLimit - 1);
  assert.equal(uploads.filter((r) => r.status === 409).length, 1);
  assert.equal((await call(path, 'first', 'DELETE')).status, 204);
  assert.equal((await call(path)).status, 404);
  const newFile = await (await post(tar, 'notes.tar')).json();
  assert.equal((await call(path, 'first', 'DELETE')).status, 404);
  assert.deepEqual(Buffer.from(await (await call('/' + newFile.id)).arrayBuffer()), tar);
  for (const row of await (await call()).json())
    assert.equal((await call('/' + row.id, 'first', 'DELETE')).status, 204);
  assert.deepEqual(await (await call()).json(), []);
}
