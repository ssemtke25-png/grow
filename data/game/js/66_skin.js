// ════════════════════════════════════════════════════════════════
// 66. 화면 옷 (1.0) — 「나무 간판」 중심 + 도시 건설 뼈대 + 단청 포인트
//   이모지 대신 한 그림체 아이콘 · 나무 판 위 띠 · 양피지 정보 창 · 둥근 나무 단추 · 건물 카드는 3D 모형 사진
//   왼쪽 아래 동그란 미니맵(누르면 그곳으로) · 주·상·공 수요 막대(누르면 구역 메뉴)
//   글꼴 : 배민 주아체 · 고운돋움 (둘 다 SIL OFL · data/game/fonts)
// ════════════════════════════════════════════════════════════════
const SK_I={"road": "<path class=\"a\" d=\"M11 4h10l6 24H5z\"/><path class=\"w\" d=\"M15 7h2v4h-2zM15 14h2v5h-2zM15 22h2v5h-2z\"/><path class=\"k\" d=\"M11 4h10l6 24H5z\"/>", "zone": "<rect class=\"b\" x=\"4\" y=\"4\" width=\"11\" height=\"11\"/><rect class=\"a\" x=\"17\" y=\"4\" width=\"11\" height=\"11\"/><rect class=\"a\" x=\"4\" y=\"17\" width=\"11\" height=\"11\"/><rect class=\"b\" x=\"17\" y=\"17\" width=\"11\" height=\"11\"/><path class=\"k\" d=\"M4 4h24v24H4zM16 4v24M4 16h24\"/>", "home": "<path class=\"a\" d=\"M4 15L16 5l12 10z\"/><path class=\"w\" d=\"M7 15h18v13H7z\"/><path class=\"b\" d=\"M14 20h4v8h-4z\"/><path class=\"k\" d=\"M4 15L16 5l12 10M7 15v13h18V15M14 28v-8h4v8\"/>", "shop": "<path class=\"w\" d=\"M6 14h20v14H6z\"/><path class=\"a\" d=\"M4 8h24l-2 6H6z\"/><path class=\"b\" d=\"M9 18h6v6H9z\"/><path class=\"k\" d=\"M4 8h24l-2 6H6zM6 14v14h20V14M18 28v-8h5v8M9 18h6v6H9z\"/><path class=\"k\" d=\"M5 4h22v4\"/>", "work": "<path class=\"w\" d=\"M4 28V14l7 4v-4l7 4v-4l7 4V6h3v22z\"/><path class=\"b\" d=\"M25 6h3v4h-3z\"/><path class=\"a\" d=\"M8 22h3v3H8zM14 22h3v3h-3zM20 22h3v3h-3z\"/><path class=\"k\" d=\"M4 28V14l7 4v-4l7 4v-4l7 4V6h3v22z\"/>", "trans": "<rect class=\"a\" x=\"5\" y=\"6\" width=\"22\" height=\"18\" rx=\"3\"/><path class=\"w\" d=\"M8 9h16v7H8z\"/><circle class=\"b\" cx=\"10\" cy=\"20\" r=\"1.6\"/><circle class=\"b\" cx=\"22\" cy=\"20\" r=\"1.6\"/><path class=\"k\" d=\"M8 24v3M24 24v3\"/><rect class=\"k\" x=\"5\" y=\"6\" width=\"22\" height=\"18\" rx=\"3\"/>", "pub": "<path class=\"a\" d=\"M4 11L16 4l12 7z\"/><path class=\"w\" d=\"M6 11h20v15H6z\"/><path class=\"b\" d=\"M9 13h2v11H9zM15 13h2v11h-2zM21 13h2v11h-2z\"/><path class=\"k\" d=\"M4 11L16 4l12 7zM6 11v15M26 11v15M3 28h26\"/>", "edu": "<path class=\"w\" d=\"M5 14h22v14H5z\"/><path class=\"a\" d=\"M3 14l13-8 13 8z\"/><path class=\"b\" d=\"M14 20h4v8h-4zM8 18h3v3H8zM21 18h3v3h-3z\"/><path class=\"k\" d=\"M3 14l13-8 13 8M5 14v14h22V14\"/><path class=\"k\" d=\"M16 6V2h4\"/>", "farm": "<path class=\"b\" d=\"M16 28V12\"/><path class=\"a\" d=\"M16 14c-6 0-9-4-9-8 5 0 9 3 9 8zM16 18c6 0 9-4 9-8-5 0-9 3-9 8zM16 23c-5 0-8-3-8-7 4 0 8 3 8 7z\"/><path class=\"k\" d=\"M16 28V8M16 14c-6 0-9-4-9-8 5 0 9 3 9 8zM16 18c6 0 9-4 9-8-5 0-9 3-9 8zM16 23c-5 0-8-3-8-7 4 0 8 3 8 7z\"/>", "fun": "<circle class=\"a\" cx=\"16\" cy=\"12\" r=\"9\"/><path class=\"b\" d=\"M14 20h4v8h-4z\"/><path class=\"k\" d=\"M16 21v7M10 28h12\"/><circle class=\"k\" cx=\"16\" cy=\"12\" r=\"9\"/>", "deco": "<circle class=\"a\" cx=\"16\" cy=\"9\" r=\"4.5\"/><circle class=\"a\" cx=\"9\" cy=\"14\" r=\"4.5\"/><circle class=\"a\" cx=\"23\" cy=\"14\" r=\"4.5\"/><circle class=\"a\" cx=\"11.5\" cy=\"21\" r=\"4.5\"/><circle class=\"a\" cx=\"20.5\" cy=\"21\" r=\"4.5\"/><circle class=\"b\" cx=\"16\" cy=\"15.5\" r=\"3.5\"/><path class=\"k\" d=\"M16 15.5m-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0\"/>", "land": "<path class=\"a\" d=\"M2 12c5 1 9-3 14-6 5 3 9 7 14 6l-3 4H5z\"/><path class=\"w\" d=\"M7 16h18v12H7z\"/><path class=\"b\" d=\"M10 18h3v10h-3zM19 18h3v10h-3z\"/><path class=\"k\" d=\"M2 12c5 1 9-3 14-6 5 3 9 7 14 6l-3 4H5zM7 16v12h18V16M4 28h24\"/>", "town": "<path class=\"w\" d=\"M3 28V16h7v12zM11 28V8h10v20zM22 28V13h7v15z\"/><path class=\"a\" d=\"M13 11h2v3h-2zM17 11h2v3h-2zM13 17h2v3h-2zM17 17h2v3h-2zM5 19h3v2H5zM24 16h3v2h-3z\"/><path class=\"b\" d=\"M14 23h4v5h-4z\"/><path class=\"k\" d=\"M3 28V16h7M11 28V8h10v20M22 28V13h7v15M2 28h28\"/>", "pop": "<circle class=\"a\" cx=\"11\" cy=\"10\" r=\"4.5\"/><circle class=\"b\" cx=\"22\" cy=\"12\" r=\"3.8\"/><path class=\"a\" d=\"M3 27c0-6 4-10 8-10s8 4 8 10z\"/><path class=\"b\" d=\"M17 27c0-5 2-8 5-8s7 3 7 8z\"/><path class=\"k\" d=\"M11 10m-4.5 0a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M3 27c0-6 4-10 8-10s8 4 8 10z\"/>", "job": "<rect class=\"a\" x=\"4\" y=\"10\" width=\"24\" height=\"17\" rx=\"2\"/><path class=\"b\" d=\"M4 16h24v3H4z\"/><path class=\"k\" d=\"M12 10V6h8v4\"/><rect class=\"k\" x=\"4\" y=\"10\" width=\"24\" height=\"17\" rx=\"2\"/>", "smile": "<circle class=\"a\" cx=\"16\" cy=\"16\" r=\"12\"/><circle class=\"w\" cx=\"12\" cy=\"13\" r=\"1.8\"/><circle class=\"w\" cx=\"20\" cy=\"13\" r=\"1.8\"/><path class=\"k\" d=\"M10 19c3 4 9 4 12 0\"/><circle class=\"k\" cx=\"16\" cy=\"16\" r=\"12\"/>", "sun": "<circle class=\"a\" cx=\"16\" cy=\"16\" r=\"6.5\"/><path class=\"k\" d=\"M16 3v4M16 25v4M3 16h4M25 16h4M7 7l3 3M22 22l3 3M7 25l3-3M22 10l3-3\"/><circle class=\"k\" cx=\"16\" cy=\"16\" r=\"6.5\"/>", "wants": "<path class=\"a\" d=\"M5 13h5l10-6v18l-10-6H5z\"/><path class=\"b\" d=\"M8 19l2 7h3l-1-7z\"/><path class=\"k\" d=\"M5 13h5l10-6v18l-10-6H5zM24 12c2 2 2 6 0 8M27 9c4 4 4 10 0 14\"/>", "follow": "<circle class=\"a\" cx=\"16\" cy=\"9\" r=\"5\"/><path class=\"b\" d=\"M8 28c0-7 3-11 8-11s8 4 8 11z\"/><path class=\"k\" d=\"M16 9m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0M8 28c0-7 3-11 8-11s8 4 8 11\"/>", "tour": "<rect class=\"a\" x=\"3\" y=\"9\" width=\"19\" height=\"15\" rx=\"2\"/><path class=\"b\" d=\"M22 14l7-4v12l-7-4z\"/><circle class=\"w\" cx=\"12.5\" cy=\"16.5\" r=\"4\"/><path class=\"k\" d=\"M22 14l7-4v12l-7-4\"/><rect class=\"k\" x=\"3\" y=\"9\" width=\"19\" height=\"15\" rx=\"2\"/>", "news": "<rect class=\"a\" x=\"4\" y=\"6\" width=\"24\" height=\"18\" rx=\"2\"/><path class=\"w\" d=\"M7 9h18v12H7z\"/><path class=\"b\" d=\"M9 11h8v4H9z\"/><path class=\"k\" d=\"M11 28h10M16 24v4M19 11h4M19 14h4M9 18h14\"/><rect class=\"k\" x=\"4\" y=\"6\" width=\"24\" height=\"18\" rx=\"2\"/>", "move": "<path class=\"a\" d=\"M16 3l4 5h-3v6h6v-3l5 5-5 5v-3h-6v6h3l-4 5-4-5h3v-6H9v3l-5-5 5-5v3h6V8h-3z\"/><path class=\"k\" d=\"M16 3l4 5h-3v6h6v-3l5 5-5 5v-3h-6v6h3l-4 5-4-5h3v-6H9v3l-5-5 5-5v3h6V8h-3z\"/>", "dig": "<path class=\"a\" d=\"M4 20h15v5H4z\"/><path class=\"b\" d=\"M19 16h5l3 4v5h-8z\"/><circle class=\"w\" cx=\"8\" cy=\"26\" r=\"2.5\"/><circle class=\"w\" cx=\"22\" cy=\"26\" r=\"2.5\"/><path class=\"k\" d=\"M4 20h15v5H4zM19 16h5l3 4v5h-8zM7 20l-2-8 8-4 4 4\"/><path class=\"a\" d=\"M3 9l6-4 2 4-6 3z\"/>", "music": "<path class=\"a\" d=\"M12 22V8l14-3v14\"/><circle class=\"b\" cx=\"9\" cy=\"23\" r=\"4\"/><circle class=\"b\" cx=\"23\" cy=\"20\" r=\"4\"/><path class=\"k\" d=\"M12 22V8l14-3v14M12 12l14-3\"/><circle class=\"k\" cx=\"9\" cy=\"23\" r=\"4\"/><circle class=\"k\" cx=\"23\" cy=\"20\" r=\"4\"/>", "save": "<path class=\"a\" d=\"M5 5h18l4 4v18H5z\"/><path class=\"w\" d=\"M9 5h12v8H9z\"/><path class=\"b\" d=\"M9 18h14v9H9z\"/><path class=\"k\" d=\"M5 5h18l4 4v18H5zM9 5v8h12V5M9 27v-9h14v9\"/>", "undo": "<path class=\"a\" d=\"M6 12l7-7v4c8 0 14 5 14 13-3-5-7-7-14-7v4z\"/><path class=\"k\" d=\"M6 12l7-7v4c8 0 14 5 14 13-3-5-7-7-14-7v4z\"/>", "car": "<rect class=\"a\" x=\"4\" y=\"12\" width=\"24\" height=\"10\" rx=\"3\"/><path class=\"w\" d=\"M9 12l3-5h8l3 5z\"/><circle class=\"b\" cx=\"10\" cy=\"23\" r=\"3\"/><circle class=\"b\" cx=\"22\" cy=\"23\" r=\"3\"/><path class=\"k\" d=\"M4 22V15l5-3 3-5h8l3 5 5 3v7\"/>", "bus": "<rect class=\"a\" x=\"5\" y=\"6\" width=\"22\" height=\"18\" rx=\"3\"/><path class=\"w\" d=\"M8 9h16v7H8z\"/><circle class=\"b\" cx=\"10\" cy=\"20\" r=\"1.6\"/><circle class=\"b\" cx=\"22\" cy=\"20\" r=\"1.6\"/><path class=\"k\" d=\"M8 24v3M24 24v3\"/><rect class=\"k\" x=\"5\" y=\"6\" width=\"22\" height=\"18\" rx=\"3\"/>", "walk": "<circle class=\"a\" cx=\"17\" cy=\"6\" r=\"3.5\"/><path class=\"k\" d=\"M16 11l-3 8 4 3 1 7M16 11l5 5 4 1M14 16l-5 2M13 19l-4 9\"/>", "who": "<circle class=\"a\" cx=\"11\" cy=\"11\" r=\"5\"/><circle class=\"b\" cx=\"21\" cy=\"11\" r=\"5\"/><path class=\"k\" d=\"M4 27c0-5 3-8 7-8M28 27c0-5-3-8-7-8M14 24h6M17 21l3 3-3 3\"/>", "moon": "<path class=\"a\" d=\"M20 4a12 12 0 1 0 8 18A10 10 0 0 1 20 4z\"/><path class=\"k\" d=\"M20 4a12 12 0 1 0 8 18A10 10 0 0 1 20 4z\"/>", "curve": "<path class=\"a\" d=\"M4 26c0-12 10-20 22-20v8c-8 0-14 5-14 12z\"/><path class=\"k\" d=\"M4 26c0-12 10-20 22-20v8c-8 0-14 5-14 12z\"/>", "round": "<circle class=\"a\" cx=\"16\" cy=\"16\" r=\"12\"/><circle class=\"w\" cx=\"16\" cy=\"16\" r=\"5\"/><path class=\"k\" d=\"M16 16m-12 0a12 12 0 1 0 24 0a12 12 0 1 0-24 0M16 16m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0\"/>", "cross": "<path class=\"a\" d=\"M4 6h24v20H4z\"/><path class=\"w\" d=\"M7 9h3v14H7zM13 9h3v14h-3zM19 9h3v14h-3z\"/><path class=\"k\" d=\"M4 6h24v20H4z\"/>", "lamp": "<circle class=\"b\" cx=\"21\" cy=\"9\" r=\"4\"/><path class=\"k\" d=\"M10 29V8c0-2 2-3 4-3h7M7 29h7\"/><path class=\"a\" d=\"M17 9h8v3h-8z\"/>", "eraser": "<path class=\"a\" d=\"M4 20l12-12 10 10-8 8H10z\"/><path class=\"w\" d=\"M4 20l6-6 10 10-2 2H10z\"/><path class=\"k\" d=\"M4 20l12-12 10 10-8 8H10zM10 14l10 10M14 28h14\"/>", "farmland": "<path class=\"a\" d=\"M3 12h26l-3 16H6z\"/><path class=\"b\" d=\"M9 10c0-3 2-5 4-5 0 3-2 5-4 5zM16 10c0-3 2-5 4-5 0 3-2 5-4 5zM23 10c0-3 2-5 4-5 0 3-2 5-4 5z\"/><path class=\"k\" d=\"M3 12h26l-3 16H6zM8 17h16M7 22h18\"/>", "alley": "<path class=\"a\" d=\"M12 3h8l3 26H9z\"/><path class=\"k\" d=\"M12 3h8l3 26H9z\"/>", "street": "<path class=\"a\" d=\"M10 3h12l6 26H4z\"/><path class=\"w\" d=\"M15 6h2v4h-2zM15 13h2v5h-2zM15 21h2v6h-2z\"/><path class=\"k\" d=\"M10 3h12l6 26H4z\"/>", "blvd": "<path class=\"a\" d=\"M8 3h16l7 26H1z\"/><path class=\"b\" d=\"M15 3h2l1 26h-4z\"/><path class=\"w\" d=\"M10 8h2v4h-2zM20 8h2v4h-2zM9 18h2v5H9zM21 18h2v5h-2z\"/><path class=\"k\" d=\"M8 3h16l7 26H1z\"/>", "corner": "<path class=\"a\" d=\"M4 28V14C4 8 8 4 14 4h14v8H14c-1 0-2 1-2 2v14z\"/><path class=\"k\" d=\"M4 28V14C4 8 8 4 14 4h14v8H14c-1 0-2 1-2 2v14z\"/>", "pencil": "<path class=\"a\" d=\"M6 22L22 6l4 4L10 26H6z\"/><path class=\"b\" d=\"M22 6l4 4 2-2-4-4z\"/><path class=\"k\" d=\"M6 22L22 6l4 4L10 26H6zM19 9l4 4\"/><path class=\"k\" d=\"M3 30c4-2 8 1 12-1s8-1 14-1\"/>", "wiggle": "<path class=\"k\" style=\"stroke:var(--ia);stroke-width:6\" d=\"M3 24c6 0 6-16 13-16s7 16 13 16\"/><path class=\"k\" d=\"M3 20c6 0 6-16 13-16s7 16 13 16M3 28c6 0 6-16 13-16s7 16 13 16\"/>"};
const skIcon=(n,c='')=>SK_I[n]?`<svg class="ic ${c}" viewBox="0 0 32 32">${SK_I[n]}</svg>`:'';
{const f=document.createElement('style');f.textContent=`@font-face{font-family:'Jua';src:url(data/game/fonts/Jua-Regular.woff2) format('woff2');font-display:swap}@font-face{font-family:'Gowun Dodum';src:url(data/game/fonts/GowunDodum-Regular.woff2) format('woff2');font-display:swap}`;document.head.appendChild(f);}   // 글꼴 파일 2개 (한글 전체 · OFL)
const SK_WOOD='linear-gradient(180deg,rgba(255,255,255,.12),rgba(0,0,0,.08)),repeating-linear-gradient(180deg,#b5793f 0 14px,#a86d36 14px 15px,#b37a42 15px 30px,#9c6330 30px 31px)';
const SK_DAN='repeating-linear-gradient(90deg,#b8322a 0 14px,#2f7d5b 14px 28px,#2a5aa0 28px 42px,#e2b13c 42px 56px)';
{const st=document.createElement('style');st.textContent=`
body{font-family:'Gowun Dodum','Malgun Gothic',sans-serif;--ia:#e9a23b;--ib:#6fb34a;--ik:#4a2e12;--iw:#fff6dd}
svg.ic{width:22px;height:22px;display:inline-block;vertical-align:middle;flex:0 0 auto}.ic .a{fill:var(--ia)}.ic .b{fill:var(--ib)}.ic .w{fill:var(--iw)}.ic .k{fill:none;stroke:var(--ik);stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}
.jua,#top .stat b,#clock b,#iT,#bar span,.cd b,#tools small,#lvup b,#start h2,#pick h2,#tut .now,.skn{font-family:'Jua',sans-serif;font-weight:normal}
button{font-family:inherit}
/* 위 띠 */
#top{background:${SK_WOOD};border-bottom:3px solid #6b4220;height:58px;padding:0 14px;color:#fff6dd;--ia:#ffd36b;--ib:#9fe07a;--ik:#4a2e12;--iw:#fff6dd;gap:16px}
#top h1{display:none}
#skBand{position:fixed;left:0;right:0;top:58px;height:5px;background:${SK_DAN};z-index:3;pointer-events:none}
#top .stat,#clock{color:#fff6dd;display:flex;align-items:center;gap:5px;font-size:13.5px}#top .stat b{font-size:19px;color:#fff;text-shadow:0 1px 0 #6b4220}#top .stat small{color:#f3dfae}
#top .stat svg.ic{width:24px;height:24px}#clock svg.ic{width:24px;height:24px}#clock b{font-size:17px;color:#fff}#clock small{color:#f3dfae}
#sLv b{font-size:24px!important}
/* 숫자가 바뀌어도 띠가 흔들리지 않게 : 칸 너비 고정 */
#top .stat b{display:inline-block;text-align:right;font-variant-numeric:tabular-nums}#sPop,#sJob{min-width:2.9em}#sWalk{min-width:2.4em}#sHap{min-width:1.6em}
#sVac{display:inline-block;min-width:8.5em;white-space:nowrap}#sBus{min-width:6.2em}#sCar{min-width:5.6em}#sLv{min-width:5.4em}
#clock{min-width:17.5em;justify-content:flex-start}@media (max-width:1350px){#clock{min-width:8.5em}}
#top button{border:0;border-radius:20px;background:#fff1cf;color:#6b4220;box-shadow:0 3px 0 #6b4220;padding:6px 13px;display:flex;align-items:center;gap:6px;font-size:14px;--ia:#e9a23b;--ik:#4a2e12}
#top button.on{background:#6fb34a;color:#fff;box-shadow:0 3px 0 #3e7a28;--ia:#fff;--ik:#fff;--ib:#ffe08a}
#speed{display:flex;gap:4px}#speed button{width:33px;height:33px;padding:0;justify-content:center;border-radius:50%;font-family:'Jua';font-size:14px}
#speed button.on{background:#b8322a;box-shadow:0 3px 0 #7d1d17}
/* 아래 메뉴 (둥근 나무 단추) */
#bar{background:${SK_WOOD};border:4px solid #6b4220;border-radius:46px;box-shadow:0 5px 0 #4a2e12;padding:8px 14px;gap:7px;bottom:26px}
#bar button{width:56px;height:56px;border:0!important;border-radius:50%;background:#fff1cf;box-shadow:0 3px 0 #6b4220;padding:0;display:flex;align-items:center;justify-content:center;position:relative;--ia:#e9a23b;--ik:#4a2e12;transition:transform .12s}
#bar button svg.ic{width:30px;height:30px}#bar button span{display:none}
#bar button:hover{transform:translateY(-3px)}
#bar button.on{background:#6fb34a!important;box-shadow:0 3px 0 #3e7a28;transform:translateY(-5px);--ia:#fff;--ik:#fff;--ib:#ffe08a;--iw:#6fb34a}
#bar button:hover::after,#bar button.on::after{content:attr(data-n);position:absolute;top:-34px;left:50%;transform:translateX(-50%);font:14px 'Jua';background:#4a2e12;color:#fff6dd;padding:3px 10px;border-radius:10px;white-space:nowrap;pointer-events:none}
#bar button.hint{animation:hint 1s infinite}
/* 건물 고르는 칸 */
#strip{background:#fff6dd;border:4px solid #8b5a2b;border-radius:18px;box-shadow:0 5px 0 #6b4220;bottom:118px;padding:8px 10px;gap:4px;flex-wrap:wrap;justify-content:center;max-width:min(96vw,calc(100vw - 620px));max-height:calc(100vh - 240px);overflow-y:auto}@media (max-width:1300px){#strip{max-width:96vw}}
#strip .cd{width:106px;border:0;border-radius:12px;background:transparent;padding:6px 4px 8px}
#strip .cd:hover{background:#f7e8c4}#strip .cd.on{background:#f3dfae;box-shadow:inset 0 0 0 2px #6fb34a}
#strip .cd img,#strip .cd .tico{width:78px;height:78px;display:block;margin:0 auto;object-fit:contain}
#strip .cd .tico{display:flex;align-items:center;justify-content:center}#strip .cd .tico svg.ic{width:52px;height:52px}
#strip .cd b{color:#6b4220;font-size:15px}#strip .cd small{color:#8b6a45}
/* 정보 창 */
#info{background:#fff6dd;border:4px solid #8b5a2b;border-radius:18px;box-shadow:0 5px 0 #6b4220;overflow:hidden;color:#4a2e12;top:76px}
#info h3{background:${SK_WOOD};border-bottom:5px solid;border-image:${SK_DAN} 5;padding:9px 12px;gap:8px;--ia:#ffd36b;--ik:#4a2e12;--ib:#9fe07a}
#info h3 #iT{font-size:20px;color:#fff;text-shadow:0 2px 0 #6b4220;display:flex;align-items:center;gap:8px}#info h3 svg.ic{width:26px;height:26px}
#info h3 button{color:#fff6dd;box-shadow:none;background:none}
#info .row{border-bottom:2px dotted #e2c98f}#info .sub{color:#8b5a2b;border-bottom:2px solid #c9a46a;font-family:'Jua';font-weight:normal;font-size:15px}
#info .wbar{background:#efdcb0;border-radius:5px}#info .wbar i{border-radius:5px;background:#6fb34a}
#info .act button,#info .bd button{border:0;border-radius:18px;background:#fff1cf;color:#6b4220;box-shadow:0 3px 0 #8b5a2b}
#info .act button:last-child{background:#b8322a;color:#fff;box-shadow:0 3px 0 #7d1d17}
#info .act button:only-child{background:#fff1cf;color:#6b4220;box-shadow:0 3px 0 #8b5a2b}
#info .ppl button{box-shadow:none!important;border-radius:0!important;background:none!important;border-bottom:1px solid #f0e0bb!important}#info .ppl button:hover{background:#f7e8c4!important}
#info input{border:2px solid #c9a46a;border-radius:8px;background:#fffdf5}
/* 오른쪽 아래 단추 */
#tools{bottom:24px;gap:8px}
#tools button{width:60px;height:60px;padding:0;border:3px solid #6b4220;border-radius:16px;background:${SK_WOOD};box-shadow:0 4px 0 #4a2e12;color:#fff6dd;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;--ia:#ffd36b;--ik:#4a2e12}
#tools button svg.ic{width:28px;height:28px}#tools small{font-size:12px}
#tools button.on,#bDig.on{background:#b8322a!important;border-color:#7d1d17!important}#tools button.off{opacity:.75}
#bUndo:disabled{opacity:.5}
/* 소식 · 알림 · 하는 중 */
#news{background:#fff6dd;border:3px solid #8b5a2b;border-left:8px solid #b8322a;border-radius:10px;box-shadow:0 3px 0 #6b4220;color:#4a2e12;left:16px;bottom:236px;max-width:380px}
#news b{display:none}#news.tv::before{color:#b8322a;font-family:'Jua';font-weight:normal}
#toast{background:#4a2e12;color:#fff6dd;border-radius:18px;padding:9px 18px;top:76px;box-shadow:0 3px 0 rgba(0,0,0,.25)}
#mode{top:76px;bottom:auto;background:#fff6dd;border:3px solid #8b5a2b;border-radius:30px;box-shadow:0 4px 0 #6b4220;padding:6px 8px 6px 16px}
#mode span{color:#4a2e12;font-family:'Jua';font-size:15px}
#mode button{border:0;border-radius:16px;background:#fff1cf;color:#6b4220;box-shadow:0 3px 0 #8b5a2b;padding:6px 12px}#mode button#mNo{background:#b8322a;color:#fff;box-shadow:0 3px 0 #7d1d17}
#mode button#mOk{background:#6fb34a;color:#fff;box-shadow:0 3px 0 #3e7a28}
#lvup{background:${SK_WOOD};border:4px solid #6b4220;border-radius:20px;box-shadow:0 6px 0 #4a2e12;color:#fff6dd}#lvup b{color:#ffe08a}
.lab{background:#4a2e12;color:#fff6dd;border-radius:10px;font-family:'Jua'}
#tut{background:#fff6dd;border:3px solid #8b5a2b;border-left:8px solid #6fb34a;border-radius:12px;box-shadow:0 4px 0 #6b4220;color:#4a2e12;top:76px}
#start .in{background:#fff6dd;border:4px solid #8b5a2b;border-radius:20px;box-shadow:0 6px 0 #6b4220}#start button{background:transparent;border-top:2px dotted #e2c98f;color:#4a2e12}#start button:hover{background:#f7e8c4}
#start h2,#pick h2{color:#6b4220;font-family:'Jua'}#pick{background:rgba(255,246,221,.97)}.card{border:3px solid #c9a46a;border-radius:16px;background:#fffdf5}.card:hover{border-color:#6fb34a}
#msg{background:#fff6dd;border:4px solid #8b5a2b;border-radius:18px;color:#4a2e12}
#foot{background:rgba(74,46,18,.55);color:#fff6dd}#foot .fr{color:#fff6dd}
/* 미니맵 · 수요 */
#skMini{position:fixed;left:16px;bottom:30px;width:172px;height:172px;border-radius:50%;background:#9c6330;box-shadow:0 0 0 5px #6b4220,0 5px 0 5px #4a2e12;z-index:3;cursor:pointer}
#skMini canvas{position:absolute;left:9px;top:9px;width:154px;height:154px;border-radius:50%}
#skMini .n{position:absolute;top:-6px;left:50%;transform:translateX(-50%);background:#b8322a;color:#fff;font:14px 'Jua';padding:0 7px;border-radius:3px}
#skRci{position:fixed;left:200px;bottom:30px;height:104px;z-index:3;display:flex;gap:7px;align-items:flex-end;padding:9px 11px 7px;background:#fff6dd;border:3px solid #8b5a2b;border-radius:12px;box-shadow:0 3px 0 #6b4220;cursor:pointer}
#skRci div{width:16px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;font:12px 'Jua';color:#6b4220}#skRci i{display:block;width:13px;margin-bottom:4px;border-radius:3px;transition:height .6s}
@media (max-width:1300px){#skRci{display:none}}
@media (max-width:1950px){#top .lt{display:none}#top button{padding:6px 10px}}@media (max-width:1750px){#top .stat:has(#sWalk){display:none}}@media (max-width:1600px){#sBus,#sVac{display:none}}@media (max-width:1350px){#clock small{display:none}#top{gap:10px}}@media (max-width:1150px){#sCar,#sBus{display:none}#top{gap:7px;padding:0 8px}#top .stat svg.ic{width:20px;height:20px}#speed button[data-s="0.5"],#speed button[data-s="2"]{display:none}#clock{font-size:12px}#top .stat{font-size:12px}}
@media (max-width:1100px),(pointer:coarse){#skMini{display:none}}
@media (max-width:1450px){#bar button{width:50px;height:50px}#bar button svg.ic{width:26px;height:26px}#bar{gap:5px;padding:7px 10px}}
`;document.head.appendChild(st);}
document.body.insertAdjacentHTML('beforeend','<div id="skBand"></div>');

