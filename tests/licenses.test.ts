// node --test tests/
import assert from "node:assert/strict";
import { test } from "node:test";
import { riskOf } from "../skills/legal-check/scripts/licenses.ts";

test("an OR takes the easiest branch", () => {
  assert.equal(riskOf("GPL-3.0 OR MIT"), undefined);
  assert.equal(riskOf("MIT/Apache-2.0"), undefined);
  assert.equal(riskOf("GPL-2.0 AND MIT"), "copyleft");
  assert.equal(riskOf("LGPL-2.1"), "weak copyleft");
});

test("a license kept at a URL stays flagged", () => {
  assert.equal(riskOf("SEE LICENSE IN LICENSE.md"), "no clear license");
  assert.equal(riskOf("SEE LICENSE IN https://example.com/eula"), "no clear license");
});

test("use restrictions are flagged for review", () => {
  assert.equal(riskOf("BUSL-1.1"), "use limits");
  assert.equal(riskOf("CC-BY-NC-4.0"), "use limits");
  assert.equal(riskOf("MIT AND BUSL-1.1"), "use limits");
});

test("an unrestricted alternative clears the restriction", () => {
  assert.equal(riskOf("BUSL-1.1 OR MIT"), undefined);
  assert.equal(riskOf("MIT OR CC-BY-NC-4.0"), undefined);
});

test("missing and custom licenses stay flagged", () => {
  assert.equal(riskOf(""), "no clear license");
  assert.equal(riskOf("unknown"), "no clear license");
  assert.equal(riskOf("UNLICENSED"), "no clear license");
  assert.equal(riskOf("custom"), "no clear license");
});
