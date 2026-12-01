import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import WebSocket from 'ws';
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--headless=new','--disable-gpu','--hide-scrollbars','--window-size=1500,1000','--remote-debugging-port=9860','--user-data-dir=C:\\work\\_shots\\cdp-fin','about:blank'], {stdio:'ignore'});
await sleep(2500);
const list = await fetch('http://127.0.0.1:9860/json/list').then(r=>r.json());
const page = list.find(t=>t.type==='page');
const ws = new WebSocket(page.webSocketDebuggerUrl,{perMessageDeflate:false});
await new Promise(r=>ws.on('open',r));
let id=0; const pending=new Map();
ws.on('message', raw=>{const m=JSON.parse(raw.toString()); if(m.id&&pending.has(m.id)){const{res,rej}=pending.get(m.id);pending.delete(m.id);m.error?rej(new Error(JSON.stringify(m.error))):res(m.result);}});
const send=(method,params={})=>{const i=++id;return new Promise((res,rej)=>{pending.set(i,{res,rej});ws.send(JSON.stringify({id:i,method,params}));});};
const ev=(e)=>send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true}).then(r=>r.result.value);
await send('Page.enable'); await send('Runtime.enable');
await send('Page.navigate',{url:'http://127.0.0.1:3000/dev/template'});
await sleep(4500);
console.log('=== 模板层全宽度回归 ⚠️');
for (const w of [1920, 1500, 1200, 992, 768, 600, 400, 360]) {
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:900,deviceScaleFactor:1,mobile:w<768});
  await sleep(900);
  console.log(await ev(`(()=>{
    const doc=document.documentElement;
    const sb=document.querySelector('.ss-site-sidebar-wrap');
    const split=document.querySelector('.ss-pro-card-split');
    return JSON.stringify({
      vw: innerWidth,
      overflowX: doc.scrollWidth > innerWidth,
      sb: sb?getComputedStyle(sb).display==='none'?0:Math.round(sb.getBoundingClientRect().width):0,
      splitCols: split?getComputedStyle(split).gridTemplateColumns:null,
      rows: document.querySelectorAll('.ant-table-tbody tr').length,
    });
  })()`));
}
ws.close(); chrome.kill();
