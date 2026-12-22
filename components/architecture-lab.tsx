"use client";
import { useState } from "react";

type PartId = "cpu" | "memory" | "storage" | "fabric" | "io" | "power";
type Point = { x: number; y: number };
const parts: { id: PartId; name: string; short: string; role: string; detail: string; spec: string }[] = [
 {id:"cpu",name:"Processor",short:"CPU",role:"Instruction execution",detail:"The processor fetches instructions, decodes them and executes operations. Its cores contain control logic, registers, caches and execution units.",spec:"CONTROL · CACHE · EXECUTION"},
 {id:"memory",name:"System memory",short:"RAM",role:"Active working state",detail:"RAM holds the data and instructions the processor needs quickly. The memory controller coordinates reads, writes and refresh cycles.",spec:"CHANNELS · BANKS · ROWS"},
 {id:"storage",name:"NVMe storage",short:"SSD",role:"Persistent data",detail:"The solid state drive stores the operating system, applications and files. An NVMe controller schedules requests across flash memory channels.",spec:"CONTROLLER · NAND · PCIe"},
 {id:"fabric",name:"System interconnect",short:"FABRIC",role:"Data movement",detail:"The interconnect carries transactions between compute, memory and I/O. Modern systems use several links and protocols, not one universal bus.",spec:"ADDRESS · DATA · CONTROL"},
 {id:"io",name:"I/O controller",short:"I/O",role:"External communication",detail:"I/O controllers connect the machine to displays, networks and peripherals. DMA and interrupts help move data without constant CPU intervention.",spec:"NETWORK · DISPLAY · DEVICES"},
 {id:"power",name:"Power delivery",short:"VRM",role:"Regulated energy",detail:"Voltage regulation converts incoming power into stable rails for the processor, memory and other subsystems. Power and heat shape sustained performance.",spec:"INPUT · REGULATION · RAILS"}
];
const compact:Record<PartId,Point>={cpu:{x:500,y:280},memory:{x:725,y:190},storage:{x:725,y:390},fabric:{x:500,y:465},io:{x:275,y:390},power:{x:275,y:190}};
const exploded:Record<PartId,Point>={cpu:{x:500,y:275},memory:{x:825,y:130},storage:{x:825,y:475},fabric:{x:500,y:535},io:{x:175,y:475},power:{x:175,y:130}};

