import "./dom-setup";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test, { afterEach } from "node:test";
import { useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as C from "../src/registry/components";
import { ComponentPreview } from "../src/components/previews/component-preview";
import { registrySchema } from "../src/lib/registry-schema";

afterEach(cleanup);
const registry = registrySchema.parse(JSON.parse(readFileSync(new URL("../registry/registry.json", import.meta.url), "utf8")));

for (const item of registry.items) {
  test(`${item.id}: documented preview mounts and updates without React errors`, () => {
    const errors: unknown[][] = [];
    const previous = console.error;
    console.error = (...args) => errors.push(args);
    try {
      const view = render(<ComponentPreview item={item} />);
      assert.ok(view.container.firstElementChild, "Component must render actual content");
      view.rerender(<ComponentPreview item={item} background="light" />);
      assert.equal(view.container.innerHTML.includes("NaN"), false, "Default markup must contain valid numeric values");
      view.unmount();
      assert.deepEqual(errors, []);
    } finally { console.error = previous; }
  });
}

for (const name of ["AnimatedButton", "MagneticButton", "RippleButton", "ShimmerButton"] as const) {
  test(`${name}: native click, keyboard activation and disabled behavior`, async () => {
    const user = userEvent.setup();
    let clicks = 0;
    const Button = C[name];
    const view = render(<Button onClick={() => clicks++}>Action</Button>);
    await user.click(screen.getByRole("button", { name: "Action" }));
    await user.keyboard("{Enter}");
    assert.equal(clicks, 2);
    view.rerender(<Button type="submit">Action</Button>);
    assert.equal((screen.getByRole("button", { name: "Action" }) as HTMLButtonElement).type, "submit");
    view.rerender(<Button disabled onClick={() => clicks++}>Action</Button>);
    await user.click(screen.getByRole("button", { name: "Action" }));
    assert.equal(clicks, 2);
  });
}

test("tabs: arrow keys wrap, Home/End select and controlled values remain owned by the app", async () => {
  const user = userEvent.setup();
  const items = [{ value: "a", label: "Alpha", content: "First panel" }, { value: "b", label: "Beta", content: "Second panel" }];
  const changes: string[] = [];
  const view = render(<C.AnimatedTabs items={items} onValueChange={v => changes.push(v)} />);
  screen.getByRole("tab", { name: "Alpha" }).focus();
  await user.keyboard("{ArrowLeft}");
  assert.equal(screen.getByRole("tab", { name: "Beta" }).getAttribute("aria-selected"), "true");
  assert.equal(document.activeElement, screen.getByRole("tab", { name: "Beta" }));
  await user.keyboard("{Home}");
  assert.equal(screen.getByRole("tab", { name: "Alpha" }).getAttribute("aria-selected"), "true");
  view.rerender(<C.AnimatedTabs items={items} value="a" onValueChange={v => changes.push(v)} />);
  await user.click(screen.getByRole("tab", { name: "Beta" }));
  assert.equal(changes.at(-1), "b");
  assert.equal(screen.getByRole("tab", { name: "Alpha" }).getAttribute("aria-selected"), "true");
});

test("accordion: single/multiple toggling and controlled callbacks", async () => {
  const user = userEvent.setup();
  const items = [{ id: "a", title: "Alpha", content: "A" }, { id: "b", title: "Beta", content: "B" }, { id: "c", title: "Blocked", content: "C", disabled: true }];
  let next: readonly string[] = [];
  const view = render(<C.AnimatedAccordion items={items} onOpenChange={v => { next = v; }} />);
  await user.click(screen.getByRole("button", { name: "Alpha" }));
  await user.click(screen.getByRole("button", { name: "Beta" }));
  assert.deepEqual(next, ["b"]);
  assert.equal(screen.getByRole("button", { name: "Alpha" }).getAttribute("aria-expanded"), "false");
  view.rerender(<C.AnimatedAccordion items={items} mode="multiple" openItems={["a"]} onOpenChange={v => { next = v; }} />);
  await user.click(screen.getByRole("button", { name: "Beta" }));
  assert.deepEqual(next, ["a", "b"]);
  assert.equal(screen.getByRole("button", { name: "Beta" }).getAttribute("aria-expanded"), "false");
  await user.click(screen.getByRole("button", { name: "Blocked" }));
  assert.deepEqual(next, ["a", "b"]);
});

for (const name of ["AnimatedCheckbox", "AnimatedSwitch"] as const) {
  test(`${name}: native form values, controlled state and disabled changes`, async () => {
    const user = userEvent.setup();
    let checked = false;
    const Field = C[name];
    const view = render(<form><Field label="Enabled" name="enabled" onCheckedChange={v => { checked = v; }} /></form>);
    const input = view.container.querySelector("input")!;
    await user.click(input);
    assert.equal(checked, true);
    assert.equal(input.checked, true);
    view.rerender(<Field label="Enabled" checked={false} onCheckedChange={v => { checked = v; }} />);
    await user.click(view.container.querySelector("input")!);
    assert.equal(checked, true);
    assert.equal(view.container.querySelector("input")!.checked, false);
    view.rerender(<Field label="Enabled" disabled onCheckedChange={() => { throw new Error("Disabled change"); }} />);
    await user.click(view.container.querySelector("input")!);
  });
}

test("slider: propagates application values and native form attributes", () => {
  let next = 0;
  render(<C.AnimatedSlider label="Volume" min={10} max={60} step={5} name="volume" defaultValue={20} onValueChange={v => { next = v; }} />);
  const slider = screen.getByRole("slider") as HTMLInputElement;
  fireEvent.change(slider, { target: { value: "35" } });
  assert.equal(next, 35);
  assert.equal(slider.name, "volume");
  assert.equal(slider.step, "5");
});

test("input: floating labels, helper/error relationships, native props and application edits", async () => {
  const user = userEvent.setup();
  render(<C.AnimatedInput label="Email" labelMode="floating" name="email" required helperText="Private" error="Invalid address" />);
  const input = screen.getByRole("textbox", { name: "Email" }) as HTMLInputElement;
  assert.equal(input.required, true);
  assert.equal(input.name, "email");
  assert.equal(input.getAttribute("aria-invalid"), "true");
  for (const id of input.getAttribute("aria-describedby")!.split(" ")) assert.ok(document.getElementById(id));
  await user.type(input, "name@example.test");
  assert.equal(input.value, "name@example.test");
});

test("inline edit: focuses, cancels, saves, trims and respects app-controlled value", async () => {
  const user = userEvent.setup();
  const changes: string[] = [];
  const view = render(<C.InlineEdit defaultValue="Original" onValueChange={v => changes.push(v)} />);
  await user.click(screen.getByRole("button", { name: /Original/ }));
  assert.equal(document.activeElement, screen.getByRole("textbox"));
  await user.clear(screen.getByRole("textbox"));
  await user.type(screen.getByRole("textbox"), "Discard{Escape}");
  assert.equal(changes.length, 0);
  await user.click(screen.getByRole("button", { name: /Original/ }));
  await user.clear(screen.getByRole("textbox"));
  await user.type(screen.getByRole("textbox"), " Saved {Enter}");
  assert.deepEqual(changes, ["Saved"]);
  view.rerender(<C.InlineEdit value="Controlled" onValueChange={v => changes.push(v)} />);
  await user.click(screen.getByRole("button", { name: /Controlled/ }));
  await user.clear(screen.getByRole("textbox"));
  await user.type(screen.getByRole("textbox"), "Request{Enter}");
  assert.equal(changes.at(-1), "Request");
  assert.ok(screen.getByRole("button", { name: /Controlled/ }));
});

test("tag editor: adds unique trimmed tags, removes tags and ignores IME Enter", async () => {
  const user = userEvent.setup();
  let tags: string[] = [];
  render(<C.TagEditor defaultValue={[]} onValueChange={v => { tags = v; }} />);
  const field = screen.getByRole("textbox");
  await user.type(field, " Design {Enter}Design{Enter}");
  assert.deepEqual(tags, ["Design"]);
  fireEvent.change(field, { target: { value: "Composition" } });
  fireEvent.keyDown(field, { key: "Enter", isComposing: true });
  assert.equal(screen.getAllByRole("listitem").length, 1);
  await user.click(screen.getByRole("button", { name: "Remove Design" }));
  assert.deepEqual(tags, []);
});

test("JSON editor: rejects invalid input and formats valid JSON through the callback", async () => {
  const user = userEvent.setup();
  let result = "";
  render(<C.JsonEditor defaultValue="invalid" onValueChange={v => { result = v; }} />);
  const field = screen.getByRole("textbox");
  assert.equal(field.getAttribute("aria-invalid"), "true");
  assert.equal((screen.getByRole("button", { name: "Format JSON" }) as HTMLButtonElement).disabled, true);
  fireEvent.change(field, { target: { value: '{"a":1}' } });
  await user.click(screen.getByRole("button", { name: "Format JSON" }));
  assert.equal(result, '{\n  "a": 1\n}');
  assert.equal(field.getAttribute("aria-invalid"), "false");
});

test("auto-grow textarea: grows on typing and controlled updates, caps height and forwards native props", () => {
  let height = 80;
  let result = "";
  const view = render(<C.AutoGrowTextarea title="Notes" name="notes" onValueChange={v => { result = v; }} />);
  const field = screen.getByRole("textbox", { name: "Notes" }) as HTMLTextAreaElement;
  Object.defineProperty(field, "scrollHeight", { configurable: true, get: () => height });
  fireEvent.change(field, { target: { value: "hello" } });
  assert.equal(field.style.height, "80px");
  assert.equal(result, "hello");
  height = 1000;
  view.rerender(<C.AutoGrowTextarea title="Notes" name="notes" value="External value" disabled />);
  assert.equal(field.style.height, "320px");
  assert.equal(field.value, "External value");
  assert.equal(field.disabled, true);
  assert.equal(field.name, "notes");
});

test("gradient builder and palette: emit valid CSS and copy the chosen application color", async () => {
  const user = userEvent.setup();
  let gradient = "";
  const view = render(<C.GradientBuilder onValueChange={v => { gradient = v; }} />);
  fireEvent.change(screen.getByLabelText("Start color"), { target: { value: "#123456" } });
  fireEvent.change(screen.getByRole("slider"), { target: { value: "180" } });
  assert.equal(gradient, "linear-gradient(180deg, #123456, #a78bfa)");
  let copied = "";
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text: string) => { copied = text; } } });
  view.rerender(<C.ColorPalette colors={[{ name: "Brand", value: "#123456" }]} />);
  await user.click(screen.getByRole("button", { name: "Copy Brand #123456" }));
  assert.equal(copied, "#123456");
  assert.match(screen.getByRole("status").textContent!, /Copied/);
});

