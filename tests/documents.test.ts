import assert from 'node:assert';
import {
  loadCVLibrary, mergeCVData, blankCVData, duplicateDocument,
  removeDocument, renameDocument, serializeBackup, parseImport, serializeSingleCV,
  sanitizeStudentIDData, sanitizeCertificateData,
  LEGACY_CV_KEY, CV_LIBRARY_KEY,
} from '../src/lib/documents';
import { saveToLocalStorage, safeSetItem } from '../src/utils/helpers';

let passed = 0;
const check = (name: string, fn: () => void) => { fn(); passed++; console.log('ok -', name); };
const store = (map: Record<string, string>) => ({ getItem: (k: string) => map[k] ?? null });

// 1. Migration: legacy single CV becomes document #1, data preserved
check('legacy CV migrates into library', () => {
  const legacy = { profile: { fullName: 'Test User', email: 't@example.com' }, summary: 'Hello', experiences: [{ id: 'e1', title: 'Dev', company: 'X', location: '', startDate: '2020', endDate: '', current: true, bullets: [] }] };
  const lib = loadCVLibrary(store({ [LEGACY_CV_KEY]: JSON.stringify(legacy) }));
  assert.equal(lib.documents.length, 1);
  assert.equal(lib.documents[0].data.profile.fullName, 'Test User');
  assert.equal(lib.documents[0].data.summary, 'Hello');
  assert.equal(lib.activeId, lib.documents[0].id);
  // missing newer fields filled from defaults, no crash
  assert.ok(lib.documents[0].data.fontSize);
  assert.ok(Array.isArray(lib.documents[0].data.activeSectionsOrder));
});

// 2. Fresh user: sample CV library created
check('fresh user gets a library', () => {
  const lib = loadCVLibrary(store({}));
  assert.equal(lib.documents.length, 1);
  assert.ok(lib.documents[0].data.profile.fullName.length > 0);
});

// 3. Corrupt storage never crashes
check('corrupt storage falls back safely', () => {
  const lib = loadCVLibrary(store({ [CV_LIBRARY_KEY]: '{broken', [LEGACY_CV_KEY]: 'also broken' }));
  assert.equal(lib.documents.length, 1);
});

// 4. v2 library round-trip with partial doc data
check('v2 library loads and merges partial docs', () => {
  const saved = { activeId: 'a', documents: [{ id: 'a', name: 'A', updatedAt: 1, data: { profile: { fullName: 'A' } } }, { id: 'b', name: 'B', updatedAt: 2, data: {} }] };
  const lib = loadCVLibrary(store({ [CV_LIBRARY_KEY]: JSON.stringify(saved) }));
  assert.equal(lib.documents.length, 2);
  assert.equal(lib.activeId, 'a');
  assert.ok(lib.documents[1].data.profile);
});

// 5. CRUD helpers
check('duplicate / rename / remove (keeps at least one)', () => {
  const lib = loadCVLibrary(store({}));
  const id = lib.documents[0].id;
  let docs = duplicateDocument(lib.documents, id, 'cv');
  assert.equal(docs.length, 2);
  assert.notEqual(docs[1].id, id);
  assert.ok(docs[1].name.includes('(copy)'));
  docs = renameDocument(docs, docs[1].id, '  Bank CV  ');
  assert.equal(docs[1].name, 'Bank CV');
  docs = renameDocument(docs, docs[1].id, '   ');
  assert.equal(docs[1].name, 'Bank CV'); // empty rename ignored
  docs = removeDocument(docs, docs[1].id);
  assert.equal(docs.length, 1);
  docs = removeDocument(docs, docs[0].id);
  assert.equal(docs.length, 1); // last document protected
});

// 6. Blank CV is really blank but structurally complete
check('blank CV structure', () => {
  const b = blankCVData();
  assert.equal(b.profile.fullName, '');
  assert.equal(b.experiences.length, 0);
  assert.ok(b.selectedTemplateId);
});

// 7. Backup export -> import round-trip
check('backup round-trip', () => {
  const cv = loadCVLibrary(store({}));
  const text = serializeBackup(cv);
  const parsed = parseImport(text);
  assert.equal(parsed.cv?.documents.length, 1);
  assert.equal(parsed.cv?.documents[0].data.profile.fullName, cv.documents[0].data.profile.fullName);
  assert.ok(!('coverLibrary' in JSON.parse(text)));
});