function HardwareGlyph({id}:{id:PartId}) {
 if(id==="cpu") return <svg viewBox="0 0 150 120" aria-hidden="true">
  {Array.from({length:8},(_,i)=><g key={i} stroke="#b7c3ad" strokeWidth="3"><path d={"M"+(29+i*13)+" 5v13 M"+(29+i*13)+" 102v13"}/></g>)}
  {Array.from({length:6},(_,i)=><g key={i} stroke="#b7c3ad" strokeWidth="3"><path d={"M8 "+(29+i*12)+"h14 M128 "+(29+i*12)+"h14"}/></g>)}
  <rect x="22" y="18" width="106" height="84" rx="8" fill="#303b35" stroke="#bac4b7" strokeWidth="2"/><rect x="30" y="26" width="90" height="68" rx="5" fill="#aeb8aa" stroke="#59645b"/>
  <rect x="42" y="36" width="66" height="48" rx="4" fill="#28342e" stroke="#657166"/><rect x="50" y="44" width="50" height="32" rx="3" fill="#66776b" stroke="#dbe3d6"/><path d="M58 54h34m-34 8h34" stroke="#e2e9dc" strokeWidth="2"/><text x="75" y="90" fill="#344137" fontSize="6" textAnchor="middle">AC / CORE</text>
 </svg>;
 if(id==="memory") return <svg viewBox="0 0 190 100" aria-hidden="true">
  <path d="M10 25h170v55H10z" fill="#243b32" stroke="#8a9c89" strokeWidth="2"/>
  {Array.from({length:8},(_,i)=><g key={i}><rect x={18+i*20} y="32" width="14" height="37" rx="2" fill="#526b5a" stroke="#9aaa91"/><path d={"M"+(21+i*20)+" 39h8m-8 5h8m-8 5h8"} stroke="#b7c3ad"/></g>)}
  <path d="M18 80v10m12-10v10m12-10v10m12-10v10m12-10v10m12-10v10m12-10v10m12-10v10m12-10v10m12-10v10m12-10v10m12-10v10m12-10v10" stroke="#c5b878" strokeWidth="3"/><rect x="75" y="39" width="40" height="27" rx="2" fill="#17251f" stroke="#9bad91"/><text x="95" y="55" fill="#d5dfd0" fontSize="7" textAnchor="middle">DDR</text>
 </svg>;
 if(id==="storage") return <svg viewBox="0 0 180 110" aria-hidden="true">
  <rect x="10" y="20" width="160" height="70" rx="7" fill="#26352e" stroke="#a1af9c" strokeWidth="2"/><rect x="20" y="29" width="140" height="52" rx="4" fill="#394b40" stroke="#657c69"/>
  <rect x="30" y="38" width="37" height="34" rx="2" fill="#17241e" stroke="#8da08a"/><rect x="73" y="38" width="37" height="34" rx="2" fill="#17241e" stroke="#8da08a"/><rect x="116" y="38" width="34" height="34" rx="2" fill="#17241e" stroke="#8da08a"/>
  <path d="M39 47h19m-19 6h19m-19 6h19M82 47h19m-19 6h19m-19 6h19" stroke="#9eb29a"/><circle cx="142" cy="55" r="4" fill="#c4d878"/><path d="M20 90v8m10-8v8m10-8v8m10-8v8m10-8v8" stroke="#c7b978" strokeWidth="3"/>
 </svg>;
 if(id==="fabric") return <svg viewBox="0 0 150 120" aria-hidden="true">
  <path d="M20 20h110v80H20z" fill="#24372d" stroke="#91a18c" strokeWidth="2"/><path d="M32 32h86v56H32z" fill="#344d3d" stroke="#657c69"/><rect x="49" y="43" width="52" height="34" rx="4" fill="#17251e" stroke="#b3c0a7"/><path d="M57 51h36m-36 7h36m-36 7h36" stroke="#9eb58e" strokeWidth="2"/>
  {Array.from({length:7},(_,i)=><g key={i} stroke="#b7c38e" strokeWidth="2"><path d={"M"+(30+i*15)+" 8v12 M"+(30+i*15)+" 100v12"}/></g>)}<path d="M8 33h12m110 0h12M8 87h12m110 0h12" stroke="#b7c38e" strokeWidth="3"/>
 </svg>;
 if(id==="io") return <svg viewBox="0 0 160 120" aria-hidden="true">
  <rect x="18" y="18" width="124" height="84" rx="7" fill="#26382f" stroke="#9aaa94" strokeWidth="2"/><rect x="30" y="30" width="100" height="60" rx="4" fill="#3d5545" stroke="#6e866d"/>
  <rect x="42" y="42" width="30" height="17" rx="2" fill="#17251e" stroke="#aab99e"/><rect x="82" y="42" width="36" height="17" rx="2" fill="#17251e" stroke="#aab99e"/><path d="M46 50h22m20 0h26M45 70h70" stroke="#b3c3aa" strokeWidth="2"/>
  <circle cx="49" cy="78" r="3" fill="#c7d77d"/><circle cx="62" cy="78" r="3" fill="#8aa8a0"/><path d="M18 45H5m137 0h13M18 75H5m137 0h13" stroke="#aab99e" strokeWidth="4"/>
 </svg>;
 return <svg viewBox="0 0 160 120" aria-hidden="true">
  <path d="M20 28 80 8l60 20v64l-60 20-60-20z" fill="#34483b" stroke="#a3b19b" strokeWidth="2"/><path d="m20 28 60 21 60-21M80 49v63" fill="none" stroke="#9cac91" strokeWidth="2"/>
  <rect x="49" y="38" width="62" height="30" rx="4" fill="#18261e" stroke="#b4c29e"/><path d="M60 53h40m-20-8v16" stroke="#c4d67c" strokeWidth="2"/><path d="M37 80h18m50 0h18" stroke="#c5b878" strokeWidth="3"/>
 </svg>;
}

