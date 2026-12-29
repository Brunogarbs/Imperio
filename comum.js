// Base compartilhada por todos os jogos: utilidades, lista de participantes, desenhos e voz.
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const opt=(v,arr)=>arr.map(([a,t])=>`<option value="${esc(a)}"${String(a)===String(v)?' selected':''}>${esc(t)}</option>`).join('');
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a.at(-1);

// Redesenha a tela sem fechar os <details> que têm id
const paint=h=>{const ab=[...document.querySelectorAll('#app details[id]')].filter(d=>d.open).map(d=>d.id);$('app').innerHTML=h;ab.forEach(i=>{const d=$(i);if(d)d.open=true})};
let quit=false;
const calm=()=>{quit=false;Roda.mv=-1;Roda.err=''};
const leave=()=>`<div class="row" style="margin-top:28px;justify-content:center">${quit?'<span>Encerrar a partida?</span><button data-a="quit">Sim, encerrar</button><button data-a="stay">Continuar</button>':'<button class="txt" data-a="askquit">Encerrar partida</button>'}</div>`;
// Liga os botões (data-a) às ações do jogo e à lista de participantes
function iniciar(A,draw){
  Roda.draw=draw;
  const T={...Roda.A,askquit:()=>{quit=true;draw()},stay:()=>{quit=false;draw()},...A};
  $('app').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)T[b.dataset.a](+b.dataset.i)});
}

const COL=['#ffd21f','#ffffff','#5fd3c4','#7cb8ff','#ff9d4d','#c7e45a','#d9a6ff','#ffa3c4','#9be7ff','#e0c49a','#b9c2cc','#8ee6a0'];
const shield=(i,n,b=i)=>{const c=COL[b%COL.length],p=['','M20 0H40V26H20Z','M0 14H40V22H0Z','M0 26L20 10L40 26V34L20 18L0 34Z'][(b+Math.floor(b/12))%4];
return `<svg class="sh" viewBox="0 0 40 48" aria-hidden="true"><path d="M2 2H38V24Q38 39 20 46Q2 39 2 24Z" fill="${c}"/><clipPath id="c${i}"><path d="M2 2H38V24Q38 39 20 46Q2 39 2 24Z"/></clipPath><path d="${p}" style="fill:var(--ink)" opacity=".16" clip-path="url(#c${i})"/><path d="M2 2H38V24Q38 39 20 46Q2 39 2 24Z" fill="none" style="stroke:var(--ink)" stroke-width="3"/><text x="20" y="29" text-anchor="middle" font-family="Lexend,sans-serif" font-weight="800" font-size="20" style="fill:var(--ink)">${esc([...n][0].toUpperCase())}</text></svg>`};