// 8. Single CV export -> import
check('single CV import', () => {
  const cv = loadCVLibrary(store({}));
  const parsed = parseImport(serializeSingleCV(cv.documents[0]));
  assert.equal(parsed.cv?.documents[0].data.profile.email, cv.documents[0].data.profile.email);
});

// 9. Bare CVData import + invalid file rejection
check('bare CVData import and invalid rejection', () => {
  const parsed = parseImport(JSON.stringify({ profile: { fullName: 'Bare' }, experiences: [] }));
  assert.equal(parsed.cv?.documents[0].data.profile.fullName, 'Bare');
  assert.throws(() => parseImport(JSON.stringify({ hello: 'world' })));
  assert.throws(() => parseImport('not json'));
});

// 11. Deep sanitize: corrupt nested CV data never leaks wrong types
check('deep sanitize corrupt CV', () => {
  const cv = mergeCVData({
    summary: { evil: true },
    profile: { fullName: { x: 1 }, email: 42, photoShape: 'triangle' },
    experiences: [{}, null, 'junk', { id: 'e1', title: 'Dev', bullets: 'not-array' }, { id: 'e1', title: 'Dup', bullets: ['ok', 5, null] }],
    skillCategories: [{ id: 's1', categoryName: 'Core', skills: 'React, TypeScript' }, { skills: [1, 'Go'] }],
    educations: 'nope',
    customSections: [{ title: 'X', items: [null, { heading: 'H', bullets: [true, 'b'] }] }],
    activeSectionsOrder: ['experience', 7, 'experience', 'skills'],
    fontFamily: 'comic', primaryColor: 'red', showPhoto: 'yes',
    personalDetails: { fathersName: ['a'], nationality: 'Bangladeshi' },
    references: [null, { name: 'Ref', phone: 123 }],
  } as never);
  assert.equal(cv.summary, '');
  assert.equal(cv.profile.fullName, '');
  assert.equal(cv.profile.email, '42');
  assert.equal(cv.profile.photoShape, 'circle');
  assert.equal(cv.experiences.length, 3);
  assert.deepEqual(cv.experiences[0].bullets, []);
  assert.equal(cv.experiences[1].title, 'Dev');
  assert.deepEqual(cv.experiences[1].bullets, []);
  assert.notEqual(cv.experiences[2].id, 'e1'); // duplicate id regenerated
  assert.deepEqual(cv.experiences[2].bullets, ['ok']);
  assert.deepEqual(cv.skillCategories[0].skills, ['React', 'TypeScript']);
  assert.deepEqual(cv.skillCategories[1].skills, ['Go']);
  assert.equal(cv.skillCategories[1].categoryName, '');
  assert.deepEqual(cv.educations, []); // wrong type -> empty, not sample data
  assert.equal(cv.customSections[0].items.length, 1);
  assert.deepEqual(cv.customSections[0].items[0].bullets, ['b']);
  assert.deepEqual(cv.activeSectionsOrder, ['experience', 'skills']);
  assert.equal(cv.fontFamily, 'sans');
  assert.ok(cv.primaryColor.startsWith('#'));
  assert.equal(typeof cv.showPhoto, 'boolean');
  assert.equal(cv.personalDetails?.fathersName, '');
  assert.equal(cv.personalDetails?.nationality, 'Bangladeshi');
  assert.equal(cv.references?.length, 1);
  assert.equal(cv.references?.[0].phone, '123');
  // sanitizing is idempotent (multi-tab echo guard relies on stable output)
  assert.deepEqual(mergeCVData(cv), cv);
});

// 13. ID / certificate item filtering
check('sanitize ID, certificate', () => {
  const id = sanitizeStudentIDData({ studentName: { a: 1 }, layout: 'diagonal', primaryColor: 'red', roll: 5 });
  assert.equal(id.studentName, '');
  assert.equal(id.layout, 'vertical');
  assert.ok(id.primaryColor.startsWith('#'));
  assert.equal(id.roll, '5');
  assert.ok(sanitizeStudentIDData(undefined).studentName.length > 0); // absent -> sample defaults
  const cert = sanitizeCertificateData({ title: ['x'], sealStyle: 'plastic', recipientName: 'Mim' });
  assert.equal(cert.title, '');
  assert.equal(cert.sealStyle, 'gold');
  assert.equal(cert.recipientName, 'Mim');
});

