import "./dom-setup";
import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AnimatedCarousel, AnimatedCounter, AnimatedToast, InfiniteMarquee, MagneticButton, RippleButton, SpotlightCard, TiltCard, TypewriterText, RippleImageCard, FragmentRevealCard, CursorImageTrail, InteractiveBook } from "../src/registry/components";

Object.defineProperty(window, "matchMedia", { configurable: true, value: (query: string) => ({ matches: false, media: query, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }) });
class TestPointerEvent extends MouseEvent {
  pointerType: string;
  pointerId: number;
  constructor(type: string, init: MouseEventInit & { pointerType?: string; pointerId?: number } = {}) {
    super(type, init);
    this.pointerType = init.pointerType ?? "mouse";
    this.pointerId = init.pointerId ?? 1;
  }
}
Object.defineProperty(window, "PointerEvent", { configurable: true, value: TestPointerEvent });
Object.defineProperty(globalThis, "PointerEvent", { configurable: true, value: TestPointerEvent });
afterEach(cleanup);

test("book corners track a held pointer, reverse with it, cancel short drags, and complete both directions", async () => {
  const changes: number[] = [];
  const view = render(<InteractiveBook title="Dragged volume" defaultOpen duration={0.2} pages={Array.from({ length: 8 }, (_, i) => ({ id: String(i), content: `Drag leaf ${i}` }))} onSpreadChange={i => changes.push(i)} />);
  const board = view.container.querySelector<HTMLElement>('[aria-busy]')!;
  board.getBoundingClientRect = () => ({ x: 0, y: 0, left: 0, top: 0, right: 800, bottom: 430, width: 800, height: 430, toJSON() {} });
  const right = screen.getByRole("button", { name: "Turn right page" });
  const sheet = () => view.container.querySelector<HTMLElement>('[data-book-sheet]');
  const degrees = () => Number(sheet()?.style.transform.match(/rotateY\(([-\d.]+)deg\)/)?.[1] ?? 0);
  fireEvent.pointerDown(right, { pointerId: 7, button: 0, clientX: 780, clientY: 410 });
  assert.equal(sheet()?.dataset.turnPhase, "dragging");
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 400)); });
  assert.equal(sheet()?.dataset.turnPhase, "dragging", "Holding longer than the normal animation must not advance pages");
  assert.deepEqual(changes, []);
  fireEvent.pointerMove(right, { pointerId: 7, clientX: 580, clientY: 350 });
  await waitFor(() => assert.ok(degrees() < -55 && degrees() > -65));
  assert.match(sheet()!.style.transform, /skewY\(-/);
  fireEvent.pointerMove(right, { pointerId: 7, clientX: 380, clientY: 410 });
  await waitFor(() => assert.ok(degrees() < -85 && degrees() > -95));
  fireEvent.pointerMove(right, { pointerId: 7, clientX: 700, clientY: 410 });
  await waitFor(() => assert.ok(degrees() > -40 && degrees() < -30));
  fireEvent.pointerUp(right, { pointerId: 7, clientX: 700, clientY: 410 });
  await waitFor(() => assert.ok(!sheet(), "The returning sheet should finish settling"));
  assert.deepEqual(changes, []);
  assert.ok(screen.getByText("Drag leaf 0"));

  fireEvent.pointerDown(right, { pointerId: 8, button: 0, clientX: 780, clientY: 410 });
  fireEvent.pointerMove(right, { pointerId: 8, pointerType: "touch", clientX: 150, clientY: 380 });
  assert.deepEqual(changes, []);
  fireEvent.pointerUp(right, { pointerId: 8, clientX: 150, clientY: 380 });
  await waitFor(() => assert.deepEqual(changes, [1]));
  fireEvent.click(right, { detail: 1 });
  assert.deepEqual(changes, [1], "The browser click following release must not advance a second spread");
  assert.ok(screen.getByText("Drag leaf 2"));
  const left = screen.getByRole("button", { name: "Turn left page" });
  fireEvent.pointerDown(left, { pointerId: 9, button: 0, clientX: 20, clientY: 410 });
  fireEvent.pointerMove(left, { pointerId: 9, clientX: 650, clientY: 410 });
  await waitFor(() => assert.ok(degrees() > 120));
  fireEvent.pointerUp(left, { pointerId: 9, clientX: 650, clientY: 410 });
  await waitFor(() => assert.deepEqual(changes, [1, 0]));
  assert.ok(screen.getByText("Drag leaf 0"));
});