// ── 이모지 → 아이콘 ──
const EMO={'👪':'pop','💼':'job','🚶':'walk','🙂':'smile','😄':'smile','📅':'sun','🚌':'bus','🚗':'car','📢':'wants','🎥':'tour','💾':'save','🚜':'dig','🌱':'town','🏡':'town','🏘':'town','🏙':'town','📰':'news'};
const EMORX=/(\p{Extended_Pictographic}|\p{Regional_Indicator})\uFE0F?/u;
function skDeEmoji(el,force){if(!el)return;for(const n of[...el.childNodes]){if(n.nodeType!==3)continue;const m=n.textContent.match(EMORX);if(!m)continue;const name=force||EMO[m[0].replace('\uFE0F','')];
  const t=document.createElement('span');t.style.display='contents';t.innerHTML=(name?skIcon(name):'')+n.textContent.replace(EMORX,'').replace(/^\s+/,' ');n.replaceWith(t);}}
function skObs(el,fn){if(!el)return;let busy=false;const o=new MutationObserver(()=>{if(busy)return;busy=true;try{fn();}finally{o.takeRecords();busy=false;}});fn();o.observe(el,{childList:true,characterData:true,subtree:true});}
for(const id of['sPop','sJob','sWalk','sHap']){const b=document.getElementById(id);if(b&&b.parentNode)skDeEmoji(b.parentNode);}
skObs(document.getElementById('sLv'),()=>skDeEmoji(document.getElementById('sLv'),'town'));
skObs(document.getElementById('sBus'),()=>skDeEmoji(document.getElementById('sBus')));
skObs(document.getElementById('sCar'),()=>skDeEmoji(document.getElementById('sCar')));
skObs(document.getElementById('clock'),()=>{let h=12;try{h=(gameMin/60)%24;}catch(e){}skDeEmoji(document.getElementById('clock'),h>=6&&h<19?'sun':'moon');});
for(const[id,ic]of[['bWant','wants'],['bTour','tour']])skDeEmoji(document.getElementById(id),ic);
{for(const[id,t]of[['bWant','주민 바람'],['bFollow','캐릭터 따라가기'],['bWho','캐릭터 바꾸기'],['bTour','둘러보기']]){const e=document.getElementById(id);if(e&&!e.title)e.title=t;}const f=document.getElementById('bFollow');if(f)f.insertAdjacentHTML('afterbegin',skIcon('follow'));const w=document.getElementById('bWho');if(w)w.insertAdjacentHTML('afterbegin',skIcon('who'));}
// 오른쪽 아래 단추
{const set=(id,ic,lab)=>{const b=document.getElementById(id);if(b)b.innerHTML=skIcon(ic)+`<small>${lab}</small>`;};set('bSave','save','저장');set('bUndo','undo','되돌림');set('bDig','dig','허물기');
 const m=document.getElementById('bMus');if(m)skObs(m,()=>{const on=m.textContent.includes('🎵')||m.dataset.on==='1';if(!/[🎵🔇]/u.test(m.textContent))return;m.dataset.on=on?'1':'0';m.innerHTML=skIcon('music')+`<small>${on?'음악 켬':'음악 끔'}</small>`;m.classList.toggle('off',!on);});}
