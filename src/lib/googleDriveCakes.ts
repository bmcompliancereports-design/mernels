import type { CakePlateItem } from '../data/catalog';
import {
  mergeDriveAssetsIntoCatalog,
  parseDriveDescriptionsText,
  type DriveImageEntry,
  type DriveMergeSummary,
  type ParsedDriveCakeNote,
} from './driveCakeMatcher';

export const TARGET_DRIVE_FOLDER_ID = '15CcZGcQpo2QPvNJX3ChX33JCIvmmp4Ju';
export const TARGET_DRIVE_FOLDER_NAME = 'Complete 21 Cakes';

interface DriveFileRecord {
  id: string;
  name: string;
  mimeType: string;
  description?: string;
}

export interface DriveLoadResult extends DriveMergeSummary {
  folderName: string;
  totalDriveImages: number;
  totalDriveDocuments: number;
  objectUrls: string[];
}

async function driveJsonFetch<T>(url: string, accessToken: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Google Drive request failed (${res.status}): ${body.slice(0, 180)}`);
  }
  return (await res.json()) as T;
}

async function findTargetCakeFolder(accessToken: string): Promise<DriveFileRecord | null> {
  // 1) Try the exact user-supplied folder ID first
  try {
    const direct = await driveJsonFetch<DriveFileRecord>(
      `https://www.googleapis.com/drive/v3/files/${TARGET_DRIVE_FOLDER_ID}?fields=id,name,mimeType&supportsAllDrives=true`,
      accessToken
    );
    if (direct?.id) {
      return direct;
    }
  } catch {
    // Fall back to name search if folder ID is not accessible
  }

  const queries = [
    `mimeType='application/vnd.google-apps.folder' and trashed=false and name='${TARGET_DRIVE_FOLDER_NAME}'`,
    `mimeType='application/vnd.google-apps.folder' and trashed=false and name contains 'complete 21 cakes'`,
    `mimeType='application/vnd.google-apps.folder' and trashed=false and name contains '21 cakes'`,
  ];

  for (const q of queries) {
    const params = new URLSearchParams({
      q,
      fields: 'files(id,name,mimeType)',
      pageSize: '10',
      includeItemsFromAllDrives: 'true',
      supportsAllDrives: 'true',
    });
    const data = await driveJsonFetch<{ files?: DriveFileRecord[] }>(
      `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
      accessToken
    );
    if (data.files && data.files.length > 0) {
      const exact = data.files.find(
        (f) => f.name.trim().toLowerCase() === TARGET_DRIVE_FOLDER_NAME.toLowerCase()
      );
      return exact ?? data.files[0];
    }
  }

  return null;
}

async function listFolderChildrenRecursive(
  folderId: string,
  accessToken: string,
  depth = 0
): Promise<DriveFileRecord[]> {
  const params = new URLSearchParams({
    q: `'${folderId}' in parents and trashed=false`,
    fields: 'files(id,name,mimeType,description)',
    pageSize: '200',
    orderBy: 'name',
    includeItemsFromAllDrives: 'true',
    supportsAllDrives: 'true',
  });

  const data = await driveJsonFetch<{ files?: DriveFileRecord[] }>(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    accessToken
  );

  const items = data.files ?? [];
  const collected: DriveFileRecord[] = [];

  for (const item of items) {
    if (item.mimeType === 'application/vnd.google-apps.folder') {
      if (depth < 2) {
        const subFiles = await listFolderChildrenRecursive(item.id, accessToken, depth + 1);
        collected.push(...subFiles);
      }
    } else {
      collected.push(item);
    }
  }

  return collected;
}

async function fetchDriveDocumentText(
  file: DriveFileRecord,
  accessToken: string
): Promise<{ text: string; mimeType: string } | null> {
  if (file.mimeType === 'application/vnd.google-apps.document') {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=text%2Fplain`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (!res.ok) return null;
    return { text: await res.text(), mimeType: 'text/plain' };
  }

  if (file.mimeType === 'application/vnd.google-apps.spreadsheet') {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}/export?mimeType=text%2Fcsv`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (!res.ok) return null;
    return { text: await res.text(), mimeType: 'text/csv' };
  }

  if (
    file.mimeType.startsWith('text/') ||
    file.mimeType === 'application/json' ||
    /\.(txt|md|csv|json)$/i.test(file.name)
  ) {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media&supportsAllDrives=true`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (!res.ok) return null;
    const effectiveMime = file.name.toLowerCase().endsWith('.csv')
      ? 'text/csv'
      : file.name.toLowerCase().endsWith('.json')
        ? 'application/json'
        : file.mimeType;
    return { text: await res.text(), mimeType: effectiveMime };
  }

  return null;
}

