import "./dom-setup";
import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SculptedCalendar } from "../src/registry/components/sculpted-calendar";

afterEach(cleanup);

test("calendar matches the November 10 Saturday reference and synchronizes all three rings", () => {
  let next = "";
  render(<form><SculptedCalendar name="date" onValueChange={date => { next = date; }} /></form>);
  assert.equal(screen.getByRole("button", { name: "November" }).getAttribute("aria-pressed"), "true");
  assert.equal(screen.getByRole("button", { name: "Saturday, November 10, 2018" }).getAttribute("aria-pressed"), "true");
  assert.equal(screen.getByRole("button", { name: "Choose next Saturday in November" }).getAttribute("aria-pressed"), "true");
  fireEvent.click(screen.getByRole("button", { name: "Sunday, November 11, 2018" }));
  assert.equal(next, "2018-11-11");
  assert.equal(screen.getByRole("button", { name: "Choose next Sunday in November" }).getAttribute("aria-pressed"), "true");
  assert.equal(new window.FormData(document.querySelector("form")!).get("date"), "2018-11-11");
});

test("month/year changes clamp dates correctly for leap years and century rules", () => {
  let next = "";
  const view = render(<SculptedCalendar defaultValue="2024-01-31" onValueChange={date => { next = date; }} />);
  fireEvent.click(screen.getByRole("button", { name: "February" }));
  assert.equal(next, "2024-02-29");
  const dates = within(screen.getByRole("group", { name: "Days in February 2024" })).getAllByRole("button") as HTMLButtonElement[];
  assert.equal(dates.length, 31, "The physical number bank stays fixed, as in the reference");
  assert.equal(dates.filter(button => !button.disabled).length, 29);
  fireEvent.click(screen.getByRole("button", { name: "31 unavailable in February 2024" }));
  assert.equal(next, "2024-02-29", "Impossible dates cannot be selected");
  fireEvent.click(screen.getByRole("button", { name: "Next year" }));
  assert.equal(next, "2025-02-28");
  view.unmount();
  render(<SculptedCalendar defaultValue="1900-01-31" onValueChange={date => { next = date; }} />);
  fireEvent.click(screen.getByRole("button", { name: "February" }));
  assert.equal(next, "1900-02-28");
});

test("controlled selection stays app-owned and disabled dates do not submit or change", () => {
  let next = "";
  const view = render(<SculptedCalendar value="2018-11-10" onValueChange={date => { next = date; }} />);
  fireEvent.click(screen.getByRole("button", { name: "December" }));
  assert.equal(next, "2018-12-10");
  assert.equal(screen.getByRole("button", { name: "November" }).getAttribute("aria-pressed"), "true");
  view.rerender(<form><SculptedCalendar value="2018-12-10" disabled name="date" onValueChange={() => { throw Error("Disabled change"); }} /></form>);
  assert.ok(screen.getAllByRole("button").every(button => (button as HTMLButtonElement).disabled));
  fireEvent.click(screen.getByRole("button", { name: "Today" }));
  assert.equal(new window.FormData(document.querySelector("form")!).has("date"), false);
});

test("weekday controls select real occurrences, wrap within the month and keyboard traverses the five-column bank", async () => {
  const user = userEvent.setup();
  let next = "";
  render(<SculptedCalendar defaultValue="2018-11-30" onValueChange={date => { next = date; }} />);
  await user.click(screen.getByRole("button", { name: "Choose next Saturday in November" }));
  assert.equal(next, "2018-11-03");
  await user.click(screen.getByRole("button", { name: "Choose next Saturday in November" }));
  assert.equal(next, "2018-11-10");
  screen.getByRole("button", { name: "Saturday, November 10, 2018" }).focus();
  await user.keyboard("{ArrowDown}{Enter}");
  assert.equal(next, "2018-11-15");
  await user.keyboard("{End}");
  assert.equal(document.activeElement?.textContent, "30");
  await user.keyboard("{Home}");
  assert.equal(document.activeElement?.textContent, "1");
});

test("invalid initial dates fall back safely, early years retain correct ISO format, Today selects the local date", () => {
  let next = "";
  const view = render(<SculptedCalendar defaultValue="2025-02-31" />);
  assert.equal(screen.getByRole("status").textContent, "Saturday, November 10, 2018");
  view.unmount();
  render(<SculptedCalendar defaultValue="0001-01-01" onValueChange={date => { next = date; }} />);
  assert.equal((screen.getByRole("button", { name: "Previous year" }) as HTMLButtonElement).disabled, true);
  fireEvent.click(screen.getByRole("button", { name: "Tuesday, January 2, 1" }));
  assert.equal(next, "0001-01-02");
  fireEvent.click(screen.getByRole("button", { name: "Today" }));
  const now = new Date();
  assert.equal(next, `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`);
});
