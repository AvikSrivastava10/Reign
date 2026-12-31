import "./dom-setup";
import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IsometricStack } from "../src/registry/components/isometric-stack";

afterEach(cleanup);

function positions(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>("[data-stack-layer]"), layer => layer.style.transform);
}

test("only upper slabs translate, preserving their spacing and the lower group's positions", () => {
  const view = render(<IsometricStack />);
  const closed = positions(view.container);
  fireEvent.pointerEnter(screen.getByRole("button", { name: "Reveal Python layer" }));
  assert.deepEqual(positions(view.container), ["translateZ(320px)", "translateZ(285px)", ...closed.slice(2)]);
  fireEvent.pointerEnter(screen.getByRole("button", { name: "Reveal Docker layer" }));
  assert.deepEqual(positions(view.container), ["translateZ(320px)", "translateZ(285px)", "translateZ(250px)", "translateZ(215px)", ...closed.slice(4)]);
  fireEvent.pointerLeave(screen.getByRole("group"));
  assert.deepEqual(positions(view.container), closed);
});

test("focus, touch activation, Escape and external blur allow every layer to be revealed", async () => {
  const user = userEvent.setup();
  const view = render(<><IsometricStack /><button>Outside</button></>);
  await user.tab();
  assert.equal(screen.getByRole("button", { name: "Reveal React layer" }).getAttribute("aria-pressed"), "true");
  await user.tab();
  assert.equal(view.container.querySelector('[data-stack-layer="React"]')?.getAttribute("data-elevated"), "true");
  await user.keyboard("{Escape}");
  assert.equal(view.container.querySelectorAll('[data-elevated="true"]').length, 0);
  fireEvent.click(screen.getByRole("button", { name: "Reveal TypeScript layer" }));
  assert.equal(view.container.querySelectorAll('[data-elevated="true"]').length, 5);
  fireEvent.blur(screen.getByRole("button", { name: "Reveal JavaScript layer" }), { relatedTarget: screen.getByRole("button", { name: "Outside" }) });
  assert.equal(view.container.querySelectorAll('[data-elevated="true"]').length, 0);
});

test("custom layers retain uniform extrusion and invalid animation values produce finite transforms", () => {
  const view = render(<IsometricStack lift={NaN} duration={Infinity} items={[{ id: "one", label: "One", logo: <svg /> }, { id: "two", label: "Two", logo: <svg /> }]} />);
  const layers = view.container.querySelectorAll<HTMLElement>("[data-stack-layer]");
  assert.equal(layers.length, 2);
  for (const layer of layers) {
    const sections = layer.querySelectorAll<HTMLElement>("[data-stack-section]");
    assert.equal(sections.length, 32);
    assert.equal(sections[0].style.transform, "translateZ(-24px)");
    assert.equal(sections[31].style.transform, "translateZ(-0.75px)");
    assert.equal(layer.style.transitionDuration, "480ms");
    assert.ok(layer.className.includes("motion-reduce:!transition-none"));
  }
  fireEvent.click(screen.getByRole("button", { name: "Reveal Two layer" }));
  assert.equal(layers[0].style.transform, "translateZ(180px)");
  assert.equal(layers[1].style.transform, "translateZ(0px)");
  view.rerender(<IsometricStack items={[]} />);
  assert.equal(view.container.querySelectorAll("button").length, 0);
});
