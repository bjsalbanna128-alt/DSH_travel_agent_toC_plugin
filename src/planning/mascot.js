/** 规划舞台吉祥物：概念稿 assets/mascot.js 的 plan 姿态移植（仅此一态）。
 *  SVG 与 keyframes 全部限定 .tcm- 前缀；构建后随插件分发，不依赖设计稿目录或外网。
 *  MASCOT_SVG 是模块级常量：一次规划内字符串不变，React 不会重置 innerHTML，动画连贯。 */

const MASCOT_SVG =
  '<svg class="tcm-svg" viewBox="0 -36 120 168" width="128" height="179" aria-hidden="true" focusable="false">' +
  '<defs><linearGradient id="tcm-grad" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="#FFD84D"/><stop offset=".55" stop-color="#FFC300"/><stop offset="1" stop-color="#F5A800"/></linearGradient></defs>' +
  '<ellipse class="tcm-shadow" cx="60" cy="124" rx="24" ry="5" fill="#171A1F" opacity=".18"/>' +
  '<g class="tcm-jump"><g class="tcm-squash">' +
  '<g class="tcm-armL"><rect x="16" y="62" width="10" height="20" rx="5" fill="#F5A800"/></g>' +
  '<g class="tcm-armR"><rect x="94" y="62" width="10" height="20" rx="5" fill="#F5A800"/></g>' +
  '<rect x="42" y="102" width="12" height="11" rx="5.5" fill="#E8940A"/>' +
  '<rect x="66" y="102" width="12" height="11" rx="5.5" fill="#E8940A"/>' +
  '<rect x="28" y="36" width="64" height="68" rx="22" fill="url(#tcm-grad)"/>' +
  '<g class="tcm-ant"><path d="M60 36V24" stroke="#3A2A00" stroke-width="2.6" stroke-linecap="round"/>' +
  '<g class="tcm-needle"><path d="M60 8l5 10-5 10-5-10z" fill="#3A2A00"/><circle cx="60" cy="18" r="1.7" fill="#FFD84D"/></g></g>' +
  '<ellipse cx="48" cy="64" rx="4.2" ry="5" fill="#3A2A00"/><ellipse cx="72" cy="64" rx="4.2" ry="5" fill="#3A2A00"/>' +
  '<circle cx="40" cy="74" r="4" fill="#FF9F45" opacity=".45"/><circle cx="80" cy="74" r="4" fill="#FF9F45" opacity=".45"/>' +
  '<path d="M54 76q6 5 12 0" fill="none" stroke="#3A2A00" stroke-width="2.4" stroke-linecap="round"/>' +
  '<g opacity=".9"><circle cx="60" cy="90" r="8" fill="none" stroke="#3A2A00" stroke-width="2"/><path d="m63.4 86.6-1.5 3.3-3.3 1.5 1.5-3.3z" fill="#3A2A00"/></g>' +
  '</g></g></svg>'

const MASCOT_CSS = '' +
  '.tcm-svg{display:block;overflow:visible}' +
  '.tcm-jump,.tcm-squash,.tcm-shadow,.tcm-armL,.tcm-armR,.tcm-ant,.tcm-needle{transform-box:fill-box}' +
  '.tcm-squash,.tcm-jump{transform-origin:50% 100%}' +
  '.tcm-shadow{transform-origin:50% 50%}' +
  '.tcm-armL,.tcm-armR{transform-origin:50% 0%}' +
  '.tcm-ant{transform-origin:50% 100%}' +
  '.tcm-needle{transform-origin:50% 50%}' +
  '.tcm-jump{animation:tcm-jump 1.15s cubic-bezier(.36,.07,.19,.97) infinite}' +
  '.tcm-squash{animation:tcm-squash 1.15s infinite}' +
  '.tcm-shadow{animation:tcm-shadow 1.15s infinite}' +
  '.tcm-armL{animation:tcm-flapL 1.15s infinite}' +
  '.tcm-armR{animation:tcm-flapR 1.15s infinite}' +
  '.tcm-needle{animation:tcm-spin 1s linear infinite}' +
  '@keyframes tcm-jump{0%,100%{transform:translateY(0)}12%{transform:translateY(2px)}40%,55%{transform:translateY(-30px)}82%{transform:translateY(0)}}' +
  '@keyframes tcm-squash{0%,100%{transform:scale(1.1,.86)}12%{transform:scale(1.12,.84)}26%{transform:scale(.9,1.12)}40%,55%{transform:scale(1,1)}70%{transform:scale(.94,1.06)}84%{transform:scale(1.14,.82)}92%{transform:scale(1.04,.94)}}' +
  '@keyframes tcm-shadow{0%,100%{transform:scale(1);opacity:.18}40%,55%{transform:scale(.55);opacity:.08}84%{transform:scale(1.12);opacity:.22}}' +
  '@keyframes tcm-flapL{0%,100%{transform:rotate(8deg)}40%,55%{transform:rotate(150deg)}84%{transform:rotate(24deg)}}' +
  '@keyframes tcm-flapR{0%,100%{transform:rotate(-8deg)}40%,55%{transform:rotate(-150deg)}84%{transform:rotate(-24deg)}}' +
  '@keyframes tcm-spin{to{transform:rotate(360deg)}}' +
  '.tcp-mascot.off .tcm-svg *{animation:none!important}' +
  '@media (prefers-reduced-motion:reduce){.tcm-svg *{animation:none!important}}'


