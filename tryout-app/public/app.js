const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>String(Math.floor(Math.max(0,s)/60)).padStart(2,'0')+':'+String(Math.max(0,s)%60).padStart(2,'0');
const tgl=ts=>new Date(ts).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
const h=x=>{app.innerHTML=x;document.body.classList.remove('dsb');scrollTo(0,0)};
const on=(s,f)=>app.querySelectorAll(s).forEach(b=>b.onclick=f);
let tok=sessionStorage.getItem('t'),timer=null,who={},flash='',site={siteName:'Tryout Seleksi',email:'',wa:'',waText:''};
const tbar=r=>`<header class="tb"><b class="brand">${esc(site.siteName)}</b><span>${r||''}</span></header>`;

async function api(m,u,b){
 const r=await fetch('/api'+u,{method:m,headers:{'Content-Type':'application/json',...(tok?{Authorization:'Bearer '+tok}:{})},body:b?JSON.stringify(b):undefined});
 const d=await r.json().catch(()=>({}));
 if(r.status===401&&tok){tok=null;who={};sessionStorage.removeItem('t');flash=d.e||'Sesi habis. Masuk lagi.';nav(location.pathname.startsWith('/admin')?'/admin':'/masuk',true);throw new Error(d.e)}
 if(!r.ok){const er=new Error(d.e||'Terjadi kesalahan.');er.status=r.status;throw er}return d}

/* ---------- gambar kecermatan ---------- */
const COL=['#c0392b','#2471a3','#239b56','#d68910','#8e44ad','#117a8b','#d35400','#c2185b'];
const SH={
 circle:'<circle cx="20" cy="20" r="14"/>',square:'<rect x="7" y="7" width="26" height="26" rx="2"/>',triangle:'<polygon points="20,5 35,33 5,33"/>',
 star:'<polygon points="20,3 24.7,14.4 37,15.4 27.6,23.4 30.5,35.4 20,28.9 9.5,35.4 12.4,23.4 3,15.4 15.3,14.4"/>',
 hexagon:'<polygon points="20,4 33.9,12 33.9,28 20,36 6.1,28 6.1,12"/>',diamond:'<polygon points="20,3 35,20 20,37 5,20"/>',
 cross:'<polygon points="15,5 25,5 25,15 35,15 35,25 25,25 25,35 15,35 15,25 5,25 5,15 15,15"/>',
 heart:'<path d="M20 35C6 24 4 14 11 9.5 15.5 6.8 19 9 20 12 21 9 24.5 6.8 29 9.5 36 14 34 24 20 35Z"/>'};
const SHN=Object.keys(SH),DIR={n:0,ne:45,e:90,se:135,s:180,sw:225,w:270,nw:315};
const EP={ring:'<circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" stroke-width="5"/>',dot:'<circle cx="20" cy="20" r="7" fill="currentColor"/>',
 ringdot:'<circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="20" r="6" fill="currentColor"/>',
 half:'<circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 6a14 14 0 0 1 0 28z" fill="currentColor"/>',
 quarter:'<circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 20V6a14 14 0 0 1 14 14z" fill="currentColor"/>',
 bars:'<rect x="6" y="8" width="6" height="24" fill="currentColor"/><rect x="17" y="8" width="6" height="24" fill="currentColor"/><rect x="28" y="8" width="6" height="24" fill="currentColor"/>',
 grid:'<rect x="6" y="6" width="12" height="12" fill="currentColor"/><rect x="22" y="22" width="12" height="12" fill="currentColor"/><rect x="22" y="6" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="6" y="22" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5"/>',
 slash:'<rect x="6" y="6" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3"/><path d="M6 34L34 6" stroke="currentColor" stroke-width="4"/>'};
const svg=b=>`<svg class="pic" viewBox="0 0 40 40" aria-hidden="true">${b}</svg>`;
// id gambar -> HTML. "u:file" = unggahan admin, "a:..e:" = bawaan. Selain itu = teks (data lama).
function pic(id){
 id=String(id);
 if(id.startsWith('u:'))return `<img src="/api/img/${esc(id.slice(2))}" alt="" draggable="false">`;
 const [k,n]=id.split(':');
 if(k==='a'&&SH[n])return svg(`<g fill="currentColor">${SH[n]}</g>`);
 if(k==='b'&&SH[n])return svg(`<g fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round">${SH[n]}</g>`);
 if(k==='c'&&SH[n])return svg(`<g fill="${COL[SHN.indexOf(n)]}">${SH[n]}</g>`);
 if(k==='d'&&n in DIR)return svg(`<g fill="currentColor" transform="rotate(${DIR[n]} 20 20)"><path d="M20 4 33 19H24V36H16V19H7Z"/></g>`);
 if(k==='e'&&EP[n])return svg(EP[n]);
 return esc(id)}
const picCls=id=>String(id).startsWith('u:')?'u':'';

/* ---------- kontak & sosmed ---------- */
const waLink=()=>site.wa?`https://wa.me/${site.wa}${site.waText?'?text='+encodeURIComponent(site.waText):''}`:'';
const waShow=()=>site.wa?'+'+site.wa.replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/,'$1 $2-$3-$4'):'';
const PL={instagram:['IG','Instagram'],tiktok:['TT','TikTok'],youtube:['YT','YouTube'],facebook:['FB','Facebook'],telegram:['TG','Telegram'],x:['X','X'],whatsapp:['WA','WhatsApp'],website:['WEB','Situs web']};
const socHtml=l=>l&&l.length?`<div class="soc">${l.map(s=>`<a class="sc2" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><i class="p-${esc(s.platform)}">${PL[s.platform]?PL[s.platform][0]:'↗'}</i>${esc(s.name)}</a>`).join('')}</div>`:'';
const fab=()=>site.wa?`<a class="fab" href="${esc(waLink())}" target="_blank" rel="noopener noreferrer" aria-label="Chat admin lewat WhatsApp">Chat admin<span class="hide-m"> lewat WhatsApp</span></a>`:'';
const contactBox=()=>`<div class="cbox">${site.wa?`<a class="cb w" href="${esc(waLink())}" target="_blank" rel="noopener noreferrer"><i>WA</i><div><b>WhatsApp</b><span>${esc(waShow())}</span></div></a>`:''}
 ${site.email?`<a class="cb" href="mailto:${esc(site.email)}"><i>@</i><div><b>Email</b><span>${esc(site.email)}</span></div></a>`:''}</div>`;
const initial=t=>esc(String(t||'?').trim()[0]||'?').toUpperCase();
const newsCard=b=>`<a class="nc" href="/berita/${esc(b.id)}" data-link><div class="im">${b.img?`<img src="/api/img/${esc(b.img)}" alt="" loading="lazy">`:initial(b.title)}</div><div class="bd"><time>${tgl(b.ts)}</time><b>${esc(b.title)}</b><p>${esc(b.excerpt)}${b.excerpt.length>=150?'…':''}</p></div></a>`;
const loadSite=async()=>{const d=await api('GET','/public').catch(()=>null);if(d){site=Object.assign(site,d.settings);return d}return null};

/* ---------- router ---------- */
function nav(p,rep){if(location.pathname!==p)history[rep?'replaceState':'pushState'](null,'',p);route()}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[data-link]');if(a&&!e.metaKey&&!e.ctrlKey){e.preventDefault();nav(a.getAttribute('href'))}});
addEventListener('popstate',()=>route());
async function route(){
 if(typeof G!=='undefined'&&G.on){history.pushState(null,'',location.href);toast('Tombol kembali dinonaktifkan selama ujian.');return}
 clearInterval(timer);
 const p=location.pathname.replace(/\/+$/,'')||'/';
 if(tok&&!who.role){try{who=await api('GET','/me')}catch{return}}
 const li=!!(tok&&who.role),adm=li&&who.role==='admin';let m;
 if(p==='/masuk'||p==='/daftar'){if(li)return nav(adm?'/admin':'/dashboard',true);return loginPeserta(p==='/daftar')}
 if(p==='/admin'){return adm?admin():loginAdmin()}
 if(p==='/dashboard'){if(adm)return nav('/admin',true);if(!li){flash='Masuk dulu untuk membuka dashboard.';return nav('/masuk',true)}return dash()}
 if(m=p.match(/^\/berita\/([a-f0-9]+)$/))return beritaPage(m[1]);
 if(p==='/berita')return beritaList();
 if(m=p.match(/^\/halaman\/([a-f0-9]+)$/))return halaman(m[1]);
 if(p!=='/')history.replaceState(null,'','/');
 home()}
const logout=()=>{tok=null;who={};sessionStorage.removeItem('t');nav('/')};

/* ---------- latsol & materi ---------- */
async function runLs(id){
 const d=await api('POST','/latsol/'+id+'/start'),n=d.q.length,a=Array(n).fill(null);let i=0,left=d.minutes*60,over=false;
 const end=async()=>{if(over)return;over=true;clearInterval(timer);
  try{const r=await api('POST','/latsol/'+id+'/check',{answers:a});
   h(`${tbar('<button class="lnk" id="bk">Beranda</button>')}<main class="page"><p class="lbl">Hasil latihan · ${esc(d.name)}</p>
   <div class="final"><div><p class="lbl" style="margin:0">Benar</p><span class="mute small">dari ${r.total} soal</span></div><div class="big">${r.score}</div></div>
   <h2>Pembahasan singkat</h2>${d.q.map((q,j)=>{const v=r.review[j],ok=v.p===v.k;return `<div class="rv"><p class="lbl">Soal ${j+1} · <span class="${ok?'ok':'bad'}">${v.p==null?'tidak dijawab':ok?'benar':'salah'}</span></p><b>${esc(q.q)}</b><p class="small mute" style="margin:6px 0 0">Jawaban benar: ${'ABCDE'[v.k]}. ${esc(q.o[v.k])}${v.p!=null&&!ok?' · Jawaban Anda: '+'ABCDE'[v.p]+'. '+esc(q.o[v.p]):''}</p></div>`}).join('')}
   <p style="margin-top:22px"><button class="btn" id="bk2">Kembali ke beranda</button></p></main>`);
   $('#bk').onclick=home;$('#bk2').onclick=home}catch(e){alert(e.message);home()}};
 clearInterval(timer);timer=setInterval(()=>{left--;const t=$('#tm');if(t){t.textContent=fmt(left);t.classList.toggle('warn',left<60)}if(left<=0)end()},1000);
 function draw(){const q=d.q[i],dn=a.filter(x=>x!==null).length;
  h(`<header class="tb"><b class="brand">Latsol · ${esc(d.name)}</b><span class="tm" id="tm">${fmt(left)}</span></header>
  <div class="prog"><i style="width:${dn/n*100}%"></i></div><main class="page">
  <p class="lbl">Soal ${i+1} dari ${n} · terjawab ${dn}</p><h2 class="qn">${esc(q.q)}</h2>
  <div class="opts">${q.o.map((o,j)=>`<button class="opt ${a[i]===j?'on':''}" data-j="${j}"><span>${'ABCDE'[j]}</span>${esc(o)}</button>`).join('')}</div>
  <nav class="sheet" aria-label="Nomor soal">${a.map((x,j)=>`<button class="n ${j===i?'cur':''} ${x!==null?'done':''}" data-n="${j}">${j+1}</button>`).join('')}</nav>
  <div class="nav"><button class="ghost" id="pv" ${i?'':'disabled'}>Sebelumnya</button>${i<n-1?'<button class="btn" id="nx">Berikutnya</button>':'<button class="btn" id="fin">Selesai</button>'}</div></main>`);
  app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{a[i]=+b.dataset.j;draw()});
  app.querySelectorAll('.n').forEach(b=>b.onclick=()=>{i=+b.dataset.n;draw()});
  $('#pv').onclick=()=>{i--;draw()};$('#nx')&&($('#nx').onclick=()=>{i++;draw()});
  $('#fin')&&($('#fin').onclick=()=>{const k=a.filter(x=>x===null).length;if(!k||confirm(k+' soal belum dijawab. Selesaikan sekarang?'))end()})}
 draw()}

