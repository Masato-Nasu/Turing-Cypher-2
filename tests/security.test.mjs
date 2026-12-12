import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const fragment=(a,b)=>{const start=app.indexOf(a),end=app.indexOf(b,start+1);assert.ok(start>=0&&end>start);return app.slice(start,end);};
test('recovered URLs allow ordinary HTTP(S) only, without embedded credentials',()=>{
 const ctx={URL};vm.createContext(ctx);
 vm.runInContext(fragment('  function safeRecoveredURL','  async function renderReadResult'),ctx);
 assert.equal(ctx.safeRecoveredURL('https://example.test/a'),'https://example.test/a');
 assert.equal(ctx.safeRecoveredURL('http://example.test'),'http://example.test/');
 for(const url of ['javascript:alert(1)','data:text/html,hello','file:///etc/passwd','https://name:secret@example.test','//example.test','bad'])assert.equal(ctx.safeRecoveredURL(url),null);
 assert.equal(ctx.safePreviewMime('image/png'),true);assert.equal(ctx.safePreviewMime('image/svg+xml'),false);assert.equal(ctx.safePreviewMime('text/html'),false);
});
test('recovered object URLs released, unsupported image dimensions rejected',()=>{
 let closed=0;const ctx={createImageBitmap:async()=>({width:100000,height:100000,close(){closed++}}),SIZE_OPTIONS:[512,768]};
 vm.createContext(ctx);vm.runInContext(fragment('  async function readImageFileToCanvas','  async function readPages'),ctx);
 return assert.rejects(ctx.readImageFileToCanvas({}),/Unsupported organic page dimensions/).then(()=>assert.equal(closed,1));
});
test('source parses and validates package headers without changing AES-GCM format',()=>{
 new vm.Script(app);
 assert.match(app,/bytes\[6\]!==1\|\|!\[TYPE_TEXT,TYPE_URL,TYPE_FILE\]/);
 assert.match(app,/bytes.length<51\|\|bytes\[6\]!==1/);
 assert.match(app,/iterations:100000/);
 assert.match(app,/AES-GCM/);
 assert.match(app,/recoveredObjectURLs.add\(a.href\)/);
 assert.match(app,/URL.revokeObjectURL\(url\)/);
 assert.match(app,/a.rel='noopener noreferrer'/);
});