// 정보 창 제목 : 이모지 → 그 종류 아이콘
const SK_CAT={road:'road',zone:'zone',home:'home',shop:'shop',work:'work',trans:'trans',pub:'pub',edu:'edu',farm:'farm',fun:'fun',deco:'deco',land:'land'};
skObs(document.getElementById('iT'),()=>{const t=document.getElementById('iT');if(!EMORX.test(t.textContent))return;let ic='news';const s=typeof sel!=='undefined'?sel:null;
  if(s){if(s.k&&B[s.k])ic=FARMK&&FARMK[s.k]?'farmland':SK_CAT[B[s.k].cat]||'home';else if(s.res)ic='follow';else if(s.car)ic='car';else if(s.gov)ic='pub';else if(s.roadId)ic='road';else if(s.save)ic='save';else if(s.wants)ic='wants';else if(s.zoneInfo)ic='zone';}
  t.innerHTML=skIcon(ic)+`<span>${t.textContent.replace(EMORX,'').trim()}</span>`;});

// ── 아래 메뉴 다시 만들기 (아이콘만 · 이름은 말풍선) ──
function skBar(){bar.innerHTML='';for(const[c,lab]of CATS){const bt=document.createElement('button');const nm=lab.split(' ').slice(1).join(' ');bt.innerHTML=skIcon(SK_CAT[c]||'home');bt.dataset.c=c;bt.dataset.n=nm;bt.title=nm;bt.onclick=()=>openStrip(c);bar.appendChild(bt);}}
skBar();

