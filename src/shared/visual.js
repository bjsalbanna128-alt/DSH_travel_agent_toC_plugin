/** 基础视觉：全局样式、图标路径、程序化插画。纯函数，不依赖 React。 */

    const CSS = `
.tc-root{--y1:#FFD84D;--y2:#FFC300;--y3:#F5A800;--ysoft:#FFF8E0;--yline:#FFE6A0;
 --ink:#171A1F;--ink2:#4C525C;--ink3:#8A919B;--ink4:#B7BDC6;--line:#ECEEF1;--line2:#E2E5EA;
 --bg:#F6F7F9;--wht:#fff;--red:#F5483B;--green:#0FA968;--blue:#2C6BE0;
 --r-xl:24px;--r-lg:20px;--r-md:15px;
 --sh1:0 1px 2px rgba(23,26,31,.04),0 8px 22px rgba(23,26,31,.05);
 --sh2:0 2px 8px rgba(23,26,31,.06),0 18px 44px rgba(23,26,31,.09);
 position:relative;display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;
 background:var(--bg);color:var(--ink);font-size:14px;line-height:1.6;
 font-family:-apple-system,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
 -webkit-font-smoothing:antialiased}
.tc-root *{box-sizing:border-box}
.tc-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}
.tc-frame{max-width:1136px;margin:0 auto;padding:0 20px}
.tc-ic{display:inline-flex;width:1em;height:1em;line-height:0;vertical-align:-.125em;flex:none}
.tc-ic svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}

/* 顶栏 */
.tc-bar{position:sticky;top:0;z-index:20;background:var(--wht);border-bottom:1px solid var(--line)}
.tc-bar>.tc-frame{display:flex;align-items:center;gap:20px;height:58px;max-width:1136px}
.tc-brand{display:flex;align-items:center;gap:9px;flex:none}
.tc-mark{width:34px;height:34px;border-radius:12px;background:linear-gradient(150deg,var(--y1),var(--y3));
 display:flex;align-items:center;justify-content:center;color:#3A2A00;font-size:19px;box-shadow:0 5px 12px rgba(245,168,0,.3)}
.tc-name{font-size:17px;font-weight:800;letter-spacing:.4px}
.tc-sub2{font-size:10.5px;font-weight:700;color:#8A6A00;background:var(--ysoft);padding:2px 7px;border-radius:6px;letter-spacing:.3px}
.tc-search{width:300px;height:36px;border-radius:999px;background:#F3F4F6;display:flex;align-items:center;gap:7px;
 padding:0 14px;color:var(--ink3);font-size:13px;flex:none}
.tc-nav{display:flex;align-items:center;gap:20px;margin-left:auto;font-size:13.5px;color:var(--ink2);font-weight:500}
.tc-nav a{color:inherit;text-decoration:none;white-space:nowrap;cursor:pointer}
.tc-nav .tc-history-link{border:0;background:none;padding:0;font:inherit;color:inherit;white-space:nowrap;cursor:pointer}
.tc-nav .tc-history-link:hover{text-decoration:underline}
.tc-user{display:flex;align-items:center;gap:8px;background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer}
.tc-user:hover .tc-uname{color:var(--ink)}
.tc-user:focus-visible{outline:2px solid var(--y2);outline-offset:3px;border-radius:10px}
.tc-uname{font-weight:500}
.tc-av{width:28px;height:28px;border-radius:50%;background:linear-gradient(145deg,#BFD4F5,#8FAEE0);
 color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;flex:none}

/* 流程步进 */
.tc-flow{position:sticky;top:58px;z-index:19;background:rgba(246,247,249,.94);
 backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.tc-flow>.tc-frame{display:flex;align-items:center;gap:6px;height:52px;overflow-x:auto;scrollbar-width:none}
.tc-flow>.tc-frame::-webkit-scrollbar{display:none}
.tc-fstep{display:flex;align-items:center;gap:7px;height:32px;padding:0 12px 0 6px;border-radius:999px;
 background:transparent;color:var(--ink3);font-size:12.5px;font-weight:650;white-space:nowrap;cursor:pointer;border:0;font-family:inherit}
.tc-fstep i{width:20px;height:20px;border-radius:50%;background:#E7EAEE;color:#7A828C;font-size:11px;font-weight:800;
 font-style:normal;display:flex;align-items:center;justify-content:center}
.tc-fstep:hover{background:#EDEFF2}
.tc-fstep.on{background:var(--ink);color:#fff}
.tc-fstep.on i{background:var(--y2);color:#3A2A00}
.tc-fstep.done i{background:#E8F7F0;color:var(--green)}
.tc-fsep{width:18px;height:1.5px;background:var(--line2);flex:none}
.tc-flow .tc-hint2{margin-left:auto;font-size:11.5px;color:var(--ink4);white-space:nowrap;padding-left:10px}

/* 通用 */
.tc-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;padding:0 16px;
 border-radius:999px;font-size:13.5px;font-weight:650;background:#F1F3F5;color:var(--ink);
 white-space:nowrap;border:0;font-family:inherit;cursor:pointer}
.tc-btn.primary{background:linear-gradient(135deg,var(--y1),var(--y2));color:#3A2A00;box-shadow:0 5px 14px rgba(245,168,0,.3)}
.tc-btn.line{background:#fff;border:1.4px solid var(--line2);color:var(--ink2)}
.tc-btn.ghost{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.5)}
.tc-btn.lg{height:46px;padding:0 24px;font-size:15px}
.tc-btn.sm{height:30px;padding:0 12px;font-size:12.5px}
.tc-btn:hover{filter:brightness(.97)}
.tc-card{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh1)}
.t-h1{font-size:clamp(24px,2.6vw,31px);line-height:1.28;font-weight:800;letter-spacing:-.3px;margin:0}
.t-h2{font-size:20px;line-height:1.4;font-weight:780;letter-spacing:-.2px;margin:0}
.t-h3{font-size:16px;line-height:1.5;font-weight:720;margin:0}
.tc-lead{font-size:14px;line-height:1.72;color:var(--ink2);margin:0}
.tc-meta{font-size:12.5px;line-height:1.6;color:var(--ink3)}
.tc-eyebrow{display:inline-flex;align-items:center;gap:6px;height:27px;padding:0 11px;border-radius:999px;
 background:var(--ysoft);color:#8A6A00;font-size:12px;font-weight:700}
.tc-tag{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 8px;border-radius:7px;
 font-size:11px;font-weight:700;background:#F1F3F5;color:var(--ink2);white-space:nowrap}
.tc-tag.y{background:var(--ysoft);color:#8A6A00}
.tc-tag.g{background:#E8F7F0;color:#0B7F4F}
.tc-tag.b{background:#EDF3FE;color:#2559C4}
.tc-pill{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 13px;border-radius:999px;
 background:#F1F3F5;color:var(--ink2);font-size:12.5px;font-weight:650;border:0;font-family:inherit;cursor:pointer}
.tc-pill.on{background:var(--ink);color:#fff}
.tc-price{display:flex;align-items:baseline;gap:2px;color:var(--red);font-weight:800;font-variant-numeric:tabular-nums}
.tc-price .c{font-size:13px;font-weight:700}
.tc-price .n{font-size:24px;letter-spacing:-.6px}
.tc-price .u{font-size:12px;color:var(--ink3);font-weight:600;margin-left:3px}
.tc-sec{display:flex;align-items:flex-end;gap:12px;margin:26px 0 14px}
.tc-sec .more{margin-left:auto;font-size:12.5px;color:var(--ink3);display:flex;align-items:center;gap:4px}
.tc-art{position:relative;overflow:hidden;background:#E9EDF2}
.tc-art>svg{width:100%;height:100%;display:block}
.tc-scrim{position:absolute;inset:0;pointer-events:none}
.tc-scrim.t{background:linear-gradient(180deg,rgba(14,22,40,.42),rgba(14,22,40,.12) 40%,rgba(14,22,40,0) 64%)}
.tc-scrim.b{background:linear-gradient(0deg,rgba(16,20,28,.5),rgba(16,20,28,.12) 46%,rgba(16,20,28,0) 72%)}

/* 首页 */
.tc-hero{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:24px;padding-top:22px}
.tc-hero-main{background:var(--wht);border-radius:var(--r-xl);box-shadow:var(--sh2);padding:26px 28px 22px}
.tc-hero-main .t-h1{margin:12px 0 8px}
.tc-hero-main .tc-lead{margin-bottom:16px;max-width:560px}
.tc-ask{position:relative;border:1.5px solid var(--line2);border-radius:var(--r-md);padding:12px 14px 44px;background:#FCFCFD}
.tc-ask-in{width:100%;border:0;background:transparent;font-size:14.5px;font-family:inherit;color:var(--ink);outline:none;padding:0}
.tc-ask-in::placeholder{color:var(--ink4)}
.tc-ask-tools{position:absolute;right:10px;bottom:8px;display:flex;align-items:center;gap:7px}
.tc-mini{width:28px;height:28px;border-radius:9px;background:#F1F3F5;color:var(--ink3);display:flex;
 align-items:center;justify-content:center;font-size:15px;border:0;cursor:pointer}
.tc-go{width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,var(--y1),var(--y2));color:#3A2A00;
 display:flex;align-items:center;justify-content:center;font-size:17px;box-shadow:0 5px 12px rgba(245,168,0,.32);border:0;cursor:pointer}
.tc-chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 2px}
.tc-chip{height:32px;padding:0 13px;border-radius:999px;background:var(--ysoft);color:#7E5F00;font-size:12.5px;
 font-weight:600;display:flex;align-items:center;gap:6px;border:0;font-family:inherit;cursor:pointer}
.tc-chip:hover{background:#FFF2C8}
.tc-conds{display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) auto;gap:9px;align-items:end;
 margin-top:16px;padding-top:16px;border-top:1px dashed var(--line2)}
.tc-cond .k{font-size:11px;color:var(--ink3);font-weight:600;margin-bottom:5px}
.tc-cond .v{height:40px;border-radius:11px;background:#F6F7F9;display:flex;align-items:center;
 justify-content:space-between;padding:0 11px;font-size:13.5px;font-weight:650}
.tc-cond .v .tc-ic{font-size:13px;color:var(--ink4)}
.tc-fine{display:flex;align-items:center;gap:12px;margin-top:12px;font-size:11.5px;color:var(--ink3);flex-wrap:wrap}
.tc-fine i{width:3px;height:3px;border-radius:50%;background:var(--ink4);flex:none}
.tc-hero-side{position:relative;border-radius:var(--r-xl);overflow:hidden;box-shadow:var(--sh2);min-height:340px;background:#2B2F52}
.tc-hero-side .tc-art{position:absolute;inset:0}
.tc-side-txt{position:absolute;left:22px;top:20px;right:20px;color:#fff}
.tc-side-txt .k{font-size:10.5px;letter-spacing:2px;font-weight:700;opacity:.85}
.tc-side-txt .big{font-size:26px;font-weight:850;line-height:1.2;margin-top:7px;letter-spacing:-.4px;text-shadow:0 2px 14px rgba(0,0,0,.3)}
.tc-side-txt .sm{font-size:11.5px;opacity:.92;margin-top:7px}
.tc-side-btm{position:absolute;left:22px;right:18px;bottom:18px;display:flex;align-items:center;gap:9px;color:#fff;font-size:11px}
.tc-dots{display:flex;gap:4px}
.tc-prod{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.tc-pcard{background:var(--wht);border-radius:var(--r-md);overflow:hidden;box-shadow:var(--sh1);cursor:pointer;
 transition:transform .16s ease,box-shadow .16s ease}
.tc-pcard:hover{transform:translateY(-2px);box-shadow:var(--sh2)}
.tc-pcard .tc-art{height:140px}
.tc-pcard .bd{padding:12px 13px 14px}
.tc-pcard .ttl{font-size:13.5px;font-weight:700;line-height:1.5;min-height:40px}
.tc-pcard .mt{font-size:11.5px;color:var(--ink3);margin-top:6px;display:flex;align-items:center;gap:5px}
.tc-pcard .rw{display:flex;align-items:flex-end;margin-top:8px}
.tc-pcard .sold{font-size:11px;color:var(--ink3);margin-left:auto;padding-bottom:3px}
.tc-dests{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:13px}
.tc-dcard{position:relative;border-radius:var(--r-md);overflow:hidden;height:112px;box-shadow:var(--sh1);cursor:pointer}
.tc-dcard .tc-art{position:absolute;inset:0}
.tc-dcard .lb{position:absolute;left:11px;bottom:9px;color:#fff;font-size:13.5px;font-weight:750;text-shadow:0 1px 8px rgba(0,0,0,.45)}
.tc-dcard .lb small{display:block;font-size:10.5px;font-weight:500;opacity:.9;margin-top:1px}

/* 规划中 */
.tc-crumb{display:flex;align-items:center;gap:8px;padding:14px 0 12px;font-size:12.5px;color:var(--ink3)}
.tc-crumb .k{color:var(--ink);font-weight:700}
.tc-crumb i{width:3px;height:3px;border-radius:50%;background:var(--ink4)}
.tc-plan{display:grid;grid-template-columns:minmax(0,1fr) 336px;gap:24px;align-items:start}
.tc-chat{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh1);padding:20px 22px;
 display:flex;flex-direction:column;height:calc(100vh - 212px);min-height:380px;max-height:880px}
.tc-chat-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding-right:6px;
 scrollbar-width:thin;scrollbar-color:#D8DCE2 transparent}
.tc-chat-scroll::-webkit-scrollbar{width:6px}
.tc-chat-scroll::-webkit-scrollbar-track{background:transparent}
.tc-chat-scroll::-webkit-scrollbar-thumb{background:#E3E7EC;border-radius:999px}
.tc-chat-scroll:hover::-webkit-scrollbar-thumb{background:#CFD5DD}
.tc-chat>.tc-dock{flex:none}
.tc-msg{display:flex;gap:10px;margin-bottom:16px}
.tc-cands{display:flex;flex-wrap:wrap;gap:8px;padding:0 0 6px 42px}
.tc-cands .tc-btn{height:32px;padding:0 14px;font-size:13px;background:var(--wht)}
.tc-cands .tc-btn:hover{border-color:var(--y2);color:var(--ink)}
.tc-msg .av2{width:32px;height:32px;border-radius:10px;flex:none;display:flex;align-items:center;justify-content:center;font-size:16px}
.tc-msg.ai .av2{background:linear-gradient(150deg,var(--y1),var(--y3));color:#3A2A00}
.tc-msg .bub{background:#F7F8FA;border-radius:4px 15px 15px 15px;padding:12px 14px;font-size:13.5px;line-height:1.72;max-width:520px}
.tc-msg.me{justify-content:flex-end}
.tc-msg.me .av2{background:linear-gradient(145deg,#BFD4F5,#8FAEE0);color:#fff;font-size:12px;font-weight:700;order:2}
.tc-msg.me .bub{background:#FFF7DE;border-radius:15px 4px 15px 15px;max-width:560px}
.tc-steps{background:#FBFBFC;border:1px solid var(--line);border-radius:var(--r-md);padding:14px 16px;margin:2px 0 16px}
.tc-step{display:flex;align-items:center;gap:10px;font-size:13px;padding:6px 0;color:var(--ink3)}
.tc-step .dt{width:18px;height:18px;border-radius:50%;border:1.5px solid var(--line2);display:flex;align-items:center;
 justify-content:center;font-size:10px;flex:none;background:#fff;font-weight:700}
.tc-step.done{color:var(--ink2)}
.tc-step.done .dt{background:#E8F7F0;border-color:#B9E6D1;color:var(--green)}
.tc-step.now{color:var(--ink);font-weight:700}
.tc-step.now .dt{border-color:var(--y3);color:var(--y3)}
.tc-step .tm2{margin-left:auto;font-size:11.5px;color:var(--ink4);font-weight:500}
.tc-step .pg{margin-left:auto;width:84px;height:4px;border-radius:2px;background:#EDEFF2;overflow:hidden}
.tc-step .pg b{display:block;height:100%;width:62%;background:linear-gradient(90deg,var(--y1),var(--y3));border-radius:2px}
.tc-skel{display:grid;gap:10px}
.tc-skel .ln{display:flex;align-items:center;gap:10px}
.tc-skel .sq{width:60px;height:44px;border-radius:9px;background:#EFF1F4;flex:none}
.tc-skel .cl{flex:1;display:grid;gap:7px}
.tc-skel .bt{height:11px;border-radius:6px;background:#EFF1F4}
.tc-dock{margin-top:14px}
.tc-dock .bx{background:var(--wht);border-radius:999px;box-shadow:var(--sh2);height:52px;display:flex;align-items:center;gap:10px;padding:0 8px 0 18px}
.tc-dock .bx input{flex:1;border:0;background:transparent;outline:none;font-size:13.5px;font-family:inherit;color:var(--ink)}
.tc-dock .bx input::placeholder{color:var(--ink4)}
.tc-dock .go2{height:38px;padding:0 18px;border-radius:999px;background:linear-gradient(135deg,var(--y1),var(--y2));
 color:#3A2A00;font-size:13.5px;font-weight:700;display:flex;align-items:center;gap:5px;border:0;font-family:inherit;cursor:pointer}
.tc-aside{display:grid;gap:14px}
.tc-vcard{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh1);padding:18px 20px}
.tc-vcard .hd{display:flex;align-items:center;gap:8px;margin-bottom:2px}
.tc-vcard .hd .t{font-size:14.5px;font-weight:750}
.tc-vcard .hd .tc-ic{font-size:16px;color:var(--y3)}
.tc-vcard .hd .tc-tag{margin-left:auto}
.tc-vitem{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px dashed var(--line)}
.tc-vitem:last-of-type{border-bottom:0}
.tc-ti{width:29px;height:29px;border-radius:9px;background:#F2F4F7;color:#5A6068;display:flex;
 align-items:center;justify-content:center;font-size:15px;flex:none}
.tc-vitem .nm{font-size:12.5px;font-weight:650;line-height:1.4}
.tc-vitem .sb{font-size:11px;color:var(--ink3);margin-top:2px}
.tc-vitem .pr{margin-left:auto;text-align:right;font-size:12.5px;font-weight:750;font-variant-numeric:tabular-nums}
.tc-st{font-size:10.5px;font-weight:700;margin-top:2px;display:flex;align-items:center;gap:3px;justify-content:flex-end}
.tc-st.ok{color:var(--green)}
.tc-st.warn{color:#C9821A}
.tc-vsum{display:flex;align-items:center;gap:7px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line);font-size:12px;color:var(--ink2)}
.tc-vcard .tc-btn{width:100%;margin-top:12px}
.tc-hint{background:#FFFBEC;border:1px solid var(--yline);border-radius:var(--r-md);padding:12px 14px;
 font-size:12px;line-height:1.7;color:#7E5F00;display:flex;gap:9px}
.tc-hint .tc-ic{font-size:15px;margin-top:1px}

/* 方案 */
.tc-phd{display:flex;align-items:flex-end;gap:14px;padding:18px 0 14px;flex-wrap:wrap}
.tc-phd .sb{font-size:12.5px;color:var(--ink3);padding-bottom:3px}
.tc-phd .sort{margin-left:auto;display:flex;gap:8px;align-items:center;padding-bottom:2px}
.tc-plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(288px,1fr));gap:20px}
.tc-plan-card{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh1);overflow:hidden;
 position:relative;border:2px solid transparent;display:flex;flex-direction:column;cursor:pointer}
.tc-plan-card.on{border-color:var(--y2);box-shadow:0 4px 12px rgba(245,168,0,.14),0 20px 46px rgba(245,168,0,.16)}
.tc-plan-card .tc-art{height:158px}
.tc-plan-card .badge{position:absolute;right:12px;top:12px;height:24px;padding:0 10px;border-radius:7px;
 background:linear-gradient(135deg,var(--y1),var(--y2));color:#3A2A00;font-size:11px;font-weight:800;
 display:flex;align-items:center;gap:4px;box-shadow:0 4px 10px rgba(245,168,0,.34)}
.tc-plan-card .bd{padding:16px 18px 18px;display:flex;flex-direction:column;flex:1}
.tc-plan-card .nm{font-size:16px;font-weight:780}
.tc-plan-card .ds{font-size:12px;color:var(--ink3);margin-top:5px}
.tc-plan-card ul{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:8px}
.tc-plan-card li{display:flex;gap:8px;font-size:12.5px;line-height:1.55;color:var(--ink2)}
.tc-plan-card li .tc-ic{font-size:14px;color:var(--green);margin-top:1px}
.tc-inc{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
.tc-tg{display:flex;align-items:center;gap:4px;height:24px;padding:0 8px;border-radius:7px;background:#F7F8FA;
 font-size:11px;color:var(--ink2);font-weight:600}
.tc-tg .tc-ic{font-size:12px;color:var(--ink3)}
.tc-pv{margin-top:auto;padding-top:14px;border-top:1px solid var(--line);display:flex;align-items:flex-end}
.tc-pv .tot{font-size:11px;color:var(--ink3);text-align:right;margin-left:auto;padding-bottom:3px;line-height:1.5}
.tc-pv .tot b{display:block;font-size:12.5px;color:var(--ink);font-variant-numeric:tabular-nums}
.tc-vr{display:flex;align-items:center;gap:5px;margin-top:10px;font-size:11px;color:var(--ink3)}
.tc-vr .tc-ic{font-size:12px;color:var(--green)}
.tc-plan-card .tc-btn{width:100%;margin-top:11px}
.tc-plan-card.on .tc-btn{background:linear-gradient(135deg,var(--y1),var(--y2));color:#3A2A00;box-shadow:0 5px 14px rgba(245,168,0,.3)}
.tc-psum{margin:22px 0 30px}
.tc-psum .in2{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh2);padding:14px 20px;
 display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.tc-psum .sel{display:flex;align-items:center;gap:11px}
.tc-psum .sel .tc-art{width:52px;height:40px;border-radius:9px;flex:none}
.tc-psum .sel .n{font-size:13.5px;font-weight:750}
.tc-psum .sel .s{font-size:11.5px;color:var(--ink3);margin-top:2px}
.tc-psum .sp{flex:1}
.tc-psum .tt{text-align:right}
.tc-psum .tt .l{font-size:11px;color:var(--ink3)}
.tc-psum .tt .v{font-size:22px;font-weight:800;color:var(--red);font-variant-numeric:tabular-nums;letter-spacing:-.5px}

/* 路书 */
.tc-rb-hero{position:relative;height:236px;overflow:hidden;background:#1E2A3A}
.tc-rb-hero .tc-art{position:absolute;inset:0}
.tc-veil{position:absolute;inset:0;background:linear-gradient(90deg,rgba(12,18,28,.66),rgba(12,18,28,.32) 48%,rgba(12,18,28,.04))}
.tc-rb-hero .tc-frame{position:relative;height:100%;display:flex;align-items:flex-end;padding-bottom:44px;gap:16px;max-width:1136px}
.tc-rtitle{color:#fff;min-width:0}
.tc-rtitle .k{display:inline-flex;align-items:center;gap:6px;height:25px;padding:0 10px;border-radius:7px;
 background:rgba(255,255,255,.18);font-size:11px;font-weight:700;backdrop-filter:blur(6px)}
.tc-rtitle h1{font-size:clamp(22px,2.6vw,32px);font-weight:850;margin:10px 0 7px;letter-spacing:-.5px;text-shadow:0 2px 16px rgba(0,0,0,.35)}
.tc-facts{display:flex;align-items:center;gap:9px;font-size:12.5px;opacity:.94;flex-wrap:wrap}
.tc-facts i{width:3px;height:3px;border-radius:50%;background:rgba(255,255,255,.7);flex:none}
.tc-acts{margin-left:auto;display:flex;gap:8px;padding-bottom:4px;flex:none}
.tc-statbar{position:relative;margin-top:-34px;z-index:5}
.tc-statbar .in3{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh2);
 display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));padding:16px 6px}
.tc-stat{display:flex;align-items:center;gap:10px;padding:0 16px;border-right:1px solid var(--line)}
.tc-stat:last-child{border-right:0}
.tc-stat .ti2{width:32px;height:32px;border-radius:10px;background:var(--ysoft);color:#9A7500;
 display:flex;align-items:center;justify-content:center;font-size:16px;flex:none}
.tc-stat .k{font-size:11px;color:var(--ink3);font-weight:600}
.tc-stat .v{font-size:14.5px;font-weight:780;margin-top:1px}
.tc-stat .v small{font-size:11px;font-weight:600;color:var(--ink3);margin-left:3px}
.tc-rb-body{display:grid;grid-template-columns:minmax(0,1fr) 332px;gap:24px;padding-top:20px;align-items:start}
.tc-daytabs{display:flex;gap:7px;margin-bottom:14px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
.tc-daytabs::-webkit-scrollbar{display:none}
.tc-daytab{height:34px;padding:0 13px;border-radius:10px;background:var(--wht);box-shadow:var(--sh1);
 font-size:12.5px;font-weight:650;color:var(--ink2);display:flex;align-items:center;gap:6px;border:0;font-family:inherit;cursor:pointer;white-space:nowrap}
.tc-daytab.on{background:var(--ink);color:#fff}
.tc-daytab.on .d{color:var(--y1)}
.tc-daytab .d{font-size:10.5px;color:var(--ink3);font-weight:700}
.tc-day{background:var(--wht);border-radius:var(--r-md);box-shadow:var(--sh1);padding:16px 18px;margin-bottom:12px}
.tc-day .hd{display:flex;align-items:center;gap:9px;margin-bottom:12px;flex-wrap:wrap}
.tc-day .hd .dn{font-size:14.5px;font-weight:800}
.tc-day .hd .dd{font-size:11.5px;color:var(--ink3)}
.tc-day .hd .tc-tag{margin-left:auto}
.tc-tl{position:relative;padding-left:70px}
.tc-tl:before{content:"";position:absolute;left:56px;top:6px;bottom:8px;width:1.5px;background:var(--line2)}
.tc-tlrow{position:relative;padding-bottom:14px}
.tc-tlrow:last-child{padding-bottom:0}
.tc-tlrow .tm3{position:absolute;left:-70px;top:0;width:42px;text-align:right;font-size:11.5px;font-weight:750;
 color:var(--ink3);font-variant-numeric:tabular-nums}
.tc-tlrow .nd{position:absolute;left:-18px;top:4px;width:9px;height:9px;border-radius:50%;background:#fff;border:2.4px solid var(--y2)}
.tc-tlrow .ct{display:flex;gap:11px;align-items:flex-start}
.tc-tlrow .tc-art{width:76px;height:56px;border-radius:9px;flex:none}
.tc-tlrow .tx{flex:1;min-width:0}
.tc-tlrow .tt3{font-size:13px;font-weight:700;line-height:1.45}
.tc-tlrow .sb{font-size:11.5px;color:var(--ink3);margin-top:3px;line-height:1.6}
.tc-tlrow .rt{margin-left:auto;text-align:right;font-size:11.5px;color:var(--ink3);flex:none}
.tc-tlrow .rt b{display:block;color:var(--ink);font-size:12px;font-weight:700}
.tc-day-more{background:var(--wht);border-radius:var(--r-md);box-shadow:var(--sh1);padding:13px 18px;margin-bottom:10px;
 display:flex;align-items:center;gap:10px;color:var(--ink2);font-size:13px;font-weight:650;border:0;
 font-family:inherit;cursor:pointer;width:100%;text-align:left}
.tc-day-more:hover{box-shadow:var(--sh2)}
.tc-day-more .tc-ic{color:var(--ink3)}
.tc-day-more .tc-tag{margin-left:auto}
.tc-side{display:grid;gap:14px}
.tc-scard{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh1);padding:18px 20px}
.tc-scard .hd{display:flex;align-items:center;gap:7px;margin-bottom:10px}
.tc-scard .hd .t{font-size:14.5px;font-weight:750}
.tc-scard .hd .tc-ic{font-size:15px;color:var(--y3)}
.tc-scard .hd .more{margin-left:auto;font-size:11.5px;color:var(--ink3)}
.tc-cost{display:flex;align-items:center;gap:8px;font-size:12.5px;padding:8px 0;color:var(--ink2)}
.tc-cost .n{flex:1}
.tc-cost .v{font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums;min-width:62px;text-align:right}
.tc-cost .sub{font-size:10.5px;color:var(--ink4);margin-left:auto}
.tc-costtot{display:flex;align-items:center;margin-top:4px;padding-top:12px;border-top:1px solid var(--line)}
.tc-costtot .l{font-size:12.5px;font-weight:700}
.tc-costtot .v{margin-left:auto;color:var(--red);font-weight:800;font-size:20px;font-variant-numeric:tabular-nums;letter-spacing:-.4px}
.tc-guide{display:flex;align-items:center;gap:11px}
.tc-guide .gv{width:42px;height:42px;border-radius:13px;background:linear-gradient(145deg,#F5D9B4,#DFAE79);
 color:#5C3A16;font-size:14px;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none}
.tc-guide .nm{font-size:13.5px;font-weight:750;display:flex;align-items:center;gap:5px}
.tc-guide .nm .tc-ic{font-size:12px;color:var(--y3)}
.tc-guide .sb{font-size:11px;color:var(--ink3);margin-top:2px}
.tc-car2{display:flex;align-items:center;gap:9px;margin-top:12px;padding:10px 11px;background:#F7F8FA;border-radius:10px;font-size:12px;color:var(--ink2)}
.tc-car2 .tc-ic{font-size:15px;color:var(--ink3)}
.tc-car2 .lp{margin-left:auto;font-weight:700;color:var(--ink);letter-spacing:.5px}
.tc-scard .tc-btn{width:100%;margin-top:11px}
.tc-tips{display:grid;gap:8px;font-size:12px;color:var(--ink2);line-height:1.6}
.tc-tips .it{display:flex;gap:7px}
.tc-tips .it .tc-ic{font-size:13px;color:var(--y3);margin-top:2px}
.tc-adjust{margin-top:4px}
.tc-adjust .bx{background:var(--wht);border-radius:var(--r-lg);box-shadow:var(--sh2);padding:12px 12px 12px 18px;
 display:flex;align-items:center;gap:10px}
.tc-adjust .bx input{flex:1;border:0;background:transparent;outline:none;font-size:13px;font-family:inherit;color:var(--ink);min-width:0}
.tc-adjust .bx input::placeholder{color:var(--ink4)}
.tc-qs{display:flex;gap:7px;margin-top:9px;flex-wrap:wrap}
.tc-q{height:28px;padding:0 11px;border-radius:999px;background:var(--wht);box-shadow:var(--sh1);
 font-size:12px;font-weight:600;color:var(--ink2);display:flex;align-items:center;gap:5px;border:0;font-family:inherit;cursor:pointer}
.tc-q .tc-ic{font-size:12px;color:var(--y3)}
.tc-q:hover{background:var(--ysoft);color:#7E5F00}

/* 分享 */
.tc-sh-head{display:flex;align-items:center;gap:10px;padding:14px 0;font-size:12.5px;color:var(--ink3)}
.tc-sh-head .rt{margin-left:auto;display:flex;align-items:center;gap:10px}
.tc-sh-col{width:min(720px,100%);margin:0 auto;padding-bottom:26px}
.tc-sh-card{background:var(--wht);border-radius:var(--r-xl);box-shadow:var(--sh2);overflow:hidden}
.tc-sh-card .tc-art{height:230px}
.tc-sh-card .bd{padding:22px 26px 24px}
.tc-auth{display:flex;align-items:center;gap:9px;font-size:12px;color:var(--ink3)}
.tc-auth .gv{width:24px;height:24px;border-radius:8px;background:linear-gradient(150deg,var(--y1),var(--y3));
 color:#3A2A00;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center}
.tc-sh-card h1{font-size:clamp(20px,2.2vw,25px);font-weight:850;line-height:1.35;margin:10px 0 7px;letter-spacing:-.3px}
.tc-sh-meta{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--ink3);flex-wrap:wrap}
.tc-sh-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:16px;
 padding:14px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.tc-sh-stat{display:flex;align-items:center;gap:8px}
.tc-sh-stat .ti3{width:28px;height:28px;border-radius:9px;background:var(--ysoft);color:#9A7500;
 display:flex;align-items:center;justify-content:center;font-size:14px;flex:none}
.tc-sh-stat .k{font-size:10px;color:var(--ink3);font-weight:600}
.tc-sh-stat .v{font-size:12.5px;font-weight:750;margin-top:1px}
.tc-hl{display:grid;gap:9px;margin-top:16px}
.tc-hl .it{display:flex;gap:9px;font-size:13px;line-height:1.65;color:var(--ink2)}
.tc-hl .it .n{width:19px;height:19px;border-radius:6px;background:var(--ysoft);color:#8A6A00;font-size:10.5px;
 font-weight:800;display:flex;align-items:center;justify-content:center;flex:none;margin-top:1px}
.tc-hair{height:1px;background:var(--line);margin:16px 0}
.tc-sh-day{display:grid;margin-top:6px}
.tc-sh-day .d{display:flex;gap:12px;padding:9px 0;border-bottom:1px dashed var(--line);font-size:12.5px}
.tc-sh-day .d:last-child{border-bottom:0}
.tc-sh-day .d .k{width:46px;flex:none;font-weight:750;color:var(--ink)}
.tc-sh-day .d .v{color:var(--ink2);line-height:1.6}
.tc-sh-price{display:flex;align-items:flex-end;gap:12px;margin-top:18px;padding-top:16px;border-top:1px solid var(--line);flex-wrap:wrap}
.tc-sh-price .l{font-size:11.5px;color:var(--ink3);line-height:1.6}
.tc-sh-price .tc-btn{margin-left:auto}
.tc-sh-foot{display:flex;align-items:center;gap:10px;margin-top:14px;font-size:11.5px;color:var(--ink3)}
.tc-sh-foot .qr{width:48px;height:48px;border-radius:9px;background:var(--wht);box-shadow:var(--sh1);
 display:flex;align-items:center;justify-content:center;font-size:22px;color:var(--ink);flex:none}
.tc-sh-foot .cp{margin-left:auto;display:flex;gap:7px}

/* 空状态（待开发入口） */
.tc-scroll-center{display:flex;flex-direction:column}
.tc-slim{display:flex;align-items:center;justify-content:flex-start;gap:9px;height:56px;flex:none;width:100%;align-self:stretch}
.tc-slim .tc-crumb2{font-size:12.5px;color:var(--ink3)}
.tc-slim .tc-crumb2 b{color:var(--ink);font-weight:700}
.tc-empty-wrap{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:24px 20px 64px}
.tc-empty{text-align:center;max-width:460px}
.tc-empty-art{width:92px;height:92px;margin:0 auto 20px;border-radius:30px;font-size:44px;
 background:linear-gradient(150deg,var(--y1),var(--y3));display:flex;align-items:center;justify-content:center;
 color:#3A2A00;box-shadow:0 14px 34px rgba(245,168,0,.28)}
.tc-empty-art .tc-ic{width:1em;height:1em}
.tc-empty h1{margin:10px 0 8px}
.tc-empty .tc-lead{margin:0 auto 16px}
.tc-empty .tc-tag{height:26px;font-size:12px;padding:0 12px}
.tc-empty-acts{margin-top:20px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}

/* 表单 / 进度 / 提示 */
.tc-sel{flex:1;min-width:0;border:0;background:transparent;font:inherit;color:inherit;outline:none;appearance:none;cursor:pointer}
.tc-prog{display:flex;align-items:center;gap:10px;margin-top:6px;font-size:12px;color:var(--ink3)}
.tc-prog-bar{flex:1;height:6px;border-radius:3px;background:#EDEFF2;overflow:hidden}
.tc-prog-bar b{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,var(--y1),var(--y3));transition:width .3s ease}
.tc-err{display:flex;gap:8px;align-items:flex-start;background:#FFF1F0;border:1px solid #FFD6D2;border-radius:12px;
 padding:11px 13px;font-size:12.5px;line-height:1.6;color:#B42318;margin:4px 0 12px}
.tc-err .tc-ic{font-size:15px;margin-top:1px}
.tc-warn{display:flex;gap:8px;align-items:flex-start;background:#FFFBEC;border:1px solid #FFE6A0;border-radius:12px;
 padding:11px 13px;font-size:12px;line-height:1.65;color:#7E5F00;margin-top:14px}
.tc-warn .tc-ic{font-size:14px;margin-top:2px}
.tc-banner{max-width:1136px;margin:10px auto 0;padding:9px 14px;border-radius:11px;font-size:12.5px;
 display:flex;align-items:center;gap:9px;line-height:1.5}
.tc-banner.err{background:#FFF1F0;border:1px solid #FFD6D2;color:#B42318}
.tc-banner.ok{background:#E9F7F0;border:1px solid #B9E6D1;color:#0B7F4F}
.tc-banner.info{background:#FFF8E0;border:1px solid #FFE6A0;color:#7A5A00}
.tc-banner .tc-btn{margin-left:auto}
.tc-banner .tc-btn + .tc-btn{margin-left:6px}
.tc-textarea{width:100%;border:1.4px solid var(--line2);border-radius:12px;padding:10px 12px;font:inherit;
 font-size:13px;line-height:1.65;color:var(--ink);background:#FCFCFD;outline:none;resize:vertical;margin-top:10px}
.tc-textarea:focus{border-color:var(--y3)}
.tc-btnrow{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}
.tc-adjust-card{padding:20px 22px;align-self:start}
.tc-role{font-size:10px;font-weight:700;color:#8A6A00;background:var(--ysoft);padding:1px 5px;border-radius:4px;margin-left:4px}
.tc-login{background:var(--white);border-radius:var(--r-xl);box-shadow:var(--sh2);padding:28px 26px;max-width:380px;
 margin:0 auto;text-align:center}
.tc-login .tc-empty-art{margin-bottom:16px}
.tc-login .tc-lead{margin-bottom:16px}
.tc-input{width:100%;height:42px;border:1.4px solid var(--line2);border-radius:11px;background:#FCFCFD;
 padding:0 12px;font:inherit;font-size:14px;color:var(--ink);outline:none;margin-bottom:10px}
.tc-input:focus{border-color:var(--y3)}
.tc-login .tc-btn{width:100%;margin-top:4px}
.tc-login .tc-meta{margin-top:12px;font-size:11.5px}
.tc-ready{background:#F7FBF8;border:1px solid #CFEBDA;border-radius:14px;padding:14px 16px;margin:6px 0 12px}
.tc-ready-t{display:flex;align-items:center;gap:7px;font-size:13.5px;font-weight:750;color:#0B7F4F}
.tc-ready-t .tc-ic{font-size:15px}
.tc-ready .tc-btn{margin-top:10px}
.tc-ready-actions{display:flex;flex-wrap:wrap;gap:8px}
.tc-chat .tc-msg .bub{white-space:normal;word-break:break-word}
.tc-dock .bx input:disabled{color:var(--ink4)}

@media (max-width:1080px){
 .tc-hero{grid-template-columns:minmax(0,1fr)}
 .tc-hero-side{min-height:220px}
 .tc-prod{grid-template-columns:repeat(3,minmax(0,1fr))}
 .tc-dests{grid-template-columns:repeat(4,minmax(0,1fr))}
 .tc-plan{grid-template-columns:minmax(0,1fr)}
 .tc-aside{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
 .tc-rb-body{grid-template-columns:minmax(0,1fr)}
 .tc-side{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
}
@media (max-width:820px){
 .tc-bar>.tc-frame{height:auto;padding-top:8px;padding-bottom:8px;flex-wrap:wrap;gap:10px}
 .tc-flow{position:static}
 .tc-search{display:none}
 .tc-nav{gap:14px;font-size:12.5px}
 .tc-prod{grid-template-columns:repeat(2,minmax(0,1fr))}
 .tc-dests{grid-template-columns:repeat(3,minmax(0,1fr))}
 .tc-conds{grid-template-columns:repeat(2,minmax(0,1fr))}
 .tc-conds .tc-btn{grid-column:1/-1}
 .tc-msg .bub{max-width:100%}
 .tc-stat{border-right:0}
 .tc-acts{display:none}
 .tc-rb-hero{height:200px}
}

/* ---------- 规划失败卡（三个入口共用） ---------- */
.tc-fail{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;
 padding:22px 20px 20px;border-radius:16px;background:var(--ysoft);border:1px solid var(--yline)}
.tc-fail-art{width:118px;height:144px;margin-bottom:2px}
.tc-fail-title{margin:0;font-size:17px;font-weight:700;color:var(--ink)}
.tc-fail-detail{margin:0;font-size:13px;line-height:1.6;color:var(--ink3);max-width:360px}
.tc-fail-acts{display:flex;gap:10px;margin-top:10px;flex-wrap:wrap;justify-content:center}
.tc-fail-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;
 clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}
.tc-fail.inline{margin-top:12px}
.tc-fail-wrap{margin-top:14px}

/* ---------- 方案确认：完整行程预览 ---------- */
.tc-plan-open{width:100%;margin-top:10px;justify-content:center}
.tc-pv-layer{position:fixed;inset:0;z-index:60}
.tc-pv-mask{position:absolute;inset:0;background:rgba(17,24,39,.45);backdrop-filter:blur(2px)}
.tc-pv-sheet{position:absolute;inset:24px;overflow-y:auto;overscroll-behavior:contain;
 background:var(--bg);border-radius:18px;box-shadow:0 24px 70px rgba(15,23,42,.28)}
.tc-pv-sheet .tc-rb-hero{border-radius:18px 18px 0 0}
.tc-pv-sheet .tc-acts{align-items:center;gap:10px}
.tc-pv-sheet .tc-acts .tc-tag{margin-right:2px}
@media (max-width:900px){.tc-pv-sheet{inset:10px}}
`

    const P = {
      search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/>',
      compass: '<circle cx="12" cy="12" r="9"/><path d="m14.6 9.4-1.7 3.7-3.5 1.5 1.7-3.7z"/>',
      sparkle: '<path d="M12 3.5 13.7 9 19 10.5 13.7 12 12 17.5 10.3 12 5 10.5 10.3 9z"/><path d="M18.5 15.5 19.2 18l2.3.7-2.3.7-.7 2.4-.7-2.4-2.3-.7 2.3-.7z"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
      users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 11.5a3 3 0 0 0 0-6"/><path d="M17.6 20c0-2.6-.9-4.4-2.6-5.5"/>',
      wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1.2"/>',
      pin: '<path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
      plane: '<path d="m21 3-8.4 18-2.1-6.6L3.9 12z"/>',
      hotel: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M8 8V5.5h8V8M4 14h16"/>',
      car: '<path d="M4 16h16"/><path d="m5.5 16 1.5-5.2h10L18.5 16"/><circle cx="8" cy="18.4" r="1.5"/><circle cx="16" cy="18.4" r="1.5"/>',
      ticket: '<path d="M4 8.2A2.2 2.2 0 0 1 6.2 6h11.6A2.2 2.2 0 0 1 20 8.2a2.2 2.2 0 0 0 0 4.4v1.2a2.2 2.2 0 0 0 0 4.4A2.2 2.2 0 0 1 17.8 20H6.2A2.2 2.2 0 0 1 4 17.8V8.2z"/><path d="M9.5 9v6" stroke-dasharray="2 2"/>',
      map: '<path d="M9 3 4 5v16l5-2 6 2 5-2V3l-5 2-6-2z"/><path d="M9 3v16M15 5v16"/>',
      share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.3 10.8 7.4-4M8.3 13.2l7.4 4"/>',
      download: '<path d="M12 3.5v12M6.5 10.5 12 16l5.5-5.5"/><path d="M4 20h16"/>',
      chevdown: '<path d="m6 9.5 6 6 6-6"/>',
      chevright: '<path d="m9 6 6 6-6 6"/>',
      arrowleft: '<path d="m14 6-6 6 6 6"/>',
      check: '<path d="m4.5 12.5 5 5L20 7"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.4l3.8 2.3"/>',
      heart: '<path d="M12 20s-7-4.6-7-9.4A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.6c0 4.8-7 9.4-7 9.4z"/>',
      star: '<path d="m12 3.6 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 10.1l6.1-.9z"/>',
      qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h.01"/>',
      link: '<path d="M10.5 13.5a3.8 3.8 0 0 0 5.4 0l2.4-2.4a3.8 3.8 0 0 0-5.4-5.4L11.5 7"/><path d="M13.5 10.5a3.8 3.8 0 0 0-5.4 0L5.7 12.9a3.8 3.8 0 0 0 5.4 5.4l1.4-1.4"/>',
      wand: '<path d="M15 3.5 16.2 8l4.3 1.2-4.3 1.2L15 15l-1.2-4.6L9.5 9.2 13.8 8z"/><path d="m4 20 6.5-6.5"/>',
      route: '<circle cx="6" cy="18" r="2.6"/><circle cx="18" cy="6" r="2.6"/><path d="M6 15.4V9.6A3.6 3.6 0 0 1 9.6 6H15"/>',
      camera: '<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.6"/><path d="m9 7 1.2-2.4h3.6L15 7"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4 5.2 18.8"/>',
      shield: '<path d="M12 3.2 19 6v6.2c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V6z"/><path d="m9 12 2.2 2.2L15.4 10"/>',
      file: '<path d="M6 3.5h8l4.5 4.5v12.5H6z"/><path d="M14 3.5V8h4.5"/>',
      message: '<path d="M4 5.5h16v10.8H9.4L4 20z"/>',
      bell: '<path d="M12 3.4a5 5 0 0 1 5 5v4l2 3H5l2-3v-4a5 5 0 0 1 5-5z"/><path d="M10 18.4a2 2 0 0 0 4 0"/>',
      cup: '<path d="M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 9.5h2a2.2 2.2 0 0 1 0 4.4h-2"/>',
      utensils: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10"/><path d="M16 3c-1.5 1.5-2 3.5-2 5.5 0 1.5 1 2.5 2 2.5V21h0V3z"/>',
      alert: '<path d="M12 4 2.8 20h18.4z"/><path d="M12 9.5v5M12 17.4h.01"/>',
      refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4.5V10h-5.4"/>',
      moon: '<path d="M20 14.5A8.2 8.2 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
      city: '<path d="M4 20V9l5-2v13M9 20V13l5-2v9M14 20V8l6 2v10"/><path d="M4 20h16"/>',
      leaf: '<path d="M5 19c0-8 5.5-13 14-13 0 8.5-5 13-13 13z"/><path d="M5 19c2.5-4 5.5-6.5 9-8"/>',
      bed: '<path d="M3 18v-8h13a4 4 0 0 1 4 4v4"/><path d="M3 14h17M6.5 10V8h4v2"/>',
      road: '<path d="M8 21 10.5 3M16 21 13.5 3"/><path d="M12 6v2M12 11v2M12 16v2"/>',
      user: '<circle cx="12" cy="8" r="3.8"/><path d="M5 20.6c0-3.7 3.1-6.6 7-6.6s7 2.9 7 6.6"/>',
      phone: '<rect x="6.6" y="2.6" width="10.8" height="18.8" rx="3"/><path d="M10.6 18.7h2.8"/>',
      idcard: '<rect x="2.8" y="5" width="18.4" height="14" rx="2.6"/><circle cx="8.4" cy="11" r="2.1"/><path d="M5.4 16.2c0-1.7 1.4-2.9 3-2.9s3 1.2 3 2.9M14 10h4M14 13.4h3"/>',
      logout: '<path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H14"/><path d="M17 8.5 20.5 12 17 15.5M20 12h-8"/>',
      gift: '<rect x="3.4" y="9" width="17.2" height="11.6" rx="2"/><path d="M2.6 9h18.8v3.2H2.6zM12 9v11.4"/><path d="M12 9c-3.6 0-5-1-5-2.6A2 2 0 0 1 9 4.4C10.8 4.4 12 9 12 9zM12 9c3.6 0 5-1 5-2.6a2 2 0 0 0-2-2c-1.8 0-3 4.6-3 4.6z"/>',
      edit: '<path d="M4.5 19.5h4L19 9l-4-4L4.5 15.5z"/><path d="m14 6 4 4"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      close: '<path d="m6 6 12 12M18 6 6 18"/>'
    }

    function ic(name) {
      return '<span class="tc-ic"><svg viewBox="0 0 24 24">' + (P[name] || '') + '</svg></span>'
    }

    /* ---------- 程序化封面插画 ---------- */
    const PAL = {
      1: { sky: ['#FFE7C4', '#FFC299'], sun: '#FFAE5C', far: '#E9CBE8', mid: '#B990D3', near: '#7B5EA8', water: '#C4A7DF', wf: '#F2DFEF' },
      2: { sky: ['#E9F6F2', '#C0E2D9'], sun: '#FFE9A8', far: '#BCDBD5', mid: '#8CC0B7', near: '#4E8B84', water: '#ABD4CD', wf: '#E1F1ED' },
      3: { sky: ['#DFF0FF', '#B2D7FF'], sun: '#FFF3BC', far: '#AECBF0', mid: '#7FA9DE', near: '#3E6DAC', water: '#A2C9F2', wf: '#E4F1FF' },
      4: { sky: ['#FFF0D8', '#FFD099'], sun: '#FF9F45', far: '#EACBA1', mid: '#C8985F', near: '#8A6240', water: '#F0D5B0', wf: '#FFE9CE' },
      5: { sky: ['#EDF8E5', '#C6E9BA'], sun: '#FFE47A', far: '#ADD5A3', mid: '#7DB671', near: '#4C8747', water: '#A9D29A', wf: '#E2F4D9' },
      6: { sky: ['#FEEADA', '#F6C9AB'], sun: '#FFB27A', far: '#E7B99B', mid: '#C58F6C', near: '#8A6248', water: '#E8C1A3', wf: '#FCE6D3' },
      7: { sky: ['#FFEDCB', '#F7C68C'], sun: '#FF9A3C', far: '#E0B07C', mid: '#B07C48', near: '#75502C', water: '#E5C293', wf: '#FFF1D9' }
    }
    const SCENES = {
      chengdu: ['mountain', 2], sanya: ['coast', 3], dali: ['lake', 1], yili: ['forest', 5],
      qinghai: ['lake', 3], lijiang: ['town', 6], xinjiang: ['mountain', 4], banner: ['mountain', 3],
      hero: ['mountain', 3], chengdu2: ['mountain', 5], shanghai: ['town', 1], me: ['mountain', 7]
    }
    let sceneUid = 0

    function ridge(w, h, base, amp, freq, seed, waves) {
      const yAt = (x) => {
        let v = 0
        for (let k = 0; k < waves; k += 1) v += Math.sin(x * freq * (1 + k * 1.9) + seed * (k + 1) * 1.6) / (k + 1)
        return base - v * amp
      }
      const step = Math.max(6, w / 90)
      const pts = []
      for (let x = -40; x <= w + 40; x += step) pts.push([x, yAt(x)])
      let d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1)
      for (let i = 1; i < pts.length; i += 1) d += 'L' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1)
      return { yAt, d: d + 'L' + (w + 40) + ' ' + h + 'L-40 ' + h + 'Z' }
    }

    function scene(kind, pal, seed, w, h) {
      const p = PAL[pal] || PAL[2]
      const f = 400 / w
      const u = Math.min(w, h)
      const uid = (sceneUid += 1)
      const skyId = 'tcsk' + uid
      const watId = 'tcwt' + uid
      let o = '<defs><linearGradient id="' + skyId + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + p.sky[0] + '"/><stop offset="1" stop-color="' + p.sky[1] + '"/></linearGradient>' +
        '<linearGradient id="' + watId + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + p.water + '"/><stop offset="1" stop-color="' + p.wf + '"/></linearGradient></defs>'
      o += '<rect width="' + w + '" height="' + h + '" fill="url(#' + skyId + ')"/>'

      const sx = w * (0.2 + (seed % 4) * 0.13)
      const sy = h * 0.22
      const sr = u * 0.085
      o += '<circle cx="' + sx + '" cy="' + sy + '" r="' + (sr * 1.9).toFixed(1) + '" fill="' + p.sun + '" opacity=".14"/>'
      o += '<circle cx="' + sx + '" cy="' + sy + '" r="' + sr.toFixed(1) + '" fill="' + p.sun + '" opacity=".82"/>'
      o += '<g fill="#fff" opacity=".5"><ellipse cx="' + (w * 0.76) + '" cy="' + (h * 0.15) + '" rx="' + (w * 0.09) + '" ry="' + (h * 0.022) + '"/>' +
        '<ellipse cx="' + (w * 0.68) + '" cy="' + (h * 0.12) + '" rx="' + (w * 0.05) + '" ry="' + (h * 0.018) + '"/>' +
        '<ellipse cx="' + (w * 0.3) + '" cy="' + (h * 0.09) + '" rx="' + (w * 0.07) + '" ry="' + (h * 0.018) + '"/></g>'

      if (kind === 'coast') {
        o += '<path d="' + ridge(w, h, h * 0.5, h * 0.05, 0.006 * f, seed + 2, 3).d + '" fill="' + p.far + '"/>'
        o += '<rect y="' + (h * 0.53) + '" width="' + w + '" height="' + (h * 0.47) + '" fill="url(#' + watId + ')"/>'
        o += '<rect y="' + (h * 0.53) + '" width="' + w + '" height="2" fill="#fff" opacity=".4"/>'
        for (let i = 0; i < 6; i += 1) {
          o += '<rect x="' + (w * (0.05 + i * 0.16)) + '" y="' + (h * (0.62 + (i % 3) * 0.09)) + '" width="' +
            (w * (0.05 + i * 0.012)) + '" height="2" rx="1" fill="#fff" opacity=".38"/>'
        }
        o += '<path d="M' + (w * 0.74) + ' ' + (h * 0.53) + 'q' + (w * 0.05) + ' ' + (-h * 0.05) + ' ' + (w * 0.11) + ' 0z" fill="' + p.mid + '" opacity=".55"/>'
        o += '<g stroke="#fff" stroke-width="1.8" fill="none" opacity=".75"><path d="M' + (w * 0.24) + ' ' + (h * 0.3) +
          'q' + (w * 0.018) + ' ' + (-h * 0.016) + ' ' + (w * 0.036) + ' 0"/><path d="M' + (w * 0.31) + ' ' + (h * 0.25) +
          'q' + (w * 0.014) + ' ' + (-h * 0.013) + ' ' + (w * 0.028) + ' 0"/></g>'
      } else if (kind === 'mountain') {
        const far = ridge(w, h, h * 0.5, h * 0.11, 0.012 * f, seed, 3)
        o += '<path d="' + far.d + '" fill="' + p.far + '"/>'
        for (let n = 0; n < 5; n += 1) {
          const cx0 = w * (0.08 + n * 0.21)
          const py0 = far.yAt(cx0)
          const ww = w * 0.055
          o += '<path d="M' + (cx0 - ww) + ' ' + (py0 + h * 0.045) + 'L' + cx0 + ' ' + py0 + 'L' + (cx0 + ww) + ' ' + (py0 + h * 0.045) +
            'L' + (cx0 + ww * 0.35) + ' ' + (py0 + h * 0.03) + 'L' + cx0 + ' ' + (py0 + h * 0.042) + 'L' + (cx0 - ww * 0.4) + ' ' + (py0 + h * 0.028) +
            'Z" fill="#fff" opacity=".85"/>'
        }
        o += '<path d="' + ridge(w, h, h * 0.585, h * 0.085, 0.017 * f, seed + 3.1, 3).d + '" fill="' + p.mid + '"/>'
        o += '<path d="' + ridge(w, h, h * 0.7, h * 0.06, 0.024 * f, seed + 5.7, 3).d + '" fill="' + p.near + '"/>'
      } else if (kind === 'lake') {
        o += '<path d="' + ridge(w, h, h * 0.47, h * 0.1, 0.013 * f, seed, 3).d + '" fill="' + p.far + '"/>'
        o += '<path d="' + ridge(w, h, h * 0.56, h * 0.06, 0.02 * f, seed + 2.4, 3).d + '" fill="' + p.mid + '"/>'
        o += '<rect y="' + (h * 0.62) + '" width="' + w + '" height="' + (h * 0.38) + '" fill="url(#' + watId + ')"/>'
        o += '<rect y="' + (h * 0.62) + '" width="' + w + '" height="2.5" fill="#fff" opacity=".38"/>'
        o += '<g fill="' + p.wf + '" opacity=".5"><rect x="' + (w * 0.1) + '" y="' + (h * 0.7) + '" width="' + (w * 0.22) + '" height="2.4" rx="1.2"/>' +
          '<rect x="' + (w * 0.46) + '" y="' + (h * 0.76) + '" width="' + (w * 0.3) + '" height="2.4" rx="1.2"/>' +
          '<rect x="' + (w * 0.24) + '" y="' + (h * 0.85) + '" width="' + (w * 0.16) + '" height="2.4" rx="1.2"/></g>'
        const bx = w * 0.66
        const by = h * 0.7
        const bh = h * 0.09
        o += '<g><path d="M' + bx + ' ' + by + 'h' + (w * 0.07) + 'l' + (-w * 0.012) + ' ' + (h * 0.03) + 'h' + (-w * 0.046) + 'z" fill="#FBF6EC"/>' +
          '<path d="M' + (bx + w * 0.022) + ' ' + by + 'v' + (-bh) + 'l' + (w * 0.028) + ' ' + bh + 'z" fill="#fff" opacity=".95"/></g>'
      } else if (kind === 'town') {
        o += '<path d="' + ridge(w, h, h * 0.46, h * 0.06, 0.01 * f, seed + 1, 3).d + '" fill="' + p.far + '"/>'
        o += '<path d="' + ridge(w, h, h * 0.55, h * 0.04, 0.016 * f, seed + 4, 3).d + '" fill="' + p.mid + '"/>'
        const rows = [
          { y: 0.6, col: p.mid, op: 0.9, n: 5, wd: 0.15 },
          { y: 0.74, col: p.near, op: 0.92, n: 4, wd: 0.2 },
          { y: 0.9, col: p.near, op: 1, n: 3, wd: 0.28 }
        ]
        rows.forEach((r, ri) => {
          for (let j = 0; j < r.n; j += 1) {
            const hw = w * r.wd
            const hx = w * (j * (1 / r.n)) + (ri % 2 ? w * 0.04 : 0)
            const ry = h * r.y
            const rh = h * 0.12
            o += '<g opacity="' + r.op + '">' +
              '<path d="M' + hx + ' ' + ry + 'l' + (hw / 2) + ' ' + (-rh * 0.62) + 'l' + (hw / 2) + ' ' + (rh * 0.62) + 'z" fill="' + r.col + '"/>' +
              '<rect x="' + hx + '" y="' + ry + '" width="' + hw + '" height="' + (rh * 0.9) + '" fill="' + r.col + '"/>' +
              '<g fill="#FFE9AE" opacity=".85">' +
              '<rect x="' + (hx + hw * 0.24) + '" y="' + (ry + rh * 0.26) + '" width="' + (hw * 0.14) + '" height="' + (rh * 0.2) + '" rx="1"/>' +
              '<rect x="' + (hx + hw * 0.58) + '" y="' + (ry + rh * 0.26) + '" width="' + (hw * 0.14) + '" height="' + (rh * 0.2) + '" rx="1"/></g></g>'
          }
        })
      } else {
        o += '<path d="' + ridge(w, h, h * 0.49, h * 0.09, 0.014 * f, seed, 3).d + '" fill="' + p.far + '"/>'
        o += '<path d="' + ridge(w, h, h * 0.59, h * 0.06, 0.019 * f, seed + 2.8, 3).d + '" fill="' + p.mid + '"/>'
        const tn = Math.round(w / 20)
        for (let t = 0; t < tn; t += 1) {
          const tx2 = (t + 0.5) * (w / tn)
          const th2 = h * (0.13 + (t % 4) * 0.035)
          const ty2 = h * (0.72 + (t % 3) * 0.03)
          o += '<path d="M' + tx2 + ' ' + ty2 + 'l' + (w / tn * 0.42) + ' ' + (-th2) + ' ' + (w / tn * 0.42) + ' ' + th2 +
            'z" fill="' + (t % 2 ? p.near : p.mid) + '" opacity=".95"/>'
        }
        o += '<rect y="' + (h * 0.88) + '" width="' + w + '" height="' + (h * 0.12) + '" fill="' + p.near + '" opacity=".35"/>'
      }
      return o
    }

    function art(name, w, h) {
      const cfg = SCENES[name] || ['mountain', 2]
      const seed = (name.charCodeAt(0) % 7) + 1
      return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice">' + scene(cfg[0], cfg[1], seed, w, h) + '</svg>'
    }

    /* ===================== 旅游服务 API ===================== */

export { CSS, P, ic, PAL, SCENES, art }
