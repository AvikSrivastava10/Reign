import "./dom-setup";
import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { RecessedNavbar } from "../src/registry/components/recessed-navbar";
import { NotchedNavbar } from "../src/registry/components/notched-navbar";
import { OffsetNavbar } from "../src/registry/components/offset-navbar";
import { BatBar } from "../src/registry/components/bat-bar";
import { InterlockingImageChain } from "../src/registry/components/interlocking-image-chain";
import { SemiCircularSidebar } from "../src/registry/components/semi-circular-sidebar";
import { fanSection } from "../src/registry/components/semi-circular-geometry";
afterEach(cleanup);
test("fan sections use concentric arcs, reveal only the hovered/focused label and support both sides",()=>{
 const items=['Home','Search','Explore','Projects','Settings'].map(label=>({id:label,label}));let next='';
 const view=render(<SemiCircularSidebar items={items} activeItem="Home" onNavigate={id=>{next=id;}}/>);
 assert.equal(view.container.querySelectorAll('.reign-fan-label-visible').length,0);
 const search=screen.getByRole('button',{name:'Search'});
 fireEvent.pointerEnter(search);assert.equal(view.container.querySelector('.reign-fan-label-visible')?.textContent,'Search');
 fireEvent.pointerLeave(search);assert.equal(view.container.querySelectorAll('.reign-fan-label-visible').length,0);
 fireEvent.focus(search);assert.equal(view.container.querySelector('.reign-fan-label-visible')?.textContent,'Search');
 fireEvent.keyDown(search,{key:'Enter'});assert.equal(next,'Search');assert.equal(screen.getByRole('button',{name:'Home'}).getAttribute('aria-current'),'page');
 fireEvent.keyDown(search,{key:'ArrowDown'});assert.equal(document.activeElement,screen.getByRole('button',{name:'Explore'}));
 fireEvent.keyDown(screen.getByRole('button',{name:'Explore'}),{key:'Escape'});assert.equal(view.container.querySelectorAll('.reign-fan-label-visible').length,0);
 view.rerender(<SemiCircularSidebar items={items} position="right"/>);assert.ok(view.container.querySelector('[transform="translate(380 0) scale(-1 1)"]'));
 for(let i=0;i<5;i++){const part=fanSection(i,5);assert.ok(part.path.includes('A360 360'));assert.ok(part.path.includes('A82 82'));assert.ok(Number.isFinite(part.center.x));}
});
test("chain renders alternating full-image tiles with each frame beneath the next tile", () => {
 const items=Array.from({length:6},(_,i)=>({id:String(i),image:'/photo.jpg',title:`Image ${i}`,description:'Description'}));
 const view=render(<InterlockingImageChain items={items}/>);
 assert.equal(screen.getAllByRole('article').length,6);
 assert.equal(view.container.querySelectorAll('.reign-chain-crossings').length,0);
 for (const card of screen.getAllByRole('article')) {
  assert.equal(card.children[0].tagName.toLowerCase(),'image');
  assert.equal(card.children[1].tagName.toLowerCase(),'rect');
 }
 const images=screen.getAllByRole('img');
 assert.equal(images.length,6);
 assert.notEqual(images[0].getAttribute('x'),images[1].getAttribute('x'));
 assert.equal(images[0].getAttribute('x'),images[2].getAttribute('x'));
 assert.equal(screen.queryByText('Description'),null);
 assert.equal(screen.queryByRole('heading'),null);
 assert.equal(images[0].getAttribute('aria-label'),'Image 0');
 assert.equal(images[0].getAttribute('preserveAspectRatio'),'xMidYMid slice');
});
test("RecessedNavbar is independently usable with controlled navigation",()=>{
 let next='';const items=[{id:'a',label:'Home'},{id:'b',label:'Projects',href:'#projects'},{id:'c',label:'Locked',disabled:true}];
 const view=render(<RecessedNavbar items={items} activeItem="a" onNavigate={id=>{next=id;}}/>);
 fireEvent.click(screen.getByRole('link',{name:'Projects'}));assert.equal(next,'b');assert.equal(screen.getByRole('button',{name:'Home'}).getAttribute('aria-current'),'page');
 fireEvent.keyDown(screen.getByRole('button',{name:'Home'}),{key:'ArrowRight'});assert.equal(document.activeElement,screen.getByRole('link',{name:'Projects'}));
 assert.ok(view.container.querySelector('[data-navbar-shape="recessed"]'));
});
test("NotchedNavbar is independently usable with controlled navigation",()=>{
 let next='';const items=[{id:'a',label:'Home'},{id:'b',label:'Projects',href:'#projects'},{id:'c',label:'Locked',disabled:true}];
 const view=render(<NotchedNavbar items={items} activeItem="a" onNavigate={id=>{next=id;}}/>);
 fireEvent.click(screen.getByRole('link',{name:'Projects'}));assert.equal(next,'b');assert.equal(screen.getByRole('button',{name:'Home'}).getAttribute('aria-current'),'page');
 fireEvent.keyDown(screen.getByRole('button',{name:'Home'}),{key:'ArrowRight'});assert.equal(document.activeElement,screen.getByRole('link',{name:'Projects'}));
 assert.ok(view.container.querySelector('[data-navbar-shape="notched"]'));
});
test("OffsetNavbar is independently usable with controlled navigation",()=>{
 let next='';const items=[{id:'a',label:'Home'},{id:'b',label:'Projects',href:'#projects'},{id:'c',label:'Locked',disabled:true}];
 const view=render(<OffsetNavbar items={items} activeItem="a" onNavigate={id=>{next=id;}}/>);
 fireEvent.click(screen.getByRole('link',{name:'Projects'}));assert.equal(next,'b');assert.equal(screen.getByRole('button',{name:'Home'}).getAttribute('aria-current'),'page');
 fireEvent.keyDown(screen.getByRole('button',{name:'Home'}),{key:'ArrowRight'});assert.equal(document.activeElement,screen.getByRole('link',{name:'Projects'}));
 assert.ok(view.container.querySelector('[data-navbar-shape="offset"]'));
});
test("BatBar is independently usable with controlled navigation",()=>{
 let next='';const items=[{id:'a',label:'Home'},{id:'b',label:'Projects',href:'#projects'},{id:'c',label:'Locked',disabled:true}];
 const view=render(<BatBar items={items} activeItem="a" onNavigate={id=>{next=id;}}/>);
 fireEvent.click(screen.getByRole('link',{name:'Projects'}));assert.equal(next,'b');assert.equal(screen.getByRole('button',{name:'Home'}).getAttribute('aria-current'),'page');
 fireEvent.keyDown(screen.getByRole('button',{name:'Home'}),{key:'ArrowRight'});assert.equal(document.activeElement,screen.getByRole('link',{name:'Projects'}));
 assert.ok(view.container.querySelector('[data-navbar-shape="bat"]'));
});
