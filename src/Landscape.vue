<template>
<div class="scenery" aria-hidden="true">
  <svg class="sky" viewBox="0 0 1440 660" preserveAspectRatio="xMidYMin slice">
    <defs>
      <g id="cloud">
        <path fill="#fff" d="M0 80 Q-4 43 42 43 C49 -12 132 -18 149 39 Q192 24 206 60 Q248 55 248 85 Q246 103 213 103 H35 Q0 101 0 80"/>
        <path fill="#e9faff" d="M0 80 Q16 102 65 87 Q109 104 169 85 Q215 100 248 81 Q249 103 213 103 H35 Q0 101 0 80"/>
      </g>
      <path id="shine" fill="white" d="M0 -16 Q1 -2 12 0 Q1 2 0 16 Q-1 2 -12 0 Q-1 -2 0 -16"/>
      <g id="fly">
        <path d="M0 0Q-11 -41 -29 -29T-12 4Q-32 15 -16 19Q-5 23 0 6Q10 25 19 16Q26 6 11 4Q40 -14 27 -29T0 0" fill="#ff9893" stroke="#fff" stroke-width="3"/>
        <path stroke="#ab6551" stroke-width="4" stroke-linecap="round" d="M0 -5V8"/><circle fill="#ffe0be" cx="-18" cy="-18" r="5"/><circle fill="#ffe0be" cx="18" cy="-18" r="5"/>
      </g>
    </defs>
    <use href="#cloud" transform="translate(-66 160) scale(1.15)"/>
    <use href="#cloud" transform="translate(298 93) scale(.57)" opacity=".8"/>
    <use href="#cloud" transform="translate(1030 135) scale(.58)" opacity=".8"/>
    <use href="#cloud" transform="translate(1250 192) scale(1.2)"/>
    <use href="#cloud" transform="translate(110 406) scale(.6)" opacity=".7"/>
    <use href="#cloud" transform="translate(1240 447) scale(.6)" opacity=".7"/>
    <use href="#shine" x="244" y="150"/><use href="#shine" x="1190" y="104"/>
    <use href="#shine" x="1253" y="368"/><use href="#shine" x="83" y="354"/>
    <use href="#shine" x="482" y="80"/><use href="#shine" x="966" y="57"/>
    <use href="#fly" transform="translate(1322 399) rotate(23) scale(.86)"/>
    <path d="M1330 412 Q1360 470 1392 428 C1425 389 1356 408 1410 445 Q1434 462 1455 449" fill="none" stroke="white" stroke-dasharray="5 9" stroke-linecap="round" stroke-width="3"/>
  </svg>
  <svg class="land" viewBox="0 0 1440 370" preserveAspectRatio="none">
    <defs>
      <linearGradient id="grass" x2="0" y2="1"><stop stop-color="#d6f480"/><stop offset="1" stop-color="#9fd957"/></linearGradient>
      <g id="tree">
        <path d="M0 0 C-115 0 -49 -179 0 -178 C49 -180 115 0 0 0" fill="#68cc89"/>
        <path d="M-59 -65 C-47 -132 -14 -204 21 -169 Q45 -135 38 -93 C27 -28 -29 -14 -59 -65" fill="#9ce372"/>
        <path d="M0 48 V-90 M0 -28 L25 -54 M0 -52 L-21 -72" fill="none" stroke="#93ae60" stroke-width="10" stroke-linecap="round"/>
        <ellipse cx="-21" cy="-128" rx="8" ry="16" fill="#c3ef83" transform="rotate(22 -21 -128)"/>
      </g>
      <g id="bush"><path fill="#57c586" d="M-40 90V-60 Q-7 -97 26 -44 Q84 -57 79 -2 Q120 -42 144 6 Q195 -11 209 39 Q242 14 268 64 V90Z"/>
      <path fill="#80d973" d="M-27 65 V-27 Q10 -60 27 -14 Q65 -30 77 19 Q120 -6 139 42 Q204 4 210 90Z"/>
      <g fill="#b7ef80"><ellipse rx="7" ry="13" transform="translate(13 -12) rotate(-30)"/><ellipse rx="6" ry="10" transform="translate(97 22) rotate(30)"/><ellipse rx="6" ry="11" transform="translate(150 17) rotate(-20)"/></g></g>
      <g id="flower">
        <path d="M0 0V56 M0 42Q-27 40 -25 22Q-6 22 0 42 M0 32Q21 30 22 15Q5 17 0 32" stroke="#49b66b" stroke-width="4" fill="#49b66b"/>
        <g fill="currentColor"><circle cy="-12" r="11"/><circle cx="12" cy="-4" r="11"/><circle cx="-12" cy="-4" r="11"/><circle cx="-8" cy="10" r="11"/><circle cx="8" cy="10" r="11"/></g>
        <circle fill="#ffbb32" r="10"/>
      </g>
      <path id="tuft" d="M-12 0Q-11 -8 -5 -2 Q-4 -18 1 -4 Q15 -11 8 0Z" fill="#75c65f"/>
    </defs>
    <path fill="#91e3b2" d="M0 80 Q163 13 465 186T1070 153Q1300 -10 1440 51V370H0Z"/>
    <path fill="#abe97d" d="M0 122 Q130 72 396 181 T986 180 Q1254 95 1440 127 V370H0Z"/>
    <use href="#tree" transform="translate(140 167) scale(.52)"/>
    <use href="#tree" transform="translate(45 156) scale(1.08)"/>
    <use href="#tree" transform="translate(1320 175) scale(.67)"/>
    <use href="#tree" transform="translate(1423 141) scale(1.14)"/>
    <path fill="url(#grass)" d="M0 152 Q310 157 589 203 T1100 197 Q1310 156 1440 162 V370H0Z"/>
    <path d="M0 267Q294 172 824 251T1440 221V370H0" fill="#abe35f"/>
    <g v-for="i in 33" :key="i" :transform="'translate('+ (i*167%1440)+' '+(221+i*57%150)+')'">
      <use href="#tuft"/><ellipse cx="28" cy="-8" rx="8" ry="3" fill="#e1f786"/>
    </g>
    <use href="#bush" transform="translate(0 289) scale(1.35)"/><use href="#bush" transform="translate(1440 276) scale(-1.32 1.45)"/>
    <use v-for="(f,i) in flowers" :key="'f'+i" href="#flower" :color="f[3]" :transform="'translate('+f[0]+' '+f[1]+') rotate('+(i%2?13:-13)+') scale('+f[2]+')'"/>
  </svg>
</div>
</template>
<script setup>
const flowers = [[60,317,1.1,'white'],[136,343,.76,'#ff939d'],[240,312,.5,'white'],[375,345,.65,'#fff498'],[1290,322,.97,'white'],[1368,286,.9,'#ff939d'],[1420,332,1,'#fff28a'],[1150,345,.54,'white'],[178,248,.42,'#fff498'],[1250,249,.45,'white']]
</script>