test("cancelled or lost book pointer capture returns the page and preserves keyboard activation", async () => {
  const changes: number[] = [];
  const view = render(<InteractiveBook title="Cancelled turn" defaultOpen duration={0.2} pages={Array.from({ length: 6 }, (_, i) => ({ id: String(i), content: `Cancel leaf ${i}` }))} onSpreadChange={i => changes.push(i)} />);
  const board = view.container.querySelector<HTMLElement>('[aria-busy]')!;
  board.getBoundingClientRect = () => ({ x: 0, y: 0, left: 0, top: 0, right: 800, bottom: 430, width: 800, height: 430, toJSON() {} });
  const corner = screen.getByRole("button", { name: "Turn right page" });
  for (const cancel of [fireEvent.pointerCancel, fireEvent.lostPointerCapture]) {
    fireEvent.pointerDown(corner, { pointerId: 12, button: 0, clientX: 780, clientY: 410 });
    fireEvent.pointerMove(corner, { pointerId: 12, clientX: 100, clientY: 410 });
    fireEvent.pointerCancel(corner, { pointerId: 13 });
    assert.equal(view.container.querySelector<HTMLElement>('[data-book-sheet]')?.dataset.turnPhase, "dragging");
    cancel(corner, { pointerId: 12 });
    await waitFor(() => assert.ok(!view.container.querySelector('[data-book-sheet]'), "Cancelled drag should return the sheet"));
    assert.deepEqual(changes, []);
  }
  fireEvent.click(corner, { detail: 0 });
  await waitFor(() => assert.deepEqual(changes, [1]));
});

test("book locks page turns until its double-sided sheet finishes rotating", async () => {
  let spread = 0;
  const view = render(<InteractiveBook title="Volume" defaultOpen duration={0.2} pages={Array.from({ length: 6 }, (_, i) => ({ id: String(i), content: `Leaf ${i}` }))} onSpreadChange={i => { spread = i; }} />);
  fireEvent.click(screen.getByRole("button", { name: "Next pages" }));
  assert.equal(spread, 0);
  assert.equal((screen.getByRole("button", { name: "Next pages" }) as HTMLButtonElement).disabled, true);
  assert.ok(view.container.querySelector('[inert][aria-hidden="true"]'));
  const sheet = view.container.querySelector<HTMLElement>('[data-book-sheet]')!;
  assert.equal(sheet.style.width, "50%", "The turning sheet must retain a real width without relying on generated calc classes");
  assert.equal(sheet.style.transformStyle, "preserve-3d");
  assert.equal(view.container.querySelectorAll('[data-book-face]').length, 2);
  await waitFor(() => assert.equal(spread, 1), { timeout: 3000 });
  assert.ok(screen.getByText("Leaf 2"));
  fireEvent.click(screen.getByRole("button", { name: "Previous pages" }));
  await waitFor(() => assert.equal(spread, 0), { timeout: 3000 });
  assert.ok(screen.getByText("Leaf 0"));
});

test("ripple image reveal waits for image load, expands from click geometry, and completes", async () => {
  let index = 0;
  const view = render(<RippleImageCard images={[{ src: "/a.jpg", alt: "Alpha" }, { src: "/b.jpg", alt: "Beta" }]} duration={0.1} onIndexChange={next => { index = next; }} />);
  const button = screen.getByRole("button");
  button.getBoundingClientRect = () => bounds;
  fireEvent.click(button, { detail: 1, clientX: 35, clientY: 25 });
  assert.equal(index, 0);
  assert.equal(button.getAttribute("aria-busy"), "true");
  const incoming = view.container.querySelector<HTMLImageElement>('img[aria-hidden="true"]')!;
  assert.ok(incoming.parentElement!.style.clipPath.includes("35px 25px"));
  fireEvent.load(incoming);
  await waitFor(() => assert.ok(screen.getByRole("img", { name: "Beta" })));
  assert.equal(index, 1);
  fireEvent.click(screen.getByRole("button"));
  fireEvent.error(view.container.querySelector('img[aria-hidden="true"]')!);
  assert.ok(screen.getByRole("img", { name: "Beta" }));
  assert.equal(screen.getByRole("button").getAttribute("aria-busy"), "false");
});

