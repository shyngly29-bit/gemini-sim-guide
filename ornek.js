import {MOTIFS,COLORS,COLOR_NAMES,BACKGROUNDS,BACKGROUND_NAMES,motifPaths,motifSVG,boardSVG,initialCells} from './ornek-motifs.js';
const lessonRoot=document.getElementById('ornek');
const $=id=>lessonRoot?.querySelector(`[id="${id}"]`);
const clone=value=>JSON.parse(JSON.stringify(value));
export function pairCorrect(left,right){return !left&&!right||!!left&&!!right&&left.id===right.id&&left.color===right.color&&left.flip!==right.flip;}
export function initializeLesson(){
  if(!lessonRoot)return;
  const key='sabaq-ornegi-v1';let state={cells:initialCells(),bg:BACKGROUNDS[0],reason:'',unlocked:false,free:false,axis:true};
  let storageOK=true;
  try { const saved=JSON.parse(localStorage.getItem(key));if(saved&&Array.isArray(saved.cells)&&saved.cells.length===24&&saved.cells.every(c=>c===null||MOTIFS.some(m=>m.id===c.id)&&COLORS.includes(c.color)&&typeof c.flip==='boolean')&&BACKGROUNDS.includes(saved.bg)&&typeof saved.reason==='string'){
    state={...state,...saved,free:!!saved.free,unlocked:!!saved.unlocked,axis:saved.axis!==false};
    if(!state.free){const initial=initialCells();for(let i=0;i<24;i++)if(i%6<3)state.cells[i]=initial[i];}
  }}catch{storageOK=false;}
  let tool={id:MOTIFS[0].id,color:COLORS[0],flip:false},selected=null,history=[],results=null,panel=null,panelPromise=null,previewOpen=false,previewVersion=0;
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));storageOK=true;$('saveStatus').textContent='Жұмысың мен жауабың сақталды.';}catch{storageOK=false;$('saveStatus').textContent='Браузерде сақтау қолжетімсіз. Жұмысыңды PNG ретінде сақта.';}};
  const remember=()=>{history.push(clone(state));if(history.length>60)history.shift();results=null;};
  const feedback=(text,success=false)=>{$('feedback').textContent=text;$('feedback').classList.toggle('success',success);};
  const changed=()=>{results=null;feedback(state.free?'Өз композицияңды құрастыр. Енді барлық торды өзгерте аласың.':'Өзгеріс енгізілді. Өрнекті қайта тексер.');render();save();};
  function updateTools(){
    lessonRoot.querySelectorAll('[data-motif]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.motif===tool.id));
    lessonRoot.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.color===tool.color));
    lessonRoot.querySelectorAll('[data-bg]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.bg===state.bg));
    $('flip').setAttribute('aria-pressed',tool.flip);$('undo').disabled=!history.length;$('erase').disabled=selected===null||!state.cells[selected];
    $('toolStatus').textContent=`${MOTIFS.find(m=>m.id===tool.id).kk} · ${COLOR_NAMES[COLORS.indexOf(tool.color)]} · ${tool.flip?'Айнадай бағыт':'Бастапқы бағыт'}${selected===null?'':` · ${Math.floor(selected/6)+1}-жол, ${selected%6+1}-баған таңдалды`}`;
  }
  async function updatePreview(){if(!previewOpen)return;const version=++previewVersion;if(!panel){panelPromise??=createPanel($('panelCanvas'),$('panelFallback'));panel=await panelPromise;}if(version!==previewVersion)return;panel.update(state.cells,state.bg);}
  function render(){
    const focus=document.activeElement?.dataset.cell;const board=$('board');board.style.background=state.bg;board.classList.toggle('axis',state.axis);
    board.innerHTML=state.cells.map((item,i)=>{const locked=!state.free&&i%6<3;const desc=item?`${MOTIFS.find(m=>m.id===item.id).kk}, ${COLOR_NAMES[COLORS.indexOf(item.color)]}, ${item.flip?'айнадай бағыт':'бастапқы бағыт'}`:'бос';return `<button class="cell${selected===i?' selected':''}${results&&i%6>=3?(results[i]?' correct':' incorrect'):''}" data-cell="${i}" aria-label="${Math.floor(i/6)+1}-жол, ${i%6+1}-баған: ${desc}${locked?', үлгі':''}" aria-disabled="${locked}" aria-pressed="${selected===i}"><svg viewBox="0 0 100 100" aria-hidden="true">${motifSVG(item)}</svg></button>`;}).join('');
    if(focus!==undefined)board.querySelector(`[data-cell="${focus}"]`)?.focus({preventScroll:true});
    $('modeLabel').textContent=state.free?'02 / Еркін құрастыру':'01 / Симметрияны зерттеу';$('freeMode').hidden=!state.unlocked||state.free;$('axisControl').hidden=!state.free;$('check').hidden=state.free;$('showAxis').checked=state.axis;
    lessonRoot.querySelector('.board-labels').innerHTML=state.free?'<span>Өз композицияң</span><span>Өзің құрастыр</span>':'<span>Үлгі</span><span>Сенің өрнегің</span>';
    updateTools();updatePreview();
  }
  $('motifTools').innerHTML=MOTIFS.map(m=>`<button data-motif="${m.id}" aria-pressed="false"><svg viewBox="0 0 100 100" aria-hidden="true">${motifSVG({id:m.id,color:'#242424',flip:false})}</svg>${m.kk}</button>`).join('');
  $('colorTools').innerHTML=COLORS.map((c,i)=>`<button data-color="${c}" style="--swatch:${c}" aria-label="${COLOR_NAMES[i]}" title="${COLOR_NAMES[i]}" aria-pressed="false"></button>`).join('');
  $('backgroundTools').innerHTML=BACKGROUNDS.map((c,i)=>`<button data-bg="${c}" style="--swatch:${c}" aria-label="${BACKGROUND_NAMES[i]}" title="${BACKGROUND_NAMES[i]}" aria-pressed="false"></button>`).join('');
  $('motifTools').addEventListener('click',e=>{const b=e.target.closest('[data-motif]');if(!b)return;tool.id=b.dataset.motif;if(selected!==null){remember();state.cells[selected]={...tool};changed();}else updateTools();});
  $('colorTools').addEventListener('click',e=>{const b=e.target.closest('[data-color]');if(!b)return;tool.color=b.dataset.color;if(selected!==null){remember();state.cells[selected]={...tool};changed();}else updateTools();});
  $('backgroundTools').addEventListener('click',e=>{const b=e.target.closest('[data-bg]');if(!b)return;remember();state.bg=b.dataset.bg;changed();});
  $('board').addEventListener('click',e=>{const b=e.target.closest('[data-cell]');if(!b)return;const i=Number(b.dataset.cell);if(!state.free&&i%6<3){feedback('Бұл — үлгі. Өрнекті осьтің оң жағына құрастыр.');return;}if(state.cells[i]){selected=selected===i?null:i;if(selected!==null)tool={...state.cells[i]};render();}else{remember();state.cells[i]={...tool};selected=null;changed();}});
  $('flip').addEventListener('click',()=>{tool.flip=!tool.flip;if(selected!==null){remember();state.cells[selected]={...tool};changed();}else updateTools();});
  $('erase').addEventListener('click',()=>{if(selected===null)return;remember();state.cells[selected]=null;selected=null;changed();});
  $('undo').addEventListener('click',()=>{if(!history.length)return;state=history.pop();selected=null;$('reason').value=state.reason;changed();});
  $('check').addEventListener('click',()=>{results={};let correct=0;for(let r=0;r<4;r++)for(let c=3;c<6;c++){const i=r*6+c;results[i]=pairCorrect(state.cells[r*6+5-c],state.cells[i]);if(results[i])correct++;}if(correct===12){state.unlocked=true;feedback('Симметрия дұрыс! 12 жұптың бәрі сәйкес. Енді еркін құрастыруға өте аласың.',true);save();}else feedback(`${correct}/12 жұп дұрыс. Бос торлар да есептеледі. Белгіленген торлардың оське дейінгі қашықтығын, мотивін, түсін және бағытын салыстыр.`);render();});
  $('freeMode').addEventListener('click',()=>{remember();state.free=true;selected=null;changed();});
  $('showAxis').addEventListener('change',()=>{remember();state.axis=$('showAxis').checked;changed();});
  $('reason').value=state.reason;$('reason').addEventListener('input',()=>{state.reason=$('reason').value;save();});
  $('reset').addEventListener('click',()=>{remember();state={cells:initialCells(),bg:BACKGROUNDS[0],reason:'',unlocked:false,free:false,axis:true};selected=null;tool={id:MOTIFS[0].id,color:COLORS[0],flip:false};$('reason').value='';changed();feedback('Жаңа әрекетке дайын. Алдыңғы жұмысты «Болдырмау» арқылы қайтара аласың.');});
  $('previewButton').addEventListener('click',()=>{previewOpen=true;$('panelPreview').hidden=false;lessonRoot.querySelector('.lesson-layout').classList.add('has-preview');updatePreview();});
  $('closePreview').addEventListener('click',()=>{previewOpen=false;++previewVersion;$('panelPreview').hidden=true;lessonRoot.querySelector('.lesson-layout').classList.remove('has-preview');$('previewButton').focus();});
  $('savePNG').addEventListener('click',async()=>{const b=$('savePNG');b.disabled=true;let url;try{url=URL.createObjectURL(new Blob([boardSVG(state.cells,state.bg,state.axis)],{type:'image/svg+xml;charset=utf-8'}));const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url;});const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=800;canvas.getContext('2d').drawImage(img,0,0);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error();const downloadURL=URL.createObjectURL(blob),a=document.createElement('a');a.href=downloadURL;a.download='menin-ornegim.png';a.click();setTimeout(()=>URL.revokeObjectURL(downloadURL),1000);feedback('Өрнегің PNG ретінде дайын. Түстер туралы жауабың браузерде бөлек сақталады.');}catch{feedback('Суретті сақтау мүмкін болмады. Қайта байқап көр.');}finally{if(url)URL.revokeObjectURL(url);b.disabled=false;}});
  render();$('saveStatus').textContent=storageOK?'Жұмыс автоматты түрде сақталады.':'Браузерде сақтау қолжетімсіз. PNG сақтау батырмасын қолдан.';
}

