/* dunia.js: satu dunia lukisan yang dijelajahi satu kamera. WebGL2, tanpa pustaka.
   Tiap lukisan punya "peta" kecil: merah = kedalaman, hijau = tertiup angin, biru = mengalir (air dan awan). */
'use strict';
window.Dunia = (() => {
const VS = `#version 300 es
in vec2 a; uniform vec4 uR,uC; uniform float uRot; uniform vec2 uPv,uV; uniform vec3 uBuka; out vec2 v;
void main(){ v=a; vec2 p=(a-uPv)*uR.zw; float Z=0.; if(uBuka.z>0.){ float b=uBuka.y/uR.z; if(abs(b)<1e-6) b=1e-6; Z=(cos(uBuka.x)-cos(uBuka.x+b*p.x))/b; p.x=(sin(uBuka.x+b*p.x)-sin(uBuka.x))/b; } float c=cos(uRot),n=sin(uRot); p=mat2(c,n,-n,c)*p+uR.xy+uPv*uR.zw;
 vec2 q=p-uC.xy; c=cos(uC.w); n=sin(uC.w); q=mat2(c,n,-n,c)*q*uC.z; gl_Position=vec4(q/uV*vec2(2.,-2.),0.,uBuka.z>0.?1.-Z/uBuka.z:1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D uT,uK; uniform float uA,uTm,uBlur,uF,uAngin,uAir,uPuls,uPeta,uKoi; uniform vec2 uP,uCp,uUk; uniform vec4 uAy,uAe,uTepi; uniform vec3 uTint,uBuka; uniform vec4 uRiak;
vec3 K(vec2 p){ return texture(uK,clamp(p,.004,.996)).rgb; }
vec4 T(vec2 p){ if(uBlur<=.05) return texture(uT,p); vec2 r=exp2(uBlur)*.75/vec2(textureSize(uT,0)); return (texture(uT,p+r*vec2(.8,.3),uBlur)+texture(uT,p+r*vec2(-.3,.8),uBlur)+texture(uT,p-r*vec2(.8,.3),uBlur)+texture(uT,p-r*vec2(-.3,.8),uBlur))*.25; }
void main(){
 vec2 p=v; float f=uTm, kr=0.; vec4 c;
 if(uKoi>0.){ float e=1.-p.x; p.y+=sin(p.x*5.2+f*4.6)*.075*e*e*uKoi; }
 if(uPeta>.5){
  vec2 g=uP+uPuls*(p-uCp); float d=K(p).r; d=K(p-(d-uF)*g).r; p-=(d-uF)*g; vec3 k=K(p);
  if(uAy.w>0.){ vec2 r=uUk/uUk.x, e=(p-uAe.xy)/uAe.zw; float m=smoothstep(1.,.55,length(e))*uAy.w; vec2 q=(p-uAy.xy)*r; float s=sin(-uAy.z*m),n=cos(uAy.z*m); q=mat2(n,s,-s,n)*q; p=q/r+uAy.xy; }
  float sp=uUk.y/uUk.x; vec2 w=vec2(p.x,p.y*sp);
  float a=sin(w.x*9.+w.y*5.+f*1.05)+.55*sin(w.x*21.-w.y*13.+f*1.8)+.35*sin(w.x*47.+w.y*38.+f*3.);
  float b=cos(w.x*7.-w.y*9.+f*.9)+.5*sin(w.y*26.+w.x*11.+f*2.1);
  p-=vec2(a,b*.5/sp)*k.g*uAngin;
  float langit=k.b*smoothstep(.09,.03,d), air=k.b*smoothstep(.05,.11,d);
  p-=vec2(sin(w.y*62.+f*1.5)+.6*sin(w.y*104.-f*2.1+w.x*8.),.3*sin(w.x*24.+f*1.2))*air*uAir;
  if(uRiak.w>0.&&air>.01){ vec2 q=(p-uRiak.xy)*vec2(1.,sp); float e=length(q)+1e-4, h=e-uRiak.z*.17; float lg=exp(-h*h*230.)*exp(-uRiak.z*.75)*uRiak.w*smoothstep(0.,.25,uRiak.z); kr=sin(h*95.+1.2)*lg; p-=q/e*(sin(h*95.)*lg*.016+sin(e*46.-f*1.7)*exp(-e*3.2)*.0022)*air; }
  if(langit>.02&&uAir>0.){ float h=fract(f*.012),j=fract(h+.5); vec2 l=vec2(.07,0.)*langit; c=mix(T(p-l*(h-.5)),T(p-l*(j-.5)),abs(h*2.-1.)); } else c=T(p);
  c.rgb+=c.a*air*max(0.,kr)*vec3(.22,.20,.17);
  if(air>.05){ vec2 s=p*vec2(80.,80.*sp*1.6),i=floor(s); float n=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453); s=fract(s)-.5; c.rgb+=c.a*air*step(.86,n)*pow(max(0.,sin(f*1.1+n*90.)),14.)*smoothstep(.5,.05,length(s*vec2(1.,2.4)))*vec3(1.,.94,.8)*.75; }
 } else if(uBuka.z>0.&&!gl_FrontFacing) c=texture(uK,vec2(1.-v.x,v.y)); else c=T(p); /* sisi dalam sampul */
 vec4 e=smoothstep(vec4(0.),max(uTepi,vec4(1e-5)),vec4(v,1.-v)); c*=e.x*e.y*e.z*e.w; /* tepi melebur: kiri, atas, kanan, bawah */
 vec2 g2=min(v,1.-v)/max(fwidth(v),vec2(1e-6)); c*=clamp(min(g2.x,g2.y)+.2,0.,1.); /* tepi miring tidak bergerigi */
 c.rgb*=uTint; o=c*uA;
}`;
const VP = `#version 300 es
in vec4 a; uniform vec2 uV; uniform float uTm,uDp,uG; out vec4 k; out float r;
void main(){ float s=.55+a.z*.8,t=uTm; vec2 p; if(a.w<.62){ p=vec2(fract(a.x+t*.011*s+sin(t*.42+a.w*40.)*.035),fract(a.y+t*.021*s)); r=t*(.5+a.z)+a.w*60.; k=vec4(a.w/.62,0.,.92,sin(t*1.1+a.w*50.)); gl_PointSize=uDp*(9.+a.z*9.)*uG; }
 else { p=vec2(fract(a.x+sin(t*.19+a.w*30.)*.05+uDp*0.),fract(a.y-t*.011*s)); r=0.; k=vec4(0.,1.,.3+.7*(.5+.5*sin(t*.9+a.w*90.)),0.); gl_PointSize=uDp*(12.+a.z*22.)*uG; }
 p=p*1.12-.06; gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.); }`;
const FP = `#version 300 es
precision mediump float; in vec4 k; in float r; uniform float uA; out vec4 o;
void main(){ vec2 p=gl_PointCoord*2.-1.; if(k.y>.5){ float d=length(p); float a=exp(-d*d*9.)*.95+exp(-d*d*2.2)*.22*step(d,1.); a*=smoothstep(1.,.7,d)*k.z*uA; o=vec4(vec3(1.,.95,.76)*a,a*.35); return; }
 float c=cos(r),s=sin(r); p=mat2(c,s,-s,c)*p; p.y/=.32+.5*abs(k.w); float d=length(vec2(p.x*1.05,p.y*1.5)); float a=smoothstep(1.,.86,d+.16*p.x*p.x)*k.z*uA; vec3 w=mix(vec3(.98,.66,.77),vec3(1.,.90,.93),k.x); o=vec4(w*(.95+.05*p.x)*a,a); }`;
const klem = (v,a=0,b=1) => Math.min(b,Math.max(a,v)), campur = (a,b,t) => a+(b-a)*t, halus = t => t*t*(3-2*t);
/* memperbesar dan bergeser dihitung sekaligus (van Wijk & Nuij), jadi kamera tidak terasa mundur-maju */
function lintasan(A,B) {
  const w0 = 1/A.z, w1 = 1/B.z, L = 832, dx = (B.x-A.x)/L, dy = (B.y-A.y)/L, d2 = dx*dx+dy*dy, R = 1.18, R2 = R*R; let f;
  if (d2<1e-6) { const S = Math.log(w1/w0)/R; f = t => [A.x+t*dx*L,A.y+t*dy*L,1/(w0*Math.exp(R*t*S))] }
  else { const d1 = Math.sqrt(d2), b0 = (w1*w1-w0*w0+R2*R2*d2)/(2*w0*R2*d1), b1 = (w1*w1-w0*w0-R2*R2*d2)/(2*w1*R2*d1), r0 = Math.log(Math.sqrt(b0*b0+1)-b0), r1 = Math.log(Math.sqrt(b1*b1+1)-b1), S = (r1-r0)/R;
    f = t => { const q = t*S, c0 = Math.cosh(r0), u = w0/(R2*d1)*(c0*Math.tanh(R*q+r0)-Math.sinh(r0)); return [A.x+u*dx*L,A.y+u*dy*L,1/(w0*c0/Math.cosh(R*q+r0))] } }
  return t => { const p = f(t); return {x:p[0],y:p[1],z:p[2],r:campur(A.r||0,B.r||0,halus(t)),f:campur(A.f??.5,B.f??.5,t)} };
}
function buat(cv,{henti,lapis,dasar='img/dunia/',diam=false,saatGambar,tembus=[]}) {
  const gl = cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'}); if (!gl) return null;
  const prog = (vs,fs) => { const p = gl.createProgram(); for (const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) { const h = gl.createShader(t); gl.shaderSource(h,s); gl.compileShader(h); if (!gl.getShaderParameter(h,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p,h) } gl.bindAttribLocation(p,0,'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++) { const n = gl.getActiveUniform(p,i).name; u[n] = gl.getUniformLocation(p,n) } return {p,u} };
  let P,Q,vq,vp,vl; const NB = 46;
  function siapGL() {
    P = prog(VS,FS); Q = prog(VP,FP); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    vq = gl.createVertexArray(); gl.bindVertexArray(vq); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    const g = new Float32Array(100); for (let i=0;i<25;i++) g.set([i/24,0,i/24,1],i*4);
    vl = gl.createVertexArray(); gl.bindVertexArray(vl); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,g,gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    const d = new Float32Array(NB*4); for (let i=0;i<NB;i++) d.set([(i*.6180)%1,(i*.7549)%1,(i*.5698)%1,(i+.5)/NB],i*4);
    vp = gl.createVertexArray(); gl.bindVertexArray(vp); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
  }
  const tek = {};
  function unggah(n,src,mip=true) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!(window.ImageBitmap && src instanceof ImageBitmap)); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); if (tek[n]) gl.deleteTexture(tek[n].t); tek[n] = {t,w:src.width,h:src.height,lahir:performance.now()}; return tek[n] }
  async function ambil(n) {
    try { const b = await (await fetch(dasar+n+'.webp')).blob(); let g; try { if (tembus.includes(n)) throw 0; g = await createImageBitmap(b,{colorSpaceConversion:'none'}) } catch { /* gambar tembus pandang lewat <img>, karena Safari menangani alfa ImageBitmap berbeda */ g = new Image(); g.src = URL.createObjectURL(b); await g.decode(); URL.revokeObjectURL(g.src) } await new Promise(r => setTimeout(r)); unggah(n,g); g.close?.(); return true } catch { return false }
  }
  let W,H,S0,rasio = Math.min(devicePixelRatio||1,2), jalur = [], cam = {x:0,y:0,z:1,r:0,f:.5}, c = 0, vc = 0, target = 0, last = 0, lambat = 0, hit = 0, hidup = true, sebelum = null, layarKini = null, puls = 0, gx = 0, gy = 0, tx = 0, ty = 0;
  function ukur() { W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W*rasio); cv.height = Math.round(H*rasio); gl.viewport(0,0,cv.width,cv.height); S0 = Math.max(H/1472,W/832); const k = Math.min(1,W/H/.52); const hs = henti.map(h => ({...h,z:h.pas ? Math.min(.54*H/h.pas[1],.76*W/h.pas[0])/S0 : h.z>1.4 ? h.z*k : h.z})); jalur = hs.slice(1).map((b,i) => lintasan(hs[i],b)) }
  let api; const N = henti.length, sentuh = {x:416,y:738,t:-99};
  function lukis(t) {
    const i = klem(Math.floor(c),0,N-2), p = jalur[i](c-i); cam = p;
    /* di dalam dunia, kamera tidak mundur sampai lukisannya lebih sempit dari layar */
    if (c>.6) { const q = W/(822*S0), w = halus(klem((c-.6)/.4)); p.z = campur(p.z,Math.pow(Math.pow(p.z,12)+Math.pow(q,12),1/12),w) }
    const zz = p.z*(1+Math.sin(t*.31)*.006), S = S0*zz, ax = Math.sin(t*.37), ay = Math.cos(t*.29); p.x += ax*4/p.z; p.y += ay*4/p.z;
    /* kamera tidak pernah melewati tepi lukisan: makin dekat ke tepi, makin tertahan dengan halus */
    if (c>=1) { const m = 416-W/2/S-2, u = m>1 ? (p.x-416)/m : 0; p.x = 416+(m>1 ? m*u/Math.pow(1+Math.pow(Math.abs(u),8),.125) : 0) }
    if (sebelum) { const dl = Math.log(p.z/sebelum.z)*60; puls = campur(puls,klem(dl*2.4,-.16,.16),.06) } sebelum = {z:p.z};
    gx = campur(gx,tx,.05); gy = campur(gy,ty,.05); const px = (ax*.010+gx*.018)*832/p.z, py = (ay*.007+gy*.012)*832/p.z;
    gl.clearColor(.76,.72,.88,1); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(P.p); gl.bindVertexArray(vq); const u = P.u; gl.uniform4f(u.uC,p.x,p.y,S*rasio,p.r); gl.uniform2f(u.uV,cv.width,cv.height); gl.uniform1f(u.uTm,t); gl.uniform1i(u.uT,0); gl.uniform1i(u.uK,1); gl.uniform3f(u.uBuka,0,0,0);
    const cr = Math.cos(p.r), sr = Math.sin(p.r), R = Math.hypot(W,H)/2/S;
    /* tahap 1: hitung letak semua lukisan; tahap 2: gambar, mulai dari lukisan paling atas yang menutup layar penuh */
    const antre = []; let mulaiDari = 0; const hw = W/2/S, hh = H/2/S; p.hw = hw; p.hh = hh;
    for (const l of lapis) {
      const m = tek[l.g]; if (!m) continue; const g = l.gerak ? l.gerak(t,c,p) : null; if (g===false) continue; let a = klem((performance.now()-m.lahir)/500); if (l.a) a *= l.a(c,p,t); if (g && g.a!=null) a *= g.a; if (a<=.003) continue;
      let x = l.x+(g?.x||0), y = l.y+(g?.y||0), w = l.w*(g?.s||1), h = (l.h||l.w*m.h/m.w)*(g?.s||1); if (g?.s) { x -= (w-l.w)*(l.pv?.[0]??.5); y -= (h-(l.h||l.w*m.h/m.w))*(l.pv?.[1]??.5) }
      if (l.d!=null) { const e = l.d-p.f; x += e*(px+puls*(x+w/2-p.x)); y += e*(py+puls*(y+h/2-p.y)) }
      if (Math.abs(x+w/2-p.x)>R+Math.hypot(w,h)/2 || Math.abs(y+h/2-p.y)>R+Math.hypot(w,h)/2) continue;
      const tp = typeof l.tepi==='function' ? l.tepi(c,p) : l.tepi||0, e4 = Array.isArray(tp) ? tp : [tp,tp*w/h,tp,tp*w/h];
      if (l.penuh && a>.995 && Math.abs(p.r)<.002 && x+e4[0]*w<=p.x-hw && y+e4[1]*h<=p.y-hh && x+w-e4[2]*w>=p.x+hw && y+h-e4[3]*h>=p.y+hh) mulaiDari = antre.length;
      antre.push([l,m,g,a,x,y,w,h,e4]);
    }
    for (let j=mulaiDari;j<antre.length;j++) {
      const [l,m,g,a,x,y,w,h,e4] = antre[j];
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,m.t); const k = l.peta && tek[l.peta]; if (k) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,k.t) }
      gl.uniform4f(u.uR,x,y,w,h); gl.uniform1f(u.uRot,(l.rot||0)+(g?.r||0)); gl.uniform2f(u.uPv,l.pv?.[0]??.5,l.pv?.[1]??.5); gl.uniform1f(u.uA,a); gl.uniform1f(u.uPeta,k?1:0); gl.uniform1f(u.uF,p.f); gl.uniform2f(u.uP,px/w,py/h); gl.uniform1f(u.uPuls,puls); gl.uniform2f(u.uCp,(p.x-x)/w,(p.y-y)/h); gl.uniform2f(u.uUk,w,h);
      gl.uniform1f(u.uAngin,diam?0:l.angin??.0022); gl.uniform1f(u.uAir,diam?0:l.air??.0026); gl.uniform4f(u.uTepi,...e4); gl.uniform1f(u.uKoi,l.koi||0); gl.uniform1f(u.uBlur,g?.b??l.b?.(c)??0); const n = g?.tint||l.tint||[1,1,1]; gl.uniform3f(u.uTint,n[0],n[1],n[2]);
      if (l.riak) gl.uniform4f(u.uRiak,(sentuh.x-x)/w,(sentuh.y-y)/h,t-sentuh.t,1); else gl.uniform4f(u.uRiak,0,0,0,0);
      const y2 = l.ayun; if (y2) { gl.uniform4f(u.uAy,(y2.pv[0]-x)/w,(y2.pv[1]-y)/h,diam?0:Math.sin(t*y2.v)*y2.s,1); gl.uniform4f(u.uAe,(y2.e[0]-x)/w,(y2.e[1]-y)/h,y2.e[2]/w,y2.e[3]/h) } else gl.uniform4f(u.uAy,0,0,0,0);
      const q3 = l.buka?.(c); if (q3) { const n = tek[l.dalam]; if (n) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,n.t) } gl.uniform3f(u.uBuka,q3[0],q3[1],q3[2]); gl.bindVertexArray(vl); gl.drawArrays(gl.TRIANGLE_STRIP,0,50); gl.bindVertexArray(vq); gl.uniform3f(u.uBuka,0,0,0) }
      else gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    }
    if (!diam) { gl.useProgram(Q.p); gl.bindVertexArray(vp); gl.uniform2f(Q.u.uV,W,H); gl.uniform1f(Q.u.uTm,t); gl.uniform1f(Q.u.uDp,rasio); gl.uniform1f(Q.u.uG,H/800*.8+.2); gl.uniform1f(Q.u.uA,klem(c*2.2-.4)*.9); gl.drawArrays(gl.POINTS,0,NB) }
    api.lapisan = antre.length-mulaiDari; layarKini = {x:p.x,y:p.y,S,r:p.r}; return {x:p.x,y:p.y,S,r:p.r,z:p.z};
  }
  function putar(ms) {
    requestAnimationFrame(putar); const jeda = ms-last; last = ms; if (document.hidden || !hidup || !W) return; const dt = Math.min(.05,jeda/1000);
    /* HP lambat: ketajaman kanvas diturunkan sedikit demi sedikit */
    if (jeda<250) { hit++; if (jeda>24) lambat++; if (hit>=40) { if (lambat>20 && rasio>.8) { rasio = Math.max(.8,rasio*.8); ukur() } hit = lambat = 0 } }
    api.langkah?.(dt); if (diam) c = target; else { const w = 4.4, a = c-target, b = vc+w*a, e = Math.exp(-w*dt); c = target+(a+b*dt)*e; vc = (vc-w*b*dt)*e } /* pegas teredam: kecepatan tidak pernah meloncat */
    c = klem(c,0,N-1); const k = lukis(diam?6:ms/1000); saatGambar?.(c,k,ms/1000);
  }
  api = {tek,ambil,unggah,ukur,N,set target(v) { target = v },get target() { return target },get c() { return c },set c(v) { c = target = v; vc = 0 },set hidup(v) { hidup = v },geser(x,y) { tx = klem(x,-1,1); ty = klem(y,-1,1) },
    /* titik layar menjadi titik dunia: riak air mulai dari ujung jari */
    riak(px,py) { const k = layarKini; if (!k) return; const a = (px-W/2)/k.S, b = (py-H/2)/k.S, n = Math.cos(k.r), m = Math.sin(k.r); sentuh.x = k.x+a*n+b*m; sentuh.y = k.y-a*m+b*n; sentuh.t = performance.now()/1000 },get rasio() { return rasio },mulai() { requestAnimationFrame(t => { last = t; putar(t) }) }};
  siapGL(); cv.addEventListener('webglcontextlost',e => { e.preventDefault(); hidup = false }); cv.addEventListener('webglcontextrestored',() => location.reload()); new ResizeObserver(ukur).observe(cv); ukur(); return api;
}
return {buat,lintasan,klem,campur,halus};
})();
