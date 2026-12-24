'use strict';
const $=id=>document.getElementById(id);
$('year').textContent=new Date().getFullYear();
const owner=location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i)?.[1];
if(owner){
  const project=location.pathname.split('/')[1];
  const repo=project && project!=='index.html'?project:location.hostname;
  const releases='https://github.com/'+owner+'/'+repo+'/releases';
  document.querySelectorAll('a[download]').forEach(a=>a.href=releases+'/latest/download/Pulse.dmg');
  $('releases').hidden=false;
  $('releases').href=releases;
  fetch('https://api.github.com/repos/'+owner+'/'+repo+'/releases/latest',{credentials:'omit',referrerPolicy:'no-referrer'})
    .then(r=>r.json()).then(r=>{
      const asset=r.assets?.find(a=>a.name==='Pulse.dmg');
      if(asset)document.querySelectorAll('.version').forEach(el=>el.textContent=r.tag_name+' · '+(asset.size/1e6).toFixed(2)+' MB · macOS 14+ · Apple Silicon');
    }).catch(()=>{});
}
const shapes=[
'M6 5h12v14H6z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3',
'M2 4h20v13H2z M12 17v3m-5 0h10',
'M2 6h20v12H2z M6 10v4m4-4v4m4-4v4m4-4v4M5 18v2m4-2v2m5-2v2m5-2v2',
'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0M12 12v6M17 6h3m-3 4h2',
'M12 3v18m-7-7 7 7 7-7','M12 21V3m-7 7 7-7 7 7',
'M3 4h18v16H3z M3 9h18m-5-3h2',
'M3 7h6m4 0h8M3 17h11m4 0h3M9 4v6h4V4zM14 14v6h4v-6z',
'M20 9a8 8 0 1 0 0 6M20 3v6h-6M12 8v5l3 2',
'M4 12h16M9 7l-5 5 5 5M15 7l5 5-5 5',
'M12 2l8 3v7q0 6-8 10-8-4-8-10V5zM8 12l3 3 5-6'
];
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+shapes[i]+'"/></svg>';
$('cards').innerHTML=[
[0,'CPU & GPU','See processor and graphics activity side by side, in whole percentages.'],
[2,'Available memory','See an estimate of available RAM in GB, including inactive memory.'],
[3,'Temperature','Check the warmest available power management sensor in °C.'],
[4,'Network activity','Watch downloads and uploads, or display the result of your last manual speed test.'],
[7,'Your layout','Pick the readings you want, drag them into order and switch between icons and labels.'],
[8,'Your timing','Set a separate refresh interval for each reading, from one second to a minute.'],
[9,'One-click collapse','Hide the numbers behind one icon. Click it for a quick look or expand the full row.'],
[6,'Ready at login','Choose whether Pulse starts with your Mac and whether it opens expanded.'],
[10,'Local by design','Keep your preferences on your Mac. No account or internet required for local readings.']
].map(([i,h,p])=>'<article>'+icon(i)+'<h3>'+h+'</h3><p>'+p+'</p></article>').join('');
const data=['CPU','GPU','Available RAM','Temperature','Download','Upload'].map((name,i)=>({name,i,on:true,delay:[2,2,2,6,1,1][i],step:0}));
const samples=[['12%','15%','9%','17%'],['8%','6%','11%','7%'],['2.4 GB','2.5 GB','2.6 GB','2.3 GB'],['42°C','41°C','43°C','42°C'],['12 MB/s','8 MB/s','14 MB/s','16 MB/s'],['2 MB/s','3 MB/s','1 MB/s','4 MB/s']];
let open=true,icons=true,elapsed=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function paint(){
  $('values').innerHTML=data.filter(d=>d.on).map(d=>'<span title="'+d.name+'">'+(icons?icon(d.i):['CPU: ','GPU: ','RAM: ','','↓ ','↑ '][d.i])+samples[d.i][d.step]+'</span>').join('');
}
function toggle(){
 open=!open;$('values').hidden=!open;$('arrow').textContent=open?'›':'‹';
 const action=open?'Collapse':'Expand';
 $('meter').setAttribute('aria-expanded',String(open));$('meter').setAttribute('aria-label',action+' statistics');
 $('panelToggle').textContent=action;
 document.querySelector('.hint').textContent='Click the arrow to '+action.toLowerCase()+' Pulse ↗';
}
$('meter').onclick=$('panelToggle').onclick=toggle;
function move(a,b){
 if(b<0||b>=data.length||a===b)return;
 data.splice(b,0,data.splice(a,1)[0]);rows();paint();
 $('rows').children[b].querySelector('.handle').focus({preventScroll:true});
}
function rows(){
 $('rows').replaceChildren();
 data.forEach((d,j)=>{
  const el=document.createElement('div');el.className='item';
  el.innerHTML='<button class="handle" aria-label="Reorder '+d.name+' with up and down keys">⠿</button>'+icon(d.i)+'<strong>'+d.name+'</strong><button class="move" aria-label="Move '+d.name+' up">↑</button><button class="move" aria-label="Move '+d.name+' down">↓</button><select aria-label="'+d.name+' refresh interval">'+[1,2,3,4,5,6,10,15,30,60].map(n=>'<option value="'+n+'">'+n+' s</option>').join('')+'</select><input class="switch" type="checkbox" aria-label="Show '+d.name+'">';
  const [handle,up,down,select,check]=el.querySelectorAll('button,select,input');
  up.disabled=!j;down.disabled=j===data.length-1;
  up.onclick=()=>move(j,j-1);down.onclick=()=>move(j,j+1);
  select.value=d.delay;select.onchange=()=>{d.delay=+select.value;d.next=elapsed+d.delay};
  check.checked=d.on;check.onchange=()=>{d.on=check.checked;paint()};
  handle.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();move(j,j+(e.key==='ArrowUp'?-1:1))}};
  el.onpointerdown=e=>{
    if(e.button!==0||e.target.closest('select,input,.move')||(e.pointerType==='touch'&&e.target!==handle))return;
    e.preventDefault();handle.setPointerCapture(e.pointerId);el.classList.add('moving');
    const start=e.clientY;
    handle.onpointermove=ev=>el.style.transform='translateY('+(ev.clientY-start)+'px)';
    handle.onlostpointercapture=()=>{el.style.transform='';el.classList.remove('moving');handle.onpointermove=null};
    handle.onpointerup=ev=>move(j,Math.min(5,Math.max(0,j+Math.round((ev.clientY-start)/el.offsetHeight))));
  };
  $('rows').append(el);
 });
}
$('look').innerHTML='<label class="setting"><span>Use icons instead of labels</span><input id="icons" class="switch" type="checkbox" checked></label><label class="setting"><span>Text size</span><input id="size" type="range" min="9" max="16" value="13"></label><label class="setting"><span>Spacing</span><input id="spacing" type="range" min="2" max="17" value="12"></label>';
$('icons').onchange=()=>{icons=$('icons').checked;paint()};
$('size').oninput=()=>$('values').style.fontSize=$('size').value+'px';
$('spacing').oninput=()=>$('values').style.gap=$('spacing').value+'px';
for(const id of ['look','metrics'])$(id+'Tab').onclick=()=>{
 for(const t of ['look','metrics']){$(t).hidden=t!==id;$(t+'Tab').setAttribute('aria-pressed',String(t===id))}
};
rows();paint();
let timer;
new IntersectionObserver(([entry])=>{
 clearInterval(timer);
 if(entry.isIntersecting)timer=setInterval(()=>{
  if(!open||document.hidden||reduced.matches)return;
  elapsed++;
  for(const d of data)if(d.on&&elapsed>=(d.next||d.delay)){d.step=(d.step+1)%4;d.next=elapsed+d.delay}
  paint();
 },1000);
}).observe($('meter'));
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('reveal');reveal.unobserve(e.target)}}));
document.querySelectorAll('.block').forEach(s=>reveal.observe(s));
