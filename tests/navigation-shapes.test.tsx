import "./dom-setup";
import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { CustomNavbar, customNavbarShapes } from "../src/registry/components/custom-navbar";
import { InterlockingImageChain } from "../src/registry/components/interlocking-image-chain";
afterEach(cleanup);
test("chain renders dynamic alternating cards and one over-under crossing per join", () => {
 const items=Array.from({length:6},(_,i)=>({id:String(i),image:'/photo.jpg',title:`Image ${i}`,description:'Description'}));
 const view=render(<InterlockingImageChain items={items}/>);
 assert.equal(screen.getAllByRole('article').length,6);
 assert.equal(view.container.querySelectorAll('.reign-chain-crossings g').length,5);
 const cards=screen.getAllByRole('article');assert.notEqual(cards[0].style.left,cards[1].style.left);assert.equal(cards[0].style.left,cards[2].style.left);
});
test("navbar variants have distinct SVG geometry, real navigation and controlled selection",()=>{
 assert.equal(new Set(Object.values(customNavbarShapes)).size,4);
 let next='';const items=[{id:'a',label:'Home'},{id:'b',label:'Projects',href:'#projects'},{id:'c',label:'Locked',disabled:true}];
 const view=render(<CustomNavbar items={items} activeItem="a" onNavigate={id=>{next=id;}}/>);
 fireEvent.click(screen.getByRole('link',{name:'Projects'}));assert.equal(next,'b');assert.equal(screen.getByRole('button',{name:'Home'}).getAttribute('aria-current'),'page');
 fireEvent.keyDown(screen.getByRole('button',{name:'Home'}),{key:'ArrowRight'});assert.equal(document.activeElement,screen.getByRole('link',{name:'Projects'}));
 for(const variant of ['recessed','notched','offset','bat'] as const){view.rerender(<CustomNavbar variant={variant} items={items}/>);assert.ok(view.container.querySelector(`[data-navbar-shape="${variant}"]`));}
});