// ── 건물 카드 : 3D 모형 사진 ──
const SK_TH=new Map();let skR=null,skS=null;
function skThumb(k){if(SK_TH.has(k))return SK_TH.get(k);let url=null;try{if(!MAKE[k]||!B[k].w)throw 0;
    if(!skR){skR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});skR.setSize(156,156);skR.setClearColor(0,0);skS=new THREE.Scene();skS.add(new THREE.HemisphereLight(0xffffff,0x8a7a60,.8));const d=new THREE.DirectionalLight(0xffffff,.85);d.position.set(5,10,7);skS.add(d);}
    const m=getModel(k),G=new THREE.Group();G.add(m);skS.add(G);const bb=new THREE.Box3().setFromObject(G),c=bb.getCenter(new THREE.Vector3()),s=bb.getSize(new THREE.Vector3()),r=Math.max(s.x,s.y*.9,s.z);
    const cam=new THREE.PerspectiveCamera(30,1,.1,800);cam.position.set(c.x+r*1.35,c.y+r*1.0,c.z+r*1.75);cam.lookAt(c.x,c.y-r*.05,c.z);skR.render(skS,cam);url=skR.domElement.toDataURL('image/png');skS.remove(G);}catch(e){url=null;}
  SK_TH.set(k,url);return url;}
