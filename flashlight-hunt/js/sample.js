/* A ready-made picture with words, so teachers can try the game straight away. */
(function () {
  'use strict';
  const FLH = (window.FLH = window.FLH || {});
  const W = 1200;
  const H = 800;
  const rect = (x, y, w, h) => ({ type: 'rect', x: x / W, y: y / H, w: w / W, h: h / H });
  const poly = (...pts) => ({ type: 'poly', points: pts.map(([x, y]) => [x / W, y / H]) });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" stroke-linecap="round" stroke-linejoin="round">
  <rect width="1200" height="800" fill="#8fd3dc"/>
  <g fill="#a5dee5">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${i * 160 + 20}" width="70" height="560"/>`).join('')}</g>
  <rect y="560" width="1200" height="240" fill="#e2a56b"/>
  <g stroke="#cf8f55" stroke-width="4"><path d="M0 620H1200M0 690H1200M0 755H1200M200 562V620M620 562V620M1010 562V620M90 620V690M420 620V690M900 620V690M300 690V755M760 690V755M1100 690V755"/></g>
  <rect y="542" width="1200" height="22" fill="#fff6e3"/>

  <g><rect x="462" y="72" width="276" height="276" rx="16" fill="#fff6e3"/><rect x="482" y="92" width="236" height="236" fill="#31508f"/>
  <path d="M650 130a52 52 0 1 0 30 82a42 42 0 1 1-30-82z" fill="#ffe28a"/><g fill="#fff"><circle cx="520" cy="130" r="5"/><circle cx="560" cy="270" r="4"/><circle cx="512" cy="215" r="4"/><circle cx="690" cy="290" r="5"/><circle cx="575" cy="115" r="3"/></g>
  <path d="M600 92V328M482 210H718" stroke="#fff6e3" stroke-width="12"/><path d="M440 62q50 150-22 300h-12V62zM760 62q-50 150 22 300h12V62z" fill="#ff8a73"/><rect x="396" y="50" width="408" height="16" rx="8" fill="#a9683a"/></g>

  <g><circle cx="935" cy="160" r="78" fill="#ff6f61"/><circle cx="935" cy="160" r="62" fill="#fffdf5"/><g stroke="#2b2350" stroke-width="6"><path d="M935 108v8M935 204v8M883 160h8M979 160h8"/><path d="M935 160V126M935 160L962 176" stroke-width="8"/></g><circle cx="935" cy="160" r="7" fill="#2b2350"/></g>

  <rect x="60" y="300" width="320" height="20" rx="6" fill="#a9683a"/><path d="M100 320v26M340 320v26" stroke="#7d4a26" stroke-width="12"/>
  <g transform="rotate(-9 150 300)"><rect x="112" y="176" width="92" height="124" rx="8" fill="#6a4fc3"/><rect x="112" y="176" width="18" height="124" rx="6" fill="#4d379b"/><circle cx="168" cy="222" r="19" fill="#ffd23f"/><path d="M150 262h36M154 276h28" stroke="#fff" stroke-width="6"/></g>
  <g><path d="M262 244h76l-10 56h-56z" fill="#f2784b"/><rect x="256" y="234" width="88" height="16" rx="6" fill="#d9602f"/><path d="M300 234C300 190 262 188 252 160C290 158 304 184 302 214C302 170 326 146 350 148C352 184 322 196 300 234z" fill="#3f9d5b"/></g>

  <g><path d="M820 444L804 690M1130 444l16 246" stroke="#7d4a26" stroke-width="18"/><rect x="784" y="424" width="382" height="26" rx="8" fill="#a9683a"/></g>
  <g><ellipse cx="880" cy="418" rx="42" ry="10" fill="#2d6f9f"/><path d="M880 414V340" stroke="#2d6f9f" stroke-width="12"/><path d="M846 262h68l28 82h-124z" fill="#ffd23f"/><path d="M826 320h108l8 24h-124z" fill="#ffb52e"/></g>
  <g><path d="M1050 366C1020 346 1000 370 1006 396C1012 422 1034 428 1050 420C1066 428 1088 422 1094 396C1100 370 1080 346 1050 366z" fill="#e5383b"/><path d="M1050 366q0-18 8-26" stroke="#6b3e1d" stroke-width="7" fill="none"/><path d="M1058 350q16-20 36-12q-10 20-36 12z" fill="#4caf50"/><path d="M1022 378q-6 10-2 22" stroke="#ff9a94" stroke-width="7" fill="none"/></g>

  <g><path d="M116 560L104 676M274 560l12 116" stroke="#7d4a26" stroke-width="16"/><rect x="88" y="546" width="214" height="24" rx="8" fill="#c27a43"/></g>
  <g><path d="M150 420h90c60 34 52 126-4 126h-82c-56 0-64-92-4-126z" fill="#d8f3ff"/><path d="M122 458q36-12 74 0t72 0c14 40 2 88-32 88h-82c-34 0-46-48-32-88z" fill="#58b6e8"/><rect x="142" y="410" width="106" height="14" rx="7" fill="#eefaff"/><path d="M166 500q32-32 62 0q-30 32-62 0z" fill="#ff8a1f"/><path d="M222 500l26-18v36z" fill="#ff8a1f"/><circle cx="182" cy="496" r="4" fill="#2b2350"/><g fill="#e8f8ff"><circle cx="150" cy="484" r="5"/><circle cx="158" cy="468" r="4"/></g></g>

  <ellipse cx="560" cy="706" rx="250" ry="66" fill="#3ba99c"/><ellipse cx="560" cy="706" rx="206" ry="50" fill="none" stroke="#fff6e3" stroke-width="7" stroke-dasharray="20 18"/>
  <g><path d="M610 690c74 8 92-48 60-84" stroke="#e58a2e" stroke-width="24" fill="none"/><path d="M462 706c-6-96 30-146 78-146s86 50 80 146z" fill="#f5a040"/><path d="M506 706c0-60 14-86 34-86s36 26 36 86z" fill="#ffe3bd"/>
  <path d="M468 500l6-66 46 34zM612 500l-6-66-46 34z" fill="#f5a040"/><path d="M480 474l3-22 18 14zM600 474l-3-22-18 14z" fill="#ff9eb0"/><ellipse cx="540" cy="518" rx="80" ry="66" fill="#f5a040"/><path d="M540 454v24M516 458l4 18M564 458l-4 18" stroke="#d5761c" stroke-width="8"/>
  <circle cx="510" cy="512" r="11" fill="#2b2350"/><circle cx="570" cy="512" r="11" fill="#2b2350"/><circle cx="514" cy="508" r="4" fill="#fff"/><circle cx="574" cy="508" r="4" fill="#fff"/><path d="M532 532h16l-8 9z" fill="#ff6f7f"/><path d="M540 541q-9 15-20 6M540 541q9 15 20 6" stroke="#2b2350" stroke-width="4" fill="none"/><path d="M492 536l-44-6M492 546l-42 8M588 536l44-6M588 546l42 8" stroke="#fff" stroke-width="4"/>
  <ellipse cx="504" cy="706" rx="28" ry="15" fill="#ffb75e"/><ellipse cx="578" cy="706" rx="28" ry="15" fill="#ffb75e"/></g>

  <g><ellipse cx="920" cy="752" rx="62" ry="10" fill="#b97a45"/><circle cx="920" cy="690" r="62" fill="#fff"/><path d="M920 628a62 62 0 0 1 54 32L920 690z" fill="#e5383b"/><path d="M974 721a62 62 0 0 1-54 31V690z" fill="#2f7fd6"/><path d="M866 721a62 62 0 0 1 0-61l54 30z" fill="#ffd23f"/><circle cx="920" cy="690" r="12" fill="#fff"/></g>

  <g><ellipse cx="196" cy="772" rx="120" ry="9" fill="#b97a45"/><path d="M130 712l24-44q6-10 18-10h54q12 0 20 10l30 44z" fill="#2fb27c"/><path d="M152 710l18-34h22v34zM204 710v-34h20l24 34z" fill="#dff6ff"/><rect x="84" y="706" width="226" height="46" rx="20" fill="#38cf90"/><circle cx="300" cy="726" r="9" fill="#ffe28a"/><g fill="#2b2350"><circle cx="138" cy="750" r="24"/><circle cx="256" cy="750" r="24"/></g><g fill="#dfe3f5"><circle cx="138" cy="750" r="10"/><circle cx="256" cy="750" r="10"/></g></g>
</svg>`;

  FLH.sample = {
    svg,
    words: [
      { text: 'cat', region: poly([462, 424], [540, 446], [620, 424], [634, 540], [690, 590], [700, 660], [640, 726], [470, 726], [446, 690], [476, 580], [446, 530]) },
      { text: 'ball', region: rect(852, 622, 136, 142) },
      { text: 'clock', region: rect(850, 76, 170, 168) },
      { text: 'lamp', region: poly([838, 254], [922, 254], [950, 350], [896, 354], [930, 428], [830, 428], [866, 354], [810, 350]) },
      { text: 'apple', region: rect(996, 328, 108, 98) },
      { text: 'fish', region: rect(100, 402, 190, 146) },
      { text: 'book', region: poly([84, 190], [186, 168], [214, 296], [106, 304]) },
      { text: 'car', region: poly([152, 650], [250, 650], [282, 702], [316, 710], [316, 754], [270, 780], [120, 780], [78, 750], [78, 708], [124, 700]) },
    ],
  };
})();
