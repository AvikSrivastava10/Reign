"use client";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { fanSection, fanGeometry } from "./semi-circular-geometry";
import "./semi-circular-sidebar.css";
export interface SemiCircularSidebarItem { id: string; label: string; icon?: ReactNode; href?: string; disabled?: boolean; children?: readonly { id: string; label: string; href?: string }[] }
export interface SemiCircularSidebarProps { items: readonly SemiCircularSidebarItem[]; activeItem?: string; onNavigate?: (id:string)=>void; position?: "left"|"right"; size?: number; className?: string }
const icons=["M3 11 12 3 21 11V21H15V14H9V21H3Z","M16 16 22 22 M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10","M3 3H9V9H3Z M15 3H21V9H15Z M3 15H9V21H3Z M15 15H21V21H15Z","M2 6H9L12 9H22V21H2Z","M9 2H15L16 6 20 7 23 12 20 17 16 18 15 22H9L8 18 4 17 1 12 4 7 8 6Z M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12"];
export function SemiCircularSidebar({items,activeItem,onNavigate,position="left",size=380,className=""}:SemiCircularSidebarProps){
 const [selected,setSelected]=useState(items[0]?.id??"");const [hover,setHover]=useState<string|null>(null);const [focus,setFocus]=useState<string|null>(null);
 const refs=useRef(new Map<string,SVGGElement>());const active=activeItem??selected;const shown=hover??focus;
 const activeSection=items.find(item=>item.id===active||item.children?.some(child=>child.id===active));
 const width=Number.isFinite(size)?Math.max(160,Math.min(760,size)):380;
 function navigate(item:SemiCircularSidebarItem){if(item.disabled)return;if(activeItem===undefined)setSelected(item.id);onNavigate?.(item.id);}
 return <nav aria-label="Semicircular navigation" className={`reign-fan ${className}`} style={{width,maxWidth:"100%",marginLeft:position==='right'?'auto':undefined,"--fan-side":position} as CSSProperties}>
 <svg viewBox={`0 0 ${fanGeometry.width} ${fanGeometry.height}`} role="group" aria-label="Navigation fan" onKeyDown={event=>{
   const enabled=items.filter(i=>!i.disabled),index=enabled.findIndex(i=>refs.current.get(i.id)===event.target);if(index<0)return;
   let next=index;if(event.key==='ArrowDown'||event.key==='ArrowRight')next=(index+1)%enabled.length;else if(event.key==='ArrowUp'||event.key==='ArrowLeft')next=(index-1+enabled.length)%enabled.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=enabled.length-1;else if(event.key==='Escape'){setHover(null);setFocus(null);return;}else return;
   event.preventDefault();refs.current.get(enabled[next].id)?.focus();
 }}>
 <g transform={position==='right'?'translate(380 0) scale(-1 1)':undefined} aria-hidden="true"><path d="M8 15A360 360 0 0 1 8 735L8 457A82 82 0 0 0 8 293Z" fill="#000"/></g>
 {items.map((item,index)=>{const geometry=fanSection(index,items.length),x=position==='right'?380-geometry.center.x:geometry.center.x,y=geometry.center.y;const labelX=Math.max(12,Math.min(220,x+22));
 return <g key={item.id} ref={element=>{if(element)refs.current.set(item.id,element);else refs.current.delete(item.id);}} role={item.href&&!item.disabled?'link':'button'} tabIndex={item.disabled?-1:0} aria-label={item.label} aria-disabled={item.disabled||undefined} aria-current={activeSection?.id===item.id?'page':undefined} className="reign-fan-sector" onPointerEnter={()=>{if(!item.disabled)setHover(item.id);}} onPointerLeave={()=>setHover(null)} onFocus={()=>setFocus(item.id)} onBlur={()=>setFocus(null)} onClick={()=>{if(!item.href)navigate(item);}} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();if(item.href&&!item.disabled)event.currentTarget.querySelector('a')?.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));else navigate(item);}}}>
   {item.href&&!item.disabled?<a href={item.href} tabIndex={-1} onClick={()=>navigate(item)}><path transform={position==='right'?'translate(380 0) scale(-1 1)':undefined} d={geometry.path} className="reign-fan-hit"/><svg x={x-18} y={y-18} width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{item.icon??<path d={icons[index%icons.length]}/>}</svg></a>:<><path transform={position==='right'?'translate(380 0) scale(-1 1)':undefined} d={geometry.path} className="reign-fan-hit"/><svg x={x-18} y={y-18} width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{item.icon??<path d={icons[index%icons.length]}/>}</svg></>}
   <foreignObject x={labelX} y={y+23} width="148" height="48" className={`reign-fan-label ${shown===item.id?'reign-fan-label-visible':''}`} aria-hidden="true"><div>{item.label}</div></foreignObject>
 </g>;})}
 <g className="reign-fan-lines" transform={position==='right'?'translate(380 0) scale(-1 1)':undefined} aria-hidden="true"><path d="M8 2V748 M8 15A360 360 0 0 1 8 735 M8 293A82 82 0 0 1 8 457"/>{items.slice(1).map((item,i)=><path key={item.id} d={fanSection(i+1,items.length).divider}/>)}</g>
 </svg>
 {activeSection && <div className="reign-fan-compartment"><span className="reign-fan-compartment-label">{activeSection.label}</span>{activeSection.children?.length ? <nav aria-label={`${activeSection.label} destinations`}>{activeSection.children.map(child => child.href ? <a key={child.id} href={child.href} aria-current={active===child.id?'page':undefined} onClick={()=>{if(activeItem===undefined)setSelected(child.id);onNavigate?.(child.id);}}>{child.label}<span aria-hidden="true">↗</span></a> : <button key={child.id} type="button" aria-current={active===child.id?'page':undefined} onClick={()=>{if(activeItem===undefined)setSelected(child.id);onNavigate?.(child.id);}}>{child.label}<span aria-hidden="true">↗</span></button>)}</nav> : <span className="reign-fan-compartment-note">Selected destination</span>}</div>}
 </nav>;
}