test("data table: sorting, filtering, pagination and stable selection identify original rows", async () => {
  const user = userEvent.setup();
  let selection: string[] = [];
  const rows = [{ name: "Zulu" }, { name: "Alpha" }, { name: "Beta" }];
  render(<C.DataTable rows={rows} columns={[{ key: "name", header: "Name" }]} selectable pageSize={2} onSelectionChange={v => { selection = v; }} />);
  await user.click(screen.getByRole("button", { name: "Name" }));
  await user.click(screen.getAllByRole("checkbox")[1]);
  assert.deepEqual(selection, ["1"], "Alpha must keep its original row index after sorting");
  await user.type(screen.getByRole("searchbox"), "Zulu");
  await user.click(screen.getAllByRole("checkbox")[1]);
  assert.deepEqual(selection, ["1", "0"], "Filtering must not transfer selection to another record");
});

test("tree: child arrow/selection events run once and focus does not bubble to ancestors", async () => {
  const user = userEvent.setup();
  const selections: string[][] = [];
  render(<C.TreeView items={[{ id: "root", label: "Root", children: [{ id: "one", label: "One" }, { id: "two", label: "Two" }] }, { id: "end", label: "End" }]} defaultExpandedIds={["root"]} onSelectionChange={v => selections.push(v)} />);
  const items = screen.getAllByRole("treeitem");
  items[1].focus();
  await user.keyboard("{ArrowDown}");
  assert.equal(document.activeElement, items[2]);
  assert.equal(items[2].tabIndex, 0);
  await user.keyboard("{Enter}");
  assert.deepEqual(selections, [["two"]]);
  await user.keyboard("{ArrowLeft}");
  assert.equal(document.activeElement, items[0]);
});

