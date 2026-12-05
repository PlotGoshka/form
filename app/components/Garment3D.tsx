"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { TransformControls } from "three/examples/jsm/controls/TransformControls.js";

type ShapeControls = {width:number; bodyLength:number; sleeveLength:number; sleeveWidth:number; hemWidth:number};
type Props = { locale?:"ru"|"en"; garment:string; color:string; silhouette?:string; length?:string; fabric?:string; details?:string[]; rotation?:number; view?:"front"|"back"|"side"|"orbit"; measurements?:Record<string,string>; fitEnabled?:boolean; garmentDimensions?:Record<string,number>; shapeControls?:ShapeControls };

function latheVolume(levels:[number,number,number][], material:THREE.Material, segments=48) {
  const vertices:number[]=[]; const indices:number[]=[];
  levels.forEach(([y,rx,rz])=>{for(let i=0;i<segments;i++){const a=i/segments*Math.PI*2;const c=Math.cos(a),s=Math.sin(a); const exponent=.78; vertices.push(Math.sign(c)*Math.pow(Math.abs(c),exponent)*rx,y,Math.sign(s)*Math.pow(Math.abs(s),exponent)*rz);}});
  for(let j=0;j<levels.length-1;j++)for(let i=0;i<segments;i++){const a=j*segments+i,b=j*segments+(i+1)%segments,c=(j+1)*segments+(i+1)%segments,d=(j+1)*segments+i;indices.push(a,b,d,b,c,d);}
  const bottomCenter=vertices.length/3;vertices.push(0,levels[levels.length-1][0],0);
  const topCenter=vertices.length/3;vertices.push(0,levels[0][0],0);
  for(let i=0;i<segments;i++){indices.push(bottomCenter,(i+1)%segments,i);indices.push(topCenter,(levels.length-1)*segments+i,(levels.length-1)*segments+(i+1)%segments);}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,material);mesh.name="garment-volume";mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}

function tailoredPanel(levels:[number,number,number][],material:THREE.Material) {
  // A true 3D garment volume: rounded-rectangular cross sections with a changing
  // width/depth profile, rather than a flat extruded silhouette.
  const rings=8,segments=64,vertices:number[]=[],indices:number[]=[];
  const smooth=(t:number)=>t*t*(3-2*t);
  const samples:Array<[number,number,number]>=[];
  for(let i=0;i<levels.length-1;i++){
    const top=levels[i],bottom=levels[i+1];
    for(let step=0;step<rings;step++){
      const t=step/rings,e=smooth(t);
      samples.push([THREE.MathUtils.lerp(top[0],bottom[0],t),THREE.MathUtils.lerp(top[1],bottom[1],e),THREE.MathUtils.lerp(top[2],bottom[2],e)]);
    }
  }
  samples.push(levels[levels.length-1]);
  const exponent=.78;
  for(const [y,rx,rz] of samples){
    for(let i=0;i<segments;i++){
      const angle=i/segments*Math.PI*2,cos=Math.cos(angle),sin=Math.sin(angle);
      const x=Math.sign(cos)*Math.pow(Math.abs(cos),exponent)*rx;
      const z=Math.sign(sin)*Math.pow(Math.abs(sin),exponent)*rz;
      vertices.push(x,y,z);
    }
  }
  for(let j=0;j<samples.length-1;j++)for(let i=0;i<segments;i++){
    const a=j*segments+i,b=j*segments+(i+1)%segments,d=(j+1)*segments+i,e=(j+1)*segments+(i+1)%segments;
    indices.push(a,b,d,b,e,d);
  }
  const bottomCenter=vertices.length/3;vertices.push(0,samples[samples.length-1][0],0);
  const topCenter=vertices.length/3;vertices.push(0,samples[0][0],0);
  for(let i=0;i<segments;i++){
    indices.push(bottomCenter,(samples.length-1)*segments+(i+1)%segments,(samples.length-1)*segments+i);
    indices.push(topCenter,i,(i+1)%segments);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,material);mesh.name="garment-volume";mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}

