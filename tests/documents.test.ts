import assert from 'node:assert';
import {
  loadCVLibrary, loadCoverLibrary, mergeCVData, blankCVData, duplicateDocument,
  removeDocument, renameDocument, serializeBackup, parseImport, serializeSingleCV,
  LEGACY_CV_KEY, CV_LIBRARY_KEY,
} from '../src/lib/documents';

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
  const cover = loadCoverLibrary(store({}), cv.documents[0].data);
  const text = serializeBackup(cv, cover);
  const parsed = parseImport(text);
  assert.equal(parsed.cv?.documents.length, 1);
  assert.equal(parsed.cv?.documents[0].data.profile.fullName, cv.documents[0].data.profile.fullName);
  assert.equal(parsed.cover?.documents.length, 1);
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

// 10. Cover letter defaults sync from CV
check('cover letter defaults from CV', () => {
  const cv = mergeCVData({ profile: { fullName: 'Nusrat Jahan', jobTitle: 'Teacher', email: 'n@example.com', phone: '01', location: 'Khulna', website: '', linkedin: '', github: '', photoUrl: '', photoShape: 'circle' } });
  const lib = loadCoverLibrary(store({}), cv);
  assert.equal(lib.documents[0].data.senderName, 'Nusrat Jahan');
  assert.equal(lib.documents[0].data.role, 'Teacher');
  assert.ok(lib.documents[0].data.body.length > 50);
});

console.log(`\n${passed}/10 document tests passed`);