test("virtualized table: windowed rows change with scroll and search restores the first window", () => {
  render(<C.VirtualizedDataTable columns={[{ key: "name", header: "Name" }]} rows={Array.from({ length: 1000 }, (_, i) => ({ id: String(i), name: `Record ${i}` }))} pageSize={1000} height={240} rowHeight={40} overscan={1} />);
  assert.ok(screen.getAllByRole("row").length < 20);
  const scroller = screen.getByLabelText("Virtualized data table rows");
  fireEvent.scroll(scroller, { target: { scrollTop: 4000 } });
  assert.ok(screen.getByText("Record 100"));
  assert.equal(screen.queryByText("Record 0"), null);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Record 999" } });
  assert.ok(screen.getByText("Record 999"));
});

test("resizable panels and columns: keyboard resize clamps and collapse restores hidden content", async () => {
  const user = userEvent.setup();
  const view = render(<C.ResizablePanels first={<button>First</button>} second="Second" collapsible />);
  const separator = screen.getByRole("separator");
  separator.focus();
  await user.keyboard("{End}");
  assert.equal(separator.getAttribute("aria-valuenow"), "85");
  await user.keyboard("{Home}");
  assert.equal(separator.getAttribute("aria-valuenow"), "0");
  assert.equal(view.container.querySelector("[inert]")?.getAttribute("aria-hidden"), "true");
  await user.keyboard("{End}");
  assert.equal(view.container.querySelector("[inert]"), null);
  let widths: number[] = [];
  view.rerender(<C.ColumnResizing rows={[{ name: "A" }]} columns={[{ key: "name", header: "Name", minWidth: 100, maxWidth: 200 }]} onColumnWidthsChange={v => { widths = v; }} />);
  screen.getByRole("separator").focus();
  await user.keyboard("{Home}{ArrowRight}");
  assert.deepEqual(widths, [108]);
  await user.keyboard("{End}{ArrowRight}");
  assert.deepEqual(widths, [200]);
});

test("drag list: keyboard and touch-friendly buttons emit reordered data without mutating input", async () => {
  const user = userEvent.setup();
  const initial = [{ id: "a", label: "Alpha" }, { id: "b", label: "Beta" }];
  let changed = initial;
  function List() { const [items, setItems] = useState(initial); return <C.DragAndDropList items={items} onItemsChange={v => { changed = v; setItems(v); }} />; }
  render(<List />);
  await user.click(screen.getByRole("button", { name: "Move Alpha down" }));
  assert.deepEqual(changed.map(v => v.id), ["b", "a"]);
  screen.getByRole("button", { name: "Drag or move Alpha" }).focus();
  await user.keyboard("{Alt>}{ArrowUp}{/Alt}");
  assert.deepEqual(changed.map(v => v.id), ["a", "b"]);
  assert.deepEqual(initial.map(v => v.id), ["a", "b"]);
});

test("stepper: forward validation, back navigation and completion callback", async () => {
  const user = userEvent.setup();
  let allowed = false;
  let completed = 0;
  const steps = [{ id: "a", title: "First" }, { id: "b", title: "Second" }];
  const props = { steps, canProceed: () => allowed, onComplete: () => completed++ };
  const view = render(<C.AnimatedStepper {...props} />);
  assert.equal((screen.getByRole("button", { name: "Continue" }) as HTMLButtonElement).disabled, true);
  allowed = true;
  view.rerender(<C.AnimatedStepper {...props} />);
  await user.click(screen.getByRole("button", { name: "Continue" }));
  await user.click(screen.getByRole("button", { name: "Finish" }));
  assert.equal(completed, 1);
  await user.click(screen.getByRole("button", { name: "Back" }));
  assert.ok(screen.getByRole("button", { name: "Continue" }));
});

test("toast: urgent semantics and one-shot dismissal callback", async () => {
  const user = userEvent.setup();
  let dismissed = 0;
  render(<C.AnimatedToast message="Failed" variant="error" duration={0} onDismiss={() => dismissed++} />);
  assert.equal(screen.getByRole("alert").getAttribute("aria-live"), "assertive");
  await user.click(screen.getByRole("button", { name: "Dismiss notification" }));
  await waitFor(() => assert.equal(screen.queryByRole("alert"), null));
  assert.equal(dismissed, 1);
});