function applyBodyProfile(mesh:THREE.Mesh, measurements:Record<string,string>, kind:string) {
  const value=(key:string,base:number)=>Math.min(1.25,Math.max(.78,(Number(measurements[key])||base)/base));
  const chest=value("chest",94), waist=value("waist",76), hips=value("hips",98), shoulder=value("shoulder",42);
  const position=mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
  for(let i=0;i<position.count;i++){
    const y=position.getY(i); let factor=1;
    if(kind==="Pants"){factor=y>.45?value("thigh",56):y>-.55?value("knee",38):value("calf",36);}
    else if(kind==="Skirt"){factor=y>.35?hips:y>-.1?hips*.96:hips;}
    else if(y>.78)factor=shoulder;
    else if(y>.12){const t=(.78-y)/.66;factor=shoulder*(1-t)+chest*t;}
    else if(y>-.38){const t=(.12-y)/.5;factor=chest*(1-t)+waist*t;}
    else {const t=Math.min(1,(-.38-y)/.55);factor=waist*(1-t)+hips*t;}
    position.setX(i,position.getX(i)*factor);
  }
  position.needsUpdate=true; mesh.geometry.computeVertexNormals();
}


function applyFinishedDimensions(mesh:THREE.Mesh,kind:string,dimensions:Record<string,number>) {
  const baseline:Record<string,number>=kind==="Pants"?{waist:79,hips:104,thigh:60,knee:42,calf:38}:kind==="Skirt"?{waist:78,hips:104}:kind==="Dress"?{chest:102,waist:82,hips:106,shoulder:43}:kind==="Hoodie"?{chest:108,waist:88,hips:110,shoulder:45}:kind==="T-shirt"?{chest:102,waist:82,hips:104,shoulder:43}:{chest:106,waist:86,hips:108,shoulder:44};
  const ratio=(key:string)=>{const target=dimensions[key];return typeof target==="number"&&target>0?Math.min(1.45,Math.max(.65,target/(baseline[key]||target))):1;};
  const position=mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
  for(let i=0;i<position.count;i++){
    const y=position.getY(i);let factor=1;
    if(kind==="Pants")factor=y>.45?ratio("thigh"):y>-.55?ratio("knee"):ratio("calf");
    else if(kind==="Skirt")factor=y>.55?ratio("waist"):ratio("hips");
    else if(y>.78)factor=ratio("shoulder");
    else if(y>.12)factor=ratio("chest");
    else if(y>-.38)factor=ratio("waist");
    else factor=ratio("hips");
    position.setX(i,position.getX(i)*factor);position.setZ(i,position.getZ(i)*factor);
  }
  position.needsUpdate=true;mesh.geometry.computeVertexNormals();
}

function sleeve(start:THREE.Vector3,end:THREE.Vector3,r1:number,r2:number,material:THREE.Material) {
  // A shaped sleeve shell: curved centre line, tapered upper arm and a softly
  // narrowed wrist. This avoids the rigid straight-cylinder appearance.
  const middle=start.clone().lerp(end,.52);
  middle.y-=.075;
  middle.z+=.025;
  const curve=new THREE.CatmullRomCurve3([start,middle,end]);
  const rings=24,segments=40,vertices:number[]=[],indices:number[]=[];
  for(let j=0;j<=rings;j++){
    const t=j/rings,point=curve.getPoint(t),tangent=curve.getTangent(t).normalize();
    const side=new THREE.Vector3().crossVectors(tangent,new THREE.Vector3(0,0,1)).normalize();
    if(side.lengthSq()<.001)side.set(1,0,0);
    const depth=new THREE.Vector3().crossVectors(side,tangent).normalize();
    const taper=THREE.MathUtils.lerp(r1,r2,t);
    const fullness=1+.10*Math.sin(Math.PI*t);
    const radius=taper*fullness;
    for(let i=0;i<segments;i++){
      const a=i/segments*Math.PI*2;
      const v=point.clone()
        .addScaledVector(side,Math.cos(a)*radius)
        .addScaledVector(depth,Math.sin(a)*radius*.82);
      v.sub(start);vertices.push(v.x,v.y,v.z);
    }
  }
  for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){
    const a=j*segments+i,b=j*segments+(i+1)%segments,d=(j+1)*segments+i,e=(j+1)*segments+(i+1)%segments;
    indices.push(a,d,b,b,d,e);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,material);
  mesh.name="garment-sleeve";mesh.position.copy(start);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}