const art=t=>t.split(/\n{2,}/).map(p=>p.trim()).filter(Boolean).map(p=>p.startsWith('# ')?`<h2>${esc(p.slice(2))}</h2>`:`<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
async function materi(id){
 const m=await api('GET','/materi/'+id),f='/api/materi/'+esc(id)+'/file';
 h(`${tbar('<button class="lnk" id="bk">Beranda</button>')}<main class="page"><p class="lbl">Materi · ${m.type==='pdf'?'PDF':'artikel'}</p><h1>${esc(m.title)}</h1><div class="art" style="margin-top:20px">
 ${m.type==='pdf'?`<p><a class="btn" style="display:inline-block;text-decoration:none" href="${f}" target="_blank" rel="noopener">Buka PDF</a></p><iframe class="pdf" src="${f}" title="${esc(m.title)}"></iframe>`:art(m.body)}</div></main>`);
 $('#bk').onclick=home}

/* ---------- beranda ---------- */
async function home(){
 const d=Object.assign({tests:[],top:[],peserta:0,latsol:[],materi:[],berita:[],menu:[],sosmed:[]},await loadSite()||{}),li=!!(tok&&who.role),adm=who.role==='admin';
 const soal=d.tests.reduce((n,t)=>n+(/soal/.test(t.count)?parseInt(t.count)||0:0),0),empty=t=>`<p class="mute">${t}</p>`;
 const act=li?`<a class="btn" style="text-decoration:none;display:inline-block" href="${adm?'/admin':'/dashboard'}" data-link>${adm?'Buka panel admin':'Buka dashboard'}</a>`
  :'<a class="btn" style="text-decoration:none;display:inline-block" href="/daftar" data-link>Daftar gratis</a><a class="ghost" style="text-decoration:none;display:inline-block" href="/masuk" data-link>Sudah punya akun</a>';
 const fit=[['⏱️','Timer seperti ujian asli','Waktu berjalan sejak tombol Mulai dan tetap berjalan walau halaman ditutup.'],['💾','Jawaban tersimpan otomatis','Tab tertutup atau koneksi putus? Lanjutkan dari jawaban terakhir Anda.'],['⚖️','Nilai akhir berbobot','Tiap tes punya bobot sendiri, nilai akhir dihitung otomatis.'],['🖼️','Kecermatan berbasis gambar','Mengenali gambar yang hilang, bukan lagi deretan angka.'],['🏆','Peringkat peserta','Lihat posisi Anda di antara peserta yang menyelesaikan ketiga tes.'],['📚','Latsol gratis dan materi','Latihan tanpa login lengkap dengan pembahasan, plus artikel dan PDF.']];
 const defNav=[['tes','Tes'],['latsol','Latsol gratis'],['materi','Materi'],['berita','Berita'],['rank','Peringkat'],['kontak','Sosial media &amp; kontak']];
 const cm=d.menu.map(m=>m.kind==='halaman'?`<a href="/halaman/${esc(m.id)}" data-link>${esc(m.label)}</a>`:m.url[0]==='#'?`<a href="#" data-s="${esc(m.url.slice(1))}">${esc(m.label)}</a>`:`<a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${esc(m.label)}</a>`).join('');
 const nv=defNav.map(n=>`<a href="#" data-s="${n[0]}">${n[1]}</a>`).join('')+cm;
 h(`${site.email||site.wa?`<div class="strip"><div class="wc">${site.wa?`<a href="${esc(waLink())}" target="_blank" rel="noopener noreferrer">WhatsApp ${esc(waShow())}</a>`:''}${site.email?`<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>`:''}</div></div>`:''}
 <header class="wh"><div class="wc"><a href="/" class="logo" data-s="top"><i>${initial(site.siteName)}</i>${esc(site.siteName)}</a>
 <nav class="wn" aria-label="Menu utama">${nv}</nav>
 <div class="wb">${li?`<a class="btn" style="text-decoration:none" href="${adm?'/admin':'/dashboard'}" data-link>${adm?'Panel admin':'Dashboard'}</a>`:'<a class="ghost" style="text-decoration:none" href="/masuk" data-link>Masuk</a><a class="btn" style="text-decoration:none" href="/daftar" data-link>Daftar</a>'}<button class="mbtn" id="mb" aria-label="Buka menu" aria-expanded="false">☰</button></div></div>
 <nav class="mnav" id="mn" aria-label="Menu seluler">${nv}</nav></header>
 <section class="whero"><div class="wc"><div><p class="lbl" style="color:#e0b84e">Platform latihan seleksi</p><h1>Latihan seleksi yang terasa seperti ujian sungguhan.</h1>
 <p class="s">Kerjakan tes Kecerdasan, Kepribadian, dan Kecermatan Gambar dengan timer asli, lalu lihat nilai akhir dan peringkat Anda.</p>${act}</div>
 <div class="pv" aria-hidden="true"><div class="top"><span class="lbl" style="margin:0">Kecermatan Gambar · kategori 2/10</span><span class="tm">00:42</span></div>
 <p class="cap">Gambar acuan</p><div class="tiles">${['a:star','a:heart','a:hexagon','a:cross','a:diamond'].map(k=>`<i>${pic(k)}</i>`).join('')}</div>
 <p class="cap" style="margin-top:14px">Yang tampil, satu gambar hilang</p><div class="tiles bg">${['a:star','a:hexagon','a:cross','a:diamond'].map(k=>`<i>${pic(k)}</i>`).join('')}</div>
 <p class="cap" style="margin-top:14px">Pilih gambar yang hilang</p><div class="pk" style="margin-top:0">${['a:star','a:heart','a:hexagon','a:cross','a:diamond'].map(k=>`<button tabindex="-1" style="${k==='a:heart'?'outline:3px solid var(--brass);outline-offset:2px':''}">${pic(k)}</button>`).join('')}</div></div></div></section>
 <div class="wstats"><div><b>${d.peserta}</b><span>peserta terdaftar</span></div><div><b>${d.tests.length}</b><span>jenis tes</span></div><div><b>${soal}</b><span>soal tes utama</span></div><div><b>${d.latsol.length}</b><span>latsol gratis</span></div></div>
 <section class="wsec" id="s-fitur"><div class="wc"><h2>Kenapa latihan di sini</h2><p class="wlead">Semua yang Anda butuhkan untuk berlatih, tanpa perlu memasang aplikasi.</p>
 <div class="wg c3">${fit.map(f=>`<div class="wcard"><span class="ic">${f[0]}</span><b>${f[1]}</b><p>${f[2]}</p></div>`).join('')}</div></div></section>
 <section class="wsec alt" id="s-tes"><div class="wc"><h2>Tes yang tersedia</h2><p class="wlead">Tiga aspek dikerjakan berurutan dalam satu sesi, dengan istirahat 1 menit. Hanya satu kesempatan.</p>
 <div class="wg c3">${d.tests.map((t,i)=>`<div class="wcard t"><div class="num">0${i+1}</div><b>${esc(t.name)}</b><div class="chips"><span class="chip">${esc(t.count)}</span><span class="chip">${t.minutes} menit</span><span class="chip">bobot ${t.w}%</span></div><a class="btn" style="text-decoration:none;margin-top:14px;align-self:flex-start" href="${li?(adm?'/admin':'/dashboard'):'/masuk'}" data-link>Mulai try out</a></div>`).join('')}</div></div></section>
 <section class="wsec" id="s-latsol"><div class="wc"><h2>Latihan soal gratis</h2><p class="wlead">Tanpa login. Jawaban benar dan pembahasan langsung muncul setelah selesai.</p>
 ${d.latsol.length?`<div class="wg c3">${d.latsol.map(t=>`<div class="wcard"><b>${esc(t.name)}</b><div class="chips"><span class="chip">${t.count} soal</span><span class="chip">${t.minutes} menit</span></div><button class="btn" data-ls="${esc(t.id)}" style="margin-top:14px">Mulai latsol</button></div>`).join('')}</div>`:empty('Latihan soal segera hadir.')}</div></section>
 <section class="wsec alt" id="s-materi"><div class="wc"><h2>Materi belajar</h2><p class="wlead">Bacaan pendamping untuk memperkuat persiapan Anda.</p>
 ${d.materi.length?`<div class="wg c3">${d.materi.map(m=>`<div class="wcard"><span class="ic">${m.type==='pdf'?'📄':'📝'}</span><b>${esc(m.title)}</b><div class="chips"><span class="chip">${m.type==='pdf'?'PDF':'artikel'}</span></div><button class="ghost" data-mt="${esc(m.id)}" style="margin-top:14px">Buka materi</button></div>`).join('')}</div>`:empty('Materi segera hadir.')}</div></section>
 <section class="wsec" id="s-berita"><div class="wc"><h2>Berita dan pengumuman</h2><p class="wlead">Kabar terbaru seputar jadwal, info seleksi, dan pembaruan platform.</p>
 ${d.berita.length?`<div class="news">${d.berita.slice(0,3).map(newsCard).join('')}</div>${d.berita.length>3?'<p style="margin-top:22px"><a class="ghost" style="text-decoration:none;display:inline-block" href="/berita" data-link>Lihat semua berita</a></p>':''}`:empty('Belum ada berita.')}</div></section>
 <section class="wsec alt" id="s-rank"><div class="wc" style="max-width:760px"><h2>Peringkat teratas</h2><p class="wlead">Hanya memuat peserta yang sudah menyelesaikan ketiga tes.</p>
 ${d.top.length?d.top.map((r,i)=>`<div class="wrk"><span class="rk">${i+1}</span><b>${esc(r.name)}</b><span class="sc" style="font:700 18px var(--mono)">${r.final}</span></div>`).join(''):empty('Belum ada peserta yang menyelesaikan ketiga tes. Jadilah yang pertama.')}</div></section>
 <section class="wsec" id="s-kontak"><div class="wc"><h2>Sosial media dan kontak</h2><p class="wlead">Ada pertanyaan soal akun, jadwal, atau soal? Hubungi admin langsung.</p>
 ${contactBox()}${d.sosmed.length?`<h3 style="font:700 20px var(--serif);margin:34px 0 14px">Ikuti kami</h3>${socHtml(d.sosmed)}`:''}</div></section>
 <section class="wsec alt" id="s-faq"><div class="wc" style="max-width:760px"><h2>Pertanyaan umum</h2><p class="wlead"></p>
 <details><summary>Bagaimana alur tesnya?</summary><p>Daftar atau masuk, lalu tekan Mulai try out. Kecerdasan 90 menit, istirahat 1 menit, Kepribadian 45 menit, istirahat 1 menit, lalu Kecermatan Gambar 10 menit. Keluar dari halaman ujian membuat ujian otomatis selesai.</p></details>
 <details><summary>Bagaimana nilai akhir dihitung?</summary><p>Setiap aspek dinilai 0 sampai 100, lalu digabung sesuai bobot dan dibulatkan menjadi nilai akhir. Nilai 61 ke atas MS, di bawahnya TMS. Bobot: ${d.tests.map(t=>esc(t.name)+' '+t.w+'%').join(', ')}.</p></details>
 <details><summary>Apa itu tes Kecermatan Gambar?</summary><p>Ada sepuluh kategori dengan waktu satu menit per kategori dan jeda 5 detik di antaranya. Anda melihat lima gambar acuan, lalu tiap soal menampilkan empat dari lima gambar itu. Pilih gambar yang hilang secepat dan seteliti mungkin.</p></details>
 <details><summary>Apakah latsol perlu login?</summary><p>Tidak. Latihan soal gratis bisa dikerjakan siapa saja dan langsung menampilkan pembahasan.</p></details></div></section>
 <section class="wcta"><h2>Siap mulai berlatih?</h2><p style="opacity:.85;margin:10px 0 24px">Gratis dan hanya butuh satu menit untuk mendaftar.</p>${act}</section>
 <footer class="wf"><div class="wc"><div><div class="logo" style="color:#f4efe0"><i>${initial(site.siteName)}</i>${esc(site.siteName)}</div><p style="max-width:34ch">Latihan mandiri tes seleksi: Kecerdasan, Kepribadian, dan Kecermatan Gambar.</p>${d.sosmed.length?socHtml(d.sosmed):''}</div>
 <div><b style="color:#f4efe0">Jelajahi</b><a href="#" data-s="tes">Tes</a><a href="#" data-s="latsol">Latsol gratis</a><a href="#" data-s="materi">Materi</a><a href="#" data-s="berita">Berita</a><a href="#" data-s="rank">Peringkat</a></div>
 <div><b style="color:#f4efe0">Akun dan kontak</b><a href="/masuk" data-link>Masuk peserta</a><a href="/daftar" data-link>Daftar</a>${site.wa?`<a href="${esc(waLink())}" target="_blank" rel="noopener noreferrer">WhatsApp ${esc(waShow())}</a>`:''}${site.email?`<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>`:''}<a href="/admin" data-link>Halaman admin</a></div>
 <p class="small" style="grid-column:1/-1;margin:10px 0 0;border-top:1px solid rgba(244,239,224,.2);padding-top:16px">© ${new Date().getFullYear()} ${esc(site.siteName)}</p></div></footer>${fab()}`);
 $('#mb').onclick=()=>{const o=$('#mn').classList.toggle('open');$('#mb').setAttribute('aria-expanded',o);$('#mb').textContent=o?'✕':'☰'};
 app.querySelectorAll('[data-ls]').forEach(b=>b.onclick=()=>runLs(b.dataset.ls).catch(e=>alert(e.message)));
 app.querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>materi(b.dataset.mt).catch(e=>alert(e.message)));
 app.querySelectorAll('a[data-s]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const s=a.dataset.s;$('#mn').classList.remove('open');$('#mb').textContent='☰';(s==='top'?document.body:$('#s-'+s)||document.body).scrollIntoView({behavior:'smooth'})}))}

const pgTop=()=>tbar('<a class="lnk" href="/" data-link>Beranda</a>');
async function beritaList(){
 const d=await loadSite().then(x=>x||{berita:[]});
 h(`${pgTop()}<main class="pg" style="max-width:1000px"><h1>Berita dan pengumuman</h1><div class="news" style="margin-top:26px">${(d.berita||[]).map(newsCard).join('')||'<p class="mute">Belum ada berita.</p>'}</div></main>${fab()}`)}
async function beritaPage(id){
 await loadSite();
 try{const b=await api('GET','/berita/'+id);
  h(`${pgTop()}<main class="pg"><p class="cap"><a href="/berita" data-link style="color:var(--ink)">← Semua berita</a></p><h1>${esc(b.title)}</h1><time>${tgl(b.ts)}</time>
  ${b.img?`<img class="cover" src="/api/img/${esc(b.img)}" alt="">`:''}<div class="art" style="margin-top:20px">${art(b.body)}</div></main>${fab()}`)}
 catch(e){h(`${pgTop()}<main class="pg"><h1>Berita tidak ditemukan</h1><p class="mute">Berita ini mungkin sudah dihapus.</p><p><a class="nbtn" href="/berita" data-link>Lihat semua berita</a></p></main>`)}}
async function halaman(id){
 await loadSite();
 try{const m=await api('GET','/halaman/'+id);h(`${pgTop()}<main class="pg"><h1>${esc(m.title)}</h1><div class="art" style="margin-top:20px">${art(m.body)}</div></main>${fab()}`)}
 catch(e){h(`${pgTop()}<main class="pg"><h1>Halaman tidak ditemukan</h1><p><a class="nbtn" href="/" data-link>Ke beranda</a></p></main>`)}}

/* ---------- login peserta & admin (terpisah) ---------- */
const pwField=(id,ac)=>`<div class="pw"><input id="${id}" type="password" autocomplete="${ac}"><button type="button" data-eye="${id}" aria-label="Tampilkan kata sandi">Lihat</button></div>`;
const eyes=()=>app.querySelectorAll('[data-eye]').forEach(b=>b.onclick=()=>{const i=$('#'+b.dataset.eye),s=i.type==='password';i.type=s?'text':'password';b.textContent=s?'Sembunyi':'Lihat'});
async function submitLogin(path,body,after){try{const d=await api('POST',path,body);tok=d.token;sessionStorage.setItem('t',tok);who=d;nav(after,true)}catch(e){$('#err').textContent=e.message}}

async function loginPeserta(reg){
 const d=Object.assign({tests:[]},await loadSite()||{}),info=await fetch('/api/info').then(r=>r.json()).catch(()=>({})),msg=flash;flash='';
 h(`<div class="lg"><section class="hero"><div><p class="lbl" style="color:#e0b84e">Portal peserta</p><h1>${esc(site.siteName).replace(/ /,'<br>')}</h1><p>Tiga tes, waktu berjalan seperti ujian sungguhan, nilai akhir langsung keluar.</p></div>
 <ol>${d.tests.map((t,i)=>`<li><b>0${i+1}</b><span>${esc(t.name)}</span><small>${esc(t.count)} · ${t.minutes} mnt · ${t.w}%</small></li>`).join('')}</ol></section>
 <section class="lgf"><p class="small" style="margin:0 0 18px"><a href="/" data-link style="color:var(--ink)">← Beranda</a></p>
 <h2>${reg?'Buat akun peserta':'Masuk sebagai peserta'}</h2><p class="hint">${reg?'Gratis dan hanya butuh satu menit.':'Gunakan email atau nama pengguna yang Anda daftarkan.'}</p>
 ${reg?'<label>Nama lengkap<input id="nm" autocomplete="name"></label>':''}
 <label>Email atau nama pengguna<input id="u" autocomplete="username" autocapitalize="none" spellcheck="false"></label>
 <label>Kata sandi${pwField('p',reg?'new-password':'current-password')}</label>
 ${reg&&info.needKode?'<label>Kode pendaftaran<input id="kd"></label>':''}
 <p id="err" class="err" role="alert">${esc(msg)}</p><p style="margin:14px 0 0"><button class="btn" id="go">${reg?'Daftar':'Masuk'}</button></p>
 <p class="small" style="margin-top:20px"><a href="${reg?'/masuk':'/daftar'}" data-link style="color:var(--ink)">${reg?'Sudah punya akun? Masuk':'Belum punya akun? Daftar di sini'}</a></p>
 ${site.wa?`<p class="mute small" style="margin-top:22px">Lupa kata sandi? Hubungi admin lewat <a href="${esc(waLink())}" target="_blank" rel="noopener noreferrer" style="color:var(--ink)">WhatsApp</a>${site.email?` atau <a href="mailto:${esc(site.email)}" style="color:var(--ink)">email</a>`:''}.</p>`:''}</section></div>`);
 eyes();const go=()=>submitLogin(reg?'/register':'/login',{u:$('#u').value,p:$('#p').value,name:$('#nm')&&$('#nm').value,kode:$('#kd')&&$('#kd').value,as:'peserta'},'/dashboard');
 $('#go').onclick=go;app.onkeydown=e=>{if(e.key==='Enter'&&$('#go'))go()};($('#nm')||$('#u')).focus()}

async function loginAdmin(){
 await loadSite();const msg=flash;flash='';
 h(`<div class="adm"><div class="box"><div class="mk">A</div><h1>Panel administrator</h1><p class="mute" style="margin:8px 0 6px">Hanya untuk pengelola ${esc(site.siteName)}. Peserta masuk lewat <a href="/masuk" data-link>portal peserta</a>.</p>
 <label>Email atau nama pengguna<input id="u" autocomplete="username" autocapitalize="none" spellcheck="false"></label>
 <label>Kata sandi${pwField('p','current-password')}</label>
 <p id="err" class="err" role="alert">${esc(msg)}</p><button class="btn" id="go">Masuk ke panel</button>
 <p class="small" style="margin:20px 0 0"><a class="back" href="/" data-link>← Kembali ke beranda</a></p></div></div>`);
 eyes();const go=()=>submitLogin('/login',{u:$('#u').value,p:$('#p').value,as:'admin'},'/admin');
 $('#go').onclick=go;app.onkeydown=e=>{if(e.key==='Enter')go()};$('#u').focus()}


/* ---------- dashboard peserta ---------- */
let dv='ringkas';
async function dash(){
 clearInterval(timer);
 const [d,lb,pub]=await Promise.all([api('GET','/tests'),api('GET','/leaderboard'),loadSite()]);
 const P=Object.assign({berita:[],sosmed:[]},pub||{}),RS=d.run.state;
 const done=d.tests.filter(t=>t.status==='selesai').length,n=d.tests.length;
 const first=esc((who.name||'').split(' ')[0]||'Peserta');
 const sub=d.final!=null?(d.ms?`Selamat, Anda dinyatakan MS dengan nilai akhir ${d.final}.`:`Nilai akhir Anda ${d.final}, di bawah batas ${d.pass}. Dinyatakan TMS.`):RS==='running'?'Try out Anda sedang berjalan. Lanjutkan sebelum waktunya habis.':'Tiga aspek dikerjakan berurutan dalam satu sesi. Siapkan waktu sekitar 2,5 jam tanpa gangguan.';
 const R=84,C=2*Math.PI*R,frac=d.final!=null?d.final/100:done/n;
 const ring=`<div class="ring"><svg width="190" height="190" viewBox="0 0 190 190" aria-hidden="true"><circle cx="95" cy="95" r="${R}" fill="none" stroke="rgba(244,239,224,.16)" stroke-width="14"/><circle cx="95" cy="95" r="${R}" fill="none" stroke="${d.final!=null&&!d.ms?'#f08a78':'#e0b84e'}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(C*frac).toFixed(1)} ${C.toFixed(1)}"/></svg>
  <div class="c"><b>${d.final!=null?d.final:done+'/'+n}</b><span>${d.final!=null?'nilai akhir':'aspek selesai'}</span></div></div>${d.final!=null?`<p class="vd ${d.ms?'ms':'tms'}" style="text-align:center;margin:14px 0 0"><b>${d.ms?'MS':'TMS'}</b></p>`:''}`;
 const bars=d.tests.map(t=>`<div class="r1"><b>${esc(t.name)} <small style="font:500 13px var(--sans);opacity:.75">bobot ${t.w}%</small></b><span>${t.pct!=null?t.pct:'-'}</span>
  <div class="tr2" role="img" aria-label="${esc(t.name)}: ${t.pct!=null?'nilai '+t.pct:'belum selesai'}${t.avg!=null?', rata-rata peserta '+t.avg:''}"><i style="width:${t.pct||0}%"></i>${t.avg!=null?`<u style="left:${t.avg}%"></u>`:''}</div></div>`).join('')+'<p class="nt" style="margin:0;font:500 13px var(--sans);opacity:.75">Garis putih pada batang menandai rata-rata semua peserta.</p>';
 const ord=['kec','r1','kep','r2','kc'],st=id=>(d.tests.find(t=>t.id===id)||{}).status;
 const stage=(p,i)=>{let s='next';if(p.id[0]==='r'){const nx=st(ord[i+1]);s=d.run.phase===p.id?'now':(nx==='berjalan'||nx==='selesai')?'done':'next'}else s=st(p.id)==='selesai'?'done':st(p.id)==='berjalan'?'now':'next';
  return `<li class="${s} ${p.id[0]==='r'?'rest':''}"><b>${esc(p.name)}</b><span>${p.id==='kc'?'10 kategori, 1 menit per kategori':Math.round(p.sec/60)+' menit'}</span><em>${s==='done'?'selesai':s==='now'?'sedang berjalan':''}</em></li>`};
 const cta=RS==='done'?'<button class="btn" id="to">Lihat hasil</button>':!d.ready?'<button class="btn" disabled>Soal belum tersedia</button>':RS==='running'?'<button class="btn" id="to">Lanjutkan ujian</button>':'<button class="btn" id="to">Mulai try out</button>';
 const panel=`<section class="tryout"><div class="th2"><h2>Try out 3 aspek</h2><p class="mute">Berurutan dalam satu sesi, dengan istirahat 1 menit di antara aspek. Nilai ${d.pass} ke atas dinyatakan MS.</p></div>
  <ol class="stages">${d.plan.map(stage).join('')}</ol>
  <div class="tof"><ul class="rl"><li>Layar penuh. Jangan pindah tab atau aplikasi.</li><li>Keluar dari ujian berarti otomatis selesai dengan nomor yang sudah dikerjakan.</li></ul><div>${cta}</div></div></section>`;
 const medal=(r,i)=>`<div class="p p${i+1}"><em>${i+1}</em>${r?`<b>${esc(r.name)}</b><span>${r.final}</span>`:'<b class="mute">-</b>'}</div>`;
 const podium=`<div class="pod">${[1,0,2].map(i=>medal(lb.top[i],i)).join('')}</div>`;
 const rest=lb.top.length>3?`<ol class="lb" start="4">${lb.top.slice(3).map((r,i)=>`<li><span class="rk">${i+4}</span><span>${esc(r.name)}</span><span class="sc">${r.final}</span></li>`).join('')}</ol>`:'';
 const mn=b=>`<a class="mnews" href="/berita/${esc(b.id)}" data-link><div class="im">${b.img?`<img src="/api/img/${esc(b.img)}" alt="" loading="lazy">`:initial(b.title)}</div><div><time>${tgl(b.ts)}</time><b>${esc(b.title)}</b></div></a>`;
 const pos=`<div class="pos"><p class="lbl" style="margin:0">Posisi Anda</p>${lb.me?`<div class="big">#${lb.me}</div><p>dari ${lb.n} peserta yang sudah menyelesaikan ketiga aspek.</p>`:`<div class="big">-</div><p>${lb.n?lb.n+' peserta sudah masuk peringkat. ':''}Selesaikan ketiga aspek untuk masuk peringkat.</p>`}</div>`;
 const V={
  ringkas:`<h1 class="hi">Halo, ${first}.<small>${sub}</small></h1>
   <div class="gr two"><section class="rapor" aria-label="Rapor"><div>${ring}</div><div class="rb">${bars}</div></section>${pos}</div>
   <div style="margin-top:34px">${panel}</div>
   <div class="gr eq" style="margin-top:34px"><section><h2>Tiga teratas</h2>${podium}<p><button class="lnk" data-v="peringkat">Lihat peringkat lengkap</button></p></section>
   <section><h2>Berita terbaru</h2>${P.berita.length?P.berita.slice(0,3).map(mn).join('')+'<p style="margin-top:12px"><button class="lnk" data-v="berita">Semua berita</button></p>':'<p class="mute">Belum ada berita.</p>'}</section></div>`,
  peringkat:`<h1 class="hi">Peringkat<small>Hanya memuat peserta yang sudah menyelesaikan ketiga aspek. Nilai akhir: ${d.tests.map(t=>esc(t.name)+' '+t.w+'%').join(' + ')}.</small></h1>${podium}${rest}${lb.me?`<p class="ok" style="margin-top:18px">Posisi Anda: ${lb.me} dari ${lb.n} peserta.</p>`:'<p class="mute" style="margin-top:18px">Anda belum masuk peringkat. Selesaikan ketiga aspek dulu.</p>'}`,
  berita:`<h1 class="hi">Berita dan pengumuman</h1><div class="news" style="margin-top:24px">${P.berita.map(newsCard).join('')||'<p class="mute">Belum ada berita.</p>'}</div>`,
  kontak:`<h1 class="hi">Kontak dan sosial media<small>Kendala akun, jadwal, atau soal? Hubungi admin lewat salah satu jalur ini.</small></h1><div style="margin-top:24px">${contactBox()||'<p class="mute">Kontak admin belum diisi.</p>'}</div>
   ${P.sosmed.length?`<h2 style="margin:34px 0 14px">Ikuti kami</h2>${socHtml(P.sosmed)}`:''}
   <h2 style="margin:34px 0 10px">Belajar tanpa tes resmi</h2><p class="mute" style="max-width:56ch">Latihan soal gratis dan materi belajar ada di beranda.</p><p><a class="nbtn" href="/" data-link>Buka latsol dan materi</a></p>`};
 const items=[['ringkas','🏠','Ringkasan'],['peringkat','🏆','Peringkat'],['berita','📰','Berita'],['kontak','💬','Kontak']];
 const draw=()=>{
  h(`<div class="dsh"><aside class="rail"><a class="logo" href="/" data-link><i>${initial(site.siteName)}</i>${esc(site.siteName)}</a>
   ${items.map(x=>`<button class="ri ${dv===x[0]?'on':''}" data-v="${x[0]}"><span aria-hidden="true">${x[1]}</span>${x[2]}</button>`).join('')}
   <div class="me"><b>${esc(who.name)}</b><button class="lnk" id="out" style="color:#e5dfc8">Keluar</button></div></aside>
   <main class="dm"><div class="dtop m"><b class="brand">${esc(site.siteName)}</b><span class="small mute">${esc(who.name)}</span></div>${V[dv]}</main>
   <nav class="tabbar" aria-label="Menu dashboard">${items.map(x=>`<button class="${dv===x[0]?'on':''}" data-v="${x[0]}"><b aria-hidden="true">${x[1]}</b>${x[2]}</button>`).join('')}<button id="out2"><b aria-hidden="true">🚪</b>Keluar</button></nav></div>${fab()}`);
  document.body.classList.add('dsb');
  app.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{dv=b.dataset.v;draw()});
  $('#out').onclick=logout;$('#out2').onclick=logout;
  $('#to')&&($('#to').onclick=()=>tryout().catch(e=>alert(e.message)))};
 draw()}


/* ---------- try out 3 aspek berurutan (terkunci) ---------- */
const G={on:false,l:[]};let X={};
const EXN={kec:'Kecerdasan',kep:'Kepribadian',kc:'Kecermatan Gambar'};
const imgSrc=f=>'/api/img/'+esc(f);
const enterFs=async()=>{try{await document.documentElement.requestFullscreen();return true}catch{return false}};
const leaveFs=()=>{try{if(document.fullscreenElement)document.exitFullscreen()}catch{}};
const toast=m=>{const t=document.createElement('div');t.textContent=m;t.setAttribute('role','alert');t.className='toast';document.body.appendChild(t);setTimeout(()=>t.remove(),3500)};
function modal(html,okLabel,ok){
 X.modal=true;const d=document.createElement('div');d.className='mdl';
 d.innerHTML=`<div class="mb" role="dialog" aria-modal="true">${html}<p class="qa" style="margin-top:18px"><button class="btn" id="mok">${okLabel}</button><button class="ghost" id="mno">Batal</button></p></div>`;
 document.body.appendChild(d);d.querySelector('#mno').onclick=()=>{X.modal=false;d.remove()};d.querySelector('#mok').onclick=()=>{X.modal=false;d.remove();ok()}}

function arm(){
 if(G.on)return;G.on=true;
 const v=r=>{if(X.strict&&!X.ending&&!X.modal)viol(r)},add=(t,e,f,o)=>{t.addEventListener(e,f,o);G.l.push([t,e,f,o])},stop=e=>e.preventDefault();
 add(document,'visibilitychange',()=>{if(document.hidden)v('tab')});
 add(window,'blur',()=>setTimeout(()=>{if(G.on&&!document.hasFocus()&&!document.hidden)v('blur')},500));
 add(document,'fullscreenchange',()=>{if(X.fs&&!document.fullscreenElement)v('fs')});
 ['contextmenu','copy','cut','paste','selectstart','dragstart'].forEach(e=>add(document,e,stop));
 add(document,'keydown',e=>{const k=String(e.key).toLowerCase(),c=e.ctrlKey||e.metaKey;
  if(e.key==='F5'||e.key==='F12'||(c&&['r','u','s','p','c','v','x','a'].includes(k))||(c&&e.shiftKey&&['i','j','c'].includes(k))||(e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')))e.preventDefault()},true);
 add(window,'beforeunload',e=>{e.preventDefault();e.returnValue=''});
 history.pushState(null,'',location.href)}
function disarm(){
 clearInterval(X.tick);clearInterval(X.pingT);G.l.forEach(([t,e,f,o])=>t.removeEventListener(e,f,o));G.l=[];G.on=false;leaveFs();app.onkeydown=null;X={}}
async function viol(r){
 if(!G.on||X.ending)return;X.ending=true;
 try{finish(await api('POST','/run/violation',{reason:r}))}catch{finish({state:'done',reason:'keluar dari ujian',result:{detail:{}},pass:61})}}
function startPing(){
 clearInterval(X.pingT);
 X.pingT=setInterval(async()=>{try{const r=await api('POST','/run/ping',X.cur?{test:X.cur.test,answers:X.cur.answers}:{});
  if(r.done){const st=await api('GET','/run');return X.resume?finish(st):render(st)}
  if(!X.resume&&r.phase!==X.phase)next()}catch{}},8000)}
const next=async()=>{if(X.busy||X.ending)return;X.busy=true;try{render(await api('GET','/run'))}catch{X.busy=false}};

async function tryout(){
 const s=await api('GET','/run');
 if(s.state==='done')return examResult(s);
 if(s.state==='running')return resumeScr(s);
 introScr(s)}

const planRows=plan=>`<ol class="stages">${plan.map(p=>`<li class="${p.id[0]==='r'?'rest':''}"><b>${esc(p.name)}</b><span>${p.id==='kc'?'10 kategori, 1 menit per kategori, jeda 5 detik':Math.round(p.sec/60)+' menit'}</span></li>`).join('')}</ol>`;
function introScr(s){
 h(`${tbar('<button class="lnk" id="bk">Kembali</button>')}<main class="page"><p class="lbl">Try out</p><h1>Siap mengerjakan?</h1>
 <p class="mute" style="max-width:56ch">Tiga aspek dikerjakan berurutan dalam satu sesi. Setelah dimulai, waktu berjalan terus dan tidak bisa dijeda.</p>${planRows(s.plan)}
 <div class="rules"><h2>Aturan selama ujian</h2><ul>
 <li>Ujian berjalan di layar penuh. Jangan pindah tab, jendela, atau aplikasi lain.</li>
 <li>Jika Anda keluar dari ujian atau halaman ditutup, ujian <b>otomatis selesai</b> dengan nomor yang sudah dikerjakan. Aspek yang belum sempat dikerjakan bernilai 0.</li>
 <li>Tombol kembali, klik kanan, salin, dan tempel dinonaktifkan.</li>
 <li>Nilai akhir langsung keluar setelah selesai. Nilai ${s.pass} ke atas dinyatakan <b>MS</b>, di bawah ${s.pass} dinyatakan <b>TMS</b>.</li></ul></div>
 ${s.ready?`<label style="display:flex;gap:10px;align-items:flex-start;text-transform:none;letter-spacing:0;font-weight:600;font-size:16px;margin-top:22px"><input id="ok" type="checkbox" style="width:22px;height:22px;margin:2px 0 0"> Saya sudah membaca aturan dan siap mengerjakan sekarang.</label>
 <p id="err" class="err" role="alert"></p><p><button class="btn" id="go" disabled>Mulai try out</button></p>`:'<p class="err">Soal belum tersedia. Hubungi admin.</p>'}</main>`);
 $('#bk').onclick=dash;if(!s.ready)return;
 $('#ok').onchange=()=>{$('#go').disabled=!$('#ok').checked};
 $('#go').onclick=async()=>{$('#go').disabled=true;const fs=await enterFs();
  try{begin(await api('POST','/run/start'),fs)}catch(e){leaveFs();$('#go').disabled=false;$('#err').textContent=e.message}}}
function resumeScr(s){
 X={resume:true,phase:s.phase};startPing();
 h(`${tbar('')}<main class="page"><p class="lbl">Try out sedang berjalan</p><h1>Lanjutkan ujian</h1><p class="mute" style="max-width:56ch">Waktu tetap berjalan sejak Anda memulai. Tekan tombol di bawah untuk kembali ke layar penuh dan melanjutkan dari jawaban terakhir. Jika terlalu lama di layar ini, ujian dianggap ditinggalkan dan otomatis selesai.</p>
 <p><button class="btn" id="go">Lanjutkan ujian</button></p></main>`);
 $('#go').onclick=async()=>{const fs=await enterFs();begin(s,fs)}}
function begin(st,fs){
 clearInterval(X&&X.pingT);X={fs,strict:st.strict!==false,phase:st.phase};arm();startPing();render(st)}
function render(st){
 clearInterval(X.tick);app.onkeydown=null;X.cur=null;X.busy=false;
 if(st.state==='done')return finish(st);
 X.phase=st.phase;X.dl=Date.now()+st.leftMs;
 ({rest:restScr,mc:mcScr,kc:kcScr})[st.type](st)}
function finish(st){disarm();examResult(st)}

function restScr(st){
 h(`<div class="ex">${tbar('Istirahat')}<main class="page" style="text-align:center"><p class="lbl">Istirahat</p><div class="gcount" id="rt">${fmt(Math.ceil(st.leftMs/1000))}</div>
 <p class="mute" style="max-width:44ch;margin:10px auto">Aspek berikutnya, <b>${esc(st.next)}</b>, dimulai otomatis saat waktu habis. Tetap di layar ini dan jangan pindah halaman.</p></main></div>`);
 X.tick=setInterval(()=>{const l=Math.ceil((X.dl-Date.now())/1000),t=$('#rt');if(t)t.textContent=fmt(l);if(l<=0)next()},250)}

function mcScr(st){
 const n=st.q.length,a=Array.from({length:n},(_,i)=>st.saved&&st.saved[i]!=null?st.saved[i]:null),ph=st.phase;let i=0;
 X.cur={test:ph,answers:a};
 const sv=()=>api('POST','/run/save',{test:ph,answers:a}).catch(()=>{}),left=()=>Math.ceil((X.dl-Date.now())/1000);
 function draw(){const q=st.q[i],dn=a.filter(x=>x!==null).length;
  h(`<div class="ex"><header class="tb"><b class="brand">${esc(st.name)} · aspek ${ph==='kec'?1:2} dari 3</b><span class="tm ${left()<300?'warn':''}" id="tm">${fmt(left())}</span></header>
  <div class="prog"><i style="width:${dn/n*100}%"></i></div><main class="page">
  <p class="lbl">Soal ${i+1} dari ${n} · terjawab ${dn}</p>${q.q?`<h2 class="qn">${esc(q.q)}</h2>`:''}${q.qi?`<img class="qimg" src="${imgSrc(q.qi)}" alt="Gambar soal ${i+1}" draggable="false">`:''}
  <div class="opts">${q.o.map((o,j)=>`<button class="opt ${a[i]===j?'on':''}" data-j="${j}"><span>${'ABCDE'[j]}</span><div class="ot">${o?esc(o):''}${q.oi&&q.oi[j]?`<img src="${imgSrc(q.oi[j])}" alt="Gambar pilihan ${'ABCDE'[j]}" draggable="false">`:''}</div></button>`).join('')}</div>
  <nav class="sheet" aria-label="Nomor soal">${a.map((x,j)=>`<button class="n ${j===i?'cur':''} ${x!==null?'done':''}" data-n="${j}">${j+1}</button>`).join('')}</nav>
  <div class="nav"><button class="ghost" id="pv" ${i?'':'disabled'}>Sebelumnya</button>${i<n-1?'<button class="btn" id="nx">Berikutnya</button>':'<button class="btn" id="fin">Selesaikan aspek ini</button>'}</div></main></div>`);
  app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{a[i]=+b.dataset.j;sv();draw()});
  app.querySelectorAll('.n').forEach(b=>b.onclick=()=>{i=+b.dataset.n;draw()});
  $('#pv').onclick=()=>{i--;draw()};$('#nx')&&($('#nx').onclick=()=>{i++;draw()});
  $('#fin')&&($('#fin').onclick=()=>{const k=a.filter(x=>x===null).length;
   modal(`<h2>Selesaikan ${esc(st.name)}?</h2><p class="mute">${k?k+' soal belum dijawab. ':'Semua soal sudah dijawab. '}Setelah ini Anda tidak bisa kembali ke aspek ini. Istirahat 1 menit lalu aspek berikutnya dimulai.</p>`,'Ya, selesaikan',async()=>{try{render(await api('POST','/run/submit',{test:ph,answers:a}))}catch(e){toast(e.message)}})})}
 X.tick=setInterval(()=>{const l=left(),t=$('#tm');if(t){t.textContent=fmt(l);t.classList.toggle('warn',l<300)}if(l<=0)next()},250);
 draw()}

function kcScr(st){
 const C=st.cols.length,cyc=st.sec+st.gap,tot=C*st.sec+(C-1)*st.gap,ans=st.cols.map((_,c)=>((st.saved||[])[c]||[]).slice());
 const pos=()=>{const el=Math.max(0,tot-(X.dl-Date.now())/1000),c=Math.min(C-1,Math.floor(el/cyc)),p=el-c*cyc;return{el,c,p,gap:c<C-1&&p>=st.sec}};
 let cur=pos(),qi=ans[cur.c].length,key='';X.cur={test:'kc',answers:ans};
 const pick=k=>{if(cur.gap||X.ending)return;ans[cur.c][qi]=k;qi++;draw()};
 function draw(){key=cur.c+':'+cur.gap;
  if(cur.gap){
   h(`<div class="ex"><header class="tb"><b class="brand">Kecermatan Gambar · jeda</b><span class="tm" id="tm">00:0${Math.ceil(cyc-cur.p)}</span></header><main class="page" style="text-align:center"><p class="lbl">Kategori ${cur.c+1} selesai</p><div class="gcount" id="gc">${Math.ceil(cyc-cur.p)}</div>
   <p class="mute">Kategori ${cur.c+2} dimulai otomatis. Bersiap.</p></main></div>`);return}
  const c=st.cols[cur.c],shown=c.q[qi%c.q.length],l=Math.ceil(st.sec-cur.p);
  h(`<div class="ex"><header class="tb"><b class="brand">Kecermatan Gambar · kategori ${cur.c+1}/${C}</b><span class="tm ${l<=10?'warn':''}" id="tm">${fmt(l)}</span></header><main class="page">
  <div class="segs">${st.cols.map((_,j)=>`<i class="${j<cur.c?'dn':j===cur.c?'cur':''}"></i>`).join('')}</div>
  <p class="lbl" style="text-align:center">Gambar acuan</p><div class="tiles" aria-label="Lima gambar acuan">${c.key.map(k=>`<i class="${picCls(k)}">${pic(k)}</i>`).join('')}</div>
  <p class="lbl" style="text-align:center;margin-top:26px">Yang tampil, satu gambar hilang</p><div class="tiles bg" aria-label="Empat gambar yang tampil">${shown.map(k=>`<i class="${picCls(k)}">${pic(k)}</i>`).join('')}</div>
  <p class="lbl" style="text-align:center;margin-top:30px">Pilih gambar yang hilang (atau tekan 1 sampai 5)</p><div class="pk">${c.key.map((k,j)=>`<button class="${picCls(k)}" data-k="${esc(k)}" aria-label="Pilihan ${j+1}">${pic(k)}</button>`).join('')}</div></main></div>`);
  app.querySelectorAll('.pk button').forEach(b=>b.onclick=()=>pick(b.dataset.k))}
 app.onkeydown=e=>{const j=parseInt(e.key,10);if(!cur.gap&&j>=1&&j<=5){const c=st.cols[cur.c];if(c.key[j-1])pick(c.key[j-1])}};
 X.tick=setInterval(()=>{cur=pos();if(cur.el>=tot){api('POST','/run/save',{test:'kc',answers:ans}).catch(()=>{});return next()}
  const k=cur.c+':'+cur.gap;
  if(k!==key){if(cur.gap||cur.c)api('POST','/run/save',{test:'kc',answers:ans}).catch(()=>{});qi=ans[cur.c].length;draw();return}
  const t=$('#tm');if(cur.gap){const g=$('#gc'),l=Math.ceil(cyc-cur.p);if(g)g.textContent=l;if(t)t.textContent='00:0'+l}
  else if(t){const l=Math.ceil(st.sec-cur.p);t.textContent=fmt(l);t.classList.toggle('warn',l<=10)}},200);
 draw()}

function examResult(st){
 const r=st.result||{detail:{}},d=r.detail||{},stopped=st.reason&&st.reason!=='selesai',has=r.final!=null;
 const line=id=>{const x=d[id];if(!x)return `<tr><td>${EXN[id]}</td><td class="r">-</td><td class="r mute">belum dikerjakan</td></tr>`;
  const info=x.skipped?'tidak sempat dikerjakan':id==='kc'?`${(x.res||[]).reduce((n,c)=>n+c.b,0)} benar, ${(x.res||[]).reduce((n,c)=>n+c.s,0)} salah`:`${x.score} benar dari ${x.count} soal, dijawab ${x.answered}`;
  return `<tr><td>${EXN[id]}</td><td class="r"><b>${x.pct}</b></td><td class="r mute small">${info}</td></tr>`};
 h(`${tbar('')}<main class="page"><p class="lbl">Hasil try out</p>
 ${stopped?`<div class="note bad-n"><b>Try out dihentikan.</b> Anda ${esc(st.reason)}. Ujian otomatis selesai dengan nomor yang sudah dikerjakan, aspek yang belum sempat dikerjakan bernilai 0.</div>`:''}
 <div class="final res"><div><p class="lbl" style="margin:0">Nilai akhir</p><span class="mute small">Kecerdasan 20% + Kepribadian 50% + Kecermatan 30%</span></div><div class="big">${has?r.final:'-'}</div></div>
 ${has?`<div class="verdict ${r.ms?'ms':'tms'}" role="status"><b>${r.ms?'MS':'TMS'}</b><span>${r.ms?'Memenuhi syarat':'Tidak memenuhi syarat'}. Batas nilai: ${r.pass}.</span></div>`:'<p class="mute">Nilai akhir muncul setelah ketiga aspek selesai.</p>'}
 <table class="tbl"><tr><th>Aspek</th><th class="r">Nilai</th><th class="r">Rincian</th></tr>${['kec','kep','kc'].map(line).join('')}</table>
 <p><button class="btn" id="bk">Kembali ke dashboard</button></p></main>`);
 $('#bk').onclick=()=>{nav('/dashboard',true)}}

/* ---------- panel admin ---------- */
const shrink=(file,max=220,q=.9)=>new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',q))};
 im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('File "'+file.name+'" bukan gambar yang bisa dibaca.'))};im.src=u});
const okMsg=t=>{const m=$('#msg');if(m){m.className='err okm';m.textContent=t}};
const AG=[['Umum',[['ringkas','Ringkasan','🏠']]],['Pengguna',[['peserta','Peserta','👥'],['admin','Admin','🛡️'],['hasil','Peringkat','🏆']]],
 ['Soal',[['soal','Soal tes','📝'],['ujian','Aturan ujian','⏱️'],['kc','Kecermatan gambar','🖼️'],['latsol','Latsol gratis','🧪'],['materi','Materi','📚']]],
 ['Tampilan awal',[['berita','Berita','📰'],['menu','Menu beranda','☰'],['sosmed','Sosial media','🔗'],['kontak','Kontak','☎️']]]];
const ALL=AG.flatMap(g=>g[1]);
function admin(tab){
 clearInterval(timer);tab=tab||sessionStorage.getItem('at')||'ringkas';if(!ALL.some(x=>x[0]===tab))tab='ringkas';sessionStorage.setItem('at',tab);
 h(`<div class="dsh"><aside class="rail"><a class="logo" href="/" data-link><i>${initial(site.siteName)}</i>${esc(site.siteName)}</a>
  ${AG.map(g=>`<div class="g">${g[0]}</div>${g[1].map(x=>`<button class="ri ${x[0]===tab?'on':''}" data-t="${x[0]}"><span aria-hidden="true">${x[2]}</span>${x[1]}</button>`).join('')}`).join('')}
  <div class="me"><b>${esc(who.name)}</b><a href="/" data-link style="color:#e5dfc8">Lihat beranda</a> · <button class="lnk" id="out" style="color:#e5dfc8">Keluar</button></div></aside>
  <main class="dm"><div class="dtop m"><b class="brand">Panel admin</b><span class="small"><a href="/" data-link style="color:var(--ink)">Beranda</a> · <button class="lnk" id="out2">Keluar</button></span></div>
  <div class="tabs2 m">${ALL.map(x=>`<button class="${x[0]===tab?'on':''}" data-t="${x[0]}">${x[1]}</button>`).join('')}</div><div id="v"></div></main></div>`);
 $('#out').onclick=logout;$('#out2').onclick=logout;app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>admin(b.dataset.t));
 ({ringkas:vRingkas,peserta:vPeserta,admin:vAdmin,hasil:vHasil,soal:vSoal,kc:vKc,ujian:vUjian,latsol:vLatsol,materi:vMateri,berita:vBerita,menu:vMenu,sosmed:vSosmed,kontak:vKontak})[tab]().catch(e=>{$('#v').innerHTML='<p class="err">'+esc(e.message)+'</p>'})}

async function vRingkas(){
 const s=await api('GET','/admin/stats'),mx=Math.max(1,...s.per.map(p=>p.n));
 const chk=(l,v,t,tab)=>`<li><span>${l}</span><span><b class="${v>=t?'ok':''}" style="font-family:var(--mono)">${v}${t?' / '+t:''}</b> <button class="lnk small" data-go="${tab}">Kelola</button></span></li>`;
 $('#v').innerHTML=`<h1 class="hi">Ringkasan<small>Pantau peserta, hasil tes, dan kelengkapan konten dalam satu layar.</small></h1>
 <div class="kp" style="margin-top:22px"><div class="stat"><p class="lbl" style="margin:0">Peserta</p><div class="big">${s.peserta}</div></div><div class="stat"><p class="lbl" style="margin:0">Sedang ujian</p><div class="big">${s.aktif}</div></div><div class="stat"><p class="lbl" style="margin:0">MS</p><div class="big ok">${s.ms}</div></div><div class="stat"><p class="lbl" style="margin:0">TMS</p><div class="big bad">${s.tms}</div></div></div>
 <p class="mute small" style="margin:10px 0 0">${s.selesai} peserta sudah selesai${s.avgFinal!=null?', rata-rata nilai akhir '+s.avgFinal:''}.</p>
 <div class="gr eq"><section><h2>Rata-rata nilai per tes</h2><div class="hb" style="margin-top:14px">${s.per.map(p=>`<div class="l"><span>${esc(p.name)}</span><div class="t"><i style="width:${p.avg||0}%"></i></div><span>${p.avg??'-'}</span></div><p class="mute small" style="margin:-6px 0 0">${p.n} selesai · ${p.running} sedang berjalan</p>`).join('')}</div>
 <h2 style="margin-top:28px">Aktivitas terbaru</h2>${s.recent.length?`<ul class="act">${s.recent.map(r=>`<li><span><b>${esc(r.name)}</b><br><span class="mute small">${esc(r.test)} · ${tgl(r.t)}</span></span><b style="font-family:var(--mono)">${r.pct}</b></li>`).join('')}</ul>`:'<p class="mute">Belum ada tes yang selesai.</p>'}</section>
 <section><h2>Kelengkapan konten</h2><ul class="act" style="margin-top:8px">${chk('Soal Kecerdasan',s.soal.kec,100,'soal')}${chk('Soal Kepribadian',s.soal.kep,50,'soal')}${chk('Kategori kecermatan dengan gambar sendiri',s.kcCustom,10,'kc')}${chk('Berita',s.berita,0,'berita')}${chk('Menu beranda tambahan',s.menu,0,'menu')}${chk('Tautan sosial media',s.sosmed,0,'sosmed')}${chk('Latsol gratis',s.latsol,0,'latsol')}${chk('Materi belajar',s.materi,0,'materi')}</ul>
 <h2 style="margin-top:28px">Aksi cepat</h2><div class="qa" style="margin-top:10px"><button class="btn sm" data-go="berita">Tulis berita</button><button class="ghost sm" data-go="kc">Unggah gambar kecermatan</button><button class="ghost sm" data-go="peserta">Tambah peserta</button><button class="ghost sm" data-go="admin">Tambah admin</button></div></section></div>`;
 app.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>admin(b.dataset.go))}

const BN={a:SHN,b:SHN,c:SHN,d:Object.keys(DIR),e:Object.keys(EP)};
async function vKc(){
 const k=await api('GET','/admin/kc');
 $('#v').innerHTML=`<h2>Kecermatan gambar</h2>
 <p class="mute small" style="max-width:68ch">Tes ini punya 10 kategori, satu menit per kategori dengan jeda 5 detik di antaranya. Tiap kategori memakai 5 gambar acuan, lalu soal dibuat otomatis dengan menyembunyikan satu gambar. Kategori tanpa unggahan memakai gambar bawaan (bentuk, arah, pola). Pakai gambar yang mudah dibedakan satu sama lain. Format JPG, PNG, GIF, atau WEBP; ukuran diperkecil otomatis.</p>
 <div class="kcg" style="margin-top:18px">${k.cats.map((c,i)=>`<div class="kcc"><h3>Kategori ${i+1} <span class="badge">${c.custom?'gambar unggahan':'gambar bawaan'}</span></h3>
  <div class="th ${c.custom?'':'bi'}">${c.custom?c.imgs.map(f=>`<span>${pic('u:'+f)}</span>`).join(''):BN['abcde'[i%5]].slice(0,5).map(n=>`<span>${pic('abcde'[i%5]+':'+n)}</span>`).join('')}</div>
  <label style="margin-top:8px">Pilih tepat 5 gambar<input type="file" accept="image/*" multiple data-f="${i}"></label>
  <p class="err" data-m="${i}" role="alert"></p><div class="qa"><button class="btn sm" data-up="${i}">Simpan kategori ${i+1}</button>${c.custom?`<button class="ghost sm" data-rs="${i}">Pakai bawaan</button>`:''}</div></div>`).join('')}</div>`;
 app.querySelectorAll('[data-up]').forEach(b=>b.onclick=async()=>{
  const i=b.dataset.up,m=$(`[data-m="${i}"]`),fs=[...$(`[data-f="${i}"]`).files];m.className='err';
  if(fs.length!==5){m.textContent='Pilih tepat 5 gambar (sekarang '+fs.length+').';return}
  b.disabled=true;m.textContent='Memproses...';
  try{const images=await Promise.all(fs.map(f=>shrink(f,220,.9)));await api('POST','/admin/kc',{cat:+i,images});await vKc()}
  catch(e){m.textContent=e.message;b.disabled=false}});
 app.querySelectorAll('[data-rs]').forEach(b=>b.onclick=async()=>{if(confirm('Kembali memakai gambar bawaan untuk kategori ini?')){await api('DELETE','/admin/kc/'+b.dataset.rs);vKc()}})}

async function vBerita(editId){
 const ls=await api('GET','/admin/berita'),e=editId&&ls.find(x=>x.id===editId);
 $('#v').innerHTML=`<h2>${e?'Ubah berita':'Tambah berita'}</h2>
 <p class="mute small" style="max-width:64ch">Berita tampil di beranda, halaman Berita, dan dashboard peserta. Pisahkan paragraf dengan baris kosong; awali paragraf dengan "# " untuk menjadikannya subjudul.</p>
 <div style="max-width:640px"><label>Judul<input id="bt" maxlength="140"></label><label>Isi berita<textarea id="bb" style="min-height:220px"></textarea></label>
 <label>Gambar sampul (opsional)<input id="bi" type="file" accept="image/*"></label>
 ${e&&e.img?`<p class="small"><img class="thumb" style="display:inline-block;vertical-align:middle;margin-right:10px" src="/api/img/${esc(e.img)}" alt=""><label style="display:inline;text-transform:none;letter-spacing:0;font-weight:500"><input id="ri" type="checkbox" style="display:inline;width:auto"> Hapus gambar sampul</label></p>`:''}
 <p id="msg" class="err" role="alert"></p><p class="qa"><button class="btn" id="sv">${e?'Simpan perubahan':'Terbitkan berita'}</button>${e?'<button class="ghost" id="cn">Batal</button>':''}</p></div>
 <h2 style="margin-top:34px">Daftar berita (${ls.length})</h2><div class="wrap"><table class="tbl"><tr><th></th><th>Judul</th><th>Terbit</th><th></th></tr>${ls.map(b=>`<tr><td>${b.img?`<img class="thumb" src="/api/img/${esc(b.img)}" alt="">`:''}</td><td>${esc(b.title)}</td><td>${tgl(b.ts)}</td><td class="r"><button class="ghost sm" data-ed="${esc(b.id)}">Ubah</button> <button class="ghost sm" data-del="${esc(b.id)}">Hapus</button></td></tr>`).join('')||'<tr><td colspan="4" class="mute">Belum ada berita. Tulis yang pertama di atas.</td></tr>'}</table></div>`;
 if(e){$('#bt').value=e.title;$('#bb').value=e.body}
 $('#sv').onclick=async()=>{try{const f=$('#bi').files[0],body={id:e&&e.id,title:$('#bt').value,body:$('#bb').value,removeImage:!!($('#ri')&&$('#ri').checked)};
  if(f)body.image=await shrink(f,1000,.82);await api('POST','/admin/berita',body);await vBerita();okMsg(e?'Perubahan tersimpan.':'Berita terbit.')}catch(er){$('#msg').textContent=er.message}};
 if(e)$('#cn').onclick=()=>vBerita();
 app.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{vBerita(b.dataset.ed).then(()=>scrollTo(0,0))});
 app.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(confirm('Hapus berita ini?')){await api('DELETE','/admin/berita/'+b.dataset.del);vBerita()}})}

async function vMenu(){
 const ms=await api('GET','/admin/menu');
 $('#v').innerHTML=`<h2>Tambah menu tampilan awal</h2>
 <p class="mute small" style="max-width:66ch">Menu tambahan muncul di bilah menu beranda, setelah menu bawaan (maksimal 8). Pilih <b>Halaman</b> untuk membuat halaman sendiri, atau <b>Tautan</b> untuk membuka alamat lain.</p>
 <div style="max-width:560px"><label>Nama menu<input id="ml" maxlength="24" placeholder="Jadwal seleksi"></label>
 <label>Jenis<select id="mk"><option value="halaman">Halaman (isi sendiri)</option><option value="tautan">Tautan</option></select></label>
 <div id="mh"><label>Isi halaman<textarea id="mb" style="min-height:180px"></textarea></label></div>
 <div id="mt" style="display:none"><label>Alamat tautan<input id="mu" placeholder="https://contoh.com atau #kontak"></label><p class="mute small" style="margin:6px 0 0">Untuk menuju bagian beranda: #tes, #latsol, #materi, #berita, #rank, #kontak, #faq.</p></div>
 <label>Urutan<input id="mo" type="number" min="1" value="${ms.length+1}"></label>
 <p id="msg" class="err" role="alert"></p><p><button class="btn" id="ad">Tambah menu</button></p></div>
 <h2 style="margin-top:34px">Menu tambahan (${ms.length})</h2><div class="wrap"><table class="tbl"><tr><th>#</th><th>Nama</th><th>Jenis</th><th>Tujuan</th><th></th></tr>${ms.map(m=>`<tr><td>${m.order}</td><td>${esc(m.label)}</td><td>${m.kind==='halaman'?'Halaman':'Tautan'}</td><td class="small">${m.kind==='halaman'?'/halaman/'+esc(m.id):esc(m.url)}</td><td class="r"><button class="ghost sm" data-del="${esc(m.id)}">Hapus</button></td></tr>`).join('')||'<tr><td colspan="5" class="mute">Belum ada menu tambahan.</td></tr>'}</table></div>`;
 $('#mk').onchange=()=>{const t=$('#mk').value==='tautan';$('#mh').style.display=t?'none':'';$('#mt').style.display=t?'':'none'};
 $('#ad').onclick=async()=>{try{await api('POST','/admin/menu',{label:$('#ml').value,kind:$('#mk').value,body:$('#mb').value,url:$('#mu').value,order:$('#mo').value});await vMenu();okMsg('Menu ditambahkan.')}catch(e){$('#msg').textContent=e.message}};
 app.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(confirm('Hapus menu ini?')){await api('DELETE','/admin/menu/'+b.dataset.del);vMenu()}})}

