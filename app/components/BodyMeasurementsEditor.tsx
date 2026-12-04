"use client";

import { useEffect, useMemo, useState } from "react";

export type BodyMeasurements = Record<string,string>;
type Profile = {id:string;name:string;measurements:BodyMeasurements};
type Props = {value:BodyMeasurements;onChange:(value:BodyMeasurements)=>void;locale:"en"|"ru"};

const fields=[
 {group:"Upper body",ru:"Верх тела",items:[["neck","Neck circumference","Обхват шеи"],["shoulder","Shoulder width","Ширина плеч"],["chest","Chest / bust","Обхват груди"],["underbust","Underbust","Под грудью"],["backWidth","Back width","Ширина спины"],["backLength","Back length","Длина спины"],["arm","Sleeve / arm length","Длина руки"],["upperArm","Upper arm","Обхват плеча"],["elbow","Elbow circumference","Обхват локтя"],["wrist","Wrist circumference","Обхват запястья"]]},
 {group:"Torso",ru:"Корпус",items:[["height","Full height","Рост"],["frontLength","Front waist length","Длина переда до талии"],["waist","Waist circumference","Обхват талии"],["highHip","High hip","Обхват верхних бёдер"],["hips","Hip circumference","Обхват бёдер"]]},
 {group:"Lower body",ru:"Нижняя часть тела",items:[["inseam","Inside leg length","Длина ноги по внутреннему шву"],["outseam","Outside leg length","Длина ноги по внешнему шву"],["thigh","Thigh circumference","Обхват бедра"],["knee","Knee circumference","Обхват колена"],["calf","Calf circumference","Обхват икры"],["ankle","Ankle circumference","Обхват щиколотки"],["rise","Body rise","Высота сидения"]]}
] as const;
const initial:BodyMeasurements={height:"172",neck:"36",shoulder:"42",chest:"94",underbust:"82",backWidth:"38",backLength:"42",arm:"61",upperArm:"29",elbow:"25",wrist:"16",frontLength:"44",waist:"76",highHip:"88",hips:"98",inseam:"79",outseam:"103",thigh:"56",knee:"38",calf:"36",ankle:"22",rise:"27"};