// Desenhos do topo: cada participante é uma torre, um par de olhos ou uma casa
const arte={
imperio(n,dono,vez=-1){
  const w=Math.min(400/n,64),x0=(400-w*n)/2;
  let o='<circle cx="310" cy="66" r="42" fill="#ffd21f" opacity=".9"/><path d="M-1500 118H0Q70 72 150 108T290 96T400 112H1900V150H-1500Z" fill="#c9283a"/><path d="M-1500 134H0Q110 104 210 128T400 122H1900V150H-1500Z" fill="#8a1129"/><rect x="-1500" y="126" width="3400" height="24" fill="#5c0a1c"/>';
  for(let i=0;i<n;i++){
    const x=x0+i*w+w*.08,W=w*.84,h=44+(i*29)%38,y=150-h,m=W/5,own=dono?dono[i]:i,px=x+W/2,fw=Math.min(W*.8,24);
    o+=`<path d="M${px} ${y}V${y-30}" stroke="#38060f" stroke-width="1.6"/><path d="M${px} ${y-30}h${fw}l${-fw*.28} 6.5l${fw*.28} 6.5h${-fw}Z" fill="${COL[own%12]}"/><path d="M${x} 150V${y-m}h${m}v${m}h${m}v${-m}h${m}v${m}h${m}v${-m}h${m}V150Z" fill="#741026"/><path d="M${x} 150V${y+2}h${W*.32}V150Z" fill="#96203a"/><path d="M${px-W*.1} ${y+26}V${y+14}a${W*.1} ${W*.1} 0 0 1 ${W*.2} 0V${y+26}Z" fill="${vez===i?'#ffd21f':'#38060f'}"/>`;
  }
  return o},
detetive(n,fora=[],pisca=-1){
  const rows=n>10?2:1,per=Math.ceil(n/rows),w=Math.min(400/per,84),k=Math.min(w/84,.95);
  let o='<rect x="-1500" y="0" width="3400" height="150" fill="#063b36"/>';
  for(let i=0;i<n;i++){
    const r=Math.floor(i/per),c=r===rows-1?n-per*r:per,x=200+(i%per-(c-1)/2)*w,y=rows===1?78:46+r*62;
    o+=`<g transform="translate(${x} ${y}) scale(${k})">`;
    for(const s of[-1,1]){const cx=s*19;
      o+=fora.includes(i)?`<path d="M${cx-10}-7L${cx+10} 9M${cx+10}-7L${cx-10} 9" stroke="#5c8f87" stroke-width="5" stroke-linecap="round"/>`
      :i===pisca&&s>0?`<path d="M${cx-15} 0Q${cx} 13 ${cx+15} 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`
      :`<ellipse cx="${cx}" cy="0" rx="16" ry="21" fill="#fff"/><circle cx="${cx+((i*7)%3-1)*5}" cy="${((i*5)%3-1)*5}" r="9" fill="#06302c"/>`}
    o+=`<path d="M-34 -31Q-20 -40 -6 -31M6 -31Q20 -40 34 -31" fill="none" stroke="${fora.includes(i)?'#5c8f87':COL[i%12]}" stroke-width="6" stroke-linecap="round"/></g>`;
  }
  return o},
impostor(n,fora=[],imp=[]){
  const rows=n>8?2:1,per=Math.ceil(n/rows),w=Math.min(400/per,88),k=w/88*(rows>1?.95:1);
  let o='';
  for(let i=0;i<n;i++){
    const r=Math.floor(i/per),c=r===rows-1?n-per*r:per,x=200+(i%per-(c-1)/2)*w,y=(rows===1?72:38+r*66)+(i%2?7:-7)*k,q=imp.includes(i);
    o+=`<g transform="translate(${x} ${y}) scale(${k})" opacity="${fora.includes(i)&&!q?.35:1}"><path d="M-26 -28H26Q38 -28 38 -16V10Q38 22 26 22H2L${i%2?'14 40':'-14 40'}L-14 22H-26Q-38 22 -38 10V-16Q-38 -28 -26 -28Z" fill="${q?'#0a2140':COL[i%12]}"/>`
    +(q?'<text y="13" text-anchor="middle" font-family="Lexend,sans-serif" font-weight="800" font-size="44" fill="#ffd21f">?</text>':'<g fill="#0a2140"><circle cx="-17" cy="-3" r="5.5"/><circle cy="-3" r="5.5"/><circle cx="17" cy="-3" r="5.5"/></g>')+'</g>';
  }
  return o},
cidade(n,fora=[]){
  const w=Math.min(400/n,58),x0=(400-w*n)/2;
  let o='<path d="M322 18A30 30 0 1 0 352 60A25 25 0 1 1 322 18Z" fill="#ffe9a0"/>';
  for(let i=0;i<46;i++)o+=`<circle cx="${(i*197)%1300-450}" cy="${(i*53)%84+4}" r="${1+i%3*.5}" fill="#fff" opacity="${.35+i%4*.15}"/>`;
  o+='<path d="M-1500 122H0Q90 84 190 114T400 108H1900V150H-1500Z" fill="#37247a"/><rect x="-1500" y="138" width="3400" height="12" fill="#0d0a2e"/>';
  for(let i=0;i<n;i++){
    const x=x0+i*w+w*.07,W=w*.86,h=34+(i*31)%36,y=150-h,luz=fora.includes(i)?'#2b2360':'#ffd21f',jw=W*.24;
    o+=`<path d="M${x} 150V${y}L${x+W/2} ${y-W*.42}L${x+W} ${y}V150Z" fill="#17123f"/><path d="M${x-W*.05} ${y+1}L${x+W/2} ${y-W*.46}L${x+W*1.05} ${y+1}" fill="none" stroke="${fora.includes(i)?'#4b4475':COL[i%12]}" stroke-width="3" stroke-linecap="round"/>`;
    for(const s of[.17,.59])o+=`<rect x="${x+W*s}" y="${y+8}" width="${jw}" height="${jw*1.15}" fill="${luz}"/>`;
  }
  return o}};

