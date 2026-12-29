import assert from "node:assert/strict";

export default function testInstalled(_consumer, run, version) {
  assert.equal(run("rokit", "--version"), version);
  assert.match(run("rokit", "--help"), /rokit <subcommand>/);
}