async function vSosmed(){
 const ls=await api('GET','/admin/sosmed');
 $('#v').innerHTML=`<h2>Tambah sosial media</h2>
 <p class="mute small" style="max-width:64ch">Tautan tampil di beranda (bagian Sosial media dan kontak, serta footer) dan di dashboard peserta.</p>
 <div style="max-width:520px"><label>Platform<select id="sp">${Object.entries(PL).map(([k,v])=>`<option value="${k}">${v[1]}</option>`).join('')}</select></label>
 <label>Nama tampilan<input id="sn" maxlength="40" placeholder="@tryoutseleksi"></label><label>Alamat akun<input id="su" placeholder="https://instagram.com/tryoutseleksi"></label>
 <p id="msg" class="err" role="alert"></p><p><button class="btn" id="ad">Tambah tautan</button></p></div>
 <h2 style="margin-top:34px">Tautan aktif (${ls.length})</h2>${ls.length?`<div class="wrap"><table class="tbl"><tr><th>Platform</th><th>Nama</th><th>Alamat</th><th></th></tr>${ls.map(s=>`<tr><td>${esc((PL[s.platform]||[,s.platform])[1])}</td><td>${esc(s.name)}</td><td class="small">${esc(s.url)}</td><td class="r"><button class="ghost sm" data-del="${esc(s.id)}">Hapus</button></td></tr>`).join('')}</table></div>`:'<p class="mute">Belum ada tautan sosial media.</p>'}`;
 $('#ad').onclick=async()=>{try{await api('POST','/admin/sosmed',{platform:$('#sp').value,name:$('#sn').value,url:$('#su').value});vSosmed()}catch(e){$('#msg').textContent=e.message}};
 app.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(confirm('Hapus tautan ini?')){await api('DELETE','/admin/sosmed/'+b.dataset.del);vSosmed()}})}