test("modal: opening, Escape dismissal, focus restoration and body unlock", async () => {
  const user = userEvent.setup();
  render(<C.AnimatedModal title="Confirm" triggerLabel="Open modal"><button>Inside</button></C.AnimatedModal>);
  await user.click(screen.getByRole("button", { name: "Open modal" }));
  const dialog = screen.getByRole("dialog");
  await waitFor(() => assert.ok(dialog.contains(document.activeElement)));
  await user.keyboard("{Escape}");
  await waitFor(() => assert.equal(screen.queryByRole("dialog"), null));
  assert.equal(document.activeElement, screen.getByRole("button", { name: "Open modal" }));
  assert.notEqual(document.body.style.overflow, "hidden");
});

const choices = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta", disabled: true }, { value: "c", label: "Gamma" }];

test("disabled custom selects are excluded from native form submission", () => {
  const view = render(<form>
    <C.AnimatedSelect label="Select" options={choices} defaultValue="a" name="single" disabled />
    <C.Combobox label="Combo" options={choices} defaultValue="Alpha" name="combo" disabled />
    <C.MultiSelect label="Multi" options={choices} defaultValue={["a"]} name="multi" disabled />
  </form>);
  const data = new window.FormData(view.container.querySelector("form")!);
  assert.deepEqual([...data.entries()], []);
});

test("select search does not commit an option while composing text", async () => {
  const user = userEvent.setup();
  let changes = 0;
  render(<C.AnimatedSelect label="Team" options={choices} searchable onValueChange={() => changes++} />);
  await user.click(screen.getByRole("button", { name: "Team" }));
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter", isComposing: true });
  assert.equal(changes, 0);
  assert.ok(screen.getByRole("listbox"));
});

test("select: keyboard skips disabled options, searches and submits the actual option value", async () => {
  const user = userEvent.setup();
  let selected = "";
  const view = render(<C.AnimatedSelect label="Team" options={choices} searchable name="team" onValueChange={v => { selected = v; }} />);
  await user.click(screen.getByRole("button", { name: "Team" }));
  const search = screen.getByRole("combobox");
  await user.type(search, "Gamma");
  await user.keyboard("{ArrowDown}{Enter}");
  assert.equal(selected, "c");
  assert.equal(view.container.querySelector<HTMLInputElement>('input[type="hidden"]')!.value, "c");
});

test("combobox: filters, skips disabled results and exposes both label and selected record", async () => {
  const user = userEvent.setup();
  let selected = "";
  let text = "";
  render(<C.Combobox label="Team" options={choices} onSelect={v => { selected = v.value; }} onValueChange={v => { text = v; }} />);
  await user.click(screen.getByRole("combobox"));
  await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
  assert.equal(selected, "c");
  assert.equal(text, "Gamma");
  assert.equal(screen.getByRole("combobox").getAttribute("aria-expanded"), "false");
});

test("multi-select: limits choices, emits option values and supports chip removal", async () => {
  const user = userEvent.setup();
  let values: string[] = [];
  render(<C.MultiSelect label="Team" options={choices} maxSelected={1} onValueChange={v => { values = v; }} />);
  await user.click(screen.getByRole("combobox"));
  await user.click(screen.getByRole("option", { name: "Alpha" }));
  assert.deepEqual(values, ["a"]);
  await user.click(screen.getByRole("option", { name: "Gamma" }));
  assert.deepEqual(values, ["a"]);
  await user.click(screen.getByRole("button", { name: "Remove Alpha" }));
  assert.deepEqual(values, []);
});

test("OTP: paste sanitization, completion, focus movement and finite length fallback", async () => {
  let completed = "";
  const view = render(<C.OtpInput label="Code" length={4} onComplete={v => { completed = v; }} />);
  fireEvent.paste(screen.getAllByRole("textbox")[0], { clipboardData: { getData: () => "1a2345" } });
  assert.equal(completed, "1234");
  assert.deepEqual(screen.getAllByRole("textbox").map(el => (el as HTMLInputElement).value), ["1", "2", "3", "4"]);
  assert.equal(document.activeElement, screen.getAllByRole("textbox")[3]);
  view.rerender(<C.OtpInput label="Code" length={NaN} />);
  assert.equal(screen.getAllByRole("textbox").length, 6);
});

test("password: visibility preserves selection, disabled input cannot toggle and invalid strength is finite", async () => {
  const user = userEvent.setup();
  const view = render(<C.PasswordInput label="Password" defaultValue="secret" showStrength strength={75} />);
  const field = view.container.querySelector("input")!;
  field.focus(); field.setSelectionRange(2, 4);
  await user.click(screen.getByRole("button", { name: "Show password" }));
  assert.equal(field.type, "text");
  assert.equal(field.selectionStart, 2);
  assert.equal(field.selectionEnd, 4);
  view.rerender(<C.PasswordInput label="Password" disabled showStrength strength={NaN} />);
  assert.equal((screen.getByRole("button", { name: "Hide password" }) as HTMLButtonElement).disabled, true);
  assert.notEqual(screen.getByRole("progressbar").getAttribute("aria-valuenow"), "NaN");
});