const SK_TOOL={alley:'alley',street:'street',blvd:'blvd',lamp:'lamp',cross:'cross',roundC:'corner',freeS:'pencil',freeB:'pencil',curveA:'wiggle',curveS:'wiggle',curveB:'wiggle',ring:'round',zoneR:'zone',zoneC:'zone',zoneI:'zone',zoneX:'eraser'};
{const _os=openStrip;openStrip=function(c){_os(c);if(openCat!==c)return;const cards=[...strip.querySelectorAll('.cd')];let q=0;
  const step=()=>{const t0=performance.now();while(q<cards.length&&performance.now()-t0<30){const d=cards[q++],k=d.dataset.k,b=B[k],i=d.querySelector('i');if(!i)continue;
      const url=(b.road||b.tool||k==='lamp')?null:skThumb(k);if(url){const im=document.createElement('img');im.src=url;im.alt='';i.replaceWith(im);}
      else{const sp=document.createElement('span');sp.className='tico';sp.innerHTML=skIcon(SK_TOOL[k]||b.tool||SK_CAT[b.cat]||'home');
        if(b.zone){const col={R:'#5fbf5a',C:'#3a8ee8',I:'#f2b632',X:'#e9a23b'}[b.zone];sp.style.setProperty('--ia',col);sp.style.setProperty('--ib',col);}i.replaceWith(sp);}}
    if(q<cards.length&&openCat===c)requestAnimationFrame(step);};step();};}

