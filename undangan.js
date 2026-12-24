'use strict';
{
/* ========== YANG BISA DIGANTI ========== */
const AKAD = new Date('2027-07-04T08:00:00+07:00');
const NOMOR_WA = '';  // format 62812xxxxxxx. Kosong = tamu memilih kontak sendiri.
const URL_ULASAN = 'https://script.google.com/macros/s/AKfycbz_5GNT1zL6YrEvSflLCq9XpPbBEXLa3gmQ5yKzfiu84VQKaldZChaILnbal03hkELTSA/exec';  // aplikasi web dari kode-google-sheet.gs
/* berkas, lebar, tinggi, tahun, cerita */
const KISAH = [
 ['kisah3',1000,1000,'2008','Iqbal selalu berdiri paling depan. Syfa selalu tepat di belakangnya, diam-diam memperhatikan.'],
 ['kisah4',1200,700,'2012','Iqbal cuma mau memeriksa demam. Setelah disentuh, suhunya malah naik.'],
 ['kisah5',1000,1100,'2019','Satu tembok, satu sore, dan jarak setengah meter yang akhirnya terlewati.'],
 ['kisah2',1000,1100,'2023','Syfa tidak pandai menulis surat. Jadi perasaannya dirajut menjadi syal.'],
 ['kisah1',1200,700,'2026','Satu pertanyaan dari Iqbal, dan jawabannya: iya.']];
/* berkas, kolom (dari 6), rasio, miring */
const GALERI = [['kisah1',6,'16/9',-1.2],['kisah2',3,'4/5',1.4],['galeri1',3,'4/5',-1.6],['kisah5',4,'3/4',-1,'50% 100%'],['galeri2',2,'3/7.9',1.8],['kisah4',6,'16/9.6',1.1],['kisah3',3,'1/1.1',-1.5],['galeri3',3,'1/1.1',1.3]];
/* ======================================= */
const $ = i => document.getElementById(i), all = s => [...document.querySelectorAll(s)], {klem,campur,halus} = Dunia;
const diam = matchMedia('(prefers-reduced-motion:reduce)').matches;
let tamu = new URLSearchParams(location.search).get('to') || '';
if (!tamu && location.hash.length>1 && !$(location.hash.slice(1))) try { tamu = decodeURIComponent(location.hash.slice(1)).replace(/-/g,' ') } catch {}
tamu = tamu.trim().slice(0,40); if (tamu) { $('tamu').textContent = tamu+', Anda diundang'; $('nama').value = $('unama').value = tamu }

/* ---------- Perjalanan ---------- */
/* satuan dunia = piksel lukisan induk, 832 x 1477. d = kedalaman (0 jauh, 1 dekat) */
const AYUN = {pv:[270,548],e:[270,800,126,262],s:.012,v:.85};
const ramp = (c,a,b) => halus(klem((c-a)/(b-a)));
/* sampul membuka: sudut putar dan lenturnya */
const buka = c => ramp(c,.05,.74), apung = (t,c) => { const k = klem(1-c*1.15); return {x:Math.sin(t*.5)*5*k,y:Math.cos(t*.41)*6*k} };
/* koi berenang di lintasan tertutup, badannya selalu menghadap arah geraknya */
const renang = (cx,cy,rx,ry,v,m) => t => { const u = t*v+m, x = Math.cos(u)*rx+Math.cos(3*u+1)*rx*.16, y = Math.sin(u)*ry+Math.sin(2*u)*ry*.18, a = -Math.sin(u)*rx-Math.sin(3*u+1)*rx*.48, b = Math.cos(u)*ry+Math.cos(2*u)*ry*.36; return {x:cx+x,y:cy+y,r:Math.atan2(b,a)*1} };
const kolam = c => 1-ramp(c,.94,1), goyang = (v,s,m) => (t,c) => ({x:Math.sin(t*v+m)*9,y:Math.cos(t*v*.8+m)*7,r:Math.sin(t*v*.7+m)*s});
const LAPIS = [
 {g:'air',penuh:1,peta:'air_p',x:-590,y:-1010,w:2020,h:3585,d:.3,air:.0036,angin:.0030,riak:1,a:kolam,gerak:(t,c,p) => ({s:Math.max(1,p.hw/935,p.hh/1690)})},
 {g:'koi',x:-190,y:-107,w:380,koi:1,d:.34,gerak:renang(430,738,520,1120,.13,4.15),a:kolam,tint:[.86,.93,.95]},
 {g:'koi',x:-150,y:-84,w:300,koi:1,d:.32,gerak:renang(400,750,440,1010,-.11,5.15),a:kolam,tint:[.80,.88,.92]},
 {g:'daun',x:-330,y:-440,w:430,rot:.6,d:.4,gerak:goyang(.42,.03,1),a:kolam},
 {g:'daun',x:900,y:1240,w:430,rot:2.4,d:.4,gerak:goyang(.38,.03,2.6),a:kolam},
 {g:'daun',x:-484,y:-162,w:1800,h:1800,rot:-.4,d:.5,gerak:goyang(.3,.008,0),a:kolam},
 {g:'teratai',x:-300,y:1300,w:340,d:.62,gerak:goyang(.4,.035,3),a:kolam},
 {g:'teratai',x:760,y:-330,w:330,rot:1.9,d:.6,gerak:goyang(.44,.035,5),a:kolam},
 {g:'bayang',x:-255,y:-150,w:1400,h:1860,d:.5,gerak:apung,a:kolam},
 {g:'halaman',x:-133,y:-60,w:1100,h:1597,d:.5,gerak:apung,a:kolam},
 {g:'dunia',penuh:1,peta:'dunia_p',x:0,y:0,w:832,h:1476.8,ayun:AYUN,angin:.0021,air:.0022,gerak:apung},
 {g:'langit',penuh:1,peta:'langit_p',x:0,y:-1063.4,w:832,h:1476.8,air:.0022,tepi:[0,0,0,.10],a:c => ramp(c,.965,.985)},
 {g:'pohon',penuh:1,peta:'pohon_p',x:110.5,y:540.8,w:299,h:529.1,ayun:AYUN,angin:.0046,air:.0030,tepi:.05,a:c => ramp(c,1.1,1.4)*(c<5.64 || c>8.45 ? 1 : 0)},
 {g:'duo',penuh:1,peta:'duo_p',x:185.25,y:677.56,w:169.9,h:301.2,ayun:AYUN,angin:.0046,air:.0030,tepi:.07,a:c => ramp(c,2.7,3.3)*(1-ramp(c,5.6,5.9))},
 {g:'kosong',penuh:1,x:110.5,y:540.8,w:299,h:529.1,tepi:.06,a:c => ramp(c,5.28,5.62)*(1-ramp(c,8.5,8.8))},
 {g:'rumah',penuh:1,peta:'rumah_p',x:533,y:624,w:299,h:529.1,angin:.0046,air:.0030,tepi:[.07,.05,.01,.05],a:c => ramp(c,1.1,1.4)},
 {g:'kaca',penuh:1,peta:'kaca_p',x:266.5,y:513.5,w:299,h:529.1,angin:.0046,air:.0030,tepi:.06,a:c => ramp(c,5.36,5.72)*(1-ramp(c,8.5,8.8))},
 {g:'dalam',penuh:1,peta:'dalam_p',x:377.5,y:700,w:79,h:140.2,angin:.0040,air:.0022,tepi:(c,p) => campur(.42,.02,klem(Math.log2(p.z/6)/.8)),a:(c,p) => ramp(Math.log2(p.z),2.55,3.3)*(c>6 && c<9 ? 1 : 0)},
 {g:'pesawat',x:-160,y:0,w:320,d:.55,gerak:(t,c) => { const q = klem((c-8.35)/1.5); return {x:campur(-40,900,q)+Math.sin(t*.5)*10,y:campur(120,-150,halus(q))+Math.sin(t*.8)*9,r:-.10+Math.sin(t*.7)*.025} },a:c => ramp(c,8.3,8.5)*(1-ramp(c,9.75,9.95))},
 {g:'buku',dalam:'dalamsampul',x:-142,y:-70,w:1116,h:1617,pv:[0,.5],d:.5,gerak:(t,c) => { const g = apung(t,c), s = 1-.34*Math.sin(Math.PI*buka(c)); return {...g,tint:[s,s*.985,s*1.02]} },buka:c => { const e = buka(c); return [Math.PI*.985*e,-1.05*Math.sin(Math.PI*e),3000] },a:kolam},
 {g:'bulu',x:760,y:1120,w:420,rot:.12,d:.66,gerak:(t,c) => { const e = ramp(c,.0,.55); return {x:e*620+Math.sin(t*.6)*6,y:e*360+Math.cos(t*.5)*6,r:e*.7+Math.sin(t*.55)*.02} },a:kolam},
];
const KECEPATAN = .2;
const HENTI = [
 {x:420,y:762,z:.485,pas:[1116,1617],r:-.045,f:.5,lama:1.3,teks:0,keluar:.10,tahan:0,cepat:1},
 {x:416,y:738.4,z:1.025,f:.3,lama:1.4,teks:1,tahan:.54},
 {x:416,y:-170,z:1.02,f:.1,lama:2.7,teks:2,tahan:.72},
 {x:262,y:806,z:2.75,f:.2,lama:1,teks:3,tahan:.3},
 {x:238,y:787,z:6.2,f:.2,lama:1.1,teks:4,tahan:.45},
 {x:301,y:806,z:6.2,f:.2,lama:1.1,teks:5,tahan:.45},
 {x:416,y:757,z:2.6,f:.22,lama:1.3,teks:6,tahan:.45},
 {x:417.4,y:772,z:13.6,f:.15,lama:1.2,teks:7,tahan:.45},
 {x:417.4,y:773.5,z:15.4,f:.15,lama:1.75,teks:8,tahan:.36},
 {x:416,y:-250,z:1.12,f:.1,lama:2.1,teks:9,tahan:.58},
 {x:690,y:768,z:2.36,f:.25,lama:.1,teks:10}];
const cap = all('.cap'), N = HENTI.length, bobot = HENTI.map(h => h.lama), total = bobot.slice(0,-1).reduce((a,b) => a+b,0);
$('jalan').style.height = `calc(var(--l)*100 + var(--s)*${total*100})`;
const D = Dunia.buat($('dunia'),{henti:HENTI,lapis:LAPIS,diam,saatGambar:gambarTeks,tembus:['daun','bayang','halaman','buku','dalamsampul','koi','teratai','bulu','pesawat']});
/* pembuka dimuat dulu dan tampil bersamaan, sisanya menyusul sesuai urutan perjalanan */
const AWAL = ['air','air_p','daun','bayang','halaman','buku','koi','teratai','bulu'], SUSUL = ['dunia','dunia_p','dalamsampul','langit','langit_p','pohon','pohon_p','duo','duo_p','kosong','kaca','kaca_p','dalam','dalam_p','pesawat','rumah','rumah_p'];
const tiba = new Set(), muatGambar = async n => { await D.ambil(n) || await D.ambil(n); tiba.add(n) };
/* mode otomatis menunggu sebentar kalau lukisan adegan berikutnya belum selesai diunduh */
const SYARAT = {0:['dunia'],1:['langit'],2:['pohon','duo'],5:['kosong','kaca'],6:['dalam'],8:['pesawat'],9:['rumah']};
if (D) (async () => { D.hidup = false; await Promise.all(AWAL.map(muatGambar)); D.hidup = true; $('layar').classList.add('siap'); const q = [...SUSUL], kerja = async () => { while (q.length) await muatGambar(q.shift()) }; await Promise.all([kerja(),kerja()]); document.documentElement.dataset.siap = 1 })();
let berjalan = false, posisi = 0;
/* ukuran tidak ikut berubah saat bilah alamat HP muncul atau hilang */
const tinggi = () => $('layar').offsetHeight, ujung = () => $('jalan').offsetHeight-tinggi();
/* posisi gulir menjadi posisi kamera: melambat di tiap perhentian, tidak pernah benar-benar berhenti */
const ruas = y => { let s = klem(y/ujung())*total, i = 0; while (i<N-2 && s>bobot[i]) s -= bobot[i++]; return [i,klem(s/bobot[i])] };
function hitung(y) {
  const [i,f] = ruas(y), h = HENTI[i].tahan??.4, q = klem((f-h)/(1-h-.06)), e = HENTI[i].cepat ? halus(q) : q*q*q*(q*(q*6-15)+10);
  return diam ? Math.round(i+f) : i+campur(.16*halus(f),1,e);
}
let capKini = -1;
/* saat adegan berganti, cahaya senja sebentar memenuhi layar */
const KILAU = [[5.56,.17,.62],[6.72,.15,.6],[8.42,.2,.55]];
function gambarTeks(c,k) {
  let q = 0; for (const [m,l,a] of KILAU) q = Math.max(q,a*Math.exp(-(((c-m)/l)**2))); $('kilau').style.opacity = q<.01 ? 0 : q.toFixed(3);
  let j = -1; for (let i=0;i<N;i++) { const n = HENTI[i].teks; if (n!=null && c>i-(HENTI[i].masuk??.1) && c<i+(HENTI[i].keluar??.2)) j = n }
  if (j!==capKini) { capKini = j; cap.forEach((e,i) => { if (i===j) e.classList.add('ada'); requestAnimationFrame(() => e.classList.toggle('kini',i===j && capKini===j)); clearTimeout(e._t); if (i!==j) e._t = setTimeout(() => e.classList.remove('ada'),900) }) }
  if (j>=0) { const i = HENTI.findIndex(h => h.teks===j), d = c-i; cap[j].style.transform = `translateY(${(-d*60).toFixed(1)}px) scale(${(1+d*.12).toFixed(4)})` }
}
if (D) {
  D.langkah = dt => { if (!berjalan) return; const [i,f] = ruas(posisi); if (f>.12 && SYARAT[i]?.some(n => !tiba.has(n))) return; posisi += dt*tinggi()*KECEPATAN; if (posisi>=ujung()) { posisi = ujung(); jalan(false) } scrollTo(0,posisi); D.target = hitung(posisi) };
  addEventListener('scroll',() => { if (!berjalan) D.target = hitung(scrollY); const y = scrollY, H = tinggi(); D.hidup = y<$('jalan').offsetHeight; $('kendali').classList.toggle('ada',y>H*.35 && y<ujung()-H*.1); if (berjalan && Math.abs(y-posisi)>H*.5) jalan(false) },{passive:true});
  D.c = hitung(scrollY); D.mulai();
  $('layar').addEventListener('pointerdown',e => { const k = $('dunia').getBoundingClientRect(); D.riak(e.clientX-k.left,e.clientY-k.top) },{passive:true});
  addEventListener('pointermove',e => D.geser((e.clientX/innerWidth-.5)*2,(e.clientY/innerHeight-.5)*2),{passive:true});
} else {
  document.documentElement.classList.add('statis'); const GBR = ['buku','dunia','langit','pohon','duo','duo','kaca','dalam','dalam','langit','rumah'];
  cap.forEach((e,i) => { e.style.backgroundImage = `url(img/dunia/${GBR[i]}.webp)${i ? '' : ',url(img/dunia/air.webp)'}` });
}
const IK = {j:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.6"/><rect x="14" y="5" width="4" height="14" rx="1.6"/></svg>',m:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.6v12.800c0 .8.900 1.300 1.600.8l9.200-6.300c.6-.4.6-1.300 0-1.700L9.600 4.800C8.900 4.400 8 4.800 8 5.600z"/></svg>'};
function jalan(v) { berjalan = v && !diam && !!D; posisi = scrollY; $('kendali').innerHTML = berjalan ? IK.j : IK.m; $('kendali').setAttribute('aria-label',berjalan ? 'Jeda perjalanan' : 'Lanjutkan perjalanan') }
/* untuk pengujian: pergi ke perhentian tertentu */
window.D = D; window.UJI = c => { const i = klem(Math.floor(c),0,N-2); let y = 0; for (let k=0;k<i;k++) y += bobot[k]; scrollTo(0,(y+(c-i)*bobot[i])/total*ujung()); if (D) setTimeout(() => { D.c = D.target },60) };
jalan(false); $('kendali').onclick = e => { e.stopPropagation(); jalan(!berjalan) };
for (const k of ['wheel','touchstart','keydown']) addEventListener(k,e => { if (berjalan && !e.target.closest?.('#kendali')) jalan(false) },{passive:true});
$('buka').onclick = () => { if (diam || !D) scrollTo(0,bobot[0]*tinggi()); else { jalan(true); posisi = Math.max(posisi,tinggi()*.05) } };
document.addEventListener('click',e => { const b = e.target.closest('[data-ke]'); if (b) { jalan(false); $(b.dataset.ke).scrollIntoView({behavior:diam?'auto':'smooth'}) } });

/* ---------- Kisah dan galeri ---------- */
$('cerita').innerHTML = KISAH.map(([f,w,h,y,s]) => `<figure><div class="lukis" style="aspect-ratio:${w}/${h}"><img src="img/${f}.webp" width="${w}" height="${h}" alt="" loading="lazy" decoding="async"></div><figcaption class="muncul"><b>${y}</b><p class="tulis">${s}</p></figcaption></figure>`).join('');
$('gal').innerHTML = GALERI.map(([f,k,a,r,o],i) => `<button class="muncul" data-g="${i}" style="grid-column:span ${k};--r:${r}deg" aria-label="Buka gambar ${i+1}"><img src="img/${f}.webp" alt="" loading="lazy" decoding="async" style="aspect-ratio:${a};object-position:${o||'50% 40%'}"></button>`).join('');
$('fr').innerHTML = GALERI.map(([f],i) => `<div><img src="img/${f}.webp" alt="Gambar ${i+1}" loading="lazy"></div>`).join('');
let fi = 0; const ke = (i,h) => { fi = klem(i,0,GALERI.length-1); $('fr').scrollTo({left:fi*$('fr').clientWidth,behavior:h && !diam ? 'smooth' : 'instant'}); $('fn').textContent = `${fi+1} dari ${GALERI.length}` };
$('gal').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; $('foto').showModal(); document.body.classList.add('kunci'); ke(+b.dataset.g); if (!diam) $('foto').animate([{opacity:0},{opacity:1}],{duration:380}) };
$('fr').addEventListener('scroll',() => { const i = Math.round($('fr').scrollLeft/$('fr').clientWidth); if (i!==fi) { fi = i; $('fn').textContent = `${i+1} dari ${GALERI.length}` } },{passive:true});
$('fp').onclick = () => ke(fi-1,1); $('fb').onclick = () => ke(fi+1,1); $('fx').onclick = () => $('foto').close(); $('foto').onclose = () => document.body.classList.remove('kunci');
$('foto').onkeydown = e => { if (e.key==='ArrowRight' || e.key==='ArrowLeft') { e.preventDefault(); ke(fi+(e.key==='ArrowRight'?1:-1),1) } };
const tampak = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('tampak'); tampak.unobserve(x.target) } }),{rootMargin:'0px 0px -8% 0px'}); all('.muncul').forEach(e => tampak.observe(e));