async function vKontak(){
 const s=await api('GET','/admin/settings');
 $('#v').innerHTML=`<h2>Kontak dan identitas situs</h2><p class="mute small" style="max-width:64ch">Tampil di bilah atas beranda, bagian kontak, footer, tombol WhatsApp melayang, dan dashboard peserta.</p>
 <div style="max-width:520px"><label>Nama situs<input id="kn" maxlength="40"></label><label>Email admin<input id="ke" type="email"></label>
 <label>Nomor WhatsApp (awali 62, tanpa spasi)<input id="kw" inputmode="numeric"></label><label>Pesan awal WhatsApp<input id="kt" maxlength="200"></label>
 <p id="msg" class="err" role="alert"></p><p><button class="btn" id="sv">Simpan kontak</button></p></div>`;
 $('#kn').value=s.siteName;$('#ke').value=s.email;$('#kw').value=s.wa;$('#kt').value=s.waText||'';
 $('#sv').onclick=async()=>{try{await api('POST','/admin/settings',{siteName:$('#kn').value,email:$('#ke').value,wa:$('#kw').value,waText:$('#kt').value});await loadSite();okMsg('Kontak tersimpan.')}catch(e){$('#msg').textContent=e.message}}}

/* ---------- tampilan admin lama (disesuaikan) ---------- */
async function vPeserta(){
 const us=(await api('GET','/admin/users')).peserta;
 $('#v').innerHTML=`<h2>Tambah atau ubah kata sandi peserta</h2>
 <p class="mute small" style="max-width:62ch">Satu baris satu peserta: email atau namapengguna,katasandi,Nama Lengkap. Nama pengguna yang sudah ada akan diganti kata sandinya. Peserta juga bisa mendaftar sendiri di halaman login.</p>
 <textarea id="bulk" placeholder="budi01,sandi123,Budi Santoso"></textarea>
 <p id="msg" class="err" role="alert"></p><p><button class="btn" id="add">Simpan peserta</button></p>
 <h2 style="margin-top:34px">Daftar peserta (${us.length})</h2><div class="wrap"><table class="tbl"><tr><th>Pengguna</th><th>Nama</th><th></th></tr>${us.map(u=>`<tr><td>${esc(u.u)}</td><td>${esc(u.name)}</td><td class="r"><button class="ghost sm" data-rs="${esc(u.u)}">Reset tes</button> <button class="ghost sm" data-del="${esc(u.u)}">Hapus</button></td></tr>`).join('')}</table></div>`;
 $('#add').onclick=async()=>{const list=$('#bulk').value.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const p=l.split(',');return{u:p[0],p:p[1],name:p.slice(2).join(',')}});
  try{const r=await api('POST','/admin/users',{list});if(r.err.length)throw new Error(r.err.join(' '));vPeserta()}catch(e){$('#msg').textContent=e.message}};
 app.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(confirm('Hapus '+b.dataset.del+' beserta hasilnya?')){await api('DELETE','/admin/users/'+encodeURIComponent(b.dataset.del));vPeserta()}});
 app.querySelectorAll('[data-rs]').forEach(b=>b.onclick=async()=>{if(confirm('Hapus semua hasil tes '+b.dataset.rs+' agar bisa mengulang?')){await api('DELETE','/admin/attempts/'+encodeURIComponent(b.dataset.rs));vPeserta()}})}

