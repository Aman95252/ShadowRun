import * as T from './three.module.min.js'
export function build(canvas,config,desks){
const r=canvas.getContext("webgl2",{alpha:true,antialias:true})?new T.WebGLRenderer({canvas,alpha:true,antialias:true}):software(canvas),world=new T.Scene(),cam=new T.OrthographicCamera(-22,22,17,-17,.1,180)
r.setPixelRatio(Math.min(devicePixelRatio,1.7));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
world.add(new T.HemisphereLight(0xfff8ed,0xc8d1ef,1.68))
const sun=new T.DirectionalLight(0xffefd5,2.15);sun.position.set(12,24,9);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-22,right:22,bottom:-22,top:22,near:.1,far:70});sun.shadow.normalBias=.025;world.add(sun)
const geo=[new T.BoxGeometry(),new T.IcosahedronGeometry(.5,1),new T.CylinderGeometry(.5,.5,1,10)],parts=[[],[],[]],mat=new T.MeshStandardMaterial({roughness:.89}),obj=new T.Object3D()
function matrix(x,y,z,w,h,d,ry=0,rx=0,rz=0){obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);obj.updateMatrix();return obj.matrix}
function box(x,y,z,w,h,d,col,ry=0,rx=0,k=0){parts[k].push([matrix(x,y,z,w,h,d,ry,rx).clone(),col])}
function ball(x,y,z,w,h,d,col){box(x,y,z,w,h,d,col,0,0,1)}
let seed=23;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const brick=0xb8583b,light=0xffb77e,cream=0xf8e0b9,glass=0x243a46,teal=0x178e8c
box(0,-.85,0,31,1.4,23,0x604e48);box(0,-.24,0,31.1,.37,23.1,0xd5bb8c);box(0,-.05,0,31,.1,23,0x89a855)
function label(x,y,z,name){
let c=document.createElement('canvas');c.width=256;c.height=76;let a=c.getContext('2d');a.fillStyle='#101c36';a.beginPath();a.roundRect(0,0,256,76,35);a.fill();a.fillStyle='#fff';a.textAlign='center';a.font='bold 38px Arial';a.fillText(name,128,52,231);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;let tag=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false}));tag.scale.set(3.5,1.04,1);tag.position.set(x,y,z);tag.renderOrder=4;world.add(tag)}
function block(x,z,g){
for(let u=-4;u<=4;u++)for(let v=0;v<3;v++){
 box(x+u*7.4/9,.76+v*1.5,z,7.4/9,1.5,4,brick)
 box(x+u*7.6/9,4.58,z+(v-1)*1.4,7.6/9,.2,1.4,cream)}
for(let i=0;i<3;i++){
let y=1.05+1.42*i
box(x,y-.63,z,7.55,.11,4.15,light)
for(let k=-4;k<=4;k++){
let X=x+k*.77
box(X,y,z+2.02,.54,.96,.06,glass)
box(X,y,z+2.068,.037,.98,.04,light)
box(X,y-.49,z+2.08,.66,.065,.15,cream)
box(X+.36,y,z+2.06,.085,1.42,.16,0xdf8057)}
for(let side of [-1,1])for(let j=-1;j<=1;j++){box(x+side*3.71,y,z+j*1.18,.06,.95,.78,glass);box(x+side*3.74,y-.5,z+j*1.18,.15,.08,.93,cream)}
}
for(let i of [-1,1]){box(x,4.8,z+i*2,7.48,.34,.12,brick);box(x+i*3.62,4.8,z,.13,.34,4,brick);box(x+i*.94,1,z+2.66,.17,1.85,.17,cream)}
box(x+1,5,z-1,2,.75,1.2,0xe48862);box(x+1,5.4,z-1,2.14,.1,1.31,cream)
box(x,1,z+2.18,1.55,1.8,.2,glass);box(x,1.95,z+2.5,2.6,.18,1.35,cream)
for(let j=0;j<4;j++)box(x,.05+j*.09,z+3.35-j*.25,2.56,.1,.31,cream)
label(x,6,z,config.groups[g].name)}
const xs=config.groups.map(a=>(a.slot-1)*10),colors=[0x058e91,0xff6745,0xf2b11a]
xs.forEach((x,i)=>{block(x,-8,i);box(x,.02,-2.2,2.4,.04,5.4,0xeed5ad);box(x,.05,-2.2,.14,.02,5.1,colors[i])})
box(0,.03,.5,24,.05,2.6,0xeed5ad);box(-1,.04,5.5,10,.08,8,0xdfcba8)
box(9,.13,6,10,.26,9,0xf2dfc0)
for(let x of [4.3,9,13.7])for(let z of [1.8,10.2])box(x,1.65,z,.21,3.2,.21,0x563b27)
for(let s of [-1,1]){
for(let j=0;j<34;j++)box(3.8+j*.315,3.82,6+s*2.47,.316,.19,5.21,teal,0,s*.31)
for(let k=0;k<34;k++)box(3.8+k*.315,3.94,6+s*2.47,.048,.045,5.23,0x45bfb2,0,s*.31)}
box(9,4.68,6,10.9,.14,.22,0x43b6ac);label(9,5.5,6,config.venue)
for(let z of Array.from({length:desks},(_,i)=>3+2*i)){box(5,.68,z,.78,1,1.7,brick);box(5,1.23,z,.9,.11,1.83,cream)}
for(let x of [7,9.5,12])for(let z of [3,5.8,8.6]){
box(x,.88,z,1.45,.12,1.09,light);box(x,.5,z,.15,.77,.15,glass)
for(let s of [-1,1])box(x,.55,z+s*.8,1.45,.13,.35,brick)}
function tree(x,z,size){
box(x,size*.42,z,.18,size*.85,.18,0x583829)
for(let i=0;i<12;i++){let a=rand()*6.28,u=rand()*.38*size
ball(x+u*Math.cos(a),size*(.83+rand()*.43),z+u*Math.sin(a),size*.68,size*.77,size*.7,[0x316242,0x507b30,0x89a033,0x708f2e][i%4])}}
for(let x of [-14.6,-5,5,14.6])for(let z of [-9,-5,-2])tree(x,z,1.6+rand()*.9)
for(let i=0;i<14;i++)tree(-14+rand()*6,3+rand()*7,1.5+rand()*1.65)
for(let x=-14;x<14;x+=.55)ball(x,.27,10.95,.76,.68,.72,rand()>.5?0x72862f:0x396735)
for(let z of [-2.7,1.6])for(let x of [-12,-8,-2,2,8,12]){
box(x,.86,z,.065,1.72,.065,glass);ball(x,1.81,z,.25,.32,.25,cream)}
function inst(k,n){let m=new T.InstancedMesh(geo[k],mat,n);m.receiveShadow=m.castShadow=true;m.frustumCulled=false;world.add(m);return m}
parts.forEach((rows,k)=>{let m=inst(k,rows.length);rows.forEach(([v,c],i)=>{m.setMatrixAt(i,v);m.setColorAt(i,new T.Color(c))})})
const bodies=inst(2,180),heads=inst(1,180),legs=inst(0,360)
let yaw=-.44,pitch=.58,zoom=1,drag=null
function render(){
let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
let span=Math.max(42,32*w/h)/zoom
Object.assign(cam,{left:-span/2,right:span/2,top:span*h/w/2,bottom:-span*h/w/2})
cam.position.set(55*Math.sin(yaw)*Math.cos(pitch),55*Math.sin(pitch)+1,55*Math.cos(yaw)*Math.cos(pitch));cam.lookAt(0,1,0);cam.updateProjectionMatrix();r.render(world,cam)}
function resize(){if(canvas.clientWidth){r.setSize(canvas.clientWidth,canvas.clientHeight,false);render()}}
const observer=new ResizeObserver(resize);observer.observe(canvas)
canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag.clientX)*.009;pitch=Math.max(.19,Math.min(1.47,pitch+(e.clientY-drag.clientY)*.008));drag=e;render()}
canvas.onpointerup=canvas.onpointercancel=()=>drag=null
canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.7,Math.min(2.6,zoom*Math.exp(-e.deltaY*.001)));render()}
function paint(points,t){
let n=0
for(let {x,z,g,i,moving} of points){
let stride=moving?Math.sin(t*5+i)*.46:0
bodies.setMatrixAt(n,matrix(x,.57,z,.29,.43,.25));bodies.setColorAt(n,new T.Color(colors[g]))
heads.setMatrixAt(n,matrix(x,.91,z,.25,.28,.25));heads.setColorAt(n,new T.Color(0x4b2c20))
for(let k=0;k<2;k++){legs.setMatrixAt(n*2+k,matrix(x+(k-.5)*.134,.243,z,.1,.35,.12,0,k?stride:-stride));legs.setColorAt(n*2+k,new T.Color(0x21334c))}n++}
for(let m of [heads,bodies,legs]){m.count=m===legs?n*2:n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
render()}
return {paint,dispose(){observer.disconnect();world.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose();m.dispose?.()});r.dispose?.()},reset(){yaw=-.44;pitch=.58;zoom=1;render()}}
}
function software(canvas){
const ctx=canvas.getContext('2d'),sun=new T.Vector3(.45,.82,.36).normalize(),memo=new Map()
let prior='',staticParts=[]
function drawMeshes(world,cam){
cam.updateMatrixWorld()
let vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
const W=canvas.width,H=canvas.height,dir=cam.position.clone().sub(new T.Vector3(0,1,0)).normalize()
let key=vp.elements.join()+W+H,changed=key!==prior,items=[]
if(changed)staticParts=[]
for(let obj of world.children){
 if(obj.isSprite){let p=obj.position.clone().project(cam),s=W*3.4/(cam.right-cam.left)
 items.push([100,()=>ctx.drawImage(obj.material.map.image,(1+p.x)*W/2-s/2,(1-p.y)*H/2-s*.15,s,s*.3)]);continue}
 if(!obj.isInstancedMesh)continue
 let base=obj.instanceMatrix.count!==180&&obj.instanceMatrix.count!==360
 if(!changed&&base)continue
 let list=base?staticParts:items
 for(let i=0;i<obj.count;i++){
 let m=new T.Matrix4(),col=new T.Color();obj.getMatrixAt(i,m);obj.getColorAt(i,col)
 let center=new T.Vector3().setFromMatrixPosition(m),v=center.clone().applyMatrix4(vp)
 let x=W*(1+v.x)/2,y=H*(1-v.y)/2,scale=W/(cam.right-cam.left)
 if(obj.geometry.type!=='BoxGeometry'){
 let w=m.elements[0]*scale*.52,h=m.elements[5]*scale*.54
 list.push([center.dot(dir),()=>{ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);let gr=ctx.createRadialGradient(x+w*.35,y-h*.5,0,x,y,Math.max(w,h)*1.2);gr.addColorStop(0,col.clone().multiplyScalar(1.7).getStyle());gr.addColorStop(1,col.clone().multiplyScalar(.46).getStyle());ctx.fillStyle=gr;ctx.fill()}]);continue}
 let a=m.elements
 let axes=[0,4,8].map(k=>new T.Vector3(a[k],a[k+1],a[k+2]).multiplyScalar(.5))
 for(let j=0;j<3;j++){
 let u=axes[j].clone();if(u.dot(dir)<0)u.negate()
 let f=center.clone().add(u),right=axes[(j+1)%3],up=axes[(j+2)%3]
 let shade=.53+Math.max(0,u.normalize().dot(sun))*.79
 let color=col.clone().multiplyScalar(shade).getStyle(),path=new Path2D()
 for(let [a,b] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
 let p=f.clone().addScaledVector(right,a).addScaledVector(up,b).applyMatrix4(vp);path.lineTo((1+p.x)*W/2,(1-p.y)*H/2)}
 path.closePath()
 let depth=f.dot(dir)
 if(center.y<.12)depth=-80+center.y
 else if(center.y<.25&&center.x===9)depth=-65
 else if(base&&center.y>1&&center.z< -5)depth-=Math.max(0,2.5-center.y)*.03
 list.push([depth,()=>{ctx.fillStyle=ctx.strokeStyle=color;ctx.fill(path);ctx.lineWidth=.48;ctx.stroke(path)}])
 }
 }
}
prior=key;ctx.clearRect(0,0,W,H)
for(let [,paint] of staticParts.concat(items).sort((a,b)=>a[0]-b[0]))paint()
}
return {setPixelRatio(){},setSize(w,h){canvas.width=w;canvas.height=h},shadowMap:{},render:drawMeshes}
}