/* ---------- Hitung mundur ---------- */
const hari = d => Math.floor((d.getTime()+7*36e5)/864e5), mundur = () => { const n = hari(AKAD)-hari(new Date()); $('hitung').textContent = n>1 ? `${n} hari lagi` : n===1 ? 'besok' : n===0 ? 'hari ini' : '' }; mundur(); setInterval(mundur,60000);

/* ---------- Konfirmasi ---------- */
const ya = () => $('hadir-ya').checked;
const pesan = () => `Halo Iqbal dan Syfa, saya ${$('nama').value.trim()}.\n${ya() ? `Insyaallah saya hadir (${$('jumlah').value}).` : 'Maaf, saya berhalangan hadir.'}`;
const sama = () => { $('jwrap').hidden = !ya(); $('wa').href = `https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(pesan())}`; if ($('nama').value.trim()) $('err').textContent = '' };
const cek = () => { if ($('nama').value.trim()) return true; $('err').textContent = 'Isi nama Anda dulu supaya kami tahu siapa yang datang.'; $('nama').focus(); return false };
$('form').addEventListener('input',sama); $('form').addEventListener('change',sama); $('form').onsubmit = e => { e.preventDefault(); if (cek()) $('wa').click() };
$('wa').onclick = e => { if (!cek()) e.preventDefault() };
$('salin').onclick = async () => { if (!cek()) return; try { await navigator.clipboard.writeText(pesan()); $('kabar').textContent = 'Pesan tersalin. Tempelkan di chat kami.' } catch { $('kabar').textContent = pesan() } };
sama();