async function vAdmin(){
 const ad=(await api('GET','/admin/users')).admins;
 $('#v').innerHTML=`<h2>Tambah admin</h2>
 <div style="max-width:440px"><label>Nama<input id="an"></label><label>Email atau nama pengguna<input id="au" autocapitalize="none"></label><label>Kata sandi (minimal 6 karakter)<input id="ap" type="password"></label>
 <p id="msg" class="err" role="alert"></p><p><button class="btn" id="add">Tambah admin</button></p></div>
 <h2 style="margin-top:34px">Daftar admin</h2><div class="wrap"><table class="tbl"><tr><th>Pengguna</th><th>Nama</th><th></th></tr>${ad.map(u=>`<tr><td>${esc(u.u)}</td><td>${esc(u.name)}</td><td class="r"><button class="ghost sm" data-del="${esc(u.u)}">Hapus</button></td></tr>`).join('')}</table></div>`;
 $('#add').onclick=async()=>{try{await api('POST','/admin/admins',{name:$('#an').value,u:$('#au').value.trim(),p:$('#ap').value});vAdmin()}catch(e){$('#msg').textContent=e.message}};
 app.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(!confirm('Hapus admin '+b.dataset.del+'?'))return;try{await api('DELETE','/admin/users/'+encodeURIComponent(b.dataset.del));vAdmin()}catch(e){alert(e.message)}})}

