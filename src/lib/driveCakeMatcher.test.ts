import test from 'node:test';
import assert from 'node:assert/strict';
import { CAKE_COLLECTION } from '../data/catalog';
import {
  extractLeadingCakeIndex,
  extractPhpPriceFromText,
  mergeDriveAssetsIntoCatalog,
  parseDriveDescriptionsText,
  scoreCakeMatch,
} from './driveCakeMatcher';

test('extractLeadingCakeIndex identifies numbered cake assets 01..21 accurately', () => {
  assert.equal(extractLeadingCakeIndex('01 - Heart Choco Delight.jpg'), 1);
  assert.equal(extractLeadingCakeIndex('5. Choco Caramel.png'), 5);
  assert.equal(extractLeadingCakeIndex('21_Yema_Vanilla.webp'), 21);
  assert.equal(extractLeadingCakeIndex('Choco Caramel.jpg'), undefined);
});

test('extractPhpPriceFromText parses single and range PHP prices without inventing values', () => {
  assert.deepEqual(extractPhpPriceFromText('8" Round Choco Caramel — ₱680'), { pricePhp: 680 });
  assert.deepEqual(extractPhpPriceFromText('PHP 1,250'), { pricePhp: 1250 });
  assert.deepEqual(extractPhpPriceFromText('4" ₱320 / 6" ₱540'), {
    pricePhp: 320,
    priceLabel: '₱320 – ₱540',
  });
  assert.deepEqual(extractPhpPriceFromText('Moist sponge cake with yema glaze'), {});
});

test('parseDriveDescriptionsText parses Google Docs lists, CSV rows, and JSON records', () => {
  const docText = `
1. 8" Round Choco Caramel: Rich chocolate sponge topped with silky golden caramel — ₱720
2. Lavender Ube Cake - Soft purple yam chiffon with whipped cream finish.
  `;
  const parsedDoc = parseDriveDescriptionsText(docText, 'text/plain');
  assert.equal(parsedDoc.length, 2);
  assert.equal(parsedDoc[0].pricePhp, 720);
  assert.ok(parsedDoc[0].description?.includes('silky golden caramel'));
  assert.equal(parsedDoc[1].pricePhp, undefined);

  const csvText = `Name,Size,Price,Description\n"8"" Round Blitz Torte","8"" Round","₱890","Crisp meringue layers with house custard."`;
  const parsedCsv = parseDriveDescriptionsText(csvText, 'text/csv');
  assert.equal(parsedCsv.length, 1);
  assert.equal(parsedCsv[0].pricePhp, 890);
  assert.equal(parsedCsv[0].sizeLabel, '8" Round');
});

test('scoreCakeMatch distinguishes Yema-Filled variants from Signature Chocolate cakes', () => {
  const mochaMucho = CAKE_COLLECTION.find((c) => c.id === 'round-mocha-mucho-8-inch')!;
  const yemaMocha = CAKE_COLLECTION.find((c) => c.id === 'round-mocha-yema-8-inch')!;

  assert.ok(scoreCakeMatch('round-mocha-yema-8-inch.png', yemaMocha) > scoreCakeMatch('round-mocha-yema-8-inch.png', mochaMucho));
  assert.ok(scoreCakeMatch('round-mocha-mucho-8-inch.png', mochaMucho) > scoreCakeMatch('round-mocha-mucho-8-inch.png', yemaMocha));
});

test('mergeDriveAssetsIntoCatalog hydrates Drive photos and descriptions cleanly onto the 21 cakes', () => {
  const merged = mergeDriveAssetsIntoCatalog(
    CAKE_COLLECTION,
    [
      {
        id: 'img-1',
        name: 'round-black-forest-8-inch.png',
        mimeType: 'image/png',
        objectUrl: 'blob:black-forest',
      },
      {
        id: 'img-2',
        name: 'round-mango-yema-8-inch.png',
        mimeType: 'image/png',
        objectUrl: 'blob:yema-mango',
      },
    ],
    [
      {
        rawTitle: 'round-black-forest-8-inch',
        description: 'Drive verified dark chocolate sponge with cherries and cream.',
        pricePhp: 780,
      },
    ]
  );

  assert.equal(merged.cakes.length, 21);
  assert.equal(merged.matchedPhotoCount, 2);
  assert.equal(merged.matchedDescriptionCount, 1);

  const blackForest = merged.cakes.find((c) => c.id === 'round-black-forest-8-inch')!;
  assert.equal(blackForest.photoSrc, 'blob:black-forest');
  assert.equal(blackForest.pricePhp, 780);
  assert.equal(
    blackForest.editorialNote,
    'Drive verified dark chocolate sponge with cherries and cream.'
  );

  const yemaMango = merged.cakes.find((c) => c.id === 'round-mango-yema-8-inch')!;
  assert.equal(yemaMango.photoSrc, 'blob:yema-mango');
});
