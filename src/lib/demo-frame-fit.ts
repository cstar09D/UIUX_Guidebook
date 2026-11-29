/** Reports the visible UI bounds without changing the iframe's device viewport. */
export const demoFrameFitScript = `<script>(()=>{
let pending=false,last='';
const measure=()=>{
 pending=false;
 const scene=document.querySelector('.scene');
 if(!scene)return;
 const compact=scene.classList.contains('is-preview')&&!scene.classList.contains('scene-modal');
 const card=compact?scene:scene.querySelector(':scope > .essential-card,:scope > .foundation-card,:scope > .expansion-card,:scope > .advanced-card,:scope > .fx-card,:scope > .pattern-card,:scope > .w2-card,:scope > .w3-card,:scope > .skeleton-demo,:scope > .modal-preview-window,:scope > .toast-example-surface,:scope > .combo-demo,:scope > .faq-wrap,:scope > .grid-demo' );
 const center=scene.querySelector(':scope > .demo-center');
 const modal=scene.querySelector('dialog[open]:modal');
 const modalSurface=scene.classList.contains('scene-modal')?scene.querySelector('.mock-app'):null;
 const targets=modalSurface?[modalSurface]:modal?[modal]:card?[card]:center?[...center.children]:[];
 const boxes=targets.filter(el=>{const s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'}).map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height);
 if(!boxes.length)return;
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
