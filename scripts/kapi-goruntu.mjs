// Ana sayfadaki üç "kapı" görselini üretir: assets/img/kapi/{web,mob,ard}.webp (Node 22+, Chrome).
// Önce klasörde bir yerel sunucu aç, sonra: node scripts/kapi-goruntu.mjs http://127.0.0.1:8765
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const kok = process.argv[2];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--hide-scrollbars", "--remote-debugging-port=9571", `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), "kapi-"))}`, "about:blank"], { stdio: "ignore" });
let u;
for (let n = 0; n < 60 && !u; n++) {
  try { u = (await (await fetch("http://127.0.0.1:9571/json")).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch {}
  await sleep(150);
}
const ws = new WebSocket(u);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const bekle = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); bekle.get(d.id)?.(d.result); };
const send = (method, params = {}) => new Promise((r) => { bekle.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.value;
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 960, height: 600, deviceScaleFactor: 1, mobile: false });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });

// Sayfayı açar, istenen öğeyi bir 960x600 sahneye taşır ve görüntüsünü alır
async function cek(ad, sayfa, kur) {
  await send("Page.navigate", { url: kok + sayfa });
  await sleep(2500);
  await js(kur);
  await sleep(1500);
  const r = await send("Page.captureScreenshot", { format: "webp", quality: 82, clip: { x: 0, y: 0, width: 960, height: 600, scale: 1 } });
  fs.writeFileSync(`assets/img/kapi/${ad}.webp`, Buffer.from(r.data, "base64"));
}
const SAHNE = (zemin) => `
  document.querySelectorAll('img').forEach(i=>i.loading='eager');
  const s=document.createElement('div');
  s.style.cssText='position:fixed;inset:0;z-index:99;overflow:hidden;background:${zemin}';
  document.body.append(s);`;

await cek("web", "/hizmetler/web-sitesi/", `(()=>{${SAHNE("#c9d8cf")}
  [['otel',40,120,-5],['dis',590,110,5],['restoran',260,56,0]].forEach(([ad,x,y,d])=>{
    const p=[...document.querySelectorAll('.ornek__pencere')].find(e=>e.querySelector('img').src.includes('ornek-'+ad+'.')).cloneNode(true);
    p.style.cssText='position:absolute;width:'+(d?330:440)+'px;left:'+x+'px;top:'+y+'px;rotate:'+d+'deg;border:0;border-radius:14px;box-shadow:0 34px 60px -20px rgba(20,30,24,.6)';
    p.querySelector('.ornek__ekran').style.aspectRatio='10 / 15';
    s.append(p);
  });})()`);
await cek("mob", "/hizmetler/mobil-uygulama/", `(()=>{${SAHNE("#e9b949")}
  const t=document.querySelector('#tel');
  [[150,150,-9],[480,60,6]].forEach(([x,y,d],i)=>{
    const p=t.cloneNode(true);p.removeAttribute('id');
    p.style.cssText='position:absolute;width:340px;left:'+x+'px;top:'+y+'px;rotate:'+d+'deg';
    s.append(p);
    if(i===0){const l=p.querySelector('.tel__liste');if(l)[...l.children].reverse().forEach(c=>l.append(c));}
  });})()`);
await cek("ard", "/hizmetler/arduino/", `(()=>{${SAHNE("#bfe3ef")}
  const r=document.querySelector('#sera-resim');
  s.append(r);
  r.querySelector('svg').style.cssText='position:absolute;width:1020px;max-width:none;left:-30px;top:0;border-radius:0';
  const b=r.querySelector('svg').getBoundingClientRect();
  r.querySelector('svg').style.top=(600-b.height)+'px';})()`);
ws.close();
chrome.kill();
process.exit(0);
