// Lector de capturas de la app del banco (italiano): saca la fecha, el patrimonio total y el
// desglose Fondi / Titoli / Conti Correnti. Todo ocurre en el propio dispositivo: la imagen
// no se envía a ningún servicio para leerla.
// Pasada 1 (Tesseract, WebAssembly): lee la captura entera para encontrar la fecha y las etiquetas.
// Pasada 2 (propia): recorta la zona de cada importe, separa las cifras una a una y las compara
// con las plantillas de la letra del banco (aprendidas de 206 capturas reales; 407/408 aciertos).
(function(){
const BASE = (document.currentScript && document.currentScript.src) ? new URL('vendor/tesseract/', document.currentScript.src).href : 'vendor/tesseract/';
const GW = 14, GH = 20;
const TPL = [{"k":"B3","ar":0.654,"v":"001fpsvsrl800003lzzzzzzzua001kzzzzzzzzzu405zzzxhbfrzzzg0gzzzk000czzzr34hjj50003yzzx300000000hzzzm0000005cmxzzu8000000izzzzp80000000kzzzzna0000000fjjtzzzn3000000008uzzzb000000000jzzzl005500000fzzzwinut50000fzzztkzzzn1005szzzkdzzzzjcdszzzza1kzzzzzzzzzzk101kzzzzzzzxi10001dntzzpnb000"},{"k":"B1","ar":0.439,"v":"00000006myzzzy0000004nzzzzzz00000aqzzzzzzz003bhuzzzzzzzzbgpyzzzzzzzzzzyzzzzzzzzzzzzzyzzzwkbmzzzzzzuqme710hyzzzzz8310000hyzzzzz0000000hyzzzzz0000000hyzzzzz0000000hyzzzzz0000000hyzzzzz0000000hyzzzzz0000000hyzzzzz0000000hyzzzzz0000000hyzzzzz0000000hyzzzzz0000000hyzzzzz0000000hyzzzzz"},{"k":"B2","ar":0.651,"v":"000bmxxyxwma0005lyzzzzzzzxf00lyzzzzzzzzzxb6xzzzocchtzzzshzzzt1000dzzzzhzzzi00002zzzz4999400005zzzz000000000lzzzt000000007yzzzd00000005szzzt10000007tzzzs6000000ctzzzxa000000gyzzzwf000000kyzzzm7000000gyzzzj1000000fyzzzo10000006xzzzzrlllllllhzzzzzzzzzzzzztzzzzzzzzzzzzzzzzzzzzzzzzzzz"},{"k":"B6","ar":0.641,"v":"0005lswywti50000arzzzzzzzs5005uzzzzzzzzzr00pzzzudbhzzzz89yzzz8000nzzzhkzzzl000014331vzzze05bb50000vzzz9itzzti600vzzztzzzzzzt60yzzzzztnxzzzt0zzzzza101pzzzlwzzzq10007zzzyvzzzk00000zzzzvzzzk00000zzzzozzzo00000zzzz9yzzzh000kzzzn0pzzzzhcjxzzzc04tzzzzzzzzzn0006tzzzzzzzl600006inzztnd000"},{"k":"B0","ar":0.622,"v":"002bnwxywpc00000dvzzzzzzwd0008tzzzzzzzzwc03nzzzrdcmzzzp09wzzxb006uzzwclyzzs2000mzzzqrzzzj0000gzzzyrzzzg00009zzzzszzzg00009zzzzwzzzg00009zzzzvzzzg00009zzzzszzzg00009zzzzrzzzg0000azzzzqzzzk0000hzzzylyzzr1000mzzzq8vzzxd008tzzwc2lzzzvgeszzzl006szzzzzzzzw90009tzzzzzzwd000006jqyzsk9000"},{"k":"s1","ar":0.35,"v":"0000000009nwzz000000001jzzzz0000024aiszzzz0004forvzzzzzzcfiowzztotzzzzzzzzzwn60izzzzrroieb400izzzz442000000izzzz000000000izzzz000000000izzzz000000000izzzz000000000izzzz000000000izzzz000000000izzzz000000000izzzz000000000izzzz000000000izzzz000000000izzzz000000000izzzz000000000izzzz"},{"k":"s5","ar":0.677,"v":"0ewzzzzzzzzzl40gyzzzzzzzzzl40izymggggggg910izx9000000000evzq5000000000gyzj0000000000izzi6hiihd1000izzqozzzzuc200wzzyojjjnwzr90zzzp50005jyzq9hhh8000009xzzi0000000005ozzk0000000000gzzt0000000000gzzsgia1000000gzzlzzl2000000hzzjuzzn50000exzsbkyzxg219gryrb17nxzuljszzr90007grzzzzzub000"},{"k":"s€","ar":0.735,"v":"00000biqzzzzxo00009szzzzzzzz0008rzyqggggrw009szwf400006b00kzzk0000000000qzo4000000000bwzg100000000jrzzqkjjjjjja0zzzzzzzzzzzzf0iqzsiiiiiiii70iqzsiiiiiiid00zzzzzzzzzzzq00wxzzwwwwwwwm009ewzk99999960000qzo40000000000kzzd00000000008szo940000370009szwoggggnr0000bszzzzzzzv00000bqzzzzzzo"},{"k":"B7","ar":0.682,"v":"tzzzzzzzzzzzzyvzzzzzzzzzzzzzuzzzzzzzzzzzzubeeeeeeeixzzu900000000izzzc000000008xzzo200000003qzzu800000000gzzzf000000003uzzu400000000gzzzf000000003uzzr200000000fzzzh000000000pzzz7000000007vzzs200000000bzzzl000000000lzzzd000000000pzzz7000000000qzzz6000000003vzzv400000000azzzo0000000"},{"k":"B9","ar":0.652,"v":"006hswyxtj70000aryzzzzzzuc006rzzzzzzzzzv80iyzzvhcgvzzzk1qzzzh000fzzzw9zzzq30001ozzznzzzq30000nzzzqzzzq30000nzzzqvzzwa0004rzzztmzzzo502hzzzzz4ozzzywwyzzzzw04nzzzzzwqzzzq004gprrpedzzzq000013310hzzzq138c50000nzzzkmzzzh000fyzzv9dxzzvhcivzzzj03pzzzzzzzzzn400atzzzzzzzn400007invzvng4000"},{"k":"s8","ar":0.651,"v":"000aozzzxn8000009rzzzzzzqf602brywoggitzwe05mzwh4000btzq96nzu800000jzxf6nzt800000jzzi5mzub00003nzxf2dtyqc43amyxm602brzvnltzxm60001kzzzzzzwd002etysiddiozxm6etzve00007rzxmmzxl400000btzwrzud0000003mzztzud0000003mzzmzxe0000003mzxivzo800003ivzq5lzwog823iyzwe09qzzzqlmvzxm6009lvzzzzzpf60"},{"k":"B5","ar":0.67,"v":"05szzzzzzzzzyc0axzzzzzzzzzzc0byzzzzzzzzzzc0izzzlddddddd40mzzzc000000003qzzs500000000axzzuimqnhb300eyzzzzzzzzym30nzzzzzzzzzzyj1nzzzshdhszzzv98fmj40004rzzzl000000000fzzzp000000000czzzv038500000czzzrnrxr40000gzzzpvzzzg0004rzzzhkzzzvjcfrzzzr47tzzzzzzzzzvc00brzzzzzzzvc00004gnryyqj8000"},{"k":"s2","ar":0.658,"v":"0009myzzyri800009qzzzzzzzp7008qzthhhhozyp8btzuc00005ozzrizzk2000009rzwgwxg0000000izw5aa50000005nzw0000000000hyzp0000000006qzyg000000001jzyn700000009rzsa000000009qzuc10000001arzxh10000006luztg30000008qzzq900000009rzzp700000005mzzo600000000hyzymhhhhhhhhhqzzzzzzzzzzzzzzzzzzzzzzzzzzz"},{"k":"B4","ar":0.719,"v":"00000005szzm000000000kzzzn00000000awzzzn00000005szzzzn0000002lzzzzzn000000byzzzzzn000003pzzmtzzn00000izzp7qzzn0000bvzwb3qzzn0004qzzj13qzzn001kzzq403qzzn00dwzye003qzzn00tzzueccetzzrcczzzzzzzzzzzzzzzzzzzzzzzzzzzzqqqqqqqtzzzwqq33333338tzzo3300000003qzzn0000000003qzzn0000000003qzzn00"},{"k":"s3","ar":0.621,"v":"007gqzzzqi800009oyzzzzzzp7008qzyphghpyyp80mzzm50005huzraxzsa000002kzwegia1000000jzwe000000000btzra00000008hrzyg0000009iqzzvl7000002jzzzzuc0000002ahhiqzzo70000000009rzyn0000000000aszx00000000002lzzgi900000002lzzzzj10000003lzwuzug500005juzrhyzxn919gpyyp87nxzzsjszzyn7007grzzzzzzp700"},{"k":"s6","ar":0.66,"v":"0000bkszzsi800001bszzzzzzo7000bszpgghnyyo80btzo60003mzzm7ozxb000009rzsizzo40000006dbizyf0049930000kzwd6hpwwmg700qzwlozzzzzzo70wzywzrhhjvzym7zzzxg00007qzzoyzzp5000009rzvwzyg0000000jzymzyg0000000jzzizzh0000000jzzfxzo4000002kzv4mzxe00003huzq08qzth802iyzq8009qzzqikvzsa00009szzzzzqb10"},{"k":"s9","ar":0.626,"v":"006fqzzzri800008nxzzzzzzn6007ozyvnggnxyn80nyzm84004dszsayzub000000dtznyzj10000004nzuyzj10000004nzwyzj10000004nzzyzl3000000ctzzyzub000000jzzzevzzqifiiqzzzz6myzzzxzzzrtzz07fovxzvqibnzz00048bd8404nzw0000000000atzuknf2000000jzwlrzvd00004etzq8fwzqg81fnxzve06myzzqjyzzxl6008itzzzzzqg600"},{"k":"B8","ar":0.658,"v":"004jrxyyxrf40007qzzzzzzzyn403nzzzzvvzzzzj0azzzvf88gwzzv7czzzm0000ozzzaczzzi0000mzzza6wzzr3004szzv70jzzzrggszzzi003jvzzzzzzvj3000cvzzzzzzvc003nzzzskjszzzn3ezzzp5005pzzzimzzzd0000dzzznrzzza0000azzzuvzzzb0000czzzxmzzzn3001lzzznfzzzzmcckwzzze3nzzzzzzzzzzm304lwzzzzzzzm30001cnnwzvnf300"},{"k":"s0","ar":0.652,"v":"0009ozzzxm8000009rzzzzzzp70013kyxoghjtyp803guxj5000btzr9bszv900000jzxglzzn500000btzolzxf0000003mzvlzve0000002lzylzve0000002lzzozve0000002lzzszve0000002lzzlzve0000002lzzlzve0000002lzylzwe0000002lzvlzyf0000009szvjzzn500000jzzo8qzvc00005pzwe1csyrg82bpzyl502cszzqlszyn70002cuzzzzyo700"},{"k":"s4","ar":0.7,"v":"000000009rzg0000000000izzg000000000crzzg000000007vzzzg00000000hzttzg0000002ftncozg000000cvz76ozg000006pzp06ozg00001jzq906nzg00003qxe006ozg0009rva0006ozg006nzo20006ozg00hxyi44448ozi44vzzurrrrrvzvrruzzzzzzzzzzzzz6cccccccitzlcc000000006ozg00000000006ozg00000000006ozg00000000005nzg00"},{"k":"s7","ar":0.644,"v":"wwwwwwwwwxxwxxzzzzzzzzzzzzzzjjjjjjjjjktzxp222222224ftwm800000005lyzp800000000gwzrb100000000szzh1000000003zzq8000000002iztb000000000arzj1000000002jzq90000000007ozi0000000002jyza0000000004nzz1000000000atzx0000000000izzu0000000000jzzi0000000002lzzi0000000008szxf000000000cwzud0000000"}].map(t => ({ k: t.k, big: t.k[0] === 'B', ch: t.k.slice(1), ar: t.ar, v: Float32Array.from(t.v, c => parseInt(c, 36) / 35) }));
const DUDA = 55;   // distancia a partir de la cual una cifra se considera dudosa

let workerP = null;
function getWorker(){
  if(!workerP) workerP = Tesseract.createWorker('eng', 1, {
    workerPath: BASE + 'worker.min.js', corePath: BASE, langPath: BASE.replace(/\/$/, ''),
    gzip: true, cacheMethod: 'none', workerBlobURL: false, logger: () => {}
  }).then(async w => { await w.setParameters({ tessedit_pageseg_mode: '11' }); return w; })
    .catch(e => { workerP = null; throw e; });
  return workerP;
}

function loadImage(file){
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); res(img); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('No se pudo abrir la imagen')); };
    img.src = url;
  });
}

