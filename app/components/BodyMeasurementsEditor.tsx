"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type BodyMeasurements = Record<string, string>;
type Profile = { id: string; name: string; measurements: BodyMeasurements; customLabels: string[] };
type Props = { value: BodyMeasurements; onChange: (value: BodyMeasurements) => void; locale: "en" | "ru" };

const initial: BodyMeasurements = {
  height:"172", neck:"36", shoulder:"42", chest:"94", underbust:"82", backWidth:"38",
  backLength:"42", arm:"61", upperArm:"29", elbow:"25", wrist:"16", frontLength:"44",
  waist:"76", highHip:"88", hips:"98", inseam:"79", outseam:"103", thigh:"56",
  knee:"38", calf:"36", ankle:"22", rise:"27"
};

const groups = [
  { id:"upper", en:"Upper body", ru:"Верх тела", items:[
    ["neck","Neck circumference","Обхват шеи","circ"],["shoulder","Shoulder width","Ширина плеч","width"],
    ["chest","Chest / bust","Обхват груди","circ"],["underbust","Underbust","Под грудью","circ"],
    ["backWidth","Back width","Ширина спины","width"],["backLength","Back waist length","Длина спины до талии","length"],
    ["arm","Sleeve length","Длина руки до запястья","length"],["upperArm","Upper arm circumference","Обхват плеча","circ"],
    ["elbow","Elbow circumference","Обхват локтя","circ"],["wrist","Wrist circumference","Обхват запястья","circ"]
  ]},
  { id:"torso", en:"Torso", ru:"Корпус", items:[
    ["height","Full height","Рост","height"],["frontLength","Front waist length","Длина переда до талии","length"],
    ["waist","Waist circumference","Обхват талии","circ"],["highHip","High hip circumference","Обхват верхних бёдер","circ"],
    ["hips","Full hip circumference","Обхват бёдер","circ"]
  ]},
  { id:"lower", en:"Lower body", ru:"Нижняя часть тела", items:[
    ["inseam","Inside leg length","Длина ноги по внутреннему шву","length"],["outseam","Outside leg length","Длина ноги по внешнему шву","length"],
    ["thigh","Thigh circumference","Обхват бедра","circ"],["knee","Knee circumference","Обхват колена","circ"],
    ["calf","Calf circumference","Обхват икры","circ"],["ankle","Ankle circumference","Обхват щиколотки","circ"],
    ["rise","Body rise","Высота сидения","length"]
  ]}
] as const;

const help: Record<string,[string,string]> = {
  neck:["Measure around the base of the neck, keeping the tape comfortable.","Измеряйте у основания шеи, не затягивая ленту."],
  shoulder:["Measure straight across the back between shoulder points.","Измеряйте по спине от одной плечевой точки до другой."],
  chest:["Tape around the fullest part of the chest, level and relaxed.","Лента проходит по наиболее выступающим точкам груди параллельно полу."],
  underbust:["Measure directly below the chest.","Измеряйте непосредственно под грудью."],
  backWidth:["Measure across the back between the arm folds.","Измеряйте ширину спины между задними складками подмышек."],
  backLength:["From the prominent neck bone down to the natural waist.","От выступающего шейного позвонка до естественной линии талии."],
  arm:["From shoulder point to wrist with the arm slightly bent.","От плечевой точки до запястья, слегка согнув руку."],
  upperArm:["Around the fullest part of the upper arm.","По самой широкой части плеча."],
  elbow:["Around the elbow with the arm slightly bent.","Вокруг локтя при слегка согнутой руке."],
  wrist:["Around the wrist bone.","Вокруг запястья по косточке."],
  height:["Stand straight, barefoot, against a wall.","Без обуви, стоя прямо у стены."],
  frontLength:["From the shoulder-neck point over the chest to the waist.","От плечевой точки через грудь до талии."],
  waist:["Around the natural waist; do not pull the tape tight.","По естественной линии талии, не втягивая живот."],
  highHip:["Around the body above the fullest hip line.","По верхней части бёдер, выше наиболее широкой точки."],
  hips:["Around the fullest part of the seat and hips.","По наиболее выступающим точкам ягодиц и бёдер."],
  inseam:["From the crotch to the floor or desired hem point.","От паха до пола или желаемой длины низа."],
  outseam:["From the natural waist down the side to the hem point.","От талии по боку до желаемой длины."],
  thigh:["Around the fullest upper thigh.","По самой широкой части бедра."],
  knee:["Around the knee, standing naturally.","Вокруг колена в естественном положении."],
  calf:["Around the fullest part of the calf.","По самой широкой части икры."],
  ankle:["Around the narrowest point above the ankle bone.","Вокруг узкой части над косточкой."],
  rise:["Measure from front waist, through the crotch, to back waist.","От передней линии талии через пах до задней линии талии."]
};

const profileDefaults = (): Profile => ({ id:"default", name:"My measurements", measurements:{...initial}, customLabels:[] });