test("file dropzone: validates types, size and count; allows removal; blocks changes while uploading", async () => {
  const user = userEvent.setup();
  let chosen: File[] = [];
  const view = render(<C.FileUploadDropzone accept=".txt" maxSize={4} maxFiles={1} onFilesChange={v => { chosen = v; }} />);
  const input = view.container.querySelector<HTMLInputElement>('input[type="file"]')!;
  fireEvent.change(input, { target: { files: [new File(["test"], "bad.png", { type: "image/png" })] } });
  assert.match(screen.getByRole("alert").textContent!, /not an accepted/);
  assert.equal(chosen.length, 0);
  fireEvent.change(input, { target: { files: [new File(["12345"], "big.txt")] } });
  assert.match(screen.getByRole("alert").textContent!, /size limit/);
  const file = new File(["ok"], "good.txt");
  fireEvent.change(input, { target: { files: [file] } });
  assert.deepEqual(chosen, [file]);
  fireEvent.change(input, { target: { files: [new File(["ok"], "other.txt")] } });
  assert.match(screen.getByRole("alert").textContent!, /up to 1/);
  await user.click(screen.getByRole("button", { name: "Remove good.txt" }));
  assert.deepEqual(chosen, []);
  view.rerender(<C.FileUploadDropzone uploading uploadProgress={150} />);
  assert.equal(input.disabled, true);
  assert.equal(screen.getByRole("progressbar").getAttribute("aria-valuenow"), "100");
});

test("calendar: bounds, disabled days, keyboard selection and translated weekday headings", async () => {
  const user = userEvent.setup();
  let selected = "";
  const view = render(<C.DatePicker defaultValue="2026-12-10" minDate="2026-12-05" maxDate="2026-12-20" disabledDates={["2026-12-11"]} onValueChange={v => { selected = v; }} locale="fr-FR" />);
  assert.equal((screen.getByRole("button", { name: "Previous month" }) as HTMLButtonElement).disabled, true);
  const tenth = view.container.querySelector<HTMLButtonElement>('[aria-selected="true"] button')!;
  tenth.focus();
  await user.keyboard("{ArrowRight}");
  assert.ok(document.activeElement === tenth, "Disabled day must not receive focus");
  await user.keyboard("{Enter}");
  assert.equal(selected, "2026-12-10");
  assert.match(screen.getAllByRole("columnheader")[0].textContent!, /^lun/i);
});

test("editable grid: numeric validation prevents invalid commits and Escape discards edits", async () => {
  const user = userEvent.setup();
  let result: { id: string; amount: number }[] = [];
  render(<C.EditableDataGrid defaultRows={[{ id: "a", amount: 4 }]} columns={[{ key: "amount", header: "Amount", editor: { type: "number", min: 1, max: 10, required: true } }]} onRowsChange={v => { result = v; }} />);
  await user.click(screen.getByRole("button", { name: "Edit Amount for a" }));
  const editor = screen.getByRole("spinbutton");
  fireEvent.change(editor, { target: { value: "20" } });
  await user.click(screen.getByRole("button", { name: "Save" }));
  assert.match(screen.getByRole("alert").textContent!, /no greater than 10/);
  assert.equal(result.length, 0);
  fireEvent.change(editor, { target: { value: "8" } });
  await user.keyboard("{Enter}");
  assert.equal(result[0].amount, 8);
  await user.click(screen.getByRole("button", { name: "Edit Amount for a" }));
  await user.keyboard("{Escape}");
  assert.equal(screen.queryByRole("spinbutton"), null);
});

test("filter builder: field-specific operators, AND/OR, apply and reset callbacks", async () => {
  const user = userEvent.setup();
  let applied: C.FilterGroup | undefined;
  let resets = 0;
  render(<C.AdvancedFilterBuilder fields={[{ id: "name", label: "Name", type: "text" }, { id: "age", label: "Age", type: "number" }]} onApply={v => { applied = v; }} onReset={() => resets++} />);
  await user.click(screen.getByRole("button", { name: "Add condition" }));
  await user.selectOptions(screen.getByLabelText("Filter field"), "age");
  await user.selectOptions(screen.getByLabelText("Filter operator"), "greater-than");
  fireEvent.change(screen.getByLabelText("Filter value"), { target: { value: "18" } });
  await user.selectOptions(screen.getByLabelText("Condition conjunction"), "or");
  await user.click(screen.getByRole("button", { name: "Apply filters" }));
  assert.equal(applied?.conjunction, "or");
  assert.deepEqual(applied?.conditions.map(({ field, operator, value }) => ({ field, operator, value })), [{ field: "age", operator: "greater-than", value: "18" }]);
  await user.click(screen.getByRole("button", { name: "Reset" }));
  assert.equal(resets, 1);
  assert.equal(screen.queryByLabelText("Filter field"), null);
});

test("column visibility: searchable selection, show/hide all, Escape and focus restoration", async () => {
  const user = userEvent.setup();
  let visible: string[] = [];
  render(<C.ColumnVisibilityMenu columns={[{ id: "a", label: "Alpha" }, { id: "b", label: "Beta" }]} onVisibleColumnsChange={v => { visible = v; }} />);
  await user.click(screen.getByRole("button", { name: /Columns/ }));
  await user.click(screen.getByRole("button", { name: "Hide all" }));
  assert.deepEqual(visible, []);
  await user.type(screen.getByRole("textbox"), "Beta");
  assert.equal(screen.queryByRole("checkbox", { name: "Alpha" }), null);
  await user.click(screen.getByRole("checkbox", { name: "Beta" }));
  assert.deepEqual(visible, ["b"]);
  await user.keyboard("{Escape}");
  assert.equal(document.activeElement, screen.getByRole("button", { name: /Columns/ }));
});