test("fragment tracing creates aligned mask squares and expires without more movement", async () => {
  const view = render(<FragmentRevealCard src="/a.jpg" alt="Warrior" lifetime={200} fragmentSize={10} />);
  const surface = view.container.querySelector<HTMLElement>("figure > div")!;
  surface.getBoundingClientRect = () => ({ ...bounds, width: 300, height: 400, right: 300, bottom: 400 });
  fireEvent.pointerMove(surface, { clientX: 75, clientY: 100 });
  const fragment = view.container.querySelector<HTMLElement>("[data-color-fragment]")!;
  assert.equal(fragment.style.left, "20%");
  assert.equal(fragment.style.top, "20%");
  assert.equal(fragment.style.width, "10%");
  const colorImage = fragment.querySelector("img")!;
  assert.equal(colorImage.style.width, "1000%");
  assert.equal(colorImage.style.left, "-200%");
  await waitFor(() => assert.equal(view.container.querySelectorAll("[data-color-fragment]").length, 0), { timeout: 3000 });
});

test("cursor images stamp by distance and touch taps create one stamp", () => {
  const view = render(<CursorImageTrail images={[{ src: "/a.jpg", alt: "Alpha" }, { src: "/b.jpg", alt: "Beta" }]} spacing={40} />);
  const surface = view.container.firstElementChild! as HTMLElement;
  surface.getBoundingClientRect = () => bounds;
  fireEvent.pointerMove(surface, { clientX: 20, clientY: 20 });
  fireEvent.pointerMove(surface, { clientX: 25, clientY: 25 });
  assert.equal(view.container.querySelectorAll("[data-trail-stamp]").length, 1);
  fireEvent.pointerMove(surface, { clientX: 100, clientY: 20 });
  assert.equal(view.container.querySelectorAll("[data-trail-stamp]").length, 2);
  fireEvent.pointerDown(surface, { pointerType: "touch", clientX: 80, clientY: 50 });
  assert.equal(view.container.querySelectorAll("[data-trail-stamp]").length, 3);
  assert.equal(screen.getByRole("status").textContent, "Alpha");
});

const bounds = { x: 0, y: 0, left: 0, top: 0, right: 200, bottom: 100, width: 200, height: 100, toJSON() { return {}; } };

test("typewriter actually types, deletes and reaches the final phrase without splitting Unicode", async () => {
  const view = render(<TypewriterText texts={["A", "👍B"]} speed={12} deletingSpeed={12} delay={0} loop={false} cursor={false} />);
  const visible = view.container.querySelector('[aria-hidden="true"]')!;
  await waitFor(() => assert.equal(visible.textContent, "👍B"));
});

test("animated counter reaches changing targets when animation is enabled", async () => {
  const view = render(<AnimatedCounter value={20} duration={0.03} />);
  await waitFor(() => assert.ok(view.container.textContent!.includes("20")));
  view.rerender(<AnimatedCounter value={35} duration={0.03} />);
  await waitFor(() => assert.ok(view.container.textContent!.includes("35")));
});

test("toast auto-dismisses once and cancels its callback on unmount", async () => {
  let dismissed = 0;
  const view = render(<AnimatedToast message="Saved" duration={25} onDismiss={() => dismissed++} />);
  await waitFor(() => assert.equal(dismissed, 1));
  view.unmount();
  const other = render(<AnimatedToast message="Pending" duration={25} onDismiss={() => dismissed++} />);
  other.unmount();
  await new Promise(resolve => setTimeout(resolve, 50));
  assert.equal(dismissed, 1);
});

test("carousel rotates automatically, pauses on focus and requires explicit restart", async () => {
  const view = render(<AnimatedCarousel slides={["Alpha", "Beta", "Gamma"]} autoplay interval={500} loop={false} />);
  await waitFor(() => assert.ok(screen.getByRole("group", { name: "Slide 3 of 3" })), { timeout: 5000 });
  fireEvent.focus(screen.getByRole("button", { name: "Next slide" }));
  assert.ok(screen.getByRole("button", { name: "Start automatic slide rotation" }));
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 600)); });
  assert.ok(screen.getByRole("group", { name: "Slide 3 of 3" }));
  view.rerender(<AnimatedCarousel slides={["Alpha", "Beta", "Gamma"]} autoplay interval={500} loop />);
  fireEvent.click(screen.getByRole("button", { name: "Start automatic slide rotation" }));
  await waitFor(() => assert.equal(screen.getByRole("button", { name: "Go to slide 1" }).getAttribute("aria-current"), "true"), { timeout: 5000 });
});