export default function BodyMeasurementsEditor({ value, onChange, locale }: Props) {
  const ru = locale === "ru";
  const [unit,setUnit] = useState<"cm"|"in">("cm");
  const [profiles,setProfiles] = useState<Profile[]>([profileDefaults()]);
  const [activeId,setActiveId] = useState("default");
  const [profileName,setProfileName] = useState("My measurements");
  const [customLabels,setCustomLabels] = useState<string[]>([]);
  const [newLabel,setNewLabel] = useState("");
  const [selected,setSelected] = useState("chest");
  const [side,setSide] = useState<"front"|"back">("front");
  const [showGuide,setShowGuide] = useState(true);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    try {
      const raw = localStorage.getItem("form-body-profiles-v2");
      const parsed = raw ? JSON.parse(raw) as Profile[] : [];
      const safe = Array.isArray(parsed) && parsed.length
        ? parsed.map(p=>({id:String(p.id),name:String(p.name||"Profile"),measurements:{...initial,...p.measurements},customLabels:Array.isArray(p.customLabels)?p.customLabels:[]}))
        : [profileDefaults()];
      setProfiles(safe);
      setActiveId(safe[0].id);
      setProfileName(safe[0].name);
      setCustomLabels(safe[0].customLabels);
      onChangeRef.current({...initial,...safe[0].measurements});
    } catch { setProfiles([profileDefaults()]); }
  }, []);

  useEffect(() => {
    try { localStorage.setItem("form-body-profiles-v2",JSON.stringify(profiles)); } catch {}
  },[profiles]);

  const selectedLabel = useMemo(() => {
    for (const group of groups) {
      const item = group.items.find(x=>x[0]===selected);
      if (item) return ru ? item[2] : item[1];
    }
    return customLabels.find(x=>("custom_"+x.toLowerCase().replace(/[^a-z0-9а-я]+/gi,"_"))===selected) || (ru?"Своя мерка":"Custom measurement");
  },[selected,customLabels,ru]);

  const display = (raw:string) => {
    if (raw === "") return "";
    const n=Number(raw);
    return Number.isFinite(n) ? (unit==="cm" ? raw : (n/2.54).toFixed(1)) : "";
  };

  const update = (key:string, shown:string, kind="circ") => {
    const normalized=shown.replace(",",".");
    if (normalized!=="" && !/^\d{0,3}(\.\d{0,2})?$/.test(normalized)) return;
    const cm = normalized==="" ? "" : String(Number((unit==="cm"?Number(normalized):Number(normalized)*2.54).toFixed(1)));
    const n=Number(cm);
    const max=kind==="height"?250:kind==="length"?220:kind==="width"?100:kind==="circ"?250:300;
    if (cm!=="" && (n<1 || n>max)) return;
    const next={...value,[key]:cm};
    onChange(next);
    setProfiles(old=>old.map(p=>p.id===activeId?{...p,name:profileName,measurements:next,customLabels}:p));
  };

  const choose = (id:string) => {
    const p=profiles.find(x=>x.id===id); if(!p)return;
    setActiveId(id);setProfileName(p.name);setCustomLabels(p.customLabels||[]);
    onChange({...initial,...p.measurements});
  };
  const addProfile = () => {
    const p:Profile={id:"profile-"+Date.now(),name:ru?"Новый профиль":"New profile",measurements:{...value},customLabels:[]};
    setProfiles(old=>[...old,p]);setActiveId(p.id);setProfileName(p.name);setCustomLabels([]);
  };
  const removeProfile = () => {
    if(profiles.length<2)return;
    const next=profiles.filter(p=>p.id!==activeId);setProfiles(next);
    const p=next[0];setActiveId(p.id);setProfileName(p.name);setCustomLabels(p.customLabels||[]);onChange({...initial,...p.measurements});
  };
  const addCustom = () => {
    const label=newLabel.trim();if(!label)return;
    const key="custom_"+label.toLowerCase().replace(/[^a-z0-9а-я]+/gi,"_");
    if(customLabels.includes(label))return;
    setCustomLabels(old=>[...old,label]);setNewLabel("");
    const next={...value,[key]:""};
    onChange(next);setProfiles(old=>old.map(p=>p.id===activeId?{...p,customLabels:[...customLabels,label],measurements:next}:p));
    setSelected(key);
  };

  return <div className="body-measure-editor">
    <div className="body-profile-row">
      <select value={activeId} onChange={e=>choose(e.target.value)} aria-label={ru?"Профиль тела":"Body profile"}>
        {profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <button type="button" onClick={addProfile} title={ru?"Добавить профиль":"Add profile"}>+</button>
      <button type="button" onClick={removeProfile} disabled={profiles.length<2} title={ru?"Удалить профиль":"Delete profile"}>−</button>
    </div>
    <input className="body-profile-name" value={profileName} onChange={e=>{setProfileName(e.target.value);setProfiles(old=>old.map(p=>p.id===activeId?{...p,name:e.target.value}:p));}} aria-label={ru?"Имя профиля":"Profile name"}/>
    <div className="body-measure-top">
      <span>{ru?"ТОЧНЫЕ МЕРКИ ТЕЛА":"BODY MEASUREMENTS"}</span>
      <div className="unit-toggle"><button type="button" className={unit==="cm"?"on":""} onClick={()=>setUnit("cm")}>CM</button><button type="button" className={unit==="in"?"on":""} onClick={()=>setUnit("in")}>IN</button></div>
    </div>
    <div className="body-measure-intro">{ru?"Измеряй мягкой сантиметровой лентой поверх тонкой одежды. Лента должна прилегать, но не сдавливать тело.":"Use a soft tape over light clothing. Keep it level and snug, never compressing the body."}</div>
    <div className="body-map-tabs">
      <button type="button" className={side==="front"?"active":""} onClick={()=>setSide("front")}>{ru?"Спереди":"Front"}</button>
      <button type="button" className={side==="back"?"active":""} onClick={()=>setSide("back")}>{ru?"Сзади":"Back"}</button>
      <button type="button" className="guide-toggle" onClick={()=>setShowGuide(v=>!v)}>{showGuide?(ru?"Скрыть схему":"Hide guide"):(ru?"Показать схему":"Show guide")}</button>
    </div>
    {showGuide && <div className="body-map">
      <svg viewBox="0 0 220 310" role="img" aria-label={ru?"Схема ориентиров тела":"Body measurement reference"}>
        <g fill="#d8d4cb" stroke="#8d887e" strokeWidth="1.3" strokeLinejoin="round">
          <circle cx="110" cy="27" r="17"/>
          <path d="M96 48 Q82 49 73 60 L56 91 L67 99 L82 77 L78 133 Q110 146 142 133 L138 77 L153 99 L164 91 L147 60 Q138 49 124 48 L121 43 L99 43 Z"/>
          <path d="M82 130 Q110 142 138 130 L134 186 L119 188 L116 153 L104 153 L101 188 L86 186 Z"/>
          <path d="M86 185 L104 185 L99 284 L84 284 Z M116 185 L134 185 L136 284 L121 284 Z"/>
        </g>
        {side==="back" && <path d="M88 61 Q110 70 132 61 M88 83 L132 83 M110 70 L110 135" stroke="#a49b8c" strokeWidth="2" fill="none" strokeDasharray="3 3"/>}
        <g fill="#9b7955" stroke="#fff" strokeWidth="1.5">
          {[[110,88],[110,119],[110,145],[110,183],[91,66],[129,66],[88,225],[132,225]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={selected==="chest"&&i===0?6:4}/>)}
        </g>
      </svg>
      <div className="body-map-note">{ru?"Схема показывает ориентиры, а не заменяет измерение лентой.":"Illustration is a reference only; use a tape for actual measurements."}</div>
    </div>}
    {groups.map(group=><section className="body-measure-group" key={group.id}>
      <h4>{ru?group.ru:group.en}</h4>
      <div className="body-measure-grid">
        {group.items.map(([key,en,label,kind])=><label key={key} className={selected===key?"measure-selected":""} onClick={()=>setSelected(key)}>
          <span>{ru?label:en}</span>
          <div><input inputMode="decimal" value={display(value[key]??initial[key]??"")} onChange={e=>update(key,e.target.value,kind)} placeholder="—" aria-label={ru?label:en}/><small>{unit}</small></div>
          {selected===key && <em>{ru?help[key]?.[1]:help[key]?.[0]}</em>}
        </label>)}
      </div>
    </section>)}
    {customLabels.length>0 && <section className="body-measure-group"><h4>{ru?"СВОИ МЕРКИ":"CUSTOM MEASUREMENTS"}</h4><div className="body-measure-grid">
      {customLabels.map(label=>{const key="custom_"+label.toLowerCase().replace(/[^a-z0-9а-я]+/gi,"_");return <label key={label} className={selected===key?"measure-selected":""} onClick={()=>setSelected(key)}><span>{label}</span><div><input inputMode="decimal" value={display(value[key]??"")} onChange={e=>update(key,e.target.value)}/><small>{unit}</small></div></label>;})}
    </div></section>}
    <div className="body-custom-add"><input value={newLabel} onChange={e=>setNewLabel(e.target.value)} placeholder={ru?"Название своей мерки":"Name a custom measurement"}/><button type="button" onClick={addCustom} disabled={!newLabel.trim()}>{ru?"Добавить мерку":"Add measurement"}</button></div>
    <p className="body-measure-foot">{ru?"Значения хранятся в сантиметрах. Профили сохраняются на этом устройстве. Для точной посадки измеряй тело повторно и не полагайся на мерки по фотографии.":"Values are stored in centimetres. Profiles stay on this device. Re-measure the body for accuracy; do not infer measurements from a photo."}</p>
  </div>;
}
