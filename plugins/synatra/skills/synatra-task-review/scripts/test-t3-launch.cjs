// Verify observable launch effects with a fictional T3 server; no live agents.
const {execFileSync}=require('node:child_process');
const {readFileSync}=require('node:fs');
const path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=execFileSync('python3',[path.join(__dirname,'test-render-review.py'),'--render-fixture'],{encoding:'utf8'});
const fixture=JSON.parse(html.match(/id="report-data">([\s\S]*?)<\/script>/)[1]);
const script=html.match(/<script>\n([\s\S]*?)<\/script>/)[1]+readFileSync(path.join(__dirname,'../assets/t3-launch.js'),'utf8');
function harness({failStart=false,unavailable=false,invalidReceipt=false,blockedStorage=false,savedReceipts=null,shared=null}={}){
 const report=structuredClone(fixture);report.launch={projectName:'example',targets:[{id:'polaris',label:'Polaris',origin:'https://t3.example.invalid'},{id:'local',label:'Local computer',origin:'http://127.0.0.1:3773'}]};
 const nodes=new Map(),requests=[],rpc=[],storage=shared?.storage||new Map();let serial=0;
 if(savedReceipts)storage.set('synatra-task-review:'+report.reviewId+':t3-launches',JSON.stringify(savedReceipts));
 const element=id=>{if(!nodes.has(id))nodes.set(id,{value:'',textContent:'',innerHTML:'',checked:false,disabled:false,hidden:true,listeners:{},addEventListener(t,f){this.listeners[t]=f},showModal(){this.open=true},close(){this.open=false},focus(){},select(){}});return nodes.get(id)};
 element('report-data').textContent=JSON.stringify(report);element('launch-base').value='origin/main';element('launch-mode').value='implement';element('launch-permissions').value='full-access';
 const project={id:'project-1',title:'example',workspaceRoot:'/example/repo'};
 const config={environment:{environmentId:'env-1'},providers:[{instanceId:'claudeAgent',enabled:true,installed:true,status:'ready',models:[{slug:'claude-opus-5-5',name:'Claude Opus 5.5'}]},{instanceId:'codex',enabled:true,installed:true,status:'ready',models:[{slug:'gpt-6.1-sol',name:'GPT-6.1-Sol'}]},{instanceId:'disabled',enabled:false,installed:true,models:[{slug:'hidden',name:'Disabled'}]}]};
 class WebSocket{
  constructor(url){this.url=url;this.listeners={};queueMicrotask(()=>this.listeners.open?.())}
  addEventListener(t,f){this.listeners[t]=f}
  send(text){const r=JSON.parse(text);rpc.push(r);if(r._tag!=='Request')return;let value;
   if(r.tag==='server.getConfig')value=structuredClone(config);
   else if(r.tag==='vcs.createWorktree')value={worktree:{path:'/worktrees/'+r.payload.newRefName,refName:r.payload.newRefName}};
   else throw Error('Unexpected RPC');
   if(unavailable&&requests.some(r=>r.path==='/api/auth/session')&&rpc.filter(r=>r.tag==='server.getConfig').length>1)value.providers=[];
   queueMicrotask(()=>this.listeners.message?.({data:JSON.stringify({_tag:'Exit',requestId:r.id,exit:{_tag:'Success',value}})}));
  }
  close(){this.listeners.close?.()}
 }
 async function fetch(url,options){
  const r={path:new URL(url).pathname,origin:new URL(url).origin,options,body:options.body?JSON.parse(options.body):null};requests.push(r);let value;
  if(r.path==='/.well-known/t3/environment')value={environmentId:'env-1',label:'Example',serverVersion:'fictional'};
  else if(r.path==='/api/auth/session')value={authenticated:true,scopes:['orchestration:read','orchestration:operate']};
  else if(r.path==='/api/orchestration/snapshot')value={projects:[project]};
  else if(r.path==='/api/auth/websocket-ticket')value={ticket:'fictional-ticket'};
  else if(r.path==='/api/orchestration/dispatch'){
   if(failStart&&r.body.type==='thread.turn.start')throw Error('lost response');
   value=invalidReceipt?{}:{sequence:requests.length};
  }else throw Error('Unexpected HTTP route');
  return {ok:true,status:200,json:async()=>value};
 }
 const context=vm.createContext({document:{getElementById:element},navigator:{locks:{async request(key,options,callback){const held=shared?.locked;if(shared&&!held)shared.locked=true;try{return await callback(held?null:{name:key})}finally{if(shared&&!held)shared.locked=false}}}},window:{isSecureContext:true},localStorage:{getItem:k=>storage.get(k)||null,setItem(k,v){if(blockedStorage)throw Error('blocked');storage.set(k,v)}},fetch,WebSocket,crypto:{randomUUID:()=>`00000000-0000-4000-8000-${String(++serial).padStart(12,'0')}`},URL,AbortSignal,setTimeout,clearTimeout});
 vm.runInContext(script,context);
 const click=id=>element(id).listeners.click();
 const connect=async()=>{element('launch-token').value='fictional-secret';await click('connect-launch')};
 const open=()=>{click('select-visible');click('open-launch')};
 return {element,requests,rpc,storage,click,connect,open,report};
}
(async()=>{
 const h=harness();h.open();assert(h.element('start-launch').disabled);assert.equal(h.requests.length,0);
 await h.connect();assert.equal(h.element('launch-token').value,'');assert.equal(h.element('launch-model').value,'0');assert(!h.element('launch-model').innerHTML.includes('Disabled'));assert.equal(h.requests.filter(r=>r.path.endsWith('/dispatch')).length,0);
 await h.click('start-launch');
 const commands=h.requests.filter(r=>r.body?.type).map(r=>r.body);
 assert.deepEqual(commands.map(c=>c.type),['thread.create','thread.turn.start','thread.create','thread.turn.start']);
 assert.equal(new Set(commands.map(c=>c.threadId)).size,2);
 const starts=commands.filter(c=>c.type==='thread.turn.start');
 assert(starts[0].message.text.includes('EXAMPLE-1 —'));assert(!starts[0].message.text.includes('EXAMPLE-2 —'));assert(starts[1].message.text.includes('EXAMPLE-2 —'));
 assert(starts[0].message.text.includes('Scope: Update the shared label.'));assert(starts[0].message.text.includes('If a product decision'));assert.equal(starts[0].modelSelection.instanceId,'claudeAgent');
 assert(commands.every(c=>c.runtimeMode==='full-access'));
 const worktrees=h.rpc.filter(r=>r.tag==='vcs.createWorktree');assert.equal(worktrees.length,2);assert.notEqual(worktrees[0].payload.newRefName,worktrees[1].payload.newRefName);assert(worktrees.every(r=>r.payload.refName==='origin/main'));
 assert(h.element('launch-receipts').innerHTML.includes('Briefing accepted by T3'));assert(h.element('launch-receipts').innerHTML.includes('/env-1/'));
 assert(![...h.storage.values()].join('').includes('fictional-secret'));assert(![...h.storage.values()].join('').includes('fictional-ticket'));
 await h.click('start-launch');assert.equal(h.requests.filter(r=>r.body?.type).length,4);
 const failed=harness({failStart:true});failed.open();await failed.connect();await failed.click('start-launch');assert.equal(failed.requests.filter(r=>r.body?.type).length,2);assert(failed.element('launch-status').textContent.includes('Batch stopped'));
 const saved=JSON.parse(failed.storage.get('synatra-task-review:fictional-review-1:t3-launches'));
 const resumed=harness({savedReceipts:saved});resumed.open();await resumed.connect();await resumed.click('start-launch');assert.equal(resumed.requests.filter(r=>r.body?.type).length,2);assert(resumed.requests.find(r=>r.body?.type==='thread.turn.start').body.message.text.includes('EXAMPLE-2 —'));
 const bad=harness({invalidReceipt:true});bad.open();await bad.connect();await bad.click('start-launch');assert.equal(bad.requests.filter(r=>r.body?.type).length,1);assert(bad.element('launch-status').textContent.includes('no valid dispatch receipt'));
 const unavailable=harness({unavailable:true});unavailable.open();await unavailable.connect();await unavailable.click('start-launch');assert.equal(unavailable.rpc.filter(r=>r.tag==='vcs.createWorktree').length,0);
 const investigate=harness();investigate.open();await investigate.connect();investigate.element('launch-model').value='1';investigate.element('launch-mode').value='investigate';await investigate.click('start-launch');assert(investigate.requests.find(r=>r.body?.type==='thread.turn.start').body.message.text.startsWith('Investigate this task read-only.'));assert.equal(investigate.requests.find(r=>r.body?.type==='thread.create').body.modelSelection.model,'gpt-6.1-sol');
 const blocked=harness({blockedStorage:true});blocked.open();await blocked.connect();await blocked.click('start-launch');assert.equal(blocked.rpc.filter(r=>r.tag==='vcs.createWorktree').length,0);assert(blocked.element('launch-status').textContent.includes('could not be saved'));
 const shared={storage:new Map(),locked:false};const tab1=harness({shared}),tab2=harness({shared});tab1.open();tab2.open();await tab1.connect();await tab2.connect();await Promise.all([tab1.click('start-launch'),tab2.click('start-launch')]);assert.equal(tab1.requests.filter(r=>r.body?.type).length+tab2.requests.filter(r=>r.body?.type).length,4);await tab2.click('start-launch');assert.equal(tab2.requests.filter(r=>r.body?.type).length,0);assert.equal(JSON.parse(shared.storage.get('synatra-task-review:fictional-review-1:t3-launches'))[tab1.report.tasks[0].url].threadId,tab1.requests.find(r=>r.body?.type==='thread.create').body.threadId);
 const local=harness();local.open();local.element('launch-target').value='local';local.element('launch-target').listeners.change();await local.connect();assert(local.requests.every(r=>r.origin==='http://127.0.0.1:3773'));local.click('disconnect-launch');assert(local.element('start-launch').disabled);
 const unsafe=harness();unsafe.open();unsafe.element('launch-origin').value='https://user:secret@bad.invalid';await unsafe.connect();assert.equal(unsafe.requests.length,0);
 console.log('PASS: live-model selection, explicit effects, isolated per-task prompts/worktrees, create/start receipts, interrupted batches, cross-tab duplicate protection, local routing and memory-only secrets.');
})().catch(error=>{console.error(error);process.exitCode=1});
