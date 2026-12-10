import type { CakePlateItem } from '../data/catalog';

export interface DriveImageEntry {
  id: string;
  name: string;
  mimeType: string;
  objectUrl: string;
  description?: string;
}

export interface ParsedDriveCakeNote {
  rawTitle: string;
  description?: string;
  pricePhp?: number;
  priceLabel?: string;
  sizeLabel?: string;
  indexNumber?: number;
}

export interface DriveMergeSummary {
  cakes: CakePlateItem[];
  matchedPhotoCount: number;
  matchedDescriptionCount: number;
  unmatchedImageFiles: string[];
}

const STOP_WORDS = new Set([
  'cake',
  'cakes',
  'mer',
  'nels',
  'mernels',
  'photo',
  'img',
  'image',
  'pic',
  'final',
  'copy',
  'edited',
  'png',
  'jpg',
  'jpeg',
  'webp',
  'heic',
  'the',
  'of',
  'and',
  'with',
  'in',
]);

/**
 * Strips file extensions, punctuation, and smart quotes into clean lowercase tokens.
 */
export function normalizeCakeKey(raw: string): string {
  return raw
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .replace(/[”"“'’`]/g, '')
    .replace(/[×]/g, 'x')
    .replace(/[_/\\|–—-]+/g, ' ')
    .replace(/[^a-z0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Extracts a leading 1..21 index number if present in a filename or document heading
 * (e.g., "05 - Choco Caramel.jpg" -> 5, "12. Blitz Torte" -> 12).
 */
export function extractLeadingCakeIndex(raw: string): number | undefined {
  const match = raw.trim().match(/^0*([1-9]|1\d|2[01])(?:\s*[-.):_]|\s+[a-z])/i);
  if (!match) return undefined;
  const num = Number(match[1]);
  return num >= 1 && num <= 21 ? num : undefined;
}

function tokenizeKey(raw: string): string[] {
  const normalized = normalizeCakeKey(raw);
  if (!normalized) return [];
  return normalized
    .split(' ')
    .filter((token) => token.length > 0 && !STOP_WORDS.has(token) && !/^\d{4,}$/.test(token));
}

/**
 * Extracts a verified Philippine Peso price from a line or snippet if explicitly written.
 * Recognizes formats like "₱850", "PHP 1,250", "Php 690.00", "P450".
 */
export function extractPhpPriceFromText(text: string): { pricePhp?: number; priceLabel?: string } {
  const matches = Array.from(
    text.matchAll(/(?:₱|php\.?|p)\s*([1-9]\d{0,4}(?:,\d{3})*(?:\.\d{1,2})?)/gi)
  );
  if (matches.length === 0) return {};

  const nums = matches
    .map((m) => Number(m[1].replace(/,/g, '')))
    .filter((n) => Number.isFinite(n) && n >= 50 && n <= 25000);

  if (nums.length === 0) return {};
  if (nums.length === 1) {
    return { pricePhp: Math.round(nums[0]) };
  }

  const min = Math.round(Math.min(...nums));
  const max = Math.round(Math.max(...nums));
  if (min === max) {
    return { pricePhp: min };
  }
  return {
    pricePhp: min,
    priceLabel: `₱${min.toLocaleString('en-US')} – ₱${max.toLocaleString('en-US')}`,
  };
}

/**
 * Parses unstructured Google Docs / plain text / Markdown / CSV / JSON cake description files
 * into structured notes keyed by cake name or index.
 */
export function parseDriveDescriptionsText(rawText: string, mimeType = 'text/plain'): ParsedDriveCakeNote[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  // 1) JSON array or object support
  if (mimeType.includes('json') || trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.cakes)
          ? parsed.cakes
          : [];
      const results: ParsedDriveCakeNote[] = [];
      for (const entry of list) {
        if (!entry || typeof entry !== 'object') continue;
        const name = String(entry.name ?? entry.title ?? entry.cake ?? '').trim();
        if (!name) continue;
        const desc = typeof entry.description === 'string'
          ? entry.description.trim()
          : typeof entry.editorialNote === 'string'
            ? entry.editorialNote.trim()
            : undefined;
        const sizeLabel = typeof entry.size === 'string'
          ? entry.size.trim()
          : typeof entry.sizeLabel === 'string'
            ? entry.sizeLabel.trim()
            : undefined;
        const priceNum = Number(entry.pricePhp ?? entry.price);
        const extracted = Number.isFinite(priceNum) && priceNum > 0
          ? { pricePhp: Math.round(priceNum) }
          : extractPhpPriceFromText(`${name} ${desc ?? ''} ${entry.price ?? ''}`);

        results.push({
          rawTitle: name,
          description: desc || undefined,
          sizeLabel: sizeLabel || undefined,
          indexNumber: extractLeadingCakeIndex(name),
          ...extracted,
        });
      }
      if (results.length > 0) return results;
    } catch {
      // Fall through to text parser
    }
  }

  // 2) CSV support (e.g. Google Sheets exported as CSV)
  if (mimeType.includes('csv')) {
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length >= 2) {
      const headers = lines[0].split(',').map((h) => h.replace(/^"|"$/g, '').trim().toLowerCase());
      const nameCol = headers.findIndex((h) => /name|cake|title|item|product/.test(h));
      const descCol = headers.findIndex((h) => /desc|note|detail|flavor|about/.test(h));
      const priceCol = headers.findIndex((h) => /price|php|cost|rate/.test(h));
      const sizeCol = headers.findIndex((h) => /size|format|dimension/.test(h));

      if (nameCol !== -1) {
        const results: ParsedDriveCakeNote[] = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = splitCsvLine(lines[i]);
          const title = (cols[nameCol] ?? '').trim();
          if (!title) continue;
          const description = descCol !== -1 ? (cols[descCol] ?? '').trim() : undefined;
          const sizeLabel = sizeCol !== -1 ? (cols[sizeCol] ?? '').trim() : undefined;
          const priceSource = priceCol !== -1 ? (cols[priceCol] ?? '') : `${title} ${description ?? ''}`;
          const parsedPrice =
            extractPhpPriceFromText(priceSource).pricePhp !== undefined
              ? extractPhpPriceFromText(priceSource)
              : (() => {
                  const plainNum = Number(priceSource.replace(/[^0-9.]/g, ''));
                  return Number.isFinite(plainNum) && plainNum >= 50 && plainNum <= 25000
                    ? { pricePhp: Math.round(plainNum) }
                    : {};
                })();

          results.push({
            rawTitle: title,
            description: description || undefined,
            sizeLabel: sizeLabel || undefined,
            indexNumber: extractLeadingCakeIndex(title),
            ...parsedPrice,
          });
        }
        if (results.length > 0) return results;
      }
    }
  }

  // 3) Freeform document / bullet / numbered list parser (Google Docs & .txt/.md)
  const notes: ParsedDriveCakeNote[] = [];
  const blocks = trimmed
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  // If document is line-by-line without blank lines, split on lines starting with number/bullet or "Name: Desc"
  const units: string[] = [];
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length >= 2 && lines.every((l) => /^(\d+[.):]|[-*•]|[^:]{3,45}\s*[:–—-])/.test(l))) {
      units.push(...lines);
    } else {
      units.push(block);
    }
  }

  for (const unit of units) {
    const lines = unit.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;

    const firstLine = lines[0].replace(/^[-*•#]+\s*/, '').trim();
    const indexNumber = extractLeadingCakeIndex(firstLine);
    const strippedFirst = firstLine.replace(/^0*(?:[1-9]|1\d|2[01])\s*[.):-]\s*/, '').trim();

    let rawTitle = strippedFirst;
    let description = lines.slice(1).join(' ').trim();

    // Handle single-line "Cake Name — Description" or "Cake Name: Description"
    if (!description) {
      const sepMatch = strippedFirst.match(/^([^:–—|]{3,60}?)\s*(?::|\s+[–—-]\s+|\s*\|\s*)(.+)$/);
      if (sepMatch) {
        rawTitle = sepMatch[1].trim();
        description = sepMatch[2].trim();
      }
    }

    const priceInfo = extractPhpPriceFromText(`${firstLine} ${description}`);

    // Clean standalone price tokens from title
    rawTitle = rawTitle
      .replace(/(?:₱|php\.?|p)\s*[1-9]\d{1,4}(?:,\d{3})*(?:\.\d{1,2})?/gi, '')
      .replace(/[|–—-]+$/, '')
      .trim();

    if (rawTitle.length < 2) continue;

    notes.push({
      rawTitle,
      description: description.length >= 8 ? description : undefined,
      indexNumber,
      ...priceInfo,
    });
  }

  return notes;
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Scores how strongly a Drive filename or document title matches a catalog cake.
 */
export function scoreCakeMatch(candidateText: string, cake: CakePlateItem): number {
  const candidateNorm = normalizeCakeKey(candidateText);
  if (!candidateNorm) return 0;

  const targetPhrases = [cake.name, ...(cake.matchAliases ?? [])].map(normalizeCakeKey).filter(Boolean);

  // Exact normalized phrase match
  for (const phrase of targetPhrases) {
    if (candidateNorm === phrase) return 100;
  }

  // Exact substring containment for longer distinctive aliases
  let bestSubstringScore = 0;
  for (const phrase of targetPhrases) {
    if (phrase.length >= 6 && (candidateNorm.includes(phrase) || phrase.includes(candidateNorm))) {
      bestSubstringScore = Math.max(bestSubstringScore, 75 + Math.min(20, phrase.length));
    }
  }

  // Token overlap F1 score
  const candTokens = tokenizeKey(candidateText);
  if (candTokens.length === 0) return bestSubstringScore;

  let bestTokenScore = 0;
  const candSet = new Set(candTokens);

  for (const phrase of targetPhrases) {
    const phraseTokens = tokenizeKey(phrase);
    if (phraseTokens.length === 0) continue;

    let overlap = 0;
    for (const token of phraseTokens) {
      if (candSet.has(token)) {
        overlap += 1;
      }
    }
    if (overlap === 0) continue;

    const precision = overlap / candSet.size;
    const recall = overlap / phraseTokens.length;
    const f1 = (2 * precision * recall) / (precision + recall);

    // Penalize cross-matching Yema vs non-Yema when one explicitly says yema and the other does not
    const candHasYema = candSet.has('yema');
    const targetHasYema = phraseTokens.includes('yema');
    const yemaPenalty = candHasYema !== targetHasYema ? 0.45 : 1;

    bestTokenScore = Math.max(bestTokenScore, Math.round(f1 * 90 * yemaPenalty));
  }

  return Math.max(bestSubstringScore, bestTokenScore);
}

/**
 * Merges live Google Drive photos and parsed descriptions into the 21-cake catalog.
 * Ensures every Drive photo and verified description lands on its strongest matching cake,
 * with leading index fallback (01..21) and unmatched Drive file reporting.
 */
export function mergeDriveAssetsIntoCatalog(
  baseCatalog: readonly CakePlateItem[],
  driveImages: readonly DriveImageEntry[],
  driveNotes: readonly ParsedDriveCakeNote[]
): DriveMergeSummary {
  const cakes: CakePlateItem[] = baseCatalog.map((cake) => ({ ...cake }));
  const assignedCakeIndicesForImages = new Set<number>();
  const unmatchedImages: DriveImageEntry[] = [];

  // Pass 1: Greedy best-score matching for Drive images
  const scoredPairs: Array<{ imgIdx: number; cakeIdx: number; score: number }> = [];
  driveImages.forEach((img, imgIdx) => {
    cakes.forEach((cake, cakeIdx) => {
      const score = scoreCakeMatch(img.name, cake);
      if (score >= 42) {
        scoredPairs.push({ imgIdx, cakeIdx, score });
      }
    });
  });

  scoredPairs.sort((a, b) => b.score - a.score);
  const usedImgIndices = new Set<number>();

  for (const pair of scoredPairs) {
    if (usedImgIndices.has(pair.imgIdx) || assignedCakeIndicesForImages.has(pair.cakeIdx)) {
      continue;
    }
    const img = driveImages[pair.imgIdx];
    const target = cakes[pair.cakeIdx];
    target.photoSrc = img.objectUrl;
    target.photoAlt = `${target.name} — Mer-Nel’s Cake House photograph`;
    target.driveFileName = img.name;
    if (img.description && img.description.trim().length >= 8) {
      target.editorialNote = img.description.trim();
    }
    usedImgIndices.add(pair.imgIdx);
    assignedCakeIndicesForImages.add(pair.cakeIdx);
  }

  // Pass 2: Leading index fallback (e.g., "07.jpg" -> Cake 07)
  driveImages.forEach((img, imgIdx) => {
    if (usedImgIndices.has(imgIdx)) return;
    const idxNum = extractLeadingCakeIndex(img.name);
    if (idxNum !== undefined) {
      const cakeIdx = idxNum - 1;
      if (cakeIdx >= 0 && cakeIdx < cakes.length && !assignedCakeIndicesForImages.has(cakeIdx)) {
        const target = cakes[cakeIdx];
        target.photoSrc = img.objectUrl;
        target.photoAlt = `${target.name} — Mer-Nel’s Cake House photograph`;
        target.driveFileName = img.name;
        usedImgIndices.add(imgIdx);
        assignedCakeIndicesForImages.add(cakeIdx);
        return;
      }
    }
    unmatchedImages.push(img);
  });

  // Pass 3: If Drive photos remain unmatched and catalog slots still have no photoSrc,
  // place them cleanly onto remaining unphotographed slots so ZERO uploaded photos are hidden.
  const remainingUnmatchedNames: string[] = [];
  for (const img of unmatchedImages) {
    const emptySlotIdx = cakes.findIndex(
      (cake, i) => !assignedCakeIndicesForImages.has(i) && !cake.photoSrc
    );
    if (emptySlotIdx !== -1) {
      const target = cakes[emptySlotIdx];
      target.photoSrc = img.objectUrl;
      target.photoAlt = `${target.name} — ${img.name}`;
      target.driveFileName = img.name;
      assignedCakeIndicesForImages.add(emptySlotIdx);
    } else {
      remainingUnmatchedNames.push(img.name);
    }
  }

  // Pass 4: Match parsed descriptions & verified PHP prices from Drive docs/txt/csv/json
  let matchedDescriptionCount = 0;
  const assignedCakeIndicesForNotes = new Set<number>();

  for (const note of driveNotes) {
    let bestCakeIdx = -1;
    let bestScore = 0;

    cakes.forEach((cake, idx) => {
      if (assignedCakeIndicesForNotes.has(idx)) return;
      const score = scoreCakeMatch(note.rawTitle, cake);
      if (score > bestScore) {
        bestScore = score;
        bestCakeIdx = idx;
      }
    });

    if (bestScore < 42 && note.indexNumber !== undefined) {
      const idx = note.indexNumber - 1;
      if (idx >= 0 && idx < cakes.length && !assignedCakeIndicesForNotes.has(idx)) {
        bestCakeIdx = idx;
        bestScore = 50;
      }
    }

    if (bestCakeIdx !== -1 && bestScore >= 42) {
      const target = cakes[bestCakeIdx];
      if (note.description) {
        target.editorialNote = note.description;
      }
      if (note.pricePhp !== undefined) {
        target.pricePhp = note.pricePhp;
      }
      if (note.priceLabel) {
        target.priceLabel = note.priceLabel;
      }
      if (note.sizeLabel) {
        target.sizeLabel = note.sizeLabel;
      }
      assignedCakeIndicesForNotes.add(bestCakeIdx);
      matchedDescriptionCount += 1;
    }
  }

  return {
    cakes,
    matchedPhotoCount: assignedCakeIndicesForImages.size,
    matchedDescriptionCount,
    unmatchedImageFiles: remainingUnmatchedNames,
  };
}
