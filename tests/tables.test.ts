import test from "node:test";
import assert from "node:assert/strict";
import { approvalFromTables, isAboutApps, labelTables, safeApprovals } from "../lib/tables.ts";

test("blank table cells stay with the right plan", () => {
  const html = "<table><tr><th></th><th>Starter</th><th>Core</th><th>Plus</th></tr><tr><td><p>Certification</p></td><td><p></p></td><td></td><td><p>required</p></td></tr></table>";
  assert.equal(labelTables(html), "Certification: Starter = (blank); Core = (blank); Plus = required");
});

test("approvals that slipped to the smaller plans are not shown", () => {
  const plan = (approval: "yes" | "no" | "not_stated") => ({ name: "x", customers: "", price: "", approval });
  assert.deepEqual(safeApprovals([plan("yes"), plan("no")]).map((r) => r.approval), ["not_stated", "not_stated"]);
  assert.deepEqual(safeApprovals([plan("no"), plan("yes")]).map((r) => r.approval), ["no", "yes"]);
});

test("approval is read from the table by code", () => {
  const t = "Certification: Starter = (blank); Core = (blank); Plus = required";
  assert.deepEqual(["Starter", "Core", "Plus", "Gold"].map((p) => approvalFromTables(t, p)), ["no", "no", "yes", null]);
});

test("a table of ordinary subscription prices is dropped", () => {
  assert.equal(isAboutApps([{ name: "Teams", customers: "Not stated", price: "$24", approval: "not_stated" }]), false);
});