function makeGarment(kind:string,color:string,fit:string,length:string,details:string[],fabric:string,measurements:Record<string,string>,garmentDimensions:Record<string,number>,shape:ShapeControls) {
  const root=new THREE.Group();
  const cloth=new THREE.MeshStandardMaterial({color,roughness:fabric.toLowerCase().includes("silk")?.42:fabric.toLowerCase().includes("leather")?.3:.9,metalness:fabric.toLowerCase().includes("leather")?.08:0,side:THREE.DoubleSide});
  const trim=new THREE.MeshStandardMaterial({color:new THREE.Color(color).multiplyScalar(.72),roughness:.88,side:THREE.DoubleSide});
  const stitch=new THREE.MeshStandardMaterial({color:"#eee8dc",roughness:1});
  const metal=new THREE.MeshStandardMaterial({color:"#b5aa91",metalness:.78,roughness:.28});
  const fitScale=fit==="Slim"?.88:fit==="Oversized"?1.13:fit==="Relaxed"?1.06:1;
  const longScale=length==="Short"||length==="Cropped"?.82:length==="Long"?1.18:1;
  const add=(m:THREE.Object3D)=>root.add(m);
  const seam=(x:number,y:number,z:number,h:number)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.008,h,.008),stitch);m.position.set(x,y,z);add(m);};
  if(kind==="Pants"){
    for(const side of [-1,1]){
      const leg=latheVolume([[1.1,.19,.16],[.88,.18,.15],[.35,.145,.13],[-.25,.12,.115],[-1.28,.105,.1]],cloth,32);
      leg.position.x=side*.205;if(Object.keys(garmentDimensions).length)applyFinishedDimensions(leg,kind,garmentDimensions);add(leg);
      const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.108,.108,.075,32),trim);cuff.position.set(side*.205,-1.25,0);add(cuff);
      seam(side*.205,.1,.151,1.9);
    }
    const waist=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.18,48),cloth);waist.position.y=1.12;if(garmentDimensions.waist)waist.scale.set(Math.min(1.45,Math.max(.65,garmentDimensions.waist/79)),1,Math.min(1.45,Math.max(.65,garmentDimensions.waist/79)));add(waist);
    const fly=new THREE.Mesh(new THREE.BoxGeometry(.012,.35,.012),stitch);fly.position.set(0,.82,.345);add(fly);
    if(details.includes("Pockets"))for(const s of [-1,1]){const pocket=new THREE.Mesh(new THREE.BoxGeometry(.17,.19,.025),trim);pocket.position.set(s*.23,.87,.16);pocket.rotation.z=s*.18;add(pocket);}
  } else if(kind==="Skirt"){
    const skirt=latheVolume([[.82,.34,.24],[.65,.36,.25],[.25,.46,.31],[-.55,.65,.42],[-.72,.68,.44]],cloth,64);if(Object.keys(garmentDimensions).length)applyFinishedDimensions(skirt,kind,garmentDimensions);add(skirt);
    const band=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.16,64),trim);band.position.y=.82;add(band);
    for(let i=-2;i<=2;i++){const x=i*.19;const seamLine=new THREE.Mesh(new THREE.BoxGeometry(.008,1.28,.008),stitch);seamLine.position.set(x,-.02,.34-Math.abs(x)*.12);add(seamLine);}
  } else if(kind==="Dress"){
    const dress=tailoredPanel([[1.16,.27,.19],[.94,.34,.22],[.55,.31,.2],[.25,.36,.24],[-.1,.48,.3],[-.65,.68,.42],[-.82,.7,.43]],cloth);if(Object.keys(garmentDimensions).length)applyFinishedDimensions(dress,kind,garmentDimensions);add(dress);
    const neckline=new THREE.Mesh(new THREE.TorusGeometry(.205,.028,10,48),trim);neckline.position.y=1.12;neckline.rotation.x=Math.PI/2;add(neckline);
    for(const s of [-1,1]){add(sleeve(new THREE.Vector3(s*.28,.91,0),new THREE.Vector3(s*.57,.28,0),.145,.105,cloth));}
    if(details.includes("Pockets"))for(const s of [-1,1]){const pocket=new THREE.Mesh(new THREE.BoxGeometry(.16,.18,.025),trim);pocket.position.set(s*.31,-.18,.27);add(pocket);}
  } else {
    const bottom=kind==="Hoodie"?-.92:-1.02;
    const torso=tailoredPanel([[1.18,.16,.135],[1.12,.25,.17],[1.02,.36,.205],[.88,.425,.235],[.64,.455,.25],[.34,.405,.225],[.02,.355,.205],[-.30,.385,.22],[bottom,.425,.235]],cloth);if(Object.keys(garmentDimensions).length)applyFinishedDimensions(torso,kind,garmentDimensions);else applyBodyProfile(torso,measurements,kind);add(torso);
    const sleeveEnd=(kind==="T-shirt"?.42:.12)*Math.min(1.2,Math.max(.82,(Number(measurements.arm)||61)/61));
    for(const s of [-1,1]){
      add(sleeve(new THREE.Vector3(s*.36,.91,0),new THREE.Vector3(s*.83,sleeveEnd,.015),.19,kind==="T-shirt"?.145:.115,cloth));
      const cuff=new THREE.Mesh(new THREE.CylinderGeometry(kind==="T-shirt"?.147:.12,kind==="T-shirt"?.147:.12,.065,32),trim);
      cuff.position.set(s*.83,sleeveEnd,0);cuff.rotation.z=s*.55;add(cuff);
    }
    const neck=new THREE.Mesh(new THREE.TorusGeometry(kind==="Hoodie"?.205:.16,.045,12,48),trim);neck.position.y=1.13;neck.rotation.x=Math.PI/2;add(neck);
    if(kind==="Hoodie"){
      const hood=new THREE.Mesh(new THREE.SphereGeometry(.27,32,24),cloth);hood.scale.set(1,.92,.72);hood.position.set(0,1.17,-.12);add(hood);
      if(details.includes("Pockets")){const pocket=new THREE.Mesh(new THREE.BoxGeometry(.52,.28,.045),trim);pocket.position.set(0,-.48,.235);add(pocket);}
    }
    if(kind==="Jacket"){
      if(details.includes("Zip closure")){const opening=new THREE.Mesh(new THREE.BoxGeometry(.018,2.04,.018),metal);opening.position.set(0,.04,.247);add(opening);}
      if(details.includes("Button set"))for(let y=.78;y>-.7;y-=.28){const button=new THREE.Mesh(new THREE.SphereGeometry(.027,12,10),metal);button.position.set(.075,y,.25);add(button);}
      if(details.includes("Pockets"))for(const s of [-1,1]){const pocket=new THREE.Mesh(new THREE.BoxGeometry(.23,.25,.025),trim);pocket.position.set(s*.24,-.35,.235);add(pocket);}
      const lapelShape=new THREE.Shape();
      lapelShape.moveTo(0,0);lapelShape.lineTo(-.235,.28);lapelShape.lineTo(-.17,.49);lapelShape.lineTo(.035,.29);lapelShape.closePath();
      const lapelGeometry=new THREE.ExtrudeGeometry(lapelShape,{depth:.018,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.008,bevelThickness:.006});
      const collarL=new THREE.Mesh(lapelGeometry,trim);collarL.name="garment-collar";collarL.position.set(0,.57,.245);add(collarL);
      const collarR=collarL.clone();collarR.scale.x=-1;collarR.name="garment-collar";add(collarR);
    }
    if(details.includes("Contrast seams")){seam(-.31,.02,.235,1.8);seam(.31,.02,.235,1.8);}
    if(details.includes("Embroidery")){const badge=new THREE.Mesh(new THREE.TorusGeometry(.075,.009,6,28),stitch);badge.position.set(.19,.55,.245);add(badge);const mark=new THREE.Mesh(new THREE.BoxGeometry(.012,.11,.012),stitch);mark.position.set(.19,.55,.25);mark.rotation.z=.55;add(mark);}
    if(details.includes("Print")){const print=new THREE.Mesh(new THREE.CircleGeometry(.105,32),trim);print.position.set(-.19,.55,.245);add(print);}
    const hem=new THREE.Mesh(new THREE.TorusGeometry(.415,.018,8,64),trim);hem.position.y=bottom;hem.rotation.x=Math.PI/2;add(hem);
  }
  const ratio=(key:string,base:number,min=.82,max=1.2)=>Math.min(max,Math.max(min,(Number(measurements[key])||base)/base));
  const chestRatio=ratio("chest",94,.82,1.22);
  const waistRatio=ratio("waist",76,.82,1.22);
  const hipRatio=ratio("hips",98,.82,1.22);
  const shoulderRatio=ratio("shoulder",42,.82,1.2);
  const armRatio=ratio("upperArm",29,.82,1.2);
  const heightRatio=ratio("height",172,.9,1.12);
  const inseamRatio=ratio("inseam",79,.82,1.2);
  const widthRatio=kind==="Pants"||kind==="Skirt"?hipRatio:kind==="Jacket"||kind==="Hoodie"||kind==="T-shirt"?Math.max(chestRatio,shoulderRatio):Math.max(chestRatio,hipRatio);
  const depthRatio=kind==="Pants"||kind==="Skirt"?hipRatio:Math.max(chestRatio,waistRatio);
  root.scale.set(fitScale*(Object.keys(garmentDimensions).length?1:widthRatio)*(shape.width/100),longScale*(kind==="Pants"?inseamRatio:heightRatio)*(shape.bodyLength/100),fitScale*(Object.keys(garmentDimensions).length?1:depthRatio)*(shape.width/100));
  root.traverse((part)=>{if(part instanceof THREE.Mesh&&part.name==="garment-sleeve"){part.scale.y=shape.sleeveLength/100;part.scale.x=shape.sleeveWidth/100;part.scale.z=shape.sleeveWidth/100;}});
  if(shape.hemWidth!==100){root.traverse((part)=>{if(!(part instanceof THREE.Mesh)||part.name!=="garment-volume")return;const attr=part.geometry.getAttribute("position") as THREE.BufferAttribute;let minY=Infinity,maxY=-Infinity;for(let i=0;i<attr.count;i++){minY=Math.min(minY,attr.getY(i));maxY=Math.max(maxY,attr.getY(i));}for(let i=0;i<attr.count;i++){const y=attr.getY(i);if(y<minY+(maxY-minY)*.24){attr.setX(i,attr.getX(i)*(shape.hemWidth/100));attr.setZ(i,attr.getZ(i)*(shape.hemWidth/100));}}attr.needsUpdate=true;part.geometry.computeVertexNormals();});}
  root.userData.bodyRatios={chestRatio,waistRatio,hipRatio,shoulderRatio,armRatio};
  return root;
}