test("toolbar: search, bulk-action payload and clear selection are application callbacks", async () => {
  const user = userEvent.setup();
  let query = "";
  let cleared = 0;
  let activated = 0;
  render(<C.DataTableToolbar onQueryChange={v => { query = v; }} selectedCount={2} onClearSelection={() => cleared++} actions={[{ id: "delete", label: "Archive", onSelect: () => activated++ }]} />);
  await user.type(screen.getByRole("searchbox"), "Find");
  assert.equal(query, "Find");
  await user.click(screen.getByRole("button", { name: "Archive" }));
  assert.equal(activated, 1);
  await user.click(screen.getByRole("button", { name: /Clear/ }));
  assert.equal(cleared, 1);
});

test("popover and tooltip: open on keyboard focus, Escape dismisses and restores the trigger", async () => {
  const user = userEvent.setup();
  const view = render(<C.AnimatedPopover trigger="Details" content="More information" />);
  await user.click(screen.getByRole("button", { name: "Details" }));
  assert.equal(document.activeElement, screen.getByRole("dialog"));
  await user.keyboard("{Escape}");
  assert.equal(document.activeElement, screen.getByRole("button", { name: "Details" }));
  view.rerender(<C.AnimatedTooltip content="Helpful explanation" delay={0}>Help</C.AnimatedTooltip>);
  await user.tab();
  // Explicit focus isolates tooltip behavior from the preceding trigger's unmount.
  fireEvent.focus(screen.getByRole("button", { name: "Help" }));
  await waitFor(() => assert.ok(screen.getByRole("tooltip")));
  await user.keyboard("{Escape}");
  await waitFor(() => assert.equal(screen.queryByRole("tooltip"), null));
});

for (const name of ["CommandMenu", "CommandPalette"] as const) {
  test(`${name}: filtering, disabled items and keyboard command selection`, async () => {
    const user = userEvent.setup();
    let selected = "";
    const Menu = C[name];
    render(<Menu triggerLabel="Commands" items={[{ id: "a", label: "Alpha", disabled: true }, { id: "g", label: "Gamma" }]} onSelect={item => { selected = item.id; }} />);
    await user.click(screen.getByRole("button", { name: /Commands/ }));
    const field = screen.getByRole("combobox");
    await user.type(field, "Gamma");
    await user.keyboard("{Enter}");
    assert.equal(selected, "g");
    await waitFor(() => assert.equal(screen.queryByRole("combobox"), null));
  });
}

test("copy button: reports clipboard success and failure without inventing success", async () => {
  const user = userEvent.setup();
  let copied = "";
  let errors = 0;
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (value: string) => { copied = value; } } });
  const view = render(<C.CopyButton text="Application data" label="Copy" successLabel="Copied" onCopyError={() => errors++} />);
  await user.click(screen.getByRole("button"));
  assert.equal(copied, "Application data");
  assert.match(screen.getByRole("button").textContent!, /Copied/);
  view.unmount();
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async () => { throw new Error("Denied"); } } });
  render(<C.CopyButton text="Application data" onCopyError={() => errors++} />);
  await user.click(screen.getByRole("button"));
  assert.equal(errors, 1);
});

test("kanban: add/remove callbacks, within-column reorder and cross-column movement", async () => {
  const user = userEvent.setup();
  const initial: C.KanbanColumn[] = [{ id: "todo", title: "Todo", cards: [{ id: "a", title: "Alpha" }, { id: "b", title: "Beta" }] }, { id: "done", title: "Done", cards: [] }];
  let columns = initial;
  let added = "";
  let removed = "";
  function Board() { const [items, setItems] = useState(initial); return <C.KanbanBoard columns={items} onColumnsChange={v => { columns = v; setItems(v); }} onAddCard={id => { added = id; }} onCardRemove={id => { removed = id; }} />; }
  render(<Board />);
  await user.click(screen.getByRole("button", { name: "Move Alpha down" }));
  assert.deepEqual(columns[0].cards.map(card => card.id), ["b", "a"]);
  await user.click(screen.getByRole("button", { name: "Move Alpha to Done" }));
  assert.deepEqual(columns[1].cards.map(card => card.id), ["a"]);
  await user.click(screen.getByRole("button", { name: "Remove Alpha" }));
  assert.equal(removed, "a");
  await user.click(within(screen.getByRole("region", { name: "Todo column" })).getByRole("button", { name: /Add card/i }));
  assert.equal(added, "todo");
  assert.deepEqual(initial[0].cards.map(card => card.id), ["a", "b"]);
});

test("carousel: next/previous boundaries, indicators, keyboard navigation and empty slides", async () => {
  const user = userEvent.setup();
  const view = render(<C.AnimatedCarousel slides={["Alpha", "Beta"]} loop={false} />);
  assert.equal((screen.getByRole("button", { name: "Previous slide" }) as HTMLButtonElement).disabled, true);
  await user.click(screen.getByRole("button", { name: "Next slide" }));
  await waitFor(() => assert.ok(screen.getByRole("group", { name: "Slide 2 of 2" })));
  assert.equal((screen.getByRole("button", { name: "Next slide" }) as HTMLButtonElement).disabled, true);
  screen.getByRole("button", { name: "Go to slide 2" }).focus();
  await user.keyboard("{ArrowLeft}");
  await waitFor(() => assert.ok(screen.getByRole("group", { name: "Slide 1 of 2" })));
  view.rerender(<C.AnimatedCarousel slides={[]} />);
  assert.equal(view.container.innerHTML, "");
});

