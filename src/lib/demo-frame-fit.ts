/** Reports the visible UI bounds without changing the iframe's device viewport. */
export const demoFrameFitScript = `<script>(()=>{
let pending=false,last='';
const dialogSpace=new WeakMap();
// Reserve the real overlay layout before opening, so opening it cannot reframe the app.
const reservedDialog=(dialog)=>{
 const key=innerWidth+'x'+innerHeight,previous=dialogSpace.get(dialog);
 if(previous?.key===key)return previous.box;
 if(!dialog.cloneNode||!dialog.parentElement)return null;
 const probe=dialog.cloneNode(true),style=getComputedStyle(dialog);
 probe.inert=true;probe.setAttribute('aria-hidden','true');
 probe.querySelectorAll('[autoplay]').forEach(el=>el.removeAttribute('autoplay'));
 probe.style.setProperty('display','block','important');
 probe.style.setProperty('visibility','hidden','important');
 probe.style.setProperty('pointer-events','none','important');
 probe.style.setProperty('position','fixed','important');
 if(style.margin.includes('auto')){
  for(const side of ['top','right','bottom','left'])probe.style.setProperty(side,'0px','important');
  probe.style.setProperty('margin','auto','important');
 }
 dialog.parentElement.appendChild(probe);
 // Search results may be empty until opened. Reserve their declared scroll capacity.
 for(const region of probe.querySelectorAll('*')){
  const css=getComputedStyle(region),maximum=parseFloat(css.maxHeight);
  if(css.display!=='none'&&Number.isFinite(maximum)&&maximum>0&&['auto','scroll'].includes(css.overflowY))region.style.setProperty('min-height',maximum+'px','important');
 }
 const rect=probe.getBoundingClientRect();
 const box=rect.width&&rect.height?{left:rect.left,top:rect.top,right:rect.right,bottom:rect.bottom,width:rect.width,height:rect.height}:null;
 probe.remove();dialogSpace.set(dialog,{key,box});return box;
};
const measure=()=>{
 pending=false;
 const scene=document.querySelector('.scene');
 if(!scene)return;
 if(scene.classList.contains('scene-sheet')&&(!scene.classList.contains('is-preview')||scene.closest('.observed-frame'))){
  const data={type:'demo:bounds',viewport:innerWidth,x:0,y:0,width:innerWidth,height:innerHeight};
  const key=JSON.stringify(data);if(key!==last){last=key;parent.postMessage(data,'*')}
  return;
 }
 const compact=scene.classList.contains('is-preview')&&!scene.classList.contains('scene-modal');
 const card=compact?scene:scene.querySelector(':scope > .w8-shell,:scope > .w7-shell,:scope > .w6-shell,:scope > .w5-shell,:scope > .w4-shell,:scope > .landing-page,:scope > .essential-card,:scope > .foundation-card,:scope > .expansion-card,:scope > .advanced-card,:scope > .fx-card,:scope > .pattern-card,:scope > .w2-card,:scope > .w3-card,:scope > .skeleton-demo,:scope > .modal-preview-window,:scope > .toast-example-surface,:scope > .combo-demo,:scope > .faq-wrap,:scope > .grid-demo' );
 const center=scene.querySelector(':scope > .demo-center');
 const modal=scene.querySelector('dialog[open]:modal');
 // A dialog is an overlay on the existing app, never a replacement crop target.
 const modalSurface=scene.classList.contains('scene-modal')?scene.querySelector('.mock-app'):(modal||scene.classList.contains('scene-date-picker'))?card:null;
 const targets=modalSurface?[modalSurface]:modal?[modal]:card?[card]:center?[...center.children]:[];
 const boxes=targets.filter(el=>{const s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'}).map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height);
 if(!boxes.length)return;
 if(!compact){for(const dialog of scene.querySelectorAll('dialog')){const box=reservedDialog(dialog);if(box)boxes.push(box);}}
 let left=Math.min(...boxes.map(r=>r.left))-12,top=Math.min(...boxes.map(r=>r.top))-12,right=Math.max(...boxes.map(r=>r.right))+12,bottom=Math.max(...boxes.map(r=>r.bottom))+12;
 if(!compact&&!modal&&!modalSurface){
  for(const el of scene.querySelectorAll('dialog[open],[popover]:popover-open,[role="tooltip"],[role="listbox"],[role="menu"]')){
   const s=getComputedStyle(el),b=el.getBoundingClientRect();
   if(s.display==='none'||s.visibility==='hidden'||!b.width||!b.height)continue;
   left=Math.min(left,b.left-12);top=Math.min(top,b.top-12);right=Math.max(right,b.right+12);bottom=Math.max(bottom,b.bottom+12);
  }
 }
 left=Math.max(0,Math.floor(left));top=Math.max(0,Math.floor(top));
 right=Math.min(innerWidth,Math.ceil(right));bottom=Math.min(innerHeight,Math.ceil(bottom));
 const data={type:'demo:bounds',viewport:innerWidth,x:left,y:top,width:Math.max(1,right-left),height:Math.max(1,bottom-top)};
 const key=JSON.stringify(data);if(key!==last){last=key;parent.postMessage(data,'*')}
};
const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(measure)}};
new MutationObserver(schedule).observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});
new ResizeObserver(schedule).observe(document.documentElement);
addEventListener('resize',schedule);addEventListener('load',schedule);schedule();
})();<\/script>`;