// ── 미니맵 ──
document.body.insertAdjacentHTML('beforeend','<div id="skMini" title="누르면 그곳으로"><canvas width="308" height="308"></canvas><span class="n">북</span></div><div id="skRci" title="누르면 구역 메뉴"><div><i style="height:20px;background:#5fbf5a"></i>주</div><div><i style="height:20px;background:#3a8ee8"></i>상</div><div><i style="height:20px;background:#f2b632"></i>공</div></div>');
const skMC=document.querySelector('#skMini canvas'),skMX=skMC.getContext('2d'),SK_R=260;   // 반경 260 (카메라 둘레)
const SKC={home:'#e07a4a',shop:'#3a8ee8',work:'#8a8f99',pub:'#7b5ea7',edu:'#f2b632',fun:'#3e9a4a',farm:'#a8b84a',trans:'#5a6b85',land:'#b8322a',deco:'#7fc06a'};
function skMiniDraw(){const W=308,cX=controls.target.x,cZ=controls.target.z,s=W/(SK_R*2),g=skMX;g.fillStyle='#a9c98a';g.fillRect(0,0,W,W);
  g.fillStyle='#6fa7d6';for(let y=0;y<W;y+=4)for(let x=0;x<W;x+=4){const wx=cX+(x-W/2)/s,wz=cZ+(y-W/2)/s;if(isWater(wx,wz))g.fillRect(x,y,4,4);}
  g.fillStyle='#fdfbf3';const cs=Math.max(1.2,CS*s);for(const k of roads.keys()){const c=k.indexOf(','),i=+k.slice(0,c),j=+k.slice(c+1),x=(i*CS-cX)*s+W/2,y=(j*CS-cZ)*s+W/2;if(x<-2||y<-2||x>W||y>W)continue;g.fillRect(x,y,cs,cs);}
  for(const o of built){const b=B[o.k];if(!b||!b.w)continue;const[w,d]=dims(o.k,o.rot),x=(o.i0*CS-cX)*s+W/2,y=(o.j0*CS-cZ)*s+W/2;if(x<-20||y<-20||x>W||y>W)continue;g.fillStyle=SKC[b.cat]||'#c08a5a';g.fillRect(x,y,Math.max(1.5,w*CS*s),Math.max(1.5,d*CS*s));}
  // 도청
  if(typeof dX!=='undefined'){g.fillStyle='#ffffff';g.beginPath();g.arc((dX-cX)*s+W/2,(dZ-cZ)*s+W/2,5,0,7);g.fill();}
  // 카메라가 보는 쪽
  const dir=new THREE.Vector3();camera.getWorldDirection(dir);const a=Math.atan2(dir.z,dir.x);g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(W/2,W/2);g.arc(W/2,W/2,60,a-.5,a+.5);g.closePath();g.fill();
  if(hero){const x=(hero.position.x-cX)*s+W/2,y=(hero.position.z-cZ)*s+W/2;g.fillStyle='#b8322a';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,y,7,0,7);g.fill();g.stroke();}}