test("pagination: controlled/uncontrolled navigation clamps to page bounds", async () => {
  const user = userEvent.setup();
  let next = 0;
  render(<C.Pagination totalPages={10} onPageChange={v => { next = v; }} />);
  await user.click(screen.getByRole("button", { name: /Next page/i }));
  assert.equal(next, 2);
  await user.click(screen.getByRole("button", { name: /Last page/i }));
  assert.equal(next, 10);
  assert.equal((screen.getByRole("button", { name: /Next page/i }) as HTMLButtonElement).disabled, true);
});

test("floating actions: arrow navigation skips disabled items and selection restores focus", async () => {
  const user = userEvent.setup();
  let selected = "";
  render(<C.FloatingActionMenu items={[{ id: "a", label: "Alpha", disabled: true }, { id: "b", label: "Beta" }]} onAction={item => { selected = item.id; }} />);
  await user.click(screen.getByRole("button", { name: "Quick actions" }));
  assert.ok(document.activeElement === screen.getByRole("menuitem", { name: "Beta" }));
  await user.keyboard("{Enter}");
  assert.equal(selected, "b");
  assert.ok(document.activeElement === screen.getByRole("button", { name: "Quick actions" }));
});

test("dock and breadcrumbs: navigation targets, keyboard movement and current-page semantics", async () => {
  const user = userEvent.setup();
  const view = render(<C.AnimatedDock items={[{ label: "Home", href: "#home", icon: "H" }, { label: "Work", href: "#work", icon: "W" }]} />);
  screen.getByRole("link", { name: "Home" }).focus();
  await user.keyboard("{ArrowLeft}");
  assert.ok(document.activeElement === screen.getByRole("link", { name: "Work" }));
  assert.equal(screen.getByRole("link", { name: "Work" }).getAttribute("href"), "#work");
  view.rerender(<C.AnimatedBreadcrumbs items={[{ label: "Home", href: "#home" }, { label: "Current" }]} />);
  assert.equal(screen.getByText("Current").getAttribute("aria-current"), "page");
});

test("comparison slider: native range updates clipping and controlled mode preserves app ownership", () => {
  let next = 0;
  const props = { beforeSrc: "/before.svg", afterSrc: "/after.svg", beforeAlt: "Before result", afterAlt: "After result", onPositionChange: (v: number) => { next = v; } };
  const view = render(<C.ImageComparisonSlider {...props} />);
  fireEvent.change(screen.getByRole("slider"), { target: { value: "75" } });
  assert.equal(next, 75);
  assert.equal((screen.getByAltText("Before result") as HTMLImageElement).style.clipPath, "inset(0 25% 0 0)");
  view.rerender(<C.ImageComparisonSlider {...props} position={20} orientation="vertical" />);
  fireEvent.change(screen.getByRole("slider"), { target: { value: "80" } });
  assert.equal(next, 80);
  assert.equal((screen.getByAltText("Before result") as HTMLImageElement).style.clipPath, "inset(0 0 80% 0)");
});

test("animated collections: application content updates without reassigning keyed item state", async () => {
  function Item({ label }: { label: string }) { const [value, setValue] = useState(0); return <button onClick={() => setValue(value + 1)}>{label}:{value}</button>; }
  const user = userEvent.setup();
  const items = [{ id: "a", label: "Alpha", content: <Item label="Alpha" /> }, { id: "b", label: "Beta", content: <Item label="Beta" /> }];
  for (const List of [C.AnimatedList, C.StaggeredGrid]) {
    const view = render(<List items={items} />);
    await user.click(screen.getByRole("button", { name: "Alpha:0" }));
    view.rerender(<List items={[items[1], items[0]]} />);
    assert.ok(screen.getByRole("button", { name: "Alpha:1" }));
    view.unmount();
  }
  render(<C.AnimatedTimeline items={[{ id: "milestone", title: "Published", description: "Live", status: "completed", date: "2026-12-13" }]} />);
  assert.ok(screen.getByText("Published"));
  assert.ok(screen.getByText("completed"));
  assert.ok(screen.getByText("2026-12-13"));
});

test("marquee: duplicate content is inert and hidden from assistive technology", () => {
  const view = render(<C.InfiniteMarquee><a href="#content">Content</a></C.InfiniteMarquee>);
  assert.equal(screen.getAllByRole("link", { name: "Content" }).length, 1);
  const duplicate = view.container.querySelector('[aria-hidden="true"]');
  assert.ok(duplicate?.hasAttribute("inert"));
});

for (const Component of [C.ProgressLoader, C.ProgressRing]) {
  test(`${Component.name}: determinate progress bounds and invalid values`, () => {
    const view = render(<Component value={150} />);
    assert.equal(screen.getByRole("progressbar").getAttribute("aria-valuenow"), "100");
    view.rerender(<Component value={-20} />);
    assert.equal(screen.getByRole("progressbar").getAttribute("aria-valuenow"), "0");
    view.rerender(<Component value={NaN} />);
    assert.equal(screen.getByRole("progressbar").getAttribute("aria-valuenow"), "0");
  });
}

test("indeterminate progress does not report an invented percentage", () => {
  render(<C.ProgressRing indeterminate />);
  assert.equal(screen.getByRole("progressbar").getAttribute("aria-valuenow"), null);
  assert.equal(screen.queryByText(/%/), null);
});

test("counter and metric: application values format correctly with reduced motion", async () => {
  const view = render(<C.AnimatedCounter value={1234.5} prefix="$" suffix=" USD" decimals={2} />);
  assert.equal(screen.getByRole("status").getAttribute("aria-label"), "$1,234.50 USD");
  view.rerender(<C.AnimatedMetricCard title="Conversion" value={12.5} format="percent" decimals={1} change={-2} />);
  await waitFor(() => assert.ok(view.container.textContent!.includes("12.5%")));
  assert.match(view.container.textContent!, /2/);
});

