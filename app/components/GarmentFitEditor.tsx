"use client";

import { useEffect, useMemo, useState } from "react";
type Props={body:Record<string,string>;garment:string;locale:"ru"|"en";onDimensionsChange?:(dimensions:Record<string,number>)=>void};
type Zone={key:string;labelRu:string;labelEn:string;bodyKey:string;ease:number;kind:"circ"|"length"|"width"};
const definitions:Record<string,Zone[]>={
  Jacket:[{key:"chest",labelRu:"Грудь",labelEn:"Chest",bodyKey:"chest",ease:12,kind:"circ"},{key:"waist",labelRu:"Талия",labelEn:"Waist",bodyKey:"waist",ease:10,kind:"circ"},{key:"hips",labelRu:"Бёдра",labelEn:"Hips",bodyKey:"hips",ease:10,kind:"circ"},{key:"shoulder",labelRu:"Плечи",labelEn:"Shoulders",bodyKey:"shoulder",ease:2,kind:"width"},{key:"arm",labelRu:"Длина рукава",labelEn:"Sleeve length",bodyKey:"arm",ease:1,kind:"length"}],
  Hoodie:[{key:"chest",labelRu:"Грудь",labelEn:"Chest",bodyKey:"chest",ease:14,kind:"circ"},{key:"waist",labelRu:"Талия",labelEn:"Waist",bodyKey:"waist",ease:12,kind:"circ"},{key:"hips",labelRu:"Бёдра",labelEn:"Hips",bodyKey:"hips",ease:12,kind:"circ"},{key:"shoulder",labelRu:"Плечи",labelEn:"Shoulders",bodyKey:"shoulder",ease:3,kind:"width"},{key:"arm",labelRu:"Длина рукава",labelEn:"Sleeve length",bodyKey:"arm",ease:1,kind:"length"}],
  "T-shirt":[{key:"chest",labelRu:"Грудь",labelEn:"Chest",bodyKey:"chest",ease:8,kind:"circ"},{key:"waist",labelRu:"Талия",labelEn:"Waist",bodyKey:"waist",ease:6,kind:"circ"},{key:"hips",labelRu:"Бёдра",labelEn:"Hips",bodyKey:"hips",ease:6,kind:"circ"},{key:"shoulder",labelRu:"Плечи",labelEn:"Shoulders",bodyKey:"shoulder",ease:1,kind:"width"},{key:"arm",labelRu:"Длина рукава",labelEn:"Sleeve length",bodyKey:"arm",ease:0,kind:"length"}],
  Pants:[{key:"waist",labelRu:"Талия",labelEn:"Waist",bodyKey:"waist",ease:3,kind:"circ"},{key:"hips",labelRu:"Бёдра",labelEn:"Hips",bodyKey:"hips",ease:6,kind:"circ"},{key:"thigh",labelRu:"Бедро",labelEn:"Thigh",bodyKey:"thigh",ease:4,kind:"circ"},{key:"knee",labelRu:"Колено",labelEn:"Knee",bodyKey:"knee",ease:4,kind:"circ"},{key:"calf",labelRu:"Икра",labelEn:"Calf",bodyKey:"calf",ease:3,kind:"circ"},{key:"inseam",labelRu:"Внутренний шов",labelEn:"Inseam",bodyKey:"inseam",ease:0,kind:"length"}],
  Skirt:[{key:"waist",labelRu:"Талия",labelEn:"Waist",bodyKey:"waist",ease:2,kind:"circ"},{key:"hips",labelRu:"Бёдра",labelEn:"Hips",bodyKey:"hips",ease:6,kind:"circ"}],
  Dress:[{key:"chest",labelRu:"Грудь",labelEn:"Chest",bodyKey:"chest",ease:8,kind:"circ"},{key:"waist",labelRu:"Талия",labelEn:"Waist",bodyKey:"waist",ease:6,kind:"circ"},{key:"hips",labelRu:"Бёдра",labelEn:"Hips",bodyKey:"hips",ease:8,kind:"circ"},{key:"shoulder",labelRu:"Плечи",labelEn:"Shoulders",bodyKey:"shoulder",ease:1,kind:"width"}]
};
export default function GarmentFitEditor({body,garment,locale,onDimensionsChange}:Props){
 const ru=locale==="ru";
 const zones=definitions[garment]||definitions.Jacket;
 const storageKey="form-garment-ease-v1-"+garment;
 const [ease,setEase]=useState<Record<string,string>>({});
 const [custom,setCustom]=useState<Record<string,string>>({});
 const [loaded,setLoaded]=useState(false);
 const [mode,setMode]=useState<"regular"|"slim"|"relaxed">("regular");
 useEffect(()=>{try{const raw=localStorage.getItem(storageKey);const parsed=raw?JSON.parse(raw):{};setEase(parsed.ease||{});setCustom(parsed.custom||{});setMode(parsed.mode||"regular");}catch{setEase({});setCustom({});setMode("regular");}setLoaded(true);},[storageKey]);
 useEffect(()=>{if(loaded)try{localStorage.setItem(storageKey,JSON.stringify({ease,custom,mode}));}catch{}},[ease,custom,mode,loaded,storageKey]);
 const modeDelta=mode==="slim"?-3:mode==="relaxed"?5:0;
 const rows=useMemo(()=>zones.map(z=>{const b=Number(body[z.bodyKey])||0;const baseEase=Math.max(z.kind==="circ"?-8:z.kind==="width"?-3:0,z.ease+modeDelta);const e=Number(ease[z.key]??String(baseEase));const target=custom[z.key]!==undefined&&custom[z.key]!==""?Number(custom[z.key]):b+e;return {...z,bodyValue:b,easeValue:e,target};}),[zones,body,ease,custom,modeDelta]);
 useEffect(()=>{if(!loaded||!onDimensionsChange)return;const dimensions:Record<string,number>={};rows.forEach(row=>{if(Number.isFinite(row.target)&&row.target>0)dimensions[row.key]=row.target;});onDimensionsChange(dimensions);},[rows,loaded,onDimensionsChange]);
 const unit="cm";
 const update=(setter:typeof setEase,key:string,val:string,allowNegative=false)=>{const pattern=allowNegative?/^-?\d{0,3}(\.\d{0,1})?$/:/^\d{0,3}(\.\d{0,1})?$/;if(val!==""&&!pattern.test(val))return;setter(old=>({...old,[key]:val}));};
 const reset=()=>{setEase({});setCustom({});setMode("regular");};
 return <section className="garment-fit-editor">
  <div className="garment-fit-heading"><div><b>{ru?"Конструкция и прибавки":"Garment dimensions & ease"}</b><small>{ru?"От мерок тела к размерам готовой вещи":"Translate body measurements into finished garment dimensions"}</small></div><button type="button" onClick={reset}>{ru?"Сбросить":"Reset"}</button></div>
  <div className="ease-mode-row"><span>{ru?"Посадка":"Fit"}</span><div>{(["slim","regular","relaxed"] as const).map(m=><button type="button" key={m} className={mode===m?"selected":""} onClick={()=>{setMode(m);setCustom({});}}>{ru?({slim:"По фигуре",regular:"Стандарт",relaxed:"Свободно"} as Record<string,string>)[m]:({slim:"Slim",regular:"Regular",relaxed:"Relaxed"} as Record<string,string>)[m]}</button>)}</div></div>
  <p className="ease-explainer">{ru?"Прибавка — разница между меркой тела и размером готового изделия. Стартовые значения ориентировочные: уточняй их под ткань, крой и желаемую посадку.":"Ease is the difference between a body measurement and the finished garment. Starting values are guides; refine them for fabric, construction and intended fit."}</p>
  <div className="garment-fit-table">
   <div className="garment-fit-table-head"><span>{ru?"Зона":"Zone"}</span><span>{ru?"Тело":"Body"}</span><span>{ru?"Прибавка":"Ease"}</span><span>{ru?"Изделие":"Garment"}</span></div>
   {rows.map(r=><div className="garment-fit-row" key={r.key}>
    <span>{ru?r.labelRu:r.labelEn}</span>
    <strong>{r.bodyValue?r.bodyValue.toFixed(1):"—"}</strong>
    <label><input aria-label={(ru?r.labelRu:r.labelEn)+" ease"} inputMode="decimal" value={ease[r.key]??String(Math.max(r.kind==="circ"?-8:r.kind==="width"?-3:0,r.ease+modeDelta))} onChange={e=>{update(setEase,r.key,e.target.value,true);setCustom(old=>({...old,[r.key]:""}));}}/><small>{unit}</small></label>
    <label><input aria-label={(ru?r.labelRu:r.labelEn)+" garment dimension"} inputMode="decimal" value={custom[r.key]??(r.bodyValue?(r.bodyValue+Number(ease[r.key]??Math.max(r.kind==="circ"?-8:r.kind==="width"?-3:0,r.ease+modeDelta))).toFixed(1):"")} onChange={e=>update(setCustom,r.key,e.target.value)}/><small>{unit}</small></label>
   </div>)}
  </div>
  <div className="ease-footnote">{ru?"Если вручную изменить размер изделия, он будет отличаться от расчёта по прибавке. Все значения — проектные ориентиры, не готовая выкройка.":"Manually editing a finished dimension overrides the calculated ease. These are design specifications, not a production-ready pattern."}</div>
 </section>;
}
