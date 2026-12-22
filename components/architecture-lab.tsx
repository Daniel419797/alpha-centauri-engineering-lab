"use client";
import { useState } from "react";
import { Cpu, HardDrive, MemoryStick, Network, Radio, Power } from "lucide-react";

const parts = [
 {id:"cpu",name:"Processor",label:"CPU",Icon:Cpu,detail:"Fetches, decodes and executes instructions. The control unit coordinates the data path; execution units perform arithmetic and logic."},
 {id:"memory",name:"Memory",label:"RAM",Icon:MemoryStick,detail:"Holds instructions and data currently in use. It is fast working space, but its contents are lost when power is removed."},
 {id:"storage",name:"Storage",label:"SSD",Icon:HardDrive,detail:"Retains the operating system, applications and user data across power cycles. Persistent storage trades speed for capacity and retention."},
 {id:"fabric",name:"Interconnect",label:"BUS",Icon:Network,detail:"Moves data, addresses and control signals between components. Real computers use layered interconnects rather than one literal shared wire."},
 {id:"io",name:"Input / output",label:"I/O",Icon:Radio,detail:"Connects the system to networks, displays, sensors and peripherals. Controllers, interrupts and DMA coordinate transfers."},
 {id:"power",name:"Power",label:"PWR",Icon:Power,detail:"Regulates and distributes energy to each subsystem. Thermal and power limits influence sustained performance."}
];
export function ArchitectureLab(){
 const [active,setActive]=useState("cpu"),[busy,setBusy]=useState(false),[load,setLoad]=useState(24),[memory,setMemory]=useState(48);
 const part=parts.find(p=>p.id===active)!;const Icon=part.Icon;
 function run(){setBusy(true);setLoad(93);setMemory(81);window.setTimeout(()=>{setBusy(false);setLoad(24);setMemory(48)},1800)}
 return <div className="architecture">
  <div className="architecture-map">
   <div className="map-label">COMPUTE</div><div className="map-label map-label-right">MEMORY & I/O</div>
   <svg className="wiring" viewBox="0 0 800 320" preserveAspectRatio="none" aria-hidden="true"><path d="M120 83 H400 V160 H680 M400 160 V245 H680 M400 160 V83 H680 M120 245 H400 V160"/><circle cx="400" cy="160" r="4"/></svg>
   <div className="component-grid">{parts.map((p,i)=>{const I=p.Icon;return <button key={p.id} className={active===p.id?"component active":"component"} onClick={()=>setActive(p.id)} style={{gridArea:["cpu","memory","storage","fabric","io","power"][i]}} aria-pressed={active===p.id}><I size={19} strokeWidth={1.5}/><span>{p.label}</span></button>})}</div>
  </div>
  <div className="component-detail" aria-live="polite"><div className="detail-icon"><Icon size={21} strokeWidth={1.5}/></div><div className="detail-copy"><h3>{part.name}</h3><p>{part.detail}</p></div><span className="detail-code">{part.label}</span></div>
  <div className="workload"><div className="workload-head"><h3>Workload</h3><button onClick={run} disabled={busy}>{busy?"Running…":"Run simulation ↗"}</button></div>
   <div className="meter-row"><span>CPU</span><div className="meter"><i style={{width:load+"%"}}/></div><b>{load}%</b></div>
   <div className="meter-row"><span>RAM</span><div className="meter"><i style={{width:memory+"%"}}/></div><b>{memory}%</b></div>
   <p className="simulation-note">Illustrative model, not live device telemetry.</p>
  </div>
 </div>
}