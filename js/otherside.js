/* ALTERITY means the other side, so there is one behind the first screen: the same title, made only of bending stripes.
   The site opens in it, then it drains into a liquid hole that follows the mouse (or wanders by itself on a phone).
   Press and hold on the title to cross over completely. One WebGL2 shader, drawn only where the hole is. */
(() => {
  const root = document.documentElement, stage = document.querySelector('.stage');
  const opening = root.classList.contains('crossing');
  const arrive = () => { root.classList.remove('crossing', 'arriving'); dispatchEvent(new Event('crossed')); };
  if (!stage || matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap) { arrive(); return; }

  const canvas = document.createElement('canvas');
  canvas.id = 'other'; canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) { arrive(); return; }
  stage.querySelector('#sky').after(canvas);

  // Letter outlines at each width the title uses (1000 units = 1em)
  const G = {"54":{"l":"M8 0H272V-129H187V-277H269V-404H187V-546H272V-675H8ZM292 -182H532V-296H292ZM747 3Q930 3 935 -78Q940 -159 940 -222Q940 -304 917 -334Q894 -364 797 -407Q750 -427 741 -438Q732 -449 732 -502Q732 -535 734 -544Q736 -554 746 -554Q755 -554 757 -544Q760 -535 760 -446H938Q938 -517 933 -599Q928 -682 747 -682Q564 -682 559 -604Q554 -526 554 -462Q554 -380 577 -345Q601 -310 702 -266Q744 -249 752 -235Q760 -222 760 -179Q760 -142 758 -134Q756 -125 746 -125Q738 -125 735 -134Q732 -144 732 -235H554Q554 -153 559 -75Q564 3 747 3ZM1211 0H1342V-599H1166V-80ZM1139 -599H964V-280Q964 -178 967 -87Q971 4 1075 4Q1155 4 1204 -58Q1254 -119 1254 -222L1166 -229Q1166 -173 1164 -149Q1162 -126 1151 -126Q1142 -126 1140 -149Q1139 -171 1139 -283ZM1368 0H1544V-513L1499 -599H1368ZM1569 0H1744V-344Q1744 -418 1741 -511Q1737 -603 1633 -603Q1561 -603 1517 -537Q1473 -472 1473 -394L1544 -336Q1544 -430 1546 -452Q1548 -474 1557 -474Q1566 -474 1567 -452Q1569 -431 1569 -336ZM1768 0H1944V-344Q1944 -417 1940 -510Q1937 -603 1833 -603Q1761 -603 1717 -537Q1673 -472 1673 -394L1744 -336Q1744 -430 1746 -452Q1748 -474 1757 -474Q1766 -474 1767 -452Q1768 -431 1768 -336ZM1967 0H2144V-513L2099 -599H1967ZM2168 0H2343V-344Q2343 -418 2340 -511Q2337 -603 2233 -603Q2160 -603 2116 -537Q2072 -472 2072 -394L2143 -336Q2143 -430 2145 -452Q2147 -474 2157 -474Q2166 -474 2167 -452Q2168 -431 2168 -336ZM2368 0H2543V-344Q2543 -417 2540 -510Q2537 -603 2432 -603Q2360 -603 2316 -537Q2272 -472 2272 -394L2344 -336Q2344 -430 2345 -452Q2347 -474 2356 -474Q2365 -474 2367 -452Q2368 -431 2368 -336Z","r":"M194 7Q244 7 292 -2V-130Q281 -125 261 -125Q247 -125 239 -135Q231 -144 231 -178V-470H295V-599H231V-723H54V-599H6V-470H54V-148Q54 -57 91 -25Q128 7 194 7Z","yr":"M136 -675H14V-548L38 -549L8 -414H101L136 -553ZM158 0H536V-129H347Q347 -143 363 -165Q378 -187 414 -237Q467 -310 501 -361Q535 -412 535 -470Q535 -521 532 -601Q529 -681 342 -681Q166 -681 162 -594Q157 -508 157 -459H333Q333 -528 335 -540Q337 -552 346 -552Q354 -552 356 -540Q357 -529 357 -473Q357 -439 342 -416Q327 -392 279 -331Q225 -261 191 -209Q158 -156 158 -96ZM616 0H807Q805 -107 823 -259Q841 -412 890 -544V-675H558V-546H704L703 -543Q651 -412 633 -260Q615 -109 616 0Z","asc":0.795,"desc":0.24},"64":{"l":"M14 0H336V-135H203V-275H328V-406H203V-540H336V-675H14ZM367 -178H649V-300H367ZM905 3Q1092 3 1110 -75Q1129 -153 1129 -223Q1129 -306 1099 -337Q1069 -368 959 -408Q904 -427 886 -437Q868 -448 868 -498Q868 -529 876 -539Q885 -548 903 -548Q919 -548 929 -538Q938 -528 938 -445H1127Q1127 -522 1108 -602Q1089 -682 905 -682Q718 -682 700 -606Q681 -531 681 -461Q681 -377 711 -341Q741 -306 854 -265Q905 -249 922 -236Q939 -223 939 -183Q939 -148 930 -139Q922 -130 904 -130Q888 -130 879 -141Q869 -151 869 -236H681Q681 -149 699 -73Q718 3 905 3ZM1457 0H1597V-598H1410V-82ZM1350 -598H1164V-282Q1164 -174 1176 -85Q1189 4 1297 4Q1392 4 1448 -63Q1503 -130 1503 -228L1411 -242Q1411 -184 1402 -158Q1393 -131 1375 -131Q1359 -131 1355 -155Q1350 -179 1350 -287ZM1637 0H1824V-513L1778 -598H1637ZM1874 0H2061V-342Q2061 -422 2049 -512Q2037 -602 1928 -602Q1848 -602 1795 -532Q1742 -463 1742 -384L1823 -329Q1823 -419 1830 -443Q1837 -467 1852 -467Q1866 -467 1870 -445Q1874 -422 1874 -331ZM2110 0H2297V-342Q2297 -421 2285 -511Q2274 -602 2165 -602Q2084 -602 2031 -532Q1979 -462 1979 -384L2061 -329Q2061 -419 2067 -443Q2073 -467 2088 -467Q2103 -467 2106 -445Q2110 -422 2110 -331ZM2336 0H2523V-513L2477 -598H2336ZM2573 0H2760V-342Q2760 -422 2748 -512Q2736 -602 2627 -602Q2547 -602 2494 -532Q2441 -463 2441 -384L2522 -329Q2522 -419 2529 -443Q2536 -467 2551 -467Q2565 -467 2569 -445Q2573 -422 2573 -331ZM2809 0H2996V-342Q2996 -421 2984 -511Q2973 -602 2864 -602Q2783 -602 2730 -532Q2678 -462 2678 -384L2760 -329Q2760 -419 2766 -443Q2772 -467 2787 -467Q2802 -467 2805 -445Q2809 -422 2809 -331Z","r":"M230 7Q287 7 340 -3V-136Q323 -129 300 -129Q282 -129 271 -139Q261 -149 261 -185V-463H348V-598H261V-724H73V-598H7V-463H73V-151Q73 -59 116 -26Q159 7 230 7Z","yr":"M151 -675H21V-545L42 -545L10 -405H115L151 -549ZM183 0H612V-135H382Q382 -148 403 -169Q423 -189 469 -235Q531 -302 571 -353Q612 -405 612 -468Q612 -524 598 -603Q585 -681 395 -681Q215 -681 198 -597Q181 -512 181 -455H368Q368 -521 375 -534Q382 -546 398 -546Q413 -546 418 -535Q423 -523 423 -470Q423 -437 406 -415Q390 -393 328 -336Q260 -271 221 -219Q183 -167 183 -103ZM710 0H913Q912 -116 940 -264Q968 -412 1029 -539V-675H640V-541H831L830 -538Q768 -416 739 -268Q709 -119 710 0Z","asc":0.795,"desc":0.24},"71":{"l":"M17 0H381V-138H214V-273H370V-407H214V-537H381V-675H17ZM420 -176H731V-302H420ZM1017 3Q1206 3 1234 -73Q1262 -149 1262 -224Q1262 -308 1227 -340Q1193 -371 1073 -409Q1013 -427 988 -437Q964 -448 964 -495Q964 -525 977 -535Q990 -544 1014 -544Q1035 -544 1049 -534Q1063 -523 1063 -444H1260Q1260 -525 1231 -603Q1202 -682 1016 -682Q827 -682 799 -608Q770 -534 770 -460Q770 -375 805 -339Q840 -303 961 -264Q1019 -248 1042 -236Q1065 -224 1065 -185Q1065 -152 1052 -143Q1039 -134 1016 -134Q994 -134 980 -145Q966 -156 966 -236H770Q770 -146 798 -71Q826 3 1017 3ZM1630 0H1776V-597H1582V-84ZM1498 -597H1304V-283Q1304 -171 1323 -83Q1341 4 1453 4Q1558 4 1618 -67Q1678 -137 1678 -233L1582 -251Q1582 -192 1569 -163Q1556 -134 1533 -134Q1512 -134 1505 -159Q1498 -184 1498 -290ZM1826 0H2020V-513L1973 -597H1826ZM2089 0H2283V-340Q2283 -424 2265 -513Q2248 -601 2135 -601Q2049 -601 1990 -529Q1931 -457 1931 -377L2019 -324Q2019 -411 2029 -437Q2039 -463 2058 -463Q2076 -463 2082 -439Q2089 -416 2089 -328ZM2350 0H2544V-340Q2544 -423 2527 -512Q2510 -601 2397 -601Q2311 -601 2252 -528Q2193 -456 2193 -377L2283 -324Q2283 -411 2292 -437Q2302 -463 2321 -463Q2339 -463 2344 -439Q2350 -416 2350 -328ZM2594 0H2789V-513L2741 -597H2594ZM2857 0H3051V-340Q3051 -424 3034 -513Q3016 -601 2903 -601Q2817 -601 2758 -529Q2699 -457 2699 -377L2788 -324Q2788 -411 2798 -437Q2808 -463 2827 -463Q2845 -463 2851 -439Q2857 -416 2857 -328ZM3119 0H3313V-340Q3313 -423 3296 -512Q3279 -601 3166 -601Q3080 -601 3021 -528Q2962 -456 2962 -377L3051 -324Q3051 -411 3061 -437Q3070 -463 3089 -463Q3107 -463 3113 -439Q3119 -416 3119 -328Z","r":"M255 8Q316 8 373 -4V-139Q353 -131 327 -131Q306 -131 293 -142Q281 -153 281 -189V-459H385V-597H281V-725H86V-597H7V-459H86V-153Q86 -60 133 -26Q181 8 255 8Z","yr":"M162 -675H25V-542L45 -542L12 -399H124L162 -546ZM200 0H665V-138H407Q407 -152 431 -171Q455 -191 507 -234Q576 -296 621 -348Q665 -400 665 -468Q665 -527 645 -604Q625 -681 433 -681Q250 -681 224 -598Q199 -516 199 -452H393Q393 -517 404 -530Q414 -543 435 -543Q454 -543 461 -531Q469 -519 469 -469Q469 -436 451 -415Q434 -393 362 -339Q285 -279 242 -227Q200 -175 200 -109ZM777 0H988Q987 -123 1022 -267Q1057 -412 1127 -536V-675H699V-537H920L919 -534Q850 -419 813 -273Q776 -127 777 0Z","asc":0.795,"desc":0.24},"75":{"l":"M20 0H406V-140H221V-272H393V-408H221V-534H406V-675H20ZM450 -174H778V-304H450ZM1081 3Q1272 3 1304 -72Q1338 -147 1338 -224Q1338 -309 1301 -341Q1264 -373 1138 -410Q1075 -427 1047 -437Q1018 -447 1018 -493Q1018 -522 1034 -532Q1050 -542 1078 -542Q1101 -542 1118 -531Q1135 -520 1135 -444H1336Q1336 -527 1302 -604Q1267 -682 1079 -682Q889 -682 855 -609Q821 -536 821 -459Q821 -374 859 -337Q897 -301 1022 -264Q1084 -248 1110 -236Q1137 -224 1137 -187Q1137 -154 1121 -145Q1106 -136 1080 -136Q1055 -136 1038 -147Q1022 -158 1022 -236H821Q821 -144 855 -71Q888 3 1081 3ZM1728 0H1878V-596H1680V-85ZM1583 -596H1384V-284Q1384 -169 1407 -82Q1429 4 1543 4Q1654 4 1716 -69Q1778 -142 1778 -236L1680 -257Q1680 -196 1664 -166Q1649 -136 1623 -136Q1600 -136 1591 -162Q1583 -187 1583 -291ZM1934 0H2133V-512L2085 -596H1934ZM2212 0H2410V-339Q2410 -426 2390 -513Q2369 -600 2253 -600Q2164 -600 2102 -527Q2039 -454 2039 -373L2132 -322Q2132 -407 2144 -434Q2156 -460 2177 -460Q2197 -460 2204 -436Q2212 -412 2212 -326ZM2488 0H2686V-339Q2686 -425 2666 -513Q2646 -600 2530 -600Q2441 -600 2379 -526Q2316 -452 2316 -373L2410 -322Q2410 -407 2421 -434Q2433 -460 2454 -460Q2474 -460 2481 -436Q2488 -412 2488 -326ZM2743 0H2942V-512L2894 -596H2743ZM3020 0H3219V-339Q3219 -426 3198 -513Q3177 -600 3062 -600Q2972 -600 2910 -527Q2848 -454 2848 -373L2940 -322Q2940 -407 2952 -434Q2964 -460 2986 -460Q3005 -460 3013 -436Q3020 -412 3020 -326ZM3296 0H3495V-339Q3495 -425 3475 -513Q3454 -600 3339 -600Q3250 -600 3187 -526Q3125 -452 3125 -373L3218 -322Q3218 -407 3230 -434Q3241 -460 3263 -460Q3282 -460 3290 -436Q3296 -412 3296 -326Z","r":"M270 8Q333 8 392 -4V-142Q370 -133 342 -133Q319 -133 306 -144Q293 -154 293 -192V-456H406V-596H293V-726H94V-596H8V-456H94V-154Q94 -61 143 -27Q193 8 270 8Z","yr":"M168 -675H28V-541L47 -541L13 -396H129L168 -544ZM210 0H696V-140H422Q422 -154 447 -173Q473 -192 529 -233Q601 -293 648 -345Q696 -397 696 -467Q696 -528 672 -604Q647 -681 454 -681Q269 -681 239 -599Q208 -518 208 -451H407Q407 -514 420 -527Q432 -540 456 -540Q477 -540 486 -529Q495 -517 495 -468Q495 -435 477 -414Q458 -394 382 -342Q299 -283 254 -231Q210 -179 210 -112ZM815 0H1031Q1030 -127 1069 -269Q1108 -412 1183 -534V-675H732V-535H971L970 -532Q896 -420 856 -276Q814 -131 815 0Z","asc":0.795,"desc":0.24},"name":{"d":"M19 0H232L256 -149H386L409 0H622L472 -676H168ZM279 -290 320 -546H322L363 -290ZM677 0H1074V-143H886V-675H677ZM1173 0H1381V-531H1529V-675H1025V-531H1173ZM1592 0H2020V-144H1801V-270H2003V-409H1801V-531H2020V-675H1592ZM2088 0H2298V-266H2453Q2576 -266 2604 -327Q2631 -388 2631 -463Q2631 -540 2605 -608Q2579 -675 2459 -675H2088ZM2424 0H2645L2525 -320L2321 -310ZM2298 -393V-531H2384Q2407 -531 2414 -514Q2422 -497 2422 -461Q2422 -426 2415 -410Q2407 -393 2384 -393ZM2709 0H2918V-675H2709ZM3149 0H3357V-531H3505V-675H3001V-531H3149ZM3760 0H3968V-227L4181 -675H3960L3865 -411H3864L3768 -675H3546L3760 -228Z","asc":0.795,"desc":0.24}};

  const N = 9, VERT = `#version 300 es
  in vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }`;
  const FRAG = `#version 300 es
  precision highp float;
  uniform sampler2D ink, hill; uniform vec2 size; uniform float ratio, t, rise, unit, flood; uniform vec3 blob[${N}]; uniform vec4 ball; uniform vec2 eye;
  out vec4 o;
  const vec3 DARK=vec3(.0902,.098,.0784), LIME=vec3(.835,.98,.318), IVORY=vec3(.937,.933,.898), GOLD=vec3(.949,.718,0.);
  float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
  float land(vec2 p){                                   // how high the ground is: letters, the globe and a ripple round the mouse
    float h=texture(hill,p/size).r; h=smoothstep(.04,.96,h)*rise;
    vec2 q=(p-ball.xy)/ball.z; float r=dot(q,q);
    if(r<1.) h+=sqrt(1.-r)*1.15*rise;
    float d=length(p-eye);
    return h+.42*exp(-d/(unit*13.))*sin(d/(unit*2.6)-t*3.4);
  }
  void main(){
    vec2 p=vec2(gl_FragCoord.x,size.y*ratio-gl_FragCoord.y)/ratio;
    float d=1e4;
    for(int i=0;i<${N};i++) if(blob[i].z>1.) d=smin(d,length(p-blob[i].xy)-blob[i].z,unit*7.);
    d+=unit*.62*(sin(p.x/unit*.33+t*1.7)+sin(p.y/unit*.29-t*1.3)+sin((p.x+p.y)/unit*.21+t));
    d=mix(d,-1e4,flood);
    float a=smoothstep(.8,-.8,d*ratio);
    if(a<=0.){ o=vec4(0.); return; }
    float lens=smoothstep(-unit*3.4,0.,d);               // the edge of the hole bends what is behind it
    vec2 n=vec2(dFdx(d),-dFdy(d)); n/=max(length(n),1e-4);
    vec2 u=p-n*lens*lens*unit*3.2;
    float e=unit*.5, h=land(u), hx=land(u+vec2(e,0.))-h, hy=land(u+vec2(0.,e))-h;
    vec3 mask=texture(ink,u/size).rgb;
    float wave=sin(u.x/unit*.075+t*.55)*.9+sin(u.x/unit*.031-t*.35)*1.3;
    float s=u.y/(unit*1.9)+wave-h*2.35-t*.32;
    float tri=abs(fract(s)-.5), w=clamp(fwidth(s),.001,.5);
    float face=smoothstep(.35,.65,mask.r), stripe=smoothstep(.25-w,.25+w,tri), bold=smoothstep(.15-w,.15+w,tri);
    float haze=smoothstep(.34,.5,w); stripe=mix(stripe,.5,haze); bold=mix(bold,.7,haze);
    float light=clamp(.92+(hx*.55-hy*-.9)*1.1,.45,1.35);
    vec3 far=mix(DARK,LIME,stripe), near=mix(DARK,IVORY,bold);
    vec3 c=mix(far,near,face);
    c*=mix(1.,light,step(.001,rise));
    float rk=smoothstep(.35,.65,mask.b);
    c=mix(c,GOLD*light,rk); c=mix(c,DARK,smoothstep(.35,.65,mask.g));
    c=mix(c,GOLD,smoothstep(-unit*.5,-unit*.34,d));      // golden rim
    o=vec4(c,1.)*a;
  }`;
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); arrive(); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const at = n => gl.getUniformLocation(prog, n), U = Object.fromEntries(['ink', 'hill', 'size', 'ratio', 't', 'rise', 'unit', 'flood', 'blob', 'ball', 'eye'].map(n => [n, at(n)]));
  const tex = [0, 1].map(i => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); return x; });
  gl.uniform1i(U.ink, 0); gl.uniform1i(U.hill, 1);

  let thrift = 1, slow = 0, seenFrames = 0, given = false;    // on a slow machine: fewer pixels first, then no hole at all
  let W = 1, H = 1, ratio = 1, unit = 10, ball = [0, 0, 1, 0], home = [0, 0, 0, 0], deck = 1e4;
  const pic = document.createElement('canvas'), soft = document.createElement('canvas'), tiny = document.createElement('canvas');
  /* Draw the title where the page has it, then a blurred copy that the stripes climb over */
  function measure() {
    const o = stage.getBoundingClientRect();
    W = o.width; H = o.height; if (!W || !H) return;
    unit = W < 760 ? Math.max(3.9, W / 88) : Math.max(6.4, Math.min(W / 130, H / 74));
    ratio = Math.min(devicePixelRatio || 1, W < 760 ? 1.6 : 1.25) * thrift;
    canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    const k = Math.min(1.5, ratio * 1.1);
    pic.width = Math.round(W * k); pic.height = Math.round(H * k);
    const c = pic.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, pic.width, pic.height);
    const put = (path, x, y, em, colour) => { const s = em / 1000 * k; c.setTransform(s, 0, 0, s, (x - o.left) * k, (y - o.top) * k); c.fillStyle = colour; c.fill(new Path2D(path)); };
    const title = document.querySelector('.word .l'), style = getComputedStyle(title), em = parseFloat(style.fontSize), want = parseFloat(style.fontStretch) || 64;
    const set = G[[54, 64, 71, 75].reduce((a, b) => Math.abs(b - want) < Math.abs(a - want) ? b : a)];
    let left = 1e4, right = 0, top = 1e4, low = 0;
    ['l', 'r', 'yr'].forEach(q => { const r = document.querySelector('.word .' + q).getBoundingClientRect(); put(set[q], r.left, r.top + r.height / 2 + .2775 * em, em, '#f00'); left = Math.min(left, r.left); right = Math.max(right, r.right); top = Math.min(top, r.top); low = Math.max(low, r.bottom); });
    const name = document.querySelector('.theme-name'), nr = name.getBoundingClientRect(), nem = parseFloat(getComputedStyle(name).fontSize);
    put(G.name.d, nr.left, nr.top + nr.height / 2 + .2775 * nem, nem, '#f00');
    const ship = document.querySelector('.slot svg'), sr = ship.getBoundingClientRect(), s = sr.height / 104 * k;
    c.setTransform(s, 0, 0, s, (sr.left - o.left) * k - 150 * s, (sr.top - o.top) * k - 22 * s);
    c.fillStyle = '#00f'; c.fill(new Path2D(ship.querySelector('path').getAttribute('d')));
    c.fillStyle = '#0f0'; c.beginPath(); c.arc(188.9, 56, 6.8, 0, 7); c.fill();
    deck = document.querySelector('.deck .pitch').getBoundingClientRect().top - o.top;
    home = [left - o.left, top - o.top, right - o.left, low - o.top];
    // Blur by shrinking and growing again (works in every browser)
    soft.width = Math.round(W / 2); soft.height = Math.round(H / 2);
    const b = soft.getContext('2d', { willReadFrequently: true }); b.imageSmoothingQuality = 'high';
    const g = tiny.getContext('2d');
    b.globalCompositeOperation = 'source-over'; b.drawImage(pic, 0, 0, soft.width, soft.height);
    b.globalCompositeOperation = 'lighter'; b.drawImage(b.canvas, 0, 0);
    [unit * .55, unit * .8, unit * .55].forEach(f => {
      tiny.width = Math.max(8, Math.round(W / f)); tiny.height = Math.max(8, Math.round(H / f));
      g.imageSmoothingQuality = 'high'; g.drawImage(soft, 0, 0, tiny.width, tiny.height);
      b.globalCompositeOperation = 'copy'; b.drawImage(tiny, 0, 0, soft.width, soft.height);
    });
    // The rocket is blue on the picture; the hill needs it in red too
    const px = b.getImageData(0, 0, soft.width, soft.height), v = px.data;
    for (let i = 0; i < v.length; i += 4) v[i] = Math.min(255, Math.max(v[i], v[i + 2], v[i + 1]));
    b.putImageData(px, 0, 0);
    [pic, soft].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, x); });
    const art = document.querySelector('.form-art'), ar = art.getBoundingClientRect();
    ball = ar.width && getComputedStyle(art).display !== 'none' ? [ar.left - o.left + ar.width / 2, ar.top - o.top + ar.height / 2, Math.min(ar.width, ar.height) * .43, 0] : [-1e4, 0, 1, 0];
  }

  /* ---------- The hole ---------- */
  const pts = Array.from({ length: N }, () => ({ x: 0, y: 0, r: 0 })), blobs = new Float32Array(N * 3);
  const mouse = { x: 0, y: 0, last: -1e9, calmZone: false }, eye = { x: 0, y: 0 };
  let began = 0, phase = opening ? 'open' : 'live', flood = opening ? 1 : 0, held = false, base = 0, raf = 0, near = true, then = 0, big = 0;
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  function draw(now) {
    raf = 0;
    if (!near || document.hidden) return;
    const dt = Math.min(.05, (now - (then || now)) / 1000), t = now / 1000; then = now;
    if (then && phase === 'live' && !document.hidden) {
      seenFrames++; if (dt > .026) slow++;
      if (seenFrames === 70) { if (slow > 40) { if (thrift > .5) { thrift *= .7; measure(); } else given = true; } seenFrames = slow = 0; }
    }
    const launched = LAUNCH.p > .004 || window.TRIP?.live;
    if (!began || (phase === 'open' && !ready && now - first < 4000)) { began = now; first ||= now; }      // the stripes flow while the rest of the page loads
    const age = (now - began) / 1000;
    let rise = 1;
    if (phase === 'open') {
      // Flat stripes, the title swells out of them, then everything drains away
      const q = clamp((age - .4) / 1.15); rise = q <= 0 ? 0 : 1 - Math.pow(2, -9 * q) * Math.cos(q * 9.5);
      if (age > 1.95 || launched) { phase = 'drain'; began = now; big = Math.hypot(W, H) * .62; root.classList.remove('crossing'); root.classList.add('arriving'); flood = 0; dispatchEvent(new Event('crossed')); }
    }
    // Where the hole wants to be: with the mouse, or on its own walk across the title
    const alone = now - mouse.last > 2600, cx = (home[0] + home[2]) / 2, cy = (home[1] + home[3]) / 2, full = clamp(Math.min(W * .115, H * .19), 58, 170);
    const gx = alone ? cx + Math.sin(t * .62) * (home[2] - home[0]) * .43 : mouse.x, gy = alone ? Math.min(deck - full * 1.12, cy + Math.sin(t * 1.07 + .8) * (home[3] - home[1]) * .42) : mouse.y;     // alone, it keeps off the words below
    let want = launched || given || document.body.classList.contains('weightless') ? 0 : !alone && mouse.calmZone ? full * .16 : full;
    if (held) want = Math.hypot(W, H) * 1.05;
    if (phase === 'drain') {
      const q = clamp((now - began) / 1150); base = want + (big - want) * (1 - ease(q));
      if (q > .45) root.classList.remove('arriving');
      if (q >= 1) phase = 'live';
    } else if (phase === 'live') base += (want - base) * (1 - Math.exp(-dt * (held ? 5 : base > full * 1.5 ? 6 : 7)));
    if (phase !== 'open') {
      pts.forEach((p, i) => {
        const to = i ? pts[i - 1] : { x: gx, y: gy }, k = 1 - Math.exp(-dt * (i ? 15 : alone ? 3 : 13));
        if (phase === 'drain' && !i && p.r === 0) { pts.forEach(z => { z.x = W / 2; z.y = H / 2; }); }
        p.x += (to.x - p.x) * k; p.y += (to.y - p.y) * k; p.r = base * Math.pow(1 - i / N, .62);
      });
    }
    root.classList.toggle('over', phase === 'live' && base > full * 2.1);
    eye.x += (gx - eye.x) * (1 - Math.exp(-dt * 6)); eye.y += (gy - eye.y) * (1 - Math.exp(-dt * 6));

    gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (flood || base > 2) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (!flood) {                                      // paint only the box around the hole
        const m = unit * 5; let x0 = 1e5, y0 = 1e5, x1 = 0, y1 = 0;
        pts.forEach(p => { x0 = Math.min(x0, p.x - p.r); y0 = Math.min(y0, p.y - p.r); x1 = Math.max(x1, p.x + p.r); y1 = Math.max(y1, p.y + p.r); });
        x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(W, x1 + m); y1 = Math.min(H, y1 + m);
        gl.enable(gl.SCISSOR_TEST); gl.scissor(x0 * ratio, (H - y1) * ratio, Math.max(0, x1 - x0) * ratio, Math.max(0, y1 - y0) * ratio);
      }
      pts.forEach((p, i) => blobs.set([p.x, p.y, p.r], i * 3));
      gl.uniform2f(U.size, W, H); gl.uniform1f(U.ratio, ratio); gl.uniform1f(U.t, t % 1000); gl.uniform1f(U.rise, rise); gl.uniform1f(U.unit, unit); gl.uniform1f(U.flood, flood);
      gl.uniform3fv(U.blob, blobs); gl.uniform4fv(U.ball, ball); gl.uniform2f(U.eye, eye.x, eye.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if ((launched || given) && base < 2 && phase === 'live') { sleeping = true; return; }      // wakes when the page is back at the top
    raf = requestAnimationFrame(draw);
  }
  let sleeping = false, ready = document.readyState !== 'loading', first = 0;
  document.addEventListener('DOMContentLoaded', () => { ready = true; });
  const wake = () => { if (!raf) { sleeping = false; then = 0; raf = requestAnimationFrame(draw); } };

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mouse.x = e.clientX; mouse.y = e.clientY - stage.getBoundingClientRect().top; mouse.last = performance.now();
    mouse.calmZone = !!e.target.closest?.('.pitch, .clock, .nav, dialog, #dare');
  }, { passive: true });
  stage.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button || document.body.classList.contains('weightless') || LAUNCH.p > .004 || e.target.closest('.pitch, .clock, a, button')) return;
    e.preventDefault(); held = true;
  });
  ['pointerup', 'pointercancel', 'blur'].forEach(n => addEventListener(n, () => { held = false; }));
  addEventListener('scroll', () => { if (sleeping && !given && LAUNCH.p <= .02 && scrollY < innerHeight * .5) setTimeout(wake, 300); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !sleeping) wake(); });
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near && !sleeping) wake(); }).observe(stage);

  const fonts = Promise.race([document.fonts.load('900 100px Anybody', 'E-Summit').then(() => document.fonts.ready), new Promise(r => setTimeout(r, 1200))]);
  fonts.then(() => {
    if (opening && scrollY > innerHeight * .15) { phase = 'live'; flood = 0; arrive(); }
    measure();
    if (phase === 'live') { pts.forEach(p => { p.x = (home[0] + home[2]) / 2; p.y = (home[1] + home[3]) / 2; }); }
    eye.x = (home[0] + home[2]) / 2; eye.y = (home[1] + home[3]) / 2;
    new ResizeObserver(() => { clearTimeout(measure.wait); measure.wait = setTimeout(measure, phase === 'open' ? 0 : 160); }).observe(stage);
    new ResizeObserver(() => { clearTimeout(measure.wait); measure.wait = setTimeout(measure, 160); }).observe(document.querySelector('.word .l'));
    wake();
  });
  window.OTHER = { measure, wake };
})();
