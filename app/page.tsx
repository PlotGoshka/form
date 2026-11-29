"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight, Bell, ChevronDown, ChevronLeft, ChevronRight, CircleHelp,
  Command, FolderOpen, Grid2X2, Heart, Layers3, Plus, Search, Settings2,
  Shirt, Sparkles, UserRound, WandSparkles, Undo2, Redo2, Ruler, Eye,
  Scissors, Palette, Camera, Globe2, MoreHorizontal, SlidersHorizontal,
  Bookmark, X, Check, LayoutGrid, Move3D, PanelRightClose
} from "lucide-react";

type Garment = "Jacket" | "T-shirt" | "Hoodie" | "Pants" | "Skirt" | "Dress";
const garments: Garment[] = ["Jacket", "T-shirt", "Hoodie", "Pants", "Skirt", "Dress"];
const swatches = ["#D9D5CC", "#1D1D1B", "#D8A29A", "#8D9B83", "#B5C5D6", "#C9B7D7", "#E4C36B", "#6C4840"];

export default function Home() {
  const [active, setActive] = useState("Studio");
  const [garment, setGarment] = useState<Garment>("Jacket");
  const [color, setColor] = useState(swatches[0]);
  const [projectName, setProjectName] = useState("Untitled piece");
  const [saved, setSaved] = useState(false);
  const [fitMode, setFitMode] = useState(false);
  const [measurements, setMeasurements] = useState({ height: "172", chest: "94", waist: "76", hips: "98", shoulder: "42", arm: "61" });
  const [history, setHistory] = useState<string[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [detail, setDetail] = useState("Shape");
  const [silhouette, setSilhouette] = useState("Relaxed");
  const [length, setLength] = useState("Regular");
  const [fabric, setFabric] = useState("Wool blend");
  const [activeTab, setActiveTab] = useState("Overview");
  const [toast, setToast] = useState("");
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2400); };
  const save = () => { setSaved(true); setHistory((h) => [...h, garment + " · " + color + " · " + silhouette]); notify("Project saved locally in this session"); };
  const updateMeasurement = (key: keyof typeof measurements, value: string) => setMeasurements((m) => ({ ...m, [key]: value }));
  const nav = [
    { title: "WORKSPACE", items: [{ name: "Studio", icon: Scissors }, { name: "My projects", icon: FolderOpen }, { name: "Collections", icon: Layers3 }, { name: "My brands", icon: Sparkles }] },
    { title: "EXPLORE", items: [{ name: "Runway", icon: Move3D }, { name: "Community", icon: Globe2 }, { name: "Campaigns", icon: Camera }] },
  ];
  return (
    <main className="form-app">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-symbol">F<span>.</span></div><div className="brand-name">FORM<span>STUDIO</span></div></div>
        <button className="workspace-switch"><div className="workspace-icon">F</div><div><b>Personal workspace</b><small>Free plan</small></div><ChevronDown size={15}/></button>
        {nav.map(group => <div className="nav-group" key={group.title}><p className="nav-label">{group.title}</p>{group.items.map(({name,icon:Icon})=><button key={name} onClick={()=>{setActive(name);setSidebarOpen(false)}} className={active===name?"nav-item active":"nav-item"}><Icon size={17}/><span>{name}</span>{name==="My projects"&&<span className="nav-count">4</span>}</button>)}</div>)}
        <div className="sidebar-bottom">
          <div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={16}/></div><strong>Unlock your creative edge</strong><p>More tools. Bigger ideas. Your own fashion universe.</p><button onClick={()=>notify("Plans are coming soon")}>Explore Pro <ArrowUpRight size={14}/></button></div>
          <button className="nav-item"><Settings2 size={17}/><span>Settings</span></button>
          <button className="profile-row"><div className="avatar">P</div><div><b>Designer</b><small>Personal account</small></div><MoreHorizontal size={17}/></button>
        </div>
      </aside>
      {sidebarOpen && <div className="mobile-shade" onClick={()=>setSidebarOpen(false)} />}
      <section className="main-area">
        <header className="topbar"><button className="mobile-menu" onClick={()=>setSidebarOpen(!sidebarOpen)}><Grid2X2 size={18}/></button><div className="crumb"><span>Workspace</span><ChevronRight size={14}/><b>{active}</b></div><div className="top-actions"><button className="search-btn"><Search size={16}/><span>Search</span><kbd>⌘ K</kbd></button><button className="icon-btn"><CircleHelp size={17}/></button><button className="icon-btn"><Bell size={17}/></button><div className="avatar small">P</div></div></header>
        {active==="Studio" ? <div className="studio-page">
          <div className="page-heading"><div><div className="eyebrow">YOUR CREATIVE SPACE</div><h1>Design without limits.</h1><p>Build the pieces you’ve always imagined.</p></div><button className="new-project" onClick={()=>{setProjectName("Untitled piece");notify("New design started")}}><Plus size={16}/> New design</button></div>
          <div className="studio-layout">
            <div className="canvas-column">
              <div className="canvas-toolbar"><div className="canvas-breadcrumb"><span>Design studio</span><span className="slash">/</span><input value={projectName} onChange={e=>setProjectName(e.target.value)} aria-label="Project name"/></div><div className="canvas-tools"><button title="Undo" onClick={()=>notify("Undo history is being built")}><Undo2 size={16}/></button><button title="Redo" onClick={()=>notify("Redo history is being built")}><Redo2 size={16}/></button><i/><button title="Preview"><Eye size={16}/></button><button title="More"><MoreHorizontal size={16}/></button></div></div>
              <div className="design-canvas">
                <div className="canvas-meta"><span className="draft-tag"><span/> DRAFT</span><span>01 / DESIGN</span></div>
                <div className="garment-stage">
                  <div className="stage-halo"/>
                  <div className="garment-art" style={{"--garment-color":color} as React.CSSProperties}>
                    {garment==="Jacket" && <svg viewBox="0 0 400 470" className="jacket-svg" role="img" aria-label="Jacket preview"><defs><linearGradient id="fabric" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={color}/><stop offset="100%" stopColor={color} stopOpacity=".78}/></linearGradient><filter id="shadow"><feGaussianBlur stdDeviation="10"/></filter></defs><ellipse cx="202" cy="440" rx="112" ry="17" fill="#a7a49f" opacity=".22" filter="url(#shadow)"/><path d="M150 66 L109 88 L61 169 L101 195 L122 151 L110 353 Q200 380 290 353 L278 151 L299 195 L339 169 L291 88 L250 66 L223 103 L177 103 Z" fill="url(#fabric)" stroke="#6e6a62" strokeOpacity=".25" strokeWidth="1.5"/><path d="M150 66 L178 104 L200 81 L223 104 L250 66 L224 41 L176 41 Z" fill={color} stroke="#6e6a62" strokeOpacity=".25"/><path d="M178 104 L200 81 L223 104 L211 119 L200 112 L189 119 Z" fill="#fff" opacity=".2"/><path d="M200 82 L200 363" stroke="#635f57" strokeOpacity=".5" strokeWidth="2"/><path d="M129 229 L178 241 L169 284 L122 270 Z M271 229 L222 241 L231 284 L278 270 Z" fill={color} stroke="#6e6a62" strokeOpacity=".4"/><path d="M143 87 L120 152 L107 180 M257 87 L280 152 L293 180" fill="none" stroke="#fff" strokeOpacity=".27" strokeWidth="2"/><path d="M102 192 L120 152 M298 192 L280 152" fill="none" stroke="#6e6a62" strokeOpacity=".32" strokeWidth="2"/><path d="M129 350 Q200 365 271 350" stroke="#6e6a62" strokeOpacity=".3" fill="none" strokeWidth="2"/><g fill="#6e6a62" opacity=".75"><circle cx="207" cy="153" r="3"/><circle cx="207" cy="181" r="3"/><circle cx="207" cy="209" r="3"/><circle cx="207" cy="237" r="3"/><circle cx="207" cy="265" r="3"/><circle cx="207" cy="293" r="3"/></g></svg>}
                    {garment==="T-shirt" && <svg viewBox="0 0 400 470" className="jacket-svg"><path d="M145 60 L95 80 L52 151 L99 183 L127 147 L115 365 Q200 382 285 365 L273 147 L301 183 L348 151 L305 80 L255 60 L230 91 Q200 117 170 91 Z" fill={color} stroke="#6e6a62" strokeOpacity=".35"/><path d="M170 91 Q200 122 230 91 Q226 130 200 133 Q174 130 170 91Z" fill="#fff" opacity=".16"/><path d="M130 147 L116 363 M270 147 L284 363" stroke="#fff" opacity=".24" strokeWidth="2"/></svg>}
                    {garment!=="Jacket"&&garment!=="T-shirt"&&<svg viewBox="0 0 400 470" className="jacket-svg"><path d="M153 64 L110 84 L66 165 L105 188 L128 149 L118 355 Q200 375 282 355 L272 149 L295 188 L334 165 L290 84 L247 64 L225 98 Q200 120 175 98 Z" fill={color} stroke="#6e6a62" strokeOpacity=".3"/><path d="M175 98 Q200 120 225 98" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="3"/><path d="M124 355 Q200 370 276 355" stroke="#6e6a62" opacity=".35" fill="none" strokeWidth="2"/></svg>}
                  </div>
                  <div className="canvas-side-label"><span>FRONT VIEW</span><span>01</span></div><div className="canvas-caption">Concept preview · {garment}</div>
                </div>
                <div className="canvas-footer"><div className="canvas-status"><span className="status-dot"/>{saved?"Saved":"Unsaved changes"}</div><span>Autosave on</span></div>
              </div>
              <div className="below-canvas"><div><span className="sub-label">START WITH A CATEGORY</span><div className="category-chips">{garments.map(g=><button key={g} className={garment===g?"category-chip selected":"category-chip"} onClick={()=>{setGarment(g);setSaved(false)}}>{g}</button>)}</div></div><button className="see-all" onClick={()=>setActive("My projects")}>My projects <ArrowUpRight size={15}/></button></div>
            </div>
            <aside className="editor-panel">
              <div className="panel-top"><div className="panel-title"><div className="panel-icon"><SlidersHorizontal size={16}/></div><b>Design controls</b></div><button className="icon-btn compact"><PanelRightClose size={16}/></button></div>
              <div className="panel-tabs"><button className={detail==="Shape"?"panel-tab active":"panel-tab"} onClick={()=>setDetail("Shape")}>Shape</button><button className={detail==="Material"?"panel-tab active":"panel-tab"} onClick={()=>setDetail("Material")}>Material</button><button className={detail==="Details"?"panel-tab active":"panel-tab"} onClick={()=>setDetail("Details")}>Details</button></div>
              {detail==="Shape"&&<div className="panel-content"><div className="control-section"><div className="control-head"><label>Silhouette</label><span>FIT</span></div><div className="choice-row">{["Slim","Regular","Relaxed","Oversized"].map(s=><button key={s} className={silhouette===s?"choice active":"choice"} onClick={()=>setSilhouette(s)}>{s}</button>)}</div></div><div className="control-section"><div className="control-head"><label>Length</label><span>HEM</span></div><div className="choice-row">{["Cropped","Regular","Long"].map(s=><button key={s} className={length===s?"choice active":"choice"} onClick={()=>setLength(s)}>{s}</button>)}</div></div><div className="control-section"><div className="control-head"><label>Color</label><span>{color.toUpperCase()}</span></div><div className="swatch-row">{swatches.map(c=><button key={c} className={color===c?"swatch selected":"swatch"} style={{background:c}} onClick={()=>setColor(c)} title={c}>{color===c&&<Check size={13} color={c==="#1D1D1B"?"white":"#30302e"}/>}</button>)}<button className="custom-swatch" onClick={()=>notify("Custom color picker coming in the next pass")}><Plus size={15}/></button></div></div><div className="control-section"><div className="control-head"><label>Garment type</label></div><div className="select-box"><Shirt size={16}/><select value={garment} onChange={e=>setGarment(e.target.value as Garment)}>{garments.map(g=><option key={g}>{g}</option>)}</select><ChevronDown size={14}/></div></div></div>}
              {detail==="Material"&&<div className="panel-content"><div className="control-section"><div className="control-head"><label>Fabric</label><span>TEXTURE</span></div><div className="material-list">{["Wool blend","Cotton twill","Denim","Leather","Silk","Technical nylon"].map(m=><button key={m} onClick={()=>setFabric(m)} className={fabric===m?"material-option chosen":"material-option"}><span className="material-dot" style={{background:m==="Leather"?"#9a6c51":m==="Denim"?"#526c8a":m==="Silk"?"#d8c9d8":m==="Technical nylon"?"#9ca5ae":m==="Cotton twill"?"#c2b59d":"#a5a193"}}/><span>{m}</span>{fabric===m&&<Check size={14}/>}</button>)}</div></div><div className="control-section"><div className="control-head"><label>Color tone</label></div><div className="swatch-row">{swatches.map(c=><button key={c} className={color===c?"swatch selected":"swatch"} style={{background:c}} onClick={()=>setColor(c)}/>)}</div></div></div>}
              {detail==="Details"&&<div className="panel-content"><div className="control-section"><div className="control-head"><label>Design elements</label><span>ADD</span></div><div className="detail-buttons">{["Pockets","Zip closure","Button set","Contrast seams","Embroidery","Print"].map((item,i)=><button key={item} onClick={()=>notify(item+" detail selected")}><span>{["▤","↕","●","⌁","✳","▧"][i]}</span>{item}<Plus size={13}/></button>)}</div></div><div className="control-section"><div className="control-head"><label>Construction</label></div><p className="panel-note">Detail controls will be expanded into editable garment parts, placements and construction settings.</p></div></div>}
              <div className="fit-card"><div className="fit-card-header"><div className="fit-symbol"><Ruler size={16}/></div><div><b>My Fit</b><small>Preview on your proportions</small></div><button className={fitMode?"fit-toggle on":"fit-toggle"} onClick={()=>setFitMode(!fitMode)}><span/></button></div>{fitMode&&<div className="measurement-mini"><p>YOUR BODY PROFILE · CM</p>{Object.entries(measurements).map(([k,v])=><label key={k}>{k}<input value={v} onChange={e=>updateMeasurement(k as keyof typeof measurements,e.target.value)} /></label>)}<button className="measure-save" onClick={()=>notify("Measurement profile saved in this session")}><Check size={13}/> Save measurements</button></div>}<button className="fit-link" onClick={()=>setFitMode(!fitMode)}>{fitMode?"Hide measurements":"Add body measurements"}<ArrowUpRight size={14}/></button></div>
              <div className="panel-bottom"><button className="save-button" onClick={save}><Bookmark size={16}/>{saved?"Saved to projects":"Save design"}</button><button className="publish-button" onClick={()=>notify("Publishing will be available after project storage is connected")}><Globe2 size={16}/> Publish</button></div>
            </aside>
          </div>
          <div className="home-bottom-row"><div className="recent-section"><div className="section-head"><div><h2>Recent projects</h2><p>Your ideas, in progress.</p></div><button onClick={()=>setActive("My projects")}>View all <ArrowUpRight size={14}/></button></div><div className="recent-grid"><button className="recent-project" onClick={()=>{setProjectName("Soft structure");setGarment("Jacket");setColor("#B5C5D6")}}><div className="recent-art blue"><div className="tiny-jacket"/></div><div className="recent-info"><b>Soft structure</b><span>Jacket · 2 days ago</span></div><MoreHorizontal size={15}/></button><button className="recent-project" onClick={()=>{setProjectName("Everyday form");setGarment("T-shirt");setColor("#D8A29A")}}><div className="recent-art pink"><div className="tiny-tee"/></div><div className="recent-info"><b>Everyday form</b><span>T-shirt · 4 days ago</span></div><MoreHorizontal size={15}/></button><button className="recent-project" onClick={()=>notify("Project preview")}><div className="recent-art sand"><div className="tiny-pants"/></div><div className="recent-info"><b>Quiet volume</b><span>Trousers · 1 week ago</span></div><MoreHorizontal size={15}/></button></div></div><div className="inspiration-section"><div className="section-head"><div><h2>Creative prompt</h2><p>A small spark for your next piece.</p></div><button onClick={()=>notify("New prompt: design with a single continuous seam")}><Sparkles size={15}/></button></div><div className="prompt-card"><div className="prompt-badge"><WandSparkles size={15}/></div><h3>Soft armor</h3><p>Explore the balance between protective structure and effortless movement. Make something that feels strong, but never rigid.</p><button onClick={()=>{setProjectName("Soft armor");setGarment("Jacket");setSilhouette("Oversized");setSaved(false)}}>Use this prompt <ArrowUpRight size={14}/></button></div></div>
        </div>:<div className="placeholder-page"><div className="eyebrow">FORM UNIVERSE</div><h1>{active}</h1><p>This space is part of the FORM platform. We’re shaping it into a connected creative experience.</p><button onClick={()=>setActive("Studio")} className="new-project"><ChevronLeft size={15}/> Back to Studio</button></div>}
      </section>
      {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
    </main>
  );
}