function TraceSet({points}:{points:Record<PartId,Point>}) {
 return <g>
  {(["memory","storage","io","power"] as PartId[]).map((id,i)=>{const a=points.cpu,b=points[id],mid=(a.x+b.x)/2,d="M "+a.x+" "+a.y+" C "+mid+" "+a.y+", "+mid+" "+b.y+", "+b.x+" "+b.y;return <g key={id}><path d={d} className="trace-base"/><path d={d} className="trace-flow" style={{animationDelay:(i*.23)+"s"}}/><path d={d} className="trace-packet"/><circle r="4" fill="#c4e978"><animateMotion dur="1.7s" repeatCount="indefinite" begin={(i*.23)+"s"}><mpath href={"#route-"+id+"-"+points.cpu.y}/></animateMotion></circle><path id={"route-"+id+"-"+points.cpu.y} d={d} fill="none" stroke="none"/></g>})}
  <path className="board-spine" d={"M "+points.fabric.x+" "+points.fabric.y+" L "+points.cpu.x+" "+points.cpu.y}/>
 </g>;
}

export function ArchitectureLab(){
 const [active,setActive]=useState<PartId>("cpu"),[view,setView]=useState<"compact"|"exploded">("compact"),[running,setRunning]=useState(false),[load,setLoad]=useState(24),[memory,setMemory]=useState(48);
 const positions=view==="compact"?compact:exploded,selected=parts.find(p=>p.id===active)!;
 function run(){if(running)return;setRunning(true);setLoad(92);setMemory(84);window.setTimeout(()=>{setRunning(false);setLoad(24);setMemory(48)},2400)}
 return <div className="architecture-lab">
  <div className="machine-toolbar"><div className="view-switch" role="group" aria-label="Hardware layout">
   <button className={view==="compact"?"view-choice selected":"view-choice"} onClick={()=>setView("compact")} aria-pressed={view==="compact"}>Compact</button>
   <button className={view==="exploded"?"view-choice selected":"view-choice"} onClick={()=>setView("exploded")} aria-pressed={view==="exploded"}>Exploded</button>
  </div><span className="machine-state"><i/> {view==="compact"?"ASSEMBLED SYSTEM":"COMPONENT VIEW"}</span></div>
  <div className={"machine-stage "+view+(running?" processing":"")}>
   <div className="stage-grid" aria-hidden="true"/>
   <svg className="machine-traces" viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true">
    <g className={view==="compact"?"trace-layout trace-visible":"trace-layout"}><TraceSet points={compact}/></g>
    <g className={view==="exploded"?"trace-layout trace-visible":"trace-layout"}><TraceSet points={exploded}/></g>
   </svg>
   {parts.map((part,index)=>{const point=positions[part.id];return <button key={part.id} className={"hardware-node node-"+part.id+(active===part.id?" is-active":"")} style={{"--node-x":(point.x/10)+"%","--node-y":(point.y/6.2)+"%","--node-delay":(index*45)+"ms"} as React.CSSProperties} onClick={()=>setActive(part.id)} aria-pressed={active===part.id}>
    <span className="hardware-body"><HardwareGlyph id={part.id}/><span className="node-light"/></span><span className="node-name">{part.short}</span><span className="node-role">{part.role}</span>
   </button>})}
   <div className="stage-coordinates"><span>AC / ARCHITECTURE 01</span><span>INTERCONNECT MAP</span></div><div className="signal-readout"><i className={running?"pulse-fast":""}/><span>{running?"TRANSACTION IN FLIGHT":"SIGNAL PATH READY"}</span></div>
  </div>
  <div className="machine-inspector"><div className="inspector-index"><span>SELECTED COMPONENT</span><b>{String(parts.findIndex(p=>p.id===active)+1).padStart(2,"0")}</b></div><div className="inspector-main"><div><h3>{selected.name}</h3><p>{selected.detail}</p></div><span className="inspector-spec">{selected.spec}</span></div></div>
  <div className="workload-panel"><div className="workload-title"><div><span className="micro-label">LIVE MODEL</span><h3>Workload path</h3></div><button className="run-button" onClick={run} disabled={running}><span className="run-icon">{running?"Ⅱ":"▶"}</span>{running?"Processing":"Run workload"}<span className="button-arrow">↗</span></button></div>
   <div className="workload-meters"><div className="meter-unit"><div><span>CPU LOAD</span><b>{load}%</b></div><div className="meter-track"><i style={{width:load+"%"}}/></div></div><div className="meter-unit"><div><span>MEMORY USE</span><b>{memory}%</b></div><div className="meter-track"><i style={{width:memory+"%"}}/></div></div></div>
   <p className="simulation-note">Illustrative system model. No physical hardware is being measured.</p>
  </div>
 </div>;
}