export default function BodyMeasurementsEditor({value,onChange,locale}:Props){
 const [unit,setUnit]=useState<"cm"|"in">("cm");
 const [profiles,setProfiles]=useState<Profile[]>([]);
 const [activeId,setActiveId]=useState("default");
 const [profileName,setProfileName]=useState("My measurements");
 const [selected,setSelected]=useState("chest");
 const [side,setSide]=useState<"front"|"back">("front");
 const [ready,setReady]=useState(false);
 const ru=locale==="ru";
 useEffect(()=>{try{const raw=localStorage.getItem("form-body-profiles-v1");if(raw){const parsed=JSON.parse(raw) as Profile[];if(Array.isArray(parsed)&&parsed.length){setProfiles(parsed);setActiveId(parsed[0].id);setProfileName(parsed[0].name);onChange({...initial,...parsed[0].measurements});}else setProfiles([{id:"default",name:"My measurements",measurements:initial}]);}else setProfiles([{id:"default",name:"My measurements",measurements:initial}]);}catch{setProfiles([{id:"default",name:"My measurements",measurements:initial}]);}setReady(true);},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem("form-body-profiles-v1",JSON.stringify(profiles));}catch{}},[profiles,ready]);
 const labels=useMemo(()=>Object.fromEntries(fields.flatMap(g=>g.items.map(([key,en,ruLabel])=>[key,ru?ruLabel:en]))),[ru]);
 const update=(key:string,display:string)=>{const cm=unit==="cm"?display:String(Number(display)*2.54);const next={...value,[key]:cm};onChange(next);setProfiles(old=>old.map(p=>p.id===activeId?{...p,name:profileName,measurements:next}:p));};
 const choose=(id:string)=>{const p=profiles.find(x=>x.id===id);if(!p)return;setActiveId(id);setProfileName(p.name);onChange({...initial,...p.measurements});};
 const addProfile=()=>{const p={id:"p-"+Date.now(),name:ru?"Новый профиль":"New profile",measurements:{...value}};setProfiles(old=>[...old,p]);setActiveId(p.id);setProfileName(p.name);};
 const removeProfile=()=>{if(profiles.length<2)return;const next=profiles.filter(p=>p.id!==activeId);setProfiles(next);setActiveId(next[0].id);setProfileName(next[0].name);onChange({...initial,...next[0].measurements});};
 const display=(v:string)=>{const n=Number(v);return v===""?"":unit==="cm"?v:Number.isFinite(n)?(n/2.54).toFixed(1):"";};
 return <div className="body-measure-editor">
  <div className="body-profile-row"><select value={activeId} onChange={e=>choose(e.target.value)} aria-label={ru?"Профиль тела":"Body profile"}>{profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><button type="button" onClick={addProfile} title={ru?"Добавить профиль":"Add profile"}>+</button><button type="button" onClick={removeProfile} disabled={profiles.length<2} title={ru?"Удалить профиль":"Delete profile"}>−</button></div>
  <input className="body-profile-name" value={profileName} onChange={e=>{setProfileName(e.target.value);setProfiles(old=>old.map(p=>p.id===activeId?{...p,name:e.target.value}:p));}} aria-label={ru?"Имя профиля":"Profile name"}/>
  <div className="body-measure-top"><span>{ru?"СХЕМА ИЗМЕРЕНИЙ":"MEASUREMENT MAP"}</span><div className="unit-toggle"><button className={unit==="cm"?"on":""} onClick={()=>setUnit("cm")}>CM</button><button className={unit==="in"?"on":""} onClick={()=>setUnit("in")}>IN</button></div></div>
  <div className="body-map-tabs"><button className={side==="front"?"active":""} onClick={()=>setSide("front")}>{ru?"Спереди":"Front"}</button><button className={side==="back"?"active":""} onClick={()=>setSide("back")}>{ru?"Сзади":"Back"}</button></div>
  <div className="body-map">
   <svg viewBox="0 0 220 310" role="img" aria-label={ru?"Схема точек измерения тела":"Body measurement reference diagram"}>
    <g fill="#d8d4cb" stroke="#8d887e" strokeWidth="1.3" strokeLinejoin="round">
     <circle cx="110" cy="27" r="17"/><path d="M96 48 Q82 49 73 60 L56 91 L67 99 L82 77 L78 133 Q110 146 142 133 L138 77 L153 99 L164 91 L147 60 Q138 49 124 48 L121 43 L99 43 Z"/><path d="M82 130 Q110 142 138 130 L134 186 L119 188 L116 153 L104 153 L101 188 L86 186 Z"/><path d="M86 185 L104 185 L99 284 L84 284 Z M116 185 L134 185 L136 284 L121 284 Z"/>
    </g>
    {side==="back"&&<path d="M88 61 Q110 70 132 61 M88 83 L132 83 M110 70 L110 135" stroke="#a49b8c" strokeWidth="2" fill="none" strokeDasharray="3 3"/>}
    <g fill="#9b7955" stroke="#fff" strokeWidth="1.5">{(side==="front"?[[110,88],[110,119],[110,145],[110,183],[91,66],[129,66],[88,225],[132,225]]:[[110,88],[110,119],[110,145],[110,183],[87,68],[133,68],[88,225],[132,225]]).map(([x,y],i)=><circle key={i} cx={x} cy={y} r={selected==="chest"&&i===0?6:4}/>)}</g>
   </svg>
   <div className="body-map-note">{ru?"Схема ориентировочная. Измеряйте сантиметровой лентой по телу.":"Reference only. Measure around the body with a soft tape."}</div>
  </div>
  {fields.map(group=><section className="body-measure-group" key={group.group}><h4>{ru?group.ru:group.group}</h4><div className="body-measure-grid">{group.items.map(([key,en,ruLabel])=><label key={key} className={selected===key?"measure-selected":""} onClick={()=>setSelected(key)}><span>{ru?ruLabel:en}</span><div><input inputMode="decimal" value={display(value[key]??initial[key]??"")} onChange={e=>update(key,e.target.value)} placeholder="—"/><small>{unit}</small></div></label>)}</div></section>)}
  <p className="body-measure-foot">{ru?"Все профили сохраняются на этом устройстве. Значения хранятся в сантиметрах.":"Profiles are saved on this device. Values are stored in centimetres."}</p>
 </div>;
}
