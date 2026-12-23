import "./dom-setup";
import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { ComponentSidebar } from "../src/components/site/component-sidebar";
import { ComponentToc } from "../src/components/site/component-toc";
import { InteractivePlayground } from "../src/components/playground/interactive-playground";
import { registrySchema } from "../src/lib/registry-schema";
afterEach(cleanup);
test("library sidebar searches categories and links directly to each component",()=>{
 render(<ComponentSidebar items={[{id:'button',name:'Button',category:'Buttons'},{id:'card',name:'Card',category:'Cards'}]}/>);
 fireEvent.keyDown(window,{key:'k',ctrlKey:true});assert.equal(document.activeElement,screen.getByRole('searchbox'));
 assert.equal(screen.getByRole('link',{name:'Card'}).getAttribute('href'),'/components/card');
 fireEvent.change(screen.getByRole('searchbox'),{target:{value:'button'}});
 assert.ok(screen.getByRole('link',{name:'Button'}));assert.equal(screen.queryByRole('link',{name:'Card'}),null);
 fireEvent.change(screen.getByRole('searchbox'),{target:{value:'missing'}});assert.ok(screen.getByRole('status'));
});
test("page contents links target the documentation sections and track explicit selection",()=>{
 render(<ComponentToc/>);fireEvent.click(screen.getByRole('link',{name:'Props'}));
 assert.equal(screen.getByRole('link',{name:'Props'}).getAttribute('href'),'#props');assert.equal(screen.getByRole('link',{name:'Props'}).getAttribute('aria-current'),'location');
});
test("preview/code layout keeps source access, configuration, and keyboard-dismissable expansion",()=>{
 const registry=registrySchema.parse(JSON.parse(readFileSync(new URL('../registry/registry.json',import.meta.url),'utf8')));const item=registry.items.find(item=>item.id==='animated-button')!;
 const view=render(<InteractivePlayground item={item} sourceFiles={[{target:'components/ui/animated-button.tsx',code:'export function Example() { return null; }'}]}/>);
 assert.equal(screen.getAllByRole('tab').length,2);
 fireEvent.click(screen.getByRole('tab',{name:'Code'}));assert.match(view.container.querySelector('pre')!.textContent!,/export function Example/);
 fireEvent.click(screen.getByRole('tab',{name:'Preview'}));
 fireEvent.click(screen.getByRole('button',{name:'Expand preview'}));assert.ok(view.container.querySelector('.playground-expanded'));
 fireEvent.keyDown(screen.getByRole('button',{name:'Exit expanded preview'}),{key:'Escape'});assert.equal(view.container.querySelectorAll('.playground-expanded').length,0);
 assert.ok(screen.getByText('Customize preview'));assert.ok(screen.getByRole('button',{name:'Copy local install command'}));
 const customization=view.container.querySelector<HTMLDetailsElement>('.component-configuration')!;
 customization.open=true;
 const label=view.container.querySelector<HTMLInputElement>('#playground-children')!;
 fireEvent.change(label,{target:{value:'Updated button label'}});
 assert.match(view.container.querySelector('#usage pre')!.textContent!,/Updated button label/);
});