test("bar/line charts: application data, signed values, geometry and horizontal axis order", async () => {
  const data = [{ label: "Low", value: -10 }, { label: "High", value: 30 }];
  const view = render(<C.AnimatedBarChart data={data} orientation="horizontal" showValues />);
  const ticks = [...view.container.querySelectorAll("g > text")].slice(0, 5).map(el => Number(el.textContent));
  assert.deepEqual(ticks, [-10, 0, 10, 20, 30]);
  assert.equal(view.container.querySelectorAll("rect").length, 2);
  view.rerender(<C.AnimatedLineChart data={data} showArea showPoints />);
  assert.equal(view.container.querySelectorAll("circle").length, 2);
  const path = view.container.querySelector('path[fill="none"]')!.getAttribute("d")!;
  assert.equal(/NaN|Infinity/.test(path), false);
  view.rerender(<C.AnimatedLineChart data={[]} />);
  assert.ok(screen.getByRole("img", { name: /no data/ }));
});

test("sparkline: neutral/negative automatic colors, finite geometry and endpoints", () => {
  const view = render(<C.Sparkline data={[5, 5]} neutralColor="#123456" />);
  assert.equal(view.container.querySelector('path[fill="none"]')!.getAttribute("stroke"), "#123456");
  view.rerender(<C.Sparkline data={[9, 1]} negativeColor="#654321" />);
  assert.equal(view.container.querySelector('path[fill="none"]')!.getAttribute("stroke"), "#654321");
  assert.match(screen.getByRole("img").getAttribute("aria-label")!, /from 9 to 1/);
});

test("donut and circular statistics: real proportions and capped independent rings", () => {
  const view = render(<C.AnimatedDonutChart data={[{ label: "Alpha", value: 1 }, { label: "Beta", value: 3 }]} />);
  assert.match(view.container.textContent!, /25%/);
  assert.match(view.container.textContent!, /75%/);
  view.rerender(<C.CircularStatistics data={[{ label: "Alpha", value: 25 }, { label: "Beta", value: 150 }]} maxValue={100} />);
  assert.match(view.container.textContent!, /25%/);
  assert.match(view.container.textContent!, /100%/);
  assert.equal(view.container.querySelectorAll("circle").length, 4);
});

test("comparison bars and heatmap: normalized application values with semantic data labels", () => {
  const view = render(<C.ComparisonProgressBar items={[{ label: "Alpha", value: 25 }, { label: "Beta", value: 75 }]} maxValue={50} />);
  assert.equal(screen.getByRole("progressbar", { name: "Alpha" }).getAttribute("aria-valuenow"), "25");
  assert.equal(screen.getByRole("progressbar", { name: "Beta" }).getAttribute("aria-valuenow"), "50");
  view.rerender(<C.AnimatedHeatmap columns={["Mon", "Tue"]} rows={[{ label: "Team", values: [0, 100] }]} fromColor="#000000" toColor="#ffffff" />);
  assert.ok(screen.getByRole("cell", { name: "Team, Mon: 0" }));
  assert.ok(screen.getByRole("cell", { name: "Team, Tue: 100" }));
});

test("text effects: screen-reader text remains whole and configurable styles apply", () => {
  const view = render(<C.TextReveal text="Readable words" align="right" />);
  assert.equal(view.container.querySelector("p")!.style.textAlign, "right");
  assert.equal(view.container.querySelector(".sr-only")!.textContent, "Readable words");
  view.rerender(<C.TypewriterText texts={["Alpha", "Beta"]} cursor={false} />);
  assert.equal(view.container.querySelector(".sr-only")!.textContent, "Alpha Beta");
  assert.equal(view.container.querySelector('[aria-hidden="true"]')!.textContent, "Alpha");
  view.rerender(<C.GradientText fromColor="#123456" toColor="#654321" direction="vertical">Brand</C.GradientText>);
  assert.match((screen.getByText("Brand") as HTMLElement).style.backgroundImage, /180deg/);
});

test("visual surfaces: consumer content, color/radius configuration and reduced motion", async () => {
  const view = render(<C.GlowCard glowColor="#123456" radius={30} glowIntensity={0.8}>Content</C.GlowCard>);
  assert.equal((view.container.firstElementChild as HTMLElement).style.borderRadius, "30px");
  const glow = view.container.querySelector<HTMLElement>('[aria-hidden="true"]')!;
  const before = Number(glow.style.opacity);
  fireEvent.pointerEnter(view.container.firstElementChild!);
  await waitFor(() => assert.ok(Number(glow.style.opacity) > before));
  view.rerender(<C.SpotlightCard spotlightColor="#123456" radius={25}>Content</C.SpotlightCard>);
  assert.equal((view.container.firstElementChild as HTMLElement).style.borderRadius, "25px");
  view.rerender(<C.TiltCard perspective={1200}>Content</C.TiltCard>);
  assert.match((view.container.firstElementChild as HTMLElement).style.transform, /perspective\(1200px\)/);
  view.rerender(<C.AuroraBackground colorA="#123456" colorB="#654321">Content</C.AuroraBackground>);
  assert.ok(view.container.querySelector('[aria-hidden="true"]'));
  assert.ok(screen.getByText("Content"));
  view.rerender(<C.SkeletonLoader shape="circle" width={48} height={48} />);
  const skeleton = view.container.firstElementChild as HTMLElement;
  assert.equal(skeleton.style.width, "48px");
  assert.equal(skeleton.style.borderRadius, "9999px");
  assert.equal(skeleton.getAttribute("aria-hidden"), "true");
});
