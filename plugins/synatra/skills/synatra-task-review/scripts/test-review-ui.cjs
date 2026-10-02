// Exercise the bundled page's actual script with fictional rendered data.
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=execFileSync('python3',[path.join(__dirname,'test-render-review.py'),'--render-fixture'],{encoding:'utf8'});
const data=html.match(/id="report-data">([\s\S]*?)<\/script>/)[1];
const code=html.match(/<script>\n([\s\S]*?)<\/script>/)[1];
new vm.Script(code);
assert(!/<script[^>]+src=|<link[^>]+href=/.test(html));
function environment({blocked=false,saved='[]',clipboard=true,report=JSON.parse(data)}={}){
 const elements=new Map();
 const element=id=>{
  if(!elements.has(id))elements.set(id,{value:'',checked:false,innerHTML:'',textContent:'',disabled:false,hidden:true,listeners:{},addEventListener(type,fn){this.listeners[type]=fn},focus(){},select(){}});
  return elements.get(id);
 };
 element('report-data').textContent=JSON.stringify(report);
 let copied='',storageKey='';
 const context=vm.createContext({document:{getElementById:element},navigator:clipboard?{clipboard:{writeText:async text=>{copied=text}}}:{},window:{isSecureContext:true},localStorage:{getItem(key){storageKey=key;if(blocked)throw Error('blocked');return saved},setItem(key,value){if(blocked)throw Error('blocked');saved=value}}});
 vm.runInContext(code,context);
 return {element,run:source=>vm.runInContext(source,context),copied:()=>copied,key:()=>storageKey};
}
(async()=>{
 const {element:e,run,copied,key}=environment();
 assert.equal(run('tasks.filter(matches).length'),2);
 assert.equal(key(),'synatra-task-review:fictional-review-1');
 e('rating').value='Ready';e('project').value='Bugs';e('rating').listeners.change();
 assert.equal(run('tasks.filter(matches).length'),0);
 e('project').value='Development';e('project').listeners.change();
 assert.equal(run('tasks.filter(matches).length'),1);
 assert(e('tasks').innerHTML.includes('Code investigation · Scopable'));
 e('select-visible').listeners.click();assert.equal(run('selected.size'),1);
 await e('copy-ids').listeners.click();assert.equal(copied(),'EXAMPLE-1');
 await e('copy-brief').listeners.click();
 for(const text of ['Coverage: Comments unavailable','Assessment: Ready — Labels specified.','Scope: Update the shared label.','Files: example/Export.ts:12','Provenance: 1 October 2026 · example at abc123','No deployment, staging/production mutation'])assert(copied().includes(text),text);
 assert(copied().includes('\n\n'));assert(!copied().includes('%%DATE%%'));
 assert(copied().includes('Area: CMS\nLabels: feature, area:cms'));
 e('area').value='__unassigned';e('area').listeners.change();assert.equal(run('tasks.filter(matches).length'),0);
 e('reset-filters').listeners.click();e('area').value='area:cms';e('area').listeners.change();assert.equal(run('tasks.filter(matches).length'),1);
 e('reset-filters').listeners.click();e('area').value='__unassigned';e('area').listeners.change();assert.equal(run('tasks.filter(matches)[0].id'),'EXAMPLE-2');
 e('reset-filters').listeners.click();e('group-area').checked=true;e('group-area').listeners.change();
 assert.equal((e('tasks').innerHTML.match(/class="area-heading"/g)||[]).length,2);
 assert.equal((e('tasks').innerHTML.match(/<article /g)||[]).length,2);
 e('reset-filters').listeners.click();assert.equal(e('group-area').checked,false);assert.equal(e('area').value,'');
 e('search').value='CMS';e('search').listeners.input();assert.equal(run('tasks.filter(matches)[0].id'),'EXAMPLE-1');
 e('reset-filters').listeners.click();e('search').value='abc123';e('search').listeners.input();
 assert.equal(run('tasks.filter(matches).length'),1);
 e('reset-filters').listeners.click();e('selected-only').checked=true;e('selected-only').listeners.change();assert.equal(run('tasks.filter(matches).length'),1);
 e('clear-selected').listeners.click();assert.equal(run('selected.size'),0);assert(e('tasks').innerHTML.includes('No tasks match'));
 const restored=environment({saved:JSON.stringify(['EXAMPLE-1','invalid'])});assert.equal(restored.run('selected.size'),1);
 const changed=JSON.parse(data);changed.reviewId='another-review';assert.notEqual(environment({report:changed}).key(),key());
 const fallback=environment({blocked:true,clipboard:false});fallback.element('select-visible').listeners.click();
 await fallback.element('copy-brief').listeners.click();assert.equal(fallback.element('manual-copy').hidden,false);assert(fallback.element('manual-copy').value.includes('EXAMPLE-2'));
 const hostile=JSON.parse(data);hostile.tasks[0].title='<img src=x onerror=bad>';hostile.tasks[0].investigation.summary='</details><img src=x>';
 const escaped=environment({report:hostile}).element('tasks').innerHTML;assert(!escaped.includes('<img'));assert(escaped.includes('&lt;img'));
 console.log('PASS: filters, scope search, shortlist, copy/provenance, fallback, storage isolation and escaping.');
})().catch(error=>{console.error(error);process.exitCode=1});
