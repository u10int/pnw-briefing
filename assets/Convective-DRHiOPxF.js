const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./geotiff-Cy0kwpAn.js","./rolldown-runtime-XKyaHtl9.js","./preload-helper-CRzLMJPS.js","./basedecoder-BuG7fe0q.js","./contours-f_fSZpAp.js","./obsreports-BqkmO_Kt.js","./src-DM5Gsq1c.js","./src-CXUTzsjT.css","./obsreports-qvkd0SPb.css"])))=>i.map(i=>d[i]);
import{r as e}from"./rolldown-runtime-XKyaHtl9.js";import{U as t,g as n,m as r,p as i,rt as a}from"./src-DM5Gsq1c.js";import{Ft as o,G as s,It as c,J as l,K as u,Mn as d,Pt as f,W as ee,Y as te,bt as p,i as ne,q as re,sn as m}from"./obsreports-BqkmO_Kt.js";import{t as h}from"./preload-helper-CRzLMJPS.js";var g=null,_=0,v=`field worker failed`,y=new Map;function b(){if(g||(g=[],typeof Worker>`u`))return g;let e=Math.min(3,Math.max(1,(navigator.hardwareConcurrency||2)-1));for(let t=0;t<e;t++)try{let e=new Worker(new URL(new URL(`fields.worker-Cpq2aUTe.js`,import.meta.url).href,``+import.meta.url),{type:`module`}),t={w:e,busy:0};e.onerror=()=>{t.dead=!0;for(let[e,n]of y)n.slot===t&&(y.delete(e),n.fail(Error(v)))},e.onmessage=e=>{let t=e.data,n=y.get(t.id);n&&(y.delete(t.id),n.slot.busy--,t.op===`error`?n.fail(Error(t.error)):n.ok(t))},g.push(t)}catch{}return g}function x(e){let t=b().filter(e=>!e.dead);if(!t.length)return null;let n=t.reduce((e,t)=>t.busy<e.busy?t:e),r=++_;return n.busy++,new Promise((t,i)=>{y.set(r,{ok:t,fail:i,slot:n}),n.w.postMessage({...e,id:r})})}async function S(e,t=!1){let n=e.startsWith(`data:`)?e:new URL(e,location.href).href,r=x({op:`decode`,url:n,first:t});if(r)try{return await r}catch(e){if(e.message!==v)throw e}let{fromArrayBuffer:i}=await h(async()=>{let{fromArrayBuffer:e}=await import(`./geotiff-Cy0kwpAn.js`);return{fromArrayBuffer:e}},__vite__mapDeps([0,1,2,3]),import.meta.url),a=await fetch(n);if(!a.ok)throw Error(`${e} returned ${a.status}`);let o=await(await i(await a.arrayBuffer())).getImage(),[s,c,l,u]=o.getBoundingBox(),d=await o.readRasters({interleave:!1,samples:t?[0]:void 0});return{width:o.getWidth(),height:o.getHeight(),west:s,south:c,east:l,north:u,bands:Array.from(d)}}var C=e=>({width:e.width,height:e.height,west:e.west,south:e.south,east:e.east,north:e.north});async function ie(e,t,n,r){let i=x({op:`contour`,grid:C(e),data:t,thresholds:n,passes:r});if(i)try{return(await i).lines}catch(e){if(e.message!==v)throw e}let{contourLines:a}=await h(async()=>{let{contourLines:e}=await import(`./contours-f_fSZpAp.js`).then(e=>e.t);return{contourLines:e}},__vite__mapDeps([4,1,5,6,7,8]),import.meta.url);return a(e,t,n,r)}async function ae(e,t,n,r){let i=e.width>120?4:2,a=x({op:`isobars`,grid:C(e),data:t,thresholds:n,passes:r,centrePasses:i});if(a)try{return await a}catch(e){if(e.message!==v)throw e}let{contourLines:o,pressureCenters:s}=await h(async()=>{let{contourLines:e,pressureCenters:t}=await import(`./contours-f_fSZpAp.js`).then(e=>e.t);return{contourLines:e,pressureCenters:t}},__vite__mapDeps([4,1,5,6,7,8]),import.meta.url);return{lines:o(e,t,n,r),centers:s(e,t)}}var w=new Map;function T(e){return w.has(e)||w.set(e,(async()=>{let{width:t,height:n,west:r,south:i,east:a,north:o,bands:[s]}=await S(e,!0);return{width:t,height:n,data:s instanceof Float32Array?s:Float32Array.from(s),west:r,south:i,east:a,north:o}})()),w.get(e)}var E=-1e30,D=e=>(e+180)/360,O=e=>(1-Math.log(Math.tan(Math.PI/4+e*Math.PI/360))/Math.PI)/2;function k(e,t,n){let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)&&!e.isContextLost()){let t=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(`shader: ${t}`)}return r}function A(e,t,n){let r=e.createProgram(),i=k(e,e.VERTEX_SHADER,t),a=k(e,e.FRAGMENT_SHADER,n);if(e.attachShader(r,i),e.attachShader(r,a),e.linkProgram(r),e.deleteShader(i),e.deleteShader(a),!e.getProgramParameter(r,e.LINK_STATUS)&&!e.isContextLost())throw Error(`link: ${e.getProgramInfoLog(r)}`);let o=new Map;return{program:r,u:t=>(o.has(t)||o.set(t,e.getUniformLocation(r,t)),o.get(t))}}function j(e){e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1)}function M(e,t,n,r,i,a,o,s=e.NEAREST){let c=e.createTexture();return e.bindTexture(e.TEXTURE_2D,c),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),j(e),e.texImage2D(e.TEXTURE_2D,0,t,n,r,0,i,a,o),c}var oe=class{gl;limit;map=new Map;constructor(e,t=72){this.gl=e,this.limit=t}get(e,t){let n=this.map.get(t);if(n)return this.map.delete(t),this.map.set(t,n),n;let r=this.gl,i=new Float32Array(t.length);for(let e=0;e<t.length;e++)i[e]=Number.isFinite(t[e])?t[e]:E;let a=r.getParameter(r.TEXTURE_BINDING_2D),o=M(r,r.R32F,e.width,e.height,r.RED,r.FLOAT,i);for(r.bindTexture(r.TEXTURE_2D,a),this.map.set(t,o);this.map.size>this.limit;){let[e,t]=this.map.entries().next().value;r.deleteTexture(t),this.map.delete(e)}return o}dispose(){for(let e of this.map.values())this.gl.deleteTexture(e);this.map.clear()}},N=new WeakMap,P=e=>(N.has(e)||N.set(e,new oe(e)),N.get(e));function F(e){let t=e.createVertexArray();e.bindVertexArray(t);let n=e.createBuffer();return e.bindBuffer(e.ARRAY_BUFFER,n),e.bufferData(e.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,0,1,1,0,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindVertexArray(null),t}var I=`
const float PI = 3.141592653589793;
const float MISSING = -1.0e30;
bool miss(float v) { return v < -1.0e29; }
// x: west, y: north, z: degrees per column, w: degrees per row
uniform vec4 uGeo;
uniform ivec2 uSize;
// Fractional grid position (cell centres at whole numbers) of a Web Mercator point.
vec2 gridPos(vec2 merc) {
  float lon = merc.x * 360.0 - 180.0;
  float lat = degrees(atan(sinh(PI * (1.0 - 2.0 * merc.y))));
  return vec2((lon - uGeo.x) / uGeo.z, (uGeo.y - lat) / uGeo.w) - 0.5;
}
bool inside(vec2 f) {
  return f.x >= -0.5 && f.y >= -0.5 && f.x < float(uSize.x) - 0.5 && f.y < float(uSize.y) - 0.5;
}
float tap(sampler2D s, ivec2 p) { return texelFetch(s, clamp(p, ivec2(0), uSize - 1), 0).r; }
`;function L(e,t,n){e.uniform4f(t.u(`uGeo`),n.west,n.north,(n.east-n.west)/n.width,(n.north-n.south)/n.height),e.uniform2i(t.u(`uSize`),n.width,n.height)}var R=e=>Float32Array.from(e.defaultProjectionData.mainMatrix),z=(e,t)=>e.width===t.width&&e.height===t.height&&e.west===t.west&&e.north===t.north&&e.east===t.east&&e.south===t.south,B=256,V=B,H=6,U=`#version 300 es
layout(location = 0) in vec2 aPos;
uniform mat4 uMatrix;
uniform vec4 uBounds;   // Web Mercator x0, y0 (north), x1, y1 (south)
out vec2 vMerc;
void main() {
  vMerc = mix(uBounds.xy, uBounds.zw, aPos);
  gl_Position = uMatrix * vec4(vMerc, 0.0, 1.0);
}`,W=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
${I}
uniform sampler2D uA, uB, uAuxA, uAuxB, uLut, uLevelTex;
uniform bool uHasB, uHasAux, uSmooth, uClampLow;
uniform float uT, uOpacity;
uniform int uMode, uNLevels, uNColors;
in vec2 vMerc;
out vec4 fragColor;

// One cell, blended between the two times (a missing side falls back to the other).
float cell(ivec2 p) {
  float a = tap(uA, p);
  if (!uHasB || uT <= 0.0) return a;
  float b = tap(uB, p);
  if (miss(a)) return b;
  if (miss(b)) return a;
  return mix(a, b, uT);
}
// Categories take the nearer time.
float category(sampler2D a, sampler2D b, bool hasB, ivec2 p) {
  return (hasB && uT >= 0.5) ? tap(b, p) : tap(a, p);
}

vec4 cr(float t) {
  float t2 = t * t, t3 = t2 * t;
  return vec4((-t3 + 2.0 * t2 - t), (3.0 * t3 - 5.0 * t2 + 2.0), (-3.0 * t3 + 4.0 * t2 + t), (t3 - t2)) * 0.5;
}

// Catmull-Rom bicubic, clamped to the four surrounding cells so it never overshoots. If any of the
// 16 taps is missing, bilinear over the surrounding cells that exist, so data edges stay clean.
float bicubic(vec2 f) {
  vec2 fl = floor(f);
  ivec2 i0 = ivec2(fl);
  vec2 t = f - fl;
  float c00 = cell(i0), c10 = cell(i0 + ivec2(1, 0)), c01 = cell(i0 + ivec2(0, 1)), c11 = cell(i0 + ivec2(1, 1));
  float lo = 1.0e38, hi = -1.0e38, ws = 0.0, s = 0.0;
  vec4 c = vec4(c00, c10, c01, c11);
  vec4 bw = vec4((1.0 - t.x) * (1.0 - t.y), t.x * (1.0 - t.y), (1.0 - t.x) * t.y, t.x * t.y);
  for (int k = 0; k < 4; k++) {
    if (!miss(c[k])) { lo = min(lo, c[k]); hi = max(hi, c[k]); s += c[k] * bw[k]; ws += bw[k]; }
  }
  if (ws <= 0.0) return MISSING;
  vec4 wx = cr(t.x), wy = cr(t.y);
  float sum = 0.0;
  for (int j = 0; j < 4; j++) {
    float row = 0.0;
    for (int i = 0; i < 4; i++) {
      float v = cell(i0 + ivec2(i - 1, j - 1));
      if (miss(v)) return s / ws;
      row += wx[i] * v;
    }
    sum += wy[j] * row;
  }
  return clamp(sum, lo, hi);
}

vec4 lut(int bin, int row) { return texelFetch(uLut, ivec2(clamp(bin, 0, uNColors - 1), row), 0); }

float level(int k) { return texelFetch(uLevelTex, ivec2(k, 0), 0).r; }

vec4 ramp(float v, int row) {
  if (v < level(0)) return uClampLow ? lut(0, row) : vec4(0.0);
  // the last level at or below v, by binary search (8 steps cover 256 levels)
  int lo = 0, hi = uNLevels - 1;
  for (int i = 0; i < 9; i++) {
    if (lo >= hi) break;
    int mid = (lo + hi + 1) / 2;
    if (v >= level(mid)) lo = mid; else hi = mid - 1;
  }
  return lut(lo, row);
}

void main() {
  vec2 f = gridPos(vMerc);
  if (!inside(f)) discard;
  ivec2 near = ivec2(floor(f + 0.5));
  vec4 color;
  if (uMode == 1) {
    int code = int(category(uA, uB, uHasB, near) + 0.5);
    if (code <= 0) discard;
    color = lut(code, 0);
  } else {
    float v = uSmooth ? bicubic(f) : cell(near);
    if (miss(v)) discard;
    if (uMode == 2) {
      if (!(v >= 5.0)) discard;
      int code = uHasAux ? int(category(uAuxA, uAuxB, uHasB, near) + 0.5) : 1;
      if (code < 1 || code > 5) code = 1;
      color = ramp(v, code - 1);
    } else {
      color = ramp(v, 0);
    }
  }
  float a = color.a * uOpacity;
  fragColor = vec4(color.rgb * a, a);
}`,G=e=>{let t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255]};function K(e){let t=new Uint8Array(V*H*4),n=(e,n,r,i=255)=>{let[a,o,s]=G(r);t.set([a,o,s,i],(e*V+n)*4)};return e.kind===`ramp`?(e.ramp.colors.forEach((e,t)=>n(0,t,e)),{pixels:t,levels:e.ramp.levels,colors:e.ramp.colors.length,clampLow:!!e.ramp.clampLow}):e.kind===`ptype`?(o.forEach((e,t)=>f[e]&&n(0,t,f[e],205)),{pixels:t,levels:[0],colors:o.length,clampLow:!1}):(o.slice(1).forEach((e,t)=>(c[e]??c.rain).colors.forEach((e,r)=>n(t,r,e))),{pixels:t,levels:c.rain.levels,colors:c.rain.colors.length,clampLow:!1})}var se=e=>e.kind===`ramp`?`ramp:${e.ramp.label}:${e.ramp.levels.join(`,`)}`:e.kind,ce=class{id;type=`custom`;renderingMode=`2d`;map;gl;prog;vao;lut;levelTex;lutKey=``;lutInfo;draw=null;t=0;smooth=!1;opacity=.85;constructor(e){this.id=e}onAdd(e,t){this.map=e,this.gl=t,this.prog=A(t,U,W),this.vao=F(t),this.lut=M(t,t.RGBA8,V,H,t.RGBA,t.UNSIGNED_BYTE,null),this.levelTex=M(t,t.R32F,B,1,t.RED,t.FLOAT,null)}onRemove(e,t){this.prog&&t.deleteProgram(this.prog.program),this.vao&&t.deleteVertexArray(this.vao),this.lut&&t.deleteTexture(this.lut),this.levelTex&&t.deleteTexture(this.levelTex)}setDraw(e,t=0){this.draw=e,this.t=t,this.map?.triggerRepaint()}setT(e){e!==this.t&&(this.t=e,this.map?.triggerRepaint())}setSmooth(e){this.smooth=e,this.map?.triggerRepaint()}setOpacity(e){this.opacity=e,this.map?.triggerRepaint()}render(e,t){let n=this.draw;if(!n||!this.prog||!this.vao||!this.lut||!this.levelTex)return;let r=this.prog,i=P(e),a=se(n.paint);if(a!==this.lutKey){this.lutInfo=K(n.paint),e.bindTexture(e.TEXTURE_2D,this.lut),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texSubImage2D(e.TEXTURE_2D,0,0,0,V,H,e.RGBA,e.UNSIGNED_BYTE,this.lutInfo.pixels);let t=new Float32Array(B).fill(3e38);t.set(this.lutInfo.levels.slice(0,B)),e.bindTexture(e.TEXTURE_2D,this.levelTex),e.texSubImage2D(e.TEXTURE_2D,0,0,0,B,1,e.RED,e.FLOAT,t),this.lutKey=a}let o=this.lutInfo,s=n.grid,c=!!n.b&&n.b!==n.a,l=!!n.auxA;e.useProgram(r.program);let u=(t,n,i)=>{e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,i),e.uniform1i(r.u(n),t)},d=i.get(s,n.a);u(0,`uA`,d),u(1,`uB`,c?i.get(s,n.b):d);let f=l?i.get(s,n.auxA):d;u(2,`uAuxA`,f),u(3,`uAuxB`,l&&n.auxB?i.get(s,n.auxB):f),u(4,`uLut`,this.lut),u(5,`uLevelTex`,this.levelTex),e.uniformMatrix4fv(r.u(`uMatrix`),!1,R(t)),e.uniform4f(r.u(`uBounds`),D(s.west),O(s.north),D(s.east),O(s.south)),L(e,r,s),e.uniform1i(r.u(`uHasB`),+!!c),e.uniform1i(r.u(`uHasAux`),+!!l),e.uniform1i(r.u(`uSmooth`),this.smooth&&n.paint.kind!==`ptype`?1:0),e.uniform1i(r.u(`uClampLow`),+!!o.clampLow),e.uniform1f(r.u(`uT`),c?this.t:0),e.uniform1f(r.u(`uOpacity`),this.opacity),e.uniform1i(r.u(`uMode`),n.paint.kind===`ptype`?1:n.paint.kind===`refc`?2:0),e.uniform1i(r.u(`uNLevels`),Math.min(o.levels.length,B)),e.uniform1i(r.u(`uNColors`),o.colors),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.bindVertexArray(this.vao),e.drawArrays(e.TRIANGLES,0,6),e.bindVertexArray(null),e.activeTexture(e.TEXTURE0)}},q=e(a(),1);function J(e,t=!0){let[n,r]=q.useState(null);return q.useEffect(()=>{if(!t)return;let n=!1,i=e.domain,a=()=>h(()=>import(`./spcmd-_AvY7oSE.js`).then(e=>e.currentMds({west:i.lon_min,south:i.lat_min,east:i.lon_max,north:i.lat_max})),[],import.meta.url).then(e=>{n||r(e)}).catch(()=>{});a();let o=setInterval(a,6e5);return()=>{n=!0,clearInterval(o)}},[t]),n}var Y=t(),X={TSTM:{name:`General thunderstorms`,fill:`#C1E9C1`},MRGL:{name:`Marginal`,fill:`#66A366`},SLGT:{name:`Slight`,fill:`#FFE066`},ENH:{name:`Enhanced`,fill:`#FFA366`},MDT:{name:`Moderate`,fill:`#E06666`},HIGH:{name:`High`,fill:`#EE99EE`}},Z={tornado:`#d1272e`,wind:`#2a6fdb`,hail:`#1e9e4a`},le={TSTM:`Thunder`,MRGL:`Marginal`,SLGT:`Slight`,ENH:`Enhanced`,MDT:`Moderate`,HIGH:`High`},ue={tornado:`Tornado`,wind:`Wind`,hail:`Hail`,severe:`Severe`};function de(e){let t=new Map;for(let n of e){if(n.kind===`cat`||n.dn<=0)continue;let e=t.get(n.kind)??{kind:n.kind,name:ue[n.kind]??n.kind,pct:null,sig:!1};if(n.sig)e.sig=!0;else{let t=parseFloat(n.label),r=Number.isFinite(t)?Math.round(t<=1?t*100:t):null;r!=null&&(e.pct==null||r>e.pct)&&(e.pct=r)}t.set(n.kind,e)}return[`tornado`,`wind`,`hail`,`severe`].flatMap(e=>t.has(e)?[t.get(e)]:[])}function Q({children:e}){return(0,Y.jsx)(`h3`,{className:`mb-2.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase`,children:e})}function $(e){return!e.mag||e.mag===`UNK`?``:e.type===`hail`?`${(e.mag/100).toFixed(2)} in`:e.type===`wind`?`${e.mag} mph`:e.mag.startsWith(`EF`)?e.mag:`EF${e.mag}`}function fe({names:e}){return e.length?(0,Y.jsx)(Y.Fragment,{children:e.map((e,t)=>(0,Y.jsxs)(`span`,{children:[t>0&&`, `,(0,Y.jsx)(`button`,{type:`button`,onClick:()=>p(e),className:`hover:underline`,children:e})]},e))}):(0,Y.jsx)(`span`,{className:`text-muted-foreground`,children:`no forecast locations, but the area reaches the map`})}function pe({data:e,part:t}){let a=e.convective,o=J(e);if(!a)return null;let c=t!==`outlook`,f=t!==`now`,p=a.outlooks.filter(e=>e.areas.length),h=e=>e.filter(e=>e.kind===`cat`).sort((e,t)=>t.rank-e.rank);return(0,Y.jsxs)(ee,{children:[(0,Y.jsxs)(l,{children:[(0,Y.jsx)(te,{children:t===`outlook`?`Thunderstorm outlook`:t===`now`?`Thunderstorms now and lately`:`Thunderstorms`}),(0,Y.jsx)(re,{info:t===`outlook`?`The Storm Prediction Center's convective outlook for each day.`:t===`now`?`The Storm Prediction Center's mesoscale discussions for the area right now, and storm reports from the last three days.`:`The Storm Prediction Center's mesoscale discussions for the area right now, its convective outlook for each day, and storm reports from the last three days.`,children:t===`outlook`?`SPC's thunderstorm outlook for each day.`:t===`now`?`SPC discussions now and recent storm reports.`:`SPC outlooks, discussions and storm reports.`}),(0,Y.jsx)(s,{className:`flex flex-wrap gap-2`,children:t===`now`&&(0,Y.jsx)(ne,{req:{mode:`totals`,variable:`storms`,days:1},label:`Discussions and reports on the map`})})]}),(0,Y.jsxs)(u,{className:`space-y-6`,children:[c&&(0,Y.jsxs)(`section`,{children:[(0,Y.jsx)(Q,{children:`Mesoscale discussions`}),o==null?(0,Y.jsx)(`p`,{className:`text-sm text-muted-foreground`,children:`Checking SPC for current discussions…`}):o.length?(0,Y.jsx)(`ul`,{className:`space-y-3`,children:o.map(e=>(0,Y.jsxs)(`li`,{className:`text-sm`,children:[(0,Y.jsxs)(`p`,{className:`font-medium`,children:[`MD `,e.number,`: `,e.concerning,(0,Y.jsx)(`a`,{href:e.url,target:`_blank`,rel:`noopener`,className:`ml-1.5 inline-flex align-[-2px] text-muted-foreground hover:text-foreground`,"aria-label":`Open MD ${e.number} on spc.noaa.gov`,children:(0,Y.jsx)(d,{className:`size-3.5`})})]}),(0,Y.jsxs)(`p`,{className:`text-xs text-muted-foreground`,children:[e.areas,e.start&&e.end&&(0,Y.jsxs)(Y.Fragment,{children:[` · valid `,i(e.start),` – `,i(e.end,!0).replace(/^\S+ \S+ /,``)]}),e.watch&&(0,Y.jsxs)(Y.Fragment,{children:[` · watch `,e.watch,`% likely`]})]}),e.summary&&(0,Y.jsx)(`p`,{className:`mt-1 text-pretty`,children:e.summary})]},e.number))}):(0,Y.jsx)(`p`,{className:`text-sm text-muted-foreground`,children:`No mesoscale discussions for the region right now.`})]}),f&&(0,Y.jsxs)(`section`,{children:[(0,Y.jsx)(Q,{children:`Convective outlook`}),p.length?(0,Y.jsx)(`ul`,{className:`divide-y divide-border/70 rounded-md border text-sm`,children:p.map(e=>{let t=h(e.areas),i=de(e.areas);return(0,Y.jsxs)(`li`,{className:`grid gap-x-5 gap-y-2 px-3 py-3 sm:grid-cols-[88px_1fr]`,children:[(0,Y.jsxs)(`div`,{className:`flex items-baseline gap-2 sm:block`,children:[e.valid?(0,Y.jsxs)(`p`,{className:`font-semibold`,children:[r(e.valid).wd,` `,(0,Y.jsx)(`span`,{className:`font-normal text-muted-foreground tabular-nums`,children:r(e.valid).md})]}):(0,Y.jsxs)(`p`,{className:`font-semibold`,children:[`Day `,e.day]}),e.valid&&(0,Y.jsxs)(`p`,{className:`text-xs text-muted-foreground`,children:[`Day `,e.day]})]}),(0,Y.jsxs)(`div`,{className:`min-w-0 space-y-2`,children:[t.map(e=>{let t=e.fill??X[e.label]?.fill??`#ccc`;return(0,Y.jsxs)(`div`,{className:`grid grid-cols-[auto_1fr] items-baseline gap-x-3`,children:[(0,Y.jsx)(`span`,{className:`inline-flex min-w-[84px] sm:min-w-[104px] justify-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-black/10`,style:{background:t,color:n(t)},children:le[e.label]??e.name}),(0,Y.jsx)(`p`,{className:`min-w-0 text-pretty`,children:(0,Y.jsx)(fe,{names:e.points})})]},e.label)}),i.length>0&&(0,Y.jsxs)(`div`,{className:`flex flex-wrap items-center gap-1.5 pt-0.5`,children:[(0,Y.jsx)(`span`,{className:`mr-0.5 text-xs text-muted-foreground`,children:`Severe probability`}),i.map(e=>(0,Y.jsxs)(m,{variant:`outline`,className:`tabular-nums`,children:[e.name,` `,(0,Y.jsx)(`span`,{className:`font-semibold`,children:e.pct==null?``:`${e.pct}%`}),e.sig&&(0,Y.jsx)(`span`,{className:`text-muted-foreground`,children:`· significant`})]},e.kind))]})]})]},e.day)})}):(0,Y.jsx)(`p`,{className:`text-sm text-muted-foreground`,children:`No thunderstorms in SPC's outlook for the region.`})]}),c&&(0,Y.jsxs)(`section`,{children:[(0,Y.jsx)(Q,{children:`Storm reports, last three days`}),a.reports.length?(0,Y.jsx)(`div`,{className:`overflow-x-auto`,children:(0,Y.jsx)(`table`,{className:`w-full min-w-[560px] text-sm`,children:(0,Y.jsx)(`tbody`,{children:a.reports.map((e,t)=>(0,Y.jsxs)(`tr`,{className:`border-b border-border/60 align-top last:border-b-0`,children:[(0,Y.jsx)(`td`,{className:`py-1.5 pr-3 whitespace-nowrap text-muted-foreground tabular-nums`,children:i(e.time)}),(0,Y.jsxs)(`td`,{className:`py-1.5 pr-3 whitespace-nowrap`,children:[(0,Y.jsx)(`span`,{className:`mr-1.5 inline-block size-2.5 rounded-full align-[1px]`,style:{background:Z[e.type]},"aria-hidden":!0}),e.type===`tornado`?`Tornado`:e.type===`wind`?`Wind`:`Hail`,$(e)&&(0,Y.jsxs)(`span`,{className:`tabular-nums`,children:[` `,$(e)]})]}),(0,Y.jsxs)(`td`,{className:`py-1.5 pr-3 whitespace-nowrap`,children:[e.location,`, `,e.state]}),(0,Y.jsx)(`td`,{className:`py-1.5 text-xs text-muted-foreground`,children:e.comments})]},t))})})}):(0,Y.jsx)(`p`,{className:`text-sm text-muted-foreground`,children:`No tornado, wind or hail reports in the region.`})]})]})]})}export{ae as S,M as _,J as a,ie as b,E as c,O as d,R as f,L as g,z as h,$ as i,P as l,j as m,Z as n,ce as o,A as p,X as r,I as s,pe as t,D as u,F as v,S as x,T as y};