// Örnek sitelerin web sitesi sayfasındaki uzun görüntülerini alır (Node 22+, Chrome).
// Önce klasörde bir yerel sunucu aç, sonra: node scripts/ornek-goruntu.mjs http://127.0.0.1:8765 cikti-klasoru [ad ...]
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const [, , kok, cikti, ...secili] = process.argv;
// Görüntü alınmadan önce sayfada yapılacaklar
const ONCE = {
  kayisi: "[0,1,2,1,0,2].forEach(i=>document.querySelectorAll('.tezgah button')[i].click())",
  dis: "document.querySelector('[data-no=\"47\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))",
  veteriner: "document.querySelector('#isaretler [data-bolge=goz]').click();document.querySelector('#gozlemler input').click()",
  otel: "[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Gün batımı').click()",
  spor: "[...document.querySelectorAll('main button')].slice(0,4).forEach(b=>b.click())",
  usta: "document.querySelector('main>.giris, .giris').style.setProperty('min-height','0','important')",
  lokanta: "[...document.querySelectorAll('button')].filter(b=>/Masaya koy/.test(b.textContent)).slice(0,6).forEach(b=>b.click())",
  oto: "document.querySelectorAll('.dinle__sesler button')[2].click()",
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await Promise.all((secili.length ? secili : ["kafe", "avukat", "kuafor", "kayisi", "oto", "emlak", "dis", "otel", "spor", "toptan", "restoran", "dugun", "veteriner", "usta", "sanayi", "guzellik", "lokanta"]).map(async (ad, i) => {
  const port = 9511 + i;
  const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), "ornek-"))}`, "about:blank"], { stdio: "ignore" });
  let u;
  for (let n = 0; n < 60 && !u; n++) {
    try { u = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch {}
    await sleep(150);
  }
  const ws = new WebSocket(u);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const bekle = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); bekle.get(d.id)?.(d.result); };
  const send = (method, params = {}) => new Promise((r) => { bekle.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 860, deviceScaleFactor: 1, mobile: false });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await send("Page.navigate", { url: `${kok}/ornek/${ad}/` });
  await sleep(1500);
  await send("Runtime.evaluate", { expression: "document.querySelector('.ornek-bant, .sablon-bant').remove();document.querySelectorAll('img').forEach(i=>i.loading='eager');document.head.insertAdjacentHTML('beforeend','<style>body>.giris,.studyo,main>.giris,.vitrin,.etiket,.kapi,.gun{min-height:860px!important}.kapak img{height:460px!important}</style>')" });
  if (ONCE[ad]) await send("Runtime.evaluate", { expression: ONCE[ad] });
  await sleep(1500);
  const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1200, height: 2500, scale: 1 } });
  fs.writeFileSync(path.join(cikti, ad + ".png"), Buffer.from(r.data, "base64"));
  ws.close();
  chrome.kill();
}));
process.exit(0);
