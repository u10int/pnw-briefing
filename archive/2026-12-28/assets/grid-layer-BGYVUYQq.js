const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./geotiff-tU7DGMlT.js","./jsx-runtime-Wy9s6hX0.js","./src-B2UrvVC_.js","./src-CcQ0sFsV.css","./basedecoder-BuG7fe0q.js","./contours-BMltZyL4.js","./obsreports-DuBbDQSW.js"])))=>i.map(i=>d[i]);
import{t as e}from"./src-B2UrvVC_.js";import{bt as t,vt as n,yt as r}from"./obsreports-DuBbDQSW.js";var i=null,a=0,o=`field worker failed`,s=new Map;function c(){if(i||(i=[],typeof Worker>`u`))return i;let e=Math.min(3,Math.max(1,(navigator.hardwareConcurrency||2)-1));for(let t=0;t<e;t++)try{let e=new Worker(new URL(new URL(`fields.worker-Cpq2aUTe.js`,import.meta.url).href,``+import.meta.url),{type:`module`}),t={w:e,busy:0};e.onerror=()=>{t.dead=!0;for(let[e,n]of s)n.slot===t&&(s.delete(e),n.fail(Error(o)))},e.onmessage=e=>{let t=e.data,n=s.get(t.id);n&&(s.delete(t.id),n.slot.busy--,t.op===`error`?n.fail(Error(t.error)):n.ok(t))},i.push(t)}catch{}return i}function l(e){let t=c().filter(e=>!e.dead);if(!t.length)return null;let n=t.reduce((e,t)=>t.busy<e.busy?t:e),r=++a;return n.busy++,new Promise((t,i)=>{s.set(r,{ok:t,fail:i,slot:n}),n.w.postMessage({...e,id:r})})}async function u(t,n=!1){let r=t.startsWith(`data:`)?t:new URL(t,location.href).href,i=l({op:`decode`,url:r,first:n});if(i)try{return await i}catch(e){if(e.message!==o)throw e}let{fromArrayBuffer:a}=await e(async()=>{let{fromArrayBuffer:e}=await import(`./geotiff-tU7DGMlT.js`);return{fromArrayBuffer:e}},__vite__mapDeps([0,1,2,3,4]),import.meta.url),s=await fetch(r);if(!s.ok)throw Error(`${t} returned ${s.status}`);let c=await(await a(await s.arrayBuffer())).getImage(),[u,d,f,p]=c.getBoundingBox(),m=await c.readRasters({interleave:!1,samples:n?[0]:void 0});return{width:c.getWidth(),height:c.getHeight(),west:u,south:d,east:f,north:p,bands:Array.from(m)}}var d=e=>({width:e.width,height:e.height,west:e.west,south:e.south,east:e.east,north:e.north});async function f(t,n,r,i){let a=l({op:`contour`,grid:d(t),data:n,thresholds:r,passes:i});if(a)try{return(await a).lines}catch(e){if(e.message!==o)throw e}let{contourLines:s}=await e(async()=>{let{contourLines:e}=await import(`./contours-BMltZyL4.js`).then(e=>e.t);return{contourLines:e}},__vite__mapDeps([5,1,6,2,3]),import.meta.url);return s(t,n,r,i)}async function p(t,n,r,i){let a=t.width>120?4:2,s=l({op:`isobars`,grid:d(t),data:n,thresholds:r,passes:i,centrePasses:a});if(s)try{return await s}catch(e){if(e.message!==o)throw e}let{contourLines:c,pressureCenters:u}=await e(async()=>{let{contourLines:e,pressureCenters:t}=await import(`./contours-BMltZyL4.js`).then(e=>e.t);return{contourLines:e,pressureCenters:t}},__vite__mapDeps([5,1,6,2,3]),import.meta.url);return{lines:c(t,n,r,i),centers:u(t,n)}}var m=new Map;function h(e){return m.has(e)||m.set(e,(async()=>{let{width:t,height:n,west:r,south:i,east:a,north:o,bands:[s]}=await u(e,!0);return{width:t,height:n,data:s instanceof Float32Array?s:Float32Array.from(s),west:r,south:i,east:a,north:o}})()),m.get(e)}var g=-1e30,_=e=>(e+180)/360,v=e=>(1-Math.log(Math.tan(Math.PI/4+e*Math.PI/360))/Math.PI)/2;function y(e,t,n){let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)&&!e.isContextLost()){let t=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(`shader: ${t}`)}return r}function b(e,t,n){let r=e.createProgram(),i=y(e,e.VERTEX_SHADER,t),a=y(e,e.FRAGMENT_SHADER,n);if(e.attachShader(r,i),e.attachShader(r,a),e.linkProgram(r),e.deleteShader(i),e.deleteShader(a),!e.getProgramParameter(r,e.LINK_STATUS)&&!e.isContextLost())throw Error(`link: ${e.getProgramInfoLog(r)}`);let o=new Map;return{program:r,u:t=>(o.has(t)||o.set(t,e.getUniformLocation(r,t)),o.get(t))}}function x(e){e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1)}function S(e,t,n,r,i,a,o,s=e.NEAREST){let c=e.createTexture();return e.bindTexture(e.TEXTURE_2D,c),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),x(e),e.texImage2D(e.TEXTURE_2D,0,t,n,r,0,i,a,o),c}var C=class{gl;limit;map=new Map;constructor(e,t=72){this.gl=e,this.limit=t}get(e,t){let n=this.map.get(t);if(n)return this.map.delete(t),this.map.set(t,n),n;let r=this.gl,i=new Float32Array(t.length);for(let e=0;e<t.length;e++)i[e]=Number.isFinite(t[e])?t[e]:g;let a=r.getParameter(r.TEXTURE_BINDING_2D),o=S(r,r.R32F,e.width,e.height,r.RED,r.FLOAT,i);for(r.bindTexture(r.TEXTURE_2D,a),this.map.set(t,o);this.map.size>this.limit;){let[e,t]=this.map.entries().next().value;r.deleteTexture(t),this.map.delete(e)}return o}dispose(){for(let e of this.map.values())this.gl.deleteTexture(e);this.map.clear()}},w=new WeakMap,T=e=>(w.has(e)||w.set(e,new C(e)),w.get(e));function E(e){let t=e.createVertexArray();e.bindVertexArray(t);let n=e.createBuffer();return e.bindBuffer(e.ARRAY_BUFFER,n),e.bufferData(e.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,0,1,1,0,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindVertexArray(null),t}var D=`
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
`;function O(e,t,n){e.uniform4f(t.u(`uGeo`),n.west,n.north,(n.east-n.west)/n.width,(n.north-n.south)/n.height),e.uniform2i(t.u(`uSize`),n.width,n.height)}var k=e=>Float32Array.from(e.defaultProjectionData.mainMatrix),A=(e,t)=>e.width===t.width&&e.height===t.height&&e.west===t.west&&e.north===t.north&&e.east===t.east&&e.south===t.south,j=256,M=j,N=6,P=`#version 300 es
layout(location = 0) in vec2 aPos;
uniform mat4 uMatrix;
uniform vec4 uBounds;   // Web Mercator x0, y0 (north), x1, y1 (south)
out vec2 vMerc;
void main() {
  vMerc = mix(uBounds.xy, uBounds.zw, aPos);
  gl_Position = uMatrix * vec4(vMerc, 0.0, 1.0);
}`,F=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
${D}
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
}`,I=e=>{let t=parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255]};function L(e){let i=new Uint8Array(M*N*4),a=(e,t,n,r=255)=>{let[a,o,s]=I(n);i.set([a,o,s,r],(e*M+t)*4)};return e.kind===`ramp`?(e.ramp.colors.forEach((e,t)=>a(0,t,e)),{pixels:i,levels:e.ramp.levels,colors:e.ramp.colors.length,clampLow:!!e.ramp.clampLow}):e.kind===`ptype`?(r.forEach((e,t)=>n[e]&&a(0,t,n[e],205)),{pixels:i,levels:[0],colors:r.length,clampLow:!1}):(r.slice(1).forEach((e,n)=>(t[e]??t.rain).colors.forEach((e,t)=>a(n,t,e))),{pixels:i,levels:t.rain.levels,colors:t.rain.colors.length,clampLow:!1})}var R=e=>e.kind===`ramp`?`ramp:${e.ramp.label}:${e.ramp.levels.join(`,`)}`:e.kind,z=class{id;type=`custom`;renderingMode=`2d`;map;gl;prog;vao;lut;levelTex;lutKey=``;lutInfo;draw=null;t=0;smooth=!1;opacity=.85;constructor(e){this.id=e}onAdd(e,t){this.map=e,this.gl=t,this.prog=b(t,P,F),this.vao=E(t),this.lut=S(t,t.RGBA8,M,N,t.RGBA,t.UNSIGNED_BYTE,null),this.levelTex=S(t,t.R32F,j,1,t.RED,t.FLOAT,null)}onRemove(e,t){this.prog&&t.deleteProgram(this.prog.program),this.vao&&t.deleteVertexArray(this.vao),this.lut&&t.deleteTexture(this.lut),this.levelTex&&t.deleteTexture(this.levelTex)}setDraw(e,t=0){this.draw=e,this.t=t,this.map?.triggerRepaint()}setT(e){e!==this.t&&(this.t=e,this.map?.triggerRepaint())}setSmooth(e){this.smooth=e,this.map?.triggerRepaint()}setOpacity(e){this.opacity=e,this.map?.triggerRepaint()}render(e,t){let n=this.draw;if(!n||!this.prog||!this.vao||!this.lut||!this.levelTex)return;let r=this.prog,i=T(e),a=R(n.paint);if(a!==this.lutKey){this.lutInfo=L(n.paint),e.bindTexture(e.TEXTURE_2D,this.lut),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texSubImage2D(e.TEXTURE_2D,0,0,0,M,N,e.RGBA,e.UNSIGNED_BYTE,this.lutInfo.pixels);let t=new Float32Array(j).fill(3e38);t.set(this.lutInfo.levels.slice(0,j)),e.bindTexture(e.TEXTURE_2D,this.levelTex),e.texSubImage2D(e.TEXTURE_2D,0,0,0,j,1,e.RED,e.FLOAT,t),this.lutKey=a}let o=this.lutInfo,s=n.grid,c=!!n.b&&n.b!==n.a,l=!!n.auxA;e.useProgram(r.program);let u=(t,n,i)=>{e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,i),e.uniform1i(r.u(n),t)},d=i.get(s,n.a);u(0,`uA`,d),u(1,`uB`,c?i.get(s,n.b):d);let f=l?i.get(s,n.auxA):d;u(2,`uAuxA`,f),u(3,`uAuxB`,l&&n.auxB?i.get(s,n.auxB):f),u(4,`uLut`,this.lut),u(5,`uLevelTex`,this.levelTex),e.uniformMatrix4fv(r.u(`uMatrix`),!1,k(t)),e.uniform4f(r.u(`uBounds`),_(s.west),v(s.north),_(s.east),v(s.south)),O(e,r,s),e.uniform1i(r.u(`uHasB`),+!!c),e.uniform1i(r.u(`uHasAux`),+!!l),e.uniform1i(r.u(`uSmooth`),this.smooth&&n.paint.kind!==`ptype`?1:0),e.uniform1i(r.u(`uClampLow`),+!!o.clampLow),e.uniform1f(r.u(`uT`),c?this.t:0),e.uniform1f(r.u(`uOpacity`),this.opacity),e.uniform1i(r.u(`uMode`),n.paint.kind===`ptype`?1:n.paint.kind===`refc`?2:0),e.uniform1i(r.u(`uNLevels`),Math.min(o.levels.length,j)),e.uniform1i(r.u(`uNColors`),o.colors),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.bindVertexArray(this.vao),e.drawArrays(e.TRIANGLES,0,6),e.bindVertexArray(null),e.activeTexture(e.TEXTURE0)}};export{p as _,_ as a,b as c,O as d,S as f,u as g,f as h,T as i,x as l,h as m,D as n,v as o,E as p,g as r,k as s,z as t,A as u};