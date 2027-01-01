import "./dom-setup";
import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AnimatedSlider, AnimatedToast, AnimatedCarousel, AnimatedSelect, MultiSelect, AnimatedBarChart, AnimatedMetricCard, Pagination, AnimatedList } from "../src/registry/components";

afterEach(cleanup);

test("ruler exact entry snaps to steps, clamps bounds and keeps controlled values owned by the app", () => {
  const values: number[] = [];
  const view = render(<AnimatedSlider label="Gain" name="gain" min={10} max={60} step={5} defaultValue={20} onValueChange={value => values.push(value)} />);
  fireEvent.change(screen.getByRole("spinbutton", { name: "Gain exact value" }), { target: { value: "38" } });
  assert.equal((screen.getByRole("slider") as HTMLInputElement).value, "40");
  fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "200" } });
  assert.deepEqual(values, [40, 60]);
  assert.equal((screen.getByRole("slider") as HTMLInputElement).name, "gain");
  view.rerender(<AnimatedSlider label="Gain" value={25} onValueChange={value => values.push(value)} />);
  fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "55" } });
  assert.equal((screen.getByRole("slider") as HTMLInputElement).value, "25");
});

test("notification tickets pause expiry across pointer and focus interactions", async () => {
  let dismissed = 0;
  render(<AnimatedToast message="Saved" duration={120} attached action={<button>Undo save</button>} onDismiss={() => dismissed++} />);
  const ticket = screen.getByRole("status");
  fireEvent.pointerEnter(ticket.parentElement!);
  screen.getByRole("button", { name: "Undo save" }).focus();
  fireEvent.pointerLeave(ticket.parentElement!);
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 180)); });
  assert.ok(screen.getByRole("status"));
  assert.equal(dismissed, 0);
  fireEvent.blur(screen.getByRole("button", { name: "Undo save" }), { relatedTarget: document.body });
  await waitFor(() => assert.equal(dismissed, 1));
});

test("urgent tickets persist by default and Escape dismisses only once", async () => {
  let dismissed = 0;
  render(<AnimatedToast message="Upload failed" variant="error" action={<button>Retry upload</button>} onDismiss={() => dismissed++} />);
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 150)); });
  assert.ok(screen.getByRole("alert"));
  fireEvent.keyDown(screen.getByRole("button", { name: "Retry upload" }), { key: "Escape" });
  await waitFor(() => assert.equal(dismissed, 1));
});

test("folio navigation does not consume arrow keys from an embedded editor and handles invalid initial indices", async () => {
  render(<AnimatedCarousel initialIndex={NaN} slides={[<input key="editor" aria-label="Slide note" />, "Second leaf"]} />);
  assert.ok(screen.getByRole("group", { name: "Slide 1 of 2" }));
  fireEvent.keyDown(screen.getByRole("textbox", { name: "Slide note" }), { key: "ArrowRight" });
  assert.ok(screen.getByRole("group", { name: "Slide 1 of 2" }));
  fireEvent.click(screen.getByRole("button", { name: "Go to slide 2" }));
  await waitFor(() => assert.ok(screen.getByRole("group", { name: "Slide 2 of 2" })));
});

test("selection compartments retain keyboard choice, hidden form values and token removal", async () => {
  const user = userEvent.setup();
  const options = [{ value: "one", label: "One" }, { value: "two", label: "Two" }];
  const view = render(<AnimatedSelect label="Choice" name="choice" options={options} />);
  await user.click(screen.getByRole("combobox"));
  await user.keyboard("{ArrowDown}{Enter}");
  assert.equal((view.container.querySelector('input[name="choice"]') as HTMLInputElement).value, "two");
  view.rerender(<MultiSelect label="Tags" name="tags" options={options} defaultValue={["one"]} />);
  await user.click(screen.getByRole("button", { name: "Remove One" }));
  assert.equal(view.container.querySelectorAll('input[name="tags"]').length, 0);
});

test("plot and metric inspection expose supporting information through native disclosure", async () => {
  const user = userEvent.setup();
  const view = render(<AnimatedBarChart ariaLabel="Revenue" data={[{ label: "January", value: 14 }]} />);
  assert.equal(view.container.querySelector("details")?.open, false);
  await user.click(screen.getByText("Inspect source values"));
  assert.ok(screen.getByRole("table", { name: "Revenue values" }));
  assert.ok(screen.getByRole("cell", { name: "14" }));
  view.rerender(<AnimatedMetricCard title="Revenue" value={14} detail={<a href="#source">Data source</a>} />);
  assert.equal(view.container.querySelector("details")?.open, false);
  await user.click(screen.getByText("Inspect metric"));
  assert.ok(screen.getByRole("link", { name: "Data source" }));
});

test("page jump commits a bounded integer only on Enter", async () => {
  const user = userEvent.setup();
  const values: number[] = [];
  render(<Pagination totalPages={20} onPageChange={value => values.push(value)} />);
  const input = screen.getByRole("spinbutton", { name: "Jump to page" });
  fireEvent.change(input, { target: { value: "50" } });
  assert.deepEqual(values, []);
  await user.click(input);
  await user.keyboard("{Enter}");
  assert.deepEqual(values, [20]);
});

test("index-strip disclosure preserves zero-valued consumer content", () => {
  render(<AnimatedList items={[{id:"counter",label:"Counter",content:0}]} />);
  assert.equal(screen.getByText("0").textContent,"0");
});
