var e=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)};function t(t,n){let r=t.getContext(`webgl2`,{alpha:!0,antialias:!0,premultipliedAlpha:!0});if(!r)return null;let i=(e,t)=>{let n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n},a=r.createProgram();if(r.attachShader(a,i(r.VERTEX_SHADER,`#version 300 es
in vec3 a; // x: boy oranı, y: en oranı, z: yüzey (0 hav, 1 sırt, 2 kenar üst, 3 kenar alt, 4 gölge)
uniform vec2 uSahne, uHali; uniform float uAcik, uKalin, uCekirdek, uKayma, uEgim, uUzak, uYon;
out vec2 vYer; out vec3 vNormal; out float vAci; flat out int vYuz;
const float PI = 3.14159265;
void main() {
  int yuz = int(a.z + .5);
  float R = sqrt(uCekirdek * uCekirdek + (uHali.x - uAcik) * uKalin / PI);
  float s = a.x * uHali.x, y = (a.y - .5) * uHali.y, q = s - uAcik, aci = 0.;
  vec3 yer = vec3(s, y, 0.), n = vec3(0., 0., 1.);
  if (yuz == 4) yer = vec3(uAcik + (a.x * 4. - .6) * R, y * 1.04, 0.);
  else if (q > 0.) {
    float r = sqrt(max(R * R - q * uKalin / PI, 1.));
    aci = 2. * PI / uKalin * (R - r);
    float b = aci - uKayma / R; // rulo sahneye yuvarlanarak girer
    yer = vec3(uAcik + r * sin(b), y, R - r * cos(b));
    n = vec3(-sin(b), 0., cos(b));
  }
  if (yuz == 1 || yuz == 3) yer -= n * uKalin * .72;
  vNormal = yuz == 1 ? -n : yuz >= 2 ? vec3(0., -1., 0.) : n;
  vYer = yuz == 4 ? a.xy : vec2(uYon < 0. ? uHali.x - s : s, y); vAci = aci; vYuz = yuz;
  // Geri giderken aynı hareket aynalanır; desen düz kalır.
  yer.x = (yer.x + uKayma - uHali.x * .5) * uYon; vNormal.x *= uYon;
  float c = cos(uEgim), e = sin(uEgim);
  vec3 g = vec3(yer.x, yer.y * c + yer.z * e, yer.z * c - yer.y * e);
  vNormal = vec3(vNormal.x, vNormal.y * c + vNormal.z * e, vNormal.z * c - vNormal.y * e);
  float w = 1. - g.z / uUzak;
  gl_Position = vec4(g.xy / (uSahne * .5), (2.3 * w - 1.2) / 1.7, w);
}`)),r.attachShader(a,i(r.FRAGMENT_SHADER,`#version 300 es
precision highp float;
in vec2 vYer; in vec3 vNormal; in float vAci; flat in int vYuz;
uniform vec2 uHali, uResim; uniform float uSacak, uBordur;
uniform vec3 uSacakRenk, uBordurRenk, uJut; uniform sampler2D uDoku; uniform float uGolge;
out vec4 renk;
vec3 hav(vec2 p) {
  vec2 ic = uHali - 2. * vec2(uSacak, 0.);
  float dx = min(p.x - uSacak, uHali.x - uSacak - p.x), dy = uHali.y * .5 - abs(p.y), d = min(dx, dy);
  if (d < uBordur) {
    float u = dx < dy ? p.y : p.x - uHali.x * .5, adim = uBordur * 1.15;
    float baklava = abs(fract(u / adim) - .5) * adim + abs(d - uBordur * .5);
    float ince = max(1.5, uBordur * .07);
    float m = 1. - smoothstep(-.7, .7, baklava - uBordur * .27);
    m -= 1. - smoothstep(-.7, .7, baklava - uBordur * .11);
    m = max(m, 1. - smoothstep(0., .8, d - ince));
    m = max(m, smoothstep(0., .8, d - uBordur + ince));
    return mix(uBordurRenk, uSacakRenk * 1.08, m);
  }
  vec2 kutu = ic - 2. * uBordur, t = vec2(p.x - uSacak - uBordur, uHali.y * .5 - uBordur - p.y) / kutu;
  float oran = (kutu.x / kutu.y) / (uResim.x / uResim.y);
  t = (t - .5) * (oran > 1. ? vec2(1., 1. / oran) : vec2(oran, 1.)) + .5;
  return texture(uDoku, t).rgb;
}
void main() {
  if (vYuz == 4) {
    float x = vYer.x * 4. - .6;
    float k = smoothstep(-.6, .5, x) * (1. - smoothstep(.7, 3.4, x));
    float u = smoothstep(0., .06, vYer.y) * (1. - smoothstep(.94, 1., vYer.y));
    renk = vec4(0., 0., 0., uGolge * k * u); return;
  }
  float isik = clamp(dot(normalize(vNormal), normalize(vec3(-.35, .3, .9))) * 1.11, .34, 1.12);
  float sacakta = min(vYer.x, uHali.x - vYer.x);
  float dokuma = sin(vYer.x * 1.6) * sin(vYer.y * 1.6);
  vec3 c; float alfa = 1.;
  if (sacakta < uSacak) {
    float ip = abs(fract(vYer.y / 5.) - .5);
    alfa = vYuz >= 2 ? 0. : 1. - smoothstep(.27, .4, ip + .1 * (1. - sacakta / uSacak));
    c = uSacakRenk * (1. - .35 * ip);
    if (alfa < .05) discard;
  } else if (vYuz == 0) {
    c = hav(vYer) * (1. + .035 * dokuma) * mix(1., .55, smoothstep(0., .9, vAci));
  } else if (vYuz == 1) {
    c = mix(uJut, hav(vYer), .2) * (.95 + .09 * dokuma);
  } else c = uJut * .72;
  renk = vec4(c * isik * alfa, alfa);
}`)),r.linkProgram(a),!r.getProgramParameter(a,r.LINK_STATUS))return console.error(r.getProgramInfoLog(a),...r.getAttachedShaders(a).map(e=>r.getShaderInfoLog(e))),null;r.useProgram(a);let o=e=>r.getUniformLocation(a,e),s=Object.fromEntries([`uSahne`,`uHali`,`uAcik`,`uKalin`,`uCekirdek`,`uKayma`,`uEgim`,`uUzak`,`uResim`,`uSacak`,`uBordur`,`uSacakRenk`,`uBordurRenk`,`uJut`,`uGolge`,`uYon`].map(e=>[e,o(e)])),c=[],l=(e,t,n,r,i)=>{let a=c.length/3;for(let a=0;a<=i;a++)c.push(a/i,n,e,a/i,r,t);return[a,(i+1)*2]},u=[l(0,0,0,1,560),l(1,1,0,1,560),l(2,3,0,0,560)],d=l(4,4,0,1,1);r.bindBuffer(r.ARRAY_BUFFER,r.createBuffer()),r.bufferData(r.ARRAY_BUFFER,new Float32Array(c),r.STATIC_DRAW);let f=r.getAttribLocation(a,`a`);r.enableVertexAttribArray(f),r.vertexAttribPointer(f,3,r.FLOAT,!1,0,0),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE_MINUS_SRC_ALPHA),r.depthFunc(r.LEQUAL);let p=getComputedStyle(t);for(let[e,t]of[[`uSacakRenk`,`--c-sacak`],[`uBordurRenk`,`--c-bordur`],[`uJut`,`--c-jut`]]){let n=p.getPropertyValue(t).trim().replace(`#`,``);r.uniform3f(s[e],...[0,2,4].map(e=>parseInt(n.slice(e,e+2),16)/255))}let m=new Map,h=r.getExtension(`EXT_texture_filter_anisotropic`);return{hazirla:async function(e){if(m.has(e)||(e.loading=`eager`,await e.decode(),m.has(e)))return;let t=r.createTexture();r.bindTexture(r.TEXTURE_2D,t),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,e),r.generateMipmap(r.TEXTURE_2D),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),h&&r.texParameterf(r.TEXTURE_2D,h.TEXTURE_MAX_ANISOTROPY_EXT,4),m.set(e,t)},ciz:function(i,a,o,c=1){let l=Math.min(devicePixelRatio||1,2),f=t.clientWidth,p=t.clientHeight,h=n.offsetWidth,g=n.offsetHeight;(t.width!==Math.round(f*l)||t.height!==Math.round(p*l))&&(t.width=Math.round(f*l),t.height=Math.round(p*l)),r.viewport(0,0,t.width,t.height),r.clearColor(0,0,0,0),r.depthMask(!0),r.clear(r.COLOR_BUFFER_BIT|r.DEPTH_BUFFER_BIT);let _=Math.max(7,h*.0125),v=_*1.3,y=Math.sqrt(v**2+h*_/Math.PI),b=.82*e(o/.2)*(1-e((o-.72)/.28)),x=Math.min(1,o/.2),S=o>=1?0:-((f-h)/2+2.6*y)*(1-x),C=h*(1-(1-Math.min(1,Math.max(0,(o-.2)/.74)))**1.7);r.uniform2f(s.uSahne,f,p),r.uniform2f(s.uHali,h,g),r.uniform1f(s.uYon,c),r.uniform1f(s.uKalin,_),r.uniform1f(s.uCekirdek,v),r.uniform1f(s.uEgim,b),r.uniform1f(s.uUzak,Math.max(1500,f*1.3)),r.uniform1f(s.uSacak,Math.max(9,h*.014)),r.uniform1f(s.uBordur,Math.max(13,g*.062));let w=(e,t,n)=>{r.enable(r.DEPTH_TEST),r.bindTexture(r.TEXTURE_2D,m.get(e)),r.uniform2f(s.uResim,e.naturalWidth,e.naturalHeight),r.uniform1f(s.uAcik,t),r.uniform1f(s.uKayma,n);for(let[e,t]of u)r.drawArrays(r.TRIANGLE_STRIP,e,t)};a&&o<1&&(w(a,h,0),r.clear(r.DEPTH_BUFFER_BIT),r.disable(r.DEPTH_TEST),r.uniform1f(s.uAcik,C),r.uniform1f(s.uKayma,S),r.uniform1f(s.uGolge,.5*e((o-.08)/.14)),r.drawArrays(r.TRIANGLE_STRIP,...d)),w(i,o>=1?h:C,S)}}}var n=2600;document.querySelectorAll(`[data-slayt]`).forEach(e=>{let r=t=>[...e.querySelectorAll(t)],i=r(`[data-rulo]`),a=r(`[data-resim]`),o=r(`[data-etiket]`),[s]=r(`canvas`),[c]=r(`[data-hali]`),[l]=r(`[data-duraklat]`);if(i.length<2||a.length!==i.length||!s||!c||!l)return;let u=matchMedia(`(prefers-reduced-motion: reduce)`).matches,d=null,f=0,p=0,m=!1,h=null,g=e=>{f=e;for(let t of[i,a,o])t.forEach((t,n)=>t.toggleAttribute(`data-acik`,e===n));i.forEach((t,n)=>e===n?t.setAttribute(`aria-current`,`true`):t.removeAttribute(`aria-current`)),c.href=i[e].href},_=()=>void d?.hazirla(a[(f+1)%a.length]).catch(()=>{});async function v(t,r=t<f?-1:1){if(p=t,m){h={i:t,yon:r};return}if(t===f)return;let i=f;m=!0;try{await d?.hazirla(a[t])}catch{m=!1,p=f,h=null;return}if(g(t),d&&!u?(e.setAttribute(`data-seriliyor`,``),await new Promise(e=>{let o=0,s=performance.now(),c=l=>{o+=Math.min(50,l-s)*(h===null?1:3),s=l;let u=Math.min(1,o/n);d?.ciz(a[t],a[i],u,r),u<1&&d?requestAnimationFrame(c):e()};requestAnimationFrame(c)}),e.removeAttribute(`data-seriliyor`)):d?.ciz(a[t],null,1),m=!1,_(),h!==null){let e=h;h=null,v(e.i,e.yon)}}let y=e=>void v((p+e+i.length)%i.length,e);i.forEach((e,t)=>{e.addEventListener(`click`,e=>{t===f||e.ctrlKey||e.metaKey||e.shiftKey||(e.preventDefault(),v(t))}),e.querySelector(`[data-sure]`)?.addEventListener(`animationend`,()=>{t===f&&y(1)})}),r(`[data-yon]`).forEach(e=>{e.hidden=!1,e.addEventListener(`click`,()=>y(e.dataset.yon===`-1`?-1:1))});for(let e of r(`[data-kaydir]`)){let t=null,n=!1;e.addEventListener(`pointerdown`,e=>{n=!1,t=e.pointerType!==`mouse`&&e.isPrimary?{x:e.clientX,y:e.clientY}:null}),e.addEventListener(`pointercancel`,()=>{t=null}),e.addEventListener(`pointerup`,e=>{if(!t)return;let r=e.clientX-t.x,i=e.clientY-t.y;t=null,Math.abs(r)<40||Math.abs(r)<Math.abs(i)*1.2||(n=!0,y(r<0?1:-1))}),e.addEventListener(`click`,e=>{n&&=(e.preventDefault(),!1)},!0)}if((d=t(s,c))&&(s.addEventListener(`webglcontextlost`,()=>{d=null,e.removeAttribute(`data-3b`)}),d.hazirla(a[0]).then(()=>{m||d?.ciz(a[f],null,1),e.setAttribute(`data-3b`,``),_(),new ResizeObserver(()=>{m||d?.ciz(a[f],null,1)}).observe(s)}).catch(()=>{d=null})),u)return;let b=new Set,x=(t,n)=>{n?b.add(t):b.delete(t),e.toggleAttribute(`data-bekliyor`,b.size>0)};e.addEventListener(`pointerover`,e=>{e.pointerType===`mouse`&&x(`fare`,!!e.target.closest(`a, button`))}),e.addEventListener(`pointerleave`,()=>x(`fare`,!1)),e.addEventListener(`focusin`,e=>x(`odak`,e.target.matches(`a:focus-visible`))),e.addEventListener(`focusout`,()=>x(`odak`,!1)),new IntersectionObserver(([e])=>x(`gorunmuyor`,!e.isIntersecting),{threshold:.3}).observe(e),l.hidden=!1,l.addEventListener(`click`,()=>{let e=!b.has(`dugme`);x(`dugme`,e),l.textContent=e?`Slaytı sürdür`:`Slaytı durdur`}),e.setAttribute(`data-donuyor`,``)});