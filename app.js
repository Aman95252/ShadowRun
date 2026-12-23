const $=id=>document.getElementById(id), safe=s=>String(s).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';'),pct=v=>(v*100).toFixed(1).replace(/\.0$/,'')+'%',key='shadowrun.demo.2'
let db={active:0,items:[sample(),sample(true)]}
try{let j=JSON.parse(localStorage.getItem(key));if(j?.items?.[j.active])db=j}catch{}
let p=db.items[db.active],current,plan,scene,sceneKey='',display='overview',playing=false,showBase=false,t=0,last=0,draft,chosen=-1,buildId=0
const shown=()=>showBase?current:plan
function persist(){
 try{localStorage.setItem(key,JSON.stringify(db));$('meta').textContent='Saved on this device'}catch{$('meta').textContent='Session only · storage unavailable'}
}
function makeSelect(values,sel,label=x=>x){return values.map(x=>'<option value="'+x+'" '+(x===sel?'selected':'')+'>'+label(x)+'</option>').join('')}
function update(msg='',jump=false){
 current=baseline(p);plan=simulate(p,p.groups.map(g=>g.shift),p.proposed)
 $('projectName').textContent=p.name
 $('slots').innerHTML=p.groups.map((g,i)=>'<label><span class=fit><i class=pill style="background:'+palette[i]+'"></i>'+safe(g.name)+'</span><select data-group="'+i+'" '+(g.locked?'disabled':'')+'>'+makeSelect(g.locked?[0]:[0,5,10],g.shift,x=>clock(g.start+x)+(g.locked?' 🔒':''))+'</select></label>').join('')
 $('service').innerHTML=makeSelect([15,20,25,30,35,40,45,50,55,60],p.service,x=>x+' s')
 $('desks').value=p.proposed
 $('goal').textContent='Under '+p.target+' min to eat'
 $('metrics').innerHTML=[current,plan].map((a,i)=>'<div class=row><span>'+(i?'Proposed':'Current')+'</span><span>'+a.total+'/'+a.events.length+'</span></div><div class=bar><div style="width:'+pct(a.total/a.events.length)+'"></div></div><small>'+a.wait.toFixed(2)+' min avg wait · '+a.desks+' counters</small>').join('')
 $('notice').textContent=msg||(plan.miss.some((x,i)=>x>current.miss[i])?'A group loses time. Try Balance groups.':plan.events.length+' diners · '+p.target+' min target')
 $('time').min=Math.min(...current.events.map(e=>e.start));$('time').max=Math.max(...[...plan.events,...current.events].map(e=>Math.max(e.deadline,e.leave+e.walk)))
 t=jump?shown().peakTime:Math.max(+$('time').min,Math.min(t,+$('time').max))
 persist();refresh()
}
function heatmap(pts){
 let cx=$('heat').getContext('2d')
 cx.clearRect(0,0,1000,670)
 function rect(x,y,w,h,color){cx.fillStyle=color;cx.beginPath();cx.roundRect(x,y,w,h,18);cx.fill()}
 function line(x,y,x1,y1){cx.strokeStyle='#304462';cx.lineWidth=55;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x1,y1);cx.stroke()}
 function text(x,y,s,c){cx.font='bold 23px Arial';cx.fillStyle=c;cx.textAlign='center';cx.fillText(s,x,y,230)}
 rect(15,10,970,625,'#101d35');line(190,306,810,306);line(500,306,500,406)
 p.groups.forEach((g,i)=>{let x=190+310*g.slot;line(x,130,x,306);rect(x-122,42,244,105,'#263751');text(x,100,g.name,palette[i])})
 rect(620,344,311,240,'#20474c');text(790,472,p.venue,'#b4f6e4')
 rect(277,346,337,237,'#263751')
 let cells=new Map()
 for(let {x,z} of pts){let a=Math.round((500+31*x)/42)*42,b=Math.round((291+31*z)/42)*42;let k=a+','+b;cells.set(k,(cells.get(k)||0)+1)}
 for(let [k,n] of cells){let [x,y]=k.split(',').map(Number);let gr=cx.createRadialGradient(x,y,2,x,y,45),col=n<3?'#52efc7':n<6?'#ffca50':'#ff6248';gr.addColorStop(0,col);gr.addColorStop(1,col+'00');cx.fillStyle=gr;cx.fillRect(x-45,y-45,90,90)}
 for(let {x,z} of pts){cx.fillStyle='#fff';cx.beginPath();cx.arc(500+31*x,291+31*z,3,0,7);cx.fill()}
}
function draw(){
 $('clock').textContent=clock(t/60);$('time').value=t;$('time').setAttribute('aria-valuetext',clock(t/60))
 let a=shown(),q=a.events.filter(e=>e.arr<=t&&t<e.at).length,n=a.events.filter(e=>e.end<=t).length
 $('badge').textContent=(showBase?'Current':'Proposed')+' · '+q+' waiting · '+n+' served'
 if(display==='overview')return
 let pts=positions(p,a.events,t)
 if(display==='density')heatmap(pts)
 else scene?.paint(pts,t)
}
async function refresh(){
 const req=++buildId
 $('switch').textContent=showBase?'Replay proposed':'Replay current'
 for(let [id,name] of [['overview','art'],['live','view'],['density','heat']]){$(name).hidden=display!==id;$(id).classList.toggle('active',display===id)}
 $('legend').hidden=display!=='density';$('reset').hidden=display!=='live'
 let id=JSON.stringify([p.groups.map(g=>[g.name,g.slot]),p.venue,shown().desks])
 if(display==='live'&&id!==sceneKey){
 try{let mod=await import('./scene.js');if(req!==buildId)return
 scene?.dispose();scene=null;sceneKey=''
 let v=$('view').cloneNode(false);$('view').replaceWith(v)
 scene=mod.build(v,p,shown().desks);sceneKey=id
 }catch(err){console.warn(err);display='density';$('notice').textContent='Using heatmap. 3D rendering unavailable.';return refresh()}
 }
 draw()
}
function tick(now){if(!playing)return;t=Math.min(+$('time').max,t+Math.min(.25,(now-last)/1000)*parseInt($('speed').value));last=now;draw();if(t>=+$('time').max)play(false);else requestAnimationFrame(tick)}
function play(v){if(v===playing)return;playing=v;$('play').textContent=v?'Ⅱ':'▶';if(v){if(t>=+$('time').max)t=+$('time').min;last=performance.now();requestAnimationFrame(tick)}}
function mode(id){display=id;refresh()}
for(let id of ['overview','live','density'])$(id).onclick=()=>{if(id==='overview')play(false);mode(id)}
$('reset').onclick=()=>scene?.reset()
$('switch').onclick=()=>{showBase=!showBase;mode(display==='overview'?'live':display)}
$('best').onclick=()=>{let opts=options(p),win=opts.find(a=>a.fair)
 if(!win){$('notice').textContent='Every schedule hurts a group. Try more counters.';return}
 apply(win.shifts,'Balanced across '+opts.length+' schedules.')}