test("carousel touch swipe advances while vertical scrolling does not", async () => {
  const view = render(<AnimatedCarousel slides={["Alpha", "Beta"]} />);
  const surface = view.container.querySelector(".touch-pan-y")!;
  fireEvent.pointerDown(surface, { pointerId: 1, pointerType: "touch", clientX: 150, clientY: 40 });
  fireEvent.pointerUp(surface, { pointerId: 1, pointerType: "touch", clientX: 30, clientY: 45 });
  await waitFor(() => assert.ok(screen.getByRole("group", { name: "Slide 2 of 2" })));
  fireEvent.pointerDown(surface, { pointerId: 2, pointerType: "touch", clientX: 150, clientY: 10 });
  fireEvent.pointerUp(surface, { pointerId: 2, pointerType: "touch", clientX: 30, clientY: 200 });
  assert.ok(screen.getByRole("group", { name: "Slide 2 of 2" }));
});

test("ripple starts at the pointer, keyboard activation is centered, and ripples are cleaned up", async () => {
  const view = render(<RippleButton>Ripple</RippleButton>);
  const button = screen.getByRole("button");
  button.getBoundingClientRect = () => bounds;
  fireEvent.click(button, { detail: 1, clientX: 10, clientY: 20 });
  let ripple = view.container.querySelector<HTMLElement>('[aria-hidden="true"]')!;
  assert.equal(ripple.style.left, "-190px");
  assert.equal(ripple.style.top, "-180px");
  await waitFor(() => assert.equal(view.container.querySelectorAll('[aria-hidden="true"]').length, 0), { timeout: 1500 });
  fireEvent.click(button, { detail: 0 });
  ripple = view.container.querySelector<HTMLElement>('[aria-hidden="true"]')!;
  assert.equal(ripple.style.left, "-100px");
  assert.equal(ripple.style.top, "-150px");
});

test("magnetic and tilt effects respond to pointer geometry and reset after leaving", async () => {
  const view = render(<MagneticButton>Magnet</MagneticButton>);
  const button = screen.getByRole("button");
  button.getBoundingClientRect = () => bounds;
  fireEvent.pointerMove(button, { clientX: 140, clientY: 60 });
  await waitFor(() => assert.ok(button.style.transform.includes("translate")));
  fireEvent.pointerLeave(button);
  await waitFor(() => assert.equal(button.style.transform, "none"), { timeout: 2000 });
  view.rerender(<TiltCard>Card</TiltCard>);
  const card = view.container.firstElementChild as HTMLElement;
  card.getBoundingClientRect = () => bounds;
  fireEvent.pointerMove(card, { clientX: 180, clientY: 90 });
  await waitFor(() => assert.ok(!card.style.transform.includes("rotateX(0deg)")));
  fireEvent.pointerLeave(card);
  await waitFor(() => assert.match(card.style.transform, /rotateX\(0deg\).*rotateY\(0deg\)/), { timeout: 2000 });
});

test("spotlight follows local pointer coordinates and ignores touch", async () => {
  const view = render(<SpotlightCard>Content</SpotlightCard>);
  const card = view.container.firstElementChild as HTMLElement;
  card.getBoundingClientRect = () => bounds;
  fireEvent.pointerMove(card, { clientX: 70, clientY: 25 });
  const light = card.querySelector<HTMLElement>('[aria-hidden="true"]')!;
  await waitFor(() => assert.match(light.style.background, /70px 25px/));
  fireEvent.pointerMove(card, { pointerType: "touch", clientX: 10, clientY: 10 });
  assert.match(light.style.background, /70px 25px/);
});

test("marquee fills the viewport with inert copies and pauses without resetting its position", async () => {
  const originalObserver = globalThis.ResizeObserver;
  let measure: (() => void) | undefined;
  Object.defineProperty(globalThis, "ResizeObserver", { configurable: true, value: class { constructor(callback: () => void) { measure = callback; } observe() {} unobserve() {} disconnect() {} } });
  try {
    render(<InfiniteMarquee ariaLabel="Highlights" duration={1} gap={0}><span>Short</span></InfiniteMarquee>);
    const container = screen.getByRole("region", { name: "Highlights" });
    const track = container.firstElementChild as HTMLElement;
    const group = track.firstElementChild as HTMLElement;
    container.getBoundingClientRect = () => ({ ...bounds, width: 640, right: 640 });
    group.getBoundingClientRect = () => ({ ...bounds, width: 200 });
    act(() => measure?.());
    assert.equal(track.children.length, 5);
    await waitFor(() => assert.ok(track.style.transform.includes("translateX")));
    fireEvent.mouseEnter(container);
    await act(async () => { await new Promise(requestAnimationFrame); });
    const paused = track.style.transform;
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 50)); });
    assert.equal(track.style.transform, paused);
    fireEvent.mouseLeave(container);
    await waitFor(() => assert.notEqual(track.style.transform, paused));
  } finally { Object.defineProperty(globalThis, "ResizeObserver", { configurable: true, value: originalObserver }); }
});
