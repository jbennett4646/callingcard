const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tagArr=v=>Array.isArray(v)?v:String(v||'').split(',').map(x=>x.trim()).filter(Boolean);
const chips=(arr,cls='')=>tagArr(arr).map(t=>`<span class="${cls}">${esc(t)}</span>`).join('');
const lines=v=>String(v||'').split('\n').map(x=>x.trim()).filter(Boolean);
const EXP=(a,style)=>{
  a=a||[];if(!a.length)return '';style=style||'bar';
  const groups=[];
  a.forEach(x=>{const org=((x&&x.org)||'').trim();const last=groups[groups.length-1];
    if(last&&org&&(last.org||'').trim().toLowerCase()===org.toLowerCase())last.roles.push(x);
    else groups.push({org:org,roles:[x]});});
  return groups.map(g=>g.roles.length>1?expGroup(g,style):expOne(g.roles[0])).join('');
};
function expOne(x){return `<div class="item"><div class="rowsplit"><span class="role2">${esc(x.role)}</span><span class="yr">${esc(x.yr)}</span></div><div class="org">${esc(x.org)}</div>${x.desc?`<p>${esc(x.desc)}</p>`:''}</div>`;}
function expYr(s){s=String(s||'');const m=s.match(/\d{4}/g)||[];const start=m[0]?+m[0]:null;let end;if(/present|current|now|ongoing/i.test(s))end=(new Date()).getFullYear();else end=m[1]?+m[1]:(m[0]?+m[0]:null);return{start:start,end:end};}
function expSpan(roles){const rs=roles.map(x=>expYr(x.yr));const starts=rs.map(r=>r.start).filter(v=>v!=null);if(!starts.length)return '';const first=Math.min.apply(null,starts);const pres=roles.some(x=>/present|current|now|ongoing/i.test(String(x.yr||'')));const ends=rs.map(r=>r.end).filter(v=>v!=null);const last=ends.length?Math.max.apply(null,ends):first;return first+'–'+(pres?'Present':last);}
function expNotes(g){return g.roles.filter(x=>x.desc).map(x=>`<p class="expgrp-note"><b>${esc(x.role)}:</b> ${esc(x.desc)}</p>`).join('');}
function expGroup(g,style){
  const head=`<div class="rowsplit"><span class="role2">${esc(g.org)}</span><span class="yr">${esc(expSpan(g.roles))}</span></div>`;
  const ordered=g.roles.slice().sort((a,b)=>(expYr(a.yr).start||0)-(expYr(b.yr).start||0));
  const n=ordered.length;let body='';
  if(style==='delta'){
    body=`<div class="expdelta">${ordered.map(x=>esc(x.role)).join('<span class="arw">→</span>')}</div>`;
  }else if(style==='steps'){
    body=`<div class="expsteps">${ordered.map((x,i)=>{const h=(n>1?(14+(i/(n-1))*38):46).toFixed(1);return `<div class="expstep"><div class="expstep-cap"></div><div class="expstep-bar" style="height:${h}px"></div><div class="expstep-txt"><span class="r">${esc(x.role)}</span><span class="y">${esc(x.yr)}</span></div></div>`;}).join('')}</div>`;
  }else{
    const rs=ordered.map(x=>({x:x,r:expYr(x.yr)}));
    const valid=rs.every(o=>o.r.start!=null);
    const raw=valid?rs.map(o=>{const e=(o.r.end!=null?o.r.end:o.r.start);const d=e-o.r.start;return d>0?d:0.5;}):rs.map(()=>1);
    const sum=raw.reduce((a,b)=>a+b,0)||1;const norm=raw.map(v=>(v/sum)*100);
    const seg=rs.map((o,i)=>`<div class="expbar-seg" style="width:${norm[i].toFixed(2)}%;opacity:${(0.4+0.55*(n>1?i/(n-1):1)).toFixed(2)}"></div>`).join('');
    const labs=rs.map((o,i)=>`<div class="expbar-lab" style="width:${norm[i].toFixed(2)}%"><span class="r">${esc(o.x.role)}</span><span class="y">${esc(o.x.yr)}</span></div>`).join('');
    body=`<div class="expbar"><div class="expbar-track">${seg}</div><div class="expbar-labs">${labs}</div></div>`;
  }
  return `<div class="item expgrp">${head}${body}${expNotes(g)}</div>`;
}
const REG=a=>(a||[]).map(x=>`<div class="reg"><span>${esc(x.name)}</span><span class="m">${[x.meta,x.date].filter(Boolean).map(esc).join(' · ')}</span></div>`).join('');
const SVC=a=>(a||[]).map(x=>`<div class="svc"><div class="n">${esc(x.n)}</div><div class="d">${esc(x.d)}</div></div>`).join('');
const slug=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'your-name';

/* ============================================================
   PREVIEW CSS  (kept in JS so a published page can reuse it)
   ============================================================ */
const PREVIEW_CSS=`
.pv{max-width:960px;margin:0 auto;border-radius:14px;overflow:hidden;position:relative;box-shadow:0 18px 50px rgba(22,36,61,.22);
  font-family:"Segoe UI",system-ui,Arial,sans-serif;color:#222;background:#fff;line-height:1.5}
.pv h1,.pv h2,.pv h3{margin:0}
.pv .px{padding:24px 28px}
.pv .pv-sec{margin-bottom:20px}.pv .pv-sec:last-child{margin-bottom:0}
.pv .rowsplit{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
.pv .tags{display:flex;flex-wrap:wrap;gap:7px}
.pv .tags span{display:inline-block;white-space:nowrap;max-width:100%}
.pv .pv-photo-center{display:flex;justify-content:center;padding:18px 0 2px}
.pv .pv-photo-right{position:absolute;top:18px;right:20px;z-index:3;line-height:0}
.pv .pv-photo img{border-radius:50%;object-fit:cover;border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.18)}
.pv .pv-photo-center img{width:90px;height:90px}
.pv .pv-photo-right img{width:78px;height:78px;border-width:2px;box-shadow:0 3px 12px rgba(0,0,0,.3)}
/* ---- grouped experience (promotions at one employer) ---- */
.pv .expgrp .yr{white-space:nowrap}
.pv .expbar{margin:9px 0 3px}
.pv .expbar-track{display:flex;gap:3px;height:9px}
.pv .expbar-seg{height:100%;background:currentColor;border-radius:3px;min-width:6px}
.pv .expbar-labs{display:flex;gap:3px;margin-top:6px}
.pv .expbar-lab{display:flex;flex-direction:column;min-width:0;padding-right:4px}
.pv .expbar-lab .r{font-weight:700;font-size:12px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pv .expbar-lab .y{font-size:10.5px;opacity:.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pv .expgrp-note{font-size:12.5px;line-height:1.5;margin:7px 0 0;opacity:.85}
.pv .expdelta{font-size:14px;font-weight:600;margin-top:4px;line-height:1.6}
.pv .expdelta .arw{opacity:.45;margin:0 6px;font-weight:400}
.pv .expsteps{display:flex;align-items:flex-end;gap:9px;margin:20px 0 4px}
.pv .expstep{flex:1;display:flex;flex-direction:column;justify-content:flex-end;min-width:0}
.pv .expstep-cap{height:4px;border-radius:3px 3px 0 0;background:currentColor;opacity:.5}
.pv .expstep:last-child .expstep-cap{opacity:.85}
.pv .expstep-bar{background:currentColor;opacity:.13}
.pv .expstep:last-child .expstep-bar{opacity:.4}
.pv .expstep-txt{margin-top:8px;display:flex;flex-direction:column;min-width:0}
.pv .expstep-txt .r{font-weight:700;font-size:12px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pv .expstep-txt .y{font-size:10.5px;opacity:.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

/* ---- CHEF ---- */
.pv.chef{background:#f6efe1;font-family:"Hoefler Text",Georgia,serif}
.pv.chef .frame{border:1.5px solid #a9803a;margin:12px;padding:30px 34px}
.pv.chef .estd{text-align:center;font-size:10px;letter-spacing:.34em;text-transform:uppercase;color:#a9803a;margin-bottom:8px}
.pv.chef .nm{text-align:center;font-size:42px;color:#2a2118;font-family:"Snell Roundhand","Brush Script MT",cursive}
.pv.chef .role{text-align:center;font-size:12px;letter-spacing:.28em;text-transform:uppercase;color:#6b5d49;margin-top:8px}
.pv.chef .loc{text-align:center;font-size:12px;font-style:italic;color:#9a8a72;margin-top:5px;padding-bottom:16px;border-bottom:2px solid #2a2118}
.pv.chef .phil{text-align:center;font-style:italic;font-size:15px;color:#6b5d49;margin:20px auto;max-width:46ch}
.pv.chef .ct{text-align:center;font-size:14px;color:#7a2e2a;letter-spacing:.32em;text-transform:uppercase;font-weight:600;margin:24px 0 14px}
.pv.chef .ct::before,.pv.chef .ct::after{content:"❧";color:#a9803a;margin:0 12px}
.pv.chef .dish{margin-bottom:14px}
.pv.chef .dish .l{display:flex;align-items:baseline;gap:8px}
.pv.chef .dish .dn{font-weight:600;font-size:17px;white-space:nowrap}
.pv.chef .dish .dots{flex:1;border-bottom:1.5px dotted #cbbca0;transform:translateY(-4px)}
.pv.chef .dish .pr{font-style:italic;color:#a9803a;white-space:nowrap;font-size:13px}
.pv.chef .dish .ds{font-style:italic;color:#6b5d49;font-size:13.5px;margin-top:2px}
.pv.chef .prov{margin-bottom:16px}
.pv.chef .prov .rest{font-size:18px;font-weight:600}.pv.chef .prov .star{color:#a9803a;font-size:12px;margin-left:6px}
.pv.chef .prov .pos{font-style:italic;color:#7a2e2a;font-size:13.5px}
.pv.chef .prov .meta{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#9a8a72}
.pv.chef .prov .yr{font-style:italic;color:#9a8a72;font-size:12.5px;white-space:nowrap}
.pv.chef .tags{display:flex;flex-wrap:wrap;gap:7px;justify-content:center}
.pv.chef .tags span{border:1px solid #5a6440;color:#5a6440;border-radius:2px;padding:4px 12px;font-size:13px}
.pv.chef .acc{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px dotted #cbbca0;font-size:14px}
.pv.chef .acc .m{font-style:italic;color:#9a8a72;font-size:12.5px}

/* ---- PAINTER ---- */
.pv.painter .sw{display:flex;height:13px}.pv.painter .sw i{flex:1}
.pv.painter .sw i:nth-child(1){background:#2f6f63}.pv.painter .sw i:nth-child(2){background:#c8552e}
.pv.painter .sw i:nth-child(3){background:#e0a73c}.pv.painter .sw i:nth-child(4){background:#3a6ea5}.pv.painter .sw i:nth-child(5){background:#7a5c8e}
.pv.painter .phead{display:flex;gap:14px;align-items:center;margin-bottom:6px}
.pv.painter .roller{width:46px;height:46px;border-radius:12px;flex:none;display:grid;place-items:center;background:color-mix(in srgb,#c8552e 14%,#fff)}
.pv.painter .roller svg{width:26px;height:26px;fill:none;stroke:#c8552e;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.pv.painter .nm{font-size:28px;color:#2c2a2e}
.pv.painter .role{color:#c8552e;font-weight:700;font-size:14px}
.pv.painter .co{color:#6a666c;font-size:13px}
.pv.painter .ct{color:#6a666c;font-size:12.5px;margin-top:8px}
.pv.painter h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#2c2a2e;margin:0 0 12px;display:flex;align-items:center;gap:8px}
.pv.painter h2::before{content:"";width:12px;height:12px;border-radius:3px;background:#c8552e}
.pv.painter h2::after{content:"";flex:1;height:2px;background:#ecece6}
.pv.painter .obj{background:#fbf6ea;border-left:4px solid #e0a73c;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.painter .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.pv.painter .svc{border:1px solid #ecece6;border-left:4px solid #2f6f63;border-radius:8px;padding:10px 12px}
.pv.painter .svc .n{font-weight:700;font-size:13.5px}.pv.painter .svc .d{font-size:12px;color:#6a666c}
.pv.painter .item{padding:10px 0;border-bottom:1px solid #ecece6}.pv.painter .item:last-child{border:none}
.pv.painter .item .role2{font-weight:700;font-size:15px}.pv.painter .item .org{color:#c8552e;font-weight:600;font-size:13px}
.pv.painter .item .yr{color:#a6a1a8;font-size:12px}.pv.painter .item p{color:#6a666c;font-size:13.5px;margin-top:3px}
.pv.painter .tags{display:flex;flex-wrap:wrap;gap:7px}
.pv.painter .tags span{background:#2f6f63;color:#fff;font-size:12px;font-weight:600;padding:5px 11px;border-radius:6px}
.pv.painter .badge{background:#2f6f63;color:#fff;border-radius:10px;padding:11px;text-align:center;font-weight:800}

/* ---- ARCHITECT ---- */
.pv.architect{background:#13396b;color:#eaf2fb;
  background-image:linear-gradient(rgba(159,208,255,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(159,208,255,.10) 1px,transparent 1px);
  background-size:24px 24px;font-family:"Helvetica Neue",Arial,sans-serif}
.pv.architect .frame{border:2px solid #9fd0ff;margin:11px}
.pv.architect .tb{display:grid;grid-template-columns:1fr 170px;border:1.5px solid #9fd0ff;margin-bottom:22px}
.pv.architect .tb .m{padding:18px 20px;border-right:1.5px solid #9fd0ff}
.pv.architect .tb .firm{font-family:Consolas,monospace;font-size:10px;letter-spacing:.26em;color:#9fd0ff;text-transform:uppercase}
.pv.architect .tb .nm{font-size:30px;font-weight:300;margin:8px 0 3px}
.pv.architect .tb .role{font-family:Consolas,monospace;font-size:11px;letter-spacing:.2em;text-transform:uppercase}
.pv.architect .tb .s{display:grid;font-family:Consolas,monospace;font-size:11px}
.pv.architect .tb .s div{padding:5px 10px;border-bottom:1px solid rgba(159,208,255,.3);display:flex;justify-content:space-between;gap:6px}
.pv.architect .tb .s div:last-child{border:none}.pv.architect .tb .s .k{color:#9fd0ff;opacity:.8}
.pv.architect .stmt{font-size:16px;font-weight:300;line-height:1.6;margin-bottom:24px;max-width:60ch}
.pv.architect .stmt b{color:#ffb347}
.pv.architect h2{font-family:Consolas,monospace;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#9fd0ff;margin:0 0 12px;display:flex;gap:12px;align-items:center}
.pv.architect h2 .num{color:#ffb347}.pv.architect h2::after{content:"";flex:1;height:1px;background:rgba(159,208,255,.3)}
.pv.architect .work{display:grid;grid-template-columns:54px 1fr auto;gap:12px;padding:12px 0;border-top:1px solid rgba(159,208,255,.3);align-items:baseline}
.pv.architect .work:first-of-type{border:none}
.pv.architect .work .id{font-family:Consolas,monospace;color:#ffb347;font-size:13px}
.pv.architect .work .nm{font-size:17px;font-weight:500}
.pv.architect .work .meta{font-family:Consolas,monospace;font-size:11px;color:#9fd0ff;opacity:.85;margin-top:2px}
.pv.architect .work .yr{font-family:Consolas,monospace;font-size:12px;white-space:nowrap}
.pv.architect .cols{display:grid;grid-template-columns:1fr 1fr;gap:26px}
.pv.architect .tags span{display:inline-block;border:1px solid #9fd0ff;font-family:Consolas,monospace;font-size:12px;padding:4px 10px;margin:0 6px 6px 0;border-radius:2px}
.pv.architect .reg{display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:7px 0;border-bottom:1px solid rgba(159,208,255,.3)}
.pv.architect .reg .m{font-family:Consolas,monospace;font-size:11px;color:#9fd0ff;opacity:.85}

/* ---- ELECTRICIAN ---- */
.pv.electrician{background:#f7f7f4}
.pv.electrician .hz{height:13px;background:repeating-linear-gradient(-45deg,#ffd21e 0 20px,#16181c 20px 40px)}
.pv.electrician .head{background:#16181c;color:#fff;padding:22px 26px;display:flex;gap:18px;align-items:center}
.pv.electrician .bolt{width:56px;height:56px;border-radius:11px;background:#ffd21e;display:grid;place-items:center;flex:none}
.pv.electrician .bolt svg{width:30px;height:30px;fill:#16181c}
.pv.electrician .nm{font-size:30px;text-transform:uppercase;color:#fff}
.pv.electrician .role{color:#ffd21e;font-weight:700;font-size:15px;text-transform:uppercase;letter-spacing:.05em}
.pv.electrician .lic{font-family:Consolas,monospace;font-size:12px;color:#cfd2d8;margin-top:5px}.pv.electrician .lic b{color:#ffd21e}
.pv.electrician .ct{font-size:12px;color:#cfd2d8;margin-top:6px}
.pv.electrician h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1b1d22;margin:0 0 12px;display:flex;align-items:center;gap:9px}
.pv.electrician h2::after{content:"";flex:1;height:3px;background:repeating-linear-gradient(-45deg,#ffd21e 0 6px,#16181c 6px 12px)}
.pv.electrician .obj{background:#fffbe6;border-left:4px solid #ffd21e;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.electrician .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.pv.electrician .svc{background:#fff;border:1px solid #e6e6e1;border-left:4px solid #e0b400;border-radius:8px;padding:10px 12px}
.pv.electrician .svc .n{font-weight:700;font-size:13.5px}.pv.electrician .svc .d{font-size:12px;color:#63666e}
.pv.electrician .emerg{background:#e23b2e;color:#fff;border-radius:9px;padding:10px;text-align:center;font-weight:800;font-size:13px;margin-bottom:12px}
.pv.electrician .badge{background:#16181c;color:#ffd21e;border:2px solid #ffd21e;border-radius:9px;padding:11px;text-align:center;font-weight:800;margin-bottom:14px}
.pv.electrician .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #e6e6e1}
.pv.electrician .reg .m{font-family:Consolas,monospace;font-size:11.5px;color:#63666e}
.pv.electrician .tags span{display:inline-block;background:#fff;border:2px solid #16181c;font-size:12px;font-weight:700;padding:4px 10px;margin:0 6px 6px 0;border-radius:5px}
.pv.electrician .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- PLUMBER ---- */
.pv.plumber{background:#f6f9fb}
.pv.plumber .pipe{height:15px;background:linear-gradient(#e09b63,#c0703a 45%,#8a4e26)}
.pv.plumber .head{background:#0e2d4d;color:#fff;padding:22px 26px;display:flex;gap:18px;align-items:center}
.pv.plumber .em{width:56px;height:56px;border-radius:50%;background:#1d7fc4;border:3px solid #41b6e6;display:grid;place-items:center;flex:none}
.pv.plumber .em svg{width:30px;height:30px;fill:#fff}
.pv.plumber .nm{font-size:30px;color:#fff}
.pv.plumber .role{color:#41b6e6;font-weight:700;font-size:15px}
.pv.plumber .lic{font-family:Consolas,monospace;font-size:12px;color:#bcd6e8;margin-top:5px}.pv.plumber .lic b{color:#41b6e6}
.pv.plumber .ct{font-size:12px;color:#bcd6e8;margin-top:6px}
.pv.plumber h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#0e2d4d;margin:0 0 12px;display:flex;align-items:center;gap:9px}
.pv.plumber h2::after{content:"";flex:1;height:2px;background:#e2e9ef}
.pv.plumber .obj{background:#e8f3fb;border-left:4px solid #1d7fc4;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.plumber .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.pv.plumber .svc{background:#fff;border:1px solid #e2e9ef;border-left:4px solid #c0703a;border-radius:8px;padding:10px 12px}
.pv.plumber .svc .n{font-weight:700;font-size:13.5px}.pv.plumber .svc .d{font-size:12px;color:#5d6b78}
.pv.plumber .emerg{background:#c0703a;color:#fff;border-radius:9px;padding:10px;text-align:center;font-weight:800;font-size:13px;margin-bottom:12px}
.pv.plumber .badge{background:#0e2d4d;color:#41b6e6;border:2px solid #41b6e6;border-radius:9px;padding:11px;text-align:center;font-weight:800;margin-bottom:14px}
.pv.plumber .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #e2e9ef}
.pv.plumber .reg .m{font-family:Consolas,monospace;font-size:11.5px;color:#5d6b78}
.pv.plumber .tags span{display:inline-block;background:#fff;border:2px solid #0e2d4d;color:#0e2d4d;font-size:12px;font-weight:700;padding:4px 10px;margin:0 6px 6px 0;border-radius:5px}
.pv.plumber .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- RETAIL ---- */
.pv.retail .aw{height:22px;background:repeating-linear-gradient(90deg,#ff6b5e 0 28px,#fff 28px 56px);border-bottom:3px solid #e8503f}
.pv.retail .head{display:flex;gap:18px;align-items:center;padding:22px 26px;border-bottom:1px solid #ececef}
.pv.retail .badgec{width:74px;height:74px;border-radius:50%;background:linear-gradient(135deg,#2bb3a3,#1f3a5f);display:grid;place-items:center;color:#fff;font-size:26px;font-weight:700;flex:none}
.pv.retail .nm{font-size:27px;color:#1f3a5f}
.pv.retail .want{display:inline-block;background:#ff6b5e;color:#fff;font-size:12px;font-weight:700;padding:3px 11px;border-radius:999px;margin-top:5px}
.pv.retail .ct{font-size:12.5px;color:#6c6f78;margin-top:8px}
.pv.retail h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1f3a5f;margin:0 0 11px;display:flex;align-items:center;gap:8px}
.pv.retail h2::after{content:"";flex:1;height:2px;background:#ececef}
.pv.retail .obj{background:#fff8f4;border-left:4px solid #ff6b5e;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.retail .tags{display:flex;flex-wrap:wrap;gap:7px}
.pv.retail .tags span{background:#fff;border:1.5px solid #2bb3a3;color:#1d7d72;font-size:12.5px;font-weight:600;padding:5px 11px;border-radius:999px}
.pv.retail .item{padding:10px 0;border-bottom:1px solid #ececef}.pv.retail .item:last-child{border:none}
.pv.retail .item .role2{font-weight:700;font-size:15px;color:#1f3a5f}.pv.retail .item .org{color:#e8503f;font-weight:600;font-size:13px}
.pv.retail .item .yr{color:#a7abb4;font-size:12px}.pv.retail .item p{color:#6c6f78;font-size:13.5px;margin-top:3px}
.pv.retail .avail{background:#fff8f4;border:1px solid #f4ddd4;border-radius:10px;padding:13px 15px}
.pv.retail .avail .hrs{font-size:13px;color:#6c6f78;margin-top:6px}

/* ---- FAST FOOD ---- */
.pv.fastfood{background:#fff}
.pv.fastfood .board{background:#1c1a17;color:#fff;padding:22px 26px;border-bottom:5px solid #ffc425}
.pv.fastfood .serv{color:#ffc425;font-family:Consolas,monospace;font-size:12px;letter-spacing:.2em;text-transform:uppercase;display:flex;align-items:center;gap:8px}
.pv.fastfood .serv .d{width:9px;height:9px;border-radius:50%;background:#3aa655}
.pv.fastfood .nm{font-family:"Arial Black",Arial;font-size:36px;text-transform:uppercase;margin:8px 0 3px}
.pv.fastfood .nm em{color:#ffc425;font-style:normal}
.pv.fastfood .role{color:#ffc425;font-weight:700;font-size:16px}
.pv.fastfood .ct{font-size:12px;color:#ddd;margin-top:8px}
.pv.fastfood .combo{background:#ffc425;border-radius:12px;padding:16px 18px;margin:16px 0;border:3px solid #e8a900}
.pv.fastfood .combo .ch{font-family:"Arial Black",Arial;text-transform:uppercase;color:#d2231f;font-size:19px}
.pv.fastfood .combo .items{margin-top:11px;display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.pv.fastfood .combo .it{background:#fff;border-radius:8px;padding:10px;border:2px solid #e8a900;font-weight:800;color:#a8160f;font-size:13px}
.pv.fastfood h2{font-family:"Arial Black",Arial;text-transform:uppercase;font-size:15px;color:#d2231f;margin:0 0 12px;padding-bottom:7px;border-bottom:2px dashed #e7ddc8}
.pv.fastfood .item{padding:9px 0;border-bottom:1px solid #efe7d6}.pv.fastfood .item:last-child{border:none}
.pv.fastfood .item .role2{font-weight:800;font-size:15px}.pv.fastfood .item .org{color:#a8160f;font-weight:600;font-size:13px}
.pv.fastfood .item .yr{color:#a39d93;font-size:12px}.pv.fastfood .item p{color:#6f6a62;font-size:13px;margin-top:2px}
.pv.fastfood .hours .hr{display:flex;justify-content:space-between;font-family:Consolas,monospace;font-size:13px;padding:5px 0;border-bottom:1px dotted #ddd3bf}
.pv.fastfood .hours .hr .t{color:#3aa655;font-weight:700}
.pv.fastfood .tags{display:flex;flex-wrap:wrap;gap:7px}
.pv.fastfood .tags span{background:#fffbe9;border:2px solid #e8a900;color:#e8a900;font-size:12.5px;font-weight:700;padding:4px 11px;border-radius:6px}
.pv.fastfood .cols{display:grid;grid-template-columns:1fr 1fr;gap:20px}

/* ---- NURSE ---- */
.pv.nurse{background:#f3f8f8}
.pv.nurse .head{background:linear-gradient(135deg,#0e7c7b,#0b6160);color:#fff;padding:0 0 18px}
.pv.nurse .ekg{height:44px;width:100%;display:block}.pv.nurse .ekg path{fill:none;stroke:#8ff0e6;stroke-width:2}
.pv.nurse .hd{display:flex;gap:15px;align-items:center;padding:4px 26px 0}
.pv.nurse .cross{width:50px;height:50px;border-radius:12px;background:#fff;color:#0e7c7b;display:grid;place-items:center;flex:none;font-size:26px;font-weight:900}
.pv.nurse .nm{font-size:27px;color:#fff}.pv.nurse .role{color:#bdeae8;font-weight:700;font-size:14px}
.pv.nurse .lic{font-family:Consolas,monospace;font-size:12px;color:#e3f5f4;margin-top:4px}
.pv.nurse .ct{font-size:12px;color:#cdeceb;margin-top:5px}
.pv.nurse h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#0b6160;margin:0 0 12px;display:flex;align-items:center;gap:8px}
.pv.nurse h2::after{content:"";flex:1;height:2px;background:#d6e8e7}
.pv.nurse .obj{background:#e7f3f2;border-left:4px solid #0e7c7b;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.nurse .vitals{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}
.pv.nurse .vit{background:#fff;border:1px solid #d6e8e7;border-radius:9px;padding:11px;text-align:center}
.pv.nurse .vit .n{font-size:18px;font-weight:800;color:#0e7c7b}.pv.nurse .vit .l{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#6a8b8a;margin-top:3px}
.pv.nurse .tags span{background:#e7f3f2;border:1px solid #0e7c7b;color:#0b6160;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.nurse .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d6e8e7}.pv.nurse .reg .m{font-family:Consolas,monospace;font-size:11.5px;color:#6a8b8a}
.pv.nurse .item{padding:10px 0;border-bottom:1px solid #e2eeed}.pv.nurse .item:last-child{border:none}
.pv.nurse .item .role2{font-weight:700;font-size:15px;color:#0b3f3e}.pv.nurse .item .org{color:#0e7c7b;font-weight:600;font-size:13px}.pv.nurse .item .yr{color:#9ab3b2;font-size:12px}.pv.nurse .item p{color:#5f7c7b;font-size:13.5px;margin-top:3px}
.pv.nurse .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- TEACHER ---- */
.pv.teacher{background:#fbfaf4}
.pv.teacher .board{background:#2f4a3f;color:#f4f1e8;padding:24px 28px 28px;border-bottom:10px solid #b07a3c;position:relative;font-family:"Comic Sans MS","Segoe Print",cursive}
.pv.teacher .board::after{content:"🍎";position:absolute;right:24px;bottom:-20px;font-size:30px}
.pv.teacher .nm{font-size:29px;color:#fff}.pv.teacher .role{color:#cfe0d6;font-size:15px}
.pv.teacher .ct{font-size:12.5px;color:#b7cabf;margin-top:8px}
.pv.teacher .px{background-image:repeating-linear-gradient(#fbfaf4 0 29px,#e7e3d3 29px 30px);background-attachment:local}
.pv.teacher h2{font-family:"Comic Sans MS",cursive;font-size:15px;color:#b07a3c;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.teacher h2::before{content:"★";color:#e0a73c}
.pv.teacher .obj{background:#fff;border:1px solid #e7e3d3;border-left:4px solid #2f4a3f;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14.5px;font-style:italic}
.pv.teacher .tags span{background:#eef3ef;border:1px solid #2f4a3f;color:#2f4a3f;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:6px}
.pv.teacher .item{padding:10px 0;border-bottom:1px dashed #d8d3c0}.pv.teacher .item:last-child{border:none}
.pv.teacher .item .role2{font-weight:700;font-size:15px;color:#2f4a3f}.pv.teacher .item .org{color:#b07a3c;font-weight:600;font-size:13px}.pv.teacher .item .yr{color:#a59f88;font-size:12px}.pv.teacher .item p{color:#5f6b62;font-size:13.5px;margin-top:3px}
.pv.teacher .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px dashed #d8d3c0}.pv.teacher .reg .m{font-style:italic;color:#a59f88;font-size:12.5px}
.pv.teacher .quote{background:#fff;border:1px solid #e7e3d3;border-radius:10px;padding:11px 14px;margin-bottom:9px;font-style:italic;color:#4a564d;font-size:13.5px}
.pv.teacher .quote .who{display:block;font-style:normal;font-size:12px;color:#b07a3c;margin-top:5px;font-weight:600}

/* ---- DEVELOPER ---- */
.pv.developer{background:#0d1117;color:#e6edf3;font-family:Consolas,"Cascadia Mono",monospace}
.pv.developer .bar{background:#161b22;padding:9px 14px;display:flex;align-items:center;gap:7px;border-bottom:1px solid #30363d}
.pv.developer .bar i{width:11px;height:11px;border-radius:50%}.pv.developer .bar i:nth-child(1){background:#ff5f56}.pv.developer .bar i:nth-child(2){background:#ffbd2e}.pv.developer .bar i:nth-child(3){background:#27c93f}
.pv.developer .bar .fn{margin-left:10px;color:#8b949e;font-size:12px}
.pv.developer .px{padding:22px 24px}
.pv.developer .nm{font-size:25px;color:#e6edf3;font-family:"Segoe UI",sans-serif;font-weight:700}
.pv.developer .role{color:#58a6ff;font-size:14px}.pv.developer .ct{font-size:12px;color:#8b949e;margin-top:6px}
.pv.developer .comment{color:#8b949e;font-size:13.5px;margin:16px 0;white-space:pre-wrap}.pv.developer .comment b{color:#7ee787;font-weight:400}
.pv.developer h2{font-size:13px;color:#ff7b72;margin:18px 0 10px}.pv.developer h2::before{content:"## ";color:#8b949e}
.pv.developer .tags span{background:#161b22;border:1px solid #30363d;color:#79c0ff;font-size:12.5px;padding:4px 10px;margin:0 6px 6px 0;display:inline-block;border-radius:6px}
.pv.developer .repo{border:1px solid #30363d;border-radius:8px;padding:12px 14px;margin-bottom:9px;background:#161b22}
.pv.developer .repo .n{color:#58a6ff;font-weight:700;font-size:14px}.pv.developer .repo .m{color:#8b949e;font-size:12px;margin-top:2px}.pv.developer .repo .d{color:#c9d1d9;font-size:13px;margin-top:5px}
.pv.developer .commit{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid #21262d;font-size:13px;align-items:baseline}
.pv.developer .commit .h{color:#d2a8ff}.pv.developer .commit .role2{color:#e6edf3;font-weight:600}.pv.developer .commit .org{color:#7ee787;font-size:12.5px}.pv.developer .commit .yr{color:#8b949e;font-size:12px;margin-left:auto;white-space:nowrap}.pv.developer .commit p{color:#8b949e;font-size:12.5px;margin-top:2px}
.pv.developer .graph{display:flex;flex-wrap:wrap;gap:3px;margin:6px 0 4px;max-width:430px}
.pv.developer .graph i{width:11px;height:11px;border-radius:2px;background:#161b22}
.pv.developer .graph i.l1{background:#0e4429}.pv.developer .graph i.l2{background:#006d32}.pv.developer .graph i.l3{background:#26a641}.pv.developer .graph i.l4{background:#39d353}

/* ---- REAL ESTATE ---- */
.pv.realestate{background:#f5f3ee}
.pv.realestate .sign{background:#13294b;color:#fff;padding:22px 26px;position:relative;border-bottom:4px solid #c9a24a}
.pv.realestate .rider{position:absolute;top:14px;right:18px;background:#c9a24a;color:#13294b;font-weight:800;font-size:12px;letter-spacing:.1em;padding:4px 12px;border-radius:3px;transform:rotate(3deg)}
.pv.realestate .nm{font-size:29px;color:#fff}.pv.realestate .role{color:#c9a24a;font-weight:700;font-size:14px}
.pv.realestate .lic{font-size:12px;color:#b9c4d6;margin-top:4px;font-family:Consolas,monospace}.pv.realestate .ct{font-size:12px;color:#cfd7e4;margin-top:6px}
.pv.realestate .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:#e0dcd0;border-bottom:1px solid #e0dcd0}
.pv.realestate .stat{background:#fff;padding:15px;text-align:center}
.pv.realestate .stat .n{font-size:23px;font-weight:800;color:#13294b}.pv.realestate .stat .l{font-size:10px;text-transform:uppercase;letter-spacing:.07em;color:#8a8474;margin-top:3px}
.pv.realestate h2{font-size:12px;letter-spacing:.13em;text-transform:uppercase;color:#13294b;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.realestate h2::before{content:"";width:12px;height:12px;background:#c9a24a;border-radius:2px}.pv.realestate h2::after{content:"";flex:1;height:2px;background:#e0dcd0}
.pv.realestate .obj{background:#fff;border:1px solid #e6e2d8;border-left:4px solid #c9a24a;padding:13px 16px;border-radius:0 9px 9px 0;font-size:14.5px;font-style:italic}
.pv.realestate .tags span{background:#13294b;color:#fff;font-size:12px;font-weight:600;padding:4px 11px;border-radius:5px}
.pv.realestate .tags.gold span{background:#f3edda;color:#8a6d2a;border:1px solid #d9c79a}
.pv.realestate .item{padding:10px 0;border-bottom:1px solid #e6e2d8}.pv.realestate .item:last-child{border:none}
.pv.realestate .item .role2{font-weight:700;font-size:15px;color:#13294b}.pv.realestate .item .org{color:#c9a24a;font-weight:600;font-size:13px}.pv.realestate .item .yr{color:#a8a290;font-size:12px}.pv.realestate .item p{color:#6b6657;font-size:13.5px;margin-top:3px}
.pv.realestate .cta{background:#13294b;color:#fff;border-radius:10px;padding:14px;text-align:center;font-weight:700;margin-top:8px}.pv.realestate .cta small{display:block;font-weight:400;color:#c9a24a;font-size:12px;margin-top:3px}

/* ---- OFFICE ---- */
.pv.office{background:#eee9df}
.pv.office .tabwrap{background:#e3d7bd;padding:14px 0 0}
.pv.office .tab2{background:#d8c39a;display:inline-block;margin-left:26px;padding:7px 22px;border-radius:8px 8px 0 0;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#5a4a28}
.pv.office .folder{background:#f7f3ea;border-top:3px solid #d8c39a;padding:24px 28px}
.pv.office .nm{font-size:27px;color:#2a2a30}.pv.office .role{color:#7a6a44;font-weight:700;font-size:14px}.pv.office .ct{font-size:12.5px;color:#6c6657;margin-top:8px}
.pv.office h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#5a4a28;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.office h2::after{content:"";flex:1;height:2px;background:#e6dcc6}
.pv.office .obj{background:#fff;border:1px solid #e6dcc6;border-left:4px solid #b89a5e;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.office .tags span{background:#fff;border:1px solid #b89a5e;color:#6a5828;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:6px}
.pv.office .item{padding:10px 0;border-bottom:1px solid #e6dcc6}.pv.office .item:last-child{border:none}
.pv.office .item .role2{font-weight:700;font-size:15px;color:#2a2a30}.pv.office .item .org{color:#7a6a44;font-weight:600;font-size:13px}.pv.office .item .yr{color:#a89e84;font-size:12px}.pv.office .item p{color:#6c6657;font-size:13.5px;margin-top:3px}
.pv.office .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #e6dcc6}.pv.office .reg .m{color:#a89e84;font-size:12.5px}
.pv.office .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- DRIVER ---- */
.pv.driver{background:#22252a}
.pv.driver .sign{background:#1f6b3a;color:#fff;border:4px solid #fff;border-radius:12px;margin:16px;padding:20px 24px;position:relative}
.pv.driver .cdl{position:absolute;top:14px;right:16px;background:#ffd21e;color:#1c1c1c;font-weight:800;font-size:12px;padding:5px 11px;border-radius:6px;border:2px solid #1c1c1c}
.pv.driver .nm{font-size:29px;color:#fff}.pv.driver .role{color:#bfe6cc;font-weight:700;font-size:15px}.pv.driver .ct{font-size:12px;color:#cfe6d8;margin-top:8px}
.pv.driver .px{background:#f4f5f3;border-radius:12px;margin:0 16px 16px;padding:22px 24px}
.pv.driver .dash{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}
.pv.driver .gauge{background:#1c1c1c;color:#ffd21e;border-radius:9px;padding:13px;text-align:center;font-family:Consolas,monospace}
.pv.driver .gauge .n{font-size:19px;font-weight:800}.pv.driver .gauge .l{font-size:10px;color:#9a9a8a;text-transform:uppercase;letter-spacing:.06em;margin-top:3px}
.pv.driver h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1f6b3a;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.driver h2::after{content:"";flex:1;height:3px;background:repeating-linear-gradient(90deg,#ffd21e 0 14px,transparent 14px 28px)}
.pv.driver .obj{background:#eef5f0;border-left:4px solid #1f6b3a;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.driver .tags span{background:#fff;border:2px solid #1f6b3a;color:#1f6b3a;font-size:12.5px;font-weight:700;padding:4px 10px;border-radius:5px}
.pv.driver .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #e0e3df}.pv.driver .reg .m{font-family:Consolas,monospace;color:#7a8278;font-size:11.5px}
.pv.driver .item{padding:10px 0;border-bottom:1px solid #e0e3df}.pv.driver .item:last-child{border:none}
.pv.driver .item .role2{font-weight:700;font-size:15px;color:#1c1c1c}.pv.driver .item .org{color:#1f6b3a;font-weight:600;font-size:13px}.pv.driver .item .yr{color:#9aa098;font-size:12px}.pv.driver .item p{color:#5f665d;font-size:13.5px;margin-top:3px}

/* ---- MECHANIC ---- */
.pv.mechanic{background:#e9eaec}
.pv.mechanic .head{background:#1c1f24;color:#fff;padding:22px 26px;border-bottom:5px solid #ff6a1a;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.03) 0 10px,transparent 10px 20px)}
.pv.mechanic .nm{font-size:29px;color:#fff;text-transform:uppercase}.pv.mechanic .nm .gear{color:#ff6a1a}
.pv.mechanic .role{color:#ff8c4d;font-weight:700;font-size:15px}.pv.mechanic .ct{font-size:12px;color:#c3c6cc;margin-top:8px}
.pv.mechanic h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1c1f24;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.mechanic h2::before{content:"⬡";color:#ff6a1a}.pv.mechanic h2::after{content:"";flex:1;height:2px;background:#d3d5d8}
.pv.mechanic .obj{background:#fff;border:1px solid #d3d5d8;border-left:4px solid #ff6a1a;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.mechanic .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.pv.mechanic .svc{background:#fff;border:1px solid #d3d5d8;border-left:4px solid #1c1f24;border-radius:8px;padding:10px 12px}.pv.mechanic .svc .n{font-weight:700;font-size:13.5px}.pv.mechanic .svc .d{font-size:12px;color:#666}
.pv.mechanic .tags span{background:#1c1f24;color:#fff;font-size:12px;font-weight:700;padding:4px 10px;border-radius:5px}
.pv.mechanic .badge{background:#fff;border:2px solid #ff6a1a;color:#c44a0e;border-radius:9px;padding:11px;text-align:center;font-weight:800;margin-bottom:14px}
.pv.mechanic .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d3d5d8}.pv.mechanic .reg .m{font-family:Consolas,monospace;color:#777;font-size:11.5px}
.pv.mechanic .item{padding:10px 0;border-bottom:1px solid #d3d5d8}.pv.mechanic .item:last-child{border:none}
.pv.mechanic .item .role2{font-weight:700;font-size:15px;color:#1c1f24}.pv.mechanic .item .org{color:#ff6a1a;font-weight:600;font-size:13px}.pv.mechanic .item .yr{color:#9a9ca0;font-size:12px}.pv.mechanic .item p{color:#5f6166;font-size:13.5px;margin-top:3px}
.pv.mechanic .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- STYLIST ---- */
.pv.stylist{background:#f7f1ee}
.pv.stylist .head{background:#2b2622;color:#fff;padding:26px 28px;text-align:center;position:relative}
.pv.stylist .pole{position:absolute;left:0;top:0;bottom:0;width:8px;background:repeating-linear-gradient(135deg,#c98b8b 0 8px,#fff 8px 16px,#7fa6b0 16px 24px)}
.pv.stylist .nm{font-size:29px;color:#fff;font-family:Georgia,serif}.pv.stylist .role{color:#d8a7a7;font-size:13px;letter-spacing:.18em;text-transform:uppercase;margin-top:6px}.pv.stylist .ct{font-size:12px;color:#c9c2bc;margin-top:8px}
.pv.stylist h2{text-align:center;font-family:Georgia,serif;font-size:16px;color:#a8743c;letter-spacing:.06em;margin:0 0 14px}.pv.stylist h2::before,.pv.stylist h2::after{content:"—";color:#d8a7a7;margin:0 8px}
.pv.stylist .obj{text-align:center;font-style:italic;color:#6a615a;font-size:14.5px;max-width:46ch;margin:0 auto 6px}
.pv.stylist .menu{margin-bottom:12px}.pv.stylist .menu .l{display:flex;align-items:baseline;gap:8px}
.pv.stylist .menu .n{font-weight:600;font-size:15.5px;color:#2b2622;font-family:Georgia,serif;white-space:nowrap}
.pv.stylist .menu .dots{flex:1;border-bottom:1px dotted #cdbfb5;transform:translateY(-4px)}.pv.stylist .menu .pr{color:#a8743c;font-weight:600;white-space:nowrap}.pv.stylist .menu .d{font-size:12.5px;color:#8a7f76;font-style:italic}
.pv.stylist .tags{display:flex;flex-wrap:wrap;gap:7px;justify-content:center}.pv.stylist .tags span{background:#f3e3e3;border:1px solid #d8a7a7;color:#a05a5a;font-size:12.5px;padding:4px 12px;border-radius:999px}
.pv.stylist .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px dotted #cdbfb5}.pv.stylist .reg .m{font-style:italic;color:#a89e94;font-size:12.5px}
.pv.stylist .item{padding:9px 0;border-bottom:1px dotted #cdbfb5}.pv.stylist .item:last-child{border:none}.pv.stylist .item .role2{font-weight:700;font-size:15px;color:#2b2622}.pv.stylist .item .org{color:#a8743c;font-weight:600;font-size:13px}.pv.stylist .item .yr{color:#a89e94;font-size:12px}
.pv.stylist .cta{background:#2b2622;color:#fff;border-radius:10px;padding:13px;text-align:center;font-weight:600;margin-top:6px}.pv.stylist .cta small{display:block;color:#d8a7a7;font-size:12px;margin-top:3px}

/* ---- WAREHOUSE ---- */
.pv.warehouse{background:#efe9df}
.pv.warehouse .label{background:#fff;border:2px solid #1c1c1c;margin:14px}
.pv.warehouse .lh{background:#1c1c1c;color:#fff;padding:9px 16px;display:flex;justify-content:space-between;align-items:center;font-family:Consolas,monospace;font-size:11px;letter-spacing:.1em}
.pv.warehouse .lh .pri{background:#ffcf33;color:#1c1c1c;font-weight:800;padding:2px 8px;border-radius:3px}
.pv.warehouse .lb{padding:16px 20px}
.pv.warehouse .shipto{font-family:Consolas,monospace;font-size:11px;color:#777;text-transform:uppercase;letter-spacing:.1em}
.pv.warehouse .nm{font-size:27px;color:#1c1c1c;margin-top:2px}.pv.warehouse .role{color:#b5701a;font-weight:700;font-size:14px}.pv.warehouse .ct{font-size:12px;color:#666;margin-top:6px}
.pv.warehouse .barcode{height:40px;margin:13px 0 4px;background:repeating-linear-gradient(90deg,#1c1c1c 0 2px,#fff 2px 3px,#1c1c1c 3px 5px,#fff 5px 8px,#1c1c1c 8px 9px,#fff 9px 12px)}
.pv.warehouse .barnum{font-family:Consolas,monospace;font-size:11px;color:#444;letter-spacing:3px;text-align:center}
.pv.warehouse .px{padding:4px 22px 22px}
.pv.warehouse h2{font-family:Consolas,monospace;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#1c1c1c;margin:18px 0 11px;display:flex;align-items:center;gap:8px}.pv.warehouse h2::before{content:"▣";color:#b5701a}.pv.warehouse h2::after{content:"";flex:1;height:1px;background:#cfc4ad}
.pv.warehouse .obj{background:#faf6ee;border:1px solid #e2d8c4;border-left:4px solid #b5701a;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.warehouse .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.pv.warehouse .svc{background:#1c1c1c;color:#ffcf33;border-radius:8px;padding:12px;text-align:center;font-family:Consolas,monospace}.pv.warehouse .svc .n{font-size:18px;font-weight:800}.pv.warehouse .svc .d{font-size:10px;color:#bbb;text-transform:uppercase;letter-spacing:.06em;margin-top:3px}
.pv.warehouse .tags span{background:#fff;border:1.5px solid #1c1c1c;color:#1c1c1c;font-size:12px;font-weight:700;padding:4px 10px;border-radius:4px}
.pv.warehouse .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #e2d8c4}.pv.warehouse .reg .m{font-family:Consolas,monospace;color:#888;font-size:11.5px}
.pv.warehouse .item{padding:10px 0;border-bottom:1px solid #e2d8c4}.pv.warehouse .item:last-child{border:none}.pv.warehouse .item .role2{font-weight:700;font-size:15px}.pv.warehouse .item .org{color:#b5701a;font-weight:600;font-size:13px}.pv.warehouse .item .yr{color:#a89e88;font-size:12px}.pv.warehouse .item p{color:#666;font-size:13px;margin-top:3px}

/* ---- ACCOUNTANT ---- */
.pv.accountant{background:#f4f6f1}
.pv.accountant .head{background:#1b5e3f;color:#fff;padding:24px 28px;border-bottom:3px double #cdbf8a}
.pv.accountant .nm{font-size:29px;color:#fff}.pv.accountant .role{color:#bfe0cd;font-weight:700;font-size:14px}
.pv.accountant .lic{font-family:Consolas,monospace;font-size:12px;color:#dcefe4;margin-top:4px}.pv.accountant .lic b{color:#e9d9a0}.pv.accountant .ct{font-size:12px;color:#cfe6d9;margin-top:6px}
.pv.accountant .px{background-image:repeating-linear-gradient(#fbfdfb 0 28px,#e6efe7 28px 29px);background-attachment:local}
.pv.accountant h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1b5e3f;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.accountant h2::before{content:"$";color:#1b5e3f;font-weight:800}.pv.accountant h2::after{content:"";flex:1;height:2px;background:#cfe0d4}
.pv.accountant .obj{background:#fff;border:1px solid #d6e3d9;border-left:4px solid #1b5e3f;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.accountant .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.pv.accountant .svc{background:#fff;border:1px solid #d6e3d9;border-left:4px solid #b89a3e;border-radius:8px;padding:10px 12px}.pv.accountant .svc .n{font-weight:700;font-size:13.5px}.pv.accountant .svc .d{font-size:12px;color:#5f6b62}
.pv.accountant .tags span{background:#eef4ef;border:1px solid #1b5e3f;color:#1b5e3f;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:6px}
.pv.accountant .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d6e3d9}.pv.accountant .reg .m{font-family:Consolas,monospace;color:#8a978c;font-size:11.5px}
.pv.accountant .item{padding:10px 0;border-bottom:1px solid #d6e3d9}.pv.accountant .item:last-child{border:none}.pv.accountant .item .role2{font-weight:700;font-size:15px;color:#13402b}.pv.accountant .item .org{color:#1b5e3f;font-weight:600;font-size:13px}.pv.accountant .item .yr{color:#9ab0a2;font-size:12px}.pv.accountant .item p{color:#5f6b62;font-size:13.5px;margin-top:3px}
.pv.accountant .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- CAREGIVER ---- */
.pv.caregiver{background:#fdf6f1}
.pv.caregiver .head{background:linear-gradient(135deg,#e69a86,#d97e68);color:#fff;padding:24px 28px;display:flex;gap:16px;align-items:center}
.pv.caregiver .heart{width:54px;height:54px;border-radius:50%;background:#fff;color:#d97e68;display:grid;place-items:center;flex:none;font-size:26px}
.pv.caregiver .nm{font-size:27px;color:#fff}.pv.caregiver .role{color:#ffe6dd;font-weight:700;font-size:14px}.pv.caregiver .ct{font-size:12px;color:#ffeae3;margin-top:6px}
.pv.caregiver h2{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#b85f49;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.caregiver h2::before{content:"♥";color:#e69a86}.pv.caregiver h2::after{content:"";flex:1;height:2px;background:#f0ddd4}
.pv.caregiver .obj{background:#fdeee7;border-left:4px solid #d97e68;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.caregiver .tags span{background:#fdeee7;border:1px solid #e09c89;color:#b85f49;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.caregiver .tags.teal span{background:#e7f4f2;border-color:#4fa8a0;color:#2e7a73}
.pv.caregiver .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #f0ddd4}.pv.caregiver .reg .m{color:#a98c82;font-size:12.5px}
.pv.caregiver .item{padding:10px 0;border-bottom:1px solid #f0ddd4}.pv.caregiver .item:last-child{border:none}
.pv.caregiver .item .role2{font-weight:700;font-size:15px;color:#7a4438}.pv.caregiver .item .org{color:#d97e68;font-weight:600;font-size:13px}.pv.caregiver .item .yr{color:#bba79f;font-size:12px}.pv.caregiver .item p{color:#7a6a63;font-size:13.5px;margin-top:3px}
.pv.caregiver .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- HVAC ---- */
.pv.hvac{background:#eef2f5}
.pv.hvac .head{background:linear-gradient(135deg,#22303d,#1a2630);color:#fff;padding:22px 26px;display:flex;gap:18px;align-items:center}
.pv.hvac .dial{width:74px;height:74px;flex:none}
.pv.hvac .nm{font-size:26px;color:#fff}.pv.hvac .role{color:#7fc4e8;font-weight:700;font-size:14px}
.pv.hvac .lic{font-family:Consolas,monospace;font-size:12px;color:#cdd9e2;margin-top:4px}.pv.hvac .lic b{color:#ffae7a}.pv.hvac .ct{font-size:12px;color:#bcc8d2;margin-top:5px}
.pv.hvac h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#22303d;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.hvac h2::after{content:"";flex:1;height:2px;background:linear-gradient(90deg,#2b7fb8,#e8702a)}
.pv.hvac .obj{background:#e9f1f6;border-left:4px solid #2b7fb8;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.hvac .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.pv.hvac .svc{background:#fff;border:1px solid #dbe3ea;border-left:4px solid #e8702a;border-radius:8px;padding:10px 12px}.pv.hvac .svc .n{font-weight:700;font-size:13.5px}.pv.hvac .svc .d{font-size:12px;color:#5f6b75}
.pv.hvac .tags span{background:#fff;border:1.5px solid #2b7fb8;color:#1f6491;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:5px}
.pv.hvac .emerg{background:#e8702a;color:#fff;border-radius:9px;padding:10px;text-align:center;font-weight:800;font-size:13px;margin-bottom:12px}
.pv.hvac .badge{background:#22303d;color:#7fc4e8;border:2px solid #7fc4e8;border-radius:9px;padding:11px;text-align:center;font-weight:800;margin-bottom:14px}
.pv.hvac .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #dbe3ea}.pv.hvac .reg .m{font-family:Consolas,monospace;color:#7a8690;font-size:11.5px}
.pv.hvac .item{padding:10px 0;border-bottom:1px solid #dbe3ea}.pv.hvac .item:last-child{border:none}
.pv.hvac .item .role2{font-weight:700;font-size:15px;color:#22303d}.pv.hvac .item .org{color:#2b7fb8;font-weight:600;font-size:13px}.pv.hvac .item .yr{color:#9aa6b0;font-size:12px}.pv.hvac .item p{color:#5f6b75;font-size:13.5px;margin-top:3px}
.pv.hvac .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- LANDSCAPER ---- */
.pv.landscaper{background:#f3efe2}
.pv.landscaper .packet{margin:14px;border:2px solid #3f7d3a;background:#fbf7ee}
.pv.landscaper .band{background:#3f7d3a;color:#fdf8e8;padding:8px 0;text-align:center;font-family:Georgia,serif;font-size:12px;letter-spacing:.28em;text-transform:uppercase}
.pv.landscaper .ph{text-align:center;padding:20px 24px 16px;border-bottom:2px dashed #c9bd9b;background:linear-gradient(#eef4e8,#fbf7ee)}
.pv.landscaper .est{font-family:Georgia,serif;font-size:10px;letter-spacing:.28em;text-transform:uppercase;color:#7a8a52}
.pv.landscaper .nm{font-family:Georgia,serif;font-size:31px;color:#2f5e2c;margin:4px 0}.pv.landscaper .role{font-style:italic;color:#5f7a45;font-size:14px}.pv.landscaper .ct{font-size:12px;color:#6f7a5a;margin-top:8px}
.pv.landscaper .px{padding:20px 24px}
.pv.landscaper h2{font-family:Georgia,serif;font-size:14px;color:#3f7d3a;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.landscaper h2::before{content:"❧";color:#7a8a52}.pv.landscaper h2::after{content:"";flex:1;height:1px;background:#cdbf9b}
.pv.landscaper .obj{background:#eef4e8;border-left:4px solid #3f7d3a;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px;font-style:italic}
.pv.landscaper .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.pv.landscaper .svc{background:#fff;border:1px solid #ddd3b8;border-left:4px solid #3f7d3a;border-radius:8px;padding:10px 12px}.pv.landscaper .svc .n{font-weight:700;font-size:13.5px;color:#2f5e2c}.pv.landscaper .svc .d{font-size:12px;color:#6f7a5a}
.pv.landscaper .tags span{background:#eef4e8;border:1px solid #3f7d3a;color:#2f5e2c;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.landscaper .badge{background:#3f7d3a;color:#fff;border-radius:9px;padding:11px;text-align:center;font-weight:800;margin-bottom:14px}
.pv.landscaper .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px dashed #cdbf9b}.pv.landscaper .reg .m{font-style:italic;color:#9a9376;font-size:12.5px}
.pv.landscaper .item{padding:10px 0;border-bottom:1px dashed #cdbf9b}.pv.landscaper .item:last-child{border:none}
.pv.landscaper .item .role2{font-weight:700;font-size:15px;color:#2f5e2c}.pv.landscaper .item .org{color:#5f7a45;font-weight:600;font-size:13px}.pv.landscaper .item .yr{color:#a39c80;font-size:12px}.pv.landscaper .item p{color:#6f7a5a;font-size:13.5px;margin-top:3px}
.pv.landscaper .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- WELDER ---- */
.pv.welder{background:#e6e7e9}
.pv.welder .head{background:#23262b;color:#fff;padding:22px 26px;display:flex;gap:16px;align-items:center}
.pv.welder .mask{width:54px;height:54px;border-radius:12px;background:#ff7a2e;flex:none;display:grid;place-items:center;box-shadow:0 0 16px rgba(255,122,46,.45)}
.pv.welder .mask svg{width:30px;height:30px;fill:#23262b}
.pv.welder .seam{height:6px;background:repeating-linear-gradient(90deg,#ff7a2e 0 9px,#ffb070 9px 12px,#ff7a2e 12px 18px);box-shadow:0 0 14px rgba(255,122,46,.6)}
.pv.welder .nm{font-size:28px;color:#fff;text-transform:uppercase;letter-spacing:.02em}.pv.welder .role{color:#ff9a52;font-weight:700;font-size:14px}.pv.welder .ct{font-size:12px;color:#c3c6cc;margin-top:8px}
.pv.welder h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#23262b;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.welder h2::before{content:"✦";color:#ff7a2e}.pv.welder h2::after{content:"";flex:1;height:2px;background:#d2d4d7}
.pv.welder .obj{background:#fff;border:1px solid #d2d4d7;border-left:4px solid #ff7a2e;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.welder .tags span{background:#23262b;color:#ffb98c;font-size:12px;font-weight:700;padding:4px 10px;border-radius:4px}
.pv.welder .badge{background:#fff;border:2px solid #ff7a2e;color:#c4530e;border-radius:9px;padding:11px;text-align:center;font-weight:800;margin-bottom:14px}
.pv.welder .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d2d4d7}.pv.welder .reg .m{font-family:Consolas,monospace;color:#777;font-size:11.5px}
.pv.welder .item{padding:10px 0;border-bottom:1px solid #d2d4d7}.pv.welder .item:last-child{border:none}
.pv.welder .item .role2{font-weight:700;font-size:15px;color:#23262b}.pv.welder .item .org{color:#ff7a2e;font-weight:600;font-size:13px}.pv.welder .item .yr{color:#9a9ca0;font-size:12px}.pv.welder .item p{color:#5f6166;font-size:13.5px;margin-top:3px}
.pv.welder .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- BARTENDER ---- */
.pv.bartender{background:#f1ece1}
.pv.bartender .head{background:#1f3b39;color:#fff;padding:24px 26px;text-align:center}
.pv.bartender .ring{width:46px;height:46px;border:3px solid #c79a3e;border-radius:50%;margin:0 auto 10px;display:grid;place-items:center;font-size:20px}
.pv.bartender .nm{font-family:Georgia,serif;font-size:27px;color:#fff}.pv.bartender .role{color:#d8b56a;font-size:13px;letter-spacing:.16em;text-transform:uppercase;margin-top:5px}.pv.bartender .ct{font-size:12px;color:#bcc9c7;margin-top:8px}
.pv.bartender h2{text-align:center;font-family:Georgia,serif;font-size:15px;color:#1f3b39;letter-spacing:.05em;margin:0 0 14px}.pv.bartender h2::before,.pv.bartender h2::after{content:"•";color:#c79a3e;margin:0 9px}
.pv.bartender .obj{text-align:center;font-style:italic;color:#5f5a50;font-size:14.5px;max-width:48ch;margin:0 auto 6px}
.pv.bartender .menu{margin-bottom:11px;text-align:center}.pv.bartender .menu .n{font-weight:600;font-size:15px;color:#1f3b39;font-family:Georgia,serif}.pv.bartender .menu .d{font-size:12.5px;color:#7a746a;font-style:italic;margin-top:1px}
.pv.bartender .tags{justify-content:center}
.pv.bartender .tags span{background:#eef0e9;border:1px solid #1f3b39;color:#1f3b39;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.bartender .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px dotted #cdc4b2}.pv.bartender .reg .m{font-style:italic;color:#9a917f;font-size:12.5px}
.pv.bartender .item{padding:9px 0;border-bottom:1px dotted #cdc4b2}.pv.bartender .item:last-child{border:none}.pv.bartender .item .role2{font-weight:700;font-size:15px;color:#1f3b39}.pv.bartender .item .org{color:#c79a3e;font-weight:600;font-size:13px}.pv.bartender .item .yr{color:#9a917f;font-size:12px}.pv.bartender .item p{color:#6f6a60;font-size:13px;margin-top:2px}

/* ---- SECURITY ---- */
.pv.security{background:#eceef1}
.pv.security .stripe{background:#c0392b;color:#fff;text-align:center;font-weight:800;letter-spacing:.3em;font-size:12px;padding:5px}
.pv.security .idrow{display:flex;gap:16px;align-items:center;padding:20px 24px;background:#1b2a44;color:#fff}
.pv.security .photo{width:64px;height:64px;border-radius:10px;background:#33415c;border:2px solid #6b7785;display:grid;place-items:center;color:#aeb8c6;font-weight:800;font-size:24px;flex:none}
.pv.security .nm{font-size:25px;color:#fff}.pv.security .role{color:#9fb0c6;font-weight:700;font-size:14px}
.pv.security .lic{font-family:Consolas,monospace;font-size:12px;color:#c7d2e0;margin-top:4px}.pv.security .lic b{color:#e6cf7a}.pv.security .ct{font-size:12px;color:#aeb8c6;margin-top:5px}
.pv.security h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1b2a44;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.security h2::before{content:"⛨";color:#c0a23a}.pv.security h2::after{content:"";flex:1;height:2px;background:#d7dbe1}
.pv.security .obj{background:#eef1f5;border-left:4px solid #1b2a44;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.security .tags span{background:#fff;border:1.5px solid #1b2a44;color:#1b2a44;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:5px}
.pv.security .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d7dbe1}.pv.security .reg .m{font-family:Consolas,monospace;color:#7d8794;font-size:11.5px}
.pv.security .item{padding:10px 0;border-bottom:1px solid #d7dbe1}.pv.security .item:last-child{border:none}
.pv.security .item .role2{font-weight:700;font-size:15px;color:#1b2a44}.pv.security .item .org{color:#6b7785;font-weight:600;font-size:13px}.pv.security .item .yr{color:#9aa3b0;font-size:12px}.pv.security .item p{color:#5f6772;font-size:13.5px;margin-top:3px}
.pv.security .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- MUSICIAN ---- */
.pv.musician{background:#15121c;color:#ece9f0}
.pv.musician .head{padding:24px 26px;display:flex;gap:18px;align-items:center;background:linear-gradient(135deg,#241b32,#15121c);border-bottom:1px solid #3a2f4d}
.pv.musician .vinyl{width:66px;height:66px;border-radius:50%;background:radial-gradient(circle,#ff3d81 0 6px,#15121c 6px 9px,#2a2336 9px);border:2px solid #3a2f4d;flex:none}
.pv.musician .nm{font-size:27px;color:#fff}.pv.musician .role{color:#ff6aa0;font-weight:700;font-size:14px}.pv.musician .ct{font-size:12px;color:#a89fbb;margin-top:6px}
.pv.musician h2{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#34e7e4;margin:18px 0 11px;display:flex;align-items:center;gap:8px}.pv.musician h2::after{content:"";flex:1;height:1px;background:#3a2f4d}
.pv.musician .obj{background:#201a2c;border-left:4px solid #ff3d81;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px;color:#d8d2e2}
.pv.musician .tags span{background:#201a2c;border:1px solid #4a3d61;color:#ff8ab5;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.musician .tags.cy span{color:#7af3f0;border-color:#2a6b6a}
.pv.musician .set{display:flex;gap:12px;padding:8px 0;border-bottom:1px solid #2a2336}.pv.musician .set .no{color:#ff3d81;font-weight:800;font-family:Consolas,monospace}.pv.musician .set .n{font-weight:600;color:#fff}.pv.musician .set .d{font-size:12.5px;color:#a89fbb}
.pv.musician .item{padding:9px 0;border-bottom:1px solid #2a2336}.pv.musician .item:last-child{border:none}.pv.musician .item .role2{font-weight:700;font-size:15px;color:#fff}.pv.musician .item .org{color:#34e7e4;font-weight:600;font-size:13px}.pv.musician .item .yr{color:#a89fbb;font-size:12px}.pv.musician .item p{color:#a89fbb;font-size:12.5px;margin-top:2px}
.pv.musician .cta{background:#ff3d81;color:#fff;border-radius:10px;padding:13px;text-align:center;font-weight:700;margin-top:8px}.pv.musician .cta small{display:block;color:#ffd0e2;font-size:12px;margin-top:3px}

/* ---- CARPENTER ---- */
.pv.carpenter{background:#efe7d6}
.pv.carpenter .head{background:linear-gradient(#7a4f26,#5e3c1c);color:#fff;padding:22px 26px;background-image:repeating-linear-gradient(90deg,rgba(0,0,0,.05) 0 2px,transparent 2px 7px)}
.pv.carpenter .nm{font-size:28px;color:#fff}.pv.carpenter .role{color:#f0c98a;font-weight:700;font-size:14px}.pv.carpenter .ct{font-size:12px;color:#e6d6bf;margin-top:8px}
.pv.carpenter .ruler{height:18px;background:#f2c12e;background-image:repeating-linear-gradient(90deg,#3a2c12 0 1px,transparent 1px 14px);border-bottom:2px solid #c79a1e}
.pv.carpenter h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#5e3c1c;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.carpenter h2::before{content:"▦";color:#8a5a2b}.pv.carpenter h2::after{content:"";flex:1;height:2px;background:#ddd0b6}
.pv.carpenter .obj{background:#faf4e8;border:1px solid #e0d3b8;border-left:4px solid #8a5a2b;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.carpenter .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.pv.carpenter .svc{background:#fff;border:1px solid #e0d3b8;border-left:4px solid #8a5a2b;border-radius:8px;padding:10px 12px}.pv.carpenter .svc .n{font-weight:700;font-size:13.5px;color:#5e3c1c}.pv.carpenter .svc .d{font-size:12px;color:#7a6a52}
.pv.carpenter .tags span{background:#faf4e8;border:1px solid #8a5a2b;color:#5e3c1c;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:5px}
.pv.carpenter .badge{background:#8a5a2b;color:#fff;border-radius:9px;padding:11px;text-align:center;font-weight:800;margin-bottom:14px}
.pv.carpenter .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #e0d3b8}.pv.carpenter .reg .m{font-family:Consolas,monospace;color:#9a8b6e;font-size:11.5px}
.pv.carpenter .item{padding:10px 0;border-bottom:1px solid #e0d3b8}.pv.carpenter .item:last-child{border:none}
.pv.carpenter .item .role2{font-weight:700;font-size:15px;color:#5e3c1c}.pv.carpenter .item .org{color:#8a5a2b;font-weight:600;font-size:13px}.pv.carpenter .item .yr{color:#a89a7e;font-size:12px}.pv.carpenter .item p{color:#7a6a52;font-size:13.5px;margin-top:3px}
.pv.carpenter .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- CHILDCARE ---- */
.pv.childcare{background:#fff6ec}
.pv.childcare .head{background:linear-gradient(135deg,#4aa3df,#5cb87a);color:#fff;padding:24px 26px;position:relative}
.pv.childcare .head::after{content:"☀";position:absolute;top:14px;right:20px;font-size:30px;color:#ffe08a}
.pv.childcare .nm{font-size:28px;color:#fff;font-family:"Trebuchet MS",sans-serif}.pv.childcare .role{color:#eafff2;font-weight:700;font-size:14px}.pv.childcare .ct{font-size:12px;color:#e6f5ff;margin-top:8px}
.pv.childcare h2{font-size:13px;color:#3b7ea8;margin:0 0 12px;font-family:"Trebuchet MS",sans-serif;font-weight:800;display:flex;align-items:center;gap:8px}.pv.childcare h2::before{content:"✸";color:#f5b73d}.pv.childcare h2::after{content:"";flex:1;height:3px;border-radius:3px;background:repeating-linear-gradient(90deg,#f5b73d 0 10px,#ef6f6c 10px 20px,#5cb87a 20px 30px,#4aa3df 30px 40px)}
.pv.childcare .obj{background:#eaf6ff;border-left:4px solid #4aa3df;padding:12px 15px;border-radius:0 12px 12px 0;font-size:14.5px}
.pv.childcare .tags span{font-size:12.5px;font-weight:700;padding:5px 12px;border-radius:999px;border:2px solid}
.pv.childcare .tags span:nth-child(4n+1){background:#eaf6ff;border-color:#4aa3df;color:#2f7bad}
.pv.childcare .tags span:nth-child(4n+2){background:#fff3d6;border-color:#f5b73d;color:#a9781a}
.pv.childcare .tags span:nth-child(4n+3){background:#fde9e8;border-color:#ef6f6c;color:#c2433f}
.pv.childcare .tags span:nth-child(4n+4){background:#e8f6ed;border-color:#5cb87a;color:#368152}
.pv.childcare .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px dashed #f0e0c8}.pv.childcare .reg .m{color:#a8957a;font-size:12.5px}
.pv.childcare .item{padding:10px 0;border-bottom:1px dashed #f0e0c8}.pv.childcare .item:last-child{border:none}
.pv.childcare .item .role2{font-weight:800;font-size:15px;color:#3b7ea8}.pv.childcare .item .org{color:#ef6f6c;font-weight:700;font-size:13px}.pv.childcare .item .yr{color:#b3a48c;font-size:12px}.pv.childcare .item p{color:#7a6f60;font-size:13.5px;margin-top:3px}

/* ---- MAINTENANCE ---- */
.pv.maintenance{background:#e9eaec}
.pv.maintenance .wo{background:#fbf8ee;border-bottom:3px solid #2a2d33;padding:18px 24px;position:relative}
.pv.maintenance .wo .t{font-family:Consolas,monospace;font-size:11px;letter-spacing:.24em;color:#8a6d2a;text-transform:uppercase}
.pv.maintenance .wo .nm{font-size:26px;color:#2a2d33;margin:2px 0}.pv.maintenance .wo .role{color:#c4530e;font-weight:700;font-size:14px}.pv.maintenance .wo .ct{font-size:12px;color:#6a6d73;margin-top:6px}
.pv.maintenance .wo .meta{display:flex;margin-top:12px;border:1px solid #d8cfb0;font-family:Consolas,monospace;font-size:11px}
.pv.maintenance .wo .meta div{flex:1;padding:6px 9px;border-right:1px solid #d8cfb0}.pv.maintenance .wo .meta div:last-child{border-right:none}
.pv.maintenance .wo .meta .k{color:#a08a52;display:block;font-size:9px;letter-spacing:.1em}.pv.maintenance .wo .meta .v{color:#2a2d33;font-weight:700}
.pv.maintenance .stamp{position:absolute;top:16px;right:18px;color:#c0392b;border:3px solid #c0392b;border-radius:6px;font-weight:800;font-size:13px;letter-spacing:.08em;padding:5px 10px;transform:rotate(8deg);opacity:.85;font-family:Consolas,monospace}
.pv.maintenance h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#2a2d33;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.maintenance h2::before{content:"▤";color:#e8702a}.pv.maintenance h2::after{content:"";flex:1;height:2px;background:#d3d5d8}
.pv.maintenance .obj{background:#fbf8ee;border:1px solid #e2dac0;border-left:4px solid #e8702a;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.maintenance .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.pv.maintenance .svc{background:#fff;border:1px solid #d3d5d8;border-left:4px solid #2a2d33;border-radius:8px;padding:10px 12px}.pv.maintenance .svc .n{font-weight:700;font-size:13.5px}.pv.maintenance .svc .d{font-size:12px;color:#666}
.pv.maintenance .tags span{background:#fff;border:1.5px solid #2a2d33;color:#2a2d33;font-size:12px;font-weight:700;padding:4px 10px;border-radius:4px}
.pv.maintenance .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d3d5d8}.pv.maintenance .reg .m{font-family:Consolas,monospace;color:#777;font-size:11.5px}
.pv.maintenance .item{padding:10px 0;border-bottom:1px solid #d3d5d8}.pv.maintenance .item:last-child{border:none}
.pv.maintenance .item .role2{font-weight:700;font-size:15px;color:#2a2d33}.pv.maintenance .item .org{color:#e8702a;font-weight:600;font-size:13px}.pv.maintenance .item .yr{color:#9a9ca0;font-size:12px}.pv.maintenance .item p{color:#5f6166;font-size:13.5px;margin-top:3px}
.pv.maintenance .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- SANITATION ---- */
.pv.sanitation{background:#eef0ec}
.pv.sanitation .head{background:#1b1c1e;color:#fff;padding:0 0 18px}
.pv.sanitation .hivis{height:16px;background:repeating-linear-gradient(45deg,#c4e000 0 16px,#3a3d20 16px 20px,#d9d9d9 20px 36px,#3a3d20 36px 40px)}
.pv.sanitation .hd{display:flex;align-items:flex-start;gap:14px;padding:16px 26px 0}
.pv.sanitation .badge2{background:#c4e000;color:#1b1c1e;font-weight:800;font-size:11px;letter-spacing:.1em;padding:5px 11px;border-radius:5px;margin-left:auto}
.pv.sanitation .nm{font-size:26px;color:#fff;text-transform:uppercase}.pv.sanitation .role{color:#c4e000;font-weight:700;font-size:14px}.pv.sanitation .ct{font-size:12px;color:#bfc2bb;margin-top:6px}
.pv.sanitation h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#3a4006;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.sanitation h2::after{content:"";flex:1;height:3px;background:repeating-linear-gradient(90deg,#c4e000 0 12px,#1b1c1e 12px 18px)}
.pv.sanitation .obj{background:#f4f7e6;border-left:4px solid #9bb000;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.sanitation .dash{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}
.pv.sanitation .gauge{background:#1b1c1e;color:#c4e000;border-radius:9px;padding:13px;text-align:center;font-family:Consolas,monospace}
.pv.sanitation .gauge .n{font-size:18px;font-weight:800}.pv.sanitation .gauge .l{font-size:10px;color:#9a9c8a;text-transform:uppercase;letter-spacing:.06em;margin-top:3px}
.pv.sanitation .tags span{background:#fff;border:2px solid #1b1c1e;color:#1b1c1e;font-size:12.5px;font-weight:700;padding:4px 10px;border-radius:5px}
.pv.sanitation .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #dcdfd6}.pv.sanitation .reg .m{font-family:Consolas,monospace;color:#7a7d72;font-size:11.5px}
.pv.sanitation .item{padding:10px 0;border-bottom:1px solid #dcdfd6}.pv.sanitation .item:last-child{border:none}
.pv.sanitation .item .role2{font-weight:700;font-size:15px;color:#1b1c1e}.pv.sanitation .item .org{color:#6f7a0e;font-weight:600;font-size:13px}.pv.sanitation .item .yr{color:#9a9c90;font-size:12px}.pv.sanitation .item p{color:#5f6158;font-size:13.5px;margin-top:3px}

/* ---- CLEANER ---- */
.pv.cleaner{background:#f3faf8}
.pv.cleaner .head{background:#fff;border-bottom:1px solid #e2efeb;padding:26px 28px;text-align:center}
.pv.cleaner .nm{font-size:27px;color:#173f3a}.pv.cleaner .role{color:#18a999;font-weight:700;font-size:14px;margin-top:2px}.pv.cleaner .ct{font-size:12.5px;color:#6a8079;margin-top:8px}
.pv.cleaner h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#147a70;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.cleaner h2::before{content:"✦";color:#18a999}.pv.cleaner h2::after{content:"";flex:1;height:2px;background:#e2efeb}
.pv.cleaner .obj{background:#eafaf6;border-left:4px solid #18a999;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px;color:#2a4540}
.pv.cleaner .check{display:grid;grid-template-columns:1fr 1fr;gap:7px 16px}
.pv.cleaner .check div{display:flex;align-items:center;gap:9px;font-size:13.5px;color:#2a4540}
.pv.cleaner .check .ck{width:20px;height:20px;border-radius:6px;background:#2bb673;color:#fff;display:grid;place-items:center;font-size:12px;flex:none;font-weight:900}
.pv.cleaner .tags span{background:#eafaf6;border:1px solid #18a999;color:#147a70;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.cleaner .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #e2efeb}.pv.cleaner .reg .m{color:#8aa39c;font-size:12.5px}
.pv.cleaner .item{padding:10px 0;border-bottom:1px solid #e2efeb}.pv.cleaner .item:last-child{border:none}
.pv.cleaner .item .role2{font-weight:700;font-size:15px;color:#173f3a}.pv.cleaner .item .org{color:#18a999;font-weight:600;font-size:13px}.pv.cleaner .item .yr{color:#9ab3ad;font-size:12px}.pv.cleaner .item p{color:#5f7a73;font-size:13.5px;margin-top:3px}
.pv.cleaner .cols{display:grid;grid-template-columns:1.4fr 1fr;gap:22px}

/* ---- COURIER ---- */
.pv.courier{background:#f3f5f8}
.pv.courier .head{background:#16181d;color:#fff;padding:22px 26px;display:flex;align-items:flex-start;gap:14px}
.pv.courier .pin{width:50px;height:50px;border-radius:14px;background:#ff5a1f;display:grid;place-items:center;flex:none;font-size:24px}
.pv.courier .nm{font-size:25px;color:#fff}.pv.courier .role{color:#ff8a5c;font-weight:700;font-size:14px}.pv.courier .ct{font-size:12px;color:#a9aeb8;margin-top:5px}
.pv.courier .live{margin-left:auto;background:#16321d;color:#39d36a;border:1px solid #2a6b3f;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px}
.pv.courier h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#16181d;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.courier h2::after{content:"";flex:1;height:2px;background:#e2e6ec}
.pv.courier .obj{background:#fff;border:1px solid #e2e6ec;border-left:4px solid #ff5a1f;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.courier .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}
.pv.courier .stat{background:#fff;border:1px solid #e2e6ec;border-radius:10px;padding:13px;text-align:center}
.pv.courier .stat .n{font-size:20px;font-weight:800;color:#ff5a1f}.pv.courier .stat .l{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#8a909c;margin-top:3px}
.pv.courier .tags span{background:#fff;border:1.5px solid #16181d;color:#16181d;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:6px}
.pv.courier .track{position:relative;padding-left:22px}
.pv.courier .track::before{content:"";position:absolute;left:4px;top:6px;bottom:10px;width:2px;background:#e2e6ec}
.pv.courier .track .item{position:relative;padding:8px 0;border-bottom:1px solid #e2e6ec}.pv.courier .track .item:last-child{border:none}
.pv.courier .track .item::before{content:"";position:absolute;left:-18px;top:13px;width:10px;height:10px;border-radius:50%;background:#ff5a1f;box-shadow:0 0 0 3px #ffe2d6}
.pv.courier .item .role2{font-weight:700;font-size:15px;color:#16181d}.pv.courier .item .org{color:#ff5a1f;font-weight:600;font-size:13px}.pv.courier .item .yr{color:#9aa0ac;font-size:12px}.pv.courier .item p{color:#5f6670;font-size:13px;margin-top:3px}
.pv.courier .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #e2e6ec}.pv.courier .reg .m{color:#8a909c;font-size:12px}

/* ---- TRAINER ---- */
.pv.trainer{background:#15171c;color:#e9edf0}
.pv.trainer .head{background:linear-gradient(135deg,#1d2128,#15171c);color:#fff;padding:24px 26px;border-bottom:3px solid #29e07a}
.pv.trainer .nm{font-size:29px;color:#fff;text-transform:uppercase;letter-spacing:.01em}.pv.trainer .role{color:#29e07a;font-weight:700;font-size:14px;letter-spacing:.04em}.pv.trainer .ct{font-size:12px;color:#9aa3ad;margin-top:8px}
.pv.trainer h2{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#29e07a;margin:18px 0 11px;display:flex;align-items:center;gap:8px}.pv.trainer h2::after{content:"";flex:1;height:1px;background:#2c3138}
.pv.trainer .obj{background:#1d2128;border-left:4px solid #29e07a;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px;color:#cdd4da}
.pv.trainer .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:6px}
.pv.trainer .stat{background:#1d2128;border:1px solid #2c3138;border-radius:10px;padding:14px;text-align:center}
.pv.trainer .stat .n{font-size:22px;font-weight:800;color:#29e07a}.pv.trainer .stat .l{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#8a929c;margin-top:3px}
.pv.trainer .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.pv.trainer .svc{background:#1d2128;border:1px solid #2c3138;border-left:4px solid #29e07a;border-radius:8px;padding:10px 12px}.pv.trainer .svc .n{font-weight:700;font-size:13.5px;color:#fff}.pv.trainer .svc .d{font-size:12px;color:#9aa3ad}
.pv.trainer .tags span{background:#1d2128;border:1px solid #2c3138;color:#7af3a8;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.trainer .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #2c3138}.pv.trainer .reg .m{color:#8a929c;font-size:12px}
.pv.trainer .item{padding:9px 0;border-bottom:1px solid #2c3138}.pv.trainer .item:last-child{border:none}.pv.trainer .item .role2{font-weight:700;font-size:15px;color:#fff}.pv.trainer .item .org{color:#29e07a;font-weight:600;font-size:13px}.pv.trainer .item .yr{color:#8a929c;font-size:12px}.pv.trainer .item p{color:#9aa3ad;font-size:13px;margin-top:2px}
.pv.trainer .cta{background:#29e07a;color:#0d2417;border-radius:10px;padding:14px;text-align:center;font-weight:800;margin-top:10px}.pv.trainer .cta small{display:block;color:#0d3a22;font-weight:600;font-size:12px;margin-top:3px}

/* ---- PHOTOGRAPHER ---- */
.pv.photographer{background:#ededeb}
.pv.photographer .sprockets{height:13px;background:#1a1a1a;background-image:repeating-linear-gradient(90deg,transparent 0 6px,#dad7cf 6px 11px,transparent 11px 18px)}
.pv.photographer .head{background:#1a1a1a;color:#fff;padding:18px 26px}
.pv.photographer .nm{font-size:27px;color:#fff;letter-spacing:.01em}.pv.photographer .role{color:#e8b23a;font-weight:700;font-size:14px;letter-spacing:.04em}.pv.photographer .ct{font-size:12px;color:#b5b5b0;margin-top:6px}
.pv.photographer h2{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#1a1a1a;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.photographer h2::before{content:"◉";color:#e23b2e}.pv.photographer h2::after{content:"";flex:1;height:2px;background:#d6d6d2}
.pv.photographer .obj{background:#fff;border:1px solid #ddddd8;border-left:4px solid #1a1a1a;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.photographer .sheet{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.pv.photographer .fr{background:#1a1a1a;border:3px solid #1a1a1a;aspect-ratio:4/3;border-radius:3px;position:relative;overflow:hidden}
.pv.photographer .fr .no{position:absolute;top:4px;left:5px;font-family:Consolas,monospace;font-size:9px;color:#e8b23a;z-index:2}
.pv.photographer .fr .cap{color:#cfcfcf;font-size:11px;text-align:center;background:linear-gradient(135deg,#2f2f2f,#161616);width:100%;height:100%;display:grid;place-items:center;padding:4px}
.pv.photographer .fr.sel{border-color:#e23b2e}
.pv.photographer .fr.has-img{background:#000;border-color:#1a1a1a}
.pv.photographer .fr.has-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pv.photographer .fr .cap-ov{position:absolute;left:0;right:0;bottom:0;z-index:2;color:#fff;font-size:9.5px;text-align:left;padding:16px 6px 4px;background:linear-gradient(transparent,rgba(0,0,0,.82))}
.pv.photographer .tags span{background:#1a1a1a;color:#fff;font-size:12px;font-weight:600;padding:4px 11px;border-radius:4px}
.pv.photographer .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.pv.photographer .svc{background:#fff;border:1px solid #ddddd8;border-left:4px solid #e8b23a;border-radius:8px;padding:10px 12px}.pv.photographer .svc .n{font-weight:700;font-size:13.5px}.pv.photographer .svc .d{font-size:12px;color:#666}
.pv.photographer .item{padding:10px 0;border-bottom:1px solid #ddddd8}.pv.photographer .item:last-child{border:none}
.pv.photographer .item .role2{font-weight:700;font-size:15px;color:#1a1a1a}.pv.photographer .item .org{color:#a07a14;font-weight:600;font-size:13px}.pv.photographer .item .yr{color:#9a9a96;font-size:12px}.pv.photographer .item p{color:#5f5f5a;font-size:13px;margin-top:3px}
.pv.photographer .cta{background:#1a1a1a;color:#fff;border-radius:10px;padding:13px;text-align:center;font-weight:700;margin-top:8px}.pv.photographer .cta small{display:block;color:#e8b23a;font-size:12px;margin-top:3px}

/* ---- FINANCIAL ADVISOR (trusted-advisor letterhead) ---- */
.pv.advisor{background:#f7f3ea;font-family:"Hoefler Text","Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif}
.pv.advisor .frame{border:1px solid #cfc3a3;border-top:3px solid #1c2c44;border-bottom:3px solid #1c2c44;margin:14px;padding:28px 34px}
.pv.advisor .head{text-align:center;border-bottom:1px solid #d8cdae;padding-bottom:20px;margin-bottom:22px}
.pv.advisor .seal{width:58px;height:58px;border-radius:50%;background:#1c2c44;color:#d8b65a;display:grid;place-items:center;font-size:20px;font-weight:700;margin:0 auto 14px;border:2px solid #b3933f;box-shadow:0 0 0 3px #f7f3ea,0 0 0 4px #cfc3a3}
.pv.advisor .eyebrow{font-size:10px;letter-spacing:.4em;text-transform:uppercase;color:#b3933f;margin-bottom:8px}
.pv.advisor .nm{font-size:33px;color:#1c2c44;letter-spacing:.01em}
.pv.advisor .role{font-size:14px;font-style:italic;color:#5a6173;margin-top:5px}
.pv.advisor .fid{display:inline-block;margin-top:12px;font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:#1c2c44;border:1px solid #b3933f;border-radius:999px;padding:4px 14px;background:#fbf8f0}
.pv.advisor .ct{font-size:12.5px;letter-spacing:.04em;color:#6a6f7d;margin-top:14px}.pv.advisor .ct a{color:#6a6f7d;text-decoration:none}
.pv.advisor .lede{text-align:center;font-style:italic;font-size:17px;line-height:1.7;color:#39414f;max-width:54ch;margin:0 auto 26px}
.pv.advisor h2{font-size:12px;letter-spacing:.28em;text-transform:uppercase;color:#1c2c44;text-align:center;margin:0 0 16px;display:flex;align-items:center;gap:14px;justify-content:center}.pv.advisor h2::before,.pv.advisor h2::after{content:"";height:1px;width:34px;background:#cfc3a3}
.pv.advisor .sec{margin-bottom:24px}
.pv.advisor .steps{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.pv.advisor .step{text-align:center}
.pv.advisor .step .no{width:34px;height:34px;border-radius:50%;border:1.5px solid #b3933f;color:#1c2c44;display:grid;place-items:center;margin:0 auto 8px;font-size:14px;font-style:italic}
.pv.advisor .step .sn{font-weight:600;font-size:14px;color:#1c2c44}.pv.advisor .step .sd{font-size:12px;color:#6a6f7d;margin-top:3px;line-height:1.4}
.pv.advisor .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pv.advisor .svc{border:1px solid #e0d7bd;border-left:3px solid #b3933f;border-radius:4px;padding:11px 13px;background:#fbf8f0}
.pv.advisor .svc .n{font-weight:600;font-size:14px;color:#1c2c44}.pv.advisor .svc .d{font-size:12.5px;color:#6a6f7d;font-style:italic}
.pv.advisor .tags{justify-content:center}
.pv.advisor .tags span{border:1px solid #1c2c44;color:#1c2c44;font-size:12.5px;padding:4px 13px;border-radius:2px;background:transparent}
.pv.advisor .reg{display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:7px 0;border-bottom:1px dotted #cfc3a3}.pv.advisor .reg:last-child{border:none}.pv.advisor .reg .m{font-style:italic;color:#9a8a6a;font-size:12.5px}
.pv.advisor .item{padding:11px 0;border-bottom:1px dotted #cfc3a3}.pv.advisor .item:last-child{border:none}
.pv.advisor .item .role2{font-weight:600;font-size:16px;color:#1c2c44}.pv.advisor .item .org{font-style:italic;color:#9a7d3a;font-size:13px}.pv.advisor .item .yr{font-style:italic;color:#9a8a6a;font-size:12.5px}.pv.advisor .item p{font-size:13.5px;color:#5a6173;margin-top:4px}
.pv.advisor .pnote{text-align:center;font-style:italic;color:#5a6173;font-size:14px;border-top:1px solid #d8cdae;padding-top:18px}
.pv.advisor .pnote .sig{display:block;margin-top:8px;font-size:22px;color:#1c2c44;font-family:"Snell Roundhand","Brush Script MT","Segoe Script",cursive}

/* ---- FIREFIGHTER ---- */
.pv.firefighter{background:#f0eeec}
.pv.firefighter .head{background:#1a1a1c;color:#fff;padding:22px 26px;display:flex;gap:16px;align-items:center;border-bottom:5px solid #c0271f}
.pv.firefighter .shield{width:60px;height:60px;border-radius:50%;background:#c0271f;border:3px solid #e0b13a;display:grid;place-items:center;flex:none;box-shadow:0 0 16px rgba(192,39,31,.5)}
.pv.firefighter .shield svg{width:30px;height:30px;fill:#ffd76a}
.pv.firefighter .nm{font-size:26px;color:#fff;text-transform:uppercase}.pv.firefighter .role{color:#f0a93a;font-weight:700;font-size:14px}
.pv.firefighter .sub{font-family:Consolas,monospace;font-size:12px;color:#d7d2cb;margin-top:4px}.pv.firefighter .ct{font-size:12px;color:#bfbab3;margin-top:5px}
.pv.firefighter h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1a1a1c;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.firefighter h2::before{content:"✚";color:#c0271f;font-weight:800}.pv.firefighter h2::after{content:"";flex:1;height:2px;background:#d8d4cf}
.pv.firefighter .obj{background:#fbeceb;border-left:4px solid #c0271f;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.firefighter .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}
.pv.firefighter .stat{background:#1a1a1c;color:#e0b13a;border-radius:9px;padding:13px;text-align:center}
.pv.firefighter .stat .n{font-size:17px;font-weight:800}.pv.firefighter .stat .l{font-size:10px;color:#9a958c;text-transform:uppercase;letter-spacing:.06em;margin-top:3px}
.pv.firefighter .tags span{background:#fff;border:2px solid #1a1a1c;color:#1a1a1c;font-size:12px;font-weight:700;padding:4px 10px;border-radius:5px}
.pv.firefighter .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d8d4cf}.pv.firefighter .reg .m{font-family:Consolas,monospace;color:#7a756d;font-size:11.5px}
.pv.firefighter .item{padding:10px 0;border-bottom:1px solid #d8d4cf}.pv.firefighter .item:last-child{border:none}
.pv.firefighter .item .role2{font-weight:700;font-size:15px;color:#1a1a1c}.pv.firefighter .item .org{color:#c0271f;font-weight:600;font-size:13px}.pv.firefighter .item .yr{color:#9a958c;font-size:12px}.pv.firefighter .item p{color:#5f5b54;font-size:13.5px;margin-top:3px}
.pv.firefighter .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- DENTAL ---- */
.pv.dental{background:#f1faf8}
.pv.dental .head{background:linear-gradient(135deg,#3aa6a0,#2e8d87);color:#fff;padding:22px 26px;display:flex;gap:15px;align-items:center}
.pv.dental .tooth{width:52px;height:52px;border-radius:14px;background:#fff;display:grid;place-items:center;flex:none}
.pv.dental .tooth svg{width:28px;height:28px;fill:#3aa6a0}
.pv.dental .nm{font-size:26px;color:#fff}.pv.dental .role{color:#cdeeeb;font-weight:700;font-size:14px}
.pv.dental .lic{font-family:Consolas,monospace;font-size:12px;color:#e3f5f3;margin-top:4px}.pv.dental .ct{font-size:12px;color:#d4efed;margin-top:5px}
.pv.dental h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#22756f;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.dental h2::after{content:"";flex:1;height:2px;background:#d6ebe8}
.pv.dental .obj{background:#e6f5f3;border-left:4px solid #3aa6a0;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.dental .vitals{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}
.pv.dental .vit{background:#fff;border:1px solid #d6ebe8;border-radius:9px;padding:11px;text-align:center}
.pv.dental .vit .n{font-size:16px;font-weight:800;color:#2e9c95}.pv.dental .vit .l{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#6a908c;margin-top:3px}
.pv.dental .tags span{background:#e6f5f3;border:1px solid #3aa6a0;color:#22756f;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.dental .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d6ebe8}.pv.dental .reg .m{font-family:Consolas,monospace;color:#6a908c;font-size:11.5px}
.pv.dental .item{padding:10px 0;border-bottom:1px solid #d6ebe8}.pv.dental .item:last-child{border:none}
.pv.dental .item .role2{font-weight:700;font-size:15px;color:#1f4f4b}.pv.dental .item .org{color:#2e9c95;font-weight:600;font-size:13px}.pv.dental .item .yr{color:#9ab8b4;font-size:12px}.pv.dental .item p{color:#5f7a76;font-size:13.5px;margin-top:3px}
.pv.dental .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- POLICE ---- */
.pv.police{background:#eceef2}
.pv.police .head{background:#14213d;color:#fff;padding:22px 26px;display:flex;gap:16px;align-items:center;border-bottom:4px solid #c8a24a}
.pv.police .shield{width:58px;height:58px;flex:none;display:grid;place-items:center}
.pv.police .shield svg{width:52px;height:52px}
.pv.police .nm{font-size:25px;color:#fff;text-transform:uppercase;letter-spacing:.01em}.pv.police .role{color:#d8b765;font-weight:700;font-size:14px}
.pv.police .sub{font-family:Consolas,monospace;font-size:12px;color:#c7cedd;margin-top:4px}.pv.police .ct{font-size:12px;color:#aeb6c8;margin-top:5px}
.pv.police h2{font-size:12px;letter-spacing:.13em;text-transform:uppercase;color:#14213d;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.police h2::before{content:"★";color:#c8a24a}.pv.police h2::after{content:"";flex:1;height:2px;background:#d6dae2}
.pv.police .obj{background:#eef1f6;border-left:4px solid #14213d;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.police .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}
.pv.police .stat{background:#14213d;color:#c8a24a;border-radius:9px;padding:13px;text-align:center}
.pv.police .stat .n{font-size:16px;font-weight:800}.pv.police .stat .l{font-size:10px;color:#8a93a8;text-transform:uppercase;letter-spacing:.06em;margin-top:3px}
.pv.police .tags span{background:#fff;border:1.5px solid #14213d;color:#14213d;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:5px}
.pv.police .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d6dae2}.pv.police .reg .m{font-family:Consolas,monospace;color:#7a8298;font-size:11.5px}
.pv.police .item{padding:10px 0;border-bottom:1px solid #d6dae2}.pv.police .item:last-child{border:none}
.pv.police .item .role2{font-weight:700;font-size:15px;color:#14213d}.pv.police .item .org{color:#a07d2a;font-weight:600;font-size:13px}.pv.police .item .yr{color:#9aa1b2;font-size:12px}.pv.police .item p{color:#5f6678;font-size:13.5px;margin-top:3px}
.pv.police .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- ATTORNEY ---- */
.pv.attorney{background:#f6f1e9;font-family:"Hoefler Text","Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif}
.pv.attorney .head{background:#6b1f2a;color:#fff;padding:24px 28px;display:flex;gap:16px;align-items:center;border-bottom:3px solid #c2a14e}
.pv.attorney .scales{width:48px;height:48px;flex:none;display:grid;place-items:center}
.pv.attorney .scales svg{width:42px;height:42px;fill:none;stroke:#e6cf8a;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
.pv.attorney .nm{font-size:29px;color:#fff}.pv.attorney .role{font-style:italic;color:#e6cf8a;font-size:14px;margin-top:2px}
.pv.attorney .bar{font-family:Consolas,monospace;font-size:12px;color:#eaddd0;margin-top:5px}.pv.attorney .ct{font-size:12.5px;color:#e3d3c5;margin-top:4px}
.pv.attorney .caption{text-align:center;font-variant:small-caps;letter-spacing:.1em;color:#8a6d2a;font-size:13px;border-top:1px solid #ddd0b8;border-bottom:1px solid #ddd0b8;padding:8px 0;margin-bottom:20px}
.pv.attorney h2{font-size:12px;letter-spacing:.22em;text-transform:uppercase;color:#6b1f2a;margin:0 0 14px;display:flex;align-items:center;gap:12px}.pv.attorney h2::after{content:"";flex:1;height:1px;background:#ddd0b8}
.pv.attorney .obj{font-style:italic;font-size:15.5px;line-height:1.7;color:#4a3f39;margin-bottom:8px}
.pv.attorney .tags span{border:1px solid #6b1f2a;color:#6b1f2a;font-size:12.5px;padding:4px 12px;border-radius:2px;background:transparent}
.pv.attorney .reg{display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:8px 0;border-bottom:1px dotted #ccbfa6}.pv.attorney .reg .m{font-style:italic;color:#9a8a6a;font-size:12.5px}
.pv.attorney .item{padding:11px 0;border-bottom:1px dotted #ccbfa6}.pv.attorney .item:last-child{border:none}
.pv.attorney .item .role2{font-weight:600;font-size:16px;color:#6b1f2a}.pv.attorney .item .org{font-style:italic;color:#9a7d3a;font-size:13px}.pv.attorney .item .yr{font-style:italic;color:#9a8a6a;font-size:12.5px}.pv.attorney .item p{font-size:13.5px;color:#5a4f47;margin-top:4px}
.pv.attorney .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:24px}

/* ---- VETERAN ---- */
.pv.veteran{background:#eceae1}
.pv.veteran .head{background:#2f3325;color:#fff;padding:22px 26px;display:flex;gap:16px;align-items:center;border-bottom:4px solid #8a7d3a}
.pv.veteran .tag{width:40px;height:58px;border-radius:20px;background:#cfd2c4;flex:none;position:relative;display:grid;place-items:center;color:#2f3325;font-weight:800;font-size:13px;font-family:Consolas,monospace;box-shadow:inset 0 0 0 2px #9aa085}
.pv.veteran .tag::before{content:"";position:absolute;top:6px;width:6px;height:6px;border-radius:50%;background:#2f3325}
.pv.veteran .nm{font-size:25px;color:#fff;text-transform:uppercase;letter-spacing:.02em}.pv.veteran .role{color:#d6c873;font-weight:700;font-size:14px}
.pv.veteran .sub{font-family:Consolas,monospace;font-size:12px;color:#cdcfc2;margin-top:4px}.pv.veteran .ct{font-size:12px;color:#b6b8aa;margin-top:5px}
.pv.veteran h2{font-size:12px;letter-spacing:.13em;text-transform:uppercase;color:#3a3f2b;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.veteran h2::before{content:"★";color:#8a7d3a}.pv.veteran h2::after{content:"";flex:1;height:2px;background:#d4d2c5}
.pv.veteran .obj{background:#f3f2e8;border-left:4px solid #6b6a2a;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.veteran .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:14px}
.pv.veteran .stat{background:#2f3325;color:#d6c873;border-radius:9px;padding:13px;text-align:center}
.pv.veteran .stat .n{font-size:15px;font-weight:800}.pv.veteran .stat .l{font-size:10px;color:#9a9c84;text-transform:uppercase;letter-spacing:.06em;margin-top:3px}
.pv.veteran .xlate{display:flex;align-items:center;gap:12px;background:#2f3325;color:#fff;border-radius:10px;padding:13px 16px;margin-bottom:18px;flex-wrap:wrap}
.pv.veteran .xlate .mil{font-family:Consolas,monospace;font-size:13px;color:#cfd2c4}.pv.veteran .xlate .arr{color:#d6c873;font-weight:800;font-size:18px}.pv.veteran .xlate .civ{font-weight:700;color:#fff}
.pv.veteran .tags span{background:#f3f2e8;border:1.5px solid #6b6a2a;color:#3a3f2b;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:5px}
.pv.veteran .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d4d2c5}.pv.veteran .reg .m{font-family:Consolas,monospace;color:#7a7c64;font-size:11.5px}
.pv.veteran .item{padding:10px 0;border-bottom:1px solid #d4d2c5}.pv.veteran .item:last-child{border:none}
.pv.veteran .item .role2{font-weight:700;font-size:15px;color:#2f3325}.pv.veteran .item .org{color:#6b6a2a;font-weight:600;font-size:13px}.pv.veteran .item .yr{color:#9a9c84;font-size:12px}.pv.veteran .item p{color:#5a5b48;font-size:13.5px;margin-top:3px}
.pv.veteran .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- POLITICIAN ---- */
.pv.politician{background:#f3f1ea}
.pv.politician .head{background:#1a2a52;color:#fff;padding:24px 26px;text-align:center;border-bottom:4px solid #c2a14e}
.pv.politician .seal{width:62px;height:62px;border-radius:50%;border:3px solid #c2a14e;display:grid;place-items:center;margin:0 auto 12px;color:#c2a14e;font-size:26px;background:rgba(255,255,255,.05)}
.pv.politician .nm{font-size:29px;color:#fff;font-family:Georgia,serif;letter-spacing:.01em}
.pv.politician .role{color:#d8b765;font-weight:700;font-size:13px;letter-spacing:.06em;text-transform:uppercase;margin-top:5px}
.pv.politician .badge2{display:inline-block;margin-top:12px;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#fff;border:1px solid #c2a14e;border-radius:999px;padding:4px 14px}
.pv.politician .ct{font-size:12.5px;color:#c2cadb;margin-top:12px}
.pv.politician h2{font-size:12px;letter-spacing:.22em;text-transform:uppercase;color:#1a2a52;text-align:center;margin:0 0 16px;display:flex;align-items:center;gap:12px;justify-content:center}.pv.politician h2::before,.pv.politician h2::after{content:"★";color:#c2a14e;font-size:11px}
.pv.politician .obj{text-align:center;font-family:Georgia,serif;font-style:italic;font-size:16px;line-height:1.7;color:#3a4256;max-width:54ch;margin:0 auto 8px}
.pv.politician .pr{padding:11px 0;border-bottom:1px solid #ddd7c8}.pv.politician .pr:last-child{border:none}
.pv.politician .pr .n{font-weight:700;font-size:15px;color:#1a2a52;display:flex;align-items:center;gap:9px}.pv.politician .pr .n::before{content:"";width:8px;height:8px;background:#c2a14e;border-radius:50%;flex:none}
.pv.politician .pr .d{font-size:13.5px;color:#5a6172;margin:3px 0 0 17px}
.pv.politician .tags{justify-content:center}
.pv.politician .tags span{border:1px solid #1a2a52;color:#1a2a52;font-size:12.5px;padding:4px 12px;border-radius:2px;background:transparent}
.pv.politician .item{padding:10px 0;border-bottom:1px solid #ddd7c8}.pv.politician .item:last-child{border:none}
.pv.politician .item .role2{font-weight:700;font-size:15px;color:#1a2a52}.pv.politician .item .org{color:#a07d2a;font-weight:600;font-size:13px}.pv.politician .item .yr{color:#9a9382;font-size:12px}.pv.politician .item p{color:#5a6172;font-size:13.5px;margin-top:3px}
.pv.politician .cta{background:#1a2a52;color:#fff;border-radius:10px;padding:14px;text-align:center;font-weight:700;margin-top:8px}.pv.politician .cta small{display:block;color:#d8b765;font-size:12px;margin-top:3px}

/* ---- BARISTA ---- */
.pv.barista{background:#f3ece0}
.pv.barista .head{background:#4a342a;color:#f3ece0;padding:22px 26px;display:flex;gap:15px;align-items:center;border-bottom:4px solid #b07a3c;position:relative;overflow:hidden}
.pv.barista .beans{position:absolute;right:16px;top:50%;transform:translateY(-50%);display:flex;gap:4px;opacity:.55}
.pv.barista .beans svg{width:22px;height:22px}
.pv.barista .cup{width:50px;height:50px;border-radius:12px;background:#f3ece0;display:grid;place-items:center;flex:none}
.pv.barista .cup svg{width:28px;height:28px;fill:none;stroke:#4a342a;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.pv.barista .nm{font-size:26px;color:#fff;font-family:Georgia,serif}.pv.barista .role{color:#e0b98a;font-weight:700;font-size:14px}.pv.barista .ct{font-size:12px;color:#d6c8b6;margin-top:6px}
.pv.barista h2{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#5a4032;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.barista h2::before{content:"☕";font-size:13px}.pv.barista h2::after{content:"";flex:1;height:2px;background:#e0d5c4}
.pv.barista .obj{background:#fbf5ea;border-left:4px solid #b07a3c;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px;font-style:italic}
.pv.barista .tags span{background:#fbf5ea;border:1px solid #b07a3c;color:#7a5a32;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.barista .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #e0d5c4}.pv.barista .reg .m{color:#9a8a72;font-size:12.5px}
.pv.barista .item{padding:10px 0;border-bottom:1px solid #e0d5c4}.pv.barista .item:last-child{border:none}
.pv.barista .item .role2{font-weight:700;font-size:15px;color:#4a342a}.pv.barista .item .org{color:#b07a3c;font-weight:600;font-size:13px}.pv.barista .item .yr{color:#a3957e;font-size:12px}.pv.barista .item p{color:#6a5b4a;font-size:13.5px;margin-top:3px}
.pv.barista .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- EMT / PARAMEDIC ---- */
.pv.emt{background:#eef4f9}
.pv.emt .head{background:#1f6fb2;color:#fff;padding:22px 26px;display:flex;gap:15px;align-items:center;border-bottom:4px solid #e23b2e}
.pv.emt .sol{width:54px;height:54px;border-radius:50%;background:#16517f;display:grid;place-items:center;flex:none;border:2px solid #fff}
.pv.emt .sol svg{width:30px;height:30px}
.pv.emt .nm{font-size:25px;color:#fff}.pv.emt .role{color:#bfe0f5;font-weight:700;font-size:14px}
.pv.emt .lic{font-family:Consolas,monospace;font-size:12px;color:#d6eaf7;margin-top:4px}.pv.emt .ct{font-size:12px;color:#c4dcef;margin-top:5px}
.pv.emt h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#16517f;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.emt h2::after{content:"";flex:1;height:2px;background:#d3e2ee}
.pv.emt .obj{background:#e3f0fa;border-left:4px solid #1f6fb2;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.emt .vitals{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}
.pv.emt .vit{background:#fff;border:1px solid #d3e2ee;border-radius:9px;padding:11px;text-align:center}
.pv.emt .vit .n{font-size:15px;font-weight:800;color:#1f6fb2}.pv.emt .vit .l{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#6a8298;margin-top:3px}
.pv.emt .tags span{background:#e3f0fa;border:1px solid #1f6fb2;color:#16517f;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.emt .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d3e2ee}.pv.emt .reg .m{font-family:Consolas,monospace;color:#6a8298;font-size:11.5px}
.pv.emt .item{padding:10px 0;border-bottom:1px solid #d3e2ee}.pv.emt .item:last-child{border:none}
.pv.emt .item .role2{font-weight:700;font-size:15px;color:#16517f}.pv.emt .item .org{color:#1f6fb2;font-weight:600;font-size:13px}.pv.emt .item .yr{color:#9ab2c6;font-size:12px}.pv.emt .item p{color:#5f7689;font-size:13.5px;margin-top:3px}
.pv.emt .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- PHARMACY TECH ---- */
.pv.pharmacy{background:#f0f8f4}
.pv.pharmacy .head{background:linear-gradient(135deg,#2e9c7e,#247e65);color:#fff;padding:22px 26px;display:flex;gap:15px;align-items:center}
.pv.pharmacy .rx{width:50px;height:50px;border-radius:12px;background:#fff;color:#247e65;display:grid;place-items:center;flex:none;font-size:28px;font-weight:700;font-family:Georgia,serif}
.pv.pharmacy .nm{font-size:25px;color:#fff}.pv.pharmacy .role{color:#c9eede;font-weight:700;font-size:14px}
.pv.pharmacy .lic{font-family:Consolas,monospace;font-size:12px;color:#dff3ea;margin-top:4px}.pv.pharmacy .ct{font-size:12px;color:#d2efe4;margin-top:5px}
.pv.pharmacy h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1f6e57;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.pharmacy h2::after{content:"";flex:1;height:2px;background:#d3ebe2}
.pv.pharmacy .obj{background:#e4f4ee;border-left:4px solid #2e9c7e;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.pharmacy .vitals{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}
.pv.pharmacy .vit{background:#fff;border:1px solid #d3ebe2;border-radius:9px;padding:11px;text-align:center}
.pv.pharmacy .vit .n{font-size:15px;font-weight:800;color:#2e9c7e}.pv.pharmacy .vit .l{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#6a9486;margin-top:3px}
.pv.pharmacy .tags span{background:#e4f4ee;border:1px solid #2e9c7e;color:#1f6e57;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.pharmacy .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d3ebe2}.pv.pharmacy .reg .m{font-family:Consolas,monospace;color:#6a9486;font-size:11.5px}
.pv.pharmacy .item{padding:10px 0;border-bottom:1px solid #d3ebe2}.pv.pharmacy .item:last-child{border:none}
.pv.pharmacy .item .role2{font-weight:700;font-size:15px;color:#1c4f40}.pv.pharmacy .item .org{color:#2e9c7e;font-weight:600;font-size:13px}.pv.pharmacy .item .yr{color:#9ab8ac;font-size:12px}.pv.pharmacy .item p{color:#5f7a70;font-size:13.5px;margin-top:3px}
.pv.pharmacy .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- ROOFER / MASON ---- */
.pv.roofer{background:#ebecee}
.pv.roofer .head{background:#3a4048;color:#fff;padding:22px 26px;display:flex;gap:15px;align-items:center;border-bottom:5px solid #e8702a;background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.04) 0 14px,transparent 14px 16px)}
.pv.roofer .hat{width:54px;height:54px;border-radius:12px;background:#e8702a;display:grid;place-items:center;flex:none}
.pv.roofer .hat svg{width:30px;height:30px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.pv.roofer .nm{font-size:25px;color:#fff;text-transform:uppercase}.pv.roofer .role{color:#f0a93a;font-weight:700;font-size:14px}
.pv.roofer .sub{font-family:Consolas,monospace;font-size:12px;color:#cdd0d4;margin-top:4px}.pv.roofer .ct{font-size:12px;color:#bcbfc4;margin-top:5px}
.pv.roofer h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#3a4048;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.roofer h2::before{content:"▰";color:#e8702a}.pv.roofer h2::after{content:"";flex:1;height:2px;background:#d6d8db}
.pv.roofer .obj{background:#fff;border:1px solid #dcdee1;border-left:4px solid #e8702a;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.roofer .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.pv.roofer .svc{background:#fff;border:1px solid #dcdee1;border-left:4px solid #3a4048;border-radius:8px;padding:10px 12px}.pv.roofer .svc .n{font-weight:700;font-size:13.5px}.pv.roofer .svc .d{font-size:12px;color:#666}
.pv.roofer .tags span{background:#fff;border:2px solid #3a4048;color:#3a4048;font-size:12px;font-weight:700;padding:4px 10px;border-radius:4px}
.pv.roofer .badge{background:#3a4048;color:#f0a93a;border:2px solid #f0a93a;border-radius:9px;padding:11px;text-align:center;font-weight:800;margin-bottom:14px}
.pv.roofer .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #dcdee1}.pv.roofer .reg .m{font-family:Consolas,monospace;color:#7a7d82;font-size:11.5px}
.pv.roofer .item{padding:10px 0;border-bottom:1px solid #dcdee1}.pv.roofer .item:last-child{border:none}
.pv.roofer .item .role2{font-weight:700;font-size:15px;color:#3a4048}.pv.roofer .item .org{color:#e8702a;font-weight:600;font-size:13px}.pv.roofer .item .yr{color:#9a9da2;font-size:12px}.pv.roofer .item p{color:#5f6166;font-size:13.5px;margin-top:3px}
.pv.roofer .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- SALES REP ---- */
.pv.sales{background:#eef1f6}
.pv.sales .head{background:#16284d;color:#fff;padding:22px 26px;border-bottom:4px solid #1faa6b}
.pv.sales .nm{font-size:26px;color:#fff}.pv.sales .role{color:#5fd39e;font-weight:700;font-size:14px}.pv.sales .ct{font-size:12px;color:#b2bdd2;margin-top:8px}
.pv.sales h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#16284d;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.sales h2::after{content:"";flex:1;height:2px;background:#dce1ea}
.pv.sales .obj{background:#fff;border:1px solid #dce1ea;border-left:4px solid #1faa6b;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.sales .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}
.pv.sales .stat{background:#16284d;color:#5fd39e;border-radius:10px;padding:14px;text-align:center}
.pv.sales .stat .n{font-size:20px;font-weight:800}.pv.sales .stat .l{font-size:10px;color:#8a96b0;text-transform:uppercase;letter-spacing:.06em;margin-top:3px}
.pv.sales .tags span{background:#fff;border:1.5px solid #16284d;color:#16284d;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:6px}
.pv.sales .tags.g span{border-color:#1faa6b;color:#157a4d}
.pv.sales .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #dce1ea}.pv.sales .reg .m{color:#8a96b0;font-size:12px}
.pv.sales .item{padding:10px 0;border-bottom:1px solid #dce1ea}.pv.sales .item:last-child{border:none}
.pv.sales .item .role2{font-weight:700;font-size:15px;color:#16284d}.pv.sales .item .org{color:#1faa6b;font-weight:600;font-size:13px}.pv.sales .item .yr{color:#9aa3b6;font-size:12px}.pv.sales .item p{color:#5f6678;font-size:13.5px;margin-top:3px}
.pv.sales .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- SERVER / WAITER ---- */
.pv.server{background:#fbf7ec}
.pv.server .gc{background:#c0392b;color:#fff;text-align:center;font-family:Consolas,monospace;font-size:11px;letter-spacing:.3em;text-transform:uppercase;padding:6px}
.pv.server .head{padding:18px 24px;border-bottom:2px dashed #d8cba8}
.pv.server .nm{font-size:25px;color:#2a2620;font-family:Georgia,serif}.pv.server .role{color:#c0392b;font-weight:700;font-size:14px}.pv.server .ct{font-size:12px;color:#7a705f;margin-top:6px}
.pv.server .meta{display:flex;margin-top:12px;border:1px solid #d8cba8}
.pv.server .meta div{flex:1;padding:6px 9px;border-right:1px solid #d8cba8;text-align:center}.pv.server .meta div:last-child{border-right:none}
.pv.server .meta .k{display:block;font-family:Consolas,monospace;color:#a8997a;font-size:9px;letter-spacing:.08em}.pv.server .meta .v{color:#2a2620;font-weight:700;font-size:12.5px}
.pv.server h2{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#2a2620;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.server h2::before{content:"";width:7px;height:7px;border-radius:50%;background:#c0392b}.pv.server h2::after{content:"";flex:1;border-top:1px dashed #e0d4b8}
.pv.server .obj{background:#fff;border:1px solid #ecdfc4;border-left:4px solid #c0392b;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.server .tags span{background:#fff;border:1px solid #c0392b;color:#8a2a20;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.server .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px dashed #e0d4b8}.pv.server .reg .m{font-family:Consolas,monospace;color:#a8997a;font-size:11.5px}
.pv.server .item{padding:10px 0;border-bottom:1px dashed #e0d4b8}.pv.server .item:last-child{border:none}
.pv.server .item .role2{font-weight:700;font-size:15px;color:#2a2620}.pv.server .item .org{color:#c0392b;font-weight:600;font-size:13px}.pv.server .item .yr{color:#a8997a;font-size:12px}.pv.server .item p{color:#6a604f;font-size:13.5px;margin-top:3px}
.pv.server .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- CUSTOMER SERVICE REP ---- */
.pv.csr{background:#eef1fb}
.pv.csr .head{background:#3a4fd0;color:#fff;padding:22px 26px;display:flex;gap:15px;align-items:flex-start}
.pv.csr .hs{width:50px;height:50px;border-radius:13px;background:rgba(255,255,255,.16);display:grid;place-items:center;flex:none}
.pv.csr .hs svg{width:28px;height:28px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.pv.csr .nm{font-size:24px;color:#fff}.pv.csr .role{color:#c9d2f7;font-weight:700;font-size:14px}.pv.csr .ct{font-size:12px;color:#bcc6f3;margin-top:5px}
.pv.csr .status{margin-left:auto;background:#10331f;color:#5fe39a;border:1px solid #2a6b45;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px}
.pv.csr h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#2a3aa0;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.csr h2::after{content:"";flex:1;height:2px;background:#d8def5}
.pv.csr .obj{background:#fff;border:1px solid #dde3f7;border-left:4px solid #3a4fd0;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.csr .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}
.pv.csr .stat{background:#fff;border:1px solid #dde3f7;border-radius:10px;padding:13px;text-align:center}
.pv.csr .stat .n{font-size:20px;font-weight:800;color:#3a4fd0}.pv.csr .stat .l{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#7a83b0;margin-top:3px}
.pv.csr .tags span{background:#fff;border:1.5px solid #3a4fd0;color:#2a3aa0;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:6px}
.pv.csr .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #dde3f7}.pv.csr .reg .m{color:#7a83b0;font-size:12px}
.pv.csr .item{padding:10px 0;border-bottom:1px solid #dde3f7}.pv.csr .item:last-child{border:none}
.pv.csr .item .role2{font-weight:700;font-size:15px;color:#2a3aa0}.pv.csr .item .org{color:#3a4fd0;font-weight:600;font-size:13px}.pv.csr .item .yr{color:#9aa1cc;font-size:12px}.pv.csr .item p{color:#5f6688;font-size:13.5px;margin-top:3px}
.pv.csr .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- MANAGER / TEAM LEAD ---- */
.pv.manager{background:#eef1f6}
.pv.manager .head{background:#1f2a44;color:#fff;padding:22px 26px;border-bottom:4px solid #d99a2b}
.pv.manager .nm{font-size:26px;color:#fff}.pv.manager .role{color:#e6b75a;font-weight:700;font-size:14px}.pv.manager .ct{font-size:12px;color:#b6bed0;margin-top:8px}
.pv.manager .teamviz{text-align:center;padding:16px;background:#fff;border:1px solid #dce1ea;border-radius:12px;margin-bottom:18px}
.pv.manager .teamviz .mgr{width:46px;height:46px;border-radius:50%;background:#1f2a44;color:#fff;display:grid;place-items:center;font-weight:700;margin:0 auto;font-size:15px}
.pv.manager .teamviz .conn{width:1px;height:14px;background:#cdd3de;margin:2px auto}
.pv.manager .teamviz .reports{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.pv.manager .teamviz .rep{width:22px;height:22px;border-radius:50%;background:color-mix(in srgb,#d99a2b 22%,#fff);border:1px solid #d99a2b}
.pv.manager .teamviz .lbl{font-size:11.5px;color:#6a7286;margin-top:9px}
.pv.manager h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1f2a44;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.manager h2::after{content:"";flex:1;height:2px;background:#dce1ea}
.pv.manager .obj{background:#fff;border:1px solid #dce1ea;border-left:4px solid #d99a2b;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.manager .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}
.pv.manager .stat{background:#1f2a44;color:#e6b75a;border-radius:10px;padding:13px;text-align:center}
.pv.manager .stat .n{font-size:18px;font-weight:800}.pv.manager .stat .l{font-size:10px;color:#9aa3bb;text-transform:uppercase;letter-spacing:.06em;margin-top:3px}
.pv.manager .tags span{background:#fff;border:1.5px solid #1f2a44;color:#1f2a44;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:6px}
.pv.manager .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #dce1ea}.pv.manager .reg .m{color:#9aa3bb;font-size:12px}
.pv.manager .item{padding:10px 0;border-bottom:1px solid #dce1ea}.pv.manager .item:last-child{border:none}
.pv.manager .item .role2{font-weight:700;font-size:15px;color:#1f2a44}.pv.manager .item .org{color:#b07d18;font-weight:600;font-size:13px}.pv.manager .item .yr{color:#9aa3bb;font-size:12px}.pv.manager .item p{color:#5f6678;font-size:13.5px;margin-top:3px}
.pv.manager .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- FLIGHT ATTENDANT ---- */
.pv.flightattendant{background:#eef2f6}
.pv.flightattendant .bp{display:flex}
.pv.flightattendant .bp-main{flex:1;background:#15315e;color:#fff;padding:20px 24px}
.pv.flightattendant .bp-top{font-family:Consolas,monospace;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#9ec7e6;margin-bottom:10px}
.pv.flightattendant .nm{font-size:25px;color:#fff}.pv.flightattendant .role{color:#6fc1ea;font-weight:700;font-size:14px}.pv.flightattendant .ct{font-size:12px;color:#b7c6da;margin-top:6px}
.pv.flightattendant .bp-stub{width:128px;flex:none;border-left:2px dashed rgba(255,255,255,.4);padding:18px 16px;background:#11284c;color:#fff;display:flex;flex-direction:column;justify-content:center}
.pv.flightattendant .bp-k{font-family:Consolas,monospace;font-size:9px;letter-spacing:.1em;color:#7fa4c8}
.pv.flightattendant .bp-v{font-size:14px;font-weight:700;color:#fff;margin-bottom:9px}
.pv.flightattendant .barcode{height:32px;margin-top:4px;background:repeating-linear-gradient(90deg,#fff 0 2px,transparent 2px 4px,#fff 4px 5px,transparent 5px 8px)}
.pv.flightattendant h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#15315e;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.flightattendant h2::after{content:"";flex:1;height:2px;background:#d7e0ea}
.pv.flightattendant .obj{background:#fff;border:1px solid #dbe3ec;border-left:4px solid #2f9fd6;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.flightattendant .vitals{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}
.pv.flightattendant .vit{background:#fff;border:1px solid #dbe3ec;border-radius:9px;padding:11px;text-align:center}
.pv.flightattendant .vit .n{font-size:15px;font-weight:800;color:#15315e}.pv.flightattendant .vit .l{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#6a8298;margin-top:3px}
.pv.flightattendant .tags span{background:#eaf4fb;border:1px solid #2f9fd6;color:#1a5f8a;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.flightattendant .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #dbe3ec}.pv.flightattendant .reg .m{font-family:Consolas,monospace;color:#6a8298;font-size:11.5px}
.pv.flightattendant .item{padding:10px 0;border-bottom:1px solid #dbe3ec}.pv.flightattendant .item:last-child{border:none}
.pv.flightattendant .item .role2{font-weight:700;font-size:15px;color:#15315e}.pv.flightattendant .item .org{color:#2f9fd6;font-weight:600;font-size:13px}.pv.flightattendant .item .yr{color:#9ab2c6;font-size:12px}.pv.flightattendant .item p{color:#5f7689;font-size:13.5px;margin-top:3px}
.pv.flightattendant .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- TATTOO ARTIST ---- */
.pv.tattoo{background:#ededed}
.pv.tattoo .head{background:#141414;color:#fff;padding:22px 26px;display:flex;gap:15px;align-items:center;border-bottom:4px solid #c41e3a}
.pv.tattoo .em{width:52px;height:52px;border-radius:50%;background:#c41e3a;display:grid;place-items:center;flex:none}.pv.tattoo .em svg{width:28px;height:28px;fill:#fff}
.pv.tattoo .nm{font-size:25px;color:#fff;font-family:Georgia,serif}.pv.tattoo .role{color:#e8808f;font-weight:700;font-size:14px}.pv.tattoo .ct{font-size:12px;color:#bdbdbd;margin-top:5px}
.pv.tattoo h2{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#141414;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.tattoo h2::before{content:"";width:8px;height:8px;background:#c41e3a;transform:rotate(45deg)}.pv.tattoo h2::after{content:"";flex:1;height:2px;background:#d6d6d6}
.pv.tattoo .obj{background:#fff;border:1px solid #dcdcdc;border-left:4px solid #c41e3a;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.tattoo .sheet{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.pv.tattoo .fl{background:#141414;border:2px solid #c41e3a;border-radius:4px;aspect-ratio:1;position:relative;display:grid;place-items:center;color:#e8e8e8;font-family:Georgia,serif;font-size:12px;text-align:center;padding:6px}
.pv.tattoo .fl .no{position:absolute;top:3px;left:5px;font-family:Consolas,monospace;font-size:9px;color:#e8808f;z-index:2}
.pv.tattoo .fl.has-img{padding:0;background:#000}
.pv.tattoo .fl.has-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pv.tattoo .fl .cap-ov{position:absolute;left:0;right:0;bottom:0;z-index:2;color:#fff;font-family:Georgia,serif;font-size:11px;padding:16px 6px 4px;background:linear-gradient(transparent,rgba(0,0,0,.82))}
.pv.tattoo .tags span{background:#141414;color:#fff;font-size:12px;font-weight:700;padding:4px 10px;border-radius:4px}
.pv.tattoo .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d6d6d6}.pv.tattoo .reg .m{font-family:Consolas,monospace;color:#888;font-size:11.5px}
.pv.tattoo .item{padding:10px 0;border-bottom:1px solid #d6d6d6}.pv.tattoo .item:last-child{border:none}.pv.tattoo .item .role2{font-weight:700;font-size:15px;color:#141414}.pv.tattoo .item .org{color:#c41e3a;font-weight:600;font-size:13px}.pv.tattoo .item .yr{color:#9a9a9a;font-size:12px}.pv.tattoo .item p{color:#5f5f5f;font-size:13.5px;margin-top:3px}
.pv.tattoo .cta{background:#c41e3a;color:#fff;border-radius:10px;padding:13px;text-align:center;font-weight:700;margin-top:8px}.pv.tattoo .cta small{display:block;color:#ffd0d6;font-size:12px;margin-top:3px}
.pv.tattoo .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- BUTCHER ---- */
.pv.butcher{background:#f6efe6}
.pv.butcher .head{background:#fff;border-bottom:2px solid #b3322c;padding:20px 24px;display:flex;gap:16px;align-items:center}
.pv.butcher .stamp{width:62px;height:62px;border-radius:50%;border:2px solid #b3322c;color:#b3322c;flex:none;display:grid;place-items:center;text-align:center;font-family:Georgia,serif;font-size:9px;font-weight:700;line-height:1.1;text-transform:uppercase;letter-spacing:.04em;transform:rotate(-8deg)}
.pv.butcher .nm{font-size:25px;color:#2a2620;font-family:Georgia,serif}.pv.butcher .role{color:#b3322c;font-weight:700;font-size:14px}.pv.butcher .ct{font-size:12px;color:#7a705f;margin-top:5px}
.pv.butcher h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#2a2620;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.butcher h2::before{content:"";width:8px;height:8px;border-radius:50%;background:#b3322c}.pv.butcher h2::after{content:"";flex:1;height:2px;background:#e3d6c4}
.pv.butcher .obj{background:#fff;border:1px solid #e3d6c4;border-left:4px solid #b3322c;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.butcher .tags span{background:#fff;border:1px solid #b3322c;color:#8a2a22;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:4px}
.pv.butcher .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #e3d6c4}.pv.butcher .reg .m{color:#a8997a;font-size:12.5px}
.pv.butcher .item{padding:10px 0;border-bottom:1px solid #e3d6c4}.pv.butcher .item:last-child{border:none}.pv.butcher .item .role2{font-weight:700;font-size:15px;color:#2a2620}.pv.butcher .item .org{color:#b3322c;font-weight:600;font-size:13px}.pv.butcher .item .yr{color:#a8997a;font-size:12px}.pv.butcher .item p{color:#6a604f;font-size:13.5px;margin-top:3px}
.pv.butcher .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- OPTOMETRIST ---- */
.pv.optometrist{background:#f2f7f7}
.pv.optometrist .head{background:linear-gradient(135deg,#2b7a78,#1f5e5c);color:#fff;padding:22px 26px;display:flex;gap:15px;align-items:center}
.pv.optometrist .eye{width:50px;height:50px;border-radius:14px;background:#fff;display:grid;place-items:center;flex:none}.pv.optometrist .eye svg{width:30px;height:30px;fill:none;stroke:#2b7a78;stroke-width:1.8}
.pv.optometrist .nm{font-size:25px;color:#fff}.pv.optometrist .role{color:#bfe3e1;font-weight:700;font-size:14px}.pv.optometrist .lic{font-family:Consolas,monospace;font-size:12px;color:#dcefee;margin-top:4px}.pv.optometrist .ct{font-size:12px;color:#cfe9e8;margin-top:5px}
.pv.optometrist .snellen{background:#fff;border:1px solid #d3e6e5;border-radius:10px;text-align:center;padding:14px;margin-bottom:18px;font-family:Georgia,serif;color:#1f3f3e;letter-spacing:.18em;line-height:1.35}
.pv.optometrist .snellen .l1{font-size:30px}.pv.optometrist .snellen .l2{font-size:22px}.pv.optometrist .snellen .l3{font-size:15px}.pv.optometrist .snellen .l4{font-size:11px;color:#6a908c}
.pv.optometrist h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1f5e5c;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.optometrist h2::after{content:"";flex:1;height:2px;background:#d3e6e5}
.pv.optometrist .obj{background:#e4f2f1;border-left:4px solid #2b7a78;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.optometrist .vitals{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}.pv.optometrist .vit{background:#fff;border:1px solid #d3e6e5;border-radius:9px;padding:11px;text-align:center}.pv.optometrist .vit .n{font-size:15px;font-weight:800;color:#2b7a78}.pv.optometrist .vit .l{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#6a908c;margin-top:3px}
.pv.optometrist .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}.pv.optometrist .svc{background:#fff;border:1px solid #d3e6e5;border-left:4px solid #2b7a78;border-radius:8px;padding:10px 12px}.pv.optometrist .svc .n{font-weight:700;font-size:13.5px}.pv.optometrist .svc .d{font-size:12px;color:#5f7a78}
.pv.optometrist .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d3e6e5}.pv.optometrist .reg .m{font-family:Consolas,monospace;color:#6a908c;font-size:11.5px}
.pv.optometrist .item{padding:10px 0;border-bottom:1px solid #d3e6e5}.pv.optometrist .item:last-child{border:none}.pv.optometrist .item .role2{font-weight:700;font-size:15px;color:#1f5e5c}.pv.optometrist .item .org{color:#2b7a78;font-weight:600;font-size:13px}.pv.optometrist .item .yr{color:#9ab8b6;font-size:12px}.pv.optometrist .item p{color:#5f7a78;font-size:13.5px;margin-top:3px}
.pv.optometrist .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- LIBRARIAN ---- */
.pv.librarian{background:#f0ead8}
.pv.librarian .head{background:#f5f0e1;border-bottom:1px solid #cbbf9b;padding:20px 24px;font-family:"Courier New",monospace;position:relative}
.pv.librarian .dewey{position:absolute;top:14px;right:18px;font-family:"Courier New",monospace;font-size:12px;color:#7c3a3a;text-align:center;line-height:1.2}
.pv.librarian .nm{font-size:24px;color:#2a2620;font-family:"Courier New",monospace;font-weight:700}.pv.librarian .role{color:#7c3a3a;font-weight:700;font-size:13.5px}.pv.librarian .ct{font-size:12px;color:#7a705f;margin-top:6px}
.pv.librarian h2{font-family:"Courier New",monospace;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#2a2620;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.librarian h2::after{content:"";flex:1;height:1px;background:#cbbf9b}
.pv.librarian .obj{background:#fff;border:1px solid #ddd3b3;border-left:4px solid #7c3a3a;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px;font-family:"Courier New",monospace}
.pv.librarian .tags span{background:#fff;border:1px solid #7c3a3a;color:#5e2c2c;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:4px}
.pv.librarian .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px dashed #cbbf9b}.pv.librarian .reg .m{font-family:"Courier New",monospace;color:#a8997a;font-size:11.5px}
.pv.librarian .item{padding:10px 0;border-bottom:1px dashed #cbbf9b}.pv.librarian .item:last-child{border:none}.pv.librarian .item .role2{font-weight:700;font-size:15px;color:#2a2620}.pv.librarian .item .org{color:#7c3a3a;font-weight:600;font-size:13px}.pv.librarian .item .yr{color:#a8997a;font-size:12px}.pv.librarian .item p{color:#6a604f;font-size:13.5px;margin-top:3px}
.pv.librarian .duedate{margin-top:8px;border:1px solid #cbbf9b;border-radius:6px;padding:10px;background:#fbf8ee}.pv.librarian .duedate .t{font-family:"Courier New",monospace;font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#7c3a3a;text-align:center;margin-bottom:8px}
.pv.librarian .duedate .stamps{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.pv.librarian .duedate .stamps span{font-family:"Courier New",monospace;font-size:10.5px;color:#7c3a3a;border:1px solid #c79a9a;border-radius:3px;padding:2px 7px;transform:rotate(-3deg)}
.pv.librarian .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- MAIL CARRIER ---- */
.pv.mailcarrier{background:#eef1f6}
.pv.mailcarrier .head{background:#1a3c8a;color:#fff;padding:22px 26px;display:flex;gap:16px;align-items:center;border-bottom:4px solid #c8202e}
.pv.mailcarrier .stamp{width:50px;height:58px;flex:none;background:#fff;color:#1a3c8a;display:grid;place-items:center;font-weight:800;font-size:18px;font-family:Georgia,serif;padding:3px;
  -webkit-mask:radial-gradient(circle at 3px 3px,transparent 2px,#000 2.5px) -3px -3px/8px 8px;mask:radial-gradient(circle at 3px 3px,transparent 2px,#000 2.5px) -3px -3px/8px 8px}
.pv.mailcarrier .pmk{width:54px;height:54px;border-radius:50%;border:2px solid rgba(255,255,255,.7);flex:none;display:grid;place-items:center;text-align:center;font-family:Consolas,monospace;font-size:8px;letter-spacing:.04em;color:#dbe4f5;line-height:1.2;text-transform:uppercase}
.pv.mailcarrier .nm{font-size:25px;color:#fff}.pv.mailcarrier .role{color:#aebfe0;font-weight:700;font-size:14px}.pv.mailcarrier .ct{font-size:12px;color:#b7c4e0;margin-top:5px}
.pv.mailcarrier h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1a3c8a;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.mailcarrier h2::after{content:"";flex:1;height:2px;background:#d6dded}
.pv.mailcarrier .obj{background:#fff;border:1px solid #d6dded;border-left:4px solid #1a3c8a;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.mailcarrier .vitals{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}.pv.mailcarrier .vit{background:#fff;border:1px solid #d6dded;border-radius:9px;padding:11px;text-align:center}.pv.mailcarrier .vit .n{font-size:15px;font-weight:800;color:#1a3c8a}.pv.mailcarrier .vit .l{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#7a85a8;margin-top:3px}
.pv.mailcarrier .tags span{background:#fff;border:1.5px solid #1a3c8a;color:#1a3c8a;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:5px}
.pv.mailcarrier .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d6dded}.pv.mailcarrier .reg .m{font-family:Consolas,monospace;color:#7a85a8;font-size:11.5px}
.pv.mailcarrier .item{padding:10px 0;border-bottom:1px solid #d6dded}.pv.mailcarrier .item:last-child{border:none}.pv.mailcarrier .item .role2{font-weight:700;font-size:15px;color:#1a3c8a}.pv.mailcarrier .item .org{color:#c8202e;font-weight:600;font-size:13px}.pv.mailcarrier .item .yr{color:#9aa3bf;font-size:12px}.pv.mailcarrier .item p{color:#5f6788;font-size:13.5px;margin-top:3px}
.pv.mailcarrier .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- BAKER ---- */
.pv.baker{background:#f7efe9}
.pv.baker .head{background:#fff;border-bottom:1px solid #ecd9d0;padding:18px 24px;position:relative}
.pv.baker .head::before{content:"Recipe";position:absolute;top:-1px;left:24px;background:#c96b8a;color:#fff;font-family:Georgia,serif;font-style:italic;font-size:12px;padding:3px 14px;border-radius:0 0 8px 8px}
.pv.baker .nm{font-size:25px;color:#5a3a44;font-family:Georgia,serif;margin-top:14px}.pv.baker .role{color:#c96b8a;font-weight:700;font-size:14px}.pv.baker .ct{font-size:12px;color:#9a7e86;margin-top:5px}
.pv.baker .px{background-image:repeating-linear-gradient(#fff 0 28px,#f3e2e8 28px 29px);background-attachment:local}
.pv.baker h2{font-family:Georgia,serif;font-size:14px;color:#b14f72;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.baker h2::before{content:"❀";color:#c96b8a}.pv.baker h2::after{content:"";flex:1;height:1px;background:#ecd1da}
.pv.baker .obj{background:#fff;border:1px solid #ecd1da;border-left:4px solid #c96b8a;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.baker .tags span{background:#fff;border:1px solid #c96b8a;color:#a4456a;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.baker .dish{margin-bottom:12px}.pv.baker .dish .n{font-weight:700;font-size:15px;color:#5a3a44;font-family:Georgia,serif}.pv.baker .dish .d{font-size:13px;color:#9a7e86;font-style:italic;margin-top:1px}
.pv.baker .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px dotted #e0c6cf}.pv.baker .reg .m{color:#b59aa2;font-size:12.5px}
.pv.baker .item{padding:10px 0;border-bottom:1px dotted #e0c6cf}.pv.baker .item:last-child{border:none}.pv.baker .item .role2{font-weight:700;font-size:15px;color:#5a3a44}.pv.baker .item .org{color:#c96b8a;font-weight:600;font-size:13px}.pv.baker .item .yr{color:#b59aa2;font-size:12px}.pv.baker .item p{color:#7a626a;font-size:13.5px;margin-top:3px}
.pv.baker .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- GAME DEVELOPER ---- */
.pv.gamedev{background:#0d0f1a;color:#e6e9f5;font-family:Consolas,"Cascadia Mono",monospace}
.pv.gamedev .head{background:#161a2e;color:#fff;padding:20px 24px;border-bottom:3px solid #6c4cff}
.pv.gamedev .nm{font-size:24px;color:#fff;letter-spacing:.02em}.pv.gamedev .role{color:#7af3a8;font-weight:700;font-size:14px}.pv.gamedev .ct{font-size:12px;color:#9aa0c8;margin-top:6px}
.pv.gamedev .xp{margin-top:12px}.pv.gamedev .xp .bar{height:12px;border:2px solid #6c4cff;border-radius:3px;background:#0d0f1a;overflow:hidden}.pv.gamedev .xp .bar i{display:block;height:100%;width:78%;background:repeating-linear-gradient(90deg,#6c4cff 0 8px,#8a6cff 8px 10px)}.pv.gamedev .xp .l{font-size:10px;color:#9aa0c8;margin-top:4px;display:flex;justify-content:space-between}
.pv.gamedev h2{font-size:13px;color:#ff5fa2;margin:18px 0 10px}.pv.gamedev h2::before{content:"> ";color:#7af3a8}
.pv.gamedev .obj{background:#161a2e;border-left:4px solid #6c4cff;padding:12px 15px;border-radius:0 9px 9px 0;font-size:13.5px;color:#c8cdec}
.pv.gamedev .tags span{background:#161a2e;border:1px solid #34406e;color:#9ad0ff;font-size:12.5px;padding:4px 10px;margin:0 6px 6px 0;display:inline-block;border-radius:5px}
.pv.gamedev .repo{border:1px solid #34406e;border-radius:8px;padding:12px 14px;margin-bottom:9px;background:#161a2e}.pv.gamedev .repo .n{color:#6c8cff;font-weight:700;font-size:14px}.pv.gamedev .repo .m{color:#9aa0c8;font-size:12px;margin-top:2px}.pv.gamedev .repo .d{color:#c8cdec;font-size:13px;margin-top:5px}
.pv.gamedev .ach{display:flex;align-items:center;gap:10px;background:#161a2e;border:1px solid #6c4cff;border-radius:8px;padding:9px 12px;margin-bottom:8px}.pv.gamedev .ach .ic{width:24px;height:24px;border-radius:5px;background:#6c4cff;color:#fff;display:grid;place-items:center;font-size:12px;flex:none}.pv.gamedev .ach .n{font-weight:700;color:#fff;font-size:13.5px}.pv.gamedev .ach .m{color:#9aa0c8;font-size:11.5px}
.pv.gamedev .item{padding:9px 0;border-bottom:1px solid #232845}.pv.gamedev .item:last-child{border:none}.pv.gamedev .item .role2{font-weight:700;font-size:15px;color:#fff}.pv.gamedev .item .org{color:#7af3a8;font-weight:600;font-size:13px}.pv.gamedev .item .yr{color:#9aa0c8;font-size:12px}.pv.gamedev .item p{color:#9aa0c8;font-size:12.5px;margin-top:2px}

/* ---- AIR TRAFFIC CONTROLLER ---- */
.pv.atc{background:#0a1410;color:#d6f5e0;font-family:Consolas,"Cascadia Mono",monospace}
.pv.atc .head{background:#0f1f17;color:#fff;padding:20px 24px;display:flex;gap:16px;align-items:center;border-bottom:2px solid #1f9d55}
.pv.atc .radar{width:64px;height:64px;flex:none}
.pv.atc .nm{font-size:23px;color:#fff;font-family:"Segoe UI",sans-serif}.pv.atc .role{color:#5fe39a;font-weight:700;font-size:14px}.pv.atc .lic{font-size:12px;color:#9ad6b4;margin-top:4px}.pv.atc .ct{font-size:12px;color:#8ab69c;margin-top:5px}
.pv.atc h2{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#5fe39a;margin:18px 0 11px;display:flex;align-items:center;gap:8px}.pv.atc h2::after{content:"";flex:1;height:1px;background:#1d3b2a}
.pv.atc .obj{background:#0f1f17;border-left:4px solid #1f9d55;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px;color:#c4ecd2}
.pv.atc .tags span{background:#0f1f17;border:1px solid #1f9d55;color:#7be0a4;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:5px}
.pv.atc .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #1d3b2a}.pv.atc .reg .m{color:#7a9d88;font-size:11.5px}
.pv.atc .item{padding:10px 0;border-bottom:1px solid #1d3b2a}.pv.atc .item:last-child{border:none}.pv.atc .item .role2{font-weight:700;font-size:15px;color:#fff}.pv.atc .item .org{color:#5fe39a;font-weight:600;font-size:13px}.pv.atc .item .yr{color:#7a9d88;font-size:12px}.pv.atc .item p{color:#9bbfa8;font-size:13px;margin-top:3px}
.pv.atc .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- FLORIST ---- */
.pv.florist{background:#f7f1f0}
.pv.florist .head{background:linear-gradient(135deg,#a85676,#8a4760);color:#fff;padding:22px 26px;display:flex;gap:15px;align-items:center}
.pv.florist .bq{width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.16);display:grid;place-items:center;flex:none}.pv.florist .bq svg{width:30px;height:30px;fill:none;stroke:#fff;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.pv.florist .nm{font-size:25px;color:#fff;font-family:Georgia,serif}.pv.florist .role{color:#f0cdd9;font-weight:700;font-size:14px}.pv.florist .ct{font-size:12px;color:#ecd3dc;margin-top:5px}
.pv.florist h2{font-family:Georgia,serif;font-size:14px;color:#8a4760;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.florist h2::before{content:"✿";color:#a85676}.pv.florist h2::after{content:"";flex:1;height:1px;background:#e6cdd5}
.pv.florist .obj{background:#fbeef2;border-left:4px solid #a85676;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px;font-style:italic}
.pv.florist .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}.pv.florist .svc{background:#fff;border:1px solid #ecd6dd;border-left:4px solid #a85676;border-radius:8px;padding:10px 12px}.pv.florist .svc .n{font-weight:700;font-size:13.5px;color:#8a4760}.pv.florist .svc .d{font-size:12px;color:#9a7a84}
.pv.florist .tags span{background:#fbeef2;border:1px solid #a85676;color:#8a4760;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.florist .item{padding:10px 0;border-bottom:1px solid #ecd6dd}.pv.florist .item:last-child{border:none}.pv.florist .item .role2{font-weight:700;font-size:15px;color:#8a4760}.pv.florist .item .org{color:#a85676;font-weight:600;font-size:13px}.pv.florist .item .yr{color:#bfa3ac;font-size:12px}.pv.florist .item p{color:#7a626a;font-size:13.5px;margin-top:3px}
.pv.florist .cta{background:#a85676;color:#fff;border-radius:10px;padding:13px;text-align:center;font-weight:700;margin-top:8px}.pv.florist .cta small{display:block;color:#f0cdd9;font-size:12px;margin-top:3px}
.pv.florist .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- BREWER ---- */
.pv.brewer{background:#f3ece0}
.pv.brewer .head{background:#2a2018;color:#fff;padding:20px 24px;border-bottom:5px solid #b5651d;display:flex;gap:15px;align-items:center}
.pv.brewer .can{width:46px;height:56px;border-radius:8px;background:#b5651d;flex:none;display:grid;place-items:center;color:#2a2018;font-weight:800;font-size:11px;font-family:Georgia,serif;text-align:center;line-height:1;border:2px solid #d9913f}
.pv.brewer .nm{font-size:25px;color:#fff;font-family:Georgia,serif}.pv.brewer .role{color:#e2a35a;font-weight:700;font-size:14px}.pv.brewer .ct{font-size:12px;color:#cbbba8;margin-top:5px}
.pv.brewer h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#5a4326;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.brewer h2::before{content:"";width:8px;height:8px;border-radius:50%;background:#b5651d}.pv.brewer h2::after{content:"";flex:1;height:2px;background:#e0d5c4}
.pv.brewer .obj{background:#fbf6ec;border-left:4px solid #b5651d;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.brewer .tags span{background:#fbf6ec;border:1px solid #b5651d;color:#7a4715;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.brewer .tap{display:flex;justify-content:space-between;gap:10px;align-items:baseline;padding:9px 0;border-bottom:1px dashed #e0d5c4}.pv.brewer .tap:last-child{border:none}.pv.brewer .tap .n{font-weight:700;font-size:15px;color:#2a2018;font-family:Georgia,serif}.pv.brewer .tap .d{font-size:12.5px;color:#9a8a72;font-style:italic}.pv.brewer .tap .abv{font-family:Consolas,monospace;font-size:12px;color:#b5651d;font-weight:700;white-space:nowrap}
.pv.brewer .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px dashed #e0d5c4}.pv.brewer .reg .m{color:#a8997a;font-size:12.5px}
.pv.brewer .item{padding:10px 0;border-bottom:1px dashed #e0d5c4}.pv.brewer .item:last-child{border:none}.pv.brewer .item .role2{font-weight:700;font-size:15px;color:#2a2018}.pv.brewer .item .org{color:#b5651d;font-weight:600;font-size:13px}.pv.brewer .item .yr{color:#a8997a;font-size:12px}.pv.brewer .item p{color:#6a604f;font-size:13.5px;margin-top:3px}
.pv.brewer .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- VETERINARIAN ---- */
.pv.vet{background:#eef7f5}
.pv.vet .head{background:linear-gradient(135deg,#2a9d8f,#1f7a6f);color:#fff;padding:22px 26px;display:flex;gap:15px;align-items:center}
.pv.vet .paw{width:50px;height:50px;border-radius:14px;background:#fff;display:grid;place-items:center;flex:none}.pv.vet .paw svg{width:28px;height:28px;fill:#2a9d8f}
.pv.vet .nm{font-size:25px;color:#fff}.pv.vet .role{color:#bfe6e0;font-weight:700;font-size:14px}.pv.vet .lic{font-family:Consolas,monospace;font-size:12px;color:#dcf2ef;margin-top:4px}.pv.vet .ct{font-size:12px;color:#cfeae6;margin-top:5px}
.pv.vet h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1f7a6f;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.vet h2::after{content:"";flex:1;height:2px;background:#d3e8e5}
.pv.vet .obj{background:#e3f3f0;border-left:4px solid #2a9d8f;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.vet .vitals{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:18px}.pv.vet .vit{background:#fff;border:1px solid #d3e8e5;border-radius:9px;padding:11px;text-align:center}.pv.vet .vit .n{font-size:15px;font-weight:800;color:#2a9d8f}.pv.vet .vit .l{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#6a948e;margin-top:3px}
.pv.vet .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}.pv.vet .svc{background:#fff;border:1px solid #d3e8e5;border-left:4px solid #2a9d8f;border-radius:8px;padding:10px 12px}.pv.vet .svc .n{font-weight:700;font-size:13.5px}.pv.vet .svc .d{font-size:12px;color:#5f7a76}
.pv.vet .tags span{background:#e3f3f0;border:1px solid #2a9d8f;color:#1f7a6f;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:999px}
.pv.vet .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d3e8e5}.pv.vet .reg .m{font-family:Consolas,monospace;color:#6a948e;font-size:11.5px}
.pv.vet .item{padding:10px 0;border-bottom:1px solid #d3e8e5}.pv.vet .item:last-child{border:none}.pv.vet .item .role2{font-weight:700;font-size:15px;color:#1f7a6f}.pv.vet .item .org{color:#2a9d8f;font-weight:600;font-size:13px}.pv.vet .item .yr{color:#9ab8b4;font-size:12px}.pv.vet .item p{color:#5f7a76;font-size:13.5px;margin-top:3px}
.pv.vet .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- TAILOR ---- */
.pv.tailor{background:#efece6}
.pv.tailor .head{background:#2b2b2b;color:#fff;padding:20px 24px}
.pv.tailor .nm{font-size:25px;color:#fff;font-family:Georgia,serif}.pv.tailor .role{color:#cda86a;font-weight:700;font-size:14px}.pv.tailor .ct{font-size:12px;color:#bdbdbd;margin-top:6px}
.pv.tailor .tape{height:20px;background:#b08d57;background-image:repeating-linear-gradient(90deg,#3a2c12 0 1px,transparent 1px 12px),repeating-linear-gradient(90deg,#3a2c12 0 1.5px,transparent 1.5px 60px);border-bottom:2px solid #8f6f3e}
.pv.tailor h2{font-family:Georgia,serif;font-size:14px;color:#2b2b2b;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.tailor h2::before{content:"";width:8px;height:8px;border-radius:50%;background:#b08d57}.pv.tailor h2::after{content:"";flex:1;height:1px;background:#dcd6cc}
.pv.tailor .obj{background:#fff;border:1px solid #e0dacf;border-left:4px solid #b08d57;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.tailor .grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}.pv.tailor .svc{background:#fff;border:1px solid #e0dacf;border-left:4px solid #2b2b2b;border-radius:8px;padding:10px 12px}.pv.tailor .svc .n{font-weight:700;font-size:13.5px;color:#2b2b2b}.pv.tailor .svc .d{font-size:12px;color:#7a7468}
.pv.tailor .tags span{background:#fff;border:1px solid #2b2b2b;color:#2b2b2b;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:4px}
.pv.tailor .item{padding:10px 0;border-bottom:1px solid #e0dacf}.pv.tailor .item:last-child{border:none}.pv.tailor .item .role2{font-weight:700;font-size:15px;color:#2b2b2b}.pv.tailor .item .org{color:#a07d3a;font-weight:600;font-size:13px}.pv.tailor .item .yr{color:#a8a294;font-size:12px}.pv.tailor .item p{color:#6a6457;font-size:13.5px;margin-top:3px}
.pv.tailor .cta{background:#2b2b2b;color:#fff;border-radius:10px;padding:13px;text-align:center;font-weight:700;margin-top:8px}.pv.tailor .cta small{display:block;color:#cda86a;font-size:12px;margin-top:3px}
.pv.tailor .cols{display:grid;grid-template-columns:1.5fr 1fr;gap:22px}

/* ---- WEDDING PLANNER ---- */
.pv.weddingplanner{background:#f7f3ee;font-family:"Hoefler Text",Georgia,serif}
.pv.weddingplanner .head{background:#fbf8f2;border-bottom:1px solid #e3d9c6;padding:26px;text-align:center}
.pv.weddingplanner .eyebrow{font-size:11px;letter-spacing:.34em;text-transform:uppercase;color:#b89a5e;margin-bottom:10px}
.pv.weddingplanner .nm{font-size:34px;color:#3a3026;font-family:"Snell Roundhand","Brush Script MT","Segoe Script",cursive}
.pv.weddingplanner .role{font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:#7a6a52;margin-top:8px}
.pv.weddingplanner .ct{font-size:12px;color:#9a8a72;margin-top:10px}
.pv.weddingplanner h2{text-align:center;font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:#8a6d2a;margin:0 0 14px;display:flex;align-items:center;gap:12px;justify-content:center}.pv.weddingplanner h2::before,.pv.weddingplanner h2::after{content:"❦";color:#b89a5e}
.pv.weddingplanner .obj{text-align:center;font-style:italic;font-size:15.5px;color:#5a4f43;max-width:50ch;margin:0 auto 8px}
.pv.weddingplanner .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pv.weddingplanner .svc{border:1px solid #e3d9c6;border-radius:6px;padding:11px 13px;text-align:center;background:#fff}.pv.weddingplanner .svc .n{font-weight:600;font-size:14px;color:#3a3026}.pv.weddingplanner .svc .d{font-size:12px;color:#9a8a72;font-style:italic}
.pv.weddingplanner .tags{justify-content:center}.pv.weddingplanner .tags span{border:1px solid #b89a5e;color:#8a6d2a;font-size:12.5px;padding:4px 12px;border-radius:2px;background:transparent}
.pv.weddingplanner .item{padding:10px 0;border-bottom:1px dotted #d6c9ac;text-align:center}.pv.weddingplanner .item:last-child{border:none}.pv.weddingplanner .item .role2{font-weight:600;font-size:15px;color:#3a3026}.pv.weddingplanner .item .yr{color:#9a8a72;font-size:12.5px;font-style:italic}
.pv.weddingplanner .gal{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.pv.weddingplanner .celtile{aspect-ratio:3/2;border:1px solid #e3d9c6;border-radius:4px;position:relative;overflow:hidden;background:#fff;display:grid;place-items:center;text-align:center;padding:10px}
.pv.weddingplanner .celtile .cnm{font-weight:600;font-size:13.5px;color:#3a3026;line-height:1.25}
.pv.weddingplanner .celtile .cmeta{font-size:11.5px;color:#9a8a72;font-style:italic;margin-top:3px}
.pv.weddingplanner .celtile.has-img{padding:0;background:#000;border-color:#cdbf9e}
.pv.weddingplanner .celtile.has-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pv.weddingplanner .celtile .cap-ov{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:20px 8px 7px;background:linear-gradient(transparent,rgba(0,0,0,.72))}
.pv.weddingplanner .celtile .cap-ov .cnm{color:#fff}
.pv.weddingplanner .celtile .cap-ov .cmeta{color:#f0e6d0}
.pv.weddingplanner .cta{background:#3a3026;color:#fff;border-radius:8px;padding:13px;text-align:center;font-weight:600;margin-top:8px}.pv.weddingplanner .cta small{display:block;color:#d6b97a;font-size:12px;margin-top:3px}

/* ---- SCIENTIST ---- */
.pv.scientist{background:#eef3f8}
.pv.scientist .head{background:#1c3a5e;color:#fff;padding:20px 24px;display:flex;gap:15px;align-items:center;border-bottom:4px solid #2f6fb0}
.pv.scientist .el{width:54px;height:54px;border:2px solid #7fb2e0;border-radius:8px;flex:none;display:flex;flex-direction:column;justify-content:center;padding:4px 6px;color:#fff}
.pv.scientist .el .no{font-size:9px;color:#9ec7e6}.pv.scientist .el .sym{font-size:22px;font-weight:700;line-height:1}.pv.scientist .el .nm2{font-size:7px;color:#9ec7e6;text-transform:uppercase;letter-spacing:.04em}
.pv.scientist .nm{font-size:24px;color:#fff}.pv.scientist .role{color:#8fc1ea;font-weight:700;font-size:14px}.pv.scientist .ct{font-size:12px;color:#b7c9dc;margin-top:5px}
.pv.scientist .px{background-image:linear-gradient(#dfe8f1 1px,transparent 1px),linear-gradient(90deg,#dfe8f1 1px,transparent 1px);background-size:22px 22px}
.pv.scientist h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1c3a5e;margin:0 0 12px;display:flex;align-items:center;gap:8px}.pv.scientist h2::after{content:"";flex:1;height:2px;background:#d3deea}
.pv.scientist .obj{background:#fff;border:1px solid #d3deea;border-left:4px solid #2f6fb0;padding:12px 15px;border-radius:0 9px 9px 0;font-size:14px}
.pv.scientist .tags span{background:#fff;border:1px solid #2f6fb0;color:#1f5288;font-size:12.5px;font-weight:600;padding:4px 11px;border-radius:5px}
.pv.scientist .reg{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #d3deea}.pv.scientist .reg .m{color:#8a9aac;font-size:12px}
.pv.scientist .item{padding:10px 0;border-bottom:1px solid #d3deea}.pv.scientist .item:last-child{border:none}.pv.scientist .item .role2{font-weight:700;font-size:15px;color:#1c3a5e}.pv.scientist .item .org{color:#2f6fb0;font-weight:600;font-size:13px}.pv.scientist .item .yr{color:#9aacbe;font-size:12px}.pv.scientist .item p{color:#5f6e80;font-size:13.5px;margin-top:3px}
.pv.scientist .cols{display:grid;grid-template-columns:1.6fr 1fr;gap:22px}

/* ---- VALUATION / FINANCIAL CONSULTANT (tear sheet) ---- */
.pv.valuation{background:#fff}
.pv.valuation .head{background:#16243d;color:#fff;padding:24px 28px}
.pv.valuation .nm{font-size:29px;font-weight:700;color:#fff;letter-spacing:-.01em}
.pv.valuation .role{color:#7fc6bd;font-weight:600;font-size:14.5px;margin-top:2px}
.pv.valuation .jt{display:inline-block;margin-top:8px;font-size:12.5px;font-weight:700;letter-spacing:.02em;color:#062b27;background:#5ad1be;padding:3px 11px;border-radius:5px}
.pv.valuation .ct{font-size:12.5px;color:#aebccd;margin-top:10px}
.pv.valuation .badges{margin-top:12px;display:flex;gap:7px;flex-wrap:wrap}
.pv.valuation .badges span{font-size:11.5px;font-weight:700;letter-spacing:.04em;background:rgba(255,255,255,.08);border:1px solid rgba(127,198,189,.5);color:#cdeae5;padding:3px 10px;border-radius:5px}
.pv.valuation .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:#e4e8ee}
.pv.valuation .stat{background:#fff;padding:16px;text-align:center}
.pv.valuation .stat .n{font-size:22px;font-weight:800;color:#16243d}
.pv.valuation .stat .l{font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;color:#8a93a3;margin-top:3px}
.pv.valuation .lede{font-size:15.5px;line-height:1.6;color:#39414f;border-left:4px solid #0d9488;padding-left:14px;margin:4px 0 22px}
.pv.valuation h2{font-size:11.5px;letter-spacing:.13em;text-transform:uppercase;color:#16243d;margin:0 0 12px;display:flex;align-items:center;gap:9px}
.pv.valuation h2::after{content:"";flex:1;height:2px;background:#e4e8ee}
.pv.valuation .eng{padding:9px 0;border-bottom:1px solid #eef0f4}.pv.valuation .eng:last-child{border:none}
.pv.valuation .eng .t{font-weight:700;font-size:14px;color:#16243d}.pv.valuation .eng .d{font-size:12.5px;color:#6b7686;margin-top:1px}
.pv.valuation .tags span{font-size:12px;font-weight:600;background:#eef6f4;border:1px solid #0d9488;color:#0b6b60;padding:4px 10px;border-radius:999px}
.pv.valuation .reg{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;padding:7px 0;border-bottom:1px dotted #d8dde4}.pv.valuation .reg:last-child{border:none}.pv.valuation .reg .m{font-family:Consolas,monospace;font-size:11.5px;color:#8a93a3;white-space:nowrap}
.pv.valuation .item{padding:8px 0;border-bottom:1px solid #eef0f4}.pv.valuation .item:last-child{border:none}
.pv.valuation .item .role2{font-weight:700;font-size:13.5px;color:#16243d}.pv.valuation .item .org{font-size:12.5px;color:#0d9488}.pv.valuation .item .yr{font-size:11.5px;color:#9aa3b2}
.pv.valuation .cols{display:grid;grid-template-columns:1.4fr 1fr;gap:26px}
.pv.valuation .ew-stats{display:flex;gap:20px;margin-bottom:10px}
.pv.valuation .ews .n{display:block;font-size:18px;font-weight:800;color:#16243d}
.pv.valuation .ews .l{font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#8a93a3}
`;
const st=document.createElement('style');st.textContent=PREVIEW_CSS;document.head.appendChild(st);

/* ============================================================
   shared field-schema pieces
   ============================================================ */
const IDENT=[
  {k:'name',l:'Full name',t:'text'},
  {k:'role',l:'Headline',t:'text'},
  {k:'title',l:'Title (e.g. Manager, Principal)',t:'text'},
  {k:'org',l:'Business / company (optional)',t:'text'},
  {k:'location',l:'Location',t:'text'},
  {k:'email',l:'Email',t:'text'},
  {k:'phone',l:'Phone',t:'text'},
];

/* ============================================================
   PRESETS  (industry templates)
   ============================================================ */
const PRESETS={

chef:{label:'Chef / Culinary',emoji:'🍽',blurb:'A menu, not a résumé — signature dishes, kitchens & cuisines.',
  swatch:'linear-gradient(135deg,#7a2e2a,#a9803a)',fieldHint:['Signature Dishes','Provenance','Cuisines'],
  schema:[
    {title:'Philosophy',fields:[{k:'philosophy',l:'Cooking philosophy',t:'area'}]},
    {title:'Signature Dishes',rep:'dishes',addLabel:'Add a dish',item:[{k:'name',l:'Dish',t:'text',full:1},{k:'pr',l:'Label (e.g. house classic)',t:'text'},{k:'ds',l:'Description',t:'text',full:1}]},
    {title:'Provenance (kitchens)',rep:'kitchens',addLabel:'Add a kitchen',item:[{k:'rest',l:'Restaurant',t:'text'},{k:'star',l:'Stars (e.g. ★★)',t:'text'},{k:'pos',l:'Position',t:'text'},{k:'meta',l:'Meta (city · note)',t:'text'},{k:'yr',l:'Years',t:'text',full:1}]},
    {title:'Stations & Cuisines',fields:[{k:'stations',l:'Stations mastered (comma-separated)',t:'tags'},{k:'cuisines',l:'Cuisines (comma-separated)',t:'tags'}]},
    {title:'Accolades & Certification',rep:'accolades',addLabel:'Add an accolade',item:[{k:'name',l:'Accolade / certification',t:'text'},{k:'meta',l:'Detail',t:'text'}]},
  ],
  sample:{name:'Marco Velarde',role:'Executive Chef',org:'',location:'Charleston, SC',email:'chef@marsh-maypop.com',phone:'',
    philosophy:'Cook the place you\'re standing in. Source within fifty miles, waste nothing, and let the produce do the talking.',
    dishes:[{name:'Carolina Gold Risotto',pr:'house classic',ds:'heritage rice, smoked trout roe, brown-butter, charred ramp.'},{name:'Whole Hog, Two Ways',pr:'signature',ds:'nose-to-tail Ossabaw, sorghum lacquer, pickled chow-chow.'}],
    kitchens:[{rest:'Marsh & Maypop',star:'★★',pos:'Executive Chef & Partner',meta:'Charleston, SC · 70 seats',yr:'2020 – Present'},{rest:'Le Bernardin',star:'',pos:'Saucier · Fish Station',meta:'New York, NY · 3-Michelin',yr:'2013 – 2016'}],
    stations:['Sauté','Sauce','Garde Manger','Grill','Pastry'],cuisines:['Lowcountry','Coastal French','Fire / Hearth'],
    accolades:[{name:'James Beard — Best Chef: Southeast',meta:'Nominee, 2023 & 2024'},{name:'ServSafe Food Protection Manager',meta:'Certified · current'},{name:'The Culinary Institute of America',meta:'A.O.S. · 2011'}]},
  render(d){return `<div class="frame">
    <div class="estd">Established · Kitchen No. 7</div>
    <div class="nm">${esc(d.name)}</div>
    <div class="role">${esc(d.role)}</div>
    <div class="loc">${[d.org,d.location,d.email].filter(Boolean).map(esc).join(' · ')}</div>
    ${d.philosophy?`<div class="phil">"${esc(d.philosophy)}"</div>`:''}
    ${(d.dishes||[]).length?`<div class="ct">Signature Dishes</div>${d.dishes.map(x=>`<div class="dish"><div class="l"><span class="dn">${esc(x.name)}</span><span class="dots"></span><span class="pr">${esc(x.pr)}</span></div>${x.ds?`<div class="ds">${esc(x.ds)}</div>`:''}</div>`).join('')}`:''}
    ${(d.kitchens||[]).length?`<div class="ct">Provenance</div>${d.kitchens.map(x=>`<div class="prov"><div class="rowsplit"><span class="rest">${esc(x.rest)}${x.star?`<span class="star">${esc(x.star)}</span>`:''}</span><span class="yr">${esc(x.yr)}</span></div><div class="pos">${esc(x.pos)}</div><div class="meta">${esc(x.meta)}</div></div>`).join('')}`:''}
    ${tagArr(d.stations).length||tagArr(d.cuisines).length?`<div class="ct">Stations & Cuisines</div><div class="tags">${chips(d.stations)}${chips(d.cuisines)}</div>`:''}
    ${(d.accolades||[]).length?`<div class="ct" style="margin-top:22px">Accolades</div>${d.accolades.map(x=>`<div class="acc"><span>✦ ${esc(x.name)}</span><span class="m">${esc(x.meta)}</span></div>`).join('')}`:''}
  </div>`;}
},

painter:{label:'Painter',emoji:'🎨',blurb:'Services, projects & licensing — paint-swatch styling.',
  swatch:'linear-gradient(90deg,#2f6f63,#c8552e,#e0a73c,#3a6ea5)',fieldHint:['Services','Projects','Licensed & Insured'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Services',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Recent Projects',rep:'projects',addLabel:'Add a project',item:[{k:'n',l:'Project',t:'text'},{k:'yr',l:'Year',t:'text'},{k:'m',l:'Detail (size · location)',t:'text',full:1}]},
    {title:'Credentials & Finishes',fields:[{k:'creds',l:'Credentials (comma-separated)',t:'tags'},{k:'finishes',l:'Finishes & specialties (comma-separated)',t:'tags'}]},
    {title:'Coverage & Area',fields:[{k:'coverage',l:'Licensed & insured (e.g. $1M Liability)',t:'text'},{k:'area',l:'Service area',t:'area'}]},
  ],
  sample:{name:'Diego Morales',role:'Professional Painter · 12 Years',org:'Morales Custom Painting',location:'Austin, TX',email:'diego@moralespainting.com',phone:'(512) 555-0173',
    about:'Detail-obsessed residential & light-commercial painter. Clean lines, no over-spray, and a job site swept before I leave.',
    services:[{n:'Interior Painting',d:'Walls, ceilings, trim & doors'},{n:'Cabinet Refinishing',d:'Sprayed, factory-smooth finish'},{n:'Exterior Painting',d:'Siding, soffits, stucco'},{n:'Drywall & Prep',d:'Patch, skim, sand, caulk'}],
    projects:[{n:'Full Interior Repaint & Cabinets',yr:'2025',m:'3,400 sq ft custom home · Westlake'},{n:'Exterior + HOA Compliance',yr:'2024',m:'12-unit townhome community'}],
    creds:['EPA Lead-Safe Certified','OSHA 10','Bonded'],finishes:['Spray','Brush & Roll','Faux / Glaze','Epoxy Floors'],
    coverage:'$1M Liability',area:'Greater Austin — Westlake, Round Rock, Cedar Park. Free written estimates.'},
  render(d){return `<div class="sw"><i></i><i></i><i></i><i></i><i></i></div><div class="px">
    <div class="phead"><span class="roller"><svg viewBox="0 0 24 24"><rect x="2" y="4" width="13" height="6" rx="1.5"/><path d="M15 7h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-6a1 1 0 0 0-1 1v2"/><rect x="11" y="13" width="2" height="8" rx="1"/></svg></span>
      <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.org?`<div class="co">${esc(d.org)}</div>`:''}
      <div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    ${d.coverage?`<div class="badge" style="margin:16px 0">Licensed & Insured · ${esc(d.coverage)}</div>`:''}
    ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
    ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${d.services.map(x=>`<div class="svc"><div class="n">${esc(x.n)}</div><div class="d">${esc(x.d)}</div></div>`).join('')}</div></div>`:''}
    ${(d.projects||[]).length?`<div class="pv-sec"><h2>Recent Projects</h2>${d.projects.map(x=>`<div class="item"><div class="rowsplit"><span class="role2">${esc(x.n)}</span><span class="yr">${esc(x.yr)}</span></div><div class="org">${esc(x.m)}</div></div>`).join('')}</div>`:''}
    ${tagArr(d.finishes).length?`<div class="pv-sec"><h2>Finishes & Specialties</h2><div class="tags">${chips(d.finishes)}</div></div>`:''}
    ${tagArr(d.creds).length?`<div class="pv-sec"><h2>Credentials</h2><div class="tags">${chips(d.creds)}</div></div>`:''}
    ${d.area?`<div class="pv-sec"><h2>Service Area</h2><div class="d" style="color:#6a666c;font-size:13.5px">${esc(d.area)}</div></div>`:''}
  </div>`;}
},

architect:{label:'Architect',emoji:'📐',blurb:'A drawing sheet — selected works, registration & tools.',
  swatch:'linear-gradient(135deg,#13396b,#0f2d56)',fieldHint:['Selected Works','Registration','Tools'],
  schema:[
    {title:'Practice statement',fields:[{k:'statement',l:'Statement',t:'area'},{k:'exp',l:'Years experience (e.g. 14 YRS)',t:'text'}]},
    {title:'Selected Works',rep:'works',addLabel:'Add a project',item:[{k:'id',l:'No.',t:'text'},{k:'name',l:'Project',t:'text'},{k:'yr',l:'Year',t:'text'},{k:'meta',l:'Type · size',t:'text',full:1}]},
    {title:'Services & Tools',fields:[{k:'services',l:'Services (comma-separated)',t:'tags'},{k:'tools',l:'Tools / software (comma-separated)',t:'tags'}]},
    {title:'Registration',rep:'reg',addLabel:'Add registration',item:[{k:'name',l:'License / membership',t:'text'},{k:'meta',l:'Number / detail',t:'text'}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'Degree / school',t:'text'},{k:'meta',l:'Detail',t:'text'}]},
  ],
  sample:{name:'Elena Vasquez, AIA',role:'Registered Architect · Principal',org:'Vasquez Studio · Architecture + Urbanism',location:'Denver, CO',email:'elena@vasquezstudio.com',phone:'',
    exp:'14 YRS',
    statement:'I design buildings that are quietly generous — daylit, durable, and rooted in their place.',
    works:[{id:'P-117',name:'Larimer Courtyard Housing',yr:'2024',meta:'48 units · affordable · mass timber'},{id:'P-104',name:'Cherry Creek Public Library',yr:'2022',meta:'civic · adaptive reuse · LEED Gold'}],
    services:['Full Architectural Design','Feasibility & Zoning','Construction Admin','Adaptive Reuse'],tools:['Revit','AutoCAD','Rhino','Enscape'],
    reg:[{name:'Licensed Architect — CO',meta:'#AR-08842'},{name:'NCARB Certificate',meta:'reciprocal'},{name:'LEED AP BD+C',meta:'USGBC'}],
    edu:[{name:'M.Arch — University of Colorado',meta:'2010 · with distinction'},{name:'B.S. Arch — Cal Poly SLO',meta:'2008'}]},
  render(d){return `<div class="frame"><div class="px">
    <div class="tb"><div class="m"><div class="firm">${esc(d.org)}</div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div></div>
      <div class="s"><div><span class="k">SHEET</span><span>A-001</span></div><div><span class="k">LOC</span><span>${esc(d.location)}</span></div><div><span class="k">EXP</span><span>${esc(d.exp)}</span></div></div></div>
    ${d.statement?`<div class="stmt">${esc(d.statement)}</div>`:''}
    ${(d.works||[]).length?`<div class="pv-sec"><h2><span class="num">01</span> Selected Works</h2>${d.works.map(x=>`<div class="work"><span class="id">${esc(x.id)}</span><div><div class="nm">${esc(x.name)}</div><div class="meta">${esc(x.meta)}</div></div><span class="yr">${esc(x.yr)}</span></div>`).join('')}</div>`:''}
    <div class="cols">
      ${tagArr(d.services).length?`<div class="pv-sec"><h2><span class="num">02</span> Services</h2><div class="tags">${chips(d.services)}</div></div>`:''}
      ${tagArr(d.tools).length?`<div class="pv-sec"><h2><span class="num">03</span> Tools</h2><div class="tags">${chips(d.tools)}</div></div>`:''}
    </div>
    <div class="cols">
      ${(d.reg||[]).length?`<div class="pv-sec"><h2><span class="num">04</span> Registration</h2>${d.reg.map(x=>`<div class="reg"><span>${esc(x.name)}</span><span class="m">${esc(x.meta)}</span></div>`).join('')}</div>`:''}
      ${(d.edu||[]).length?`<div class="pv-sec"><h2><span class="num">05</span> Education</h2>${d.edu.map(x=>`<div class="reg"><span>${esc(x.name)}</span><span class="m">${esc(x.meta)}</span></div>`).join('')}</div>`:''}
    </div>
  </div></div>`;}
},

electrician:{label:'Electrician',emoji:'⚡',blurb:'License #, services & 24/7 availability — hazard styling.',
  swatch:'linear-gradient(135deg,#16181c,#ffd21e)',fieldHint:['License #','Services','Emergency'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'lic',l:'License number',t:'text'},{k:'coverage',l:'Coverage (e.g. $2M Liability · Bonded)',t:'text'},{k:'emergency',l:'Emergency line (e.g. 24/7 Emergency Calls)',t:'text'}]},
    {title:'Services',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Licenses & Certs',rep:'certs',addLabel:'Add a license/cert',item:[{k:'name',l:'License / certification',t:'text'},{k:'meta',l:'Number / detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Code & Skills',fields:[{k:'skills',l:'Code & skills (comma-separated)',t:'tags'}]},
    {title:'Service Area',fields:[{k:'area',l:'Service area',t:'area'}]},
  ],
  sample:{name:'Marcus Reed',role:'Master Electrician · 16 Years',org:'Reed Electric LLC',location:'Columbus, OH',email:'marcus@reedelectric.com',phone:'(614) 555-0156',
    about:'Licensed master electrician handling residential & commercial work to code, the first time. Clean installs, labeled panels, permits pulled.',
    lic:'#ME-44217',coverage:'$2M Liability · Bonded',emergency:'⚡ 24/7 Emergency Calls',
    services:[{n:'Panel Upgrades',d:'100A → 200A, sub-panels'},{n:'EV Charger Install',d:'Level 2, load calcs'},{n:'Whole-Home Rewires',d:'Knob-and-tube replacement'},{n:'Standby Generators',d:'Transfer switches'}],
    certs:[{name:'OH Master Electrician',meta:'#ME-44217',date:'2016'},{name:'OSHA 30 — Construction',meta:'safety',date:'2022'},{name:'NFPA 70E Arc-Flash',meta:'safety trained',date:'2021'}],
    skills:['NEC 2023','Load Calcs','Conduit Bending','Blueprint Reading'],
    area:'Greater Columbus — Dublin, Westerville, Hilliard, Grove City.'},
  render(d){return `<div class="hz"></div>
    <div class="head"><div class="bolt"><svg viewBox="0 0 24 24"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg></div>
      <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>
      <div class="lic">${d.lic?`LIC <b>${esc(d.lic)}</b> · `:''}${esc(d.org)}</div>
      <div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px"><div class="cols">
      <div>
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${d.services.map(x=>`<div class="svc"><div class="n">${esc(x.n)}</div><div class="d">${esc(x.d)}</div></div>`).join('')}</div></div>`:''}
      </div>
      <div>
        ${d.emergency?`<div class="emerg">${esc(d.emergency)}</div>`:''}
        ${d.coverage?`<div class="badge">${esc(d.coverage)}</div>`:''}
        ${(d.certs||[]).length?`<div class="pv-sec"><h2>Licenses</h2>${d.certs.map(x=>`<div class="reg"><span>${esc(x.name)}</span><span class="m">${esc(x.meta)}</span></div>`).join('')}</div>`:''}
        ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Code & Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
        ${d.area?`<div class="pv-sec"><h2>Service Area</h2><div style="font-size:13px;color:#63666e">${esc(d.area)}</div></div>`:''}
      </div>
    </div></div>`;}
},

plumber:{label:'Plumber',emoji:'🔧',blurb:'License #, services & 24/7 service — pipe & water styling.',
  swatch:'linear-gradient(135deg,#0e2d4d,#c0703a)',fieldHint:['License #','Services','Emergency'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'lic',l:'License number',t:'text'},{k:'coverage',l:'Coverage (e.g. $2M Liability · Bonded)',t:'text'},{k:'emergency',l:'Emergency line (e.g. 24/7 Emergency Service)',t:'text'}]},
    {title:'Services',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Licenses & Certs',rep:'certs',addLabel:'Add a license/cert',item:[{k:'name',l:'License / certification',t:'text'},{k:'meta',l:'Number / detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Systems & Skills',fields:[{k:'skills',l:'Systems & skills (comma-separated)',t:'tags'}]},
    {title:'Service Area',fields:[{k:'area',l:'Service area',t:'area'}]},
  ],
  sample:{name:'Tom Hartley',role:'Master Plumber · 18 Years',org:'Hartley Plumbing & Drain',location:'Portland, OR',email:'tom@hartleyplumbing.com',phone:'(503) 555-0139',
    about:'Master plumber for residential & commercial systems — repairs done right, installs to code, and straight talk on what actually needs fixing.',
    lic:'#MP-30519',coverage:'$2M Liability · Bonded',emergency:'🚿 24/7 Emergency Service',
    services:[{n:'Leak & Pipe Repair',d:'Detection & fixes'},{n:'Water Heaters',d:'Tank & tankless install'},{n:'Drain & Sewer',d:'Hydro-jet, camera, clear'},{n:'Gas Lines',d:'Install, repair, test'}],
    certs:[{name:'OR Master Plumber',meta:'#MP-30519',date:'2014'},{name:'Backflow Assembly Tester',meta:'state certified',date:'2019'},{name:'Medical Gas (NITC)',meta:'installer/brazer',date:'2020'}],
    skills:['UPC Code','PEX / Copper','Sewer Camera','Hydro-Jetting'],
    area:'Portland Metro — Beaverton, Gresham, Lake Oswego, Hillsboro.'},
  render(d){return `<div class="pipe"></div>
    <div class="head"><div class="em"><svg viewBox="0 0 24 24"><path d="M12 2s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/></svg></div>
      <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>
      <div class="lic">${d.lic?`LIC <b>${esc(d.lic)}</b> · `:''}${esc(d.org)}</div>
      <div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px"><div class="cols">
      <div>
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${d.services.map(x=>`<div class="svc"><div class="n">${esc(x.n)}</div><div class="d">${esc(x.d)}</div></div>`).join('')}</div></div>`:''}
      </div>
      <div>
        ${d.emergency?`<div class="emerg">${esc(d.emergency)}</div>`:''}
        ${d.coverage?`<div class="badge">${esc(d.coverage)}</div>`:''}
        ${(d.certs||[]).length?`<div class="pv-sec"><h2>Licenses</h2>${d.certs.map(x=>`<div class="reg"><span>${esc(x.name)}</span><span class="m">${esc(x.meta)}</span></div>`).join('')}</div>`:''}
        ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Systems & Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
        ${d.area?`<div class="pv-sec"><h2>Service Area</h2><div style="font-size:13px;color:#5d6b78">${esc(d.area)}</div></div>`:''}
      </div>
    </div></div>`;}
},

retail:{label:'Entry-Level Retail',emoji:'🛍',blurb:'First job? Leads with availability, attitude & references.',
  swatch:'linear-gradient(135deg,#1f3a5f,#ff6b5e)',fieldHint:['Availability','Why hire me','References'],
  schema:[
    {title:'About',fields:[{k:'want',l:'What you\'re seeking (e.g. Part-Time Sales Associate)',t:'text'},{k:'about',l:'Short intro',t:'area'}]},
    {title:'What I\'m Good At',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Availability',fields:[{k:'avail',l:'When you\'re free (comma-separated)',t:'tags'},{k:'hours',l:'Hours / note',t:'text'}]},
    {title:'Experience & Activities',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role / activity',t:'text'},{k:'yr',l:'When',t:'text'},{k:'org',l:'Where',t:'text',full:1},{k:'desc',l:'What you did',t:'text',full:1}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'School',t:'text'},{k:'meta',l:'Detail (expected year · GPA)',t:'text'}]},
    {title:'Why Hire Me & References',fields:[{k:'why',l:'Why hire me (comma-separated)',t:'tags'}],rep:'refs',addLabel:'Add reference',item:[{k:'name',l:'Reference name',t:'text'},{k:'meta',l:'Who they are',t:'text'}]},
  ],
  sample:{name:'Maya Thompson',role:'',org:'',location:'Greenville, SC',email:'maya.thompson@email.com',phone:'(864) 555-0148',
    want:'Seeking: Part-Time Sales Associate',
    about:'Friendly, dependable high-school junior looking for my first part-time retail role. I learn fast and show up on time — every time.',
    skills:['Customer service','Friendly & patient','Cash & POS basics','Teamwork','Always on time'],
    avail:['After school','Weekends','Evenings'],hours:'Up to 20 hrs/week · flexible on breaks',
    exp:[{role:'Student Store Volunteer',yr:'2024 – Present',org:'Greenville High School',desc:'Run the register at lunch and restock the spirit shop.'},{role:'Babysitter (self-employed)',yr:'2023 – Present',org:'Neighborhood families',desc:'Trusted with regular families; references happy to share.'}],
    edu:[{name:'Greenville High School',meta:'Expected 2027 · GPA 3.6'}],
    why:['Genuinely likes people','Reliable & punctual','Calm when it\'s busy','Eager to learn'],
    refs:[{name:'Ms. R. Carter',meta:'Business Teacher · on request'},{name:'Coach D. Ellis',meta:'Soccer Coach · on request'}]},
  render(d){const ini=(d.name||'?').split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
   return `<div class="aw"></div>
    <div class="head"><div class="badgec">${esc(ini)}</div><div><div class="nm">${esc(d.name)}</div>${d.want?`<span class="want">${esc(d.want)}</span>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About Me</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${tagArr(d.avail).length||d.hours?`<div class="pv-sec"><h2>Availability</h2><div class="avail"><div class="tags">${chips(d.avail)}</div>${d.hours?`<div class="hrs">${esc(d.hours)}</div>`:''}</div></div>`:''}
      ${tagArr(d.skills).length?`<div class="pv-sec"><h2>What I'm Good At</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience & Activities</h2>${d.exp.map(x=>`<div class="item"><div class="rowsplit"><span class="role2">${esc(x.role)}</span><span class="yr">${esc(x.yr)}</span></div><div class="org">${esc(x.org)}</div>${x.desc?`<p>${esc(x.desc)}</p>`:''}</div>`).join('')}</div>`:''}
      ${(d.edu||[]).length?`<div class="pv-sec"><h2>Education</h2>${d.edu.map(x=>`<div class="item"><div class="rowsplit"><span class="role2">${esc(x.name)}</span><span class="yr">${esc(x.meta)}</span></div></div>`).join('')}</div>`:''}
      ${tagArr(d.why).length?`<div class="pv-sec"><h2>Why Hire Me</h2><div class="tags">${chips(d.why)}</div></div>`:''}
      ${(d.refs||[]).length?`<div class="pv-sec"><h2>References</h2>${d.refs.map(x=>`<div class="item"><span class="role2">${esc(x.name)}</span><div class="org" style="color:#6c6f78;font-weight:400">${esc(x.meta)}</div></div>`).join('')}</div>`:''}
    </div>`;}
},

fastfood:{label:'Entry-Level Fast Food',emoji:'🍔',blurb:'First job, menu-board style — combo skills & hours.',
  swatch:'linear-gradient(135deg,#d2231f,#ffc425)',fieldHint:['Hire-Me Combo','Hours','References'],
  schema:[
    {title:'Header',fields:[{k:'permit',l:'Note (e.g. Age 16 · Work permit ready)',t:'text'}]},
    {title:'The Hire-Me Combo',fields:[{k:'combo',l:'Your strengths (comma-separated)',t:'tags'}]},
    {title:'My Hours',fields:[{k:'hours',l:'Hours — one per line, use | (e.g. Mon–Thu | 3:30–9 PM)',t:'area'},{k:'hoursnote',l:'Note (e.g. full-time over summer)',t:'text'}]},
    {title:'Experience & Activities',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role / activity',t:'text'},{k:'yr',l:'When',t:'text'},{k:'org',l:'Where',t:'text',full:1},{k:'desc',l:'What you did',t:'text',full:1}]},
    {title:'Extra Toppings',fields:[{k:'extras',l:'Bonus points (comma-separated)',t:'tags'}]},
    {title:'References',rep:'refs',addLabel:'Add reference',item:[{k:'name',l:'Reference name',t:'text'},{k:'meta',l:'Who they are',t:'text'}]},
  ],
  sample:{name:'Tyler Brooks',role:'Crew Member · Team Member',org:'',location:'Riverside, CA',email:'tyler.brooks@email.com',phone:'(951) 555-0192',
    permit:'Age 16 · Work permit ready',
    combo:['⚡ Works Fast','🤝 Team Player','😄 Stays Friendly','🧼 Clean & Safe','💵 Handles Cash','⏰ Reliable'],
    hours:'Mon–Thu | 3:30 PM – 9 PM\nFriday | 3:30 PM – 10 PM\nSaturday | Open – Close\nSunday | 11 AM – 8 PM',hoursnote:'Up to 18 hrs/week · full-time over summer',
    exp:[{role:'Concession Stand Volunteer',yr:'2024 – Present',org:'Riverside HS Booster Club',desc:'Take orders, run the register, keep the counter clean during a rush.'},{role:'Lawn Care (self-employed)',yr:'2023 – Present',org:'Neighborhood customers',desc:'Built up regular customers; manage my own schedule.'}],
    extras:['Bilingual (Spanish)','Calm under pressure','Reliable transport'],
    refs:[{name:'Ms. Alvarez',meta:'Teacher & Booster Lead · on request'},{name:'Mr. Nguyen',meta:'Lawn customer · on request'}]},
  render(d){return `<div class="board"><div class="serv"><span class="d"></span>Now Serving</div>
      <div class="nm">${esc((d.name||'').split(' ')[0])} <em>${esc((d.name||'').split(' ').slice(1).join(' '))}</em></div>
      <div class="role">${esc(d.role)}</div>
      <div class="ct">${[d.org,d.location,d.email,d.phone,d.permit].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${tagArr(d.combo).length?`<div class="combo"><div class="ch">The Hire-Me Combo #1</div><div class="items">${tagArr(d.combo).map(x=>`<div class="it">${esc(x)}</div>`).join('')}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${d.exp.map(x=>`<div class="item"><div class="rowsplit"><span class="role2">${esc(x.role)}</span><span class="yr">${esc(x.yr)}</span></div><div class="org">${esc(x.org)}</div>${x.desc?`<p>${esc(x.desc)}</p>`:''}</div>`).join('')}</div>`:''}
        </div>
        <div>
          ${lines(d.hours).length?`<div class="pv-sec"><h2>My Hours</h2><div class="hours">${lines(d.hours).map(l=>{const p=l.split('|');return `<div class="hr"><b>${esc((p[0]||'').trim())}</b><span class="t">${esc((p[1]||'').trim())}</span></div>`;}).join('')}</div>${d.hoursnote?`<div style="font-size:12px;color:#6f6a62;margin-top:8px">${esc(d.hoursnote)}</div>`:''}</div>`:''}
          ${tagArr(d.extras).length?`<div class="pv-sec"><h2>Extra Toppings</h2><div class="tags">${chips(d.extras)}</div></div>`:''}
        </div>
      </div>
      ${(d.refs||[]).length?`<div class="pv-sec"><h2>References</h2>${d.refs.map(x=>`<div class="item"><span class="role2">${esc(x.name)}</span><div class="org" style="color:#6f6a62;font-weight:400">${esc(x.meta)}</div></div>`).join('')}</div>`:''}
    </div>`;}
},

nurse:{label:'Nurse / Healthcare',emoji:'🩺',blurb:'A patient chart — license, units, certs & shifts.',
  swatch:'linear-gradient(135deg,#0e7c7b,#7fd4cf)',fieldHint:['License & Certs','Units','Shifts'],
  schema:[
    {title:'About',fields:[{k:'about',l:'Clinical summary',t:'area'},{k:'lic',l:'License (e.g. CA RN License #RN-558120)',t:'text'}]},
    {title:'Vitals',fields:[{k:'vYears',l:'Years experience',t:'text'},{k:'vSetting',l:'Primary setting',t:'text'},{k:'vShift',l:'Preferred shift',t:'text'}]},
    {title:'Specialties / Units',fields:[{k:'units',l:'Units (comma-separated)',t:'tags'}]},
    {title:'Clinical Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Certifications & Licensure',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Facility',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'Degree / school',t:'text'},{k:'meta',l:'Detail',t:'text'}]},
    {title:'Availability',fields:[{k:'avail',l:'Availability (comma-separated)',t:'tags'}]},
  ],
  sample:{name:'Priya Nair',role:'Registered Nurse · BSN, RN',org:'Mercy General Hospital',location:'Sacramento, CA',email:'priya.nair@email.com',phone:'(916) 555-0144',
    about:'Compassionate acute-care RN with a calm head in a code and a knack for patient teaching. Charge-nurse experience across busy med-surg and ER floors.',
    lic:'CA RN License #RN-558120',vYears:'8 yrs',vSetting:'Acute / ER',vShift:'Nights',
    units:['Emergency','Med-Surg','ICU step-down'],skills:['IV / phlebotomy','Triage','EHR (Epic)','Patient education','Wound care'],
    certs:[{name:'RN — California',meta:'#RN-558120',date:'2017'},{name:'BLS / ACLS',meta:'AHA',date:'2023'},{name:'PALS',meta:'AHA',date:'2023'},{name:'TNCC',meta:'trauma',date:'2022'}],
    exp:[{role:'Charge Nurse, ER',yr:'2021 – Present',org:'Mercy General Hospital',desc:'Lead a 12-bed pod; precept new grads and manage patient flow.'},{role:'Med-Surg RN',yr:'2017 – 2021',org:'Sutter Health',desc:'5:1 ratio; rapid-response team member.'}],
    edu:[{name:'B.S. Nursing — Sacramento State',meta:'2017'}],avail:['Nights','Weekends','Per-diem / travel']},
  render(d){return `<div class="head"><svg class="ekg" viewBox="0 0 400 44" preserveAspectRatio="none"><path d="M0 22 H115 l8 -15 l9 28 l8 -26 l7 13 H400"/></svg>
    <div class="hd"><div class="cross">✚</div><div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.lic?`<div class="lic">${esc(d.lic)}</div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div></div>
    <div class="px">
      ${(d.vYears||d.vSetting||d.vShift)?`<div class="vitals"><div class="vit"><div class="n">${esc(d.vYears||'—')}</div><div class="l">Experience</div></div><div class="vit"><div class="n">${esc(d.vSetting||'—')}</div><div class="l">Setting</div></div><div class="vit"><div class="n">${esc(d.vShift||'—')}</div><div class="l">Shift</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          ${(d.edu||[]).length?`<div class="pv-sec"><h2>Education</h2>${REG(d.edu)}</div>`:''}
        </div>
        <div>
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
          ${tagArr(d.units).length?`<div class="pv-sec"><h2>Units</h2><div class="tags">${chips(d.units)}</div></div>`:''}
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Clinical Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
          ${tagArr(d.avail).length?`<div class="pv-sec"><h2>Availability</h2><div class="tags">${chips(d.avail)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

teacher:{label:'Teacher / Educator',emoji:'🍎',blurb:'A chalkboard + report card — subjects, licensure & praise.',
  swatch:'linear-gradient(135deg,#2f4a3f,#b07a3c)',fieldHint:['Subjects & Grades','Licensure','Praise'],
  schema:[
    {title:'Teaching Philosophy',fields:[{k:'philosophy',l:'Your philosophy',t:'area'}]},
    {title:'Subjects & Grades',fields:[{k:'subjects',l:'Subjects (comma-separated)',t:'tags'},{k:'grades',l:'Grade levels (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'School / district',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Certification & Licensure',rep:'certs',addLabel:'Add a credential',item:[{k:'name',l:'License / endorsement',t:'text'},{k:'meta',l:'Detail',t:'text'}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'Degree / school',t:'text'},{k:'meta',l:'Year',t:'text'}]},
    {title:'What Students & Parents Say',rep:'quotes',addLabel:'Add a quote',item:[{k:'quote',l:'Quote',t:'text',full:1},{k:'who',l:'Who said it',t:'text',full:1}]},
    {title:'Strengths',fields:[{k:'skills',l:'Strengths (comma-separated)',t:'tags'}]},
  ],
  sample:{name:'Sarah Whitman',role:'5th Grade Teacher',org:'Oakwood Elementary',location:'Portland, OR',email:'s.whitman@email.com',phone:'',
    philosophy:'Every kid is a reader and a mathematician — they just haven\'t all found their door in yet. My classroom is calm, curious, and a little bit silly.',
    subjects:['Math','Reading','Science','Social Studies'],grades:['3rd','4th','5th'],
    exp:[{role:'5th Grade Teacher',yr:'2018 – Present',org:'Oakwood Elementary',desc:'Raised reading proficiency 18% over two years.'},{role:'Long-term Sub → 3rd Grade',yr:'2015 – 2018',org:'Riverside School District',desc:''}],
    certs:[{name:'OR Teaching License',meta:'Elementary Multi-Subject'},{name:'ESOL Endorsement',meta:'current'},{name:'CPR / First Aid',meta:'certified'}],
    edu:[{name:'M.Ed. — University of Oregon',meta:'2015'},{name:'B.A. — Portland State',meta:'2013'}],
    quotes:[{quote:'Ms. Whitman made my son excited about school again.',who:'Parent, 2024'},{quote:'Math is actually fun now.',who:'Student'}],
    skills:['Differentiation','PBIS','Project-based learning','Parent communication']},
  render(d){return `<div class="board"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${d.philosophy?`<div class="pv-sec"><h2>Teaching Philosophy</h2><div class="obj">"${esc(d.philosophy)}"</div></div>`:''}
      ${tagArr(d.subjects).length?`<div class="pv-sec"><h2>Subjects</h2><div class="tags">${chips(d.subjects)}</div></div>`:''}
      ${tagArr(d.grades).length?`<div class="pv-sec"><h2>Grade Levels</h2><div class="tags">${chips(d.grades)}</div></div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certification & Licensure</h2>${REG(d.certs)}</div>`:''}
      ${(d.edu||[]).length?`<div class="pv-sec"><h2>Education</h2>${REG(d.edu)}</div>`:''}
      ${(d.quotes||[]).length?`<div class="pv-sec"><h2>What Students & Parents Say</h2>${d.quotes.map(x=>`<div class="quote">"${esc(x.quote)}"<span class="who">— ${esc(x.who)}</span></div>`).join('')}</div>`:''}
      ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Strengths</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
    </div>`;}
},

developer:{label:'Software Developer',emoji:'💻',blurb:'A dark code editor — stack, repos & a commit-log career.',
  swatch:'linear-gradient(135deg,#0d1117,#39d353)',fieldHint:['Stack','Projects','Commit log'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About (shown as a // comment)',t:'area'}]},
    {title:'Stack',fields:[{k:'stack',l:'Languages & tools (comma-separated)',t:'tags'}]},
    {title:'Projects',rep:'projects',addLabel:'Add a project',item:[{k:'name',l:'Project / repo',t:'text'},{k:'meta',l:'Meta (★ stars · lang)',t:'text'},{k:'desc',l:'Description',t:'text',full:1}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'org',l:'Company',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'desc',l:'What you did',t:'text',full:1}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'Degree / school',t:'text'},{k:'meta',l:'Year',t:'text'}]},
  ],
  sample:{name:'Alex Rivera',role:'Full-Stack Software Engineer',org:'',location:'Remote · Austin, TX',email:'alex@alexrivera.dev',phone:'',
    about:'Pragmatic full-stack engineer who ships. I like clean APIs, fast feedback loops, and deleting code.',
    stack:['TypeScript','React','Node.js','Python','PostgreSQL','AWS','Docker'],
    projects:[{name:'ledgerline',meta:'★ 1.2k · TypeScript',desc:'Open-source double-entry accounting engine.'},{name:'pace',meta:'★ 340 · Go',desc:'CLI for load-testing HTTP services.'}],
    exp:[{role:'Senior Engineer',yr:'2021 – Present',org:'Northwind',desc:'Led migration to a typed API; cut p95 latency 40%.'},{role:'Software Engineer',yr:'2018 – 2021',org:'Bitlane',desc:'Built the billing service from scratch.'}],
    edu:[{name:'B.S. Computer Science — UT Austin',meta:'2018'}]},
  render(d){const lv=[0,1,0,2,3,1,4,2,0,3,4,1,2,0,4,3,1,2];const g=Array.from({length:56},(_,i)=>{const l=lv[i%lv.length];return `<i class="${l?'l'+l:''}"></i>`;}).join('');
   const hh=['a3f9c21','7b1e8d4','c0d4f12','19ab77e','f4c2a90'];
   return `<div class="bar"><i></i><i></i><i></i><span class="fn">${esc(slug(d.name)||'profile')}.md — Calling Card</span></div>
    <div class="px">
      <div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>
      <div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join('  ·  ')}</div>
      ${d.about?`<div class="comment">// about\n${esc(d.about)}</div>`:''}
      <div class="graph">${g}</div>
      ${tagArr(d.stack).length?`<div class="pv-sec"><h2>stack</h2><div class="tags">${chips(d.stack)}</div></div>`:''}
      ${(d.projects||[]).length?`<div class="pv-sec"><h2>projects</h2>${d.projects.map(x=>`<div class="repo"><div class="n">${esc(x.name)}</div><div class="m">${esc(x.meta)}</div>${x.desc?`<div class="d">${esc(x.desc)}</div>`:''}</div>`).join('')}</div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>experience</h2>${d.exp.map((x,i)=>`<div class="commit"><span class="h">${hh[i%hh.length]}</span><span><span class="role2">${esc(x.role)}</span> <span class="org">@ ${esc(x.org)}</span>${x.desc?`<p>${esc(x.desc)}</p>`:''}</span><span class="yr">${esc(x.yr)}</span></div>`).join('')}</div>`:''}
      ${(d.edu||[]).length?`<div class="pv-sec"><h2>education</h2>${d.edu.map(x=>`<div class="commit"><span class="role2">${esc(x.name)}</span><span class="yr">${esc(x.meta)}</span></div>`).join('')}</div>`:''}
    </div>`;}
},

realestate:{label:'Real Estate Agent',emoji:'🏠',blurb:'A listing sheet — "For Hire", track-record stats & areas.',
  swatch:'linear-gradient(135deg,#13294b,#c9a24a)',fieldHint:['Track record','Areas','Designations'],
  schema:[
    {title:'Listing',fields:[{k:'about',l:'Your pitch (like a listing description)',t:'area'},{k:'lic',l:'License # (e.g. AZ DRE #02114567)',t:'text'}]},
    {title:'Track Record',fields:[{k:'sClosed',l:'Homes closed',t:'text'},{k:'sVolume',l:'Volume',t:'text'},{k:'sYears',l:'Years',t:'text'}]},
    {title:'Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'Areas Served',fields:[{k:'areas',l:'Areas (comma-separated)',t:'tags'}]},
    {title:'Designations',fields:[{k:'designations',l:'Designations (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Brokerage',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Call to Action',fields:[{k:'cta',l:'CTA line',t:'text'}]},
  ],
  sample:{name:'Bianca Russo',role:'REALTOR® · Luxury & Residential',org:'Crestview Realty',location:'Scottsdale, AZ',email:'bianca@crestview.com',phone:'(480) 555-0117',
    about:'I sell Scottsdale like I live here — because I do. Sharp pricing, pro staging, and negotiation that protects your bottom line.',
    lic:'AZ DRE #02114567',sClosed:'140+',sVolume:'$92M',sYears:'11',
    specialties:['Residential','Luxury','First-time buyers','Relocation'],areas:['Scottsdale','Paradise Valley','Tempe','Cave Creek'],designations:['REALTOR®','GRI','ABR'],
    exp:[{role:'Senior Agent',yr:'2017 – Present',org:'Crestview Realty',desc:'Top 5% of office four years running.'},{role:'Agent',yr:'2014 – 2017',org:'Desert Sky Homes',desc:''}],
    cta:'Free home valuation — let\'s talk before you list.'},
  render(d){return `<div class="sign"><div class="rider">FOR HIRE</div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.lic?`<div class="lic">${esc(d.lic)}</div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    ${(d.sClosed||d.sVolume||d.sYears)?`<div class="stats"><div class="stat"><div class="n">${esc(d.sClosed||'—')}</div><div class="l">Homes Closed</div></div><div class="stat"><div class="n">${esc(d.sVolume||'—')}</div><div class="l">Volume</div></div><div class="stat"><div class="n">${esc(d.sYears||'—')}</div><div class="l">Years</div></div></div>`:''}
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
      ${tagArr(d.areas).length?`<div class="pv-sec"><h2>Areas Served</h2><div class="tags gold">${chips(d.areas)}</div></div>`:''}
      ${tagArr(d.designations).length?`<div class="pv-sec"><h2>Designations</h2><div class="tags gold">${chips(d.designations)}</div></div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      ${d.cta?`<div class="cta">${esc(d.cta)}<small>${esc(d.email||d.phone||'')}</small></div>`:''}
    </div>`;}
},

office:{label:'Office / Admin',emoji:'🗂',blurb:'A clean personnel file — skills, software & strengths.',
  swatch:'linear-gradient(135deg,#5a4a28,#d8c39a)',fieldHint:['Core skills','Software','Strengths'],
  schema:[
    {title:'Objective',fields:[{k:'about',l:'Objective / summary',t:'area'}]},
    {title:'Core Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Software & Tools',fields:[{k:'tools',l:'Software (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'Degree / school',t:'text'},{k:'meta',l:'Year',t:'text'}]},
    {title:'Certifications',fields:[{k:'certs',l:'Certifications (comma-separated)',t:'tags'}]},
    {title:'Strengths',fields:[{k:'strengths',l:'Strengths (comma-separated)',t:'tags'}]},
  ],
  sample:{name:'Jordan Lee',role:'Administrative Assistant · Office Coordinator',org:'',location:'Columbus, OH',email:'jordan.lee@email.com',phone:'(614) 555-0188',
    about:'Organized, unflappable office coordinator who keeps the trains running — calendars, vendors, travel, and the occasional small miracle.',
    skills:['Calendar & scheduling','Travel coordination','Expense reports','Customer service','Data entry','Event planning'],
    tools:['MS Office','Google Workspace','Salesforce','QuickBooks','Slack','Concur'],
    exp:[{role:'Office Coordinator',yr:'2020 – Present',org:'Brightpath Group',desc:'Support a 40-person office; cut supply spend 15%.'},{role:'Administrative Assistant',yr:'2016 – 2020',org:'Hale & Co.',desc:'Calendar & travel for three executives.'}],
    edu:[{name:'A.A. Business — Columbus State',meta:'2016'}],certs:['Microsoft Office Specialist','Notary Public'],strengths:['Discreet','Proactive','Calm under deadline','Detail-oriented']},
  render(d){return `<div class="tabwrap"><span class="tab2">Personnel File</span></div>
    <div class="folder">
      <div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>
      <div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div>
      <div style="height:14px"></div>
      ${d.about?`<div class="pv-sec"><h2>Objective</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          ${(d.edu||[]).length?`<div class="pv-sec"><h2>Education</h2>${REG(d.edu)}</div>`:''}
        </div>
        <div>
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Core Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
          ${tagArr(d.tools).length?`<div class="pv-sec"><h2>Software</h2><div class="tags">${chips(d.tools)}</div></div>`:''}
          ${tagArr(d.certs).length?`<div class="pv-sec"><h2>Certifications</h2><div class="tags">${chips(d.certs)}</div></div>`:''}
          ${tagArr(d.strengths).length?`<div class="pv-sec"><h2>Strengths</h2><div class="tags">${chips(d.strengths)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

driver:{label:'Driver / CDL',emoji:'🚛',blurb:'A highway sign + dashboard — CDL, endorsements & record.',
  swatch:'linear-gradient(135deg,#1f6b3a,#ffd21e)',fieldHint:['CDL & Endorsements','Safety record','Routes'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'cdl',l:'CDL class (e.g. Class A CDL)',t:'text'}]},
    {title:'Dashboard',fields:[{k:'miles',l:'Miles driven',t:'text'},{k:'years',l:'Years driving',t:'text'},{k:'record',l:'Safety record',t:'text'}]},
    {title:'Endorsements',fields:[{k:'endorsements',l:'Endorsements (comma-separated)',t:'tags'}]},
    {title:'Equipment',fields:[{k:'equipment',l:'Equipment (comma-separated)',t:'tags'}]},
    {title:'Route Types',fields:[{k:'routes',l:'Routes (comma-separated)',t:'tags'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Carrier',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Earl Dawson',role:'CDL-A Truck Driver · 14 Years',org:'',location:'Memphis, TN',email:'earl.dawson@email.com',phone:'(901) 555-0166',
    about:'Safety-first OTR driver with a clean record and on-time reputation. Comfortable solo or team, electronic logs, and tight dock windows.',
    cdl:'Class A CDL',miles:'1.4M',years:'14',record:'0 preventable',
    endorsements:['Hazmat','Tanker','Doubles/Triples'],equipment:['Dry van','Reefer','Flatbed'],routes:['OTR','Regional','Dedicated'],
    certs:[{name:'DOT Medical Card',meta:'current',date:'2024'},{name:'TWIC Card',meta:'valid',date:'2022'},{name:'Smith System',meta:'defensive driving',date:'2019'}],
    exp:[{role:'OTR Driver',yr:'2016 – Present',org:'Roadline Logistics',desc:'98.7% on-time over 400k+ miles.'},{role:'Regional Driver',yr:'2010 – 2016',org:'Delta Freight',desc:''}]},
  render(d){return `<div class="sign">${d.cdl?`<div class="cdl">${esc(d.cdl)}</div>`:''}<div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${(d.miles||d.years||d.record)?`<div class="dash"><div class="gauge"><div class="n">${esc(d.miles||'—')}</div><div class="l">Miles</div></div><div class="gauge"><div class="n">${esc(d.years||'—')}</div><div class="l">Years</div></div><div class="gauge"><div class="n">${esc(d.record||'—')}</div><div class="l">Safety</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${tagArr(d.endorsements).length?`<div class="pv-sec"><h2>Endorsements</h2><div class="tags">${chips(d.endorsements)}</div></div>`:''}
      ${tagArr(d.equipment).length?`<div class="pv-sec"><h2>Equipment</h2><div class="tags">${chips(d.equipment)}</div></div>`:''}
      ${tagArr(d.routes).length?`<div class="pv-sec"><h2>Route Types</h2><div class="tags">${chips(d.routes)}</div></div>`:''}
      ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
    </div>`;}
},

mechanic:{label:'Auto Mechanic',emoji:'🔧',blurb:'A garage work order — ASE certs, services & vehicles.',
  swatch:'linear-gradient(135deg,#1c1f24,#ff6a1a)',fieldHint:['ASE Certs','Services','Vehicles'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'badge',l:'Headline cert (e.g. ASE Master Certified)',t:'text'}]},
    {title:'Services / Specialties',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Vehicles',fields:[{k:'vehicles',l:'Makes / types (comma-separated)',t:'tags'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Shop',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Hector Ramos',role:'ASE Master Auto Technician · 13 Years',org:'Ramos Auto Care',location:'San Antonio, TX',email:'hector@ramosauto.com',phone:'(210) 555-0123',
    about:'Master tech who fixes it right the first time and tells you straight what\'s actually wrong. Diagnostics are my favorite puzzle.',
    badge:'ASE Master Certified',
    services:[{n:'Engine Diagnostics',d:'Drivability & check-engine'},{n:'Brakes & Suspension',d:'Pads, rotors, struts'},{n:'Electrical',d:'Wiring, batteries, alternators'},{n:'A/C Service',d:'Recharge & repair'}],
    certs:[{name:'ASE Master Technician',meta:'A1–A8',date:'2016'},{name:'ASE L1 Advanced',meta:'engine performance',date:'2018'},{name:'EPA 609',meta:'A/C',date:'2014'}],
    vehicles:['Domestic','Import','Diesel','Hybrid'],skills:['OBD-II diagnostics','Welding','Alignment','Brake lathe'],
    exp:[{role:'Lead Technician / Owner',yr:'2017 – Present',org:'Ramos Auto Care',desc:'Run a 3-bay shop with a 4.9-star reputation.'},{role:'Technician',yr:'2011 – 2017',org:'Firestone',desc:''}]},
  render(d){return `<div class="head"><div class="nm"><span class="gear">⚙</span> ${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px"><div class="cols">
      <div>
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
        ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      </div>
      <div>
        ${d.badge?`<div class="badge">${esc(d.badge)}</div>`:''}
        ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
        ${tagArr(d.vehicles).length?`<div class="pv-sec"><h2>Vehicles</h2><div class="tags">${chips(d.vehicles)}</div></div>`:''}
        ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
      </div>
    </div></div>`;}
},

stylist:{label:'Barber / Stylist',emoji:'💈',blurb:'A salon price menu — services, specialties & booking.',
  swatch:'linear-gradient(135deg,#2b2622,#d8a7a7)',fieldHint:['Service menu','Specialties','License'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Service Menu',rep:'menu',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'pr',l:'Price',t:'text'},{k:'d',l:'Detail',t:'text',full:1}]},
    {title:'Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'License & Training',rep:'certs',addLabel:'Add a credential',item:[{k:'name',l:'License / training',t:'text'},{k:'meta',l:'Detail',t:'text'}]},
    {title:'Where I\'ve Worked',rep:'exp',addLabel:'Add a shop',item:[{k:'role',l:'Title',t:'text'},{k:'org',l:'Shop / salon',t:'text'},{k:'yr',l:'Years',t:'text',full:1}]},
    {title:'Booking',fields:[{k:'cta',l:'Booking line',t:'text'}]},
  ],
  sample:{name:'Devon Clarke',role:'Master Barber & Stylist',org:'Fade & Co.',location:'Brooklyn, NY',email:'devon@fadeandco.com',phone:'(718) 555-0150',
    about:'Ten years behind the chair. Sharp fades, clean lines, and a conversation you actually enjoy.',
    menu:[{n:'Signature Cut & Style',pr:'$55',d:'consultation, cut, hot-towel finish'},{n:'Skin Fade',pr:'$40',d:'razor-clean, blended'},{n:'Beard Sculpt',pr:'$30',d:'line-up, trim, oil'},{n:'Color / Highlights',pr:'from $90',d:'glaze, balayage, gray blending'}],
    specialties:['Fades','Scissor work','Beard design','Color','Textured hair'],
    certs:[{name:'NY Master Barber License',meta:'current'},{name:'Cosmetology License',meta:'NY'},{name:'Wahl Education',meta:'advanced clipper'}],
    exp:[{role:'Master Barber',org:'Fade & Co.',yr:'2019 – Present'},{role:'Stylist',org:'Sharp Studio',yr:'2014 – 2019'}],
    cta:'Book online — walk-ins when the chair\'s open.'},
  render(d){return `<div class="head"><div class="pole"></div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${d.about?`<div class="obj">${esc(d.about)}</div>`:''}
      ${(d.menu||[]).length?`<div class="pv-sec"><h2>Service Menu</h2>${d.menu.map(x=>`<div class="menu"><div class="l"><span class="n">${esc(x.n)}</span><span class="dots"></span><span class="pr">${esc(x.pr)}</span></div>${x.d?`<div class="d">${esc(x.d)}</div>`:''}</div>`).join('')}</div>`:''}
      ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
      ${(d.certs||[]).length?`<div class="pv-sec"><h2>License & Training</h2>${REG(d.certs)}</div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Where I've Worked</h2>${d.exp.map(x=>`<div class="item"><div class="rowsplit"><span class="role2">${esc(x.org||x.role)}</span><span class="yr">${esc(x.yr)}</span></div><div class="org">${esc(x.role)}</div></div>`).join('')}</div>`:''}
      ${d.cta?`<div class="cta">${esc(d.cta)}<small>${esc(d.phone||d.email||'')}</small></div>`:''}
    </div>`;}
},

warehouse:{label:'Warehouse / Logistics',emoji:'📦',blurb:'A shipping label — skills, equipment & shift availability.',
  swatch:'linear-gradient(135deg,#1c1c1c,#c8a97e)',fieldHint:['Equipment','Performance','Shifts'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Performance',fields:[{k:'pYears',l:'Years',t:'text'},{k:'pAccuracy',l:'Pick accuracy',t:'text'},{k:'pSafety',l:'Safety record',t:'text'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Equipment',fields:[{k:'equipment',l:'Equipment (comma-separated)',t:'tags'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Availability',fields:[{k:'shifts',l:'Shifts (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Marcus Webb',role:'Warehouse Associate · Forklift Certified',org:'',location:'Louisville, KY',email:'marcus.webb@email.com',phone:'(502) 555-0179',
    about:'Reliable warehouse associate who hits rate without cutting corners on safety. Comfortable on equipment and on the floor.',
    pYears:'6 yrs',pAccuracy:'99.6%',pSafety:'620 days',
    skills:['Picking & packing','Shipping/receiving','Inventory','Cycle counts','Loading'],equipment:['Sit-down forklift','Reach truck','Pallet jack','RF scanner'],
    certs:[{name:'OSHA Forklift Certified',meta:'current'},{name:'OSHA 10',meta:'general industry'}],shifts:['1st shift','2nd shift','Weekends','Overtime OK'],
    exp:[{role:'Warehouse Associate II',yr:'2020 – Present',org:'Apex Distribution',desc:'Top picker on 2nd shift; train new hires.'},{role:'Material Handler',yr:'2018 – 2020',org:'GreenLeaf Foods',desc:''}]},
  render(d){return `<div class="label"><div class="lh"><span>CALLINGCARD · LABOR MANIFEST</span><span class="pri">AVAILABLE</span></div>
      <div class="lb"><div class="shipto">Candidate</div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div>
      <div class="barcode"></div><div class="barnum">${esc((slug(d.name).replace(/-/g,'')+'00000000').toUpperCase().slice(0,12))}</div></div></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${(d.pYears||d.pAccuracy||d.pSafety)?`<div class="pv-sec"><h2>Performance</h2><div class="grid"><div class="svc"><div class="n">${esc(d.pYears||'—')}</div><div class="d">Experience</div></div><div class="svc"><div class="n">${esc(d.pAccuracy||'—')}</div><div class="d">Accuracy</div></div><div class="svc"><div class="n">${esc(d.pSafety||'—')}</div><div class="d">Safety</div></div></div></div>`:''}
      ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
      ${tagArr(d.equipment).length?`<div class="pv-sec"><h2>Equipment</h2><div class="tags">${chips(d.equipment)}</div></div>`:''}
      ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
      ${tagArr(d.shifts).length?`<div class="pv-sec"><h2>Availability</h2><div class="tags">${chips(d.shifts)}</div></div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
    </div>`;}
},

accountant:{label:'Accountant / Bookkeeper',emoji:'🧮',blurb:'A ledger sheet — services, credentials & software.',
  swatch:'linear-gradient(135deg,#1b5e3f,#b89a3e)',fieldHint:['Credentials','Services','Software'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'lic',l:'License / credential line (e.g. CPA #IA-21884)',t:'text'}]},
    {title:'Services',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Credentials',rep:'certs',addLabel:'Add a credential',item:[{k:'name',l:'Credential',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Software',fields:[{k:'software',l:'Software (comma-separated)',t:'tags'}]},
    {title:'Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Firm / employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'Degree / school',t:'text'},{k:'meta',l:'Year',t:'text'}]},
  ],
  sample:{name:'Karen Foster, CPA',role:'Accountant · Small-Business Specialist',org:'Foster Books',location:'Des Moines, IA',email:'karen@fosterbooks.com',phone:'(515) 555-0131',
    about:'Numbers that reconcile and plain-English advice. I keep small businesses clean, compliant, and ready for tax season year-round.',
    lic:'CPA #IA-21884',
    services:[{n:'Tax Preparation',d:'Individual & business'},{n:'Bookkeeping',d:'Monthly close & reconciliation'},{n:'Payroll',d:'Filings & compliance'},{n:'Advisory',d:'Cash flow & forecasting'}],
    certs:[{name:'Certified Public Accountant (CPA)',meta:'#IA-21884',date:'2011'},{name:'Enrolled Agent (EA)',meta:'IRS',date:'2013'},{name:'QuickBooks ProAdvisor',meta:'Advanced',date:'2019'}],
    software:['QuickBooks','Xero','Excel','Gusto','Drake Tax'],specialties:['Small business','Nonprofits','S-corps','Self-employed'],
    exp:[{role:'Owner / Accountant',yr:'2016 – Present',org:'Foster Books',desc:'Serve 60+ small-business clients.'},{role:'Senior Accountant',yr:'2010 – 2016',org:'Hawkeye CPA Group',desc:''}],
    edu:[{name:'B.B.A. Accounting — Iowa State',meta:'2009'}]},
  render(d){return `<div class="head"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.lic?`<div class="lic">${esc(d.lic)}</div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px"><div class="cols">
      <div>
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
        ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      </div>
      <div>
        ${(d.certs||[]).length?`<div class="pv-sec"><h2>Credentials</h2>${REG(d.certs)}</div>`:''}
        ${tagArr(d.software).length?`<div class="pv-sec"><h2>Software</h2><div class="tags">${chips(d.software)}</div></div>`:''}
        ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
        ${(d.edu||[]).length?`<div class="pv-sec"><h2>Education</h2>${REG(d.edu)}</div>`:''}
      </div>
    </div></div>`;}
},

caregiver:{label:'Caregiver / Home Health Aide',emoji:'💗',blurb:'A warm care card — certifications, specialties & availability.',
  swatch:'linear-gradient(135deg,#e69a86,#4fa8a0)',fieldHint:['Care specialties','Certifications','Availability'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Care Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'Daily Help',fields:[{k:'help',l:'What you help with (comma-separated)',t:'tags'}]},
    {title:'Availability',fields:[{k:'avail',l:'Availability (comma-separated)',t:'tags'}]},
    {title:'Languages',fields:[{k:'languages',l:'Languages (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Family / agency',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'References',rep:'refs',addLabel:'Add reference',item:[{k:'name',l:'Reference',t:'text'},{k:'meta',l:'Who they are',t:'text'}]},
  ],
  sample:{name:'Rosa Mendez',role:'Home Health Aide · CNA',org:'',location:'Phoenix, AZ',email:'rosa.mendez@email.com',phone:'(602) 555-0148',
    about:'Patient, warm caregiver with eight years helping seniors stay safe and independent at home. CPR-certified, reliable, and treated like family by the families I serve.',
    certs:[{name:'Certified Nursing Assistant (CNA)',meta:'AZ · current'},{name:'Home Health Aide (HHA)',meta:'certified'},{name:'CPR / First Aid',meta:'current'},{name:'TB Clearance',meta:'cleared'}],
    specialties:['Elderly care','Dementia & Alzheimer\'s','Post-surgery','Mobility assistance','Hospice support'],
    help:['Bathing & dressing','Meal prep','Medication reminders','Light housekeeping','Companionship'],
    avail:['Live-in','Hourly','Overnights','Weekends'],languages:['English','Spanish'],
    exp:[{role:'Home Health Aide',yr:'2019 – Present',org:'Comfort Keepers + private families',desc:'Care for 3 regular elderly clients; daily-living support and companionship.'},{role:'CNA',yr:'2016 – 2019',org:'Sunrise Senior Living',desc:''}],
    refs:[{name:'The Alvarez Family',meta:'Private client · on request'},{name:'M. Boyd, RN',meta:'Supervisor · on request'}]},
  render(d){return `<div class="head"><div class="heart">♥</div><div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          ${(d.refs||[]).length?`<div class="pv-sec"><h2>References</h2>${REG(d.refs)}</div>`:''}
        </div>
        <div>
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
          ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Care Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
          ${tagArr(d.help).length?`<div class="pv-sec"><h2>Daily Help</h2><div class="tags teal">${chips(d.help)}</div></div>`:''}
          ${tagArr(d.avail).length?`<div class="pv-sec"><h2>Availability</h2><div class="tags">${chips(d.avail)}</div></div>`:''}
          ${tagArr(d.languages).length?`<div class="pv-sec"><h2>Languages</h2><div class="tags teal">${chips(d.languages)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

hvac:{label:'HVAC Technician',emoji:'🌡',blurb:'A thermostat dial — EPA cert, systems & 24/7 service.',
  swatch:'linear-gradient(135deg,#2b7fb8,#e8702a)',fieldHint:['EPA / NATE certs','Systems','Emergency'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'lic',l:'Headline cert (e.g. EPA 608 Universal)',t:'text'},{k:'coverage',l:'Coverage (e.g. $1M Liability · Insured)',t:'text'},{k:'emergency',l:'Emergency line',t:'text'}]},
    {title:'Services',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Systems',fields:[{k:'systems',l:'Systems (comma-separated)',t:'tags'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Service Area',fields:[{k:'area',l:'Service area',t:'area'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Dwayne Carter',role:'HVAC Technician · 11 Years',org:'Carter Climate',location:'Charlotte, NC',email:'dwayne@carterclimate.com',phone:'(704) 555-0162',
    about:'Heating and cooling done right — honest diagnostics, clean installs, and systems that actually keep up with a Carolina summer.',
    lic:'EPA 608 Universal',coverage:'$1M Liability · Insured',emergency:'❄ 24/7 Emergency Service',
    services:[{n:'AC Install & Replace',d:'Right-sized, load-calc'},{n:'Furnace Repair',d:'All makes & models'},{n:'Maintenance Plans',d:'Seasonal tune-ups'},{n:'Ductwork',d:'Seal, repair, replace'}],
    systems:['Central AC','Heat pumps','Mini-splits','Gas furnaces','Boilers'],
    certs:[{name:'EPA 608 Universal',meta:'certified',date:'2013'},{name:'NATE Certified',meta:'HVAC',date:'2018'},{name:'OSHA 10',meta:'safety',date:'2020'}],
    area:'Greater Charlotte — Concord, Huntersville, Matthews, Gastonia.',
    exp:[{role:'Lead HVAC Tech / Owner',yr:'2018 – Present',org:'Carter Climate',desc:'Residential & light-commercial service across the metro.'},{role:'HVAC Technician',yr:'2013 – 2018',org:'Carolina Comfort Air',desc:''}]},
  render(d){return `<div class="head"><svg class="dial" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="#33414d" stroke-width="9"/><path d="M50 8 a42 42 0 0 1 36 63" fill="none" stroke="url(#hg)" stroke-width="9" stroke-linecap="round"/><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b7fb8"/><stop offset="1" stop-color="#e8702a"/></linearGradient></defs><text x="50" y="58" text-anchor="middle" fill="#fff" font-size="24" font-family="Segoe UI" font-weight="bold">72°</text></svg>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.lic?`<div class="lic">LIC <b>${esc(d.lic)}</b>${d.org?' · '+esc(d.org):''}</div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px"><div class="cols">
      <div>
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
        ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      </div>
      <div>
        ${d.emergency?`<div class="emerg">${esc(d.emergency)}</div>`:''}
        ${d.coverage?`<div class="badge">${esc(d.coverage)}</div>`:''}
        ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
        ${tagArr(d.systems).length?`<div class="pv-sec"><h2>Systems</h2><div class="tags">${chips(d.systems)}</div></div>`:''}
        ${d.area?`<div class="pv-sec"><h2>Service Area</h2><div style="font-size:13px;color:#5f6b75">${esc(d.area)}</div></div>`:''}
      </div>
    </div></div>`;}
},

landscaper:{label:'Landscaper / Lawn Care',emoji:'🌿',blurb:'A seed packet — services, seasonal work & equipment.',
  swatch:'linear-gradient(135deg,#3f7d3a,#cdbf8a)',fieldHint:['Services','Seasonal','License'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Services',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Seasonal Work',fields:[{k:'seasons',l:'Seasonal services (comma-separated)',t:'tags'}]},
    {title:'Equipment',fields:[{k:'equipment',l:'Equipment (comma-separated)',t:'tags'}]},
    {title:'Licensing',rep:'certs',addLabel:'Add a license',item:[{k:'name',l:'License / insurance',t:'text'},{k:'meta',l:'Detail',t:'text'}]},
    {title:'Coverage & Area',fields:[{k:'coverage',l:'Licensed & insured line',t:'text'},{k:'area',l:'Service area',t:'area'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Tyrone Fields',role:'Landscaper & Grounds Pro',org:'GreenEdge Lawn Care',location:'Columbus, OH',email:'tyrone@greenedge.com',phone:'(614) 555-0193',
    about:'From a clean weekly cut to a full backyard redesign — dependable crews, sharp edges, and yards the neighbors notice.',
    services:[{n:'Mowing & Maintenance',d:'Weekly / bi-weekly'},{n:'Landscape Design',d:'Beds, plantings, layout'},{n:'Hardscaping',d:'Patios, walls, walkways'},{n:'Irrigation',d:'Install & repair'},{n:'Tree & Shrub Care',d:'Prune, trim, mulch'},{n:'Seasonal Cleanup',d:'Spring & fall'}],
    seasons:['Spring cleanup','Summer mowing','Fall leaf removal','Snow removal'],equipment:['Commercial mowers','Zero-turn','Trimmers & blowers','Skid steer'],
    certs:[{name:'OH Pesticide Applicator',meta:'licensed'},{name:'Liability Insured',meta:'$1M'}],
    coverage:'Licensed & Insured',area:'Columbus metro — Dublin, Westerville, Gahanna. Free estimates.',
    exp:[{role:'Owner / Crew Lead',yr:'2015 – Present',org:'GreenEdge Lawn Care',desc:'Run two crews servicing 80+ residential & commercial properties.'},{role:'Groundskeeper',yr:'2011 – 2015',org:'City Parks Dept.',desc:''}]},
  render(d){return `<div class="packet"><div class="band">Lawn · Landscape · Grounds</div>
      <div class="ph"><div class="est">Established · Locally Grown</div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
      <div class="px">
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
        <div class="cols">
          <div>
            ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          </div>
          <div>
            ${d.coverage?`<div class="badge">${esc(d.coverage)}</div>`:''}
            ${tagArr(d.seasons).length?`<div class="pv-sec"><h2>Seasonal</h2><div class="tags">${chips(d.seasons)}</div></div>`:''}
            ${tagArr(d.equipment).length?`<div class="pv-sec"><h2>Equipment</h2><div class="tags">${chips(d.equipment)}</div></div>`:''}
            ${(d.certs||[]).length?`<div class="pv-sec"><h2>Licensing</h2>${REG(d.certs)}</div>`:''}
            ${d.area?`<div class="pv-sec"><h2>Service Area</h2><div style="font-size:13px;color:#6f7a5a">${esc(d.area)}</div></div>`:''}
          </div>
        </div>
      </div></div>`;}
},

welder:{label:'Welder / Fabricator',emoji:'🔥',blurb:'Steel & weld-seam — AWS certs, processes & materials.',
  swatch:'linear-gradient(135deg,#23262b,#ff7a2e)',fieldHint:['AWS certs','Processes','Materials'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'badge',l:'Headline cert (e.g. AWS D1.1 Certified)',t:'text'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Processes',fields:[{k:'processes',l:'Welding processes (comma-separated)',t:'tags'}]},
    {title:'Materials',fields:[{k:'materials',l:'Materials (comma-separated)',t:'tags'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Cody Banks',role:'Certified Welder & Fabricator · 9 Years',org:'',location:'Houston, TX',email:'cody.banks@email.com',phone:'(713) 555-0177',
    about:'AWS-certified welder comfortable on structural, pipe, and custom fab. Clean beads, tight tolerances, and I read the print before I strike an arc.',
    badge:'AWS D1.1 Certified',
    certs:[{name:'AWS D1.1 Structural',meta:'current',date:'2019'},{name:'6G Pipe',meta:'certified',date:'2020'},{name:'OSHA 30',meta:'safety',date:'2018'}],
    processes:['MIG (GMAW)','TIG (GTAW)','Stick (SMAW)','Flux-core'],materials:['Carbon steel','Stainless','Aluminum','Pipe & tube'],skills:['Blueprint reading','Fabrication','Fitting','Grinding & finishing'],
    exp:[{role:'Welder / Fabricator',yr:'2019 – Present',org:'Gulf Steel Works',desc:'Structural and pressure-pipe welding for industrial clients.'},{role:'Welder',yr:'2015 – 2019',org:'Lone Star Fab',desc:''}]},
  render(d){return `<div class="head"><div class="mask"><svg viewBox="0 0 24 24"><path d="M5 4h14a1 1 0 0 1 1 1v8a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7V5a1 1 0 0 1 1-1Z"/><rect x="7" y="8" width="10" height="3.4" rx="1.2" fill="#ff7a2e"/></svg></div><div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div><div class="seam"></div>
    <div class="px"><div class="cols">
      <div>
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      </div>
      <div>
        ${d.badge?`<div class="badge">${esc(d.badge)}</div>`:''}
        ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
        ${tagArr(d.processes).length?`<div class="pv-sec"><h2>Processes</h2><div class="tags">${chips(d.processes)}</div></div>`:''}
        ${tagArr(d.materials).length?`<div class="pv-sec"><h2>Materials</h2><div class="tags">${chips(d.materials)}</div></div>`:''}
        ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
      </div>
    </div></div>`;}
},

bartender:{label:'Bartender / Server',emoji:'🍸',blurb:'A cocktail card — signature pours, certs & venues.',
  swatch:'linear-gradient(135deg,#1f3b39,#c79a3e)',fieldHint:['Signature pours','Certs','Availability'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'Signature Pours',rep:'menu',addLabel:'Add a drink',item:[{k:'n',l:'Drink',t:'text',full:1},{k:'d',l:'Build / notes',t:'text',full:1}]},
    {title:'Venues',rep:'exp',addLabel:'Add a venue',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Venue',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Skills & POS',fields:[{k:'skills',l:'Skills & POS (comma-separated)',t:'tags'}]},
    {title:'Availability',fields:[{k:'avail',l:'Availability (comma-separated)',t:'tags'}]},
  ],
  sample:{name:'Jamie Cole',role:'Bartender · Craft & High-Volume',org:'',location:'Nashville, TN',email:'jamie.cole@email.com',phone:'(615) 555-0184',
    about:'Fast hands, good ear, zero drama. I build a balanced cocktail and a happy bar — and I never let the well run dry on a Friday.',
    specialties:['Craft cocktails','High-volume','Wine & beer','Flair-free speed'],
    menu:[{n:'Smoked Old Fashioned',d:'house bourbon, demerara, applewood smoke'},{n:'Garden Gimlet',d:'gin, cucumber, basil, lime'},{n:'Spicy Paloma',d:'tequila, grapefruit, jalapeño, salt'}],
    exp:[{role:'Lead Bartender',yr:'2021 – Present',org:'The Fox & Fiddle',desc:'Run a 200-cover Friday service; built the seasonal cocktail menu.'},{role:'Bartender',yr:'2017 – 2021',org:'Honky Tonk Central',desc:''}],
    certs:[{name:'TIPS Certified',meta:'current'},{name:'ServSafe Alcohol',meta:'certified'},{name:'Food Handler',meta:'TN'}],
    skills:['Toast POS','Speed rail','Inventory','Craft technique'],avail:['Nights','Weekends','Holidays','Doubles OK']},
  render(d){return `<div class="head"><div class="ring">🍸</div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${d.about?`<div class="obj">${esc(d.about)}</div>`:''}
      ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
      ${(d.menu||[]).length?`<div class="pv-sec"><h2>Signature Pours</h2>${d.menu.map(x=>`<div class="menu"><div class="n">${esc(x.n)}</div>${x.d?`<div class="d">${esc(x.d)}</div>`:''}</div>`).join('')}</div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Venues</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
      ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills & POS</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
      ${tagArr(d.avail).length?`<div class="pv-sec"><h2>Availability</h2><div class="tags">${chips(d.avail)}</div></div>`:''}
    </div>`;}
},

security:{label:'Security Guard',emoji:'🛡',blurb:'An ID badge — guard license, post types & shifts.',
  swatch:'linear-gradient(135deg,#1b2a44,#c0a23a)',fieldHint:['License','Post types','Shifts'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'lic',l:'Guard card / license #',t:'text'}]},
    {title:'Licenses & Certs',rep:'certs',addLabel:'Add a license/cert',item:[{k:'name',l:'License / certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Post Types',fields:[{k:'posts',l:'Post types (comma-separated)',t:'tags'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Availability',fields:[{k:'shifts',l:'Shifts (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Andre Wallace',role:'Security Officer · Unarmed / Armed',org:'',location:'Atlanta, GA',email:'andre.wallace@email.com',phone:'(404) 555-0151',
    about:'Reliable, observant security officer with a calm, professional presence. Strong on de-escalation, clear reporting, and showing up early for every post.',
    lic:'GA #PG-44120',
    certs:[{name:'GA Security Guard License',meta:'#PG-44120',date:'2019'},{name:'Armed Permit',meta:'current',date:'2020'},{name:'CPR / First Aid',meta:'certified',date:'2023'},{name:'OSHA 10',meta:'safety',date:'2021'}],
    posts:['Corporate','Retail','Events','Patrol','Access control'],skills:['CCTV monitoring','Report writing','De-escalation','Crowd control'],shifts:['Overnights','Weekends','Holidays','On-call'],
    exp:[{role:'Security Officer',yr:'2019 – Present',org:'Allied Universal',desc:'Corporate campus access control and overnight patrol.'},{role:'Loss Prevention',yr:'2016 – 2019',org:'Target',desc:''}]},
  render(d){const ini=(d.name||'?').split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
   return `<div class="stripe">SECURITY</div><div class="idrow"><div class="photo">${esc(ini)}</div><div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.lic?`<div class="lic">CARD <b>${esc(d.lic)}</b></div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px"><div class="cols">
      <div>
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      </div>
      <div>
        ${(d.certs||[]).length?`<div class="pv-sec"><h2>Licenses & Certs</h2>${REG(d.certs)}</div>`:''}
        ${tagArr(d.posts).length?`<div class="pv-sec"><h2>Post Types</h2><div class="tags">${chips(d.posts)}</div></div>`:''}
        ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
        ${tagArr(d.shifts).length?`<div class="pv-sec"><h2>Availability</h2><div class="tags">${chips(d.shifts)}</div></div>`:''}
      </div>
    </div></div>`;}
},

musician:{label:'Musician / DJ',emoji:'🎧',blurb:'A setlist & vinyl — genres, sets, gear & booking.',
  swatch:'linear-gradient(135deg,#241b32,#ff3d81)',fieldHint:['Genres','Setlist','Gear'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Genres',fields:[{k:'genres',l:'Genres (comma-separated)',t:'tags'}]},
    {title:'Signature Sets',rep:'setlist',addLabel:'Add a set',item:[{k:'name',l:'Set name',t:'text',full:1},{k:'desc',l:'Vibe / notes',t:'text',full:1}]},
    {title:'Residencies & Gigs',rep:'exp',addLabel:'Add a gig',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Venue / company',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Gear',fields:[{k:'gear',l:'Gear (comma-separated)',t:'tags'}]},
    {title:'Available For',fields:[{k:'services',l:'Event types (comma-separated)',t:'tags'}]},
    {title:'Booking',fields:[{k:'cta',l:'Booking line',t:'text'}]},
  ],
  sample:{name:'DJ Vega',role:'DJ & Producer',org:'',location:'Miami, FL',email:'book@djvega.com',phone:'(305) 555-0173',
    about:'Open-format DJ who reads the room and keeps it moving. From cocktail hour to last call — and a few originals of my own.',
    genres:['House','Hip-Hop','Latin','Top 40','Open format'],
    setlist:[{name:'Sunset Rooftop',desc:'deep & melodic house, 2-hr build'},{name:'Peak-Time Club',desc:'big-room, hip-hop, reggaeton'},{name:'Wedding Open Format',desc:'all eras, all crowds'}],
    exp:[{role:'Resident DJ',yr:'2020 – Present',org:'Rooftop & club residencies',desc:'Weekend guest sets across the city.'},{role:'Mobile DJ',yr:'2015 – 2020',org:'Vega Entertainment',desc:'200+ weddings & private events.'}],
    gear:['Pioneer CDJ-3000','DJM-900','Serato','Ableton Live'],services:['Weddings','Clubs','Corporate','Festivals','Private events'],
    cta:'Booking & mixes — let\'s talk dates.'},
  render(d){return `<div class="head"><div class="vinyl"></div><div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${d.about?`<div class="obj">${esc(d.about)}</div>`:''}
      ${tagArr(d.genres).length?`<div class="pv-sec"><h2>Genres</h2><div class="tags">${chips(d.genres)}</div></div>`:''}
      ${(d.setlist||[]).length?`<div class="pv-sec"><h2>Signature Sets</h2>${d.setlist.map((x,i)=>`<div class="set"><span class="no">${String(i+1).padStart(2,'0')}</span><span><span class="n">${esc(x.name)}</span>${x.desc?`<div class="d">${esc(x.desc)}</div>`:''}</span></div>`).join('')}</div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Residencies & Gigs</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      ${tagArr(d.gear).length?`<div class="pv-sec"><h2>Gear</h2><div class="tags cy">${chips(d.gear)}</div></div>`:''}
      ${tagArr(d.services).length?`<div class="pv-sec"><h2>Available For</h2><div class="tags">${chips(d.services)}</div></div>`:''}
      ${d.cta?`<div class="cta">${esc(d.cta)}<small>${esc(d.email||d.phone||'')}</small></div>`:''}
    </div>`;}
},

carpenter:{label:'Carpenter / Woodworker',emoji:'🔨',blurb:'Wood & tape-measure — services, skills & licensing.',
  swatch:'linear-gradient(135deg,#7a4f26,#f2c12e)',fieldHint:['Services','Skills','License'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Services',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Materials',fields:[{k:'materials',l:'Materials (comma-separated)',t:'tags'}]},
    {title:'Licensing',rep:'certs',addLabel:'Add a license',item:[{k:'name',l:'License / certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Coverage',fields:[{k:'coverage',l:'Licensed & insured line',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Sam Holloway',role:'Finish Carpenter · 15 Years',org:'Holloway Woodworks',location:'Denver, CO',email:'sam@hollowaywoodworks.com',phone:'(303) 555-0128',
    about:'Framer-turned-finish carpenter who sweats the sixteenth of an inch. Custom built-ins, trim, and decks that still look square in ten years.',
    services:[{n:'Finish Carpentry',d:'Trim, doors, molding'},{n:'Custom Cabinetry',d:'Built-ins & shelving'},{n:'Framing',d:'Walls & additions'},{n:'Decks & Pergolas',d:'Design & build'}],
    skills:['Blueprint reading','Hand & power tools','Joinery','Finish & stain'],materials:['Hardwoods','Framing lumber','Plywood','Composite'],
    certs:[{name:'CO Contractor License',meta:'#GC-7740'},{name:'OSHA 10',meta:'safety'}],coverage:'Licensed & Insured',
    exp:[{role:'Owner / Finish Carpenter',yr:'2014 – Present',org:'Holloway Woodworks',desc:'Custom residential carpentry across the Front Range.'},{role:'Carpenter',yr:'2009 – 2014',org:'Summit Builders',desc:''}]},
  render(d){return `<div class="head"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div><div class="ruler"></div>
    <div class="px"><div class="cols">
      <div>
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
        ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      </div>
      <div>
        ${d.coverage?`<div class="badge">${esc(d.coverage)}</div>`:''}
        ${(d.certs||[]).length?`<div class="pv-sec"><h2>Licensing</h2>${REG(d.certs)}</div>`:''}
        ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
        ${tagArr(d.materials).length?`<div class="pv-sec"><h2>Materials</h2><div class="tags">${chips(d.materials)}</div></div>`:''}
      </div>
    </div></div>`;}
},

childcare:{label:'Childcare / Nanny',emoji:'🧸',blurb:'A playful card — ages, activities, certs & references.',
  swatch:'linear-gradient(135deg,#4aa3df,#5cb87a)',fieldHint:['Ages','Activities','References'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Ages I Care For',fields:[{k:'ages',l:'Ages (comma-separated)',t:'tags'}]},
    {title:'What I Offer',fields:[{k:'activities',l:'Activities & help (comma-separated)',t:'tags'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Family / employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Availability',fields:[{k:'avail',l:'Availability (comma-separated)',t:'tags'}]},
    {title:'Languages',fields:[{k:'languages',l:'Languages (comma-separated)',t:'tags'}]},
    {title:'References',rep:'refs',addLabel:'Add reference',item:[{k:'name',l:'Reference',t:'text'},{k:'meta',l:'Who they are',t:'text'}]},
  ],
  sample:{name:'Emily Park',role:'Nanny & Childcare Provider',org:'',location:'Seattle, WA',email:'emily.park@email.com',phone:'(206) 555-0139',
    about:'Patient, playful, and CPR-certified — I keep kids safe, busy, and laughing. Five families, lots of forts built, zero screens before homework.',
    ages:['Infants','Toddlers','Preschool','School-age'],
    activities:['Meals & snacks','Homework help','Arts & crafts','Outdoor play','School pickup','Bath & bedtime'],
    certs:[{name:'CPR & First Aid',meta:'Infant/Child · current'},{name:'Early Childhood Ed',meta:'30 credits'},{name:'Background Check',meta:'cleared'}],
    exp:[{role:'Full-time Nanny',yr:'2020 – Present',org:'The Nguyen Family',desc:'Care for two children (ages 2 & 5); meals, activities, school runs.'},{role:'Preschool Aide',yr:'2017 – 2020',org:'Bright Beginnings',desc:''}],
    avail:['Full-time','Part-time','Date nights','Occasional live-in'],languages:['English','Korean'],
    refs:[{name:'The Nguyen Family',meta:'Current · on request'},{name:'Bright Beginnings',meta:'Director · on request'}]},
  render(d){return `<div class="head"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About Me</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${tagArr(d.ages).length?`<div class="pv-sec"><h2>Ages I Care For</h2><div class="tags">${chips(d.ages)}</div></div>`:''}
      ${tagArr(d.activities).length?`<div class="pv-sec"><h2>What I Offer</h2><div class="tags">${chips(d.activities)}</div></div>`:''}
      ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      ${tagArr(d.avail).length?`<div class="pv-sec"><h2>Availability</h2><div class="tags">${chips(d.avail)}</div></div>`:''}
      ${tagArr(d.languages).length?`<div class="pv-sec"><h2>Languages</h2><div class="tags">${chips(d.languages)}</div></div>`:''}
      ${(d.refs||[]).length?`<div class="pv-sec"><h2>References</h2>${REG(d.refs)}</div>`:''}
    </div>`;}
},

maintenance:{label:'Maintenance / Facilities Tech',emoji:'🛠',blurb:'A work-order ticket — trades grid, certs & on-call.',
  swatch:'linear-gradient(135deg,#2a2d33,#e8702a)',fieldHint:['Trades','Certs','On-call'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'years',l:'Experience (e.g. 12 yrs)',t:'text'},{k:'oncall',l:'On-call (e.g. 24/7)',t:'text'}]},
    {title:'Trades',rep:'trades',addLabel:'Add a trade',item:[{k:'n',l:'Trade',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Property Types',fields:[{k:'properties',l:'Property types (comma-separated)',t:'tags'}]},
    {title:'Skills & Tools',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Availability',fields:[{k:'avail',l:'Availability (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Ray Okafor',role:'Maintenance Technician · 12 Years',org:'Riverbend Apartments',location:'Kansas City, MO',email:'ray.okafor@email.com',phone:'(816) 555-0142',
    about:'Jack-of-all-trades maintenance tech who closes work orders fast and right. Turnovers, emergency calls, and the stuff nobody else wants to touch.',
    years:'12 yrs',oncall:'24/7',
    trades:[{n:'HVAC',d:'Repair & filters'},{n:'Plumbing',d:'Leaks, fixtures, drains'},{n:'Electrical',d:'Outlets & troubleshooting'},{n:'Drywall & Paint',d:'Patch & finish'},{n:'Appliance Repair',d:'Common makes'},{n:'Carpentry',d:'Doors, locks, trim'}],
    certs:[{name:'EPA 608 Universal',meta:'certified'},{name:'CPO Pool Operator',meta:'current'},{name:'OSHA 10',meta:'safety'}],
    properties:['Apartments','Commercial','Industrial','HOA'],skills:['Make-ready / turns','Preventive maintenance','Work-order systems','Hand & power tools'],avail:['On-call','Emergency','Weekends'],
    exp:[{role:'Lead Maintenance Tech',yr:'2018 – Present',org:'Riverbend Apartments (320 units)',desc:'Run all turns, the PM schedule, and after-hours emergencies.'},{role:'Maintenance Tech',yr:'2013 – 2018',org:'Summit Property Mgmt',desc:''}]},
  render(d){return `<div class="wo"><div class="stamp">AVAILABLE</div><div class="t">Work Order · Technician</div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div>
      <div class="meta"><div><span class="k">EXPERIENCE</span><span class="v">${esc(d.years||'—')}</span></div><div><span class="k">ON-CALL</span><span class="v">${esc(d.oncall||'—')}</span></div><div><span class="k">STATUS</span><span class="v">Ready</span></div></div></div>
    <div class="px"><div class="cols">
      <div>
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.trades||[]).length?`<div class="pv-sec"><h2>Trades</h2><div class="grid">${SVC(d.trades)}</div></div>`:''}
        ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      </div>
      <div>
        ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
        ${tagArr(d.properties).length?`<div class="pv-sec"><h2>Property Types</h2><div class="tags">${chips(d.properties)}</div></div>`:''}
        ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills & Tools</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
        ${tagArr(d.avail).length?`<div class="pv-sec"><h2>Availability</h2><div class="tags">${chips(d.avail)}</div></div>`:''}
      </div>
    </div></div>`;}
},

sanitation:{label:'Sanitation Worker',emoji:'🗑',blurb:'A hi-vis route card — CDL, routes & safety record.',
  swatch:'linear-gradient(135deg,#1b1c1e,#c4e000)',fieldHint:['Routes','Equipment','Safety'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Dashboard',fields:[{k:'years',l:'Years',t:'text'},{k:'safety',l:'Safety record',t:'text'},{k:'cdl',l:'CDL (e.g. Class B CDL)',t:'text'}]},
    {title:'Route Types',fields:[{k:'routes',l:'Routes (comma-separated)',t:'tags'}]},
    {title:'Equipment',fields:[{k:'equipment',l:'Equipment (comma-separated)',t:'tags'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Service Area',fields:[{k:'area',l:'Service area',t:'area'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Leon Pruitt',role:'Sanitation Driver / Collector · 10 Years',org:'',location:'Detroit, MI',email:'leon.pruitt@email.com',phone:'(313) 555-0168',
    about:'Up before dawn, route done right. Reliable sanitation driver with a perfect safety record and zero missed pickups — rain, snow, or heat.',
    years:'10 yrs',safety:'0 incidents',cdl:'Class B CDL',
    routes:['Residential','Commercial','Roll-off','Recycling'],equipment:['Rear loader','Side loader','Front loader','Roll-off truck'],
    certs:[{name:'Class B CDL',meta:'air brakes',date:'2014'},{name:'Hazmat Endorsement',meta:'current',date:'2021'},{name:'DOT Medical Card',meta:'valid',date:'2024'}],
    area:'City of Detroit & metro routes.',
    exp:[{role:'Route Driver / Collector',yr:'2017 – Present',org:'Metro Waste Services',desc:'Run a 600-stop residential route plus commercial pickups.'},{role:'Collector',yr:'2014 – 2017',org:'City Sanitation Dept.',desc:''}]},
  render(d){return `<div class="head"><div class="hivis"></div><div class="hd"><div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div><div class="badge2">● ON ROUTE</div></div></div>
    <div class="px">
      ${(d.years||d.safety||d.cdl)?`<div class="dash"><div class="gauge"><div class="n">${esc(d.years||'—')}</div><div class="l">Experience</div></div><div class="gauge"><div class="n">${esc(d.safety||'—')}</div><div class="l">Safety</div></div><div class="gauge"><div class="n">${esc(d.cdl||'—')}</div><div class="l">License</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${tagArr(d.routes).length?`<div class="pv-sec"><h2>Route Types</h2><div class="tags">${chips(d.routes)}</div></div>`:''}
      ${tagArr(d.equipment).length?`<div class="pv-sec"><h2>Equipment</h2><div class="tags">${chips(d.equipment)}</div></div>`:''}
      ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
      ${d.area?`<div class="pv-sec"><h2>Service Area</h2><div style="font-size:13px;color:#5f6158">${esc(d.area)}</div></div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
    </div>`;}
},

cleaner:{label:'Housekeeper / Cleaner',emoji:'🧽',blurb:'A spotless checklist — services, specialties & references.',
  swatch:'linear-gradient(135deg,#18a999,#7fd4c9)',fieldHint:['Services','Specialties','References'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Services (checklist)',fields:[{k:'services',l:'Services (comma-separated)',t:'tags'}]},
    {title:'Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'Certifications & Trust',rep:'certs',addLabel:'Add a credential',item:[{k:'name',l:'Credential',t:'text'},{k:'meta',l:'Detail',t:'text'}]},
    {title:'Availability',fields:[{k:'avail',l:'Availability (comma-separated)',t:'tags'}]},
    {title:'Languages',fields:[{k:'languages',l:'Languages (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'References',rep:'refs',addLabel:'Add reference',item:[{k:'name',l:'Reference',t:'text'},{k:'meta',l:'Who they are',t:'text'}]},
  ],
  sample:{name:'Maria Santos',role:'House Cleaner & Janitorial',org:'Sparkle Clean (self-employed)',location:'San Diego, CA',email:'maria.santos@email.com',phone:'(619) 555-0156',
    about:'Detail-obsessed cleaner who leaves a place truly spotless — the baseboards, the blinds, the corners. Trusted with keys by a dozen regular clients.',
    services:['Deep cleaning','Kitchens & baths','Floors & vacuuming','Dusting & windows','Laundry & linens','Trash & recycling','Inside fridge / oven','Baseboards'],
    specialties:['Residential homes','Offices','Airbnb turnover','Move-in / move-out','Post-construction'],
    certs:[{name:'Background Checked',meta:'cleared'},{name:'Bonded & Insured',meta:'$1M'},{name:'Green / Eco Products',meta:'on request'}],
    avail:['Weekdays','Weekends','One-time','Recurring'],languages:['English','Spanish'],
    exp:[{role:'Owner / Cleaner',yr:'2016 – Present',org:'Sparkle Clean',desc:'12+ regular residential & office clients across the metro.'},{role:'Housekeeper',yr:'2012 – 2016',org:'Hilton San Diego',desc:''}],
    refs:[{name:'The Carter Household',meta:'Weekly client · on request'},{name:'Pacific Offices LLC',meta:'Commercial · on request'}]},
  render(d){return `<div class="head"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${tagArr(d.services).length?`<div class="pv-sec"><h2>What I Clean</h2><div class="check">${tagArr(d.services).map(s=>`<div><span class="ck">✓</span>${esc(s)}</div>`).join('')}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          ${(d.refs||[]).length?`<div class="pv-sec"><h2>References</h2>${REG(d.refs)}</div>`:''}
        </div>
        <div>
          ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Trust & Certs</h2>${REG(d.certs)}</div>`:''}
          ${tagArr(d.avail).length?`<div class="pv-sec"><h2>Availability</h2><div class="tags">${chips(d.avail)}</div></div>`:''}
          ${tagArr(d.languages).length?`<div class="pv-sec"><h2>Languages</h2><div class="tags">${chips(d.languages)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

courier:{label:'Delivery / Gig Courier',emoji:'📦',blurb:'A delivery tracker — platforms, stats & zones.',
  swatch:'linear-gradient(135deg,#16181d,#ff5a1f)',fieldHint:['Platforms','Stats','Zones'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Stats',fields:[{k:'deliveries',l:'Deliveries',t:'text'},{k:'rating',l:'Rating',t:'text'},{k:'ontime',l:'On-time %',t:'text'}]},
    {title:'Platforms',fields:[{k:'platforms',l:'Apps / platforms (comma-separated)',t:'tags'}]},
    {title:'Vehicle & Gear',fields:[{k:'vehicle',l:'Vehicle',t:'text'},{k:'equipment',l:'Gear (comma-separated)',t:'tags'}]},
    {title:'Zones',fields:[{k:'zones',l:'Zones (comma-separated)',t:'tags'}]},
    {title:'Availability',fields:[{k:'avail',l:'Availability (comma-separated)',t:'tags'}]},
    {title:'Checks & Docs',rep:'certs',addLabel:'Add a check/doc',item:[{k:'name',l:'Document',t:'text'},{k:'meta',l:'Detail',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Platform / company',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Jasmine Reed',role:'Delivery Driver / Courier',org:'',location:'Phoenix, AZ',email:'jasmine.reed@email.com',phone:'(480) 555-0191',
    about:'Fast, friendly, five-star courier. I know the city cold, keep the food hot, and treat every drop-off like it\'s my own dinner.',
    deliveries:'4,800+',rating:'4.96★',ontime:'99%',
    platforms:['DoorDash','Uber Eats','Amazon Flex','Instacart','Grubhub'],vehicle:'2019 Honda Civic',equipment:['Insulated bags','Phone mount','Dash cam'],
    zones:['Downtown','Tempe','Scottsdale','Airport'],avail:['Lunch','Dinner','Late night','Weekends'],
    certs:[{name:'Valid Driver License',meta:'clean record'},{name:'Background Check',meta:'cleared'},{name:'Auto Insurance',meta:'current'}],
    exp:[{role:'Top Dasher (multi-app)',yr:'2021 – Present',org:'DoorDash + Uber Eats',desc:'4,800+ deliveries · 4.96 rating · 99% on-time.'},{role:'Pizza Delivery',yr:'2019 – 2021',org:'Domino\'s',desc:''}]},
  render(d){return `<div class="head"><div class="pin">📍</div><div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div><div class="live">● ACTIVE</div></div>
    <div class="px">
      ${(d.deliveries||d.rating||d.ontime)?`<div class="stats"><div class="stat"><div class="n">${esc(d.deliveries||'—')}</div><div class="l">Deliveries</div></div><div class="stat"><div class="n">${esc(d.rating||'—')}</div><div class="l">Rating</div></div><div class="stat"><div class="n">${esc(d.ontime||'—')}</div><div class="l">On-time</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${tagArr(d.platforms).length?`<div class="pv-sec"><h2>Platforms</h2><div class="tags">${chips(d.platforms)}</div></div>`:''}
      ${(d.vehicle||tagArr(d.equipment).length)?`<div class="pv-sec"><h2>Vehicle & Gear</h2><div class="tags">${d.vehicle?`<span>${esc(d.vehicle)}</span>`:''}${chips(d.equipment)}</div></div>`:''}
      ${tagArr(d.zones).length?`<div class="pv-sec"><h2>Zones</h2><div class="tags">${chips(d.zones)}</div></div>`:''}
      ${tagArr(d.avail).length?`<div class="pv-sec"><h2>Availability</h2><div class="tags">${chips(d.avail)}</div></div>`:''}
      ${(d.certs||[]).length?`<div class="pv-sec"><h2>Checks & Docs</h2>${REG(d.certs)}</div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Delivery History</h2><div class="track">${EXP(d.exp,d.expStyle)}</div></div>`:''}
    </div>`;}
},

trainer:{label:'Personal Trainer / Fitness',emoji:'💪',blurb:'A stat card — specialties, programs & results.',
  swatch:'linear-gradient(135deg,#15171c,#29e07a)',fieldHint:['Specialties','Programs','Results'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Results',fields:[{k:'clients',l:'Clients trained',t:'text'},{k:'years',l:'Years',t:'text'},{k:'transformations',l:'Transformations',t:'text'}]},
    {title:'Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'Programs',rep:'services',addLabel:'Add a program',item:[{k:'n',l:'Program',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text'},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Coaching Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Gym / employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Booking',fields:[{k:'cta',l:'Booking line',t:'text'}]},
  ],
  sample:{name:'Marcus Lane',role:'Certified Personal Trainer',org:'',location:'Austin, TX',email:'marcus@lanefitness.com',phone:'(512) 555-0124',
    about:'I build strong, durable bodies and habits that stick. No fads, no shame — just smart programming and someone in your corner.',
    clients:'120+',years:'8',transformations:'60+',
    specialties:['Strength training','Fat loss','HIIT','Mobility','Habit coaching'],
    services:[{n:'1-on-1 Training',d:'In-person sessions'},{n:'Online Coaching',d:'App-based programming'},{n:'Small Group',d:'2–4 people'},{n:'Nutrition Plans',d:'Macro & habit'}],
    certs:[{name:'NASM Certified PT',meta:'CPT'},{name:'Precision Nutrition L1',meta:'certified'},{name:'CPR / AED',meta:'current'}],
    skills:['Programming','Form coaching','Accountability','Mobility work'],
    exp:[{role:'Personal Trainer',yr:'2018 – Present',org:'Independent + Iron Forge Gym',desc:'120+ clients · 60+ transformations.'},{role:'Group Fitness Coach',yr:'2016 – 2018',org:'OrangeTheory',desc:''}],
    cta:'First session\'s on me — let\'s build your plan.'},
  render(d){return `<div class="head"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${(d.clients||d.years||d.transformations)?`<div class="stats"><div class="stat"><div class="n">${esc(d.clients||'—')}</div><div class="l">Clients</div></div><div class="stat"><div class="n">${esc(d.years||'—')}</div><div class="l">Years</div></div><div class="stat"><div class="n">${esc(d.transformations||'—')}</div><div class="l">Transformations</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
      ${(d.services||[]).length?`<div class="pv-sec"><h2>Programs</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
      ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
      ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Coaching Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      ${d.cta?`<div class="cta">${esc(d.cta)}<small>${esc(d.email||d.phone||'')}</small></div>`:''}
    </div>`;}
},

photographer:{label:'Photographer',emoji:'📷',blurb:'A contact sheet — portfolio frames, gear & packages.',
  swatch:'linear-gradient(135deg,#1a1a1a,#e8b23a)',fieldHint:['Portfolio','Gear','Packages'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Genres',fields:[{k:'genres',l:'Genres (comma-separated)',t:'tags'}]},
    {title:'Portfolio (contact sheet)',rep:'portfolio',addLabel:'Add a frame',item:[{k:'img',l:'Photo',t:'img',full:1},{k:'title',l:'Frame title',t:'text'},{k:'meta',l:'Type',t:'text'}]},
    {title:'Gear',fields:[{k:'gear',l:'Gear (comma-separated)',t:'tags'}]},
    {title:'Packages',rep:'services',addLabel:'Add a package',item:[{k:'n',l:'Package',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Studio / company',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Booking',fields:[{k:'cta',l:'Booking line',t:'text'}]},
  ],
  sample:{name:'Nina Brooks',role:'Photographer · Weddings & Portraits',org:'Nina Brooks Photo',location:'Portland, OR',email:'hello@ninabrooks.photo',phone:'(503) 555-0117',
    about:'Natural-light photographer chasing real moments over stiff poses. Calm on a chaotic wedding day and quick with a laugh in the studio.',
    genres:['Weddings','Portraits','Engagements','Events','Branding'],
    portfolio:[{title:'Golden Hour',meta:'wedding'},{title:'Studio B&W',meta:'portrait'},{title:'The Coast',meta:'engagement'},{title:'Live Set',meta:'event'},{title:'Maker Series',meta:'branding'},{title:'Family',meta:'lifestyle'}],
    gear:['Sony A7 IV','35mm / 85mm primes','Profoto lighting','Lightroom / Capture One'],
    services:[{n:'Wedding Collections',d:'From 6 hrs + gallery'},{n:'Portrait Sessions',d:'Studio or location'},{n:'Branding / Headshots',d:'For business'},{n:'Events',d:'Hourly coverage'}],
    exp:[{role:'Owner / Photographer',yr:'2016 – Present',org:'Nina Brooks Photo',desc:'120+ weddings and counting.'},{role:'Second Shooter',yr:'2014 – 2016',org:'Evergreen Studios',desc:''}],
    cta:'Booking 2026 dates now — say hello.'},
  render(d){return `<div class="sprockets"></div><div class="head"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div><div class="sprockets"></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${(d.portfolio||[]).length?`<div class="pv-sec"><h2>Portfolio</h2><div class="sheet">${d.portfolio.map((x,i)=>`<div class="fr ${x.img?'has-img':(i===0?'sel':'')}">${x.img?`<img src="${x.img}" alt="">`:''}<span class="no">${String(i+1).padStart(2,'0')}</span>${x.img?((x.title||x.meta)?`<div class="cap-ov">${esc(x.title)}${x.meta?` · ${esc(x.meta)}`:''}</div>`:''):`<div class="cap">${esc(x.title)}${x.meta?`<br><span style="color:#8a8a8a;font-size:9px">${esc(x.meta)}</span>`:''}</div>`}</div>`).join('')}</div></div>`:''}
      ${tagArr(d.genres).length?`<div class="pv-sec"><h2>Genres</h2><div class="tags">${chips(d.genres)}</div></div>`:''}
      ${(d.services||[]).length?`<div class="pv-sec"><h2>Packages</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
      ${tagArr(d.gear).length?`<div class="pv-sec"><h2>Gear</h2><div class="tags">${chips(d.gear)}</div></div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      ${d.cta?`<div class="cta">${esc(d.cta)}<small>${esc(d.email||d.phone||'')}</small></div>`:''}
    </div>`;}
},

advisor:{label:'Financial Advisor',emoji:'🤝',blurb:'A trusted-advisor letterhead — philosophy, process & credentials.',
  swatch:'linear-gradient(135deg,#1c2c44,#b3933f)',fieldHint:['Advisory process','Who I serve','Credentials'],
  schema:[
    {title:'Letterhead',fields:[{k:'fiduciary',l:'Trust badge — optional (e.g. Fiduciary · Fee-Only · Independent / RIA · Accredited)',t:'text'}]},
    {title:'Philosophy',fields:[{k:'philosophy',l:'Your philosophy',t:'area'}]},
    {title:'How I Work (process)',rep:'steps',addLabel:'Add a step',item:[{k:'n',l:'Step',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Services',fields:[{k:'servicesLabel',l:'Word before "Services" — optional (e.g. Valuation, Wealth Management)',t:'text'}],rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Who I Serve',fields:[{k:'who',l:'Client types (comma-separated)',t:'tags'}]},
    {title:'Credentials',rep:'certs',addLabel:'Add a credential',item:[{k:'name',l:'Credential',t:'text',full:1},{k:'meta',l:'Issuer / detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Firm',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'Degree / school',t:'text'},{k:'meta',l:'Detail / year',t:'text'}]},
    {title:'Personal Note',fields:[{k:'note',l:'A closing line',t:'area'}]},
  ],
  sample:{name:'Eleanor Hayes, CFP®',role:'Financial Advisor · Wealth Planning',org:'Hayes Private Wealth',location:'Charlotte, NC',email:'eleanor@hayeswealth.com',phone:'(704) 555-0136',
    fiduciary:'Fiduciary · Fee-Only',
    philosophy:'Money is just a tool for the life you actually want. My job is to listen first, cut through the noise, and build a plan you understand — then stay in your corner as life changes.',
    steps:[{n:'Discover',d:'Your goals, values & full picture'},{n:'Plan',d:'A clear, written roadmap'},{n:'Invest',d:'Low-cost, tax-aware portfolios'},{n:'Review',d:'Ongoing check-ins as life shifts'}],
    services:[{n:'Retirement Planning',d:'Income & drawdown strategy'},{n:'Investment Management',d:'Diversified, fee-only'},{n:'Tax Strategy',d:'Year-round, not just April'},{n:'Estate & Legacy',d:'Wills, trusts, beneficiaries'},{n:'Business Owners',d:'Exit & succession'},{n:'Education Funding',d:'529s & college'}],
    who:['Families','Pre-retirees','Business owners','Physicians','Widows & widowers'],
    certs:[{name:'CERTIFIED FINANCIAL PLANNER™ (CFP®)',meta:'CFP Board',date:'2012'},{name:'Chartered Financial Analyst (CFA)',meta:'CFA Institute',date:'2014'},{name:'Series 65',meta:'RIA',date:'2010'}],
    exp:[{role:'Founder & Lead Advisor',yr:'2017 – Present',org:'Hayes Private Wealth',desc:'Independent, fee-only RIA serving 90+ families.'},{role:'Senior Financial Advisor',yr:'2010 – 2017',org:'Merrill Lynch',desc:''}],
    edu:[{name:'M.B.A., Finance — UNC Kenan-Flagler',meta:'2009'},{name:'B.S. Economics — Davidson College',meta:'2007'}],
    note:'No products to push, no quotas — just advice I\'d give my own family.'},
  render(d){const ini=(d.name||'?').replace(/,.*$/,'').split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
   return `<div class="frame">
    <div class="head">
      <div class="seal">${esc(ini)}</div>
      ${d.org?`<div class="eyebrow">${esc(d.org)}</div>`:''}
      <div class="nm">${esc(d.name)}</div>
      <div class="role">${esc(d.role)}</div>
      ${d.fiduciary?`<div class="fid">${esc(d.fiduciary)}</div>`:''}
      <div class="ct">${[d.location,d.email,d.phone].filter(Boolean).map(esc).join('  ·  ')}</div>
    </div>
    ${d.philosophy?`<div class="lede">"${esc(d.philosophy)}"</div>`:''}
    ${(d.steps||[]).length?`<div class="sec"><h2>How I Work</h2><div class="steps">${d.steps.map((x,i)=>`<div class="step"><div class="no">${i+1}</div><div class="sn">${esc(x.n)}</div><div class="sd">${esc(x.d)}</div></div>`).join('')}</div></div>`:''}
    ${(d.services||[]).length?`<div class="sec"><h2>${d.servicesLabel?esc(d.servicesLabel)+' ':''}Services</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
    ${tagArr(d.who).length?`<div class="sec"><h2>Who I Serve</h2><div class="tags">${chips(d.who)}</div></div>`:''}
    ${(d.certs||[]).length?`<div class="sec"><h2>Credentials</h2>${REG(d.certs)}</div>`:''}
    ${(d.exp||[]).length?`<div class="sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
    ${(d.edu||[]).length?`<div class="sec"><h2>Education</h2>${REG(d.edu)}</div>`:''}
    ${d.note?`<div class="pnote">"${esc(d.note)}"<span class="sig">${esc((d.name||'').replace(/,.*$/,''))}</span></div>`:''}
  </div>`;}
},

firefighter:{label:'Firefighter / First Responder',emoji:'🚒',blurb:'A fire-service shield — rank, station, certs & commendations.',
  swatch:'linear-gradient(135deg,#1a1a1c,#c0271f)',fieldHint:['Rank & station','Certifications','Commendations'],
  schema:[
    {title:'Service',fields:[{k:'about',l:'About you',t:'area'},{k:'years',l:'Years of service',t:'text'},{k:'rank',l:'Rank',t:'text'},{k:'station',l:'Station / company',t:'text'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Assignments',fields:[{k:'assignments',l:'Assignments (comma-separated)',t:'tags'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Commendations',rep:'commendations',addLabel:'Add a commendation',item:[{k:'name',l:'Commendation',t:'text'},{k:'meta',l:'Year / detail',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Department',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Danny Quinn',role:'Firefighter / EMT · 12 Years',org:'Cincinnati Fire Dept.',location:'Cincinnati, OH',email:'danny.quinn@email.com',phone:'(513) 555-0162',
    about:'Twelve years on the job — engine and rescue. Calm in the chaos, first through the door, and the guy who checks the rig twice before the bell.',
    years:'12 yrs',rank:'Lieutenant',station:'Engine 19',
    certs:[{name:'Firefighter I & II',meta:'IFSAC',date:'2012'},{name:'EMT-Basic',meta:'NREMT',date:'2012'},{name:'Hazmat Operations',meta:'certified',date:'2014'},{name:'Fire Officer I',meta:'IFSAC',date:'2019'}],
    assignments:['Engine','Ladder / Truck','Rescue','Hazmat','EMS'],skills:['Pump operations','Vehicle extrication','Search & rescue','Fire investigation'],
    commendations:[{name:'Medal of Valor',meta:'2018'},{name:'Unit Citation',meta:'2021'}],
    exp:[{role:'Lieutenant, Engine 19',yr:'2019 – Present',org:'Cincinnati Fire Dept.',desc:'Lead a 4-person company; train probationary firefighters.'},{role:'Firefighter / EMT',yr:'2012 – 2019',org:'Cincinnati Fire Dept.',desc:''}]},
  render(d){return `<div class="head"><div class="shield"><svg viewBox="0 0 24 24"><path d="M12 2c2 4 6 5 4 9 4-1 3 5-4 11-7-6-8-12-4-11C10 7 14 6 12 2Z"/></svg></div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.org?`<div class="sub">${esc(d.org)}</div>`:''}<div class="ct">${[d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${(d.years||d.rank||d.station)?`<div class="stats"><div class="stat"><div class="n">${esc(d.years||'—')}</div><div class="l">Service</div></div><div class="stat"><div class="n">${esc(d.rank||'—')}</div><div class="l">Rank</div></div><div class="stat"><div class="n">${esc(d.station||'—')}</div><div class="l">Station</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          ${(d.commendations||[]).length?`<div class="pv-sec"><h2>Commendations</h2>${REG(d.commendations)}</div>`:''}
        </div>
        <div>
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
          ${tagArr(d.assignments).length?`<div class="pv-sec"><h2>Assignments</h2><div class="tags">${chips(d.assignments)}</div></div>`:''}
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

dental:{label:'Dental Hygienist',emoji:'🦷',blurb:'A clean clinical card — license, skills & specialties.',
  swatch:'linear-gradient(135deg,#3aa6a0,#7fd0ca)',fieldHint:['License','Clinical skills','Specialties'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'lic',l:'License (e.g. CO RDH #DH-7841)',t:'text'}]},
    {title:'Snapshot',fields:[{k:'years',l:'Years',t:'text'},{k:'setting',l:'Setting',t:'text'},{k:'schedule',l:'Schedule',t:'text'}]},
    {title:'Certifications & Licensure',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Clinical Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'Software',fields:[{k:'software',l:'Software (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Practice',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'Degree / school',t:'text'},{k:'meta',l:'Year',t:'text'}]},
  ],
  sample:{name:'Hannah Brooks, RDH',role:'Registered Dental Hygienist',org:'Bright Smiles Dental',location:'Denver, CO',email:'hannah.brooks@email.com',phone:'(303) 555-0149',
    about:'Gentle, thorough hygienist who actually makes cleanings comfortable. Strong on patient education and catching problems early.',
    lic:'CO RDH License #DH-7841',years:'9 yrs',setting:'Private practice',schedule:'4 days/wk',
    certs:[{name:'Registered Dental Hygienist (RDH)',meta:'CO #DH-7841',date:'2015'},{name:'Local Anesthesia',meta:'certified',date:'2016'},{name:'Nitrous Oxide',meta:'certified',date:'2016'},{name:'BLS / CPR',meta:'AHA',date:'2023'}],
    skills:['Scaling & root planing','Perio charting','Digital X-rays','Sealants & fluoride','Patient education'],specialties:['General','Pediatric','Periodontics','Cosmetic'],software:['Dentrix','Eaglesoft','Open Dental'],
    exp:[{role:'Dental Hygienist',yr:'2018 – Present',org:'Bright Smiles Dental',desc:'Full-time hygiene for a busy 4-chair practice.'},{role:'Dental Hygienist',yr:'2015 – 2018',org:'Front Range Dental',desc:''}],
    edu:[{name:'A.S. Dental Hygiene — Community College of Denver',meta:'2015'}]},
  render(d){return `<div class="head"><div class="tooth"><svg viewBox="0 0 24 24"><path d="M7 3C4 3 3 6 3 9c0 4 1 8 2.5 11 .5 1 1.5 1 2-.2l1.3-3.6c.4-1 1.6-1 2 0L14 19.8c.5 1.2 1.5 1.2 2 .2C17.5 17 18.5 13 18.5 9 18.5 6 17.5 3 14.5 3c-1.5 0-2.2.7-3.5.7S8.5 3 7 3Z"/></svg></div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.lic?`<div class="lic">${esc(d.lic)}</div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${(d.years||d.setting||d.schedule)?`<div class="vitals"><div class="vit"><div class="n">${esc(d.years||'—')}</div><div class="l">Experience</div></div><div class="vit"><div class="n">${esc(d.setting||'—')}</div><div class="l">Setting</div></div><div class="vit"><div class="n">${esc(d.schedule||'—')}</div><div class="l">Schedule</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          ${(d.edu||[]).length?`<div class="pv-sec"><h2>Education</h2>${REG(d.edu)}</div>`:''}
        </div>
        <div>
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Clinical Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
          ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
          ${tagArr(d.software).length?`<div class="pv-sec"><h2>Software</h2><div class="tags">${chips(d.software)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

police:{label:'Police Officer',emoji:'👮',blurb:'A badge & shield — rank, badge #, certs & commendations.',
  swatch:'linear-gradient(135deg,#14213d,#c8a24a)',fieldHint:['Rank & badge','Certifications','Commendations'],
  schema:[
    {title:'Service',fields:[{k:'about',l:'About you',t:'area'},{k:'years',l:'Years of service',t:'text'},{k:'rank',l:'Rank',t:'text'},{k:'badge',l:'Badge #',t:'text'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Assignments',fields:[{k:'assignments',l:'Assignments (comma-separated)',t:'tags'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Commendations',rep:'commendations',addLabel:'Add a commendation',item:[{k:'name',l:'Commendation',t:'text'},{k:'meta',l:'Year / detail',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Department',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Robert Mendez',role:'Police Officer · 15 Years',org:'Austin Police Dept.',location:'Austin, TX',email:'robert.mendez@email.com',phone:'(512) 555-0158',
    about:'Fifteen years of service — patrol to investigations. Steady under pressure, fair, and known for clear reports that hold up in court.',
    years:'15 yrs',rank:'Detective',badge:'#4471',
    certs:[{name:'TCOLE Peace Officer',meta:'Master',date:'2009'},{name:'Firearms Instructor',meta:'certified',date:'2016'},{name:'Crisis Intervention (CIT)',meta:'40-hr',date:'2014'},{name:'Field Training Officer',meta:'FTO',date:'2013'}],
    assignments:['Patrol','Investigations','Field Training','Community Policing'],skills:['Report writing','Interview & interrogation','De-escalation','Evidence handling'],
    commendations:[{name:'Medal of Merit',meta:'2017'},{name:'Life Saving Award',meta:'2020'}],
    exp:[{role:'Detective, Property Crimes',yr:'2016 – Present',org:'Austin Police Dept.',desc:'Investigate and clear casework; mentor patrol officers.'},{role:'Patrol Officer',yr:'2009 – 2016',org:'Austin Police Dept.',desc:''}]},
  render(d){return `<div class="head"><div class="shield"><svg viewBox="0 0 24 24"><path d="M12 2l8 3v5c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3Z" fill="#c8a24a"/><path d="M12 8l1.1 2.4 2.6.3-1.9 1.8.5 2.6L12 16.6l-2.3 1.3.5-2.6-1.9-1.8 2.6-.3L12 8Z" fill="#14213d"/></svg></div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.org?`<div class="sub">${esc(d.org)}</div>`:''}<div class="ct">${[d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${(d.years||d.rank||d.badge)?`<div class="stats"><div class="stat"><div class="n">${esc(d.years||'—')}</div><div class="l">Service</div></div><div class="stat"><div class="n">${esc(d.rank||'—')}</div><div class="l">Rank</div></div><div class="stat"><div class="n">${esc(d.badge||'—')}</div><div class="l">Badge</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          ${(d.commendations||[]).length?`<div class="pv-sec"><h2>Commendations</h2>${REG(d.commendations)}</div>`:''}
        </div>
        <div>
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
          ${tagArr(d.assignments).length?`<div class="pv-sec"><h2>Assignments</h2><div class="tags">${chips(d.assignments)}</div></div>`:''}
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

attorney:{label:'Attorney / Lawyer',emoji:'⚖️',blurb:'A law-office letterhead — bar admissions, practice areas & matters.',
  swatch:'linear-gradient(135deg,#6b1f2a,#c2a14e)',fieldHint:['Bar admissions','Practice areas','Matters'],
  schema:[
    {title:'Letterhead',fields:[{k:'caption',l:'Caption line — optional (e.g. Attorney & Counselor at Law)',t:'text'},{k:'barno',l:'Bar number',t:'text'}]},
    {title:'Practice Statement',fields:[{k:'about',l:'Statement',t:'area'}]},
    {title:'Practice Areas',fields:[{k:'areas',l:'Practice areas (comma-separated)',t:'tags'}]},
    {title:'Representative Matters',rep:'matters',addLabel:'Add a matter',item:[{k:'name',l:'Matter',t:'text',full:1},{k:'desc',l:'Outcome / detail',t:'text',full:1}]},
    {title:'Bar Admissions',rep:'certs',addLabel:'Add an admission',item:[{k:'name',l:'Jurisdiction / court',t:'text',full:1},{k:'meta',l:'Status',t:'text'},{k:'date',l:'Year admitted',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Firm',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'Degree / school',t:'text'},{k:'meta',l:'Year',t:'text'}]},
  ],
  sample:{name:'Marcus Caldwell',role:'Attorney at Law · Business & Litigation',org:'Caldwell Legal Group',location:'Dallas, TX',email:'mcaldwell@caldwelllegal.com',phone:'(214) 555-0133',
    caption:'Attorney & Counselor at Law',barno:'TX 24056789',
    about:'I help businesses and families navigate disputes and deals with clear advice and hard preparation. I\'d rather prevent a lawsuit than win one — but I\'m ready for either.',
    areas:['Business Litigation','Contracts','Employment','Real Estate','Estate Planning'],
    matters:[{name:'Defended regional contractor in $4M breach-of-contract suit',desc:'Full defense verdict after a two-week jury trial.'},{name:'Negotiated multi-party commercial lease dispute',desc:'Resolved pre-litigation, saving the client six figures.'}],
    certs:[{name:'State Bar of Texas',meta:'Active',date:'2008'},{name:'U.S. District Court, N.D. Texas',meta:'Admitted',date:'2010'},{name:'U.S. Court of Appeals, 5th Cir.',meta:'Admitted',date:'2014'}],
    exp:[{role:'Partner',yr:'2015 – Present',org:'Caldwell Legal Group',desc:'Lead the litigation practice.'},{role:'Associate',yr:'2008 – 2015',org:'Vinson & Hayes LLP',desc:''}],
    edu:[{name:'J.D. — University of Texas School of Law',meta:'2008'},{name:'B.A. Political Science — Texas A&M',meta:'2005'}]},
  render(d){return `<div class="head"><div class="scales"><svg viewBox="0 0 24 24"><path d="M12 3v17M5 20h14M12 4.5 5 7M12 4.5 19 7M5 7l-2.5 5h5L5 7ZM19 7l-2.5 5h5L19 7Z"/></svg></div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.barno?`<div class="bar">Bar No. ${esc(d.barno)}</div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${d.caption?`<div class="caption">${esc(d.caption)}</div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${tagArr(d.areas).length?`<div class="pv-sec"><h2>Practice Areas</h2><div class="tags">${chips(d.areas)}</div></div>`:''}
      ${(d.matters||[]).length?`<div class="pv-sec"><h2>Representative Matters</h2>${d.matters.map(x=>`<div class="item"><div class="role2">${esc(x.name)}</div>${x.desc?`<p>${esc(x.desc)}</p>`:''}</div>`).join('')}</div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
        </div>
        <div>
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Bar Admissions</h2>${REG(d.certs)}</div>`:''}
          ${(d.edu||[]).length?`<div class="pv-sec"><h2>Education</h2>${REG(d.edu)}</div>`:''}
        </div>
      </div>
    </div>`;}
},

veteran:{label:'Veteran / Transitioning',emoji:'🎖️',blurb:'A service record — rank, MOS→civilian, awards & clearance.',
  swatch:'linear-gradient(135deg,#2f3325,#8a7d3a)',fieldHint:['MOS → civilian','Awards','Clearance'],
  schema:[
    {title:'About',fields:[{k:'about',l:'Transition summary',t:'area'}]},
    {title:'Service',fields:[{k:'branch',l:'Branch',t:'text'},{k:'rank',l:'Rank',t:'text'},{k:'years',l:'Years served',t:'text'}]},
    {title:'MOS → Civilian',fields:[{k:'mos',l:'Military role (MOS/rate)',t:'text'},{k:'civilian',l:'Civilian target role',t:'text'}]},
    {title:'Awards & Decorations',rep:'awards',addLabel:'Add an award',item:[{k:'name',l:'Award',t:'text'},{k:'meta',l:'Detail',t:'text'}]},
    {title:'Transferable Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Certifications & Clearance',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification / clearance',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Unit / branch',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'Degree / school',t:'text'},{k:'meta',l:'Year',t:'text'}]},
  ],
  sample:{name:'James Whitaker',role:'U.S. Army Veteran · Seeking Operations Roles',org:'',location:'Fayetteville, NC',email:'james.whitaker@email.com',phone:'(910) 555-0147',
    about:'Ten years leading soldiers and moving people and equipment under pressure. Bringing the same accountability, calm, and logistics expertise to the civilian side.',
    branch:'U.S. Army',rank:'Staff Sergeant (E-6)',years:'10 yrs',
    mos:'88M — Motor Transport Operator',civilian:'Logistics / Fleet Operations Manager',
    awards:[{name:'Army Commendation Medal',meta:'×3'},{name:'NCO of the Year',meta:'2018'},{name:'Good Conduct Medal',meta:'×3'}],
    skills:['Team leadership','Logistics & supply','Fleet management','Operations planning','Training & mentorship'],
    certs:[{name:'Secret Clearance',meta:'active',date:'2021'},{name:'CDL-A',meta:'',date:'2014'},{name:'Lean Six Sigma (Green Belt)',meta:'certified',date:'2023'},{name:'OSHA 30',meta:'safety',date:'2022'}],
    exp:[{role:'Transportation Squad Leader',yr:'2018 – 2023',org:'U.S. Army · 82nd Sustainment Bde',desc:'Led 12 soldiers; managed a 30-vehicle fleet across deployments.'},{role:'Motor Transport Operator',yr:'2013 – 2018',org:'U.S. Army',desc:''}],
    edu:[{name:'A.A.S. General Studies — Fayetteville Tech',meta:'2023'}]},
  render(d){return `<div class="head"><div class="tag">VET</div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.org?`<div class="sub">${esc(d.org)}</div>`:''}<div class="ct">${[d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${(d.branch||d.rank||d.years)?`<div class="stats"><div class="stat"><div class="n">${esc(d.branch||'—')}</div><div class="l">Branch</div></div><div class="stat"><div class="n">${esc(d.rank||'—')}</div><div class="l">Rank</div></div><div class="stat"><div class="n">${esc(d.years||'—')}</div><div class="l">Served</div></div></div>`:''}
      ${(d.mos||d.civilian)?`<div class="xlate"><span class="mil">${esc(d.mos||'')}</span><span class="arr">→</span><span class="civ">${esc(d.civilian||'')}</span></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Service History</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          ${(d.edu||[]).length?`<div class="pv-sec"><h2>Education</h2>${REG(d.edu)}</div>`:''}
        </div>
        <div>
          ${(d.awards||[]).length?`<div class="pv-sec"><h2>Awards</h2>${REG(d.awards)}</div>`:''}
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Transferable Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certs & Clearance</h2>${REG(d.certs)}</div>`:''}
        </div>
      </div>
    </div>`;}
},

politician:{label:'Politician / Public Official',emoji:'🏛️',blurb:'A campaign card — priorities, record & endorsements.',
  swatch:'linear-gradient(135deg,#1a2a52,#c2a14e)',fieldHint:['Priorities','Record','Endorsements'],
  schema:[
    {title:'Header',fields:[{k:'badge',l:'Badge line (e.g. Candidate · 2026)',t:'text'}]},
    {title:'Why I Serve',fields:[{k:'about',l:'Statement',t:'area'}]},
    {title:'Priorities',rep:'priorities',addLabel:'Add a priority',item:[{k:'name',l:'Priority',t:'text',full:1},{k:'desc',l:'Plan / detail',t:'text',full:1}]},
    {title:'Record of Service',rep:'exp',addLabel:'Add an office / role',item:[{k:'role',l:'Office / role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Jurisdiction / body',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Endorsements',fields:[{k:'endorsements',l:'Endorsements (comma-separated)',t:'tags'}]},
    {title:'Committees & Community',fields:[{k:'committees',l:'Committees (comma-separated)',t:'tags'}]},
    {title:'Get Involved',fields:[{k:'cta',l:'CTA line',t:'text'}]},
  ],
  sample:{name:'Grace Holloway',role:'Candidate for City Council · District 4',org:'',location:'Madison, WI',email:'grace@graceforcouncil.org',phone:'(608) 555-0140',
    badge:'Community Candidate · 2026',
    about:'I\'m running because my neighbors deserve a city hall that listens. Twelve years volunteering here taught me that good government is just showing up, doing the homework, and telling the truth.',
    priorities:[{name:'Safe, walkable neighborhoods',desc:'Fix the sidewalks, slow the traffic, light the parks.'},{name:'Affordable housing',desc:'Cut red tape for small builders and protect renters.'},{name:'Responsible budgets',desc:'Every dollar accounted for and posted online.'},{name:'Local small business',desc:'Faster permits and real support for Main Street.'}],
    exp:[{role:'School Board Member',yr:'2020 – Present',org:'Madison Metro School District',desc:'Chaired the facilities committee; passed a balanced budget three years running.'},{role:'Neighborhood Association President',yr:'2016 – 2020',org:'Westside Neighbors',desc:''}],
    endorsements:['Firefighters Local 311','Madison Educators','Small Business Alliance','Neighborhood Council'],
    committees:['Budget & Finance','Parks & Recreation','Public Safety'],
    cta:'Join the campaign — knock doors, host a coffee, or just say hi.'},
  render(d){return `<div class="head"><div class="seal">★</div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.badge?`<div class="badge2">${esc(d.badge)}</div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>Why I Serve</h2><div class="obj">"${esc(d.about)}"</div></div>`:''}
      ${(d.priorities||[]).length?`<div class="pv-sec"><h2>Priorities</h2>${d.priorities.map(x=>`<div class="pr"><div class="n">${esc(x.name)}</div>${x.desc?`<div class="d">${esc(x.desc)}</div>`:''}</div>`).join('')}</div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Record of Service</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      ${tagArr(d.endorsements).length?`<div class="pv-sec"><h2>Endorsements</h2><div class="tags">${chips(d.endorsements)}</div></div>`:''}
      ${tagArr(d.committees).length?`<div class="pv-sec"><h2>Committees &amp; Community</h2><div class="tags">${chips(d.committees)}</div></div>`:''}
      ${d.cta?`<div class="cta">${esc(d.cta)}<small>${esc(d.email||d.phone||'')}</small></div>`:''}
    </div>`;}
},

barista:{label:'Barista / Coffee',emoji:'☕',blurb:'A café card — drinks, skills, training & availability.',
  swatch:'linear-gradient(135deg,#4a342a,#b07a3c)',fieldHint:['Drinks','Skills','Availability'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Drinks I Pull',fields:[{k:'drinks',l:'Drinks (comma-separated)',t:'tags'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Training',rep:'certs',addLabel:'Add training/cert',item:[{k:'name',l:'Training / cert',t:'text'},{k:'meta',l:'Detail',t:'text'}]},
    {title:'Availability',fields:[{k:'avail',l:'Availability (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Café',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Mia Tran',role:'Lead Barista · Specialty Coffee',org:'',location:'Portland, OR',email:'mia.tran@email.com',phone:'(503) 555-0151',
    about:'Three years behind the bar — fast hands, clean pours, and latte art that makes people smile. I geek out on dialing in a new roast.',
    drinks:['Espresso','Pour-over','Latte art','Cold brew','Matcha','Chai'],
    skills:['Dialing in / grind','Milk steaming','Latte art','POS & cash','Open / close','Regulars by name'],
    certs:[{name:'Food Handler Card',meta:'OR · current'},{name:'SCA Barista Skills',meta:'Foundation'}],
    avail:['Mornings','Weekends','Opens (5am)','Holidays'],
    exp:[{role:'Lead Barista',yr:'2022 – Present',org:'Stumptown Coffee',desc:'Train new hires; run the bar on the morning rush.'},{role:'Barista',yr:'2020 – 2022',org:'Local Grounds Café',desc:''}]},
  render(d){return `<div class="head"><div class="cup"><svg viewBox="0 0 24 24"><path d="M4 8h12a3 3 0 0 1 0 6h-2M4 8v7a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V8H4Z"/><path d="M8 2v3M11 2v3"/></svg></div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <span class="beans"><svg viewBox="0 0 24 24"><g transform="rotate(32 12 12)"><ellipse cx="12" cy="12" rx="5.5" ry="8.5" fill="#e0b98a"/><path d="M12 4.5c-2 2.8-2 12.2 0 15" stroke="#4a342a" stroke-width="1.5" fill="none"/></g></svg><svg viewBox="0 0 24 24"><g transform="rotate(-18 12 12)"><ellipse cx="12" cy="12" rx="5.5" ry="8.5" fill="#cf9e6e"/><path d="M12 4.5c-2 2.8-2 12.2 0 15" stroke="#4a342a" stroke-width="1.5" fill="none"/></g></svg><svg viewBox="0 0 24 24"><g transform="rotate(58 12 12)"><ellipse cx="12" cy="12" rx="5.5" ry="8.5" fill="#e0b98a"/><path d="M12 4.5c-2 2.8-2 12.2 0 15" stroke="#4a342a" stroke-width="1.5" fill="none"/></g></svg></span></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Training</h2>${REG(d.certs)}</div>`:''}
        </div>
        <div>
          ${tagArr(d.drinks).length?`<div class="pv-sec"><h2>Drinks I Pull</h2><div class="tags">${chips(d.drinks)}</div></div>`:''}
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
          ${tagArr(d.avail).length?`<div class="pv-sec"><h2>Availability</h2><div class="tags">${chips(d.avail)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

emt:{label:'EMT / Paramedic',emoji:'🚑',blurb:'A star-of-life card — cert level, skills & settings.',
  swatch:'linear-gradient(135deg,#1f6fb2,#e23b2e)',fieldHint:['Cert level','Certifications','Skills'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'lic',l:'License (e.g. NREMT-P #P-119284)',t:'text'}]},
    {title:'Snapshot',fields:[{k:'years',l:'Years',t:'text'},{k:'level',l:'Cert level',t:'text'},{k:'setting',l:'Setting',t:'text'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Settings',fields:[{k:'settings',l:'Settings (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Agency',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Carlos Rivera, NRP',role:'Paramedic · 911 / Critical Care',org:'Metro EMS',location:'Phoenix, AZ',email:'carlos.rivera@email.com',phone:'(602) 555-0177',
    about:'Eight years running 911 and critical-care transports. Cool head, clean rig, and the patient comes first — every call, every time.',
    lic:'NREMT-P #P-119284',years:'8 yrs',level:'Paramedic (NRP)',setting:'911 / CCT',
    certs:[{name:'NREMT Paramedic',meta:'national',date:'2016'},{name:'ACLS',meta:'AHA',date:'2023'},{name:'PALS',meta:'AHA',date:'2023'},{name:'PHTLS',meta:'NAEMT',date:'2022'},{name:'EVOC',meta:'ambulance ops',date:'2017'}],
    skills:['IV / IO access','12-lead ECG','Advanced airway','Trauma management','Cardiac arrest'],
    settings:['911 Emergency','Interfacility','Critical care','Event medicine'],
    exp:[{role:'Paramedic / FTO',yr:'2018 – Present',org:'Metro EMS',desc:'Run a 911 ambulance; precept new medics.'},{role:'EMT-Basic',yr:'2014 – 2018',org:'Valley Ambulance',desc:''}]},
  render(d){return `<div class="head"><div class="sol"><svg viewBox="0 0 24 24"><g stroke="#fff" stroke-width="3" stroke-linecap="round"><line x1="12" y1="3" x2="12" y2="21"/><line x1="4.2" y1="7.5" x2="19.8" y2="16.5"/><line x1="4.2" y1="16.5" x2="19.8" y2="7.5"/></g></svg></div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.lic?`<div class="lic">${esc(d.lic)}</div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${(d.years||d.level||d.setting)?`<div class="vitals"><div class="vit"><div class="n">${esc(d.years||'—')}</div><div class="l">Experience</div></div><div class="vit"><div class="n">${esc(d.level||'—')}</div><div class="l">Level</div></div><div class="vit"><div class="n">${esc(d.setting||'—')}</div><div class="l">Setting</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          ${tagArr(d.settings).length?`<div class="pv-sec"><h2>Settings</h2><div class="tags">${chips(d.settings)}</div></div>`:''}
        </div>
        <div>
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

pharmacy:{label:'Pharmacy Technician',emoji:'💊',blurb:'An Rx card — license, skills & systems.',
  swatch:'linear-gradient(135deg,#2e9c7e,#7fd0b8)',fieldHint:['License','Skills','Systems'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'lic',l:'License (e.g. PTCB CPhT #C-884210)',t:'text'}]},
    {title:'Snapshot',fields:[{k:'years',l:'Years',t:'text'},{k:'setting',l:'Setting',t:'text'},{k:'schedule',l:'Schedule',t:'text'}]},
    {title:'Certifications & Licensure',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Systems',fields:[{k:'systems',l:'Software / systems (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Pharmacy',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Aisha Carter, CPhT',role:'Certified Pharmacy Technician',org:'Walgreens',location:'Atlanta, GA',email:'aisha.carter@email.com',phone:'(404) 555-0169',
    about:'Accurate, fast, and friendly at the counter. Six years filling scripts, fighting insurance rejections, and helping patients understand their meds.',
    lic:'PTCB CPhT #C-884210',years:'6 yrs',setting:'Retail / Immunizing',schedule:'Full-time',
    certs:[{name:'PTCB CPhT',meta:'national',date:'2018'},{name:'Immunization Certified',meta:'APhA',date:'2021'},{name:'Sterile Compounding (USP 797)',meta:'trained',date:'2022'}],
    skills:['Prescription filling','Insurance adjudication','Inventory & ordering','Compounding','Patient intake'],
    systems:['Intercom Plus','QS/1','Epic Willow','Outpatient EHR'],
    exp:[{role:'Lead Pharmacy Technician',yr:'2020 – Present',org:'Walgreens',desc:'Run the production queue; train new techs and manage inventory.'},{role:'Pharmacy Technician',yr:'2018 – 2020',org:'CVS Pharmacy',desc:''}]},
  render(d){return `<div class="head"><div class="rx">&#8478;</div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.lic?`<div class="lic">${esc(d.lic)}</div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${(d.years||d.setting||d.schedule)?`<div class="vitals"><div class="vit"><div class="n">${esc(d.years||'—')}</div><div class="l">Experience</div></div><div class="vit"><div class="n">${esc(d.setting||'—')}</div><div class="l">Setting</div></div><div class="vit"><div class="n">${esc(d.schedule||'—')}</div><div class="l">Schedule</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
        </div>
        <div>
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
          ${tagArr(d.systems).length?`<div class="pv-sec"><h2>Systems</h2><div class="tags">${chips(d.systems)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

roofer:{label:'Roofer / Mason',emoji:'🧱',blurb:'A hard-hat card — services, materials & licensing.',
  swatch:'linear-gradient(135deg,#3a4048,#e8702a)',fieldHint:['Services','Materials','License'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'coverage',l:'Licensed & insured line',t:'text'}]},
    {title:'Services',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Materials',fields:[{k:'materials',l:'Materials (comma-separated)',t:'tags'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification / license',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Service Area',fields:[{k:'area',l:'Service area',t:'area'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Vince Marino',role:'Roofer & Mason · 17 Years',org:'Marino Roofing & Masonry',location:'Pittsburgh, PA',email:'vince@marinoroofing.com',phone:'(412) 555-0124',
    about:'Seventeen years on roofs and scaffolds. Tear-offs, repairs, chimneys, and stonework done right — and I clean up every nail before I leave.',
    coverage:'Licensed & Insured · $2M',
    services:[{n:'Roof Replacement',d:'Tear-off & re-roof'},{n:'Roof Repair',d:'Leaks & storm damage'},{n:'Masonry',d:'Brick, block, stone'},{n:'Chimney & Tuckpointing',d:'Repair & repoint'},{n:'Flashing & Gutters',d:'Seal & install'},{n:'Inspections',d:'Free estimates'}],
    materials:['Asphalt shingle','Metal','Tile','Flat / EPDM','Brick','Stone'],
    certs:[{name:'OSHA 30',meta:'construction',date:'2014'},{name:'GAF Master Elite',meta:'certified installer',date:'2019'},{name:'PA Home Improvement Contractor',meta:'#PA-118402',date:'2010'}],
    area:'Greater Pittsburgh & surrounding counties. Free written estimates.',
    exp:[{role:'Owner / Lead',yr:'2012 – Present',org:'Marino Roofing & Masonry',desc:'Run a 5-person crew on residential & light-commercial jobs.'},{role:'Roofer',yr:'2007 – 2012',org:'Three Rivers Roofing',desc:''}]},
  render(d){return `<div class="head"><div class="hat"><svg viewBox="0 0 24 24"><path d="M3 18h18M5 18a7 7 0 0 1 14 0M9 18V8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v10"/></svg></div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.org?`<div class="sub">${esc(d.org)}</div>`:''}<div class="ct">${[d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px"><div class="cols">
      <div>
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
        ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      </div>
      <div>
        ${d.coverage?`<div class="badge">${esc(d.coverage)}</div>`:''}
        ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
        ${tagArr(d.materials).length?`<div class="pv-sec"><h2>Materials</h2><div class="tags">${chips(d.materials)}</div></div>`:''}
        ${d.area?`<div class="pv-sec"><h2>Service Area</h2><div style="font-size:13px;color:#5f6166">${esc(d.area)}</div></div>`:''}
      </div>
    </div></div>`;}
},

sales:{label:'Sales Representative',emoji:'📈',blurb:'A results dashboard — quota, revenue, awards & tools.',
  swatch:'linear-gradient(135deg,#16284d,#1faa6b)',fieldHint:['Results','Awards','Tools'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Results',fields:[{k:'quota',l:'Quota attainment (e.g. 142%)',t:'text'},{k:'revenue',l:'Revenue / book',t:'text'},{k:'club',l:'Top stat (e.g. 3× President\'s Club)',t:'text'}]},
    {title:'Specialties',fields:[{k:'areas',l:'What you sell (comma-separated)',t:'tags'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Tools',fields:[{k:'tools',l:'Tools / CRM (comma-separated)',t:'tags'}]},
    {title:'Awards',rep:'awards',addLabel:'Add an award',item:[{k:'name',l:'Award',t:'text'},{k:'meta',l:'Year / detail',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Company',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Derek Foster',role:'Account Executive · Enterprise SaaS',org:'',location:'Chicago, IL',email:'derek.foster@email.com',phone:'(312) 555-0188',
    about:'Quota-crushing closer who actually listens. I sell by solving problems, not pushing product — and my customers renew.',
    quota:'142%',revenue:'$4.2M',club:'3× President\'s Club',
    areas:['Enterprise SaaS','Mid-market','New logo','Expansion / upsell'],
    skills:['Prospecting','Discovery','Negotiation','Forecasting','Demos'],
    tools:['Salesforce','HubSpot','Outreach','Gong','Sales Navigator'],
    awards:[{name:'President\'s Club',meta:'2021, 2022, 2023'},{name:'Top Rep, West Region',meta:'2022'}],
    exp:[{role:'Senior Account Executive',yr:'2019 – Present',org:'CloudWorks',desc:'142% of quota in FY23; closed the largest deal in company history.'},{role:'Account Executive',yr:'2015 – 2019',org:'DataBridge',desc:'Promoted twice; 120%+ attainment three years running.'}]},
  render(d){return `<div class="head"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${(d.quota||d.revenue||d.club)?`<div class="stats"><div class="stat"><div class="n">${esc(d.quota||'—')}</div><div class="l">Quota</div></div><div class="stat"><div class="n">${esc(d.revenue||'—')}</div><div class="l">Revenue</div></div><div class="stat"><div class="n">${esc(d.club||'—')}</div><div class="l">Recognition</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          ${(d.awards||[]).length?`<div class="pv-sec"><h2>Awards</h2>${REG(d.awards)}</div>`:''}
        </div>
        <div>
          ${tagArr(d.areas).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags g">${chips(d.areas)}</div></div>`:''}
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
          ${tagArr(d.tools).length?`<div class="pv-sec"><h2>Tools</h2><div class="tags">${chips(d.tools)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

server:{label:'Server / Waiter',emoji:'🍴',blurb:'A guest check — sections, POS, skills & shifts.',
  swatch:'linear-gradient(135deg,#c0392b,#e0b98a)',fieldHint:['Skills','Certifications','Availability'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Snapshot',fields:[{k:'years',l:'Years',t:'text'},{k:'section',l:'Section / style',t:'text'},{k:'shift',l:'Shift',t:'text'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Availability',fields:[{k:'avail',l:'Availability (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Restaurant',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Sofia Reyes',role:'Server · Fine Dining',org:'',location:'Austin, TX',email:'sofia.reyes@email.com',phone:'(512) 555-0146',
    about:'Five years on the floor — fast, warm, and unflappable on a packed Friday. Strong wine knowledge and a regulars list that asks for my section.',
    years:'5 yrs',section:'Fine dining',shift:'Dinners',
    skills:['Upselling','Wine & cocktail knowledge','POS (Toast)','Multitasking','Allergy-aware','Tray service'],
    certs:[{name:'TABC Alcohol (TX)',meta:'certified',date:'2023'},{name:'Food Handler',meta:'current',date:'2023'},{name:'ServSafe Allergen',meta:'certified',date:'2022'}],
    avail:['Nights','Weekends','Holidays','Doubles OK'],
    exp:[{role:'Server / Trainer',yr:'2021 – Present',org:'Olamaie',desc:'Lead section in a 90-seat fine-dining room; train new servers.'},{role:'Server',yr:'2019 – 2021',org:'Cooper\'s BBQ',desc:''}]},
  render(d){return `<div class="gc">Guest Check</div>
    <div class="head"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div>
      <div class="meta"><div><span class="k">EXP</span><span class="v">${esc(d.years||'—')}</span></div><div><span class="k">SECTION</span><span class="v">${esc(d.section||'—')}</span></div><div><span class="k">SHIFT</span><span class="v">${esc(d.shift||'—')}</span></div></div>
    </div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
        </div>
        <div>
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
          ${tagArr(d.avail).length?`<div class="pv-sec"><h2>Availability</h2><div class="tags">${chips(d.avail)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

csr:{label:'Customer Service Rep',emoji:'🎧',blurb:'A support dashboard — CSAT, channels & tools.',
  swatch:'linear-gradient(135deg,#3a4fd0,#7c8cf0)',fieldHint:['CSAT & stats','Channels','Tools'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Stats',fields:[{k:'csat',l:'CSAT score',t:'text'},{k:'resolved',l:'Tickets resolved',t:'text'},{k:'response',l:'Avg response',t:'text'}]},
    {title:'Channels',fields:[{k:'channels',l:'Channels (comma-separated)',t:'tags'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Tools',fields:[{k:'tools',l:'Tools (comma-separated)',t:'tags'}]},
    {title:'Availability',fields:[{k:'avail',l:'Availability (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Priya Shah',role:'Customer Service Representative',org:'',location:'Remote · Phoenix, AZ',email:'priya.shah@email.com',phone:'(602) 555-0192',
    about:'Calm, friendly, and fast — I turn frustrated callers into fans. Six years across phone, chat, and email with a 98% satisfaction score.',
    csat:'98%',resolved:'12,000+',response:'<2 min',
    channels:['Phone','Live chat','Email','Social'],
    skills:['De-escalation','Troubleshooting','Empathy','Bilingual (Hindi)','Active listening'],
    tools:['Zendesk','Salesforce','Intercom','Slack'],
    avail:['Full-time','Remote','Evenings','Weekends'],
    exp:[{role:'Senior Support Specialist',yr:'2021 – Present',org:'Brightline SaaS',desc:'Handle escalations; mentor a team of 6; maintain 98% CSAT.'},{role:'Customer Service Rep',yr:'2018 – 2021',org:'Cox Communications',desc:''}]},
  render(d){return `<div class="head"><div class="hs"><svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14a2 2 0 0 0 2 2h1v-5H6a2 2 0 0 0-2 2v1ZM20 14a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2v1Z"/><path d="M18 16v1a3 3 0 0 1-3 3h-3"/></svg></div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div><div class="status">● Available</div></div>
    <div class="px">
      ${(d.csat||d.resolved||d.response)?`<div class="stats"><div class="stat"><div class="n">${esc(d.csat||'—')}</div><div class="l">CSAT</div></div><div class="stat"><div class="n">${esc(d.resolved||'—')}</div><div class="l">Resolved</div></div><div class="stat"><div class="n">${esc(d.response||'—')}</div><div class="l">Avg response</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
        </div>
        <div>
          ${tagArr(d.channels).length?`<div class="pv-sec"><h2>Channels</h2><div class="tags">${chips(d.channels)}</div></div>`:''}
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
          ${tagArr(d.tools).length?`<div class="pv-sec"><h2>Tools</h2><div class="tags">${chips(d.tools)}</div></div>`:''}
          ${tagArr(d.avail).length?`<div class="pv-sec"><h2>Availability</h2><div class="tags">${chips(d.avail)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

manager:{label:'Manager / Team Lead',emoji:'📋',blurb:'A team snapshot — org, wins, skills & scope.',
  swatch:'linear-gradient(135deg,#1f2a44,#d99a2b)',fieldHint:['Team','Wins','Skills'],
  schema:[
    {title:'About',fields:[{k:'about',l:'Leadership style / about',t:'area'}]},
    {title:'Team',fields:[{k:'teamSize',l:'Team size (number)',t:'text'}]},
    {title:'Stats',fields:[{k:'yearsLeading',l:'Years leading',t:'text'},{k:'budget',l:'Budget / scope',t:'text'},{k:'retention',l:'Team retention',t:'text'}]},
    {title:'Key Wins',rep:'kpis',addLabel:'Add a win',item:[{k:'name',l:'Win / result',t:'text',full:1},{k:'meta',l:'When / context',t:'text'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'Degree / school',t:'text'},{k:'meta',l:'Year',t:'text'}]},
  ],
  sample:{name:'Marcus Bell',role:'Operations Manager',org:'Brightpath Logistics',location:'Columbus, OH',email:'marcus.bell@email.com',phone:'(614) 555-0171',
    about:'I build teams that hit their numbers and want to stick around. Player-coach who clears obstacles, sets clear goals, and gives people room to grow.',
    teamSize:'14',yearsLeading:'8 yrs',budget:'$3.2M',retention:'92%',
    kpis:[{name:'Cut order-error rate 40%',meta:'2023'},{name:'Scaled team from 6 → 14',meta:'2021–2024'},{name:'92% annual retention',meta:'3 yrs running'}],
    skills:['Coaching & 1:1s','Hiring','OKRs & KPIs','Budgeting','Process improvement','Conflict resolution'],
    exp:[{role:'Operations Manager',yr:'2019 – Present',org:'Brightpath Logistics',desc:'Lead a 14-person ops team across two shifts.'},{role:'Team Lead',yr:'2015 – 2019',org:'Amazon (DCH1)',desc:''}],
    edu:[{name:'B.S. Business — Ohio State',meta:'2014'}]},
  render(d){const ini=(d.name||'?').split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
    const n=Math.max(0,Math.min(10,parseInt(d.teamSize,10)||0));
    const dots=Array.from({length:n},()=>'<span class="rep"></span>').join('');
    return `<div class="head"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${(n||d.teamSize)?`<div class="teamviz"><div class="mgr">${esc(ini)}</div><div class="conn"></div><div class="reports">${dots}</div><div class="lbl">Leads a team of ${esc(d.teamSize||'—')}</div></div>`:''}
      ${(d.yearsLeading||d.budget||d.retention)?`<div class="stats"><div class="stat"><div class="n">${esc(d.yearsLeading||'—')}</div><div class="l">Leading</div></div><div class="stat"><div class="n">${esc(d.budget||'—')}</div><div class="l">Scope</div></div><div class="stat"><div class="n">${esc(d.retention||'—')}</div><div class="l">Retention</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.kpis||[]).length?`<div class="pv-sec"><h2>Key Wins</h2>${d.kpis.map(x=>`<div class="item"><div class="rowsplit"><span class="role2">${esc(x.name)}</span><span class="yr">${esc(x.meta)}</span></div></div>`).join('')}</div>`:''}
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
        </div>
        <div>
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
          ${(d.edu||[]).length?`<div class="pv-sec"><h2>Education</h2>${REG(d.edu)}</div>`:''}
        </div>
      </div>
    </div>`;}
},

flightattendant:{label:'Flight Attendant',emoji:'✈️',blurb:'A boarding pass — certs, languages, fleet & routes.',
  swatch:'linear-gradient(135deg,#15315e,#2f9fd6)',fieldHint:['Certifications','Languages','Fleet'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Pass details',fields:[{k:'base',l:'Home base (airport)',t:'text'},{k:'years',l:'Flying since',t:'text'},{k:'status',l:'Status / role',t:'text'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Languages',fields:[{k:'languages',l:'Languages (comma-separated)',t:'tags'}]},
    {title:'Fleet',fields:[{k:'aircraft',l:'Aircraft (comma-separated)',t:'tags'}]},
    {title:'Routes',fields:[{k:'routes',l:'Routes (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Airline',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Camille Laurent',role:'Flight Attendant · Lead / Purser',org:'Delta Air Lines',location:'Atlanta, GA',email:'camille.laurent@email.com',phone:'(404) 555-0163',
    about:'Ten years in the aisle — calm in an emergency, warm at the cart, and fluent in three languages. Lead/purser on domestic and international long-haul.',
    base:'ATL',years:'2014',status:'Lead / Purser',
    certs:[{name:'FAA Cert. of Demonstrated Proficiency',meta:'current',date:'2014'},{name:'CPR / AED / First Aid',meta:'recurrent',date:'2024'},{name:'Water Survival / Ditching',meta:'recurrent',date:'2024'},{name:'Self-Defense (CCSP)',meta:'TSA',date:'2016'}],
    languages:['English','French','Spanish'],
    aircraft:['Boeing 737','Airbus A320','Boeing 757/767','Embraer 175'],
    routes:['Domestic','International','Long-haul','Red-eye'],
    exp:[{role:'Lead Flight Attendant (Purser)',yr:'2018 – Present',org:'Delta Air Lines',desc:'Lead cabin crew on international long-haul; mentor new hires.'},{role:'Flight Attendant',yr:'2014 – 2018',org:'SkyWest Airlines',desc:''}]},
  render(d){return `<div class="bp"><div class="bp-main"><div class="bp-top">✈ Boarding Pass</div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
      <div class="bp-stub"><div class="bp-k">Base</div><div class="bp-v">${esc(d.base||'—')}</div><div class="bp-k">Flying since</div><div class="bp-v">${esc(d.years||'—')}</div><div class="barcode"></div></div></div>
    <div class="px">
      ${(d.base||d.years||d.status)?`<div class="vitals"><div class="vit"><div class="n">${esc(d.years||'—')}</div><div class="l">Flying since</div></div><div class="vit"><div class="n">${esc(d.base||'—')}</div><div class="l">Base</div></div><div class="vit"><div class="n">${esc(d.status||'—')}</div><div class="l">Role</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
        </div>
        <div>
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
          ${tagArr(d.languages).length?`<div class="pv-sec"><h2>Languages</h2><div class="tags">${chips(d.languages)}</div></div>`:''}
          ${tagArr(d.aircraft).length?`<div class="pv-sec"><h2>Fleet</h2><div class="tags">${chips(d.aircraft)}</div></div>`:''}
          ${tagArr(d.routes).length?`<div class="pv-sec"><h2>Routes</h2><div class="tags">${chips(d.routes)}</div></div>`:''}
        </div>
      </div>
    </div>`;}
},

tattoo:{label:'Tattoo Artist',emoji:'🖋',blurb:'A flash sheet — styles, portfolio, booking & shops.',
  swatch:'linear-gradient(135deg,#c41e3a,#141414)',fieldHint:['Styles','Flash sheet','Booking'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Styles',fields:[{k:'styles',l:'Styles (comma-separated)',t:'tags'}]},
    {title:'Flash Sheet',rep:'flash',addLabel:'Add a piece',item:[{k:'img',l:'Design image',t:'img',full:1},{k:'name',l:'Design / piece',t:'text'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add a shop',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Shop',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Booking',fields:[{k:'cta',l:'Booking line',t:'text'}]},
  ],
  sample:{name:'Inez Vega',role:'Tattoo Artist · 9 Years',org:'Ink & Iron',location:'Brooklyn, NY',email:'inez@inkandiron.com',phone:'(718) 555-0148',
    about:'Bold lines, clean healing, and a calm chair. Custom blackwork and neo-traditional — I draw with you, not just on you.',
    styles:['Blackwork','Neo-traditional','Fine line','Illustrative','Cover-ups'],
    flash:[{name:'Serpent & Rose'},{name:'Moth'},{name:'Dagger'},{name:'Wildflowers'},{name:'Koi'},{name:'Crescent'}],
    certs:[{name:'Bloodborne Pathogens',meta:'OSHA',date:'2024'},{name:'NY Tattoo License',meta:'#TAT-4471',date:'2016'},{name:'First Aid / CPR',meta:'current',date:'2023'}],
    exp:[{role:'Resident Artist',yr:'2018 – Present',org:'Ink & Iron',desc:'Custom work by appointment; mentor an apprentice.'},{role:'Artist',yr:'2015 – 2018',org:'Black Anchor Tattoo',desc:''}],
    cta:'Books open monthly — DM for custom work.'},
  render(d){return `<div class="head"><div class="em"><svg viewBox="0 0 24 24"><path d="M12 2l2.4 6.9H21l-5.3 4 2 6.9L12 16l-5.7 3.8 2-6.9L3 8.9h6.6z"/></svg></div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${(d.flash||[]).length?`<div class="pv-sec"><h2>Flash Sheet</h2><div class="sheet">${d.flash.map((x,i)=>`<div class="fl ${x.img?'has-img':''}">${x.img?`<img src="${x.img}" alt="">`:''}<span class="no">${String(i+1).padStart(2,'0')}</span>${x.img?(x.name?`<div class="cap-ov">${esc(x.name)}</div>`:''):esc(x.name)}</div>`).join('')}</div></div>`:''}
      <div class="cols">
        <div>${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}</div>
        <div>
          ${tagArr(d.styles).length?`<div class="pv-sec"><h2>Styles</h2><div class="tags">${chips(d.styles)}</div></div>`:''}
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
        </div>
      </div>
      ${d.cta?`<div class="cta">${esc(d.cta)}<small>${esc(d.email||d.phone||'')}</small></div>`:''}
    </div>`;}
},

butcher:{label:'Butcher',emoji:'🔪',blurb:'A cut chart — primals, specialties & shops.',
  swatch:'linear-gradient(135deg,#b3322c,#e0b98a)',fieldHint:['Cuts','Specialties','Certs'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'stamp',l:'Stamp text (e.g. Prime · Est. 2009)',t:'text'}]},
    {title:'Primal Cuts',fields:[{k:'cuts',l:'Cuts you break down (comma-separated)',t:'tags'}]},
    {title:'Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add a shop',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Shop / market',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Sal Conti',role:'Master Butcher · 20 Years',org:'Conti & Sons Meats',location:'Chicago, IL',email:'sal@contimeats.com',phone:'(312) 555-0133',
    about:'Whole-animal butchery the old way — break it down, use all of it, and teach you how to cook it. Dry-aging program and house sausage.',
    stamp:'Prime · Est. 2004',
    cuts:['Chuck','Rib','Loin','Round','Brisket','Short plate','Shank'],specialties:['Whole-animal','Dry-aging','House sausage','Charcuterie','Custom cuts'],
    certs:[{name:'HACCP Food Safety',meta:'certified',date:'2019'},{name:'ServSafe Manager',meta:'current',date:'2022'}],
    exp:[{role:'Head Butcher / Owner',yr:'2010 – Present',org:'Conti & Sons Meats',desc:'Run the counter, the cooler, and the dry-age room.'},{role:'Butcher',yr:'2004 – 2010',org:'Gepperth\'s Market',desc:''}]},
  render(d){return `<div class="head"><div class="stamp">${esc(d.stamp||'USDA')}</div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${tagArr(d.cuts).length?`<div class="pv-sec"><h2>Cuts I Break Down</h2><div class="tags">${chips(d.cuts)}</div></div>`:''}
      ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
      <div class="cols">
        <div>${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}</div>
        <div>${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}</div>
      </div>
    </div>`;}
},

optometrist:{label:'Optometrist',emoji:'👓',blurb:'An eye chart — license, services & certs.',
  swatch:'linear-gradient(135deg,#2b7a78,#7fc7c4)',fieldHint:['License','Services','Certs'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'lic',l:'License (e.g. OD License #...)',t:'text'}]},
    {title:'Snapshot',fields:[{k:'years',l:'Years',t:'text'},{k:'setting',l:'Setting',t:'text'},{k:'schedule',l:'Schedule',t:'text'}]},
    {title:'Services',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Practice',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Dr. Grace Lim, OD',role:'Optometrist',org:'Clearview Eye Care',location:'Seattle, WA',email:'grace.lim@email.com',phone:'(206) 555-0162',
    about:'Comprehensive eye care with a gentle chair-side manner. Strong on dry-eye, pediatric exams, and getting contact-lens fits exactly right.',
    lic:'WA OD License #OD-5521',years:'11 yrs',setting:'Private practice',schedule:'4 days/wk',
    services:[{n:'Comprehensive Exams',d:'Adults & pediatric'},{n:'Contact Lens Fitting',d:'Specialty & standard'},{n:'Dry-Eye Therapy',d:'Diagnosis & treatment'},{n:'Glasses Rx',d:'Full optical'}],
    certs:[{name:'Doctor of Optometry (OD)',meta:'WA',date:'2013'},{name:'Glaucoma Certified',meta:'TPA',date:'2014'},{name:'CPR / First Aid',meta:'current',date:'2023'}],
    exp:[{role:'Optometrist',yr:'2016 – Present',org:'Clearview Eye Care',desc:'See 20+ patients/day; lead the dry-eye clinic.'},{role:'Associate OD',yr:'2013 – 2016',org:'Pacific Vision',desc:''}]},
  render(d){return `<div class="head"><div class="eye"><svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg></div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.lic?`<div class="lic">${esc(d.lic)}</div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      <div class="snellen"><div class="l1">E</div><div class="l2">F&nbsp;P</div><div class="l3">T&nbsp;O&nbsp;Z</div><div class="l4">L&nbsp;P&nbsp;E&nbsp;D&nbsp;&nbsp;&nbsp;P&nbsp;E&nbsp;C&nbsp;F&nbsp;D</div></div>
      ${(d.years||d.setting||d.schedule)?`<div class="vitals"><div class="vit"><div class="n">${esc(d.years||'—')}</div><div class="l">Experience</div></div><div class="vit"><div class="n">${esc(d.setting||'—')}</div><div class="l">Setting</div></div><div class="vit"><div class="n">${esc(d.schedule||'—')}</div><div class="l">Schedule</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
        </div>
        <div>${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}</div>
      </div>
    </div>`;}
},

librarian:{label:'Librarian',emoji:'📚',blurb:'A catalog card — specialties, systems & experience.',
  swatch:'linear-gradient(135deg,#7c3a3a,#cbbf9b)',fieldHint:['Specialties','Systems','Education'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'dewey',l:'Call number / focus (e.g. 020 · MLIS)',t:'text'}]},
    {title:'Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'Systems',fields:[{k:'systems',l:'Library systems (comma-separated)',t:'tags'}]},
    {title:'Certifications & Education',rep:'certs',addLabel:'Add a credential',item:[{k:'name',l:'Degree / credential',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Year',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Library',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Eleanor Pruitt, MLIS',role:'Reference Librarian',org:'Riverside Public Library',location:'Madison, WI',email:'e.pruitt@email.com',phone:'(608) 555-0177',
    about:'Twelve years connecting people with the right book, database, or quiet corner. Reference, cataloging, and a beloved children\'s story hour.',
    dewey:'020 · MLIS',
    specialties:['Reference','Cataloging','Children\'s programs','Archives','Information literacy'],systems:['Koha','Alma','OCLC WorldCat','LibGuides'],
    certs:[{name:'M.L.I.S. — UW–Madison',meta:'ALA-accredited',date:'2012'},{name:'B.A. English',meta:'',date:'2009'}],
    exp:[{role:'Reference Librarian',yr:'2015 – Present',org:'Riverside Public Library',desc:'Run reference desk, instruction, and the children\'s program.'},{role:'Cataloging Librarian',yr:'2012 – 2015',org:'County Library System',desc:''}]},
  render(d){return `<div class="head"><div class="dewey">${esc(d.dewey||'')}</div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Education</h2>${REG(d.certs)}</div>`:''}
        </div>
        <div>
          ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
          ${tagArr(d.systems).length?`<div class="pv-sec"><h2>Systems</h2><div class="tags">${chips(d.systems)}</div></div>`:''}
          <div class="duedate"><div class="t">Date Due</div><div class="stamps"><span>OCT 14</span><span>NOV 02</span><span>DEC 19</span><span>JAN 07</span></div></div>
        </div>
      </div>
    </div>`;}
},

mailcarrier:{label:'Mail Carrier',emoji:'📮',blurb:'A stamp & postmark — route, skills & certs.',
  swatch:'linear-gradient(135deg,#1a3c8a,#c8202e)',fieldHint:['Route','Skills','Certs'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Snapshot',fields:[{k:'years',l:'Years',t:'text'},{k:'route',l:'Route type',t:'text'},{k:'record',l:'Record (e.g. 0 missed)',t:'text'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Employer',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Wanda Diaz',role:'Mail Carrier · USPS',org:'United States Postal Service',location:'Tampa, FL',email:'wanda.diaz@email.com',phone:'(813) 555-0151',
    about:'Rain or shine, the mail gets there. Fourteen years on city routes — fast, accurate, and the neighbors know me by name.',
    years:'14 yrs',route:'City walking route',record:'0 missed days',
    skills:['Route memorization','Safe driving','Package logistics','Customer service','Scanner / DCD'],
    certs:[{name:'Commercial Driver Safety',meta:'USPS',date:'2011'},{name:'Hazmat Handling',meta:'certified',date:'2015'},{name:'Defensive Driving',meta:'current',date:'2023'}],
    exp:[{role:'City Carrier',yr:'2013 – Present',org:'USPS — Tampa',desc:'Run a 600-stop city route; train new carriers.'},{role:'Mail Handler',yr:'2010 – 2013',org:'USPS — Processing',desc:''}]},
  render(d){const ini=(d.name||'?').split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
    return `<div class="head"><div class="stamp">${esc(ini)}</div><div class="pmk">${esc((d.location||'').split(',')[0]||'USA')} ✦ EST</div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${(d.years||d.route||d.record)?`<div class="vitals"><div class="vit"><div class="n">${esc(d.years||'—')}</div><div class="l">Experience</div></div><div class="vit"><div class="n">${esc(d.route||'—')}</div><div class="l">Route</div></div><div class="vit"><div class="n">${esc(d.record||'—')}</div><div class="l">Record</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      <div class="cols">
        <div>${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}</div>
        <div>
          ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
        </div>
      </div>
    </div>`;}
},

baker:{label:'Baker / Pastry Chef',emoji:'🥐',blurb:'A recipe card — signature bakes, skills & shops.',
  swatch:'linear-gradient(135deg,#c96b8a,#ecd1da)',fieldHint:['Signature bakes','Specialties','Certs'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'Signature Bakes',rep:'bakes',addLabel:'Add a bake',item:[{k:'name',l:'Bake',t:'text',full:1},{k:'desc',l:'Notes',t:'text',full:1}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Year',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Bakery',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Noah Bergström',role:'Pastry Chef & Baker',org:'Hearth & Crumb',location:'Minneapolis, MN',email:'noah@hearthandcrumb.com',phone:'(612) 555-0139',
    about:'Up at 3am, hands in dough by 4. Naturally-leavened breads and laminated pastry made the slow way, with local grain.',
    specialties:['Sourdough','Viennoiserie','Cakes','Laminated pastry','Gluten-free'],
    bakes:[{name:'Country Sourdough',desc:'48-hr ferment, heritage wheat'},{name:'Brown-Butter Croissant',desc:'three-day lamination'},{name:'Cardamom Bun',desc:'a Scandinavian staple'}],
    certs:[{name:'A.O.S. Baking & Pastry — CIA',meta:'',date:'2014'},{name:'ServSafe Manager',meta:'current',date:'2022'}],
    exp:[{role:'Head Baker / Owner',yr:'2019 – Present',org:'Hearth & Crumb',desc:'Run the bread & pastry program for a 200-loaf morning.'},{role:'Pastry Cook',yr:'2014 – 2019',org:'Spoon and Stable',desc:''}]},
  render(d){return `<div class="head"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${(d.bakes||[]).length?`<div class="pv-sec"><h2>Signature Bakes</h2>${d.bakes.map(x=>`<div class="dish"><div class="n">${esc(x.name)}</div>${x.desc?`<div class="d">${esc(x.desc)}</div>`:''}</div>`).join('')}</div>`:''}
      <div class="cols">
        <div>${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}</div>
        <div>
          ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Training</h2>${REG(d.certs)}</div>`:''}
        </div>
      </div>
    </div>`;}
},

gamedev:{label:'Game Developer',emoji:'🎮',blurb:'A pixel HUD — stack, shipped titles & achievements.',
  swatch:'linear-gradient(135deg,#6c4cff,#0d0f1a)',fieldHint:['Stack','Titles','Achievements'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Stack',fields:[{k:'stack',l:'Engines & languages (comma-separated)',t:'tags'}]},
    {title:'Shipped Titles',rep:'titles',addLabel:'Add a title',item:[{k:'name',l:'Game title',t:'text'},{k:'meta',l:'Platform / role',t:'text'},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Achievements',rep:'achievements',addLabel:'Add an achievement',item:[{k:'name',l:'Achievement',t:'text'},{k:'meta',l:'Detail',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'org',l:'Studio',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Riley Sato',role:'Gameplay Engineer',org:'',location:'Remote · Seattle, WA',email:'riley@rileysato.dev',phone:'',
    about:'I make things feel good to control. Eight years shipping gameplay systems — combat, physics, and the little juice that sells a hit.',
    stack:['Unity','Unreal','C#','C++','Godot','HLSL'],
    titles:[{name:'Hollow Tide',meta:'PC/Console · Lead Gameplay',desc:'Built the combat & traversal systems.'},{name:'Pixel Pioneers',meta:'Mobile · Engineer',desc:'2M+ downloads.'}],
    achievements:[{name:'Shipped 4 titles',meta:'2016–2024'},{name:'GDC speaker',meta:'2022'},{name:'Game jam winner ×3',meta:''}],
    exp:[{role:'Senior Gameplay Engineer',yr:'2020 – Present',org:'Driftwood Games',desc:'Own the player controller and combat feel.'},{role:'Game Programmer',yr:'2016 – 2020',org:'Pocket Forge',desc:''}]},
  render(d){return `<div class="head"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join('  ·  ')}</div>
    <div class="xp"><div class="bar"><i></i></div><div class="l"><span>LVL ${esc((d.role||'').slice(0,0))||''}PRO</span><span>XP 78%</span></div></div></div>
    <div class="px">
      ${d.about?`<div class="comment" style="color:#9aa0c8;font-size:13.5px;margin:14px 0">// ${esc(d.about)}</div>`:''}
      ${tagArr(d.stack).length?`<div class="pv-sec"><h2>stack</h2><div class="tags">${chips(d.stack)}</div></div>`:''}
      ${(d.titles||[]).length?`<div class="pv-sec"><h2>shipped titles</h2>${d.titles.map(x=>`<div class="repo"><div class="n">${esc(x.name)}</div><div class="m">${esc(x.meta)}</div>${x.desc?`<div class="d">${esc(x.desc)}</div>`:''}</div>`).join('')}</div>`:''}
      ${(d.achievements||[]).length?`<div class="pv-sec"><h2>achievements unlocked</h2>${d.achievements.map(x=>`<div class="ach"><span class="ic">★</span><span><span class="n">${esc(x.name)}</span> <span class="m">${esc(x.meta)}</span></span></div>`).join('')}</div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
    </div>`;}
},

atc:{label:'Air Traffic Controller',emoji:'🛫',blurb:'A radar scope — ratings, certs & facilities.',
  swatch:'linear-gradient(135deg,#1f9d55,#0a1410)',fieldHint:['Ratings','Certifications','Skills'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'lic',l:'Certification (e.g. FAA CTO #...)',t:'text'},{k:'facility',l:'Facility / type',t:'text'}]},
    {title:'Ratings',fields:[{k:'ratings',l:'Ratings (comma-separated)',t:'tags'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Issued (year)',t:'text'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Facility',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Daniel Okoro',role:'Air Traffic Controller · 12 Years',org:'FAA — ATL TRACON',location:'Atlanta, GA',email:'daniel.okoro@email.com',phone:'(404) 555-0188',
    about:'Cool under load — I keep airplanes apart and on time at one of the busiest facilities in the world. Calm voice, fast brain, zero ego.',
    lic:'FAA CTO · CPC',facility:'TRACON / Approach',
    ratings:['Tower','Approach (TRACON)','Ground','Clearance delivery'],
    certs:[{name:'FAA Certified Professional Controller',meta:'CPC',date:'2013'},{name:'Class 2 Medical',meta:'current',date:'2024'},{name:'CTI Graduate',meta:'',date:'2011'}],
    skills:['Radar separation','Sequencing','Conflict resolution','Phraseology','Crisis management'],
    exp:[{role:'Certified Professional Controller',yr:'2016 – Present',org:'ATL TRACON',desc:'Work approach/departure for a top-5 traffic facility.'},{role:'Controller',yr:'2013 – 2016',org:'Regional Tower',desc:''}]},
  render(d){return `<div class="head"><svg class="radar" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#0a1f14" stroke="#1f9d55" stroke-width="1.5"/><circle cx="50" cy="50" r="30" fill="none" stroke="#1f6d3c" stroke-width="1"/><circle cx="50" cy="50" r="16" fill="none" stroke="#1f6d3c" stroke-width="1"/><line x1="50" y1="6" x2="50" y2="94" stroke="#1f6d3c" stroke-width="1"/><line x1="6" y1="50" x2="94" y2="50" stroke="#1f6d3c" stroke-width="1"/><path d="M50 50 L50 8 A42 42 0 0 1 86 64 Z" fill="#39ff14" opacity="0.18"/><circle cx="66" cy="38" r="2.5" fill="#5fe39a"/><circle cx="40" cy="62" r="2.5" fill="#5fe39a"/></svg>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.lic?`<div class="lic">${esc(d.lic)}${d.facility?' · '+esc(d.facility):''}</div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px"><div class="cols">
      <div>
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      </div>
      <div>
        ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
        ${tagArr(d.ratings).length?`<div class="pv-sec"><h2>Ratings</h2><div class="tags">${chips(d.ratings)}</div></div>`:''}
        ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
      </div>
    </div></div>`;}
},

florist:{label:'Florist',emoji:'💐',blurb:'A bouquet card — services, occasions & arrangements.',
  swatch:'linear-gradient(135deg,#a85676,#e6cdd5)',fieldHint:['Services','Occasions','Booking'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Services',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'Occasions',fields:[{k:'occasions',l:'Occasions (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Shop / studio',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Booking',fields:[{k:'cta',l:'Booking line',t:'text'}]},
  ],
  sample:{name:'Camille Rose',role:'Florist & Floral Designer',org:'Wildstem Studio',location:'Charleston, SC',email:'hello@wildstem.com',phone:'(843) 555-0124',
    about:'Garden-style arrangements with a wild, just-picked feel. Locally grown stems, seasonal palettes, and weddings that look effortless.',
    services:[{n:'Weddings & Events',d:'Full floral design'},{n:'Daily Arrangements',d:'Shop & delivery'},{n:'Subscriptions',d:'Weekly / monthly'},{n:'Workshops',d:'Hands-on classes'}],
    specialties:['Garden style','Bridal','Sympathy','Seasonal / local','Installations'],
    occasions:['Weddings','Funerals','Birthdays','Corporate','Holidays'],
    exp:[{role:'Owner / Lead Designer',yr:'2017 – Present',org:'Wildstem Studio',desc:'Design 40+ weddings a year plus a daily shop.'},{role:'Floral Designer',yr:'2013 – 2017',org:'Petal & Vine',desc:''}],
    cta:'Now booking 2026 weddings — let\'s talk flowers.'},
  render(d){return `<div class="head"><div class="bq"><svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="3"/><path d="M12 9v9M9 12s-3-1-3-4M15 12s3-1 3-4M8 20h8"/></svg></div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
      <div class="cols">
        <div>${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}</div>
        <div>
          ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
          ${tagArr(d.occasions).length?`<div class="pv-sec"><h2>Occasions</h2><div class="tags">${chips(d.occasions)}</div></div>`:''}
        </div>
      </div>
      ${d.cta?`<div class="cta">${esc(d.cta)}<small>${esc(d.email||d.phone||'')}</small></div>`:''}
    </div>`;}
},

brewer:{label:'Brewer / Winemaker',emoji:'🍺',blurb:'A tap list — styles, signature brews & certs.',
  swatch:'linear-gradient(135deg,#b5651d,#e2a35a)',fieldHint:['Styles','Tap list','Certs'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Styles',fields:[{k:'styles',l:'Styles (comma-separated)',t:'tags'}]},
    {title:'Tap List',rep:'taplist',addLabel:'Add a brew',item:[{k:'name',l:'Brew',t:'text'},{k:'meta',l:'ABV / detail',t:'text'},{k:'desc',l:'Notes',t:'text',full:1}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Year',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Brewery / winery',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Hank Mueller',role:'Head Brewer · 10 Years',org:'Cedar & Hop',location:'Asheville, NC',email:'hank@cedarandhop.com',phone:'(828) 555-0163',
    about:'Recipe to glass — I build balanced beers with a West-Coast backbone and a few barrel-aged experiments nobody asked for but everybody loves.',
    styles:['IPA','Stout','Lager','Sour','Barrel-aged'],
    taplist:[{name:'Ridgeline IPA',meta:'6.8% ABV',desc:'citrus-forward, dry finish'},{name:'Midnight Oats',meta:'5.4% ABV',desc:'oatmeal stout, cocoa'},{name:'Foeder Funk',meta:'5.0% ABV',desc:'mixed-ferment sour'}],
    certs:[{name:'Certified Cicerone',meta:'',date:'2018'},{name:'Food Safety Manager',meta:'current',date:'2021'}],
    exp:[{role:'Head Brewer',yr:'2018 – Present',org:'Cedar & Hop',desc:'Own the 15-bbl brewhouse and the recipe book.'},{role:'Brewer',yr:'2014 – 2018',org:'Highland Brewing',desc:''}]},
  render(d){return `<div class="head"><div class="can">CRAFT<br>BREW</div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${(d.taplist||[]).length?`<div class="pv-sec"><h2>Tap List</h2>${d.taplist.map(x=>`<div class="tap"><div><div class="n">${esc(x.name)}</div>${x.desc?`<div class="d">${esc(x.desc)}</div>`:''}</div><div class="abv">${esc(x.meta)}</div></div>`).join('')}</div>`:''}
      <div class="cols">
        <div>${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}</div>
        <div>
          ${tagArr(d.styles).length?`<div class="pv-sec"><h2>Styles</h2><div class="tags">${chips(d.styles)}</div></div>`:''}
          ${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}
        </div>
      </div>
    </div>`;}
},

vet:{label:'Veterinarian',emoji:'🐾',blurb:'A pet chart — species, services & certs.',
  swatch:'linear-gradient(135deg,#2a9d8f,#7fcfc6)',fieldHint:['Species','Services','Certs'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'lic',l:'License (e.g. DVM License #...)',t:'text'}]},
    {title:'Snapshot',fields:[{k:'years',l:'Years',t:'text'},{k:'setting',l:'Setting',t:'text'},{k:'focus',l:'Focus',t:'text'}]},
    {title:'Species Treated',fields:[{k:'species',l:'Species (comma-separated)',t:'tags'}]},
    {title:'Services',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Certifications',rep:'certs',addLabel:'Add a certification',item:[{k:'name',l:'Certification',t:'text',full:1},{k:'meta',l:'Detail',t:'text'},{k:'date',l:'Year',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Clinic / hospital',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Dr. Olivia Park, DVM',role:'Veterinarian',org:'Riverbend Animal Hospital',location:'Portland, OR',email:'olivia.park@email.com',phone:'(503) 555-0145',
    about:'Gentle hands and straight talk for worried pet parents. Small-animal medicine and surgery, with a soft spot for senior dogs and grumpy cats.',
    lic:'OR DVM License #VET-3382',years:'12 yrs',setting:'Small-animal hospital',focus:'Surgery & wellness',
    species:['Dogs','Cats','Rabbits','Pocket pets','Exotics'],
    services:[{n:'Wellness & Vaccines',d:'Preventive care'},{n:'Soft-Tissue Surgery',d:'Spay/neuter & more'},{n:'Dentistry',d:'Cleanings & extractions'},{n:'Urgent Care',d:'Sick visits'}],
    certs:[{name:'Doctor of Veterinary Medicine',meta:'OSU',date:'2012'},{name:'Fear Free Certified',meta:'',date:'2020'},{name:'DEA Registration',meta:'current',date:'2023'}],
    exp:[{role:'Associate Veterinarian',yr:'2015 – Present',org:'Riverbend Animal Hospital',desc:'Full medicine & surgery caseload; mentor new grads.'},{role:'Veterinarian',yr:'2012 – 2015',org:'Cascade Vet Clinic',desc:''}]},
  render(d){return `<div class="head"><div class="paw"><svg viewBox="0 0 24 24"><circle cx="6" cy="10" r="2"/><circle cx="10.5" cy="6.5" r="2"/><circle cx="15" cy="6.5" r="2"/><circle cx="18.5" cy="10" r="2"/><path d="M12 12c-3 0-5 2.2-5 4.6 0 1.7 1.4 2.4 3 2.4 1 0 1.4-.4 2-.4s1 .4 2 .4c1.6 0 3-.7 3-2.4 0-2.4-2-4.6-5-4.6Z"/></svg></div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.lic?`<div class="lic">${esc(d.lic)}</div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px">
      ${(d.years||d.setting||d.focus)?`<div class="vitals"><div class="vit"><div class="n">${esc(d.years||'—')}</div><div class="l">Experience</div></div><div class="vit"><div class="n">${esc(d.setting||'—')}</div><div class="l">Setting</div></div><div class="vit"><div class="n">${esc(d.focus||'—')}</div><div class="l">Focus</div></div></div>`:''}
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
      ${tagArr(d.species).length?`<div class="pv-sec"><h2>Species Treated</h2><div class="tags">${chips(d.species)}</div></div>`:''}
      <div class="cols">
        <div>
          ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
          ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
        </div>
        <div>${(d.certs||[]).length?`<div class="pv-sec"><h2>Certifications</h2>${REG(d.certs)}</div>`:''}</div>
      </div>
    </div>`;}
},

tailor:{label:'Tailor / Seamstress',emoji:'🧵',blurb:'A measurement card — services, specialties & skills.',
  swatch:'linear-gradient(135deg,#b08d57,#2b2b2b)',fieldHint:['Services','Specialties','Booking'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Services',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail'}]},
    {title:'Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'Skills',fields:[{k:'skills',l:'Skills (comma-separated)',t:'tags'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Shop / atelier',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Booking',fields:[{k:'cta',l:'Booking line',t:'text'}]},
  ],
  sample:{name:'Mara Ortega',role:'Master Tailor · 18 Years',org:'Ortega Bespoke',location:'New York, NY',email:'mara@ortegabespoke.com',phone:'(212) 555-0190',
    about:'A quarter-inch matters. Bespoke suiting and expert alterations with hand-finished details — I make clothes fit like they were grown on you.',
    services:[{n:'Bespoke Suits',d:'Made to measure'},{n:'Alterations',d:'Hems, taper, take-in'},{n:'Bridal',d:'Gown fitting & repair'},{n:'Reweaving & Repair',d:'Invisible mending'}],
    specialties:['Suiting','Bridal','Leather','Hand-finishing','Pattern drafting'],
    skills:['Hand-stitching','Pattern drafting','Fitting','Pressing & shaping'],
    exp:[{role:'Owner / Master Tailor',yr:'2012 – Present',org:'Ortega Bespoke',desc:'Bespoke commissions and high-end alterations.'},{role:'Tailor',yr:'2006 – 2012',org:'Martin Greenfield Clothiers',desc:''}],
    cta:'By appointment — book a fitting.'},
  render(d){return `<div class="head"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div><div class="tape"></div>
    <div class="px"><div class="cols">
      <div>
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
        ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      </div>
      <div>
        ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
        ${tagArr(d.skills).length?`<div class="pv-sec"><h2>Skills</h2><div class="tags">${chips(d.skills)}</div></div>`:''}
        ${d.cta?`<div class="cta">${esc(d.cta)}<small>${esc(d.email||d.phone||'')}</small></div>`:''}
      </div>
    </div></div>`;}
},

weddingplanner:{label:'Wedding / Event Planner',emoji:'💍',blurb:'An invitation — services, celebrations & booking.',
  swatch:'linear-gradient(135deg,#c9a24a,#e6d3a0)',fieldHint:['Services','Celebrations','Booking'],
  schema:[
    {title:'Header',fields:[{k:'eyebrow',l:'Eyebrow (e.g. Weddings & Events)',t:'text'}]},
    {title:'About',fields:[{k:'about',l:'About you',t:'area'}]},
    {title:'Services',rep:'services',addLabel:'Add a service',item:[{k:'n',l:'Service',t:'text'},{k:'d',l:'Detail',t:'text'}]},
    {title:'Specialties',fields:[{k:'specialties',l:'Specialties (comma-separated)',t:'tags'}]},
    {title:'Celebrations',rep:'celebrations',addLabel:'Add a celebration',item:[{k:'img',l:'Photo',t:'img',full:1},{k:'name',l:'Event',t:'text',full:1},{k:'meta',l:'Detail',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Company',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Booking',fields:[{k:'cta',l:'Booking line',t:'text'}]},
  ],
  sample:{name:'Isabelle Fontaine',role:'Wedding & Event Planner',org:'Fontaine Events',location:'Napa, CA',email:'hello@fontaineevents.com',phone:'(707) 555-0117',
    eyebrow:'Weddings · Celebrations · Events',
    about:'Calm in the beautiful chaos. I design and run weddings down to the minute so you can actually enjoy your own day.',
    services:[{n:'Full Planning',d:'Concept to send-off'},{n:'Partial Planning',d:'Join mid-way'},{n:'Day-Of Coordination',d:'Run the day'},{n:'Design & Styling',d:'Look & feel'}],
    specialties:['Luxury weddings','Vineyard / outdoor','Multicultural','Destination','Intimate'],
    celebrations:[{name:'120-guest vineyard wedding',meta:'2024'},{name:'Three-day destination celebration',meta:'2023'}],
    exp:[{role:'Owner / Lead Planner',yr:'2016 – Present',org:'Fontaine Events',desc:'Plan 25+ weddings a year across wine country.'},{role:'Coordinator',yr:'2012 – 2016',org:'Grand Estate Events',desc:''}],
    cta:'Now booking 2026 — let\'s plan something beautiful.'},
  render(d){return `<div class="head">${d.eyebrow?`<div class="eyebrow">${esc(d.eyebrow)}</div>`:''}<div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div>
    <div class="px">
      ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">"${esc(d.about)}"</div></div>`:''}
      ${(d.services||[]).length?`<div class="pv-sec"><h2>Services</h2><div class="grid">${SVC(d.services)}</div></div>`:''}
      ${tagArr(d.specialties).length?`<div class="pv-sec"><h2>Specialties</h2><div class="tags">${chips(d.specialties)}</div></div>`:''}
      ${(d.celebrations||[]).length?`<div class="pv-sec"><h2>Celebrations</h2>${d.celebrations.some(x=>x.img)?`<div class="gal">${d.celebrations.map(x=>`<div class="celtile ${x.img?'has-img':''}">${x.img?`<img src="${x.img}" alt="">`:''}${x.img?`<div class="cap-ov"><div class="cnm">${esc(x.name)}</div>${x.meta?`<div class="cmeta">${esc(x.meta)}</div>`:''}</div>`:`<div><div class="cnm">${esc(x.name)}</div>${x.meta?`<div class="cmeta">${esc(x.meta)}</div>`:''}</div>`}</div>`).join('')}</div>`:d.celebrations.map(x=>`<div class="item"><div class="role2">${esc(x.name)}</div><div class="yr">${esc(x.meta)}</div></div>`).join('')}</div>`:''}
      ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${d.exp.map(x=>`<div class="item"><div class="role2">${esc(x.role)} — ${esc(x.org)}</div><div class="yr">${esc(x.yr)}</div></div>`).join('')}</div>`:''}
      ${d.cta?`<div class="cta">${esc(d.cta)}<small>${esc(d.email||d.phone||'')}</small></div>`:''}
    </div>`;}
},

scientist:{label:'Scientist / Researcher',emoji:'🔬',blurb:'A lab card — field, techniques & publications.',
  swatch:'linear-gradient(135deg,#2f6fb0,#9ec7e6)',fieldHint:['Field','Techniques','Publications'],
  schema:[
    {title:'About',fields:[{k:'about',l:'About you',t:'area'},{k:'sym',l:'Element symbol (1-2 letters, e.g. Sc)',t:'text'},{k:'no',l:'Element number (optional)',t:'text'}]},
    {title:'Field',fields:[{k:'field',l:'Fields (comma-separated)',t:'tags'}]},
    {title:'Techniques',fields:[{k:'techniques',l:'Techniques (comma-separated)',t:'tags'}]},
    {title:'Publications',rep:'pubs',addLabel:'Add a publication',item:[{k:'name',l:'Title',t:'text',full:1},{k:'meta',l:'Journal / year',t:'text'}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'Degree / school',t:'text'},{k:'meta',l:'Year',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Lab / institution',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
  ],
  sample:{name:'Dr. Amara Osei, PhD',role:'Molecular Biologist',org:'Banfield Institute',location:'Boston, MA',email:'amara.osei@email.com',phone:'',
    about:'I study how cells repair their DNA — and what goes wrong in cancer. Bench scientist who loves a clean dataset and a hard question.',
    sym:'Ao',no:'31',
    field:['Molecular Biology','Genetics','Oncology','Biochemistry'],
    techniques:['CRISPR','qPCR','Flow cytometry','Confocal imaging','NGS','Western blot'],
    pubs:[{name:'A novel pathway in DNA double-strand repair',meta:'Nature · 2023'},{name:'Single-cell mapping of tumor heterogeneity',meta:'Cell Reports · 2021'}],
    edu:[{name:'Ph.D. Molecular Biology — MIT',meta:'2016'},{name:'B.S. Biochemistry — Howard',meta:'2010'}],
    exp:[{role:'Senior Research Scientist',yr:'2019 – Present',org:'Banfield Institute',desc:'Lead a 4-person lab studying DNA repair.'},{role:'Postdoctoral Fellow',yr:'2016 – 2019',org:'Dana-Farber',desc:''}]},
  render(d){return `<div class="head"><div class="el"><span class="no">${esc(d.no||'')}</span><span class="sym">${esc(d.sym||(d.name||'?').replace(/^(Dr\.?\s*)/i,'').slice(0,2))}</span><span class="nm2">${esc((d.role||'').split(/[ /]/)[0]||'Element')}</span></div>
    <div><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div><div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
    <div class="px"><div class="cols">
      <div>
        ${d.about?`<div class="pv-sec"><h2>About</h2><div class="obj">${esc(d.about)}</div></div>`:''}
        ${(d.pubs||[]).length?`<div class="pv-sec"><h2>Publications</h2>${d.pubs.map(x=>`<div class="item"><div class="role2">${esc(x.name)}</div><div class="org">${esc(x.meta)}</div></div>`).join('')}</div>`:''}
        ${(d.exp||[]).length?`<div class="pv-sec"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
      </div>
      <div>
        ${tagArr(d.field).length?`<div class="pv-sec"><h2>Field</h2><div class="tags">${chips(d.field)}</div></div>`:''}
        ${tagArr(d.techniques).length?`<div class="pv-sec"><h2>Techniques</h2><div class="tags">${chips(d.techniques)}</div></div>`:''}
        ${(d.edu||[]).length?`<div class="pv-sec"><h2>Education</h2>${REG(d.edu)}</div>`:''}
      </div>
    </div></div>`;}
},

valuation:{label:'Valuation / Financial Consultant',emoji:'📊',blurb:'A tear sheet — credentials, engagements & approaches.',
  swatch:'linear-gradient(135deg,#16243d,#0d9488)',fieldHint:['Engagement types','Credentials','Engagements'],
  schema:[
    {title:'Credential badges',fields:[{k:'badges',l:'Header badges (comma-separated, e.g. ABV, CVA)',t:'tags'}]},
    {title:'About',fields:[{k:'about',l:'Positioning line',t:'area'}]},
    {title:'Track Record',fields:[{k:'years',l:'Experience (e.g. 9+ yrs)',t:'text'},{k:'engagements',l:'Engagements (e.g. 300+)',t:'text'},{k:'designations',l:'Designations (e.g. 4)',t:'text'}]},
    {title:'Engagement Types',fields:[{k:'types',l:'Engagement types (comma-separated)',t:'tags'}]},
    {title:'Representative Engagements',rep:'matters',addLabel:'Add an engagement',item:[{k:'name',l:'Engagement',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Expert Witness & Testimony',fields:[{k:'depos',l:'Depositions given (e.g. 40+)',t:'text'},{k:'trials',l:'Trial / hearing testimony (e.g. 12)',t:'text'},{k:'testimony',l:'Venues & matter types (comma-separated)',t:'tags'}]},
    {title:'Credentials',rep:'certs',addLabel:'Add a credential',item:[{k:'name',l:'Credential',t:'text',full:1},{k:'meta',l:'Issuer / acronym',t:'text'},{k:'date',l:'Year',t:'text'}]},
    {title:'Experience',rep:'exp',addLabel:'Add experience',item:[{k:'role',l:'Role',t:'text'},{k:'yr',l:'Years',t:'text'},{k:'org',l:'Firm',t:'text',full:1},{k:'desc',l:'Detail',t:'text',full:1}]},
    {title:'Presentations',rep:'presentations',addLabel:'Add a presentation',item:[{k:'name',l:'Title',t:'text',full:1},{k:'meta',l:'Event / venue',t:'text'},{k:'date',l:'Date',t:'text'}]},
    {title:'Articles',rep:'articles',addLabel:'Add an article',item:[{k:'name',l:'Title',t:'text',full:1},{k:'meta',l:'Publication',t:'text'},{k:'date',l:'Date',t:'text'}]},
    {title:'Education',rep:'edu',addLabel:'Add education',item:[{k:'name',l:'Degree / school',t:'text'},{k:'meta',l:'Year',t:'text'}]},
  ],
  sample:{name:'Josh Bennett',role:'Business Valuation & Financial Advisory',title:'Manager, Valuation Services',org:'HDH Advisors',location:'Atlanta, GA',email:'jbennett@hdhadvisorsllc.com',phone:'',
    badges:['ASA','ABV','CVA'],
    about:'I tell business owners, families, and counsel what a company is actually worth — and why — in conclusions built to hold up under scrutiny.',
    years:'9+ yrs',engagements:'300+',designations:'3',
    types:['ESOP','Gift & Estate','409A','Purchase Price Allocations','Buy-Sell'],
    matters:[{name:'ESOP transaction — $42M manufacturer',desc:'Adequate-consideration opinion for the trustee.'},{name:'Estate & gift — family holding company',desc:'FMV with DLOM/DLOC; sustained on IRS review.'},{name:'Marital dissolution — services firm',desc:'Valuation & expert testimony at trial.'},{name:'409A — venture-backed SaaS',desc:'Common-stock valuation for option pricing.'}],
    depos:'40+',trials:'12',testimony:['Federal & state court','Arbitration','Marital dissolution','Shareholder disputes','Economic damages'],
    certs:[{name:'Accredited Senior Appraiser (ASA)',meta:'ASA',date:'2022'},{name:'Accredited in Business Valuation (ABV)',meta:'AICPA',date:'2020'},{name:'Certified Valuation Analyst (CVA)',meta:'NACVA',date:'2019'}],
    exp:[{role:'Manager',yr:'2021 – Present',org:'HDH Advisors',desc:'Lead valuation, litigation-support & modeling engagements.'},{role:'Senior Associate',yr:'2019 – 2021',org:'HDH Advisors',desc:''},{role:'Investment Banking Analyst',yr:'2016 – 2019',org:'Piedmont M&A Advisors',desc:''}],
    presentations:[{name:'Valuing Closely-Held Businesses for Gift & Estate Tax',meta:'GSCPA Forensic & Valuation Conference',date:'2024'},{name:'Understanding DLOM in the Current Environment',meta:'NACVA Annual Consultants’ Conference',date:'2023'}],
    articles:[{name:'Common Errors in Buy-Sell Agreement Valuations',meta:'Business Valuation Update',date:'2023'},{name:'Reasonable Compensation: A Practical Framework',meta:'QuickRead',date:'2022'}],
    edu:[{name:'B.B.A. Finance — University of Georgia',meta:'2016'}]},
  render(d){return `<div class="head"><div class="nm">${esc(d.name)}</div><div class="role">${esc(d.role)}</div>${d.title?`<div class="jt">${esc(d.title)}</div>`:''}<div class="ct">${[d.org,d.location,d.email,d.phone].filter(Boolean).map(esc).join(' · ')}</div>${tagArr(d.badges).length?`<div class="badges">${chips(d.badges)}</div>`:''}</div>
    ${(d.years||d.engagements||d.designations)?`<div class="stats"><div class="stat"><div class="n">${esc(d.years||'—')}</div><div class="l">Experience</div></div><div class="stat"><div class="n">${esc(d.engagements||'—')}</div><div class="l">Engagements</div></div><div class="stat"><div class="n">${esc(d.designations||'—')}</div><div class="l">Designations</div></div></div>`:''}
    <div class="px">
      ${d.about?`<div class="lede">${esc(d.about)}</div>`:''}
      <div class="cols">
        <div>
          ${(d.matters||[]).length?`<div class="pv-sec"><h2>Representative Engagements</h2>${d.matters.map(x=>`<div class="eng"><div class="t">${esc(x.name)}</div>${x.desc?`<div class="d">${esc(x.desc)}</div>`:''}</div>`).join('')}</div>`:''}
          ${(d.exp||[]).length?`<div class="pv-sec" style="margin-top:18px"><h2>Experience</h2>${EXP(d.exp,d.expStyle)}</div>`:''}
          ${(d.presentations||[]).length?`<div class="pv-sec" style="margin-top:18px"><h2>Presentations</h2>${d.presentations.map(x=>`<div class="item"><div class="role2">${esc(x.name)}</div>${(x.meta||x.date)?`<div class="org">${[x.meta,x.date].filter(Boolean).map(esc).join(' · ')}</div>`:''}</div>`).join('')}</div>`:''}
          ${(d.articles||[]).length?`<div class="pv-sec" style="margin-top:18px"><h2>Articles</h2>${d.articles.map(x=>`<div class="item"><div class="role2">${esc(x.name)}</div>${(x.meta||x.date)?`<div class="org">${[x.meta,x.date].filter(Boolean).map(esc).join(' · ')}</div>`:''}</div>`).join('')}</div>`:''}
        </div>
        <div>
          ${tagArr(d.types).length?`<div class="pv-sec"><h2>Engagement Types</h2><div class="tags">${chips(d.types)}</div></div>`:''}
          ${(d.depos||d.trials||tagArr(d.testimony).length)?`<div class="pv-sec" style="margin-top:18px"><h2>Expert Witness &amp; Testimony</h2>${(d.depos||d.trials)?`<div class="ew-stats">${d.depos?`<div class="ews"><span class="n">${esc(d.depos)}</span><span class="l">Depositions</span></div>`:''}${d.trials?`<div class="ews"><span class="n">${esc(d.trials)}</span><span class="l">Trial testimony</span></div>`:''}</div>`:''}${tagArr(d.testimony).length?`<div class="tags">${chips(d.testimony)}</div>`:''}</div>`:''}
          ${(d.certs||[]).length?`<div class="pv-sec" style="margin-top:18px"><h2>Credentials</h2>${REG(d.certs)}</div>`:''}
          ${(d.edu||[]).length?`<div class="pv-sec" style="margin-top:18px"><h2>Education</h2>${REG(d.edu)}</div>`:''}        </div>
      </div>
    </div>`;}
},

};

/* ============================================================
   state + views
   ============================================================ */
let state={id:null};
let D={};

const CATEGORIES=[
  {name:'Trades & Construction',ids:['electrician','plumber','hvac','welder','carpenter','painter','roofer','mechanic','landscaper','maintenance']},
  {name:'Service & Everyday',ids:['retail','driver','warehouse','courier','stylist','cleaner','trainer','csr','flightattendant','florist','tailor','weddingplanner']},
  {name:'Healthcare',ids:['nurse','caregiver','dental','emt','pharmacy','optometrist','vet']},
  {name:'Food & Hospitality',ids:['chef','bartender','barista','fastfood','server','butcher','baker','brewer']},
  {name:'Public Service & Safety',ids:['police','firefighter','security','sanitation','veteran','politician','mailcarrier','atc']},
  {name:'Business & Professional',ids:['accountant','advisor','attorney','realestate','sales','office','manager','valuation']},
  {name:'Creative & Tech',ids:['developer','photographer','musician','architect','tattoo','gamedev','scientist']},
  {name:'Education & Childcare',ids:['teacher','childcare','librarian']},
];
const PHOTO_CENTER={chef:1,stylist:1,bartender:1,cleaner:1,advisor:1,politician:1,weddingplanner:1,flightattendant:1};
function pvCard(t,d){const pos=PHOTO_CENTER[t]?'center':'right';return '<div class="pv '+t+'">'+((d&&d.photo)?'<div class="pv-photo pv-photo-'+pos+'"><img src="'+d.photo+'" alt=""></div>':'')+PRESETS[t].render(d)+'</div>';}
const accentOf=p=>(String(p.swatch).match(/#[0-9a-fA-F]{6}/)||['#444444'])[0];
