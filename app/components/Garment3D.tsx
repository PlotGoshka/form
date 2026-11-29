"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type Props = { garment:string; color:string; silhouette?:string; length?:string; fabric?:string; details?:string[]; rotation?:number };

function makeGarment(garment:string,color:string,silhouette:string,length:string,details:string[]){
  const root=new THREE.Group();
  const mat=new THREE.MeshStandardMaterial({color,roughness:.82,metalness:.02,side:THREE.DoubleSide});
  const seamMat=new THREE.MeshStandardMaterial({color:"#6f6b64",roughness:.9});
  const darkMat=new THREE.MeshStandardMaterial({color:"#4c4944",roughness:.85});
  const scale = silhouette==="Slim"?0.86:silhouette==="Oversized"?1.16:1;
  const lengthScale=length==="Short"?0.78:length==="Long"?1.22:1;
  const shape=new THREE.Shape();
  if(garment==="Pants"){
    const leg=(x:number)=>{const s=new THREE.Shape();s.moveTo(x-.34,1.18);s.lineTo(x+.34,1.18);s.lineTo(x+.29,-1.48);s.lineTo(x-.27,-1.48);s.closePath();return s;};
    const g1=new THREE.ExtrudeGeometry(leg(-.32),{depth:.12,bevelEnabled:true,bevelThickness:.025,bevelSize:.02,bevelSegments:2});g1.translate(0,0,-.06);
    const g2=new THREE.ExtrudeGeometry(leg(.32),{depth:.12,bevelEnabled:true,bevelThickness:.025,bevelSize:.02,bevelSegments:2});g2.translate(0,0,-.06);
    root.add(new THREE.Mesh(g1,mat),new THREE.Mesh(g2,mat));
    const waist=new THREE.Mesh(new THREE.BoxGeometry(.76,.18,.16),mat);waist.position.y=1.22;root.add(waist);
  } else if(garment==="Skirt"){
    const skirt=new THREE.CylinderGeometry(.42,.78,1.65,48,1,true);skirt.scale(1,1,.58); skirt.translate(0,-.1,0); root.add(new THREE.Mesh(skirt,mat));
    const waist=new THREE.Mesh(new THREE.CylinderGeometry(.38,.4,.16,48),mat);waist.position.y=.78;root.add(waist);
  } else if(garment==="Dress"){
    const dress=new THREE.CylinderGeometry(.34,.75,2.2,48,2,true);dress.scale(1,1,.62);dress.translate(0,-.15,0);root.add(new THREE.Mesh(dress,mat));
    const bodice=new THREE.Mesh(new THREE.CylinderGeometry(.28,.35,.72,48,1,true),mat);bodice.position.y=.62;root.add(bodice);
    for(const side of [-1,1]){const arm=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,.62,16),mat);arm.position.set(side*.48,.83,0);arm.rotation.z=side*.2;root.add(arm);}
  } else {
    const bottom=garment==="Hoodie"?-.95:-1.08;
    const width=garment==="Hoodie"?.8:garment==="T-shirt"?.7:.78;
    shape.moveTo(-width*.55,1.12);shape.quadraticCurveTo(-width*.65,1.05,-width*.72,.72);shape.lineTo(-width*.92,.35);shape.lineTo(-width*.68,.2);shape.lineTo(-width*.58,.52);shape.lineTo(-width*.58,bottom);shape.quadraticCurveTo(0,bottom-.08,width*.58,bottom);shape.lineTo(width*.58,.52);shape.lineTo(width*.68,.2);shape.lineTo(width*.92,.35);shape.lineTo(width*.72,.72);shape.quadraticCurveTo(width*.65,1.05,width*.55,1.12);shape.quadraticCurveTo(.35,1.2,0,1.2);shape.quadraticCurveTo(-.35,1.2,-width*.55,1.12);shape.closePath();
    const body=new THREE.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:true,bevelThickness:.045,bevelSize:.025,bevelSegments:3,steps:1});body.translate(0,0,-.08);root.add(new THREE.Mesh(body,mat));
    const sleeveShape=(side:number)=>{const s=new THREE.Shape();s.moveTo(side*.46,.94);s.lineTo(side*.74,.85);s.lineTo(side*1.05,.18);s.lineTo(side*.84,.08);s.lineTo(side*.64,.62);s.closePath();return s;};
    for(const side of [-1,1]){const sleeve=new THREE.ExtrudeGeometry(sleeveShape(side),{depth:.14,bevelEnabled:true,bevelThickness:.035,bevelSize:.025,bevelSegments:3});sleeve.translate(0,0,-.07);root.add(new THREE.Mesh(sleeve,mat));}
    const neck=new THREE.Mesh(new THREE.TorusGeometry(garment==="Hoodie"?.23:.18,.045,10,36),darkMat);neck.position.y=1.15;neck.rotation.x=Math.PI/2;root.add(neck);
    if(garment==="Hoodie"){const hood=new THREE.Mesh(new THREE.TorusGeometry(.24,.12,12,32,Math.PI),mat);hood.position.set(0,1.18,-.06);hood.rotation.x=Math.PI/2;root.add(hood);}
    if(garment==="Jacket"){const zip=new THREE.Mesh(new THREE.BoxGeometry(.018,1.48,.025),seamMat);zip.position.set(0,.2,.095);root.add(zip);}
    if(details.includes("Pockets")){for(const side of [-1,1]){const pocket=new THREE.Mesh(new THREE.BoxGeometry(.24,.25,.035),seamMat);pocket.position.set(side*.24,-.2,.105);root.add(pocket);}}
    const hem=new THREE.Mesh(new THREE.BoxGeometry(width*.9,.035,.18),seamMat);hem.position.y=bottom;root.add(hem);
  }
  root.scale.set(scale,lengthScale,scale);
  return root;
}

