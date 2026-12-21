export const archiveLimit = 10;
export const archiveBytes = 12 * 1024 * 1024;
export interface ProfileArchive {
  id: string;
  name: string;
  size: number;
  createdAt: string;
}

export function archiveNameValid(name: string) {
  return (
    name === name.trim() &&
    !name.startsWith('.') &&
    !/[\\/:*?"<>|\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(name) &&
    new TextEncoder().encode(name).length <= 200 &&
    /\.(zip|tar)$/i.test(name)
  );
}