async function vSoal(testId){
 const t=testId||sessionStorage.getItem('st')||'kec';sessionStorage.setItem('st',t);
 const [c,L]=await Promise.all([api('GET','/admin/soal'),api('GET','/admin/soal/'+t)]),items=L.items,NM={kec:'Kecerdasan',kep:'Kepribadian'};
 const ok=(i,k)=>i.k===k?' class="kunci"':'';
 $('#v').innerHTML=`<h2>Soal tes</h2>
 <div class="seg" style="max-width:420px">${['kec','kep'].map(x=>`<button class="${x===t?'on':''}" data-ts="${x}">${NM[x]} (${c[x]}/${c.target[x]})</button>`).join('')}</div>
 <p class="mute small" style="max-width:68ch">Soal ${NM[t]} yang sudah ada tampil di daftar bawah. Unggah ulang untuk mengganti semuanya mulai dari nomor 1, atau tambahkan di akhir.</p>
 <h3 style="font:700 20px var(--serif);margin:26px 0 6px">Impor dari file</h3>
 <details class="fmt"><summary>Format file yang dibaca</summary>
  <p><b>1. CSV</b> (dari Excel: Simpan sebagai CSV UTF-8). Kolom: soal, A, B, C, D, E, kunci. Kunci berupa huruf A sampai E. Baris judul boleh ada atau tidak.</p><pre>soal,A,B,C,D,E,kunci
"Deret: 2, 4, 8, 16, ...",24,30,32,36,64,C</pre>
  <p><b>2. Teks bertanda</b> (.txt atau ditempel). Awali tiap soal dengan nomor. Tandai kunci dengan <code>*</code> di depan pilihan benar, atau tulis baris <code>Kunci: C</code>.</p><pre>1. Deret: 2, 4, 8, 16, ...
A. 24
B. 30
*C. 32
D. 36

2. 25% dari 480 adalah ...
A. 100
B. 120
C. 125
Kunci: B</pre>
  <p><b>PDF belum bisa dibaca otomatis.</b> PDF tidak menyimpan soal dan pilihan sebagai data, jadi kunci jawabannya tidak bisa dikenali dengan pasti. Salin teks dari PDF ke file .txt dengan format bertanda di atas. Untuk soal bergambar, tambahkan lewat tombol "Tambah soal" di bawah.</p></details>
 <div style="max-width:640px"><label>File (.csv atau .txt)<input id="fl" type="file" accept=".csv,.txt,.tsv,text/plain,text/csv"></label>
 <label>Atau tempel teks soal di sini<textarea id="tx" style="min-height:140px" placeholder="1. Soal pertama&#10;A. ...&#10;*B. ...&#10;C. ..."></textarea></label>
 <label>Cara menyimpan<select id="md"><option value="ganti">Ganti semua soal ${NM[t]} (mulai dari nomor 1)</option><option value="tambah">Tambahkan di akhir daftar</option></select></label>
 <p id="msg" class="err" role="alert"></p><p class="qa"><button class="ghost" id="pv">Periksa file</button><button class="btn" id="sv" disabled>Simpan soal</button></p></div>
 <div id="pvw"></div>
 <div class="row2" style="margin-top:34px"><h3 style="font:700 20px var(--serif);margin:0">Daftar soal ${NM[t]} (${items.length})</h3><span class="qa"><button class="btn sm" id="add">Tambah soal</button>${items.length?'<button class="ghost sm" id="rst">Kosongkan semua soal</button>':''}</span></div>
 <div id="ed"></div>
 <div class="wrap"><table class="tbl"><tr><th>No</th><th>Soal</th><th>Pilihan</th><th></th></tr>${items.map((i,x)=>`<tr><td>${i.n}</td><td>${i.qi?`<img class="thumb" src="${imgSrc(i.qi)}" alt="" style="display:inline-block;margin-right:8px;vertical-align:middle">`:''}${esc(i.q).slice(0,110)}</td>
 <td class="small">${i.o.map((o,j)=>`<span${ok(i,j)}>${'ABCDE'[j]}. ${o?esc(o).slice(0,28):'(gambar)'}${i.oi[j]?' 🖼':''}</span>`).join(' · ')}</td><td class="r"><button class="ghost sm" data-ed="${x}">Ubah</button> <button class="ghost sm" data-del="${x}">Hapus</button></td></tr>`).join('')||'<tr><td colspan="4" class="mute">Belum ada soal. Impor file atau tambah soal satu per satu.</td></tr>'}</table></div>`;
 app.querySelectorAll('[data-ts]').forEach(b=>b.onclick=()=>vSoal(b.dataset.ts));
 let text='',good=false;const msg=(m,okc)=>{const e=$('#msg');e.className='err'+(okc?' okm':'');e.textContent=m};
 $('#fl').onchange=async()=>{const f=$('#fl').files[0];good=false;$('#sv').disabled=true;$('#pvw').innerHTML='';if(!f)return;
  const ext=(f.name.split('.').pop()||'').toLowerCase();
  if(ext==='pdf')return msg('File PDF belum bisa dibaca otomatis. Salin teksnya ke file .txt dengan format bertanda (lihat "Format file yang dibaca"), atau tambah soal lewat tombol "Tambah soal".');
  if(['xlsx','xls','docx','doc'].includes(ext))return msg('File .'+ext+' belum didukung. Dari Excel, pilih Simpan sebagai CSV UTF-8. Dari Word, salin ke file .txt.');
  $('#tx').value=await f.text();msg('')};
 $('#tx').oninput=()=>{good=false;$('#sv').disabled=true};
 $('#pv').onclick=async()=>{text=$('#tx').value;if(!text.trim())return msg('Pilih file atau tempel teks soal dulu.');
  try{const r=await api('POST','/admin/soal/preview',{text});good=r.total>0&&r.nerr===0;$('#sv').disabled=!good;
   msg(good?'':'Perbaiki dulu baris bertanda di bawah, lalu periksa lagi.');
   $('#pvw').innerHTML=`<div class="pvh"><b>${r.total} soal terbaca</b> <span class="badge">format ${r.format==='teks'?'teks bertanda':'CSV'}</span>${r.nerr?` <span class="bad">${r.nerr} baris bermasalah</span>`:' <span class="ok">semua baris valid</span>'}</div>
   ${r.err.length?`<ul class="errs">${r.err.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:''}
   <div class="wrap"><table class="tbl"><tr><th>No</th><th>Soal</th><th>Pilihan (kunci ditebalkan)</th></tr>${r.items.map((i,x)=>`<tr><td>${x+1}</td><td>${esc(i.q).slice(0,120)}</td><td class="small">${i.o.map((o,j)=>`<span${ok(i,j)}>${'ABCDE'[j]}. ${esc(o).slice(0,30)}${j===i.k?' ✓':''}</span>`).join(' · ')}</td></tr>`).join('')}</table></div>${r.total>300?'<p class="mute small">Menampilkan 300 soal pertama.</p>':''}`}
  catch(e){msg(e.message)}};
 $('#sv').onclick=async()=>{const body={test:t,text,mode:$('#md').value};
  const go=async()=>{try{const r=await api('POST','/admin/soal',body);await vSoal(t);const m=$('#msg');m.className='err okm';m.textContent=r.ok+' soal tersimpan. Total sekarang '+r.total+'.'}
   catch(e){if(e.status===409&&confirm(e.message+' Lanjutkan?')){body.force=true;go()}else msg(e.message)}};go()};
 $('#rst')&&($('#rst').onclick=async()=>{if(!confirm('Hapus SEMUA soal '+NM[t]+'? Daftar kembali kosong dan soal baru dimulai dari nomor 1.'))return;
  try{await api('DELETE','/admin/soal/'+t)}catch(e){if(e.status===409&&confirm(e.message+' Lanjutkan?'))await api('DELETE','/admin/soal/'+t+'?force=1');else return msg(e.message)}vSoal(t)});
 app.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(!confirm('Hapus soal nomor '+(+b.dataset.del+1)+'? Nomor soal berikutnya bergeser.'))return;
  const u='/admin/soal/'+t+'/item/'+b.dataset.del;try{await api('DELETE',u)}catch(e){if(e.status===409&&confirm(e.message+' Lanjutkan?'))await api('DELETE',u+'?force=1');else return msg(e.message)}vSoal(t)});
 app.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>soalEditor(t,items[+b.dataset.ed],+b.dataset.ed));
 $('#add').onclick=()=>soalEditor(t,null,-1)}

function soalEditor(t,it,idx){
 // status gambar: 'keep' = pakai gambar lama, null = tanpa gambar, data:... = gambar baru
 const S={qi:it&&it.qi?'keep':null,old:it||null,o:(it?it.o:['','','','']).map((x,j)=>({t:x,i:it&&it.oi[j]?'keep':null})),k:it?it.k:0};
 const pv=(v,old)=>v==='keep'?`<img class="thumb" src="${imgSrc(old)}" alt="">`:v?`<img class="thumb" src="${v}" alt="">`:'';
 const draw=()=>{
  $('#ed').innerHTML=`<div class="edbox"><h3 style="font:700 20px var(--serif);margin:0 0 8px">${it?'Ubah soal nomor '+(idx+1):'Tambah soal baru'}</h3>
  <label>Teks soal<textarea id="eq" style="min-height:90px"></textarea></label>
  <div class="ig"><label>Gambar soal (opsional)<input id="eqf" type="file" accept="image/*"></label><span id="eqp">${pv(S.qi,S.old&&S.old.qi)}</span>${S.qi?'<button class="ghost sm" id="eqx" type="button">Hapus gambar</button>':''}</div>
  <p class="lbl" style="margin:18px 0 4px">Pilihan jawaban. Pilih bulatan di kiri untuk menandai kunci.</p>
  ${S.o.map((o,j)=>`<div class="orow"><label class="kr"><input type="radio" name="kk" value="${j}" ${S.k===j?'checked':''} aria-label="Kunci pilihan ${'ABCDE'[j]}"><b>${'ABCDE'[j]}</b></label>
   <input class="ot2" data-ot="${j}" placeholder="Teks pilihan ${'ABCDE'[j]} (boleh kosong bila memakai gambar)"><input type="file" accept="image/*" data-of="${j}" style="max-width:210px"><span>${pv(o.i,S.old&&S.old.oi[j])}</span>${o.i?`<button class="ghost sm" type="button" data-ox="${j}">Hapus gambar</button>`:''}${S.o.length>2?`<button class="ghost sm" type="button" data-orm="${j}">Hapus pilihan</button>`:''}</div>`).join('')}
  ${S.o.length<5?'<p><button class="ghost sm" id="oadd" type="button">Tambah pilihan</button></p>':''}
  <p id="emsg" class="err" role="alert"></p><p class="qa"><button class="btn" id="esv">Simpan soal</button><button class="ghost" id="ecn">Batal</button></p></div>`;
  $('#eq').value=S.q!=null?S.q:(it?it.q:'');S.o.forEach((o,j)=>{app.querySelector(`[data-ot="${j}"]`).value=o.t});
  const keep=()=>{S.q=$('#eq').value;S.o.forEach((o,j)=>{o.t=app.querySelector(`[data-ot="${j}"]`).value});const r=app.querySelector('input[name=kk]:checked');if(r)S.k=+r.value};
  $('#eqf').onchange=async()=>{const f=$('#eqf').files[0];if(!f)return;keep();try{S.qi=await shrink(f,1000,.88);draw()}catch(e){$('#emsg').textContent=e.message}};
  $('#eqx')&&($('#eqx').onclick=()=>{keep();S.qi=null;draw()});
  app.querySelectorAll('[data-of]').forEach(i=>i.onchange=async()=>{const f=i.files[0];if(!f)return;keep();try{S.o[+i.dataset.of].i=await shrink(f,500,.88);draw()}catch(e){$('#emsg').textContent=e.message}});
  app.querySelectorAll('[data-ox]').forEach(b=>b.onclick=()=>{keep();S.o[+b.dataset.ox].i=null;draw()});
  app.querySelectorAll('[data-orm]').forEach(b=>b.onclick=()=>{keep();const j=+b.dataset.orm;S.o.splice(j,1);if(S.k>=S.o.length||S.k===j)S.k=0;draw()});
  $('#oadd')&&($('#oadd').onclick=()=>{keep();S.o.push({t:'',i:null});draw()});
  $('#ecn').onclick=()=>{$('#ed').innerHTML=''};
  $('#esv').onclick=async()=>{keep();const body={idx:idx>=0?idx:undefined,q:S.q,qi:S.qi,o:S.o.map(o=>({t:o.t,i:o.i})),k:S.k};
   const go=async()=>{try{await api('POST','/admin/soal/'+t+'/item',body);await vSoal(t)}catch(e){if(e.status===409&&confirm(e.message+' Lanjutkan?')){body.force=true;go()}else $('#emsg').textContent=e.message}};go()};
  $('#ed').scrollIntoView({behavior:'smooth',block:'nearest'})};
 draw()}


async function vLatsol(){
 const ls=await api('GET','/admin/latsol');
 $('#v').innerHTML=`<h2>Latsol gratis (bisa dikerjakan tanpa login)</h2>
 <p class="mute small" style="max-width:64ch">Unggah CSV: soal, A, B, C, D, (E), kunci (A sampai E). Nama yang sama menggantikan latihan lama. Peserta langsung melihat pembahasan jawaban benar setelah selesai.</p>
 <div style="max-width:440px"><label>Nama latihan<input id="ln" placeholder="Latihan Kecerdasan Verbal"></label><label>Durasi (menit)<input id="lm" type="number" min="1" value="10"></label>
 <label>File CSV<input id="lf" type="file" accept=".csv,.txt"></label><p id="msg" class="err" role="alert"></p><p><button class="btn" id="up">Unggah latihan</button></p></div>
 <h2 style="margin-top:34px">Daftar latihan (${ls.length})</h2><div class="wrap"><table class="tbl"><tr><th>Nama</th><th class="r">Soal</th><th class="r">Menit</th><th></th></tr>${ls.map(t=>`<tr><td>${esc(t.name)}</td><td class="r">${t.count}</td><td class="r">${t.minutes}</td><td class="r"><button class="ghost sm" data-del="${esc(t.id)}">Hapus</button></td></tr>`).join('')}</table></div>`;
 $('#up').onclick=async()=>{const f=$('#lf').files[0];if(!f)return $('#msg').textContent='Pilih file CSV dulu.';
  try{await api('POST','/admin/latsol',{name:$('#ln').value,minutes:$('#lm').value,text:await f.text()});vLatsol()}catch(e){$('#msg').textContent=e.message}};
 app.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(confirm('Hapus latihan ini?')){await api('DELETE','/admin/latsol/'+encodeURIComponent(b.dataset.del));vLatsol()}})}

async function vMateri(){
 const ms=await api('GET','/admin/materi');
 $('#v').innerHTML=`<h2>Tambah materi belajar</h2>
 <p class="mute small" style="max-width:64ch">Pilih artikel teks atau file PDF (maksimal 10 MB). Di artikel, pisahkan paragraf dengan baris kosong; awali paragraf dengan "# " untuk menjadikannya subjudul.</p>
 <div style="max-width:560px"><label>Judul<input id="mj"></label>
 <label>Jenis<select id="mt"><option value="teks">Artikel teks</option><option value="pdf">File PDF</option></select></label>
 <div id="bx"><label>Isi artikel<textarea id="mb" style="min-height:200px"></textarea></label></div>
 <div id="fx" style="display:none"><label>File PDF<input id="mf" type="file" accept="application/pdf,.pdf"></label></div>
 <p id="msg" class="err" role="alert"></p><p><button class="btn" id="up">Simpan materi</button></p></div>
 <h2 style="margin-top:34px">Daftar materi (${ms.length})</h2><div class="wrap"><table class="tbl"><tr><th>Judul</th><th>Jenis</th><th></th></tr>${ms.map(m=>`<tr><td>${esc(m.title)}</td><td>${m.type==='pdf'?'PDF':'Artikel'}</td><td class="r"><button class="ghost sm" data-del="${esc(m.id)}">Hapus</button></td></tr>`).join('')}</table></div>`;
 $('#mt').onchange=()=>{const p=$('#mt').value==='pdf';$('#bx').style.display=p?'none':'';$('#fx').style.display=p?'':'none'};
 $('#up').onclick=async()=>{const pdf=$('#mt').value==='pdf',body={title:$('#mj').value,type:$('#mt').value};
  try{if(pdf){const f=$('#mf').files[0];if(!f)throw new Error('Pilih file PDF dulu.');
    body.data=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=()=>no(new Error('File tidak terbaca.'));r.readAsDataURL(f)})}else body.body=$('#mb').value;
   await api('POST','/admin/materi',body);vMateri()}catch(e){$('#msg').textContent=e.message}};
 app.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(confirm('Hapus materi ini?')){await api('DELETE','/admin/materi/'+encodeURIComponent(b.dataset.del));vMateri()}})}

async function vUjian(){
 const s=await api('GET','/admin/settings-ujian'),pl=[['Kecerdasan','90 menit'],['Istirahat','1 menit'],['Kepribadian','45 menit'],['Istirahat','1 menit'],['Kecermatan Gambar','10 kategori x 1 menit, jeda 5 detik antar kategori (10 menit)']];
 $('#v').innerHTML=`<h2>Aturan ujian</h2>
 <p class="mute small" style="max-width:66ch">Urutan dan durasi dikunci di server, mengikuti jadwal di bawah. Yang bisa diatur di sini hanya batas nilai MS dan mode ketat.</p>
 <ol class="stages" style="max-width:640px">${pl.map(p=>`<li class="${p[0]==='Istirahat'?'rest':''}"><b>${p[0]}</b><span>${p[1]}</span></li>`).join('')}</ol>
 <div style="max-width:520px"><label>Batas nilai MS (nilai akhir di bawah ini TMS)<input id="ps" type="number" min="1" max="100"></label>
 <label style="display:flex;gap:10px;align-items:flex-start;text-transform:none;letter-spacing:0;font-weight:600;font-size:16px;margin-top:22px"><input id="st" type="checkbox" style="width:22px;height:22px;margin:2px 0 0"> Mode ketat: peserta yang keluar dari halaman ujian atau menutup halaman otomatis selesai dengan nomor yang sudah dikerjakan.</label>
 <p class="mute small">Matikan hanya saat uji coba. Saat tryout sungguhan biarkan menyala.</p>
 <p id="msg" class="err" role="alert"></p><p><button class="btn" id="sv">Simpan aturan</button></p></div>`;
 $('#ps').value=s.pass;$('#st').checked=s.strict;
 $('#sv').onclick=async()=>{try{await api('POST','/admin/settings-ujian',{pass:$('#ps').value,strict:$('#st').checked});okMsg('Aturan tersimpan.')}catch(e){$('#msg').textContent=e.message}}}

async function vHasil(){
 const rs=await api('GET','/admin/results'),ok=rs.filter(r=>r.final!=null).sort((a,b)=>b.raw-a.raw),no=rs.filter(r=>r.final==null),v=x=>x==null?'-':x;
 const vd=r=>r.ms==null?'':r.ms?'<span class="ok">MS</span>':'<span class="bad">TMS</span>';
 $('#v').innerHTML=`<div class="row2"><h2>Peringkat dan hasil</h2><button class="ghost sm" id="dl">Unduh CSV</button></div>
 ${ok.length?`<div class="stats"><div class="stat"><p class="lbl" style="margin:0">Tertinggi</p><b style="font:700 20px var(--serif)">${esc(ok[0].name)}</b><div class="big ok">${ok[0].final}</div></div>
 <div class="stat"><p class="lbl" style="margin:0">Terendah</p><b style="font:700 20px var(--serif)">${esc(ok[ok.length-1].name)}</b><div class="big bad">${ok[ok.length-1].final}</div></div></div>`:'<p class="mute">Belum ada peserta yang menyelesaikan ketiga aspek.</p>'}
 <div class="wrap"><table class="tbl"><tr><th>#</th><th>Peserta</th><th class="r">Kecerdasan</th><th class="r">Kepribadian</th><th class="r">Kecermatan</th><th class="r">Nilai akhir</th><th>Status</th><th>Catatan</th></tr>
 ${ok.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name)}</td><td class="r">${r.kec}</td><td class="r">${r.kep}</td><td class="r">${r.kc}</td><td class="r"><b>${r.final}</b></td><td>${vd(r)}</td><td class="small">${r.stop?esc(r.stop):''}</td></tr>`).join('')}
 ${no.map(r=>`<tr><td>-</td><td>${esc(r.name)}</td><td class="r">${v(r.kec)}</td><td class="r">${v(r.kep)}</td><td class="r">${v(r.kc)}</td><td class="r mute">belum lengkap</td><td></td><td class="small">${r.stop?esc(r.stop):''}</td></tr>`).join('')}</table></div>`;
 $('#dl').onclick=()=>{const q=x=>'"'+String(x).replace(/"/g,'""')+'"',all=ok.concat(no),
  t=['Peringkat,Username,Nama,Kecerdasan,Kepribadian,Kecermatan,Nilai akhir,Status,Catatan'].concat(all.map((r,i)=>[r.final!=null?i+1:'',r.u,r.name,v(r.kec),v(r.kep),v(r.kc),v(r.final),r.ms==null?'':r.ms?'MS':'TMS',r.stop||''].map(q).join(','))).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+t],{type:'text/csv'}));a.download='hasil-tryout.csv';a.click()}}

(async()=>{await route()})();