export default function Garment3D({garment,color,silhouette="Relaxed",length="Regular",fabric="Wool blend",details=[],rotation=0}:Props){
  const host=useRef<HTMLDivElement>(null);
  const objectRef=useRef<THREE.Group|null>(null);
  const rendererRef=useRef<THREE.WebGLRenderer|null>(null);
  const sceneRef=useRef<THREE.Scene|null>(null);
  useEffect(()=>{
    const node=host.current;if(!node)return;
    const scene=new THREE.Scene();scene.background=new THREE.Color("#efeee9");sceneRef.current=scene;
    const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,1.05,5.8);
    const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setSize(node.clientWidth,node.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;node.appendChild(renderer.domElement);rendererRef.current=renderer;
    scene.add(new THREE.HemisphereLight(0xffffff,0x9d978b,2));
    const key=new THREE.DirectionalLight(0xffffff,3.1);key.position.set(3,5,4);key.castShadow=true;scene.add(key);
    const fill=new THREE.DirectionalLight(0xe2e8ff,1.35);fill.position.set(-4,2,-3);scene.add(fill);
    const floor=new THREE.Mesh(new THREE.CircleGeometry(2.4,64),new THREE.MeshStandardMaterial({color:"#d8d6d0",roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.65;scene.add(floor);
    const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.target.set(0,.05,0);controls.minDistance=3.2;controls.maxDistance=9;controls.maxPolarAngle=Math.PI*.82;
    const resize=()=>{const w=node.clientWidth,h=node.clientHeight;if(w&&h){camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}};
    const observer=new ResizeObserver(resize);observer.observe(node);resize();
    let raf=0;const loop=()=>{raf=requestAnimationFrame(loop);controls.update();renderer.render(scene,camera);};loop();
    return()=>{cancelAnimationFrame(raf);observer.disconnect();controls.dispose();renderer.dispose();if(renderer.domElement.parentNode===node)node.removeChild(renderer.domElement);scene.clear();};
  },[]);
  useEffect(()=>{const scene=sceneRef.current;if(!scene)return;if(objectRef.current)scene.remove(objectRef.current);const g=makeGarment(garment,color,silhouette,length,details);g.position.y=.1;g.rotation.y=rotation*Math.PI/180;objectRef.current=g;scene.add(g);},[garment,color,silhouette,length,details,rotation]);
  return <div ref={host} className="garment3d-host" aria-label="Interactive 3D garment viewer" style={{width:"100%",height:"100%",minHeight:360}}/>;
}
