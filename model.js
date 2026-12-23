// All event times are seconds since midnight. Never use the animation clock for metrics.
const clock=m=>[Math.floor(m/60)%24,Math.floor(m)%60].map(x=>String(x).padStart(2,'0')).join(':')
const palette=['#61e6ce','#ff9274','#f9ca61']
function sample(festival=false){
 return {name:festival?'Tech fest':'Campus lunch',desks:festival?3:2,proposed:festival?4:2,service:festival?40:30,target:festival?15:20,interval:festival?2:5,venue:festival?'Food court':'Canteen',
 groups:[0,1,2].map(g=>({name:festival?['Stage','Expo','Arena'][g]:'Block '+'ABC'[g],slot:g,n:festival?60:40,start:festival?780:720,duration:festival?35:40,walk:[2,4,6][g],locked:g===0,shift:[0,10,5][g]}))}
}
function simulate(p,shifts,desks,s=p.service){
 const events=[],free=Array(desks).fill(0),miss=[0,0,0],waits=[]
 p.groups.forEach((a,g)=>{
  let release=(a.start+shifts[g])*60
  for(let i=0;i<a.n;i++){
   let start=release+i*p.interval,walk=a.walk*60
   events.push({g,i,start,walk,arr:start+walk,deadline:release+a.duration*60})}})
 events.sort((a,b)=>a.arr-b.arr||a.g-b.g)
 let peak=0,peakTime=events[0].arr,served=0
 for(let [index,e] of events.entries()){
  e.d=free.indexOf(Math.min(...free));e.at=Math.max(e.arr,free[e.d]);e.end=free[e.d]=e.at+s
  e.leave=Math.max(e.end,Math.min(e.deadline-e.walk,e.end+p.target*60))
  e.available=Math.max(0,e.deadline-e.end-e.walk)
  if(e.available<p.target*60)miss[e.g]++
  waits.push(e.at-e.arr)
  while(served<=index&&events[served].at<=e.arr)served++
  if(index+1-served>peak){peak=index+1-served;peakTime=e.arr}
 }
 waits.sort((a,b)=>a-b)
 let rates=miss.map((n,i)=>n/p.groups[i].n)
 return {events,peak,peakTime,desks,miss,shifts,total:miss.reduce((a,b)=>a+b),worst:Math.max(...rates),wait:waits.reduce((a,b)=>a+b)/60/events.length,p90:waits[Math.ceil(events.length*.9)-1]/60}
}
const baseline=p=>simulate(p,[0,0,0],p.desks)
function options(p){
 const base=baseline(p),all=[]
 let shifts=[[]]
 for(let g of p.groups)shifts=shifts.flatMap(x=>(g.locked?[0]:[0,5,10]).map(y=>x.concat(y)))
 for(let x of shifts){let r=simulate(p,x,p.proposed)
 r.fair=r.miss.every((v,i)=>v<=base.miss[i]);r.rank=[r.worst,r.total,x.filter(Boolean).length,x.reduce((a,b)=>a+b),r.wait,...x];all.push(r)}
 return all.sort((a,b)=>a.rank.map((v,i)=>v-b.rank[i]).find(Boolean)||0)
}
function positions(p,events,t){
 let pts=[],q=0
 for(let e of events){
 if(t<e.start||t>=e.leave+e.walk)continue
 let x,z,moving=false,g=e.g,i=e.i
 if(t<e.arr||t>=e.leave){
 let u=t<e.arr?(t-e.start)/e.walk:1-(t-e.leave)/e.walk
 let x0=(p.groups[g].slot-1)*10,L=5.1+Math.abs(x0)+1.6,l=u*L
 x=x0-Math.sign(x0)*Math.min(Math.abs(x0),Math.max(0,l-5.1));z=-4.6+Math.min(5.1,l)+Math.max(0,l-5.1-Math.abs(x0))
 x+=(i%3-1)*.32;z+=(i%5-2)*.12;moving=true
 }else if(t<e.at){let row=Math.floor(q/17);x=3.55-(row%2?16-q%17:q%17)*.55;z=3+row*.57;q++}
 else if(t<e.end){x=4.32;z=3+e.d*2}
 else continue
 pts.push({x,z,g,i,moving})
 }
 return pts
}
const csvHeader='group,diners,start,break_min,walk_min,locked'
function parseCSV(txt){
 const lines=txt.trim().split(/\r?\n/)
 if(lines.shift().trim()!==csvHeader||lines.length!==3)throw Error('Use the template header and exactly three group rows.')
 const groups=lines.map((l,i)=>{
 let [name,n,str,duration,walk,lock,...tail]=l.split(',').map(x=>x.trim())
 if(!/^[\p{L}\d][\p{L}\d ._-]{0,11}$/u.test(name)||tail.length||!/^([01]\d|2[0-3]):[0-5]\d$/.test(str)||![n,duration,walk].every(v=>/^\d+$/.test(v))||!['0','1'].includes(lock))throw Error('Invalid row '+(i+2)+'. Use HH:MM, whole numbers and 0 or 1 for locked.')
 let start=+str.slice(0,2)*60+ +str.slice(-2)
 if(n<1||n>60||duration<10||duration>90||walk<1||walk>20||start<360||start>1080)throw Error('Row '+(i+2)+' is outside the allowed ranges.')
 return {name,n:+n,start,duration:+duration,walk:+walk,locked:lock==='1',shift:0,slot:i}
 })
 if(new Set(groups.map(g=>g.name.toLowerCase())).size<3)throw Error('Group names must be different.')
 return groups
}
