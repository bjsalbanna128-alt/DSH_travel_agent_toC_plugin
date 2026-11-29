/** 个人中心专用样式（与 shared/visual 的基础样式同时注入）。 */

import { ic } from '../shared/visual.js'

    const ME_CSS = `
.tc-me{background:linear-gradient(180deg,#FFFBF0 0,#F8F9FB 560px,#F6F7F9 880px);container-type:inline-size}
.tc-me-bar{background:var(--wht);border-bottom:1px solid var(--line);flex:none;z-index:5}
.tc-me-bar>.tc-frame{display:flex;align-items:center;gap:18px;height:58px;max-width:1136px}
.tc-me-bar .tc-nav button{background:none;border:0;font:inherit;color:inherit;cursor:pointer;padding:0;white-space:nowrap}
.tc-me-bar .tc-nav button:hover{color:var(--ink)}
.tc-me-bar button.tc-search{border:0;font-family:inherit;text-align:left;cursor:pointer}
.tc-me-bar .tc-av{border-radius:8px}
.tc-me-cover{position:relative;height:184px;flex:none;overflow:hidden;background:#FBE7C2}
.tc-me-cover .wrap{position:absolute;inset:0}
.tc-me-cover .wrap svg{width:100%;height:100%;display:block}
.tc-me-cover .veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,250,238,0) 0,rgba(255,250,238,0) 70%,rgba(255,250,238,.6) 90%,#FFFAEE 100%)}
.tc-me-cover .tc-frame{position:relative;height:100%;padding-top:20px}
.tc-me-crumb{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 12px;border-radius:999px;
 background:rgba(255,255,255,.78);font-size:12px;font-weight:700;color:#8A6A00;box-shadow:0 2px 10px rgba(120,90,0,.08)}
.tc-me-wrap{padding-bottom:8px;container-type:inline-size}
.tc-me-id{position:relative;z-index:3;margin-top:-54px;display:flex;align-items:center;gap:20px;flex-wrap:wrap;
 background:var(--wht);border-radius:var(--r-xl);box-shadow:var(--sh2);padding:20px 24px}
.tc-me-av{position:relative;width:88px;height:88px;border-radius:28px;flex:none;font-size:31px;font-weight:850;
 background:linear-gradient(150deg,#FFE49A,#FFC300);color:#5A3E00;display:flex;align-items:center;justify-content:center}
.tc-me-avatar-image{width:100%;height:100%;object-fit:cover;border-radius:inherit}
.tc-me-cam{position:absolute;right:-5px;bottom:-5px;width:26px;height:26px;border-radius:9px;background:var(--wht);
 box-shadow:0 2px 8px rgba(23,26,31,.14);border:0;cursor:pointer;color:var(--ink2);font-size:13px;
 display:flex;align-items:center;justify-content:center;font-family:inherit;padding:0}
.tc-me-id .who{flex:1;min-width:170px}
.tc-me-nm{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.tc-me-nm h1{font-size:23px;font-weight:820;letter-spacing:-.4px;margin:0;line-height:1.32}
.tc-me-member{display:inline-flex;align-items:center;gap:4px;height:23px;padding:0 9px;border-radius:999px;
 background:var(--ysoft);color:#8A6A00;font-size:11px;font-weight:750}
.tc-me-sample{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:7px;
 border:1px dashed #D8B45A;color:#8A6A00;background:rgba(255,255,255,.7);font-size:11px;font-weight:700}
.tc-me-meta{display:flex;align-items:center;gap:14px;margin-top:8px;font-size:12px;color:var(--ink3);flex-wrap:wrap}
.tc-me-meta .it{display:inline-flex;align-items:center;gap:4px;font-variant-numeric:tabular-nums}
.tc-me-meta .tc-ic{font-size:12px;color:var(--ink4)}
.tc-me-acts{display:flex;align-items:center;gap:8px;flex:none;flex-wrap:wrap}
.tc-me-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(178px,1fr));gap:12px;margin-top:16px}
.tc-me-stat{position:relative;display:flex;align-items:center;gap:11px;background:var(--wht);
 border-radius:var(--r-md);box-shadow:var(--sh1);padding:15px 16px;min-width:0}
.tc-me-stat .ti{width:36px;height:36px;border-radius:11px;background:var(--ysoft);color:#9A7500;
 display:flex;align-items:center;justify-content:center;font-size:17px;flex:none}
.tc-me-stat .k{font-size:11px;color:var(--ink3);font-weight:650}
.tc-me-stat .v{font-size:20px;font-weight:820;letter-spacing:-.4px;margin-top:2px;line-height:1.15;font-variant-numeric:tabular-nums}
.tc-me-stat .v small{font-size:11px;font-weight:650;color:var(--ink3);margin-left:2px;letter-spacing:0}
.tc-me-stat .tip{position:absolute;right:12px;top:12px;font-size:10px;font-weight:700;color:#B4551A;
 background:#FFF2E8;padding:2px 7px;border-radius:6px;white-space:nowrap}
.tc-me-stat.hot{background:linear-gradient(140deg,#FFF7DF,#FFEFC6);box-shadow:0 8px 20px rgba(245,168,0,.16)}
.tc-me-stat.hot .ti{background:#fff;color:#C08A00}
.tc-me-body{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;padding:22px 0 10px}
.tc-me-col{flex:1 1 470px;min-width:0;display:grid;gap:14px}
.tc-me-side{flex:0 1 384px;min-width:0;max-width:384px;display:grid;gap:14px}
.tc-me-card{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh1);padding:20px 22px;min-width:0}
.tc-me-card>.hd{display:flex;align-items:center;gap:8px;margin-bottom:2px;flex-wrap:wrap}
.tc-me-card>.hd>.tc-ic{font-size:16px;color:var(--y3)}
.tc-me-card>.hd .t{font-size:15px;font-weight:780}
.tc-me-card>.hd .cnt{font-size:11px;font-weight:750;color:var(--ink3);background:#F1F3F5;border-radius:6px;padding:2px 6px}
.tc-me-more{margin-left:auto;display:inline-flex;align-items:center;gap:2px;font-size:12px;color:var(--ink3);
 font-weight:650;background:none;border:0;font-family:inherit;cursor:pointer;padding:0}
.tc-me-more .tc-ic{font-size:12px;color:var(--ink4)}
.tc-me-more:hover{color:var(--ink)}
.tc-me-sub{font-size:11.5px;color:var(--ink3);margin:6px 0 8px;line-height:1.65}
.tc-me-empty{padding:22px 0;text-align:center;font-size:12.5px;color:var(--ink4)}
.tc-me-trip{display:flex;align-items:center;gap:13px;padding:12px 0;border-top:1px solid var(--line);width:100%;
 background:none;border-left:0;border-right:0;border-bottom:0;font-family:inherit;cursor:pointer;color:inherit;text-align:left}
.tc-me-trip:first-of-type{border-top:0;padding-top:8px}
.tc-me-trip .pic{width:96px;height:64px;border-radius:11px;overflow:hidden;flex:none;background:#E9EDF2}
.tc-me-trip .pic svg{width:100%;height:100%;display:block}
.tc-me-trip .bd{min-width:0;flex:1}
.tc-me-trip .tt{font-size:13.5px;font-weight:750;display:flex;align-items:center;gap:7px;flex-wrap:wrap;transition:color .18s}
.tc-me-trip:hover .tt{color:#8A6A00}
.tc-me-trip .mt{margin-top:6px;display:flex;align-items:center;gap:10px;font-size:11.5px;color:var(--ink3);
 flex-wrap:wrap;font-variant-numeric:tabular-nums}
.tc-me-trip .go{width:28px;height:28px;border-radius:50%;background:#F5F6F8;display:flex;align-items:center;
 justify-content:center;color:var(--ink3);font-size:12px;flex:none}
.tc-me-ledger{display:grid}
.tc-me-row{display:flex;align-items:center;gap:10px;padding:11px 0;border-top:1px solid var(--line);font-size:12.5px}
.tc-me-row:first-child{border-top:0;padding-top:8px}
.tc-me-row .kd{flex:none;width:74px}
.tc-me-row .ds{flex:1;min-width:0;color:var(--ink2);line-height:1.5}
.tc-me-row .ds .no{margin-left:6px;font-size:11px;color:var(--ink4);font-variant-numeric:tabular-nums}
.tc-me-row .tm{flex:none;font-size:11.5px;color:var(--ink4);font-variant-numeric:tabular-nums;text-align:right}
.tc-me-row .dv{flex:none;width:66px;text-align:right;font-weight:780;font-variant-numeric:tabular-nums;font-size:13px}
.tc-me-row .dv.up{color:var(--green)}
.tc-me-row .dv.dn{color:var(--ink3)}
.tc-me-trav{display:flex;align-items:center;gap:12px;padding:13px 0;border-top:1px solid var(--line)}
.tc-me-trav:first-of-type{border-top:0;padding-top:10px}
.tc-me-tav{width:42px;height:42px;border-radius:14px;flex:none;display:flex;align-items:center;justify-content:center;
 font-size:15px;font-weight:800}
.tc-me-tav.a{background:linear-gradient(150deg,#FFE29A,#FFC53D);color:#5A3E00}
.tc-me-tav.b{background:linear-gradient(150deg,#CBE3FF,#9FC1EA);color:#1F3E63}
.tc-me-tav.c{background:linear-gradient(150deg,#D6EEDD,#A8D6B9);color:#1E4A31}
.tc-me-trav .bd{min-width:0;flex:1}
.tc-me-trav .nm{display:flex;align-items:center;gap:7px;font-size:13.5px;font-weight:750;flex-wrap:wrap}
.tc-me-trav .rel{font-size:10.5px;font-weight:700;color:var(--ink2);background:#F1F3F5;border-radius:6px;padding:2px 6px}
.tc-me-trav .sb{margin-top:5px;display:flex;align-items:center;gap:12px;font-size:11.5px;color:var(--ink3);
 flex-wrap:wrap;font-variant-numeric:tabular-nums}
.tc-me-trav .sb .tc-ic{font-size:11px;color:var(--ink4);margin-right:3px}
.tc-me-trav .ops{margin-left:auto;display:flex;gap:6px;flex:none}
.tc-me-op{width:28px;height:28px;border-radius:9px;background:#F5F6F8;color:var(--ink3);border:0;cursor:pointer;
 font-family:inherit;padding:0;display:flex;align-items:center;justify-content:center;font-size:13px}
.tc-me-op:hover{background:#EDEFF2;color:var(--ink)}
.tc-me-op.danger:hover{background:#FDEDEC;color:var(--red)}
.tc-me-tags{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0}
.tc-me-attr{display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px dashed var(--line);font-size:12.5px}
.tc-me-attr .k{color:var(--ink3);font-size:12px;display:flex;align-items:center;gap:5px;flex:none}
.tc-me-attr .k .tc-ic{font-size:12px;color:var(--ink4)}
.tc-me-attr .v{margin-left:auto;font-weight:750;text-align:right}
.tc-me-attr .v small{font-weight:600;color:var(--ink3);font-size:11px;margin-left:2px}
.tc-me-stars{color:#F5A800;letter-spacing:1.5px;font-size:12.5px}
.tc-me-dest{display:flex;align-items:center;gap:9px;padding:7px 0;font-size:12.5px}
.tc-me-dest .nm{width:44px;flex:none;color:var(--ink2)}
.tc-me-dest .bar{flex:1;height:6px;border-radius:3px;background:#F1F3F5;overflow:hidden}
.tc-me-dest .bar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,var(--y1),var(--y2))}
.tc-me-dest .n{width:32px;flex:none;text-align:right;font-size:11.5px;color:var(--ink3);font-variant-numeric:tabular-nums}
.tc-me-note{display:flex;gap:7px;margin-top:12px;padding:10px 12px;border-radius:11px;background:var(--ysoft);
 font-size:11.5px;color:#7A5A00;line-height:1.6}
.tc-me-note .tc-ic{font-size:13px;flex:none;margin-top:1px}
.tc-me-qgrid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:8px}
.tc-me-q{position:relative;display:flex;flex-direction:column;gap:7px;padding:13px 12px;border-radius:13px;
 background:#F8F9FB;font-size:12.5px;font-weight:700;color:var(--ink);border:0;font-family:inherit;cursor:pointer;text-align:left}
.tc-me-q .tc-ic{font-size:17px;color:var(--y3)}
.tc-me-q:hover{background:#F2F4F7}
.tc-me-q .bd{position:absolute;right:9px;top:9px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;
 background:var(--red);color:#fff;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center}
.tc-me-safe .it{display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--line);font-size:12.5px}
.tc-me-safe .it:first-of-type{border-top:0;padding-top:0}
.tc-me-safe .it .k{color:var(--ink3);font-size:12px}
.tc-me-safe .it .v{margin-left:auto;font-weight:700;font-size:12px;display:flex;align-items:center;gap:6px;
 font-variant-numeric:tabular-nums;flex-wrap:wrap;justify-content:flex-end}
.tc-me-ok{color:var(--green);display:inline-flex;align-items:center;gap:3px;font-size:11.5px;font-weight:700}
.tc-me-ok .tc-ic{font-size:11px}
.tc-me-out{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;height:38px;margin-top:8px;
 border-radius:11px;background:#F5F6F8;font-size:12.5px;font-weight:700;color:var(--ink2);border:0;
 font-family:inherit;cursor:pointer}
.tc-me-out:hover{background:#EDEFF2}
.tc-me-foot{background:var(--wht);border-top:1px solid var(--line);margin-top:26px;flex:none}
.tc-me-foot>.tc-frame{display:flex;align-items:center;gap:12px;padding:18px 20px 20px;font-size:11.5px;color:var(--ink3);flex-wrap:wrap}
.tc-me-foot .mark{width:26px;height:26px;border-radius:9px;background:linear-gradient(150deg,var(--y1),var(--y3));
 display:flex;align-items:center;justify-content:center;color:#3A2A00;font-size:14px}
.tc-me-foot .nm{font-size:13px;font-weight:800;color:var(--ink)}
.tc-me-links{margin-left:auto;display:flex;gap:16px;flex-wrap:wrap}
.tc-me-links button{background:none;border:0;font:inherit;color:inherit;cursor:pointer;padding:0}
.tc-me-links button:hover{color:var(--ink)}
.tc-me-toast{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);z-index:60;pointer-events:none;
 max-width:min(520px,calc(100% - 40px));padding:10px 16px;border-radius:999px;background:rgba(23,26,31,.92);
 color:#fff;font-size:12.5px;font-weight:600;line-height:1.45;box-shadow:0 10px 30px rgba(23,26,31,.25);text-align:center}
.tc-me .tc-tag.o{background:#FFF2E8;color:#B4551A}
@container (max-width: 900px){
 .tc-me-bar .tc-search{display:none}
 .tc-me-acts{width:100%;justify-content:flex-end}
 .tc-me-stats{grid-template-columns:repeat(2,1fr)}
}
@container (max-width: 920px){
 .tc-me-side{flex:1 1 100%;max-width:none}
}
@media (max-width: 760px){
 .tc-me-bar .tc-search{display:none}
 .tc-me-id{padding:18px;gap:16px}
 .tc-me-av{width:72px;height:72px;border-radius:23px;font-size:26px}
 .tc-me-acts{width:100%}
 .tc-me-acts .tc-btn{flex:1}
 .tc-me-qgrid{grid-template-columns:1fr}
 .tc-me-row .ds .no{display:none}
}
.tc-me-dest .n.unknown{color:var(--ink4);font-weight:600;width:auto;white-space:nowrap}
.tc-me-loadhint{font-size:12.5px;color:var(--ink4);margin-left:auto}
.tc-me-loading{max-width:520px;margin:90px auto;text-align:center;
 background:var(--wht);border-radius:var(--r-xl);box-shadow:var(--sh1);padding:28px 26px}
.tc-me-sk{height:12px;border-radius:6px;background:linear-gradient(90deg,#EEF0F3,#F6F7F9,#EEF0F3);
 background-size:200% 100%;animation:tc-me-shine 1.4s linear infinite;margin:0 auto 10px}
.tc-me-sk.tall{height:52px;border-radius:14px;max-width:300px}
.tc-me-sk.short{width:56%}
.tc-me-loadtxt{margin:14px 0 0;font-size:12.5px;color:var(--ink3);line-height:1.6}
@keyframes tc-me-shine{0%{background-position:0 0}100%{background-position:-200% 0}}
@media (prefers-reduced-motion: reduce){.tc-me-sk{animation:none}}
`

    /* ---------- 个人中心：动作分发 ---------- */



