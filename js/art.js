// تصویرسازی رویه‌ای + پشتیبان خودکار برای تصاویر
const H=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const PAL=[['#0B1220','#1B3A4B','#31B8AD','#D6A84F'],['#0B1220','#3A2A3F','#D6A84F','#E5A45A'],['#08121E','#12394A','#31B8AD','#9EE6DD'],['#0B1220','#2B2F4F','#8E9CF0','#D6A84F'],['#0B1220','#40301E','#E5A45A','#31B8AD'],['#0A1424','#0F4C4F','#D6A84F','#31B8AD']];

export function art(name,w=800,h=450){
  let s=H(name),r=()=>(s=Math.imul(s^s>>>15,2246822507)>>>0)/4294967296;
  const [a,b,c,d]=PAL[H(name)%PAL.length],tree=/initiative|hero|lesson|trees|school/.test(name),sx=w*(.3+r()*.4),sy=h*(.28+r()*.12);
  let o=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}" stop-opacity=".55"/></linearGradient><radialGradient id="g"><stop offset="0" stop-color="${d}" stop-opacity=".95"/><stop offset=".35" stop-color="${d}" stop-opacity=".25"/><stop offset="1" stop-color="${d}" stop-opacity="0"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#s)"/>`;
  for(let i=0;i<60;i++)o+=`<circle cx="${r()*w|0}" cy="${r()*h*.55|0}" r="${(r()*1.3+.3).toFixed(1)}" fill="#fff" opacity="${(r()*.6+.15).toFixed(2)}"/>`;
  o+=`<circle cx="${sx}" cy="${sy}" r="${h*.6}" fill="url(#g)"/><circle cx="${sx}" cy="${sy}" r="${h*.075}" fill="${d}"/>`;
  for(let L=0;L<4;L++){const y0=h*(.5+L*.12),amp=h*(.2-L*.035);let p=`M0,${h}L0,${y0}`;
    for(let x=0;x<=w;x+=40)p+=`L${x},${(y0-Math.abs(Math.sin(x/(130+L*40)+r()*2))*amp-r()*amp*.35).toFixed(0)}`;
    o+=`<path d="${p}L${w},${h}Z" fill="${L%2?b:a}" opacity="${(.45+L*.18).toFixed(2)}"/>`}
  if(tree){const tx=w*(.15+r()*.7),ty=h*.9;o+=`<path d="M${tx},${ty}C${tx},${ty-h*.25} ${tx-4},${ty-h*.35} ${tx},${ty-h*.45}" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    [[-1,.3],[1,.38],[-1,.44],[1,.5]].forEach(([k,u])=>o+=`<path d="M${tx},${ty-h*u}q${k*h*.12},${-h*.09} ${k*h*.2},${-h*.02}q${-k*h*.07},${h*.09} ${-k*h*.2},${h*.02}z" fill="${c}" opacity=".9"/>`)}
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(o+'</svg>');
}

export function startArt(root=document.body){
  const fix=i=>{
    const src=i.getAttribute('src')||'';
    const m=src.match(/assets\/images\/([\w-]+)\.svg/);
    if(m&&!i.dataset.art){i.dataset.art='1';i.src=art(m[1],800,450);return}
    if(!i.dataset.fbBound&&/assets\/photos\//.test(src)){
      i.dataset.fbBound='1';
      i.addEventListener('error',()=>{
        if(i.dataset.art)return;
        const nm=(src.split('/').pop()||'roots').replace(/\.\w+$/,'');
        i.dataset.art='1';
        i.src=art(nm,800,450);
      },{once:true});
    }
  };
  root.querySelectorAll('img').forEach(fix);
  new MutationObserver(ms=>ms.forEach(m=>{
    m.addedNodes.forEach(n=>{if(n.nodeType===1){n.tagName==='IMG'?fix(n):n.querySelectorAll('img').forEach(fix)}});
    if(m.target&&m.target.tagName==='IMG')fix(m.target);
  })).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
}