// Separa las piezas oscuras de una zona (cada cifra es una pieza) y las reduce a una rejilla GW×GH.
function segment(img, x, y, w, h, thr = 160){
  x = Math.max(0, Math.round(x)); y = Math.max(0, Math.round(y));
  w = Math.min(img.naturalWidth - x, Math.round(w)); h = Math.min(img.naturalHeight - y, Math.round(h));
  if(w < 4 || h < 4) return [];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, x, y, w, h, 0, 0, w, h);
  const p = g.getImageData(0, 0, w, h).data, ink = new Uint8Array(w*h);
  for(let i = 0; i < w*h; i++) ink[i] = (0.299*p[i*4] + 0.587*p[i*4+1] + 0.114*p[i*4+2]) < thr ? 1 : 0;
  const lab = new Int32Array(w*h); let n = 0; const comps = [];
  for(let i = 0; i < w*h; i++){
    if(!ink[i] || lab[i]) continue;
    n++; const st = [i]; lab[i] = n; let x0 = w, x1 = 0, y0 = h, y1 = 0;
    while(st.length){
      const j = st.pop(), xx = j % w, yy = (j - xx) / w;
      if(xx < x0) x0 = xx; if(xx > x1) x1 = xx; if(yy < y0) y0 = yy; if(yy > y1) y1 = yy;
      for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 1; dx++){
        const X = xx + dx, Y = yy + dy; if(X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const k = Y*w + X; if(ink[k] && !lab[k]){ lab[k] = n; st.push(k); }
      }
    }
    comps.push({ id: n, x0, x1, y0, y1 });
  }
  comps.sort((a, b) => a.x0 - b.x0);
  const m = [];
  for(const c of comps){
    const l = m[m.length - 1];
    if(l && c.x0 <= l.x1 - 1 && Math.min(c.x1, l.x1) - Math.max(c.x0, l.x0) > 0.5*Math.min(c.x1 - c.x0, l.x1 - l.x0)){
      l.ids.push(c.id); l.x0 = Math.min(l.x0, c.x0); l.x1 = Math.max(l.x1, c.x1); l.y0 = Math.min(l.y0, c.y0); l.y1 = Math.max(l.y1, c.y1);
    } else m.push({ ...c, ids: [c.id] });
  }
  const keep = m.filter(c => c.y0 > 0 && c.y1 < h - 1);   // fuera lo que toca el borde (el gráfico circular)
  const H = Math.max(1, ...keep.map(c => c.y1 - c.y0 + 1));
  return keep.map(c => {
    const bw = c.x1 - c.x0 + 1, bh = c.y1 - c.y0 + 1, v = new Float32Array(GW*GH);
    for(let gy = 0; gy < GH; gy++) for(let gx = 0; gx < GW; gx++){
      let s = 0, t = 0;
      const ya = c.y0 + gy*bh/GH, yb = c.y0 + (gy+1)*bh/GH, xa = c.x0 + gx*bw/GW, xb = c.x0 + (gx+1)*bw/GW;
      for(let yy = Math.floor(ya); yy < Math.ceil(yb); yy++) for(let xx = Math.floor(xa); xx < Math.ceil(xb); xx++){
        t++; const k = yy*w + xx; if(ink[k] && c.ids.includes(lab[k])) s++;
      }
      v[gy*GW + gx] = t ? s/t : 0;
    }
    return { rh: bh/H, ar: bw/bh, v };
  }).filter(gl => gl.rh >= 0.4);   // fuera puntos y comas
}

