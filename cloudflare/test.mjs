import assert from "node:assert/strict";
import worker from "./clock.mjs";
let calls = [];
global.fetch = async (url, opts) => {
  assert.equal(opts.redirect,"manual");
  calls.push([url.split("/").at(-2),JSON.parse(opts.body).inputs.slot]);
  return {ok:true,status:204};
};
async function tick(utc, lag=0) {
  const scheduledTime = Date.parse(utc+"Z");
  Date.now = () => scheduledTime + lag*60000;
  await worker.scheduled({scheduledTime},{GH_RADAR_TOKEN:"fake"});
}
await tick("2026-12-18T12:15");
await tick("2026-12-18T12:18");
await tick("2026-12-18T20:30");
await tick("2026-12-18T21:30");
await tick("2026-07-17T20:30");
await tick("2026-07-17T21:30");
await tick("2026-12-19T12:15");
await tick("2026-12-18T12:15",16);
assert.deepEqual(calls,[["tw-daily.yml","tw-2026-12-18"],["tw-daily.yml","tw-2026-12-18"],
 ["daily.yml","us-2026-12-18"],["daily.yml","us-2026-07-17"]]);
global.fetch = async () => ({ok:false,status:403});
await assert.rejects(tick("2026-12-18T21:33"),/403/);
global.fetch = async () => ({ok:false,status:302});
await assert.rejects(tick("2026-12-18T21:30"),/302/);
