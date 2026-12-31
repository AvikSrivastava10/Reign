import "./dom-setup";
import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AnimatedButton, AnimatedTabs, AnimatedAccordion, GlowCard, SpotlightCard, TiltCard, NotchedNavbar, SemiCircularSidebar } from "../src/registry/components";

afterEach(cleanup);

test("split action exposes controlled loading and completion without duplicate activation", async () => {
  const user = userEvent.setup();
  let actions = 0;
  const view = render(<AnimatedButton onClick={() => actions++}>Publish</AnimatedButton>);
  await user.click(screen.getByRole("button", { name: "Publish" }));
  assert.equal(actions, 1);
  view.rerender(<AnimatedButton status="loading" onClick={() => actions++}>Publish</AnimatedButton>);
  const busy = screen.getByRole("button", { name: /Publish/ });
  assert.equal(busy.getAttribute("aria-busy"), "true");
  await user.click(busy);
  assert.equal(actions, 1);
  view.rerender(<AnimatedButton status="success">Publish</AnimatedButton>);
  assert.equal(screen.getByRole("status").textContent, "Complete");
  assert.equal(screen.getByRole("button", { name: /Publish/ }).hasAttribute("disabled"), false);
});

for (const [Card, name] of [[GlowCard, "Open sleeve"], [SpotlightCard, "Open corner"], [TiltCard, "Separate layers"]] as const) {
  test(`${name} reveals a separate accessible compartment and preserves the primary content`, async () => {
    const user = userEvent.setup();
    render(<Card details={<a href="#specification">Specification</a>}>Primary information</Card>);
    assert.equal(screen.queryByRole("link", { name: "Specification" }), null);
    const trigger = screen.getByRole("button", { name });
    await user.tab();
    assert.equal(document.activeElement, trigger);
    await user.keyboard("{Enter}");
    assert.equal(trigger.getAttribute("aria-expanded"), "true");
    assert.ok(screen.getByText("Primary information"));
    await user.tab();
    assert.equal(document.activeElement, screen.getByRole("link", { name: "Specification" }));
    await user.click(trigger);
    assert.equal(screen.queryByRole("link", { name: "Specification" }), null);
    assert.equal(document.activeElement, trigger);
  });
}

test("joined tabs keep one panel linked through keyboard selection and empty collections", () => {
  const items = [{ value: "a", label: "Design", content: "Design content" }, { value: "b", label: "Code", content: "Code content" }];
  const view = render(<AnimatedTabs items={items} />);
  const panelId = screen.getByRole("tabpanel").id;
  fireEvent.keyDown(screen.getByRole("tab", { name: "Design" }), { key: "ArrowRight" });
  assert.equal(screen.getByRole("tabpanel").id, panelId);
  assert.equal(screen.getByRole("tabpanel").textContent, "Code content");
  assert.equal(screen.getByRole("tabpanel").getAttribute("aria-labelledby"), screen.getByRole("tab", { name: "Code" }).id);
  view.rerender(<AnimatedTabs items={[]} />);
  assert.equal(screen.queryByRole("tabpanel"), null);
});

test("stacked sheets hide interactive content when latched and leave disabled sheets closed", () => {
  render(<AnimatedAccordion items={[{ id: "one", title: "First sheet", content: <a href="#one">Read first</a> }, { id: "two", title: "Locked sheet", content: "Hidden", disabled: true }]} />);
  assert.equal(screen.queryByRole("link"), null);
  fireEvent.click(screen.getByRole("button", { name: "First sheet" }));
  assert.ok(screen.getByRole("link", { name: "Read first" }));
  fireEvent.click(screen.getByRole("button", { name: "Locked sheet" }));
  assert.equal(screen.getByRole("button", { name: "Locked sheet" }).getAttribute("aria-expanded"), "false");
});

test("notch follows selected destination while contextual actions remain separate controls", () => {
  const items = [{ id: "one", label: "Overview" }, { id: "two", label: "Projects" }];
  const view = render(<NotchedNavbar items={items} actions={<button>New project</button>} />);
  const outline = view.container.querySelector("[data-navbar-shape]")!.getAttribute("d");
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  assert.notEqual(view.container.querySelector("[data-navbar-shape]")!.getAttribute("d"), outline);
  assert.equal(screen.getByRole("button", { name: "Projects" }).getAttribute("aria-current"), "page");
  fireEvent.click(screen.getByRole("button", { name: "New project" }));
  assert.equal(screen.getByRole("button", { name: "Projects" }).getAttribute("aria-current"), "page");
});

test("fan opens nested destinations and retains the parent selection for a selected child", () => {
  let next = "";
  render(<SemiCircularSidebar items={[{ id: "home", label: "Home" }, { id: "work", label: "Work", children: [{ id: "recent", label: "Recent work" }, { id: "archive", label: "Archive", href: "#archive" }] }]} onNavigate={id => { next = id; }} />);
  assert.equal(screen.queryByRole("navigation", { name: "Work destinations" }), null);
  fireEvent.click(screen.getByRole("button", { name: "Work" }));
  fireEvent.click(screen.getByRole("button", { name: "Recent work" }));
  assert.equal(next, "recent");
  assert.equal(screen.getByRole("button", { name: "Work" }).getAttribute("aria-current"), "page");
  assert.equal(screen.getByRole("button", { name: "Recent work" }).getAttribute("aria-current"), "page");
  assert.ok(screen.getByRole("link", { name: "Archive" }));
});
