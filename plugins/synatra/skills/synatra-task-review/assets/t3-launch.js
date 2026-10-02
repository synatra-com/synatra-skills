// T3's documented HTTP create/start flow, with its native worktree RPC.
// Connection secrets stay in memory; persisted receipts contain identifiers only.
(()=>{
 const targets=report.launch.targets;
 let connection=null,busy=false,connecting=false,launchTasks=[];
 const receiptKey=storageKey+':t3-launches';
 let receipts={};
 function reloadReceipts(strict=false){
  try{
   const saved=JSON.parse(localStorage.getItem(receiptKey)||'{}');
   if(!saved||typeof saved!=='object'||Array.isArray(saved))throw Error('Invalid receipts');
   receipts={...receipts,...saved};
  }catch(error){if(strict)throw Error('Browser storage is unavailable. Enable storage for this page before launching.');}
 }
 reloadReceipts();
 window.addEventListener?.('storage',event=>{if(event.key===receiptKey&&!busy){reloadReceipts();update();}});
 const uid=()=>crypto.randomUUID();
 const originFor=value=>{
  const url=new URL(value);
  if(url.username||url.password||url.search||url.hash||!['','/'].includes(url.pathname)||!((url.protocol==='https:')||(url.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname))))throw Error('Use an HTTPS server origin, or HTTP on your local computer.');
  return url.origin;
 };
 const taskKey=task=>task.url;
 const saveReceipts=()=>{const value=JSON.stringify(receipts);try{localStorage.setItem(receiptKey,value);if(localStorage.getItem(receiptKey)!==value)throw Error('Not persisted');}catch(error){throw Error('Launch receipt could not be saved. Check T3 before retrying.');}};
 async function http(c,path,body){
  let response;
  try{response=await fetch(c.origin+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+c.token,...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)}),credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(30000)});}catch(error){throw Error('Server did not return a receipt. Check T3 before retrying; network access or browser permissions may be blocking the connection.');}
  if(!response.ok)throw Error(response.status===401?'T3 access token expired or does not match this server. Reconnect.':response.status===403?'The T3 token does not allow this operation.':'T3 returned HTTP '+response.status+'. Check the server before retrying.');
  return response.json();
 }
 async function dispatch(c,command){
  const receipt=await http(c,'/api/orchestration/dispatch',command);
  if(!Number.isSafeInteger(receipt.sequence)||receipt.sequence<0)throw Error('T3 returned no valid dispatch receipt. Check the thread before retrying.');
  return receipt;
 }
 function rpcSocket(url){
  const ws=new WebSocket(url),pending=new Map();let next=0;
  const failAll=()=>{for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('T3 connection closed. Check T3 before retrying.'));}pending.clear();};
  const ready=new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{reject(Error('T3 WebSocket did not connect.'));ws.close();},15000);
   ws.addEventListener('open',()=>{clearTimeout(timer);resolve();},{once:true});
   ws.addEventListener('error',()=>{clearTimeout(timer);reject(Error('T3 WebSocket could not connect.'));},{once:true});
  });
  ws.addEventListener('close',failAll);
  ws.addEventListener('message',event=>{
   let value;try{value=JSON.parse(event.data);}catch(error){return;}
   if(value._tag==='Ping'){ws.send(JSON.stringify({_tag:'Pong'}));return;}
   const p=pending.get(String(value.requestId));if(!p||value._tag!=='Exit')return;
   pending.delete(String(value.requestId));clearTimeout(p.timer);
   value.exit?._tag==='Success'?p.resolve(value.exit.value):p.reject(Error('T3 rejected '+p.method+'. Check the project, permissions and server.'));
  });
  return {ready,close:()=>ws.close(),async call(method,payload){
   await ready;
   return new Promise((resolve,reject)=>{
    const id=String(++next),timer=setTimeout(()=>{pending.delete(id);reject(Error('T3 did not confirm '+method+'. Check T3 before retrying.'));},30000);
    pending.set(id,{resolve,reject,timer,method});
    try{ws.send(JSON.stringify({_tag:'Request',id,tag:method,payload,headers:[]}));}catch(error){pending.delete(id);clearTimeout(timer);reject(Error('T3 connection is unavailable.'));}
   });
  }};
 }
 function modelChoices(config){
  return (config.providers||[]).filter(p=>p.enabled&&p.installed&&p.availability!=='unavailable'&&p.status!=='error'&&p.status!=='disabled').flatMap(p=>(p.models||[]).filter(m=>m.slug).map(m=>({instanceId:p.instanceId,model:m.slug,label:(m.name||m.slug)+' · '+(p.displayName||p.instanceId)})));
 }
 function update(){
  const count=launchTasks.filter(t=>!receipts[taskKey(t)]).length;
  el('start-launch').disabled=busy||connecting||!connection||!count||!el('launch-model').value||!el('launch-project').value||!el('launch-base').value.trim();
  el('start-launch').textContent=busy?'Submitting…':`Start ${count} separate ${count===1?'thread':'threads'}`;
  for(const id of ['launch-target','launch-origin','launch-token','connect-launch','launch-project','launch-model','launch-mode','launch-base','launch-permissions'])el(id).disabled=busy||connecting||(['launch-project','launch-model'].includes(id)&&!connection);
  el('disconnect-launch').disabled=busy||connecting||!connection;
  el('launch-preview').innerHTML=launchTasks.map(t=>`<p><strong>${escapeHTML(t.id)}</strong> · ${escapeHTML(t.title)}<br>${escapeHTML(t.rating)} · ${escapeHTML(areaName(areaFor(t)))}${receipts[taskKey(t)]?' · Already submitted / check receipt below':''}</p>`).join('');
  el('launch-receipts').innerHTML=launchTasks.filter(t=>receipts[taskKey(t)]).map(t=>{
   const r=receipts[taskKey(t)];let link='';
   try{link=originFor(r.origin)+'/'+encodeURIComponent(r.environmentId)+'/'+encodeURIComponent(r.threadId);}catch(error){/* Ignore corrupted stored URLs. */}
   return `<p><strong>${escapeHTML(t.id)}</strong> · ${escapeHTML(r.state)}<br>${escapeHTML(r.target)} · ${escapeHTML(r.model)}${link?` · <a href="${escapeHTML(link)}" target="_blank" rel="noopener noreferrer">Open T3 thread ↗</a>`:''}${r.worktreePath?'<br>Worktree: '+escapeHTML(r.worktreePath):''}</p>`;
  }).join('');
 }
 function disconnect(){
  connection?.rpc.close();connection=null;el('launch-token').value='';
  el('launch-project').innerHTML='<option value="">Connect first</option>';el('launch-project').value='';
  el('launch-model').innerHTML='<option value="">Connect first</option>';el('launch-model').value='';
  el('launch-connection').textContent='Not connected.';update();
 }
 function chooseTarget(){disconnect();el('launch-origin').value=targets.find(t=>t.id===el('launch-target').value).origin;}
 function open(items){
  if(busy||connecting)return;
  launchTasks=[...items];el('launch-status').textContent='';update();el('launch-dialog').showModal();
 }
 async function connect(){
  if(busy||connecting)return;
  const token=el('launch-token').value.trim();let c;
  connecting=true;update();
  try{
   if(!token)throw Error('Paste a T3 access token to connect.');
   const origin=originFor(el('launch-origin').value);
   connection?.rpc.close();connection=null;
   c={origin,token};
   const descriptor=await http(c,'/.well-known/t3/environment');
   const session=await http(c,'/api/auth/session');
   if(!session.authenticated||!['orchestration:read','orchestration:operate'].every(scope=>session.scopes?.includes(scope)))throw Error('T3 connection requires orchestration read and operate scopes.');
   const snapshot=await http(c,'/api/orchestration/snapshot');
   const ticket=await http(c,'/api/auth/websocket-ticket',{});
   const url=new URL('/ws',origin);url.protocol=url.protocol==='https:'?'wss:':'ws:';url.searchParams.set('wsTicket',ticket.ticket);
   c.rpc=rpcSocket(url.href);const config=await c.rpc.call('server.getConfig',{});
   if(config.environment?.environmentId!==descriptor.environmentId)throw Error('T3 environment identity changed. Reconnect.');
   c.environmentId=descriptor.environmentId;c.models=modelChoices(config);c.projects=snapshot.projects||[];c.expiresAt=session.expiresAt;
   if(!c.models.length||!c.projects.length)throw Error('This server has no available models or registered projects. Set them up in T3 first.');
   connection=c;
   el('launch-project').innerHTML=c.projects.map(p=>`<option value="${escapeHTML(p.id)}">${escapeHTML(p.title)} · ${escapeHTML(p.workspaceRoot)} · ${escapeHTML(p.id.slice(0,8))}</option>`).join('');
   el('launch-project').value=(c.projects.find(p=>p.title===report.launch.projectName)||c.projects[0]).id;
   el('launch-model').innerHTML=c.models.map((m,i)=>`<option value="${i}">${escapeHTML(m.label)}</option>`).join('');
   const preferred=c.models.findIndex(m=>m.model==='claude-opus-5-5');
   const gpt=c.models.findIndex(m=>m.model==='gpt-6.1-sol');el('launch-model').value=String(preferred>=0?preferred:gpt>=0?gpt:0);
   el('launch-token').value='';
   el('launch-connection').textContent=`Connected to ${descriptor.label} · ${descriptor.serverVersion}. Models loaded from this server.`;
   el('launch-status').textContent='Choose the project and model, then start the task threads.';
  }catch(error){c?.rpc?.close();connection=null;el('launch-status').textContent=error.message;el('launch-connection').textContent='Not connected.';}finally{connecting=false;update();}
 }
 function prompt(task,mode){
  const instruction=mode==='investigate'?'Investigate this task read-only. Return a concrete implementation scope, acceptance checks, blockers and overlap; do not edit code or mutate task state.':'Implement this task once you have read the current task, comments, linked decisions and repository instructions. Verify it is still open and unimplemented. If a product decision, reproduction, prerequisite or overlapping implementation blocks a safe scope, report the blocker and stop before implementation. Follow the repository completion rules, including task tracking, focused validation and PR handling. Do not change an unrelated task.';
  return instruction+'\n\nYou have a dedicated T3 worktree. Run the repository’s canonical worktree bootstrap when needed before using its toolchain. Stay inside this task’s scope. Do not merge, deploy, or mutate staging/production data.\n\n'+briefing([task]);
 }
 async function start(){
  if(busy||connecting||!connection)return;
  busy=true;update();
  try{
   if(!navigator.locks?.request)throw Error('This browser cannot coordinate task launches. Use a browser with Web Locks support.');
   await navigator.locks.request(receiptKey,{ifAvailable:true},async lock=>{
    if(!lock)throw Error('Another open copy of this review is submitting tasks. Wait for it to finish.');
    reloadReceipts(true);await submit();
   });
  }catch(error){el('launch-status').textContent=error.message+' Batch stopped; remaining tasks were not submitted.';}finally{busy=false;update();}
 }
 async function submit(){
  const items=launchTasks.filter(t=>!receipts[taskKey(t)]);if(!items.length){el('launch-status').textContent='These tasks already have launch receipts. Open the existing threads below.';return;}
  const c=connection,project=c.projects.find(p=>p.id===el('launch-project').value),model=c.models[Number(el('launch-model').value)];
  const mode=el('launch-mode').value,runtimeMode=el('launch-permissions').value,base=el('launch-base').value.trim();
  if(!project||!model||!base)return;
   // Refresh mutable model/project access before any effect. No write retries.
   const session=await http(c,'/api/auth/session');
   if(!session.authenticated||!session.scopes?.includes('orchestration:operate'))throw Error('Reconnect to T3 before starting threads.');
   const snapshot=await http(c,'/api/orchestration/snapshot');
   if(!snapshot.projects?.some(p=>p.id===project.id&&p.workspaceRoot===project.workspaceRoot))throw Error('T3 project changed. Reconnect before starting.');
   const config=await c.rpc.call('server.getConfig',{});
   if(config.environment?.environmentId!==c.environmentId)throw Error('T3 environment identity changed. Reconnect.');
   if(!modelChoices(config).some(m=>m.instanceId===model.instanceId&&m.model===model.model))throw Error('Selected model is no longer available. Reconnect.');
   for(const task of items){
    const id=uid(),branch='t3code/'+task.id.toLowerCase().replace(/[^a-z0-9-]+/g,'-')+'-'+id.slice(0,8);
    const r={threadId:id,environmentId:c.environmentId,origin:c.origin,target:targets.find(t=>t.id===el('launch-target').value).label,model:model.label,state:'Preparing worktree — check T3 if interrupted',branch};
    receipts[taskKey(task)]=r;saveReceipts();update();
    const worktree=await c.rpc.call('vcs.createWorktree',{cwd:project.workspaceRoot,refName:base,baseRefName:base,newRefName:branch,path:null});
    if(!worktree.worktree?.path||!worktree.worktree?.refName)throw Error('T3 did not confirm a worktree. Check T3 before retrying.');
    r.worktreePath=worktree.worktree.path;r.branch=worktree.worktree.refName;r.state='Creating thread — check T3 if interrupted';saveReceipts();update();
    const createdAt=new Date().toISOString(),modelSelection={instanceId:model.instanceId,model:model.model};
    const created=await dispatch(c,{type:'thread.create',commandId:uid(),threadId:id,projectId:project.id,title:task.id+' — '+task.title,modelSelection,runtimeMode,interactionMode:'default',branch:r.branch,worktreePath:r.worktreePath,createdAt});r.createSequence=created.sequence;
    r.state='Thread created; submitting briefing — check T3 if interrupted';saveReceipts();update();
    const started=await dispatch(c,{type:'thread.turn.start',commandId:uid(),threadId:id,message:{messageId:uid(),role:'user',text:prompt(task,mode),attachments:[]},modelSelection,runtimeMode,interactionMode:'default',createdAt});r.startSequence=started.sequence;
    r.state='Briefing accepted by T3';saveReceipts();update();
   }
   el('launch-status').textContent=`Submitted ${items.length} task ${items.length===1?'briefing':'briefings'}. Open the threads below to follow progress.`;
 }
 el('launch-target').innerHTML=targets.map(t=>`<option value="${escapeHTML(t.id)}">${escapeHTML(t.label)}</option>`).join('');el('launch-target').value=targets[0].id;chooseTarget();
 el('open-launch').hidden=false;
 el('open-launch').addEventListener('click',()=>open(selectedTasks()));
 el('tasks').addEventListener('click',event=>{const b=event.target.closest('[data-launch]');if(b)open([byId.get(b.dataset.launch)]);});
 el('close-launch').addEventListener('click',()=>el('launch-dialog').close());
 el('launch-target').addEventListener('change',chooseTarget);
 el('launch-origin').addEventListener('input',()=>{if(connection)disconnect();});
 el('connect-launch').addEventListener('click',connect);
 el('disconnect-launch').addEventListener('click',disconnect);
 for(const id of ['launch-project','launch-model','launch-base'])el(id).addEventListener('change',update);
 el('start-launch').addEventListener('click',start);
})();