/* 弹层：与个人中心同款的居中卡片，不再整屏铺开 */
const DIALOG_CSS = '' +
  '.tc-me-layer{position:fixed;inset:0;display:grid;place-items:center;padding:20px;z-index:80}' +
  '.tc-me-layer .tc-pv-mask{position:absolute;inset:0}' +
  '.tc-me-dlg{position:relative;z-index:1;margin:0;height:auto;width:min(560px,92vw);max-height:84vh;overflow:auto;border-radius:18px;padding:0;background:#fff;box-shadow:0 24px 60px rgba(23,26,31,.18)}' +
  '.tc-me-dlg .tc-dlg-hd{display:flex;align-items:center;gap:10px;padding:16px 20px 6px}' +
  '.tc-me-dlg .tc-dlg-tt{font-size:17px;font-weight:700;color:var(--ink);flex:1}' +
  '.tc-me-dlg .tc-dlg-x{width:30px;height:30px;border-radius:9px;border:1px solid var(--line);background:#fff;color:var(--ink3);display:grid;place-items:center;cursor:pointer}' +
  '.tc-me-dlg .tc-dlg-x:hover{background:var(--ysoft);color:var(--ink)}' +
  '.tc-me-dlg .tc-dlg-sub{margin:0 20px 8px;font-size:12.5px;line-height:1.6;color:var(--ink3)}' +
  '.tc-me-dlg .tc-dlg-bd{padding:4px 20px 6px}' +
  '.tc-me-dlg .tc-dlg-ft{padding:8px 20px 16px}' +
  '.tc-me-dlg .tc-dlg-acts{display:flex;gap:10px;justify-content:flex-end}' +
  '.tc-me-dlg .tc-dlg-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}' +
  '.tc-me-dlg .tc-dlg-grid .tc-cond{margin:0}' +
  '.tc-me-dlg .tc-dlg-grid .tc-cond .k{font-size:11.5px;margin-bottom:4px}' +
  '.tc-me-dlg .tc-dlg-full{grid-column:1 / -1;display:flex;flex-direction:column;gap:6px;margin-top:2px}' +
  '.tc-me-dlg .tc-dlg-switch{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12.5px;color:var(--ink2)}' +
  '.tc-me-dlg .tc-me-row:first-of-type{border-top:0}' +
  '.tc-me-dlg .tc-me-trip{padding:6px 0}' +
  '@media (max-width:640px){.tc-me-dlg .tc-dlg-grid{grid-template-columns:1fr}}'

export { ME_CSS, DIALOG_CSS }
