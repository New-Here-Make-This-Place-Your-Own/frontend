// Renders the map's landmark badges, patterns and pins into assets/map (@2x). Run: node scripts/map-assets/icons.js, then python3 scripts/map-assets/onex.py
/* global __dirname */
const { chromium } = require('playwright');
const path = require('path');
const OUT = path.join(__dirname, '../../assets/map/');
const G={
market:'<path d="M4 10h16l-1.5 9h-13z"/><path d="M8 10l4-6 4 6"/>',
landmark:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
fort:'<path d="M4 20V9h3v2h2V9h6v2h2V9h3v11z"/><path d="M10 20v-4h4v4"/>',
temple:'<path d="M3 9l9-5 9 5z"/><path d="M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>',
garden:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/>',
light:'<path d="M9 21l1.5-13h3L15 21z"/><path d="M8 8h8M12 3v2"/>'};
const icon=(g,x,y,s,attrs)=>`<g transform="translate(${x} ${y}) scale(${s})" ${attrs}>${g}</g>`;
const LM={
mist:g=>[40,40,`<circle cx="20" cy="21.5" r="16" fill="#6A4DFF" opacity=".14"/><circle cx="20" cy="20" r="14" fill="#FFFFFF"/>${icon(g,11,11,.75,'fill="none" stroke="#6A4DFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"')}`],
night:g=>[56,56,`<defs><radialGradient id="h"><stop offset="0" stop-color="#8FE8C1" stop-opacity=".5"/><stop offset="1" stop-color="#8FE8C1" stop-opacity="0"/></radialGradient></defs><circle cx="28" cy="28" r="27" fill="url(#h)"/><circle cx="28" cy="28" r="13" fill="#1A1533" stroke="#8FE8C1" stroke-width="1.6"/>${icon(g,20.5,20.5,.62,'fill="none" stroke="#8FE8C1" stroke-width="2"')}`],
sorbet:g=>[40,44,`<ellipse cx="20" cy="39" rx="15" ry="4.5" fill="#E08AA6" opacity=".35"/><rect x="5" y="4" width="30" height="31" rx="10" fill="#FFFFFF" stroke="#FF8FB1" stroke-width="2.5"/>${icon(g,10.5,9.5,.8,'fill="#FFD59E" stroke="#E0527F" stroke-width="2" stroke-linejoin="round"')}`],
blueprint:g=>[34,34,`<circle cx="17" cy="17" r="14" fill="#1F45B5" stroke="#FFFFFF" stroke-width="1.3"/>${icon(g,9,9,.67,'fill="none" stroke="#FFFFFF" stroke-width="1.8"')}`],
neon:g=>[44,44,`<defs><filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter></defs><path d="M22 4 L39 22 L22 40 L5 22Z" fill="none" stroke="#00F0FF" stroke-width="3" filter="url(#gl)" opacity=".8"/><path d="M22 4 L39 22 L22 40 L5 22Z" fill="#0B0B12" stroke="#00F0FF" stroke-width="1.5"/>${icon(g,15,15,.58,'fill="none" stroke="#9FFBFF" stroke-width="2"')}`],
jungle:g=>[40,40,`<circle cx="20" cy="20" r="16" fill="#F5EBD3" stroke="#7A4E25" stroke-width="1.8" stroke-dasharray="22 2 10 2"/><circle cx="20" cy="20" r="12.5" fill="none" stroke="#7A4E25" stroke-width=".8"/>${icon(g,12,12,.67,'fill="none" stroke="#7A4E25" stroke-width="2.2"')}`]};
const items=[];
for(const [m,f] of Object.entries(LM)) for(const [k,g] of Object.entries(G)){const [w,h,s]=f(g);items.push([`lm-${m}-${k}`,w,h,s]);}
items.push(['pat-grid',50,50,'<rect width="50" height="50" fill="#1F45B5"/><g stroke="#3A5CC8" stroke-width=".6">'+[0,10,20,30,40].map(v=>`<path d="M${v} 0V50M0 ${v}H50"/>`).join('')+'</g><path d="M0 0V50M0 0H50" stroke="#5274DA" stroke-width="1"/>']);
items.push(['pat-hatch',8,8,'<path d="M-2 2l4-4M0 8l8-8M6 10l4-4" stroke="#FFFFFF" stroke-width=".8" opacity=".6"/>']);
items.push(['pat-waterhatch',12,12,'<rect width="12" height="12" fill="#1A3C9E"/><path d="M0 12L12 0M-6 6l6-6M6 18l12-12" stroke="#8FA9F0" stroke-width=".8"/>']);
items.push(['pat-stipple',12,12,'<circle cx="3" cy="3" r=".9" fill="#FFFFFF" opacity=".75"/><circle cx="9" cy="9" r=".7" fill="#FFFFFF" opacity=".55"/>']);
items.push(['pat-waves',52,28,'<rect width="52" height="28" fill="#BFE4FF"/><path d="M4 9c4-5 8-5 12 0M30 23c4-5 8-5 12 0" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity=".85"/>']);
items.push(['pat-lollipop',48,48,'<rect width="48" height="48" fill="#C9F1C4"/>'+[[12,12,'#7FD99A'],[36,22,'#FFB3C7'],[18,38,'#9FE3C9']].map(([x,y,c])=>`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+8}" stroke="#C98B5E" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="6" fill="${c}"/><circle cx="${x-1.8}" cy="${y-1.8}" r="2" fill="#FFFFFF" opacity=".6"/>`).join('')]);
items.push(['pat-canopy',64,64,'<rect width="64" height="64" fill="#5FAE68"/>'+[[8,10,11,'#3E9B57'],[30,6,9,'#4FAE62'],[52,14,12,'#2F8549'],[18,32,12,'#5FBF6E'],[44,40,11,'#3E9B57'],[8,54,10,'#4FAE62'],[30,56,9,'#2F8549'],[58,58,8,'#5FBF6E'],[64,10,11,'#3E9B57'],[0,32,8,'#2F8549']].map(([x,y,r,c])=>`<circle cx="${x+2}" cy="${y+3}" r="${r}" fill="#1F5E33" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.35}" fill="#FFFFFF" opacity=".18"/>`).join('')]);
items.push(['pat-scan',8,8,'<rect width="8" height="8" fill="#04081A"/><rect width="8" height="1.2" fill="#00F0FF" opacity=".22"/>']);
items.push(['pat-dots',16,16,'<rect width="16" height="16" fill="#06231C"/><circle cx="8" cy="8" r="1" fill="#3CFFB1" opacity=".7"/>']);
items.push(['window',10,10,'<defs><radialGradient id="w"><stop offset="0" stop-color="#FFE29A"/><stop offset=".45" stop-color="#FFE29A" stop-opacity=".8"/><stop offset="1" stop-color="#FFE29A" stop-opacity="0"/></radialGradient></defs><circle cx="5" cy="5" r="5" fill="url(#w)"/>']);
items.push(['pin-x',26,26,'<path d="M6 6L20 20M20 6L6 20" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round"/><path d="M6 6L20 20M20 6L6 20" stroke="#C8361E" stroke-width="3.8" stroke-linecap="round"/>']);
items.push(['pin-cross',34,34,'<circle cx="17" cy="17" r="9" fill="none" stroke="#FFC93C" stroke-width="2.2"/><path d="M2 17h30M17 2v30" stroke="#FFC93C" stroke-width="1.1"/><circle cx="17" cy="17" r="2" fill="#FFC93C"/>']);
(async()=>{const b=await chromium.launch();const p=await b.newPage({deviceScaleFactor:2});
for(const [n,w,h,s] of items){await p.setViewportSize({width:w,height:h});
await p.setContent(`<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block">${s}</svg></body></html>`);
await p.screenshot({path:OUT+n+'@2x.png',omitBackground:true,clip:{x:0,y:0,width:w,height:h}});}
console.log(items.length);await b.close();})();