export default function Garment3D({locale="ru",garment,color,silhouette="Relaxed",length="Regular",fabric="Wool blend",details=[],rotation=0,view="orbit",measurements={},fitEnabled=false,garmentDimensions={},shapeControls={width:100,bodyLength:100,sleeveLength:100,sleeveWidth:100,hemWidth:100}}:Props){
  const host=useRef<HTMLDivElement>(null);
  const objectRef=useRef<THREE.Group|null>(null);
  const sceneRef=useRef<THREE.Scene|null>(null);
  const cameraRef=useRef<THREE.PerspectiveCamera|null>(null);
  const controlsRef=useRef<OrbitControls|null>(null);
  const transformRef=useRef<TransformControls|null>(null);
  const selectedRef=useRef<THREE.Mesh|null>(null);
  const selectedInitial=useRef<{position:THREE.Vector3;rotation:THREE.Euler;scale:THREE.Vector3}|null>(null);
  const outlineRef=useRef<THREE.BoxHelper|null>(null);
  const [selectedPart,setSelectedPart]=useState("");
  const localeLabel=(key:string)=>locale==="ru"?({Sleeve:"Рукав", "Garment panel":"Полотно изделия",Collar:"Воротник",Cuff:"Манжета",Pocket:"Карман",Detail:"Деталь"}[key]||key):({Sleeve:"Sleeve","Garment panel":"Garment panel",Collar:"Collar",Cuff:"Cuff",Pocket:"Pocket",Detail:"Detail"}[key]||key);
  const [transformMode,setTransformMode]=useState<"translate"|"rotate"|"scale">("translate");
  const resetSelected=()=>{const mesh=selectedRef.current,initial=selectedInitial.current;if(!mesh||!initial)return;mesh.position.copy(initial.position);mesh.rotation.copy(initial.rotation);mesh.scale.copy(initial.scale);mesh.updateMatrixWorld(true);outlineRef.current?.update();};

  useEffect(()=>{
    const node=host.current;if(!node)return;
    const scene=new THREE.Scene();scene.background=new THREE.Color("#efeee9");sceneRef.current=scene;
    const camera=new THREE.PerspectiveCamera(32,1,.1,100);camera.position.set(0,.42,4.55);cameraRef.current=camera;
    const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setSize(node.clientWidth,node.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;node.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xffffff,0xaaa49a,2.1));
    const key=new THREE.DirectionalLight(0xffffff,3.2);key.position.set(3,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
    const fill=new THREE.DirectionalLight(0xe4e9ff,1.5);fill.position.set(-4,2,-3);scene.add(fill);
    const rim=new THREE.DirectionalLight(0xffffff,1.3);rim.position.set(0,3,-4);scene.add(rim);
    const floor=new THREE.Mesh(new THREE.CircleGeometry(3,64),new THREE.MeshStandardMaterial({color:"#d8d6d0",roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.38;floor.receiveShadow=true;scene.add(floor);
    const controls=new OrbitControls(camera,renderer.domElement);controlsRef.current=controls;controls.enableDamping=true;controls.dampingFactor=.075;controls.target.set(0,.02,0);controls.minDistance=2.6;controls.maxDistance=7.5;controls.maxPolarAngle=Math.PI*.84;
    const transform=new TransformControls(camera,renderer.domElement);transformRef.current=transform;scene.add(transform.getHelper());
    transform.addEventListener("dragging-changed",event=>{controls.enabled=!(event as {value:boolean}).value;});
    transform.addEventListener("objectChange",()=>{if(selectedRef.current&&outlineRef.current)outlineRef.current.update();});
    const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();
    const pick=(event:PointerEvent)=>{
      if(!objectRef.current||transform.axis!==null)return;
      const rect=renderer.domElement.getBoundingClientRect();pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
      raycaster.setFromCamera(pointer,camera);
      const meshes:THREE.Mesh[]=[];objectRef.current.traverse(part=>{if(part instanceof THREE.Mesh&&part.visible)meshes.push(part);});
      const hit=raycaster.intersectObjects(meshes,false)[0];
      if(!hit){transform.detach();selectedRef.current=null;selectedInitial.current=null;if(outlineRef.current){scene.remove(outlineRef.current);outlineRef.current.dispose();outlineRef.current=null;}setSelectedPart("");return;}
      const mesh=hit.object as THREE.Mesh;selectedRef.current=mesh;selectedInitial.current={position:mesh.position.clone(),rotation:mesh.rotation.clone(),scale:mesh.scale.clone()};transform.attach(mesh);
      if(outlineRef.current){scene.remove(outlineRef.current);outlineRef.current.dispose();}
      outlineRef.current=new THREE.BoxHelper(mesh,0x9a7954);scene.add(outlineRef.current);
      const key=mesh.name==="garment-sleeve"?"Sleeve":mesh.name==="garment-volume"?"Garment panel":mesh.name==="garment-collar"?"Collar":mesh.name==="garment-cuff"?"Cuff":mesh.name==="garment-pocket"?"Pocket":"Detail";
      setSelectedPart(key);
    };
    renderer.domElement.addEventListener("pointerdown",pick);
    const resize=()=>{const w=node.clientWidth,h=node.clientHeight;if(w&&h){camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}};const observer=new ResizeObserver(resize);observer.observe(node);resize();
    let raf=0;const loop=()=>{raf=requestAnimationFrame(loop);controls.update();if(outlineRef.current)outlineRef.current.update();renderer.render(scene,camera);};loop();
    return()=>{cancelAnimationFrame(raf);observer.disconnect();renderer.domElement.removeEventListener("pointerdown",pick);transform.detach();transform.dispose();controls.dispose();renderer.dispose();if(outlineRef.current)outlineRef.current.dispose();if(renderer.domElement.parentNode===node)node.removeChild(renderer.domElement);scene.clear();};
  },[]);

  useEffect(()=>{const transform=transformRef.current;if(transform)transform.setMode(transformMode);},[transformMode]);
  useEffect(()=>{const camera=cameraRef.current,controls=controlsRef.current;if(!camera||!controls)return;const p=view==="front"?[0,.35,4.55]:view==="back"?[0,.35,-4.55]:view==="side"?[4.55,.35,0]:[0,.42,4.55];camera.position.set(p[0],p[1],p[2]);controls.target.set(0,.02,0);controls.update();},[view]);
  useEffect(()=>{
    const scene=sceneRef.current;if(!scene)return;
    if(objectRef.current){if(selectedRef.current){transformRef.current?.detach();selectedRef.current=null;selectedInitial.current=null;setSelectedPart("");}if(outlineRef.current){scene.remove(outlineRef.current);outlineRef.current.dispose();outlineRef.current=null;}scene.remove(objectRef.current);objectRef.current.traverse(node=>{if(node instanceof THREE.Mesh){node.geometry.dispose();const materials=Array.isArray(node.material)?node.material:[node.material];materials.forEach(material=>material.dispose());}});}
    const model=makeGarment(garment,color,silhouette,length,details,fabric,fitEnabled?measurements:{},fitEnabled?garmentDimensions:{},shapeControls);
    model.position.y=.05;model.rotation.y=rotation*Math.PI/180;objectRef.current=model;scene.add(model);
  },[garment,color,silhouette,length,details,fabric,rotation,measurements,fitEnabled,garmentDimensions,shapeControls]);

  return <div className="garment-editor-viewport">
    <div ref={host} className="garment3d-host" aria-label="Select and transform garment parts in 3D" style={{width:"100%",height:"100%",minHeight:360}}/>
    <div className="part-edit-toolbar">
      <span className="part-edit-selection">{selectedPart?localeLabel(selectedPart):(locale==="ru"?"Выбери деталь на модели":"Select a part on the model")}</span>
      <div className="part-edit-modes">
        <button type="button" className={transformMode==="translate"?"active":""} onClick={()=>setTransformMode("translate")} title={locale==="ru"?"Переместить деталь":"Move part"}>{locale==="ru"?"Переместить":"Move"}</button>
        <button type="button" className={transformMode==="rotate"?"active":""} onClick={()=>setTransformMode("rotate")} title={locale==="ru"?"Повернуть деталь":"Rotate part"}>{locale==="ru"?"Повернуть":"Rotate"}</button>
        <button type="button" className={transformMode==="scale"?"active":""} onClick={()=>setTransformMode("scale")} title={locale==="ru"?"Изменить размер":"Resize part"}>{locale==="ru"?"Размер":"Scale"}</button>
      </div>
      <button type="button" className="part-edit-reset" onClick={resetSelected} disabled={!selectedPart}>{locale==="ru"?"Сбросить":"Reset"}</button><span className="part-edit-hint">{locale==="ru"?"Нажми на деталь и тяни за оси управления":"Select a part and drag the handles"}</span>
    </div>
  </div>;
}