/* ---------- Ucapan dan doa ---------- */
const kelopak = (x,y,r,w) => `<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a => `<ellipse rx="${r*.52}" ry="${r*.72}" cy="${-r*.62}" transform="rotate(${a})" fill="${w}"/>`).join('')}<circle r="${r*.34}" fill="#f4cf6a"/></g>`;
const batang = (d,l) => `<path d="${d}" fill="none" stroke="#7d9a57" stroke-width="2.200" stroke-linecap="round"/>${l||''}`, daun = (x,y,a) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.300" transform="rotate(${a} ${x} ${y})" fill="#8fae66"/>`;
const RATE = {suka:['Ikut senang',`<svg viewBox="0 0 48 48" aria-hidden="true">${batang('M24 44c0-8 1-14 0-22',daun(19,36,-32))}${kelopak(24,18,11,'#e9a3b8')}</svg>`],
 banget:['Bahagia banget',`<svg viewBox="0 0 48 48" aria-hidden="true">${batang('M22 44c0-9-4-13-7-20M23 44c1-10 6-14 10-22',daun(28,37,-28))}${kelopak(15,20,9.5,'#b9a2dc')}${kelopak(33,16,10.5,'#e58fa8')}</svg>`],
 cinta:['Sampai baper',`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 41C11 31 6 25 6 17.500 6 11.500 10.500 8 15.500 8c3.600 0 6.900 2 8.500 5.300C25.600 10 28.900 8 32.500 8 37.500 8 42 11.500 42 17.500 42 25 37 31 24 41z" fill="#cf5f76"/>${kelopak(24,22,8,'#ffe3e6')}</svg>`]};