/** 失败姿态（概念稿 dizzy 移植）：瘫坐轻晃、天线垂下、叉眼、沮丧嘴、额边滴汗。
 *  样式全部限定 .tcf- 前缀，随规划视图注入。 */
const MASCOT_FAIL_SVG =
  '<svg class="tcf-svg" viewBox="0 -6 120 146" width="118" height="144" aria-hidden="true" focusable="false">' +
  '<defs><linearGradient id="tcf-grad" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="#FFD84D"/><stop offset=".55" stop-color="#FFC300"/><stop offset="1" stop-color="#F5A800"/></linearGradient></defs>' +
  '<ellipse class="tcf-shadow" cx="60" cy="128" rx="28" ry="5" fill="#171A1F" opacity=".2"/>' +
  '<g class="tcf-wobble"><g class="tcf-squash">' +
  '<rect x="16" y="84" width="10" height="18" rx="5" fill="#F5A800" transform="rotate(16 21 93)"/>' +
  '<rect x="94" y="84" width="10" height="18" rx="5" fill="#F5A800" transform="rotate(-16 99 93)"/>' +
  '<rect x="38" y="104" width="14" height="12" rx="6" fill="#E8940A"/>' +
  '<rect x="68" y="104" width="14" height="12" rx="6" fill="#E8940A"/>' +
  '<rect x="28" y="38" width="64" height="68" rx="22" fill="url(#tcf-grad)"/>' +
  '<g class="tcf-ant"><path d="M60 38V26" stroke="#3A2A00" stroke-width="2.6" stroke-linecap="round"/>' +
  '<path d="M60 26l6-8-2 9z" fill="#3A2A00"/></g>' +
  '<g stroke="#3A2A00" stroke-width="2.4" stroke-linecap="round">' +
  '<path d="m44 60 8 8M52 60l-8 8"/><path d="m68 60 8 8M76 60l-8 8"/></g>' +
  '<path d="M52 80q4-3 8 0t8 0" fill="none" stroke="#3A2A00" stroke-width="2.2" stroke-linecap="round"/>' +
  '<path class="tcf-sweat" d="M92 48q5 7 0 10q-5-3 0-10z" fill="#7FB6E8"/>' +
  '</g></g></svg>'

const MASCOT_FAIL_CSS = '' +
  '.tcf-svg{display:block;overflow:visible;margin:0 auto}' +
  '.tcf-wobble,.tcf-squash,.tcf-shadow,.tcf-ant,.tcf-sweat{transform-box:fill-box}' +
  '.tcf-wobble{transform-origin:50% 100%;animation:tcf-wobble 2.4s ease-in-out infinite}' +
  '.tcf-squash{transform-origin:50% 100%;transform:scale(1.08,.88)}' +
  '.tcf-ant{transform-origin:50% 100%;transform:rotate(38deg)}' +
  '.tcf-sweat{transform-origin:50% 0%;animation:tcf-sweat 1.6s ease-in infinite}' +
  '@keyframes tcf-wobble{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}' +
  '@keyframes tcf-sweat{0%{transform:translateY(0);opacity:0}25%{opacity:1}80%,100%{transform:translateY(14px);opacity:0}}' +
  '@media (prefers-reduced-motion:reduce){.tcf-svg *{animation:none!important}}'

export { MASCOT_SVG, MASCOT_CSS, MASCOT_FAIL_SVG, MASCOT_FAIL_CSS }