skMC.parentNode.onclick=e=>{const r=skMC.getBoundingClientRect(),s=308/(SK_R*2)*(308/r.width);const x=(e.clientX-r.left)*(308/r.width)-154,y=(e.clientY-r.top)*(308/r.height)-154;const wx=controls.target.x+x/(308/(SK_R*2)),wz=controls.target.z+y/(308/(SK_R*2));lookAtPos(wx,groundAt(wx,wz),wz);};
document.getElementById('skRci').onclick=()=>{if(openCat!=='zone')openStrip('zone');};
function skRciDraw(){if(typeof zDemand!=='function')return;const D=zDemand(),L=document.querySelectorAll('#skRci i');[D.R,D.C,D.I].forEach((v,n)=>L[n].style.height=`${Math.round(8+v*64)}px`);}
setInterval(()=>{try{skMiniDraw();skRciDraw();}catch(e){}},1000);
// 처음 해보기 · 시작 고르기 : 글 속 이모지도 아이콘으로 (모르는 것은 뺌)
Object.assign(EMO,{'📋':'news','🛣':'road','🟩':'zone','🟦':'zone','🟨':'zone','🏠':'home','🏫':'edu','🌳':'fun','🌾':'farm','🎉':'smile','🏘':'town','🏙':'town'});
function skDeEmojiAll(root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const L=[];while(w.nextNode())if(EMORX.test(w.currentNode.textContent))L.push(w.currentNode);for(const n of L){const p=n.parentNode;if(p)skDeEmoji(p);}}
{const t=document.getElementById('tut');if(t)skObs(t,()=>skDeEmojiAll(t));const s=document.getElementById('start');if(s)skDeEmojiAll(s);}
{const S=document.getElementById('start');if(S){for(const[v,ic]of[['small','home'],['empty','farm'],['demo','town']]){const i=S.querySelector(`button[data-v="${v}"] i`);if(i)i.innerHTML=skIcon(ic);}
  const st=document.createElement('style');st.textContent='#start button i svg.ic{width:46px;height:46px}#start p svg.ic{width:18px;height:18px}';document.head.appendChild(st);}}
