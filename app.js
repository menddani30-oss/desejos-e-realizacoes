const KEY='desejos-realizacoes-v1';
let data={wishes:[],achievements:[],notes:[],counters:[]};
let editing={wishes:null,achievements:null,notes:null,counters:null};
let calendarMonth=new Date();
let counterImage='';
let pendingImages={wishes:'',achievements:''};
const $=id=>document.getElementById(id);
const newId=()=>window.crypto?.randomUUID?crypto.randomUUID():`id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
let selectedCalendarDate=today();
function load(){try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved&&Array.isArray(saved.wishes)&&Array.isArray(saved.achievements)&&Array.isArray(saved.notes))data={...data,...saved,counters:Array.isArray(saved.counters)?saved.counters:[]};$('saveStatus').textContent='● Dados carregados deste navegador';}catch(e){console.error('Falha ao carregar dados:',e);$('saveStatus').textContent='⚠ O navegador bloqueou o armazenamento. Use Exportar backup para guardar seus dados.';}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));const check=JSON.parse(localStorage.getItem(KEY)||'null');if(!check)throw new Error('A gravação não foi confirmada.');$('saveStatus').textContent='● Salvo neste navegador';render();}catch(e){console.error('Falha ao salvar:',e);$('saveStatus').textContent='⚠ Não foi possível salvar neste navegador. Exporte um backup.';alert('O navegador não permitiu salvar os dados. Isso pode acontecer ao abrir o HTML diretamente como arquivo. Abra o aplicativo por um endereço HTTPS ou use Exportar backup para não perder seus registros.');}}
function escapeHTML(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function dateLabel(s){if(!s)return 'Data não informada';const [y,m,d]=s.split('-');return `${d}/${m}/${y}`;}
function imageHTML(src){return src?`<img src="${src}" alt="Imagem anexada">`:'';}
function daysSince(start,end=today()){const a=new Date(start+'T00:00:00');const b=new Date(end+'T00:00:00');return Math.max(0,Math.floor((b-a)/86400000));}
function card(item,type){const isNote=type==='notes';const meta=type==='wishes'?escapeHTML(item.category)+' · Prazo: '+dateLabel(item.date):dateLabel(item.date||item.created);const content=item.desc||item.text||'';const detailImage=!isNote&&item.image?imageHTML(item.image):'';return `<article class="panel item"><div class="itembody"><div class="item-summary">${!isNote&&item.image?`<img src="${item.image}" alt="Miniatura de ${escapeHTML(item.title)}">`:''}<div class="item-summary-text"><div class="meta">${meta}</div><h3>${escapeHTML(item.title)}</h3><div class="small">${content?escapeHTML(content.slice(0,90))+(content.length>90?'…':''):'Abra para visualizar os detalhes.'}</div></div></div><button class="expand-btn" data-expand="${type}:${item.id}" aria-expanded="false">＋ Abrir detalhes</button><div class="item-details" id="detail-${type}-${item.id}" hidden>${detailImage}<div class="meta">${meta}</div><p>${escapeHTML(content||'Nenhuma descrição adicionada.')}</p><div class="actions"><button data-edit="${type}:${item.id}">Editar</button><button data-delete="${type}:${item.id}">Excluir</button>${type==='wishes'?`<button class="primary" data-complete="${item.id}">Marcar realizada</button>`:''}</div></div></div></article>`;}
function counterCard(x){const days=daysSince(x.start,x.completedDate||today());return `<article class="panel item"><div class="itembody"><div class="item-summary">${x.image?`<img src="${x.image}" alt="Miniatura de ${escapeHTML(x.title)}">`:''}<div class="item-summary-text"><div class="meta">Início: ${dateLabel(x.start)}${x.completedDate?' · Concluído em: '+dateLabel(x.completedDate):''}</div><h3>${escapeHTML(x.title)}</h3><div class="counter-number">${days} ${days===1?'dia':'dias'}</div></div></div><button class="expand-btn" data-expand="counters:${x.id}" aria-expanded="false">＋ Abrir detalhes</button><div class="item-details" id="detail-counters-${x.id}" hidden>${x.image?`<img src="${x.image}" alt="Imagem de ${escapeHTML(x.title)}">`:''}<div class="meta">${x.completedDate?'Contagem encerrada em '+dateLabel(x.completedDate):'Contando dias corridos desde '+dateLabel(x.start)}</div><p>${escapeHTML(x.desc||'Nenhuma anotação adicionada.')}</p><div class="actions"><button data-edit="counters:${x.id}">Editar</button>${!x.completedDate?`<button class="primary" data-counter-complete="${x.id}">Marcar como concluído</button>`:`<button data-counter-reopen="${x.id}">Reabrir contagem</button>`}<button data-delete="counters:${x.id}">Excluir</button></div></div></div></article>`;}
function render(){ $('wishCount').textContent=data.wishes.length;$('doneCount').textContent=data.achievements.length;$('noteCount').textContent=data.notes.length;$('counterCount').textContent=data.counters.filter(x=>!x.completedDate).length;
[['wishes','wishList','Nenhum desejo cadastrado ainda.'],['achievements','achievementList','Suas realizações aparecerão aqui.'],['notes','noteList','Nenhuma anotação por enquanto.']].forEach(([k,id,msg])=>$(id).innerHTML=data[k].length?data[k].slice().reverse().map(x=>card(x,k)).join(''):`<div class="empty">${msg}</div>`);
$('counterList').innerHTML=data.counters.length?data.counters.slice().reverse().map(counterCard).join(''):'<div class="empty">Nenhuma contagem iniciada. Adicione uma data para começar.</div>';renderCalendar();}
function readImage(file){return new Promise((resolve,reject)=>{if(!file)return resolve('');if(!file.type.startsWith('image/'))return reject(new Error('Selecione um arquivo de imagem.'));if(file.size>3*1024*1024)return reject(new Error('A imagem deve ter até 3 MB.'));const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});}
function imageInput(input,preview,key){$(input).addEventListener('change',async e=>{try{pendingImages[key]=await readImage(e.target.files[0]);$(preview).src=pendingImages[key];$(preview).style.display=pendingImages[key]?'block':'none';}catch(err){alert(err.message);e.target.value='';}});}
imageInput('wishImage','wishPreview','wishes');imageInput('achievementImage','achievementPreview','achievements');
$('counterImage').addEventListener('change',async e=>{try{counterImage=await readImage(e.target.files[0]);}catch(err){alert(err.message);e.target.value='';}});
function resetForm(type){editing[type]=null;pendingImages[type]='';if(type==='wishes'){$('wishForm').reset();$('wishPreview').style.display='none';$('wishFormTitle').textContent='Adicionar um desejo';$('wishSubmit').textContent='Adicionar à lista';$('wishCancel').classList.add('hidden');}if(type==='achievements'){$('achievementForm').reset();$('achievementPreview').style.display='none';$('achievementFormTitle').textContent='Registrar uma realização';$('achievementSubmit').textContent='Salvar realização';$('achievementCancel').classList.add('hidden');}if(type==='notes'){$('noteForm').reset();$('noteFormTitle').textContent='Nova anotação';$('noteSubmit').textContent='Salvar anotação';$('noteCancel').classList.add('hidden');}}
function resetCounterForm(){$('counterForm').reset();editing.counters=null;counterImage='';$('counterFormTitle').textContent='Iniciar uma contagem';$('counterSubmit').textContent='Começar a contar';$('counterCancel').classList.add('hidden');}
$('counterStart').value=today();
$('counterCancel').onclick=resetCounterForm;
$('counterForm').addEventListener('submit',e=>{e.preventDefault();const id=editing.counters,old=data.counters.find(x=>x.id===id);const obj={id:id||newId(),title:$('counterTitle').value.trim(),start:$('counterStart').value,desc:$('counterDesc').value.trim(),image:counterImage||old?.image||'',created:old?.created||today(),completedDate:old?.completedDate||''};if(id)data.counters=data.counters.map(x=>x.id===id?obj:x);else data.counters.push(obj);resetCounterForm();save();});
$('wishForm').addEventListener('submit',async e=>{e.preventDefault();try{const id=editing.wishes;const old=data.wishes.find(x=>x.id===id);const image=pendingImages.wishes||old?.image||'';const obj={id:id||newId(),title:$('wishTitle').value.trim(),category:$('wishCategory').value,date:$('wishDate').value,desc:$('wishDesc').value.trim(),image,created:old?.created||today()};if(id)data.wishes=data.wishes.map(x=>x.id===id?obj:x);else data.wishes.push(obj);resetForm('wishes');save();}catch(err){alert(err.message);}});
$('achievementForm').addEventListener('submit',e=>{e.preventDefault();const id=editing.achievements,old=data.achievements.find(x=>x.id===id);const obj={id:id||newId(),title:$('achievementTitle').value.trim(),date:$('achievementDate').value||today(),desc:$('achievementDesc').value.trim(),image:pendingImages.achievements||old?.image||'',created:old?.created||today()};if(id)data.achievements=data.achievements.map(x=>x.id===id?obj:x);else data.achievements.push(obj);resetForm('achievements');save();});
$('noteForm').addEventListener('submit',e=>{e.preventDefault();const id=editing.notes,old=data.notes.find(x=>x.id===id);const obj={id:id||newId(),title:$('noteTitle').value.trim(),text:$('noteText').value.trim(),created:old?.created||today()};if(id)data.notes=data.notes.map(x=>x.id===id?obj:x);else data.notes.push(obj);resetForm('notes');save();});
$('wishCancel').onclick=()=>resetForm('wishes');$('achievementCancel').onclick=()=>resetForm('achievements');$('noteCancel').onclick=()=>resetForm('notes');
function edit(type,id){const x=data[type].find(v=>v.id===id);if(!x)return;editing[type]=id;if(type==='wishes'){$('wishTitle').value=x.title;$('wishCategory').value=x.category;$('wishDate').value=x.date;$('wishDesc').value=x.desc;$('wishPreview').src=x.image||'';$('wishPreview').style.display=x.image?'block':'none';$('wishFormTitle').textContent='Editar desejo';$('wishSubmit').textContent='Salvar alterações';$('wishCancel').classList.remove('hidden');}if(type==='achievements'){$('achievementTitle').value=x.title;$('achievementDate').value=x.date;$('achievementDesc').value=x.desc;$('achievementPreview').src=x.image||'';$('achievementPreview').style.display=x.image?'block':'none';$('achievementFormTitle').textContent='Editar realização';$('achievementSubmit').textContent='Salvar alterações';$('achievementCancel').classList.remove('hidden');}if(type==='notes'){$('noteTitle').value=x.title;$('noteText').value=x.text;$('noteFormTitle').textContent='Editar anotação';$('noteSubmit').textContent='Salvar alterações';$('noteCancel').classList.remove('hidden');}if(type==='counters'){$('counterTitle').value=x.title;$('counterStart').value=x.start;$('counterDesc').value=x.desc||'';counterImage=x.image||'';$('counterFormTitle').textContent='Editar contagem';$('counterSubmit').textContent='Salvar alterações';$('counterCancel').classList.remove('hidden');}
document.querySelector(`[data-tab="${type==='counters'?'counter':type}"]`).click();window.scrollTo({top:0,behavior:'smooth'});}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.expand){const [type,id]=b.dataset.expand.split(':');const box=$(`detail-${type}-${id}`);const opening=box.hidden;box.hidden=!opening;b.setAttribute('aria-expanded',String(opening));b.textContent=opening?'− Fechar detalhes':'＋ Abrir detalhes';return;}if(b.dataset.edit){const [t,id]=b.dataset.edit.split(':');edit(t,id);}if(b.dataset.delete){const [t,id]=b.dataset.delete.split(':');if(confirm('Deseja excluir este registro?')){data[t]=data[t].filter(x=>x.id!==id);save();}}if(b.dataset.complete){const x=data.wishes.find(v=>v.id===b.dataset.complete);if(x&&confirm('Mover este desejo para Realizações?')){data.wishes=data.wishes.filter(v=>v.id!==x.id);data.achievements.push({...x,date:today(),desc:(x.desc?x.desc+'\\n\\n':'')+'Conquista realizada!'});save();}}if(b.dataset.counterComplete){const x=data.counters.find(v=>v.id===b.dataset.counterComplete);if(x&&confirm('Encerrar esta contagem hoje?')){x.completedDate=today();save();}}if(b.dataset.counterReopen){const x=data.counters.find(v=>v.id===b.dataset.counterReopen);if(x&&confirm('Reabrir esta contagem?')){x.completedDate='';save();}}});
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.view').forEach(x=>x.classList.toggle('hidden',x.id!==b.dataset.tab));});
$('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify({...data,backupVersion:1,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='desejos-e-realizacoes-backup.json';a.click();URL.revokeObjectURL(a.href);};
$('importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const incoming=JSON.parse(await f.text());if(!['wishes','achievements','notes'].every(k=>Array.isArray(incoming[k])))throw new Error('Arquivo de backup inválido.');if(confirm('Importar este backup? Os dados atuais serão substituídos.')){data={wishes:incoming.wishes,achievements:incoming.achievements,notes:incoming.notes,counters:Array.isArray(incoming.counters)?incoming.counters:[]};save();} }catch(err){alert(err.message||'Não foi possível importar o arquivo.');}e.target.value='';};
$('clearBtn').onclick=()=>{if(confirm('Isso apagará todos os desejos, realizações e anotações deste navegador. Deseja continuar?')){data={wishes:[],achievements:[],notes:[],counters:[]};save();}};

function renderCalendar(){
 const y=calendarMonth.getFullYear(),m=calendarMonth.getMonth();
 $('calendarTitle').textContent=new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'}).format(calendarMonth);
 const first=new Date(y,m,1),startOffset=(first.getDay()+6)%7,daysInMonth=new Date(y,m+1,0).getDate();
 const week=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
 let out=week.map(d=>`<div class="calendar-week">${d}</div>`).join('');
 const total=Math.ceil((startOffset+daysInMonth)/7)*7;
 for(let i=0;i<total;i++){
  const day=i-startOffset+1,valid=day>0&&day<=daysInMonth;
  const key=valid?`${y}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`:'';
  const count=valid?calendarEntries(key).length:0;
  const cls=[!valid?'muted':'',key===today()?'today':'',key===selectedCalendarDate?'selected':''].join(' ');
  out+=`<button class="calendar-day ${cls}" ${valid?`data-calendar-date="${key}"`: 'disabled'}><strong>${valid?day:''}</strong>${count?`<small>${count} registro(s)</small>`:''}</button>`;
 }
 $('calendarGrid').innerHTML=out;showCalendarDetails(selectedCalendarDate);
}
function calendarEntries(date){
 const entries=[];
 data.wishes.forEach(x=>{if(x.date===date)entries.push('Desejo: '+x.title);});
 data.achievements.forEach(x=>{if(x.date===date)entries.push('Realização: '+x.title);});
 data.counters.forEach(x=>{if(x.start===date)entries.push('Início da contagem: '+x.title);if(x.completedDate===date)entries.push('Contagem concluída: '+x.title);});
 return entries;
}
function showCalendarDetails(date){
 const entries=calendarEntries(date);
 $('calendarDetails').innerHTML=`<strong>${dateLabel(date)}</strong><br>${entries.length?entries.map(x=>'• '+escapeHTML(x)).join('<br>'):'Nenhum registro nesta data.'}`;
}
$('prevMonth').onclick=()=>{calendarMonth.setMonth(calendarMonth.getMonth()-1);renderCalendar();};
$('nextMonth').onclick=()=>{calendarMonth.setMonth(calendarMonth.getMonth()+1);renderCalendar();};
$('calendarGrid').addEventListener('click',e=>{const b=e.target.closest('[data-calendar-date]');if(b){selectedCalendarDate=b.dataset.calendarDate;renderCalendar();}});

load();render();

// --- Instalação no Android (PWA) ---
let deferredInstallPrompt = null;
let installedThisSession = false;
const installBtn = document.getElementById('installBtn');
const installHelp = document.getElementById('installHelp');
const standaloneQuery = window.matchMedia('(display-mode: standalone)');
function updateInstallUI() {
  const installed = installedThisSession || standaloneQuery.matches || window.navigator.standalone === true;
  installBtn.hidden = installed;
  installHelp.hidden = installed;
}
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstallPrompt = e;
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  installedThisSession = true;
  updateInstallUI();
});
if (standaloneQuery.addEventListener) standaloneQuery.addEventListener('change', updateInstallUI);
installBtn.addEventListener('click', async () => {
  if (!deferredInstallPrompt) {
    installHelp.open = true;
    installHelp.scrollIntoView({block: 'nearest'});
    return;
  }
  const promptEvent = deferredInstallPrompt;
  deferredInstallPrompt = null;
  try {
    await promptEvent.prompt();
    await promptEvent.userChoice;
  } catch (err) {
    console.warn('Não foi possível abrir a instalação:', err);
    installHelp.open = true;
  }
});
updateInstallUI();