async function fetchDriveImageBlobUrl(
  file: DriveFileRecord,
  accessToken: string
): Promise<string | null> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media&supportsAllDrives=true`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!res.ok) return null;
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

/**
 * Locates the user's "Complete 21 Cakes" Google Drive folder (ID 15CcZGcQpo2QPvNJX3ChX33JCIvmmp4Ju),
 * downloads all cake images into browser Blob URLs, reads all per-cake .txt/doc description files,
 * and merges them onto the 21-cake Mer-Nel's catalog.
 */
export async function loadCakesFromGoogleDrive(
  accessToken: string,
  baseCatalog: readonly CakePlateItem[]
): Promise<DriveLoadResult> {
  const folder = await findTargetCakeFolder(accessToken);
  if (!folder) {
    throw new Error(
      `Could not find a Google Drive folder named "${TARGET_DRIVE_FOLDER_NAME}". Verify the folder exists in your Drive and try syncing again.`
    );
  }

  const files = await listFolderChildrenRecursive(folder.id, accessToken);
  const imageFiles = files.filter(
    (f) => f.mimeType.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|avif)$/i.test(f.name)
  );
  const docFiles = files.filter((f) => !imageFiles.includes(f));

  // Download images in controlled batches of 5 for smooth main-thread performance
  const driveImages: DriveImageEntry[] = [];
  const objectUrls: string[] = [];

  for (let i = 0; i < imageFiles.length; i += 5) {
    const batch = imageFiles.slice(i, i + 5);
    const settled = await Promise.all(
      batch.map(async (file) => {
        const objectUrl = await fetchDriveImageBlobUrl(file, accessToken);
        if (!objectUrl) return null;
        return {
          id: file.id,
          name: file.name,
          mimeType: file.mimeType,
          objectUrl,
          description: file.description,
        } satisfies DriveImageEntry;
      })
    );

    for (const entry of settled) {
      if (entry) {
        driveImages.push(entry);
        objectUrls.push(entry.objectUrl);
      }
    }
  }

  // Parse all text/doc/sheet/json description files inside the folder & subfolders
  const parsedNotes: ParsedDriveCakeNote[] = [];
  let loadedDocCount = 0;

  for (const docFile of docFiles) {
    const doc = await fetchDriveDocumentText(docFile, accessToken);
    if (!doc) continue;
    loadedDocCount += 1;

    // Strip internal "Visual source: IMG_..." metadata lines when reading individual cake .txt notes
    const cleanedText = doc.text
      .replace(/^Visual source:.*$/gim, '')
      .trim();

    if (/\.txt$/i.test(docFile.name)) {
      const lines = cleanedText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length >= 2 && lines.length <= 4) {
        parsedNotes.push({
          rawTitle: docFile.name.replace(/\.txt$/i, ''),
          description: lines.slice(1).join(' '),
        });
        continue;
      }
    }

    const notes = parseDriveDescriptionsText(cleanedText, doc.mimeType);
    parsedNotes.push(...notes);
  }

  const merged = mergeDriveAssetsIntoCatalog(baseCatalog, driveImages, parsedNotes);

  return {
    ...merged,
    folderName: folder.name,
    totalDriveImages: driveImages.length,
    totalDriveDocuments: loadedDocCount,
    objectUrls,
  };
}