function apply(x,msg){play(false);showBase=false;p.groups.forEach((g,i)=>g.shift=x[i]);update(msg,true)}
$('slots').onchange=e=>{p.groups[+e.target.dataset.group].shift=+e.target.value;change()}
function change(){play(false);showBase=false;update()}
$('service').onchange=()=>{p.service=+$('service').value;change()}
$('desks').onchange=()=>{p.proposed=+$('desks').value;change()}
$('time').oninput=e=>{play(false);t=+e.target.value;if(display==='overview')mode('live');else draw()}
$('play').onclick=()=>{if(!playing&&display==='overview')mode('live');play(!playing)}
$('run').onclick=()=>{showBase=false;t=+$('time').min;mode(display==='density'?'density':'live');play(true);draw()}
function modal(title,html){play(false);$('body').innerHTML='<h2>'+title+'</h2>'+html;if(!$('panel').open)$('panel').showModal();$('panel').scrollTop=0}
$('closeBtn').onclick=()=>$('panel').close()
function saveFile(file,contents){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([contents],{type:'text/csv;charset=utf-8'}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function openProject(i){
 db.active=i;p=db.items[i];showBase=false;display='live';$('panel').close();update('',true)
}
function projects(){
 modal('Projects','<p class=hint>Autosaved in this browser. Each project holds a baseline and one working proposal. Duplicate before trying a different plan.</p>'+db.items.map((a,i)=>'<div class="row pad"><div class=fit><strong>'+safe(a.name)+'</strong> '+(a===p?' · Active':'')+'<br><small>'+a.groups.reduce((n,g)=>n+g.n,0)+' diners · '+a.proposed+' counters</small></div><div class=toolsrow><button data-open="'+i+'">Open</button><button data-copy="'+i+'">Duplicate</button>'+(a!==p?'<button data-remove="'+i+'">Delete</button>':'')+'</div></div>').join('')+'<div class=actions><button id=new class=primary>New campus</button><button id=fest>New festival</button></div>')
 $('new').onclick=()=>edit(sample(),true);$('fest').onclick=()=>edit(sample(true),true)
 $('body').onclick=e=>{let a=e.target.dataset;if(a.open!=null)openProject(+a.open)
 if(a.copy!=null){let copy=structuredClone(db.items[+a.copy]);copy.name=copy.name.slice(0,23)+' copy';db.items.push(copy);openProject(db.items.length-1)}
 if(a.remove!=null){let i=+a.remove;modal('Delete '+safe(db.items[i].name)+'?','<p>This removes the saved copy from this browser.</p><button id=erase>Delete project</button> <button id=cancel>Cancel</button>');$('erase').onclick=()=>{db.items.splice(i,1);db.active=db.items.indexOf(p);persist();projects()};$('cancel').onclick=projects}}
}
$('projects').onclick=projects
function drawLayout(){
 $('layout').innerHTML=[0,1,2].map(slot=>{
 let i=draft.groups.findIndex(g=>g.slot===slot)
 return '<button type=button draggable=true data-i="'+i+'" class="fit '+(i===chosen?'picked':'')+'"><i class=pill style="background:'+palette[i]+'"></i>'+safe($('name'+i).value)+'</button>'}).join('')
}
function swap(i,j){if(i>=0&&j>=0){let a=draft.groups[i],b=draft.groups[j];[a.slot,b.slot]=[b.slot,a.slot]}chosen=-1;drawLayout()}
function editorRows(){
 $('rows').innerHTML=draft.groups.map((a,i)=>'<tr><td><input aria-label="Group '+(i+1)+'" id=name'+i+' maxlength=12 required value="'+safe(a.name)+'"></td><td><input aria-label="Diners '+(i+1)+'" type=number min=1 max=60 required id=n'+i+' value='+a.n+'></td><td><input aria-label="Start '+(i+1)+'" type=time min=06:00 max=18:00 required id=start'+i+' value="'+clock(a.start)+'"></td><td><input aria-label="Break '+(i+1)+'" type=number min=10 max=90 required id=duration'+i+' value='+a.duration+'></td><td><input aria-label="Walk '+(i+1)+'" type=number min=1 max=20 required id=walk'+i+' value='+a.walk+'></td><td><input aria-label="Lock '+(i+1)+'" type=checkbox id=locked'+i+' '+(a.locked?'checked':'')+'></td></tr>').join('')
 chosen=-1;drawLayout()
}
function edit(src,isNew=false){
 draft=structuredClone(src)
 if(isNew)draft.name=src.venue==='Canteen'?'My campus':'My festival'
 modal('Campus editor','<form id=form><div class=fields><label>Project name<input id=title required maxlength=30 value="'+safe(draft.name)+'"></label><label>Venue name<input id=venue required maxlength=12 value="'+safe(draft.venue)+'"></label><label>Current counters<select id=base>'+makeSelect([1,2,3,4],draft.desks)+'</select></label><label>Eating target · minutes<input id=target type=number required min=5 max=45 value='+draft.target+'></label><label>Release interval · seconds<input id=interval type=number required min=1 max=10 value='+draft.interval+'></label><label>Service · seconds<select id=rate>'+makeSelect([15,20,25,30,35,40,45,50,55,60],draft.service)+'</select></label></div><h3>Timetable</h3><p class=hint>Three groups, 1–60 diners each. Start between 06:00 and 18:00. Break and one-way walk are in minutes. Lock fixed sessions.</p><div class=scroll><table><thead><tr><th style="width:23%">Group</th><th>Diners</th><th>Start</th><th>Break</th><th>Walk</th><th>Lock</th></tr></thead><tbody id=rows></tbody></table></div><div class=toolsrow><button type=button id=upload>Import CSV</button><input type=file hidden id=file accept=".csv,text/csv"><button type=button id=template>Download CSV template</button><small id=status></small></div><h3>Block placement</h3><small>Drag a block onto another or tap two to swap. Walking times come from the table, independent of layout.</small><div id=layout></div><div id=error class=err role=alert></div><div class=actions><button class=primary>Save and preview</button><button type=button id=discard>Cancel</button></div></form>')
 editorRows()
 $('discard').onclick=()=>$('panel').close()
 $('rows').oninput=drawLayout
 const which=e=>Number(e.target.closest('button')?.dataset.i??-1)
 $('layout').onclick=e=>{let i=which(e);if(chosen<0){chosen=i;drawLayout()}else swap(chosen,i)}
 $('layout').ondragstart=e=>{chosen=which(e);e.dataTransfer.setData('text/plain','block')}
 $('layout').ondragover=e=>e.preventDefault()
 $('layout').ondrop=e=>{e.preventDefault();swap(chosen,which(e))}
 $('layout').ondragend=()=>{chosen=-1}
 function csv(){return csvHeader+'\n'+draft.groups.map((a,i)=>['name','n','start','duration','walk'].map(k=>$(k+i).value).concat(+$('locked'+i).checked).join(',')).join('\n')}
 $('template').onclick=()=>saveFile('timetable.csv',csv())
 $('upload').onclick=()=>$('file').click()
 $('file').onchange=async e=>{let f=e.target.files[0];if(!f)return
 try{if(f.size>20000)throw Error('Choose a small three-row CSV.');draft.groups=parseCSV(await f.text());editorRows();$('status').textContent='Imported · review before saving';$('error').textContent=''}catch(err){$('error').textContent=err.message}e.target.value=''}
 $('form').onsubmit=e=>{e.preventDefault()
 try{let groups=parseCSV(csv())
 if(!$('title').value.trim()||!$('venue').value.trim())throw Error('Enter project and venue names.')
 groups.forEach((g,i)=>{g.slot=draft.groups[i].slot;g.shift=g.locked?0:draft.groups[i].shift})
 let v={...draft,groups,name:$('title').value.trim(),venue:$('venue').value.trim(),target:+$('target').value,interval:+$('interval').value,service:+$('rate').value,desks:+$('base').value}
 if(v.desks!==draft.desks)v.proposed=v.desks
 let i=isNew?db.items.length:db.active;db.items[i]=v;openProject(i)
 }catch(err){$('error').textContent=err.message}}
}
$('editor').onclick=()=>edit(p)
function report(){
 let opts=options(p),win=opts.find(x=>x.fair),low=opts.filter(x=>x.fair).sort((a,b)=>a.total-b.total)[0]
 let peak=Math.max(plan.peak,current.peak,1),min=+$('time').min,max=+$('time').max
 function line(a,color){
 let times=[min,...new Set(a.events.flatMap(e=>[e.arr,e.at]).sort((a,b)=>a-b)),max],d='M22 148'
 for(let t of times){let count=a.events.filter(e=>e.arr<=t&&t<e.at).length;d+=' H'+(22+622*(t-min)/(max-min))+' V'+(148-120*count/peak)}
 return '<path d="'+d+'" stroke="'+color+'" stroke-width="2.5" fill="none"/>'}
 let graph='<svg viewBox="0 0 670 178" id=chart role=img aria-label="Waiting diners by time">'+line(current,'#ff9983')+line(plan,'#89f2cf')+'<text x="12" y="17">'+peak+' waiting</text><text x="16" y="166">'+clock(min/60)+'</text><text x="607" y="166">'+clock(max/60)+'</text></svg>'
 let names=p.groups.map(g=>safe(g.name)).join(' / ')
 let rec=win?'Shift '+names+' by <b>'+win.shifts.join(' / ')+' minutes</b> respectively. The highest share below target becomes '+pct(win.worst)+'. '+(low.total<win.total?'Prioritizing the total instead leaves '+low.total+' below target versus '+win.total+' with group balancing.':''):'Every option worsens at least one group at this counter count. Try another counter.'
 modal('Scenario report','<p>'+safe(p.name)+' · '+plan.events.length+' diners · '+p.service+' seconds per meal</p><div class=report>'+rec+'</div><h3>Queue length</h3><p><span style="color:var(--coral)">● Current</span> &nbsp; <span class=mint>● Proposed</span></p>'+graph+'<table><tr><th>Measure</th><th>Current</th><th>Proposed</th></tr>'+[['Counters',current.desks,plan.desks],['Mean wait (min)',current.wait.toFixed(2),plan.wait.toFixed(2)],['90th percentile (min)',current.p90.toFixed(2),plan.p90.toFixed(2)],['Peak queue',current.peak,plan.peak],['Below '+p.target+' min',current.total,plan.total],['Worst group',pct(current.worst),pct(plan.worst)]].map(row=>'<tr><td>'+row.join('</td><td>')+'</td></tr>').join('')+'</table><h3>Diners below target</h3><table><tr><th>Group</th><th>Current</th><th>Proposed</th><th>Change</th></tr>'+p.groups.map((g,i)=>'<tr><td>'+safe(g.name)+'</td><td>'+current.miss[i]+'/'+g.n+'</td><td>'+plan.miss[i]+'/'+g.n+'</td><td>'+(plan.miss[i]-current.miss[i])+'</td></tr>').join('')+'</table><div class=actions><button id=peak>Replay peak</button><button id=csv>Export results CSV</button><button id=print>Print report</button></div><h3>All '+opts.length+' schedules</h3><p class=hint>Offsets in minutes for '+names+'. A flagged plan leaves more diners below target in at least one group compared with the current timetable.</p><table><tr><th>Offsets</th><th>Below target</th><th>Worst group</th><th></th></tr>'+opts.map((a,i)=>'<tr><td>'+a.shifts.join(' / ')+'</td><td>'+a.total+'</td><td>'+pct(a.worst)+'</td><td>'+(a.fair?'<button data-plan="'+i+'">Apply</button>':'Flagged')+'</td></tr>').join('')+'</table>')
 $('peak').onclick=()=>{$('panel').close();showBase=false;t=plan.peakTime;mode('density')}
 $('print').onclick=()=>window.print()
 $('csv').onclick=()=>saveFile('ShadowRun-results.csv','scenario,group,diners,start,break_min,walk_min,shift_min,counters,service_sec,target_min,release_interval_sec,below_target,overall_mean_wait_min,peak_queue\n'+[current,plan].flatMap((a,j)=>p.groups.map((g,i)=>[j?'proposed':'current',g.name,g.n,clock(g.start),g.duration,g.walk,a.shifts[i],a.desks,p.service,p.target,p.interval,a.miss[i],a.wait.toFixed(2),a.peak].join(','))).join('\n'))
 $('body').onclick=e=>{if(e.target.dataset.plan!=null){$('panel').close();apply(opts[+e.target.dataset.plan].shifts);mode('live')}}
}
$('compare').onclick=$('details').onclick=report
$('info').onclick=()=>modal('Your first simulation','<h3>1 · Pick a starting point</h3><p>Projects contains a campus lunch and a festival food court. Both are fictional. Use Campus editor for your own three groups. Download the template before importing CSV. Use short group labels without commas and 1 to lock a group or 0 to allow shifts.</p><h3>2 · Change the proposal</h3><p>Choose start times or change the proposed counter count. Service time applies to both schedules. Balance groups checks all allowed 0, 5 and 10 minute shifts. It minimizes the largest percentage below target without worsening any group, then minimizes total misses.</p><h3>3 · Run and compare</h3><p>Drag the 3D scene to orbit, scroll to zoom and scrub the timeline to rewind. Replay current switches schedules at the same time. Heatmap shows walking and queuing activity by grid cell. Overview is a fixed illustration.</p><h3>Assumptions</h3><p>Breaks shift as a whole. Groups arrive at fixed intervals, walk the same time each way and join a shared first-come queue. Eating time equals break end minus service completion and return walk. Seating is assumed available. This demo does not check faculty clashes or certify crowd safety.</p><small>Projects stay in browser storage. Use only aggregate information. Clearing site data removes your work.</small>')
t=Math.min(...p.groups.map(g=>g.start))*60+900
update()