// Participantes: a mesma lista vale para todos os jogos
const Roda={
  KEY:'roda-v1',MAX:20,n:[],err:'',mv:-1,draw(){},
  save(){store(this.KEY,this.n)},
  html(dica){const n=this.n.length,mv=this.mv;return `<h2>Quem vai jogar?</h2><p class="soft">Coloque os nomes na ordem da roda. Dá para digitar vários de uma vez, separados por vírgula. ${dica}</p>
  <form class="add" id="addf"><input id="pn" maxlength="300" autocomplete="off" aria-label="Nome do jogador" placeholder="Ana, Beto…"><button>Adicionar</button></form>
  <div class="err" role="alert">${esc(this.err)}</div>
  ${n>1?`<p class="soft" role="status">${mv>=0?`Agora toque na alça de quem vai trocar de lugar com ${esc(this.n[mv])}.`:'Mudou a roda? Arraste pela alça, ou toque na alça de duas pessoas para trocá-las de lugar.'}</p>`:''}
  <ul class="ps">${this.n.map((p,i)=>`<li class="${i===mv?'mv':''}"><button class="grip" data-a="grip" data-i="${i}" aria-pressed="${i===mv}" aria-label="Mover ${esc(p)}, posição ${i+1} de ${n}"><svg width="22" height="16" aria-hidden="true"><path d="M1 2H21M1 8H21M1 14H21" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button><i>${i+1}</i>${shield(i,p)}<span>${esc(p)}</span><button data-a="del" data-i="${i}" aria-label="Remover ${esc(p)}">×</button></li>`).join('')}</ul>`},
  start(min){const n=this.n.length;return `<div class="dock"><button class="go" data-a="begin" ${n<min?'disabled':''}>${n<min?`${min-n===1?'Falta 1 pessoa':`Faltam ${min-n} pessoas`}`:`Começar com ${n} pessoas`}</button></div>`},
  A:{
    del:i=>{Roda.n.splice(i,1);Roda.err='';Roda.mv=-1;Roda.save();Roda.draw()},
    grip:i=>{
      if(dragged)return;
      const n=Roda.n,m=Roda.mv;
      if(m<0)Roda.mv=i;else{[n[m],n[i]]=[n[i],n[m]];Roda.mv=-1;Roda.save()}
      Roda.draw();grip(i).focus({preventScroll:true})}}};
// Quem já jogava Império antes do hub não perde a lista
Roda.n=load(Roda.KEY)||(load('imperio-v1')?.ps||[]).map(p=>p.n);
$('app').addEventListener('submit',e=>{
  if(e.target.id!=='addf')return;
  e.preventDefault();Roda.err='';Roda.mv=-1;
  for(const n of $('pn').value.split(/[,;\n]/).map(s=>s.trim().slice(0,24)).filter(Boolean)){
    if(Roda.n.length>=Roda.MAX){Roda.err=`O limite é de ${Roda.MAX} pessoas.`;break}
    if(Roda.n.some(p=>p.toLowerCase()===n.toLowerCase())){Roda.err=`Já existe ${n} na roda. Use um apelido ou sobrenome.`;continue}
    Roda.n.push(n);
  }
  Roda.save();Roda.draw();$('pn').focus();
});