function classify(g){
  const big = g.rh > 0.8; let best = null, bd = Infinity;
  for(const t of TPL){
    if(t.big !== big) continue;
    let d = 0; for(let i = 0; i < t.v.length; i++){ const e = t.v[i] - g.v[i]; d += e*e; }
    d += 4*(t.ar - g.ar)**2;
    if(d < bd){ bd = d; best = t; }
  }
  return { ch: best ? best.ch : '?', d: bd, big };
}

// Devuelve { valor, seguro } o null
function readAmount(img, box){
  const gl = segment(img, ...box); if(!gl.length) return null;
  const r = gl.map(classify);
  while(r.length && r[r.length - 1].ch === '€') r.pop();
  const dec = r.filter(x => !x.big), ent = r.filter(x => x.big);
  if(!ent.length || dec.length !== 2) return null;
  const digits = r.map(x => x.ch).join('');
  if(!/^\d+$/.test(digits)) return null;
  const valor = Number(digits.slice(0, -2) + '.' + digits.slice(-2));
  return { valor, seguro: Math.max(...r.map(x => x.d)) < DUDA && r.every((x, i) => i < ent.length ? x.big : !x.big) };
}

const norm = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
const r2 = n => Math.round(n * 100) / 100;

async function read(file){
  const img = await loadImage(file), W = img.naturalWidth, H = img.naturalHeight;
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(img, 0, 0);
  const w = await getWorker();
  const { data } = await w.recognize(c);
  const words = (data.words || []).map(x => ({ n: norm(x.text), b: x.bbox }));
  const out = { fecha: null, total: null, fondi: null, titoli: null, conti: null, dudas: [] };

  const m = (data.text || '').match(/(\d{2})\s*[\/.\-]\s*(\d{2})\s*[\/.\-]\s*(20\d{2})/);
  if(m){ const d = +m[1], mo = +m[2]; if(d >= 1 && d <= 31 && mo >= 1 && mo <= 12) out.fecha = `${m[3]}-${m[2]}-${m[1]}`; }

  const find = p => words.find(x => p(x.n));
  // Segundo intento para la fecha (la línea gris «Aggiornato al …»): se relee por franjas,
  // cerca de la referencia que se haya encontrado, hasta dar con ella.
  if(!out.fecha){
    const agg = find(n => n.startsWith('aggiorn')), sel = find(n => n.startsWith('selezion')),
          sin = find(n => n === 'sintesi' || n.startsWith('nascond'));
    const h = W*0.025, step = h*0.6;
    let starts = [];
    if(agg) starts = [agg.b.y0 - h*0.4];
    else if(sel) for(let y = sel.b.y0 - h*3.2; y > sel.b.y0 - h*8; y -= step) starts.push(y);       // encima de «Hai selezionato»
    else if(sin) for(let y = sin.b.y1; y < sin.b.y1 + h*8; y += step) starts.push(y);                // debajo de «Sintesi Patrimonio»
    else for(let y = H*0.05; y < H*0.4; y += step) starts.push(y);                                   // último recurso
    await w.setParameters({ tessedit_pageseg_mode: '7' });
    try{
      for(const y0 of starts){
        if(y0 < 0 || y0 > H) continue;
        const sc = 2, cw = W*0.6, ch = h*2.2, cc = document.createElement('canvas');
        cc.width = Math.round(cw*sc); cc.height = Math.round(ch*sc);
        const g = cc.getContext('2d');
        g.drawImage(img, W*0.2, y0, cw, ch, 0, 0, cc.width, cc.height);
        const r = await w.recognize(cc), txt = r.data.text || '';
        const m2 = txt.match(/(\d{2})\s*[\/.\-]\s*(\d{2})\s*[\/.\-]\s*(20\d{2})/);
        // Solo se acepta si en la misma franja se lee «…ggiornato al» (la franja no ha cortado la línea)
        if(m2 && /gg?iorn/i.test(txt)){ const d2 = +m2[1], mo2 = +m2[2]; if(d2 >= 1 && d2 <= 31 && mo2 >= 1 && mo2 <= 12){ out.fecha = `${m2[3]}-${m2[2]}-${m2[1]}`; break; } }
      }
    } finally { await w.setParameters({ tessedit_pageseg_mode: '11' }); }
  }
  const boxes = {};
  for(const [k, l] of [['fondi', find(n => n === 'fondi')], ['titoli', find(n => n === 'titoli')],
                       ['conti', find(n => n === 'conti') || find(n => n === 'correnti')]]){
    if(!l) continue; const h = l.b.y1 - l.b.y0;
    boxes[k] = [l.b.x0 - h*0.3, l.b.y1 + h*0.3, W*0.62, h*2.6];   // el importe está justo debajo de la etiqueta
  }
  const cp = find(n => n.startsWith('compless'));                  // "Patrimonio complessivo": el total está encima
  if(cp){ const h = cp.b.y1 - cp.b.y0; boxes.total = [W*0.15, cp.b.y0 - h*3.6, W*0.7, h*3.3]; }

  for(const k in boxes){
    const r = readAmount(img, boxes[k]);
    if(r){ out[k] = r.valor; if(!r.seguro) out.dudas.push(k); }
  }
  // Si falta un importe y los otros tres están, se calcula.
  const { total: t, fondi: f, titoli: ti, conti: co } = out;
  if(t == null && f != null && ti != null && co != null) out.total = r2(f + ti + co);
  else if(co == null && t != null && f != null && ti != null){ out.conti = r2(t - f - ti); out.dudas.push('conti'); }
  out.cuadra = [out.total, out.fondi, out.titoli, out.conti].every(x => x != null) &&
               Math.abs(out.fondi + out.titoli + out.conti - out.total) <= 0.6;
  return out;
}

window.Lector = { read, warm: () => getWorker().catch(() => {}) };
})();
