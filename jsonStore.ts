import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

/** Read a JSON store without silently discarding malformed or unexpected data. */
export function readJsonStore<T>(
  filePath: string,
  createEmpty: () => T,
  isValid: (value: unknown) => value is T,
): T {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  if (!fs.existsSync(filePath)) return createEmpty();

  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as unknown;
  } catch (error) {
    const backupPath = `${filePath}.corrupt-${new Date().toISOString().replace(/[:.]/g, '-')}`;
    try { fs.copyFileSync(filePath, backupPath, fs.constants.COPYFILE_EXCL); } catch { /* preserve original even if backup fails */ }
    throw new Error(`Le fichier de données est illisible : ${filePath}. Le fichier original est conservé.`, { cause: error });
  }

  if (!isValid(parsed)) {
    const backupPath = `${filePath}.invalid-${new Date().toISOString().replace(/[:.]/g, '-')}`;
    try { fs.copyFileSync(filePath, backupPath, fs.constants.COPYFILE_EXCL); } catch { /* preserve original even if backup fails */ }
    throw new Error(`Le format des données est invalide : ${filePath}. Le fichier original est conservé.`);
  }
  return parsed;
}

/** Write through a unique temporary file and keep the previous version as .bak. */
export function writeJsonStore<T>(filePath: string, data: T): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${process.pid}.${randomUUID()}.tmp`;
  const backupPath = `${filePath}.bak`;

  try {
    fs.writeFileSync(tempPath, `${JSON.stringify(data, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' });
    if (fs.existsSync(filePath)) {
      // Do not replace a previous backup until the new temporary file is ready.
      fs.copyFileSync(filePath, backupPath);
    }
    fs.renameSync(tempPath, filePath);
  } catch (error) {
    try { if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath); } catch { /* best-effort cleanup */ }
    throw new Error(`Impossible d'enregistrer les données : ${filePath}`, { cause: error });
  }
}
