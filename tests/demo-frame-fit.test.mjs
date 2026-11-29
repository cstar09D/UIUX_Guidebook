import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';
import { runInNewContext } from 'node:vm';
const built = buildSync({entryPoints:['src/lib/demo-frame-fit.ts'],bundle:true,platform:'node',format:'cjs',write:false});
const module = {exports:{}};
runInNewContext(built.outputFiles[0].text,{module,exports:module.exports});
const source = module.exports.demoFrameFitScript.replace(/^<script>/,'').replace(/<\/script>$/,'');
function measure(open, viewport = 1024) {
 const rect = viewport === 1024 ? {left:232,top:160,right:792,bottom:560,width:560,height:400} : {left:16,top:180,right:344,bottom:580,width:328,height:400};
 const surface = {getBoundingClientRect:()=>rect};
 const modal = open ? {getBoundingClientRect:()=>({left:300,top:180,right:700,bottom:540,width:400,height:360})} : null;
 const scene = {classList:{contains:name=>name==='scene-modal'},querySelector:selector=>selector==='.mock-app'?surface:selector==='dialog[open]:modal'?modal:null,querySelectorAll:()=>[]};
 const messages=[];
 runInNewContext(source,{
   document:{querySelector:()=>scene,documentElement:{}},innerWidth:viewport,innerHeight:760,
   getComputedStyle:()=>({display:'block',visibility:'visible'}),
   parent:{postMessage:data=>messages.push(JSON.parse(JSON.stringify(data)))},
   requestAnimationFrame:callback=>callback(),addEventListener(){},
   MutationObserver:class{observe(){}},ResizeObserver:class{observe(){}},
 });
 return messages.at(-1);
}
test('modal viewport bounds stay anchored to the background across open/close/reopen',()=>{
 for(const viewport of [1024,360]){
   const opened=measure(true,viewport),closed=measure(false,viewport),reopened=measure(true,viewport);
   assert.ok(opened?.width>0 && opened?.height>0);
   assert.deepEqual(closed,opened);
   assert.deepEqual(reopened,opened);
 }
});


test('original combo, accordion and grid surfaces use native bounds instead of the whole PC screen', () => {
 for (const name of ['combo-demo', 'faq-wrap', 'grid-demo']) {
  const card = { getBoundingClientRect: () => ({ left: 302, top: 0, right: 722, bottom: 420, width: 420, height: 420 }) };
  const scene = { classList: { contains: () => false }, querySelector: selector => selector.includes(':scope > .' + name) ? card : null, querySelectorAll: () => [] };
  const messages = [];
  runInNewContext(source, {
   document: { querySelector: () => scene, documentElement: {} }, innerWidth: 1024, innerHeight: 720,
   getComputedStyle: () => ({ display: 'block', visibility: 'visible' }),
   parent: { postMessage: data => messages.push(data) }, requestAnimationFrame: callback => callback(),
   addEventListener() {}, MutationObserver: class { observe() {} }, ResizeObserver: class { observe() {} },
  });
  assert.equal(messages.at(-1)?.width, 444, name);
  assert.equal(messages.at(-1)?.height, 432, name);
 }
});
