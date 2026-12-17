// Общие контуры для SVG и объёмной геометрии.
function polygon(vertices, count = 64) {
  const lengths = vertices.map((p,i) => Math.hypot(p[0]-vertices[(i+1)%vertices.length][0],p[1]-vertices[(i+1)%vertices.length][1]));
  const total = lengths.reduce((a,b)=>a+b,0), result=[];
  for(let k=0;k<count;k++) { let d=k*total/count,i=0; while(d>lengths[i]&&i<lengths.length-1)d-=lengths[i++]; const a=vertices[i],b=vertices[(i+1)%vertices.length],t=d/lengths[i]; result.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]); }
  result.push([...result[0]]);return result;
}
// Толстая линия по средней кривой: контур с сужением от w0 к w1 и скруглённым концом
function stroke(center, w0, w1) {
  const n=center.length,left=[],right=[];
  center.forEach((p,i)=>{const a=center[Math.max(0,i-1)],b=center[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=w0+(w1-w0)*i/(n-1);left.push([p[0]-dy/l*w,p[1]+dx/l*w]);right.push([p[0]+dy/l*w,p[1]-dx/l*w]);});
  const end=center[n-1],cap=[];for(let k=1;k<6;k++){const t=k/6,q=right[n-1],r=left[n-1];const ang=Math.PI*t;const mx=(q[0]+r[0])/2,my=(q[1]+r[1])/2;cap.push([mx+(q[0]-mx)*Math.cos(ang)+(end[0]-center[n-2][0])*Math.sin(ang)*2.2,my+(q[1]-my)*Math.cos(ang)+(end[1]-center[n-2][1])*Math.sin(ang)*2.2]);}
  const pts=[...left,...cap.reverse().reverse(),...right.reverse()];pts.push([...pts[0]]);return pts;
}
// Средняя линия рога: от основания вверх, затем завиток внутрь (логарифмическая спираль)
function hornLine(sx, sy, ex, ey, cx, cy, side=-1) {
  const pts=[],bez=t=>{const u=1-t;const c1=[sx,sy-.22],c2=[ex,ey+.16];return [u*u*u*sx+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*ex,u*u*u*sy+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*ey];};
  for(let i=0;i<=18;i++)pts.push(bez(i/18));
  const r0=Math.hypot(ex-cx,ey-cy),a0=Math.atan2(ey-cy,ex-cx);
  for(let i=1;i<=34;i++){const t=i/34,a=a0+side*-1*t*Math.PI*2.05,r=r0*(1-t*.82);pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}
  return pts;
}
export const MOTIFS=[
  {id:'qoshqar',kk:'Қошқар мүйіз',pts:()=>[
    stroke(hornLine(.5,.66,.11,.4,.3,.36,-1),.06,.024),
    stroke(hornLine(.5,.66,.89,.4,.7,.36,1),.06,.024),
    stroke([[.5,.95],[.5,.8],[.5,.64]],.06,.05),
    polygon([[.5,.78],[.66,.97],[.34,.97]],40)]},
  {id:'synar',kk:'Сыңар мүйіз',pts:()=>[stroke(hornLine(.36,.7,.84,.38,.62,.34,1),.065,.026),stroke([[.36,.97],[.36,.82],[.36,.68]],.065,.06),polygon([[.36,.8],[.52,.97],[.2,.97]],40)]},
  {id:'tumar',kk:'Тұмарша',pts:()=>[polygon([[.28,.12],[.88,.72],[.13,.81]],60),polygon([[.29,.78],[.42,.79],[.39,.96],[.27,.93]],40)]},
  {id:'romb',kk:'Ромб',pts:()=>[polygon([[.5,.08],[.85,.5],[.5,.92],[.15,.5]],64)]},
  {id:'tort',kk:'Төрт құлақ',pts:()=>[polygon([[.4,.12],[.62,.12],[.62,.35],[.9,.35],[.9,.57],[.65,.57],[.65,.88],[.43,.88],[.43,.65],[.13,.65],[.13,.43],[.4,.43]],72)]}
];
export const COLORS=['#D94C43','#2448D8','#F2B84B','#17243B','#F7F1E3'];
export const COLOR_NAMES=['Маржан қызыл','Көк','Сары','Қою көк','Ақшыл'];
export const BACKGROUNDS=['#EDE3D0','#17243B','#2F6B5E'];
export const BACKGROUND_NAMES=['Табиғи киіз','Қою көк киіз','Жасыл киіз'];
export function motifPaths(id,flip=false){const motif=MOTIFS.find(m=>m.id===id);return motif?motif.pts().map(p=>p.map(([x,y])=>[flip?1-x:x,y])):[];}
export function motifSVG(item){if(!item)return '';return motifPaths(item.id,item.flip).map(p=>`<path d="M${p.map(([x,y])=>`${(x*100).toFixed(2)},${(y*100).toFixed(2)}`).join('L')}Z" fill="${item.color}"/>`).join('');}
export function boardSVG(cells,bg,axis=true){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="1200" height="800"><rect width="600" height="400" rx="4" fill="${bg}"/>${cells.map((item,i)=>`<g transform="translate(${i%6*100},${Math.floor(i/6)*100})">${motifSVG(item)}</g>`).join('')}${axis?'<path d="M300 0V400" stroke="#2448D8" stroke-width="2" stroke-dasharray="7 6"/>':''}</svg>`;}
export function initialCells(){const cells=Array(24).fill(null);[[0,'qoshqar',0,false],[2,'tumar',1,true],[7,'synar',2,false],[12,'tort',1,true],[14,'romb',0,false],[19,'qoshqar',3,true],[20,'synar',0,true]].forEach(([i,id,c,flip])=>cells[i]={id,color:COLORS[c],flip});return cells;}
export function mirroredCells(){const cells=initialCells();for(let r=0;r<4;r++)for(let c=0;c<3;c++){const item=cells[r*6+c];cells[r*6+5-c]=item?{...item,flip:!item.flip}:null;}return cells;}