// ════════════════════════════════════════════════════════════════
// 1.0.4 편한 화면 (멀미 줄이기)
//   단청 줄무늬 → 얇은 단색 선 · 나무결 줄 없애고 은은한 나무색 · 위·아래 띠 얇게·살짝 비침
//   깜빡임·튀어 오르기·떠 있기 없앰 (고른 단추는 색만) · 미니맵은 카메라가 움직일 때만 다시 그림
// ════════════════════════════════════════════════════════════════
{const W='linear-gradient(180deg,#b27a44,#9c6634)',st=document.createElement('style');st.textContent=`
#top{background:${W}!important;opacity:.97;height:52px!important;border-bottom:2px solid #6b4220!important;box-shadow:none!important}
#skBand{top:52px!important;height:2px!important;background:#b8322a!important;opacity:.85}
#info h3{background:${W}!important;border-bottom:3px solid #b8322a!important;border-image:none!important}
#bar{background:rgba(156,102,52,.92)!important;border-width:3px!important;box-shadow:0 3px 0 rgba(74,46,18,.6)!important;padding:6px 12px!important}
#bar button{transition:none!important;box-shadow:0 2px 0 #6b4220!important}
#bar button:hover{transform:none!important;background:#fff8e2!important}#bar button.on,#bar button.on:hover{background:#6fb34a!important}#top .stat b{text-align:left!important}
#bar button.on{transform:none!important}
#bar button.hint{animation:none!important;box-shadow:0 0 0 3px #f2c400!important}
#tools button{background:${W}!important;box-shadow:0 2px 0 #4a2e12!important}
#lvup{background:${W}!important}
#top button,#info .act button,#info .bd button,#mode button{box-shadow:0 2px 0 rgba(107,66,32,.8)!important}
#speed button.on{box-shadow:0 2px 0 #7d1d17!important}
#strip,#info,#news,#tut,#skRci{box-shadow:0 2px 0 rgba(107,66,32,.6)!important}
#info{top:68px!important}#toast,#mode,#tut{top:68px!important}
#news{border-left-width:5px!important}
#skMini{box-shadow:0 0 0 4px #6b4220!important}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;document.head.appendChild(st);}
// 미니맵 : 카메라·주인공이 움직였거나 5초가 지났을 때만
{let last='',lastT=0;skMiniDraw=(f=>function(){const k=[controls.target.x|0,controls.target.z|0,hero?hero.position.x|0:0,hero?hero.position.z|0:0,camera.position.x|0,camera.position.z|0].join(',');const now=performance.now();if(k===last&&now-lastT<5000)return;last=k;lastT=now;f();})(skMiniDraw);}
// ════════════════════════════════════════════════════════════════
// 1.0.5 : 자주 바뀌는 숫자(거리 사람·버스·차)는 위 띠에서 빼고 신도시 현황판에만
//   위 띠는 연한 나무색(글자는 진한 갈색) · 아래 메뉴는 반투명 · 오른쪽 아래 단추도 연하게
// ════════════════════════════════════════════════════════════════
{const LW='linear-gradient(180deg,#f6e6c6,#ead2a6)',st=document.createElement('style');st.textContent=`
#top .stat:has(#sWalk),#sBus,#sCar{display:none!important}
#top{background:${LW}!important;color:#4a2e12!important;border-bottom:1px solid #c9a46a!important;--ia:#e9a23b;--ib:#6fb34a;--ik:#4a2e12;--iw:#fff6dd}
#top .stat,#clock{color:#6b4a2a!important}#top .stat b,#clock b{color:#4a2e12!important;text-shadow:none!important}#top .stat small,#clock small{color:#8b6a45!important}
#top button{background:#fffaf0!important;border:1px solid #d2b07a!important;box-shadow:none!important}#top button.on{background:#6fb34a!important;border-color:#5a9a3a!important}
#speed button.on{background:#b8322a!important;border-color:#9a2a22!important;box-shadow:none!important}
#skBand{height:2px!important;opacity:.6}
#bar{background:rgba(255,246,221,.42)!important;border:2px solid rgba(139,90,43,.45)!important;box-shadow:none!important}
#bar button{background:rgba(255,250,240,.9)!important;box-shadow:none!important;border:1px solid rgba(139,90,43,.35)!important}
#bar button.on,#bar button.on:hover{background:#6fb34a!important}
#tools button{background:${LW}!important;color:#4a2e12!important;border:2px solid #c9a46a!important;box-shadow:none!important;--ik:#4a2e12}
#tools button.on,#bDig.on{color:#fff!important}`;document.head.appendChild(st);}
// 신도시 현황판 맨 위에 「지금 거리에」 줄
{const _g=govShow;govShow=function(){_g();try{const w=document.getElementById('sWalk'),bu=document.getElementById('sBus'),ca=document.getElementById('sCar');const num=e=>e?(e.textContent.match(/[\d,]+/)||['0'])[0]:'0';
  iB.insertAdjacentHTML('afterbegin',`<h4>지금 거리에</h4>${row('걷는 사람',`${num(w)}명`)}${row('버스',`${num(bu)}대`)}${row('자동차',`${num(ca)}대`)}`);}catch(e){}};}