// Один лёгкий рендерер для обеих панелей; SVG остаётся независимым.
export async function createPanel(canvas,fallback,{hero=false}={}){
  let THREE,renderer;
  const flat={update(cells,bg){canvas.hidden=true;fallback.hidden=false;fallback.innerHTML=boardSVG(cells,bg,false);}};
  try{const probe=document.createElement('canvas');if(!probe.getContext('webgl2')&&!probe.getContext('webgl'))return flat;THREE=await import('three');renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});}catch{return flat;}
  canvas.hidden=false;fallback.hidden=true;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,matchMedia('(max-width:700px)').matches?1.25:1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,100);camera.position.set(0,0,11.8);
  const group=new THREE.Group();scene.add(group);group.rotation.set(hero?-.14:-.12,hero?-.2:.12,hero?-.07:0);
  scene.add(new THREE.HemisphereLight(0xffffff,0x68778b,2.4));const light=new THREE.DirectionalLight(0xfff4e4,3.5);light.position.set(-3,5,8);light.castShadow=true;light.shadow.mapSize.set(1024,1024);Object.assign(light.shadow.camera,{left:-5,right:5,top:5,bottom:-5});light.shadow.normalBias=.025;light.shadow.bias=-.0001;light.shadow.radius=4;scene.add(light);
  const textureCanvas=document.createElement('canvas');textureCanvas.width=textureCanvas.height=128;const ctx=textureCanvas.getContext('2d'),pixels=ctx.createImageData(128,128);for(let i=0;i<pixels.data.length;i+=4){const v=185+Math.random()*70;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255;}ctx.putImageData(pixels,0,0);const texture=new THREE.CanvasTexture(textureCanvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(8,6);
  const baseMaterial=new THREE.MeshStandardMaterial({color:'#EDE3D0',roughness:1,bumpMap:texture,bumpScale:.026,map:texture});const base=new THREE.Mesh(new THREE.BoxGeometry(6.25,4.25,.16),baseMaterial);base.position.z=-.12;base.receiveShadow=true;base.castShadow=true;group.add(base);
  // Войлочная кайма по краю панели — выглядит как настоящий тұскиіз
  const trimMat=new THREE.MeshStandardMaterial({color:'#D94C43',roughness:1,map:texture,bumpMap:texture,bumpScale:.02});
  [[0,2.2,6.65,.3],[0,-2.2,6.65,.3],[-3.2,0,.3,4.7],[3.2,0,.3,4.7]].forEach(([x,y,w,h])=>{const t=new THREE.Mesh(new THREE.BoxGeometry(w,h,.24),trimMat);t.position.set(x,y,-.1);t.castShadow=true;t.receiveShadow=true;group.add(t);});
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.ShadowMaterial({opacity:.13}));shadow.position.z=-.34;shadow.receiveShadow=true;scene.add(shadow);
  const borderPoints=[[-3.02,-2.02],[3.02,-2.02],[3.02,2.02],[-3.02,2.02],[-3.02,-2.02]].map(([x,y])=>new THREE.Vector3(x,y,-.025));const border=new THREE.Line(new THREE.BufferGeometry().setFromPoints(borderPoints),new THREE.LineDashedMaterial({color:0x796d5b,dashSize:.045,gapSize:.04}));border.computeLineDistances();group.add(border);
  let ornaments=[],visible=false,raf=0,elapsed=0,last=0,pointer={x:0,y:0},dragging=false,start={x:0,y:0},angle={x:-.12,y:.12},dirty=true;
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  function resize(){const rect=canvas.getBoundingClientRect();if(rect.width<1||rect.height<1)return;renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;camera.position.z=hero?(camera.aspect<1?15.5/Math.max(.75,camera.aspect):11.6):(camera.aspect<1?13.5:11.8);camera.updateProjectionMatrix();dirty=true;wake();}
  const ease=t=>1-Math.pow(1-t,3);
  function frame(time){raf=0;if(!visible||document.hidden)return;const dt=last?Math.min((time-last)/1000,.06):0;last=time;elapsed+=dt;let animating=false;
    ornaments.forEach((obj,i)=>{const t=motion.matches?1:Math.min(1,Math.max(0,(elapsed-i*.09)/.65));const e=ease(t);if(t<1)animating=true;obj.position.z=hero?(1-e)*1.4:0;obj.position.x=obj.userData.x+(hero?(1-e)*(i%2?1:-1)*.7:0);obj.position.y=obj.userData.y+(hero?(1-e)*1.7:0);obj.scale.z=.03+.97*e;obj.visible=t>0;obj.children.filter(c=>c.isLine).forEach(line=>line.geometry.setDrawRange(0,Math.floor(line.userData.count*e)));});
    if(hero){const rect=canvas.closest('section').getBoundingClientRect(),scroll=Math.min(1,Math.max(0,-rect.top/rect.height));const tx=motion.matches?-.14:-.14+pointer.y*.17,ty=motion.matches?-.2:-.2+pointer.x*.17+scroll*.12;group.rotation.x+=(tx-group.rotation.x)*.09;group.rotation.y+=(ty-group.rotation.y)*.09;group.scale.setScalar(1-(motion.matches?0:scroll*.08));if(Math.abs(tx-group.rotation.x)+Math.abs(ty-group.rotation.y)>.001)animating=true;}else{group.rotation.x=angle.x;group.rotation.y=angle.y;}
    if(dirty||animating){renderer.render(scene,camera);dirty=false;}if(animating)raf=requestAnimationFrame(frame);
  }
  function wake(){dirty=true;if(!raf&&visible&&!document.hidden){last=0;raf=requestAnimationFrame(frame);}}
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0;}},{threshold:0}).observe(canvas);
  new ResizeObserver(resize).observe(canvas);document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else wake();});motion.addEventListener('change',wake);
  if(hero){canvas.addEventListener('pointermove',e=>{if(motion.matches)return;const r=canvas.getBoundingClientRect();pointer={x:(e.clientX-r.left)/r.width*2-1,y:(e.clientY-r.top)/r.height*2-1};wake();});canvas.addEventListener('pointerleave',()=>{pointer={x:0,y:0};wake();});window.addEventListener('scroll',()=>{if(visible)wake();},{passive:true});}
  else{canvas.addEventListener('pointerdown',e=>{dragging=true;start={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!dragging)return;angle.y+=(e.clientX-start.x)*.008;angle.x=Math.max(-.85,Math.min(.85,angle.x+(e.clientY-start.y)*.008));start={x:e.clientX,y:e.clientY};wake();});for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>dragging=false);canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();angle.y+=e.key==='ArrowLeft'?-.12:.12;wake();}});}
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);visible=false;canvas.hidden=true;fallback.hidden=false;});
  resize();
  return {update(cells,bg){fallback.innerHTML=boardSVG(cells,bg,false);baseMaterial.color.set(bg);border.material.color.set(bg==='#EDE3D0'?0x796d5b:0xede3d0);ornaments.forEach(o=>{group.remove(o);o.traverse(child=>{child.geometry?.dispose();if(child.material)child.material.dispose();});});ornaments=[];
    cells.forEach((item,index)=>{if(!item)return;const root=new THREE.Group(),x=index%6-3,y=2-Math.floor(index/6);root.userData={x,y};root.position.set(x,y,0);const material=new THREE.MeshStandardMaterial({color:item.color,map:texture,bumpMap:texture,bumpScale:.018,roughness:1});
      motifPaths(item.id,item.flip).forEach(points=>{const shape=new THREE.Shape(points.map(([px,py])=>new THREE.Vector2(px,-py)));const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:hero?.12:.07,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.009,bevelThickness:.012,curveSegments:12}),material);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);const linePoints=points.map(([px,py])=>new THREE.Vector3(px,-py,hero?.142:.089));const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(linePoints),new THREE.LineDashedMaterial({color:item.color==='#F7F1E3'?0x796d5b:0xf7f1e3,dashSize:.027,gapSize:.027,transparent:false}));line.userData.count=linePoints.length;line.computeLineDistances();root.add(line);});group.add(root);ornaments.push(root);});elapsed=0;wake();}
  };
}

initializeLesson();
