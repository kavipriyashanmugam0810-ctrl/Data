(function(){
const DC=window.DC=window.DC||{};
function grade(p){return p>=95?['Excellent','ok']:p>=80?['Good','ok']:p>=50?['Fair','warn']:['Poor','bad']}
function render(){
  const el=document.getElementById('v-dashboard'),h=DC.reports.hist(),T=DC.validation.TYPES;
  const sum=f=>h.length?f(h[0].summary):0;
  const files=new Set(h.map(e=>e.file)).size,rec=sum(s=>s.rows),ok=sum(s=>s.valid),bad=sum(s=>s.invalid);
  const types={};Object.keys(T).forEach(k=>types[k]=sum(s=>s.byType[k]||0));
  const card=(n,l,c)=>`<div class="stat ${c||''}"><div class="n">${n.toLocaleString()}</div><div class="l">${l}</div></div>`;
  const C=2*Math.PI*42,okLen=rec?C*ok/rec:0,max=Math.max(1,...Object.values(types));
  const pct=rec?Math.round(100*ok/rec):0,g=grade(pct);
  const top=Object.keys(types).sort((a,b)=>types[b]-types[a])[0],hasTop=types[top]>0;
  const act=DC.store.load('dc_activity',[]);
  const cur=DC.state&&DC.state.current;
  el.innerHTML=`<div class="drop compact" id="dashDrop"><div class="quick"><div><h2>Check a file</h2><p class="muted">Drop a CSV or Excel file here to start a new validation.</p>${cur?`<p class="small">Current file: <b>${DC.esc(cur.name)}</b></p>`:''}</div>
  <div class="row"><button class="btn" id="dashBrowse">Browse files</button><button class="btn ghost" id="dashSample">Try sample data</button>${cur?'<button class="btn ghost" data-go="validate">Continue with current file</button>':''}<button class="btn ghost" id="dashNew">New validation</button></div></div>
  <input type="file" id="dashInput" accept=".csv,.xlsx,.xls" multiple hidden></div>
  ${h.length?`<p class="muted small">Showing the latest validation: <b>${DC.esc(h[0].file)}${h[0].sheet?' / '+DC.esc(h[0].sheet):''}</b>. Earlier runs are under Reports → Validation history.</p>`:''}
  <div class="stats">${card(files,'Files processed')}${card(rec,'Records checked')}${card(ok,'Valid records','ok')}${card(bad,'Invalid records','bad')}${card(types.missing,'Missing values','warn')}${card(types.dupRow,'Duplicate records','warn')}</div>
  <div class="grid2"><div class="card"><h2>Record quality</h2>${rec?`<div class="donutbox"><svg width="130" height="130" viewBox="0 0 100 100" role="img" aria-label="${pct}% of records are clean"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--bad)" stroke-width="14"/><circle cx="50" cy="50" r="42" fill="none" stroke="var(--ok)" stroke-width="14" stroke-dasharray="${okLen} ${C}" transform="rotate(-90 50 50)"/><text x="50" y="55" text-anchor="middle" font-size="17" fill="var(--ink)" font-family="var(--serif)">${pct}%</text></svg>
  <div class="quality"><span class="grade ${g[1]}">${g[0]}</span><p><b>${ok}</b> of <b>${rec}</b> records are clean.<br><b>${bad}</b> need attention.</p>
  ${hasTop?`<p class="muted small">Biggest problem: <b>${T[top]}</b> (${types[top]})</p>`:'<p class="muted small">No problems found.</p>'}</div></div>
  ${top==='dupVal'&&hasTop?'<p class="hint">Tip: “Duplicate value” only runs on columns you tick on the Validate page. Untick columns that are meant to repeat (like Department or City) and run again.</p>':''}`
  :DC.empty('%','No data yet','Run a validation to see how clean your records are.','Upload a file','upload')}</div>
  <div class="card"><h2>Issues by category</h2>${rec?`<div class="bars">${Object.keys(T).map(k=>`<div class="bar"><span>${T[k]}</span><div class="track"><div class="fill" style="width:${100*types[k]/max}%"></div></div><b>${types[k]}</b></div>`).join('')}</div>`
  :DC.empty('≡','Nothing to chart','Issue counts by category appear after your first validation.')}</div></div>
  <div class="card"><h2>Recent activity</h2>${act.length?`<ul class="activity">${act.slice(0,8).map(a=>`<li><time>${new Date(a.t).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</time><span>${DC.esc(a.m)}</span></li>`).join('')}</ul>`
  :DC.empty('·','No activity yet','Uploads, validations and downloads are listed here during your session.')}</div>`}
function wire(){
  const d=document.getElementById('dashDrop'),i=document.getElementById('dashInput');if(!d)return;
  document.getElementById('dashBrowse').addEventListener('click',()=>i.click());
  document.getElementById('dashSample').addEventListener('click',()=>DC.upload.sample());
  document.getElementById('dashNew').addEventListener('click',()=>document.getElementById('newBtn').click());
  ['dragenter','dragover'].forEach(n=>d.addEventListener(n,ev=>{ev.preventDefault();d.classList.add('over')}));
  ['dragleave','drop'].forEach(n=>d.addEventListener(n,ev=>{ev.preventDefault();d.classList.remove('over')}));
  d.addEventListener('drop',ev=>{if(ev.dataTransfer.files.length)DC.upload.handle(ev.dataTransfer.files)});
  i.addEventListener('change',()=>{if(i.files.length)DC.upload.handle(i.files);i.value=''})}
const _r=render;render=function(){_r();wire()};
DC.dashboard={render};
})();
