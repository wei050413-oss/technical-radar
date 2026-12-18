// Scheduled only. No HTTP handler. Store GH_RADAR_TOKEN as a Worker secret.
const zones = {tw: "Asia/Taipei", us: "America/New_York"};
const files = {tw: "tw-daily.yml", us: "daily.yml"};

function slot(at, market) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zones[market], hourCycle: "h23", weekday: "short",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit"
  }).formatToParts(at);
  const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
  const elapsed = Number(p.hour)*60 + Number(p.minute) - (market === "tw" ? 1215 : 990);
  if (["Sat","Sun"].includes(p.weekday) || elapsed < 0 || elapsed >= 10) return null;
  return market + "-" + [p.year,p.month,p.day].join("-");
}

export default {
  async scheduled(event, env) {
    for (const market of Object.keys(zones)) {
      const expected = slot(event.scheduledTime, market);
      if (!expected || expected !== slot(Date.now(), market)) continue;
      if (!env.GH_RADAR_TOKEN) throw new Error("Missing GH_RADAR_TOKEN");
      const url = "https://api.github.com/repos/wei050413-oss/technical-radar/actions/workflows/" +
        files[market] + "/dispatches";
      const response = await fetch(url, {
        method: "POST", redirect: "manual",
        headers: {"User-Agent":"kkz-radar-clock", "Content-Type":"application/json",
          "Authorization":"Bearer " + env.GH_RADAR_TOKEN, "Accept":"application/vnd.github+json"},
        body: JSON.stringify({ref:"main", inputs:{slot:expected}})
      });
      if (!response.ok) throw new Error(expected + " GitHub HTTP " + response.status);
      console.log(expected, "GitHub accepted", response.status);
    }
  }
};
