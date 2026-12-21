import { useEffect, useState, useRef } from 'react';
import { Download, FileArchive, Trash2, Upload } from 'lucide-react';
import { apiFetchWithFreshSession } from '../../lib/apiFetch';
import {
  archiveBytes,
  archiveLimit,
  archiveNameValid,
  type ProfileArchive,
} from '../../../shared/profileArchives';

const endpoint = '/api/profile/files';
const button =
  'inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-600 px-3 py-2 text-sm font-medium disabled:opacity-50 hover:bg-slate-100 dark:hover:bg-slate-800';
const size = (n: number) =>
  n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KiB' : (n / 1048576).toFixed(2) + ' MiB';
async function request(path = '', init?: RequestInit) {
  const response = await apiFetchWithFreshSession(endpoint + path, init);
  if (!response.ok)
    throw Error((await response.json().catch(() => null))?.message || 'File request failed. Please refresh.');
  return response;
}
export function ProfileFiles() {
  const [files, setFiles] = useState<ProfileArchive[] | null>(null);
  const [busy, setBusy] = useState('Loading files…');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<File | null>(null);
  async function perform(label: string, action: () => Promise<void>, signal?: AbortSignal) {
    setError('');
    setMessage('');
    setBusy(label);
    try {
      await action();
    } catch (e) {
      if (!signal?.aborted) setError(e instanceof Error ? e.message : 'File request failed.');
    } finally {
      if (!signal?.aborted) setBusy('');
    }
  }
  function refresh(signal?: AbortSignal) {
    return perform(
      'Loading files…',
      async () => {
        const rows = await (await request('', { signal })).json();
        if (!signal?.aborted) setFiles(rows);
      },
      signal,
    );
  }
  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    return () => controller.abort();
  }, []);
  async function upload(file: File) {
    if (!archiveNameValid(file.name))
      throw Error('Select a ZIP or TAR with a simple filename up to 200 bytes.');
    if (!file.size || file.size > archiveBytes) throw Error('Choose a nonempty archive up to 12 MiB.');
    const row = await (
      await request('', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/octet-stream',
          'X-Archive-Name': encodeURIComponent(file.name),
        },
        body: file,
      })
    ).json();
    setFiles((rows) => [row, ...(rows ?? [])]);
    if (input.current) input.current.value = '';
    setSelected(null);
    setMessage('Uploaded ' + row.name);
  }
  async function download(file: ProfileArchive) {
    const blob = await (await request('/' + file.id)).blob();
    if (blob.size !== file.size) throw Error('Incomplete download. Please retry.');
    const link = document.createElement('a');
    link.download = file.name;
    link.href = URL.createObjectURL(blob);
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  return (
    <section
      aria-label="Private archives"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-4 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">
          My files{' '}
          {files && (
            <span className="text-sm font-normal">
              ({files.length}/{archiveLimit})
            </span>
          )}
        </h2>
        <button className={button} disabled={!!busy} onClick={() => void refresh()}>
          Refresh files
        </button>
      </div>
      <p className="text-sm">
        Private to your account. Upload any files packed in a ZIP or uncompressed TAR archive, up to 12 MiB
        each.
      </p>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-slate-400 p-4">
        <input
          aria-label="Choose ZIP or TAR archive"
          type="file"
          accept=".zip,.tar"
          className="min-w-0 max-w-full flex-1 basis-56 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-sky-100 file:text-sky-900 file:px-3 file:py-2"
          disabled={!!busy || !files || files.length >= archiveLimit}
          onChange={(e) => {
            setSelected(e.target.files?.[0] ?? null);
            setError('');
            setMessage('');
          }}
          ref={input}
        />
        <button
          className="inline-flex items-center gap-2 rounded-lg bg-sky-700 text-white px-4 py-2 text-sm font-semibold disabled:opacity-50"
          disabled={!!busy || !selected || !files || files.length >= archiveLimit}
          onClick={() => selected && void perform('Uploading…', () => upload(selected))}
        >
          <Upload size={16} />
          Upload
        </button>
      </div>
      {files && files.length >= archiveLimit && <p>Delete a file to free a slot.</p>}
      <p role="status" className="text-sm break-all">
        {busy || message}
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
      {files?.length === 0 && <p className="text-sm">No archives yet.</p>}
      <ul className="divide-y divide-slate-200 dark:divide-slate-700">
        {files?.map((file) => (
          <li key={file.id} className="flex flex-wrap items-center gap-3 py-3">
            <FileArchive size={20} aria-hidden="true" />
            <div className="min-w-0 flex-1 basis-48">
              <p className="break-all font-medium">{file.name}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {size(file.size)} · {new Date(file.createdAt).toLocaleString()}
              </p>
            </div>
            <button
              className={button}
              aria-label={'Download ' + file.name}
              disabled={!!busy}
              onClick={() => void perform('Downloading…', () => download(file))}
            >
              <Download size={15} />
              Download
            </button>
            <button
              className={button + ' text-red-700 dark:text-red-300'}
              aria-label={'Delete ' + file.name}
              disabled={!!busy}
              onClick={() => {
                if (
                  window.confirm(
                    'Permanently delete “' +
                      file.name +
                      '” uploaded ' +
                      new Date(file.createdAt).toLocaleString() +
                      '?',
                  )
                )
                  void perform('Deleting…', async () => {
                    await request('/' + file.id, { method: 'DELETE' });
                    setFiles((rows) => rows?.filter((x) => x.id !== file.id) ?? null);
                    setMessage('Deleted ' + file.name);
                  });
              }}
            >
              <Trash2 size={15} />
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