// Reordenar a roda: arrastar pela alça, ou setas do teclado
const grip=i=>document.querySelectorAll('.grip')[i];
const place=(a,b)=>{Roda.n.splice(b,0,...Roda.n.splice(a,1));Roda.mv=-1;Roda.save();Roda.draw()};
let drag=null,dragged=false;
function dragStep(){
  if(!drag)return;
  const d=drag,edge=110;
  if(d.on){
    const v=d.y<edge?d.y-edge:d.y>innerHeight-edge?d.y-innerHeight+edge:0;
    if(v)scrollBy(0,v/8);
    const last=d.box.length-1,me=d.box[d.i];
    const dy=Math.max(d.box[0].top-me.top,Math.min(d.box[last].bottom-me.bottom,d.y+scrollY-d.y0));
    d.to=d.i;
    d.box.forEach((b,k)=>{const mid=(b.top+b.bottom)/2;if(k>d.i&&me.bottom+dy>mid)d.to=k;if(k<d.i&&me.top+dy<mid&&k<d.to)d.to=k});
    const h=me.bottom-me.top+8;
    d.li.forEach((l,k)=>{l.style.transform=`translateY(${k===d.i?dy:k>d.i&&k<=d.to?-h:k<d.i&&k>=d.to?h:0}px)`});
  }
  requestAnimationFrame(dragStep);
}
$('app').addEventListener('pointerdown',e=>{
  const g=e.target.closest('.grip');if(!g||drag||e.button)return;
  const li=[...document.querySelectorAll('.ps li')],i=+g.dataset.i;dragged=false;
  drag={id:e.pointerId,i,to:i,li,y:e.clientY,y0:e.clientY+scrollY,on:false,box:li.map(l=>{const b=l.getBoundingClientRect();return{top:b.top+scrollY,bottom:b.bottom+scrollY}})};
  try{g.setPointerCapture(e.pointerId)}catch{}
  dragStep();
});
document.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  drag.y=e.clientY;
  if(!drag.on&&Math.abs(e.clientY+scrollY-drag.y0)>6){drag.on=dragged=true;drag.li[drag.i].classList.add('up');drag.li[0].parentNode.classList.add('drag')}
});
const drop=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const d=drag;drag=null;if(!d.on)return;
  setTimeout(()=>{dragged=false},300);
  place(d.i,e.type==='pointerup'?d.to:d.i);
};
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
$('app').addEventListener('keydown',e=>{
  const g=e.target.closest('.grip'),s={ArrowUp:-1,ArrowDown:1}[e.key];if(!g||!s||drag)return;
  e.preventDefault();const i=+g.dataset.i,j=i+s;if(j>=0&&j<Roda.n.length){place(i,j);grip(j).focus()}
});

// Voz do aparelho. No iPhone a primeira fala precisa sair no próprio toque: nada de await antes de say()
let voiceMsg='',why='',run=0,utt;
const voice=()=>{const v=speechSynthesis.getVoices().filter(v=>/^pt[-_]BR/i.test(v.lang));return v.find(v=>/luciana/i.test(v.name))||v.find(v=>v.default)||v.find(v=>/google|microsoft/i.test(v.name))||null};
const say=(t,v)=>new Promise(r=>{try{
  const u=utt=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.rate=.9;if(v)u.voice=v;
  let on=false;u.onstart=()=>{on=true};u.onend=()=>r(true);u.onerror=e=>{why=e.error||'erro';r(false)};
  setTimeout(()=>{if(!on){why='sem resposta';r(false)}},4000);setTimeout(()=>r(on),Math.max(8000,t.length*140));
  speechSynthesis.speak(u)}catch{why='sem suporte';r(false)}});
async function speak(name,id){
  let v=null;try{v=voice()}catch{}
  if(await say(name,v))return true;
  if(id!==run||why==='sem suporte')return false;
  // Segunda chance com a voz padrão do sistema
  try{speechSynthesis.cancel()}catch{}
  await wait(150);
  return id===run&&say(name,null);
}
const hush=()=>{run++;try{if(speechSynthesis.speaking||speechSynthesis.pending)speechSynthesis.cancel()}catch{}};
async function testVoice(){
  hush();const id=run,tell=t=>{voiceMsg=t;const e=$('vm');if(e)e.textContent=t};
  const p=speak('Capivara',id);tell('Falando…');const ok=await p;if(id!==run)return;
  tell(ok?'O celular falou “Capivara”. Se não ouviu, desligue o modo silencioso e aumente o volume.':`O celular não conseguiu falar (${why}). Abra o jogo direto no Safari ou no Chrome, ou escolha “Alguém lê”.`);
}
// Lê um texto longo frase por frase; devolve false se o celular não conseguir falar
async function narrar(t){
  hush();const id=run;
  for(const f of t.match(/[^.!?…]+[.!?…]+["”]?|[^.!?…]+$/g)||[]){const ok=await speak(f.trim(),id);if(id!==run)return true;if(!ok)return false}
  return true;
}
try{speechSynthesis.getVoices()}catch{}
// No Safari, pede para o som tocar como mídia
try{navigator.audioSession.type='playback'}catch{}
addEventListener('pagehide',hush);