// 14. Import validation: duplicate ids, bad meta; old cover/badges data ignored
check('import dedupes ids and ignores removed-tool data', () => {
  const text = JSON.stringify({
    app: 'resumegenie', version: 4,
    cvLibrary: {
      activeId: 'missing',
      documents: [
        { id: 'same', name: 42, updatedAt: 'yesterday', data: { profile: { fullName: 'One' } } },
        { id: 'same', name: '  Two  ', updatedAt: -5, data: { summary: {} } },
        null,
        { name: 'No id', data: {} },
      ],
    },
    skillBadges: [{ id: 'b1', title: 'AWS' }],
    coverLibrary: {
      activeId: 'c2',
      documents: [
        { id: 'c1', name: 'First', updatedAt: 1, data: { body: 'a' } },
        { id: 'c2', name: 'Second', updatedAt: 2, data: { body: { x: 1 } } },
      ],
    },
  });
  const parsed = parseImport(text);
  assert.equal(parsed.kind, 'backup');
  assert.equal(parsed.cv?.documents.length, 3);
  const ids = parsed.cv!.documents.map((d) => d.id);
  assert.equal(new Set(ids).size, 3);
  assert.equal(parsed.cv?.activeId, ids[0]); // unknown activeId -> first
  assert.equal(parsed.cv?.documents[0].name, 'My CV'); // non-string name sanitized
  assert.equal(parsed.cv?.documents[1].name, 'Two');
  assert.ok(parsed.cv!.documents.every((d) => typeof d.updatedAt === 'number' && d.updatedAt > 0));
  assert.equal(parsed.cv?.documents[1].data.summary, '');
  assert.ok(!('cover' in parsed)); // removed tool data ignored, no crash
  assert.ok(!('skillBadges' in parsed));
});

// 15. Backup includes ID/cert; old backups without extras still parse
check('backup extras round-trip + old backup compat', () => {
  const cv = loadCVLibrary(store({}));
  const text = serializeBackup(cv, {
    idCard: sanitizeStudentIDData({ studentName: 'Mim', idNumber: 'S-1' }),
    certificate: sanitizeCertificateData({ recipientName: 'Mim', title: 'Merit' }),
  });
  const parsed = parseImport(text);
  assert.equal(parsed.idCard?.studentName, 'Mim');
  assert.equal(parsed.certificate?.title, 'Merit');
  assert.ok(!('skillBadges' in JSON.parse(text)));
  const old = parseImport(serializeBackup(cv)); // pre-extras format
  assert.equal(old.kind, 'backup');
  assert.equal(old.idCard, undefined);
  assert.ok(old.cv?.documents.length);
});

// 16. Load libraries dedupe ids / sanitize meta from storage
check('library load dedupes and sanitizes', () => {
  const saved = {
    activeId: 'dup',
    documents: [
      { id: 'dup', name: '', updatedAt: 'x', data: { experiences: [{}] } },
      { id: 'dup', name: 'B', updatedAt: 5, data: {} },
    ],
  };
  const lib = loadCVLibrary(store({ [CV_LIBRARY_KEY]: JSON.stringify(saved) }));
  assert.equal(lib.documents.length, 2);
  assert.notEqual(lib.documents[0].id, lib.documents[1].id);
  assert.equal(lib.documents[0].name, 'My CV');
  assert.deepEqual(lib.documents[0].data.experiences[0].bullets, []);
});

// 17. saveToLocalStorage reports quota failure honestly
check('save returns false on quota', () => {
  const g = globalThis as Record<string, unknown>;
  const prev = g.localStorage;
  const backing = new Map<string, string>();
  g.localStorage = {
    getItem: (k: string) => backing.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (v.length > 10) throw new Error('QuotaExceededError');
      backing.set(k, v);
    },
    removeItem: (k: string) => { backing.delete(k); },
  };
  const prevWarn = console.warn;
  console.warn = () => {};
  try {
    assert.equal(saveToLocalStorage('k', { a: 1 }), true);
    assert.equal(saveToLocalStorage('k', { big: 'x'.repeat(100) }), false);
    assert.equal(safeSetItem('k', 'short'), true);
    assert.equal(safeSetItem('k', 'x'.repeat(100)), false);
  } finally {
    console.warn = prevWarn;
    g.localStorage = prev;
  }
});

console.log(`\n${passed} document tests passed`);
