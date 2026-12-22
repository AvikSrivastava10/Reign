import "./dom-setup";
import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InteractiveBook } from "../src/registry/components/interactive-book";
import { ClothImage, createClothMesh, stepCloth, drawCloth } from "../src/registry/components/cloth-image";

afterEach(cleanup);

test("book opens, turns all spreads, clamps boundaries, and returns focus to its cover", async () => {
  const user = userEvent.setup();
  const changes: number[] = [];
  const pages = Array.from({ length: 7 }, (_, i) => ({ id: String(i), title: `Chapter ${i + 1}`, content: `Story ${i + 1}` }));
  const view = render(<InteractiveBook title="Chronicles" pages={pages} onSpreadChange={i => changes.push(i)} />);
  await user.click(screen.getByRole("button", { name: "Open Chronicles" }));
  assert.equal(document.activeElement, screen.getByRole("button", { name: "Close book" }));
  assert.ok(screen.getByText("Story 1"));
  assert.equal((screen.getByRole("button", { name: "Previous pages" }) as HTMLButtonElement).disabled, true);
  for (let i = 1; i < 4; i++) await user.click(screen.getByRole("button", { name: "Next pages" }));
  assert.deepEqual(changes, [1, 2, 3]);
  assert.ok(screen.getByText("Story 7"));
  assert.ok(screen.getByText("Fin."));
  assert.equal((screen.getByRole("button", { name: "Next pages" }) as HTMLButtonElement).disabled, true);
  screen.getByRole("button", { name: "Previous pages" }).focus();
  await user.keyboard("{ArrowLeft}");
  assert.ok(screen.getByText("Story 5"));
  await user.click(screen.getByRole("button", { name: "Close book" }));
  assert.equal(document.activeElement, screen.getByRole("button", { name: "Open Chronicles" }));
  view.rerender(<InteractiveBook title="Chronicles" pages={[]} />);
  assert.match(screen.getByRole("status").textContent!, /Add pages/);
});

test("cloth folds lift neighboring vertices while top anchors stay fixed, and remains numerically stable", () => {
  const mesh = createClothMesh();
  const index = mesh.points.length - 1;
  const original = structuredClone(mesh.points);
  const grip = { index, x: 300, y: 240, z: 140 };
  for (let i = 0; i < 120; i++) stepCloth(mesh, grip);
  assert.equal(mesh.points[index].z, 140);
  assert.ok(mesh.points[index - 1].z > 20, "Adjacent image triangles must bend, not just the grabbed point");
  assert.deepEqual(mesh.points[0], original[0]);
  assert.deepEqual(mesh.points[mesh.columns], original[mesh.columns]);
  assert.ok(mesh.points.every(p => [p.x,p.y,p.z].every(Number.isFinite)));
  for (let i = 0; i < 180; i++) stepCloth(mesh, null, NaN);
  assert.ok(mesh.points.every(p => [p.x,p.y,p.z].every(Number.isFinite)));
  const free = createClothMesh(false);
  for (let i = 0; i < 100; i++) stepCloth(free, { index: 100, x: 480, y: 300, z: 100 });
  assert.ok(free.points[0].x > original[0].x + 30, "An unpinned sheet must move as fabric");
});

test("cloth renderer maps the image onto every triangle with distinct transforms", () => {
  const transforms: number[][] = [];
  let draws = 0;
  const context = { clearRect() {},save() {},restore() {},beginPath() {},moveTo() {},lineTo() {},closePath() {},clip() {},fill() {},transform(...values: number[]) { transforms.push(values); },drawImage() { draws++; } } as unknown as CanvasRenderingContext2D;
  const mesh = createClothMesh();
  for (let i = 0; i < 50; i++) stepCloth(mesh, { index: mesh.points.length - 1, x: 300, y: 200, z: 140 });
  drawCloth(context, mesh, { naturalWidth: 400, naturalHeight: 600 } as HTMLImageElement);
  assert.equal(draws, mesh.columns * mesh.rows * 2);
  assert.ok(transforms.every(t => t.every(Number.isFinite)));
  assert.ok(new Set(transforms.map(t => t.map(v => v.toFixed(2)).join(','))).size > 100);
});

test("cloth exposes load errors, keyboard grabbing, real fold actions, reset, and ignores stale loads", async () => {
  const originalImage = window.Image;
  const originalContext = window.HTMLCanvasElement.prototype.getContext;
  const loaded: { onload: (() => void) | null; onerror: (() => void) | null }[] = [];
  class MockImage { naturalWidth = 400; naturalHeight = 600; onload = null; onerror = null; src = ""; constructor() { loaded.push(this); } }
  Object.defineProperty(window, "Image", { configurable: true, value: MockImage });
  window.HTMLCanvasElement.prototype.getContext = (() => ({ clearRect() {}, save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, clip() {}, transform() {}, drawImage() {}, fill() {} })) as unknown as typeof originalContext;
  try {
    const changes: boolean[] = [];
    const view = render(<ClothImage src="/one.jpg" alt="Warrior fabric" onGrabChange={v => changes.push(v)} />);
    const stale = loaded[0].onload;
    await act(async () => { loaded[0].onload?.(); });
    const canvas = screen.getByRole("img", { name: "Warrior fabric" });
    const originalPointer = window.PointerEvent;
    class Pointer extends MouseEvent { pointerId: number; constructor(type: string, init: MouseEventInit & { pointerId?: number }) { super(type, init); this.pointerId = init.pointerId ?? 1; } }
    Object.defineProperty(window, "PointerEvent", { configurable: true, value: Pointer });
    try {
      canvas.getBoundingClientRect = () => ({ x: 0, y: 0, left: 0, top: 0, right: 720, bottom: 540, width: 720, height: 540, toJSON() {} });
      fireEvent.pointerDown(canvas, { button: 0, clientX: 360, clientY: 250, pointerId: 1 });
      assert.ok(screen.getByText("Holding fabric"));
      fireEvent.pointerMove(canvas, { clientX: 400, clientY: 200, pointerId: 1 });
      fireEvent.pointerCancel(canvas, { pointerId: 2 });
      assert.ok(screen.getByText("Holding fabric"), "Another touch must not cancel the active grip");
      fireEvent.pointerUp(canvas, { pointerId: 1 });
      assert.ok(screen.getByText("Fabric released"));
      assert.deepEqual(changes, [true, false]);
      changes.length = 0;
    } finally { Object.defineProperty(window, "PointerEvent", { configurable: true, value: originalPointer }); }
    canvas.focus(); fireEvent.keyDown(canvas, { key: "Enter" });
    fireEvent.keyDown(canvas, { key: "ArrowLeft", shiftKey: true });
    assert.ok(screen.getByText("Holding fabric"));
    fireEvent.keyDown(canvas, { key: "Escape" });
    assert.deepEqual(changes, [true, false]);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Fold left corner" }));
    assert.ok(screen.getByText("Holding fabric"));
    await user.click(screen.getByRole("button", { name: "Reset cloth" }));
    assert.ok(screen.getByText("Fabric released"));
    view.rerender(<ClothImage src="/bad.jpg" alt="Broken fabric" />);
    await act(async () => { stale?.(); loaded[loaded.length - 1].onerror?.(); });
    assert.match(screen.getAllByRole("status")[0].textContent!, /Unable to display/);
    view.unmount();
  } finally { Object.defineProperty(window, "Image", { configurable: true, value: originalImage }); window.HTMLCanvasElement.prototype.getContext = originalContext; }
});
