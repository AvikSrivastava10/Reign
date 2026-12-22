import "./dom-setup";
import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ImageCardCarousel, FlowingPills, RippleImageCard, CursorImageTrail, BentoGrid, FragmentRevealCard, PixelatedImageCard } from "../src/registry/components";

afterEach(cleanup);
const images = Array.from({ length: 17 }, (_, i) => ({ id: String(i), src: `/image-${i}.jpg`, alt: `Warrior ${i}`, title: `Legend ${i}` }));

test("3D deck wraps, exposes only the active slide, and preserves app-owned selection", async () => {
  const user = userEvent.setup();
  let next = -1;
  const view = render(<ImageCardCarousel images={images} onIndexChange={i => { next = i; }} />);
  assert.equal(screen.getAllByRole("img").length, 1);
  await user.click(screen.getByRole("button", { name: "Previous image" }));
  assert.equal(next, 16);
  assert.ok(screen.getByRole("img", { name: "Warrior 16" }));
  await user.keyboard("{Home}");
  assert.equal(next, 0);
  view.rerender(<ImageCardCarousel images={images} index={2} onIndexChange={i => { next = i; }} />);
  await user.click(screen.getByRole("button", { name: "Next image" }));
  assert.equal(next, 3);
  assert.ok(screen.getByRole("img", { name: "Warrior 2" }));
  view.rerender(<ImageCardCarousel images={[]} />);
  assert.match(screen.getByRole("status").textContent!, /Add images/);
});

test("flowing pills exposes originals only, toggles real IDs, and respects disabled and controlled choices", async () => {
  const user = userEvent.setup();
  const items = [{ id: "a", label: "Samurai" }, { id: "b", label: "Ronin", disabled: true }];
  let next: string[] = [];
  const view = render(<FlowingPills items={items} onValueChange={ids => { next = ids; }} />);
  assert.equal(screen.getAllByRole("button").length, 2);
  await user.click(screen.getByRole("button", { name: /Samurai/ }));
  assert.deepEqual(next, ["a"]);
  await user.click(screen.getByRole("button", { name: /Ronin/ }));
  assert.deepEqual(next, ["a"]);
  view.rerender(<FlowingPills items={items} value={[]} onValueChange={ids => { next = ids; }} />);
  await user.click(screen.getByRole("button", { name: /Samurai/ }));
  assert.deepEqual(next, ["a"]);
  assert.equal(screen.getByRole("button", { name: /Samurai/ }).getAttribute("aria-pressed"), "false");
});

test("ripple card traverses arbitrary image lists and reduced motion switches immediately", async () => {
  const user = userEvent.setup();
  let next = -1;
  const view = render(<RippleImageCard images={images} onIndexChange={i => { next = i; }} />);
  for (let i = 1; i <= 18; i++) {
    await user.click(screen.getByRole("button"));
    assert.equal(next, i % 17);
    assert.ok(screen.getByRole("img", { name: `Warrior ${i % 17}` }));
  }
  view.rerender(<RippleImageCard images={images.slice(0, 1)} />);
  assert.equal((screen.getByRole("button") as HTMLButtonElement).disabled, true);
});

test("cursor trail has a keyboard alternative, bounded stamps and automatic expiry", async () => {
  const user = userEvent.setup();
  const view = render(<CursorImageTrail images={images} lifetime={1000} />);
  for (let i = 0; i < 15; i++) fireEvent.click(screen.getByRole("button"));
  assert.equal(screen.getByRole("status").textContent, "Warrior 14");
  await waitFor(() => assert.ok(view.container.querySelectorAll("[data-trail-stamp]").length <= 12));
  await waitFor(() => assert.equal(view.container.querySelectorAll("[data-trail-stamp]").length, 0), { timeout: 4000 });
  await user.tab();
  await user.keyboard("{Enter}");
  assert.equal(screen.getByRole("status").textContent, "Warrior 15");
});

test("bento tiles preserve content, destination links, and asymmetric spans", () => {
  const view = render(<BentoGrid items={[{ id: "a", title: "Archive", href: "#archive", span: "large", content: <button>Pin</button>, image: images[0] }, { id: "b", title: "More", span: "small" }]} />);
  assert.equal(screen.getByRole("link", { name: /Archive/ }).getAttribute("href"), "#archive");
  assert.ok(screen.getByRole("button", { name: "Pin" }));
  const cards = view.container.querySelectorAll("article");
  assert.equal(cards[0].style.gridRow, "span 2");
  assert.equal(cards[0].style.getPropertyValue("--bento-columns"), "4");
  assert.equal(cards[1].style.getPropertyValue("--bento-columns"), "2");
});