$('rate').innerHTML = Object.entries(RATE).map(([k,[l,i]]) => `<label><input type="radio" name="rating" id="rate-${k}" value="${k}">${i}<span>${l}</span></label>`).join('');
const KUNCI = 'ulasan-iqbal-syfa', simpanan = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || [] } catch { return [] } };
let ulasan = [], batas = 6;
const lalu = w => { const m = Math.floor((Date.now()-w)/6e4); return !(m>=1) ? 'baru saja' : m<60 ? `${m} menit lalu` : m<1440 ? `${Math.floor(m/60)} jam lalu` : m<43200 ? `${Math.floor(m/1440)} hari lalu` : new Date(w).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}) };
const WARNA = ['#a4475f','#8d7ab6','#7d9a57','#c98a3d','#5f93a3','#b5523f'], el = (t,c,x) => { const e = document.createElement(t); if (c) e.className = c; if (x!=null) e.textContent = x; return e };
function kartuUlasan(u) { /* isi dari tamu selalu lewat textContent */
  const li = el('li'), k = Object.hasOwn(RATE,u.rating) ? u.rating : 'suka', av = el('span','av',([...u.nama][0]||'?').toUpperCase()), rt = el('span','rt');
  av.style.background = WARNA[[...u.nama].reduce((a,c) => a+c.codePointAt(0),0)%6]; av.setAttribute('aria-hidden','true');
  rt.innerHTML = RATE[k][1]; rt.append(`${RATE[k][0]}, ${lalu(u.waktu)}`); li.append(av,el('b','',u.nama),rt,el('p','',u.teks)); return li;
}
function gambarUlasan(baru) {
  $('ulist').replaceChildren(...ulasan.slice(0,batas).map(kartuUlasan)); $('umore').hidden = ulasan.length<=batas;
  const n = ulasan.length; $('sum').hidden = !n; $('sum').innerHTML = `<b>${n} ucapan</b>`+Object.entries(RATE).map(([k,[l,i]]) => `<span title="${l}">${i}${ulasan.filter(u => u.rating===k).length}<span class="sr">${l}</span></span>`).join('');
  if (baru && !diam) $('ulist').firstChild.animate([{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none'}],{duration:700,easing:'cubic-bezier(.2,.8,.2,1)'});
}
const info = t => { if ($('uinfo').textContent!==t) $('uinfo').textContent = t };
let tunda = [], sibukMuat = false;
async function muat() {
  if (sibukMuat) return; if (!URL_ULASAN) { ulasan = simpanan(); gambarUlasan(); return info('Ucapan hanya tersimpan di perangkat ini karena penyimpanannya belum dihubungkan.') }
  sibukMuat = true; if (!ulasan.length) info('Memuat ucapan...');
  try { const h = await (await fetch(URL_ULASAN,{signal:AbortSignal.timeout(20000)})).json(); if (!h.ok) throw 0;
    const id = new Set(h.data.map(u => u.id)); tunda = tunda.filter(u => !id.has(u.id)); const semua = [...tunda,...h.data];
    if (semua.map(u => u.id).join()!==ulasan.map(u => u.id).join() || !ulasan.length) { ulasan = semua; gambarUlasan() }
    info(ulasan.length ? '' : 'Belum ada ucapan. Jadilah yang pertama menulis.');
  } catch { if (!ulasan.length) info('Ucapan belum bisa dimuat. Periksa koneksi, lalu muat ulang halaman.') } finally { sibukMuat = false }
}
let idKirim = '';
$('uform').onsubmit = async e => {
  e.preventDefault(); const r = document.querySelector('[name=rating]:checked'), nama = $('unama').value.trim(), teks = $('uteks').value.trim();
  const salah = !r ? ['Pilih dulu perasaan Anda.','rate-suka'] : !nama ? ['Isi nama Anda dulu supaya kami tahu ini dari siapa.','unama'] : !teks ? ['Tulis ucapan singkat dulu, satu kalimat juga cukup.','uteks'] : null;
  $('uerr').textContent = salah ? salah[0] : ''; if (salah) return $(salah[1]).focus();
  idKirim = idKirim || Date.now().toString(36)+Math.random().toString(36).slice(2,10); const u = {nama,rating:r.value,teks,waktu:Date.now(),id:idKirim}, b = $('usend');
  b.disabled = true; b.textContent = 'Mengirim...';
  try {
    if (URL_ULASAN) { const h = await (await fetch(URL_ULASAN,{method:'POST',body:JSON.stringify(u),signal:AbortSignal.timeout(25000)})).json(); if (!h.ok) throw 0; tunda.unshift(u) }
    else try { localStorage.setItem(KUNCI,JSON.stringify([u,...simpanan()].slice(0,50))) } catch {}
    ulasan = [u,...ulasan.filter(x => x.id!==u.id)]; gambarUlasan(true); idKirim = ''; $('uteks').value = ''; r.checked = false; if (URL_ULASAN) info(''); $('ulist').firstChild.scrollIntoView({block:'center',behavior:diam?'auto':'smooth'});
  } catch { $('uerr').textContent = 'Ucapan belum terkirim. Tulisan Anda masih ada, coba kirim lagi.' }
  b.disabled = false; b.textContent = 'Kirim ucapan';
};
$('uform').addEventListener('input',() => { $('uerr').textContent = '' });
$('umore').onclick = () => { batas += 10; gambarUlasan() };
/* dimuat saat hampir terlihat, lalu disegarkan tiap 30 detik selama dilihat */
let lihat = false; const pantau = new IntersectionObserver(([x]) => { if (x.isIntersecting && !lihat) muat(); lihat = x.isIntersecting },{rootMargin:'600px'}); pantau.observe($('ulasan-tamu'));
if (URL_ULASAN) setInterval(() => { if (lihat && !document.hidden) muat() },30000);
}