test("fragment reveal traces even with reduced motion and provides a keyboard/touch full-color toggle", async () => {
  const user = userEvent.setup();
  const view = render(<><FragmentRevealCard src={images[0].src} alt="Alpha" /><FragmentRevealCard src={images[1].src} alt="Beta" /></>);
  const surface = view.container.querySelector<HTMLElement>("figure > div")!;
  surface.getBoundingClientRect = () => ({ x: 0, y: 0, left: 0, top: 0, right: 300, bottom: 400, width: 300, height: 400, toJSON() { return {}; } });
  fireEvent(surface, new MouseEvent("pointermove", { bubbles: true, clientX: 75, clientY: 100 }));
  assert.equal(view.container.querySelectorAll("[data-color-fragment]").length, 1);
  assert.equal(view.container.querySelector("[data-color-fragment] img")!.getAttribute("src"), images[0].src);
  assert.equal((screen.getByRole("img", { name: "Alpha" }) as HTMLImageElement).style.filter, "grayscale(1)");
  await user.click(screen.getAllByRole("button", { name: "Reveal all colors" })[0]);
  assert.equal((screen.getByRole("img", { name: "Alpha" }) as HTMLImageElement).style.filter, "none");
  await user.click(screen.getByRole("button", { name: "Reset to grayscale" }));
  assert.equal((screen.getByRole("img", { name: "Alpha" }) as HTMLImageElement).style.filter, "grayscale(1)");
});

test("pixelation draws the actual source, compares the original, and handles errors/stale requests", async () => {
  const user = userEvent.setup();
  const OriginalImage = window.Image;
  const originalContext = window.HTMLCanvasElement.prototype.getContext;
  const pending: MockImage[] = [];
  const draws: unknown[][] = [];
  class MockImage {
    naturalWidth = 1200; naturalHeight = 1600; src = "";
    onload: (() => void) | null = null; onerror: (() => void) | null = null;
    constructor() { pending.push(this); }
  }
  Object.defineProperty(window, "Image", { configurable: true, value: MockImage });
  Object.defineProperty(window.HTMLCanvasElement.prototype, "getContext", { configurable: true, value: () => ({ imageSmoothingEnabled: false, drawImage: (...args: unknown[]) => draws.push(args) }) });
  try {
    let error = "";
    const view = render(<PixelatedImageCard src="/one.jpg" alt="Pixel warrior" pixelSize={16} onError={message => { error = message; }} />);
    act(() => pending[0].onload?.());
    const canvas = view.container.querySelector("canvas")!;
    assert.equal(canvas.width, 30);
    assert.equal(canvas.height, 40);
    assert.equal(draws[0][0], pending[0]);
    assert.equal(canvas.style.imageRendering, "pixelated");
    await user.click(screen.getByRole("button", { name: "Show original" }));
    const original = screen.getByRole("img", { name: "Pixel warrior" });
    assert.equal(original.tagName, "IMG");
    assert.equal(original.getAttribute("src"), "/one.jpg");
    assert.ok(original.parentElement === canvas.parentElement, "Both views must share the same image frame, including wide images");
    assert.equal(canvas.style.visibility, "hidden");
    assert.equal(screen.getAllByRole("img").length, 1);
    await user.keyboard("{Enter}");
    assert.equal(screen.getByRole("img", { name: "Pixel warrior" }).tagName, "CANVAS");
    assert.equal(canvas.style.visibility, "visible");
    assert.equal(draws.length, 1, "Comparison should reuse the existing pixel buffer");
    fireEvent.click(screen.getByRole("button", { name: "Show original" }));
    view.rerender(<PixelatedImageCard src="blob:local-upload" alt="Upload" pixelSize={32} onError={message => { error = message; }} />);
    assert.equal((screen.getByRole("button", { name: "Show original" }) as HTMLButtonElement).disabled, true);
    assert.equal(view.container.querySelector("img"), null);
    assert.equal(pending[0].onload, null);
    act(() => pending[1].onload?.());
    assert.equal(canvas.width, 15);
    assert.equal(canvas.height, 20);
    assert.equal(screen.getByRole("img", { name: "Upload" }).tagName, "CANVAS");
    view.rerender(<PixelatedImageCard src="/bad.jpg" alt="Broken" onError={message => { error = message; }} />);
    act(() => pending[2].onerror?.());
    assert.match(error, /could not be loaded/);
    assert.ok(screen.getByText(/Unable to display/));
    assert.equal((screen.getByRole("button", { name: "Show original" }) as HTMLButtonElement).disabled, true);
  } finally {
    Object.defineProperty(window, "Image", { configurable: true, value: OriginalImage });
    window.HTMLCanvasElement.prototype.getContext = originalContext;
  }
});
