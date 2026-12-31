(() => {
'use strict';
const $ = s => document.querySelector(s);
const KEY='insightHubV7Data';
const bnDate = d => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
const today = () => bnDate(new Date());
const clone = x => JSON.parse(JSON.stringify(x));
const defaults={prayers:{},tasbih:{},bookmarks:[],quranProgress:{},notes:[],settings:{city:'Sylhet',country:'Bangladesh',method:1,language:'bn',theme:'light'},goals:{},content:[],life:{tasks:[],goals:[],study:[],expenses:[],diary:[],planner:[],library:[],teacher:[]}};
let data=loadData(), currentPage='home', selectedSurah=1, selectedDhikr='দরুদ শরিফ', qiblaBearing=null, compassHandler=null, prayerTimesToday=null, prayerTick=null, touchTasbihEnabled=true;
 let quranMode='library';
let mushafPage=1;
let mushafLayout=null;
let mushafWords=null;
let mushafBookmarks=JSON.parse(localStorage.getItem('ihMushafBookmarks')||'[]');
function loadData(){
 try{
  let raw=localStorage.getItem(KEY);
  if(!raw){raw=localStorage.getItem('insightHubV6Data');}
  const saved=raw?JSON.parse(raw):{};
  return {...clone(defaults),...saved,settings:{...defaults.settings,...(saved.settings||{})},prayers:saved.prayers||{},tasbih:saved.tasbih||{},goals:saved.goals||{},bookmarks:saved.bookmarks||[],notes:saved.notes||[],life:{...clone(defaults.life),...(saved.life||{})}};
 }catch(e){return clone(defaults);}
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){toast('স্টোরেজ পূর্ণ। ব্যাকআপ নিয়ে কিছু ডেটা সরান।');}}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function toast(msg){const el=document.createElement('div');el.className='toast';el.textContent=msg;document.body.append(el);setTimeout(()=>el.remove(),2400);}
const modules=[['home','⌂','Dashboard'],['quran','۞','Al-Quran Pro'],['prayer','◷','Salah & Prayer'],['qibla','➤','Qibla Tracker'],['hadith','▤','Hadith Library'],['dua','☼','Dua & Adhkar'],['tasbih','◎','Digital Tasbih'],['tracker','✓','Amal Tracker'],['calendar','▦','Islamic Calendar'],['zakat','٪','Zakat Calculator'],['knowledge','✧','Knowledge Library'],['kalima','☪','জরুরি কালিমাসমূহ'],['dhikrvirtues','✦','ফাযায়িলে যিকর'],['masnoondua','☼','মাছনূন দু’আ'],['makharij','◉','মাখরাজ'],['khutbah','▤','খুতবা'],['asmaul','✿','আসমাউল হুসনা'],['personal','▣','Personal Life'],['studio','✎','Insight Studio'],['settings','⚙','Settings']];function renderNav(){$('#sideNav').innerHTML=modules.map(m=>`<button class="side-nav-item ${currentPage===m[0]?'active':''}" data-page="${m[0]}"><span>${m[1]}</span><span>${m[2]}</span></button>`).join('');}
function go(page){if(page==='quran'&&currentPage!=='quran')quranMode='library';currentPage=page;$('#sidebar').classList.remove('open');renderNav();renderPage();document.querySelectorAll('#bottomNav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page||(page==='more'&&b.dataset.page==='more')));window.scrollTo(0,0);}
function head(t,s='Your daily companion for faith and growth'){return `<div class="page-head"><div><div class="eyebrow">INSIGHT HUB • PREMIUM</div><h1>${t}</h1><p>${s}</p></div></div>`;}
function hijriArabic(d=new Date()){try{return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}).format(d);}catch(e){return new Intl.DateTimeFormat('ar-SA-u-ca-islamic',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}).format(d);}}
function home(){
 const todayDate=today();
 const record=data.goals[todayDate]||{};
 const prayers=data.prayers[todayDate]||{};
 const tasks=['Fajr','Dhuhr','Asr','Maghrib','Isha','Quran','Tahajjud','Dhikr','Istighfar','Salawat'];
 const done=tasks.filter(t=>
  ['Fajr','Dhuhr','Asr','Maghrib','Isha'].includes(t)
   ? !!prayers[t] || !!record[t]
   : !!record[t]
 ).length;

 const date=new Date().toLocaleDateString('bn-BD',{
  timeZone:'Asia/Dhaka',weekday:'long',day:'numeric',month:'long',year:'numeric'
 });
 const hijri=hijriArabic();
 const bookmarks=(data.bookmarks||[]).length;

 const icons = {
  quran: `
    <path d="M12 6C9 3.8 5.8 3.5 3 4.5V19c3.4-1.2 6.5-.6 9 1.5 2.5-2.1 5.6-2.7 9-1.5V4.5C18.2 3.5 15 3.8 12 6Z"/>
    <path d="M12 6v14.5M6 8c1.8 0 3.4.4 4.5 1.2M6 12c1.8 0 3.4.4 4.5 1.2M18 8c-1.8 0-3.4.4-4.5 1.2M18 12c-1.8 0-3.4.4-4.5 1.2"/>
  `,
  prayer: `
    <path d="M3 20h18M5 20l1.5-7h11L19 20M8 13V9a4 4 0 0 1 8 0v4"/>
    <path d="M12 2v2M7 5 5 3M17 5l2-2M9 9h6"/>
  `,
  qibla: `
    <path d="m12 3 8 4v10l-8 4-8-4V7l8-4Z"/>
    <path d="m4 7 8 4 8-4M12 11v10"/>
    <path d="M9 9h6v5H9zM15 5l3-3"/>
  `,
  hadith: `
    <path d="M5 3h12a2 2 0 0 1 2 2v16H7a3 3 0 0 1-3-3V5a2 2 0 0 1 1-2Z"/>
    <path d="M7 3v15a3 3 0 0 0 3 3M9 8h7M9 12h7M9 16h5"/>
  `,
  dua: `
    <path d="M12 21v-7"/>
    <path d="M12 14c-2-4-4.5-6-7-6-1.5 0-2.5 1-2.5 2.5C2.5 14 6 17 12 17"/>
    <path d="M12 14c2-4 4.5-6 7-6 1.5 0 2.5 1 2.5 2.5C21.5 14 18 17 12 17"/>
    <path d="M7 5 5 3m12 2 2-2M12 4V2"/>
  `,
  tasbih: `
    <path d="M12 4a8 8 0 1 0 8 8 8 8 0 0 0-8-8Z"/>
    <circle cx="12" cy="4" r="1.5"/>
    <circle cx="17.7" cy="6.3" r="1.3"/>
    <circle cx="20" cy="12" r="1.3"/>
    <circle cx="17.7" cy="17.7" r="1.3"/>
    <circle cx="12" cy="20" r="1.3"/>
    <circle cx="6.3" cy="17.7" r="1.3"/>
    <circle cx="4" cy="12" r="1.3"/>
    <circle cx="6.3" cy="6.3" r="1.3"/>
    <path d="M12 4V2"/>
  `,
  tracker: `
    <rect x="4" y="3" width="16" height="18" rx="2"/>
    <path d="M8 3V2m8 1V2M8 9l2 2 4-4M8 15h8m-8 3h5"/>
  `,
  calendar: `
    <rect x="3" y="5" width="18" height="16" rx="2"/>
    <path d="M16 3v4M8 3v4M3 10h18"/>
    <path d="M8 14h2m4 0h2m-8 4h2m4 0h2"/>
  `,
  zakat: `
    <circle cx="12" cy="12" r="9"/>
    <path d="m8 16 8-8M9 8h.01M15 16h.01"/>
    <path d="M12 3v2m0 14v2"/>
  `,
  knowledge: `
    <path d="M4 5a2 2 0 0 1 2-2h13v17H6a2 2 0 0 1-2-2V5Z"/>
    <path d="M8 7h7m-7 4h7m-7 4h5"/>
    <path d="M4 17a3 3 0 0 1 3-3"/>
  `,
  kalima: `
    <path d="M4 7h16M6 11h12M8 15h8M10 19h4"/>
    <path d="M12 3l2 2-2 2-2-2 2-2Z"/>
    <path d="M5 5l2 1m12-1-2 1"/>
  `,
  dhikrvirtues: `
    <circle cx="12" cy="12" r="7"/>
    <circle cx="12" cy="5" r="1.5"/>
    <circle cx="18" cy="9" r="1.5"/>
    <circle cx="18" cy="16" r="1.5"/>
    <circle cx="12" cy="19" r="1.5"/>
    <circle cx="6" cy="16" r="1.5"/>
    <circle cx="6" cy="9" r="1.5"/>
  `,
  masnoondua: `
    <path d="M12 21v-7"/>
    <path d="M12 14c-2-4-5-6-7-6-2 0-3 2-2 4 1 3 5 5 9 5"/>
    <path d="M12 14c2-4 5-6 7-6 2 0 3 2 2 4-1 3-5 5-9 5"/>
  `,
makharij: `
    <path d="M4 8c2-3 5-4 8-4s6 1 8 4"/>
    <path d="M5 9c1.5 5 4 8 7 8s5.5-3 7-8"/>
    <path d="M8 11c1 2 2.3 3 4 3s3-1 4-3"/>
    <path d="M9 20h6M12 17v3"/>
    <path d="M2 12c.5 2 1 3 2 4m18-4c-.5 2-1 3-2 4"/>
  `,
  khutbah: `
    <path d="M3 21h18M5 21V11h14v10"/>
    <path d="M8 11V7h8v4M12 7V3"/>
    <path d="M9 15h6m-6 3h6"/>
    <path d="M4 7l2-2m12 0 2 2"/>
    <path d="M12 2v1"/>
  `,
  asmaul: `
    <path d="M12 2.5 14.8 8l6.1.9-4.4 4.3 1 6.1-5.5-2.9-5.5 2.9 1-6.1-4.4-4.3L9.2 8 12 2.5Z"/>
    <path d="M12 8v7m-3.5-3.5h7"/>
    <path d="M3 19l2-1m14 1-2-1"/>
  `,
  personal: `
    <circle cx="12" cy="7.5" r="3.5"/>
    <path d="M4 21c.5-4.5 3.3-7 8-7s7.5 2.5 8 7"/>
    <path d="M18 5.5l2 2 3-3"/>
    <path d="M8 18h8"/>
  `,
  studio: `
    <path d="m14 4 6 6M4 20l1.5-5.5L17 3l4 4-11.5 11.5L4 20Z"/>
    <path d="m13 7 4 4M4 20h7"/>
    <path d="m5 4 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z"/>
    <path d="m20 14 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z"/>
  `,
  settings: `
    <circle cx="12" cy="12" r="3.2"/>
    <path d="M10 2.8h4l.6 2.1a7.5 7.5 0 0 1 1.8.8l2-1 2 3.5-1.5 1.5a8 8 0 0 1 0 2.1l1.5 1.5-2 3.5-2-1a7.5 7.5 0 0 1-1.8.8l-.6 2.1h-4l-.6-2.1a7.5 7.5 0 0 1-1.8-.8l-2 1-2-3.5 1.5-1.5a8 8 0 0 1 0-2.1L3.6 8.2l2-3.5 2 1a7.5 7.5 0 0 1 1.8-.8L10 2.8Z"/>
  `
};

 const quick=modules.filter(m=>m[0]!=='home');
 const iconFiles = {
  quran: 'quran.png',
  prayer: 'prayer.png',
  qibla: 'qibla.png',
  hadith: 'hadith.png',
  dua: 'dua.png',
  tasbih: 'tasbih.png',
  tracker: 'tracker.png',
  calendar: 'calendar.png',
  zakat: 'zakat.png',
  knowledge: 'knowledge.png',
  kalima: 'kalima.png',
  dhikrvirtues: 'dhikrvirtues.png',
  masnoondua: 'masnoondua.png',
  makharij: 'makharij.png',
  khutbah: 'khutbah.png',
  asmaul: 'asmaul.png',
  personal: 'personal.png',
  studio: 'studio.png',
  settings: 'settings.png'
};
 const icon=id=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]||'<circle cx="12" cy="12" r="8"/><path d="M12 8v8m-4-4h8"/>'}</svg>`;

 return `
 <section class="mb-dashboard">

  <div class="mb-welcome">
   <div class="mb-welcome-top">
    <span>INSIGHT HUB</span>
    <span class="mb-date">${date}</span>
   </div>
   <div class="mb-arabic">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
   <h2>আসসালামু আলাইকুম</h2>
   <p>আপনার প্রতিদিনের ইসলামিক সঙ্গী</p>
   <div class="mb-hijri" dir="rtl">${esc(hijri)}</div>
   <div class="mb-ornament">۞</div>
  </div>

  <div class="mb-prayer">
   <div class="mb-prayer-heading">
    <div><small>নামাজের সময়</small><h3 id="homePrayerTitle">পরবর্তী নামাজ</h3></div>
    <span class="mb-prayer-icon">☪</span>
   </div>
   <div id="homePrayerCountdown" class="mb-countdown">
    নামাজের সময় দেখতে Salah & Prayer বিভাগে যান।
   </div>
   <button data-page="prayer" class="mb-prayer-link">
    সম্পূর্ণ নামাজের সময়সূচি <span>→</span>
   </button>
  </div>

  <div class="mb-section-head">
   <div><small>YOUR DAILY WORSHIP</small><h3>আজকের আমল</h3></div>
   <span class="mb-section-symbol">✦</span>
  </div>

  <div class="mb-stats mb-stat-module-grid">
   <button class="mb-module mb-stat-action" data-page="tracker" aria-label="আমল ট্র্যাকার খুলুন">
    <span class="mb-module-icon mb-emoji-icon">
  <img src="assets/icons/achievement.png" alt="সম্পন্ন আমল">
</span>
    <span class="mb-module-name">সম্পন্ন আমল</span>
    <strong class="mb-stat-value">${done}<small>/১০</small></strong>
   </button>
   <button class="mb-module mb-stat-action" data-page="quran" aria-label="কুরআন বুকমার্ক খুলুন">
    <span class="mb-module-icon mb-emoji-icon">
  <img src="assets/icons/quran_bookmark.png" alt="কুরআন বুকমার্ক">
</span>
    <span class="mb-module-name">কুরআন বুকমার্ক</span>
    <strong class="mb-stat-value">${bookmarks.toLocaleString('bn-BD')}</strong>
   </button>
  </div>

  <div class="mb-section-head mb-modules-head">
   <div><small>EXPLORE INSIGHT HUB</small><h3>সকল ইসলামিক বিভাগ</h3></div>
   <span class="mb-all-count">${quick.length} বিভাগ</span>
  </div>

  <div class="mb-module-grid">
   ${quick.map((item,i)=>`
    <button class="mb-module" data-page="${item[0]}">
     <span class="mb-module-icon mb-emoji-icon">
  <img src="assets/icons/${iconFiles[item[0]]}" alt="${item[2]}">
</span>
     <span class="mb-module-name">${item[2]}</span>
    </button>
   `).join('')}
  </div>

  <div class="mb-verse">
   <small>আজকের অনুপ্রেরণা</small>
   <div class="mb-verse-arabic">إِنَّ مَعَ الْعُسْرِ يُسْرًا</div>
   <p>নিশ্চয়ই কষ্টের সাথে রয়েছে স্বস্তি।</p>
   <span>সূরা আশ-শারহ · ৯৪:৬</span>
   <button data-page="dua">দোয়া ও যিকির দেখুন →</button>
  </div>

  <div class="mb-footer">শিখুন • আমল করুন • কল্যাণ ছড়িয়ে দিন</div>
 </section>`;
}
const surahs=[
[1,'আল-ফাতিহা','الفاتحة'],
[2,'আল-বাকারা','البقرة'],
[3,'আলে ইমরান','آل عمران'],
[4,'আন-নিসা','النساء'],
[5,'আল-মায়িদা','المائدة'],
[6,'আল-আনআম','الأنعام'],
[7,'আল-আরাফ','الأعراف'],
[8,'আল-আনফাল','الأنفال'],
[9,'আত-তাওবা','التوبة'],
[10,'ইউনুস','يونس'],
[11,'হুদ','هود'],
[12,'ইউসুফ','يوسف'],
[13,'আর-রাদ','الرعد'],
[14,'ইবরাহিম','إبراهيم'],
[15,'আল-হিজর','الحجر'],
[16,'আন-নাহল','النحل'],
[17,'আল-ইসরা','الإسراء'],
[18,'আল-কাহফ','الكهف'],
[19,'মারইয়াম','مريم'],
[20,'ত্বা-হা','طه'],
[21,'আল-আম্বিয়া','الأنبياء'],
[22,'আল-হজ','الحج'],
[23,'আল-মুমিনুন','المؤمنون'],
[24,'আন-নূর','النور'],
[25,'আল-ফুরকান','الفرقان'],
[26,'আশ-শুআরা','الشعراء'],
[27,'আন-নামল','النمل'],
[28,'আল-কাসাস','القصص'],
[29,'আল-আনকাবুত','العنكبوت'],
[30,'আর-রুম','الروم'],
[31,'লুকমান','لقمان'],
[32,'আস-সাজদাহ','السجدة'],
[33,'আল-আহযাব','الأحزاب'],
[34,'সাবা','سبأ'],
[35,'ফাতির','فاطر'],
[36,'ইয়াসিন','يس'],
[37,'আস-সাফফাত','الصافات'],
[38,'সোয়াদ','ص'],
[39,'আয-যুমার','الزمر'],
[40,'গাফির','غافر'],
[41,'ফুসসিলাত','فصلت'],
[42,'আশ-শুরা','الشورى'],
[43,'আয-যুখরুফ','الزخرف'],
[44,'আদ-দুখান','الدخان'],
[45,'আল-জাসিয়া','الجاثية'],
[46,'আল-আহকাফ','الأحقاف'],
[47,'মুহাম্মদ','محمد'],
[48,'আল-ফাতহ','الفتح'],
[49,'আল-হুজুরাত','الحجرات'],
[50,'কাফ','ق'],
[51,'আয-যারিয়াত','الذاريات'],
[52,'আত-তূর','الطور'],
[53,'আন-নাজম','النجم'],
[54,'আল-কামার','القمر'],
[55,'আর-রহমান','الرحمن'],
[56,'আল-ওয়াকিয়া','الواقعة'],
[57,'আল-হাদিদ','الحديد'],
[58,'আল-মুজাদিলা','المجادلة'],
[59,'আল-হাশর','الحشر'],
[60,'আল-মুমতাহিনা','الممتحنة'],
[61,'আস-সাফ','الصف'],
[62,'আল-জুমুআ','الجمعة'],
[63,'আল-মুনাফিকুন','المنافقون'],
[64,'আত-তাগাবুন','التغابن'],
[65,'আত-তালাক','الطلاق'],
[66,'আত-তাহরিম','التحريم'],
[67,'আল-মুলক','الملك'],
[68,'আল-কলম','القلم'],
[69,'আল-হাক্কাহ','الحاقة'],
[70,'আল-মাআরিজ','المعارج'],
[71,'নূহ','نوح'],
[72,'আল-জিন','الجن'],
[73,'আল-মুযযাম্মিল','المزمل'],
[74,'আল-মুদ্দাসসির','المدثر'],
[75,'আল-কিয়ামাহ','القيامة'],
[76,'আল-ইনসান','الإنسان'],
[77,'আল-মুরসালাত','المرسلات'],
[78,'আন-নাবা','النبأ'],
[79,'আন-নাযিআত','النازعات'],
[80,'আবাসা','عبس'],
[81,'আত-তাকভির','التكوير'],
[82,'আল-ইনফিতার','الانفطار'],
[83,'আল-মুতাফফিফিন','المطففين'],
[84,'আল-ইনশিকাক','الانشقاق'],
[85,'আল-বুরুজ','البروج'],
[86,'আত-তারিক','الطارق'],
[87,'আল-আলা','الأعلى'],
[88,'আল-গাশিয়াহ','الغاشية'],
[89,'আল-ফজর','الفجر'],
[90,'আল-বালাদ','البلد'],
[91,'আশ-শামস','الشمس'],
[92,'আল-লাইল','الليل'],
[93,'আদ-দুহা','الضحى'],
[94,'আশ-শারহ','الشرح'],
[95,'আত-তিন','التين'],
[96,'আল-আলাক','العلق'],
[97,'আল-কদর','القدر'],
[98,'আল-বাইয়্যিনাহ','البينة'],
[99,'আয-যিলযাল','الزلزلة'],
[100,'আল-আদিয়াত','العاديات'],
[101,'আল-কারিআহ','القارعة'],
[102,'আত-তাকাসুর','التكاثر'],
[103,'আল-আসর','العصر'],
[104,'আল-হুমাযাহ','الهمزة'],
[105,'আল-ফিল','الفيل'],
[106,'কুরাইশ','قريش'],
[107,'আল-মাউন','الماعون'],
[108,'আল-কাওসার','الكوثر'],
[109,'আল-কাফিরুন','الكافرون'],
[110,'আন-নাসর','النصر'],
[111,'আল-মাসাদ','المسد'],
[112,'আল-ইখলাস','الإخلاص'],
[113,'আল-ফালাক','الفلق'],
[114,'আন-নাস','الناس']
];
const DB_NAME='InsightHubQuranV71', STORE='surahs';
function openQuranDB(){return new Promise((resolve,reject)=>{if(!('indexedDB'in window))return reject(Error('IndexedDB unsupported'));const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE,{keyPath:'number'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function dbGet(n){const db=await openQuranDB();return new Promise((res,rej)=>{const r=db.transaction(STORE).objectStore(STORE).get(n);r.onsuccess=()=>res(r.result||null);r.onerror=()=>rej(r.error);});}
async function dbPut(v){const db=await openQuranDB();return new Promise((res,rej)=>{const r=db.transaction(STORE,'readwrite').objectStore(STORE).put(v);r.onsuccess=()=>res();r.onerror=()=>rej(r.error);});}
async function dbAll(){const db=await openQuranDB();return new Promise((res,rej)=>{const r=db.transaction(STORE).objectStore(STORE).getAll();r.onsuccess=()=>res(r.result||[]);r.onerror=()=>rej(r.error);});}
async function dbDelete(n){const db=await openQuranDB();return new Promise((res,rej)=>{const r=db.transaction(STORE,'readwrite').objectStore(STORE).delete(n);r.onsuccess=()=>res();r.onerror=()=>rej(r.error);});}
 function quran(){
 return `${head('Al-Quran Pro','আপনার পছন্দের কুরআন শরীফ নির্বাচন করুন।')}
 <div class="grid two">
  <button class="card" id="openTranslatedQuran">
   <div style="font-size:38px">📖</div>
   <h3>Al-Quran Pro</h3>
   <p class="muted">১১৪টি সূরা • আরবি ও বাংলা অনুবাদ</p>
   <span class="btn">কুরআন পড়ুন</span>
  </button>
  <button class="card" id="openMushafQuran">
   <div style="font-size:38px">🕌</div>
   <h3>নূরানী হাফেজী কুরআন শরীফ</h3>
   <p class="muted">১৫ লাইনের ইন্দোপাক • পৃষ্ঠা অনুযায়ী</p>
   <span class="btn">কুরআন পড়ুন</span>
  </button>
 </div>`;
 }
function quranTranslated(){return `${head('Al-Quran Pro','পবিত্র আল-কুরআনের ১১৪টি সূরা পড়ুন ও অফলাইনে ডাউনলোড করুন।')}<button class="btn secondary" id="quranLibraryBack">← কুরআন নির্বাচন</button><section class="card"><div class="field"><label>সূরা নির্বাচন</label><select id="surahSelect">${surahs.map(s=>`<option value="${s[0]}" ${s[0]===selectedSurah?'selected':''}>${s[0]}. ${s[1]} — ${s[2]}</option>`).join('')}</select></div><div class="btn-row"><button class="btn" id="loadSurah">সূরা খুলুন</button><button class="btn secondary" id="downloadSurah">অফলাইনে ডাউনলোড</button><button class="btn secondary" id="showBookmarks">বুকমার্ক (${data.bookmarks.length})</button></div><div id="offlineState" class="muted" style="margin-top:10px">ডাউনলোড অবস্থা যাচাই হচ্ছে…</div></section><div id="quranResult" class="card" style="margin-top:14px"><div class="empty">সূরা নির্বাচন করে “সূরা খুলুন” চাপুন।</div></div><div class="notice">ডাউনলোড করা সূরার আরবি পাঠ ও বাংলা অনুবাদ এই ডিভাইসে থাকবে। অন্য ডিভাইসে নিতে Backup সুবিধা ব্যবহার করুন।</div>`;}
async function fetchSurahData(n){
 const cached=await dbGet(n).catch(()=>null);if(cached)return cached;
 const [a,b]=await Promise.all([fetch(`https://api.alquran.cloud/v1/surah/${n}`),fetch(`https://api.alquran.cloud/v1/surah/${n}/bn.bengali`)]);
 if(!a.ok||!b.ok)throw Error('Network error');const ar=await a.json(),bn=await b.json();
 if(ar.code!==200||bn.code!==200||!ar.data?.ayahs?.length)throw Error('Invalid Quran response');
 return {number:n,name:ar.data.name,englishName:ar.data.englishName,translation:ar.data.englishNameTranslation,ayahs:ar.data.ayahs.map((x,i)=>({number:x.numberInSurah,ar:x.text,bn:bn.data.ayahs?.[i]?.text||''})),savedAt:Date.now()};
}
async function renderSurah(n){
 const box=$('#quranResult');box.innerHTML='<div class="empty">সূরা লোড হচ্ছে…</div>';
 try{const v=await fetchSurahData(n);box.innerHTML=`<h2 dir="rtl">${esc(v.name)} — ${esc(v.englishName)}</h2><p class="muted">${esc(v.translation)} • ${v.ayahs.length} আয়াত ${v.savedAt?'':' '}</p>`+v.ayahs.map(a=>`<article class="ayah"><div class="arabic-text">${esc(a.ar)} ۞ <small>${a.number}</small></div><p>${esc(a.bn||'বাংলা অনুবাদ পাওয়া যায়নি')}</p><button class="btn secondary" data-bookmark="${a.number}">☆ Bookmark</button></article>`).join('');
 box.querySelectorAll('[data-bookmark]').forEach(b=>b.onclick=()=>{const ay=Number(b.dataset.bookmark);if(!data.bookmarks.some(x=>x.surah===n&&x.ayah===ay))data.bookmarks.push({surah:n,ayah:ay});save();b.textContent='★ Saved';});
 }catch(e){box.innerHTML='<div class="empty">সূরা লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।</div>';}}
async function updateOfflineState(){const el=$('#offlineState');if(!el)return;try{const all=await dbAll();el.textContent=`এই ডিভাইসে ${all.length}টি সূরা অফলাইনে সংরক্ষিত`; }catch(e){el.textContent='এই ব্রাউজারে অফলাইন ডেটা সংরক্ষণ সমর্থিত নয়।';}}
async function downloadSelectedSurah(){const n=selectedSurah;const b=$('#downloadSurah');b.disabled=true;b.textContent='ডাউনলোড হচ্ছে…';try{const v=await fetchSurahData(n);await dbPut(v);toast('সূরা অফলাইনে সংরক্ষিত হয়েছে');}catch(e){toast('ডাউনলোড হয়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।');}finally{b.disabled=false;b.textContent='অফলাইনে ডাউনলোড';updateOfflineState();}}


const duaItems=[
{title:"ঘুম থেকে জাগার দোয়া",ar:"الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",pron:"আলহামদু লিল্লাহিল্লাযী আহইয়ানা বা‘দা মা আমাতানা ওয়া ইলাইহিন নুশূর।",meaning:"সমস্ত প্রশংসা আল্লাহর, যিনি আমাদের মৃত্যুর মতো ঘুমের পর জীবিত করেছেন; আর তাঁর কাছেই পুনরুত্থান।",ref:"সহিহ বুখারি ৬৩১২"},
{title:"খাবার শুরুর দোয়া",ar:"بِسْمِ اللَّهِ",pron:"বিসমিল্লাহ।",meaning:"আল্লাহর নামে।",ref:"সুনান আবু দাউদ ৩৭৬৭"},
{title:"ইস্তিগফার",ar:"أَسْتَغْفِرُ اللَّهَ",pron:"আস্তাগফিরুল্লাহ।",meaning:"আমি আল্লাহর কাছে ক্ষমা প্রার্থনা করছি।",ref:"ইস্তিগফারের সাধারণ বাক্য"},
{title:"মসজিদে প্রবেশের দোয়া",ar:"اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ",pron:"আল্লাহুম্মাফতাহ লী আবওয়াবা রহমাতিক।",meaning:"হে আল্লাহ, আমার জন্য আপনার রহমতের দরজাগুলো খুলে দিন।",ref:"সহিহ মুসলিম ৭১৩"},
{title:"ঘুমানোর আগের দোয়া",ar:"بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",pron:"বিসমিকা আল্লাহুম্মা আমূতু ওয়া আহইয়া।",meaning:"হে আল্লাহ, আপনার নামেই আমি মৃত্যুবরণ করি এবং জীবিত হই।",ref:"সহিহ বুখারি ৬৩২৪"},
{title:"খাবার শেষে দোয়া",ar:"الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ",pron:"আলহামদু লিল্লাহিল্লাযী আত‘আমানী হাযা ওয়া রাযাকানীহি মিন গাইরি হাওলিম মিন্নী ওয়া লা কুওয়াহ।",meaning:"সমস্ত প্রশংসা আল্লাহর, যিনি আমাকে এই খাবার খাইয়েছেন এবং আমার কোনো শক্তি ও সামর্থ্য ছাড়াই তা দান করেছেন।",ref:"জামে তিরমিযি ৩৪৫৮"},
{title:"খাবারের শুরুতে বিসমিল্লাহ ভুলে গেলে",ar:"بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ",pron:"বিসমিল্লাহি আওয়ালাহু ওয়া আখিরাহু।",meaning:"শুরু ও শেষ—সবই আল্লাহর নামে।",ref:"সুনান আবু দাউদ ৩৭৬৭"},
{title:"ঘর থেকে বের হওয়ার দোয়া",ar:"بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",pron:"বিসমিল্লাহি তাওয়াক্কালতু আলাল্লাহি ওয়া লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহ।",meaning:"আল্লাহর নামে বের হচ্ছি। আল্লাহর ওপর ভরসা করলাম। আল্লাহর সাহায্য ছাড়া কোনো শক্তি ও সামর্থ্য নেই।",ref:"সুনান আবু দাউদ ৫০৯৫; জামে তিরমিযি ৩৪২৬"},
{title:"ঘরে প্রবেশের সময় সালাম",ar:"السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ",pron:"আসসালামু আলাইকুম ওয়া রহমাতুল্লাহি ওয়া বারাকাতুহ।",meaning:"আপনাদের ওপর শান্তি, আল্লাহর রহমত ও বরকত বর্ষিত হোক।",ref:"কুরআন ২৪:৬১; সালামের বিধান"},
{title:"টয়লেটে প্রবেশের দোয়া",ar:"اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ",pron:"আল্লাহুম্মা ইন্নী আ‘ঊযু বিকা মিনাল খুবুছি ওয়াল খাবা-ইছ।",meaning:"হে আল্লাহ, অপবিত্র পুরুষ ও নারী শয়তান থেকে আপনার আশ্রয় চাই।",ref:"সহিহ বুখারি ১৪২; সহিহ মুসলিম ৩৭৫"},
{title:"টয়লেট থেকে বের হওয়ার দোয়া",ar:"غُفْرَانَكَ",pron:"গুফরানাক।",meaning:"হে আল্লাহ, আপনার ক্ষমা প্রার্থনা করছি।",ref:"সুনান আবু দাউদ ৩০"},
{title:"পোশাক পরার দোয়া",ar:"الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ",pron:"আলহামদু লিল্লাহিল্লাযী কাসানী হাযা ওয়া রাযাকানীহি মিন গাইরি হাওলিম মিন্নী ওয়া লা কুওয়াহ।",meaning:"সমস্ত প্রশংসা আল্লাহর, যিনি আমাকে এই পোশাক পরিয়েছেন এবং আমার শক্তি ও সামর্থ্য ছাড়াই তা দান করেছেন।",ref:"সুনান আবু দাউদ ৪০২৩"},
{title:"নতুন পোশাক পরার দোয়া",ar:"اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ كَسَوْتَنِيهِ أَسْأَلُكَ خَيْرَهُ وَخَيْرَ مَا صُنِعَ لَهُ وَأَعُوذُ بِكَ مِنْ شَرِّهِ وَشَرِّ مَا صُنِعَ لَهُ",pron:"আল্লাহুম্মা লাকাল হামদু আনতা কাসাওতানীহি। আসআলুকা খাইরাহু ওয়া খাইরা মা সুনি‘আ লাহু, ওয়া আ‘ঊযু বিকা মিন শাররিহি ওয়া শাররি মা সুনি‘আ লাহু।",meaning:"হে আল্লাহ, আপনারই প্রশংসা। আপনিই আমাকে এটি পরিয়েছেন। এর কল্যাণ ও যে উদ্দেশ্যে এটি তৈরি হয়েছে তার কল্যাণ চাই এবং এর অনিষ্ট থেকে আশ্রয় চাই।",ref:"সুনান আবু দাউদ ৪০২০"},
{title:"অজু শুরুর আগে",ar:"بِسْمِ اللَّهِ",pron:"বিসমিল্লাহ।",meaning:"আল্লাহর নামে।",ref:"সুনান আবু দাউদ ১০১; হাদিসটির গ্রহণযোগ্যতা নিয়ে মুহাদ্দিসদের আলোচনা রয়েছে।"},
{title:"অজু শেষে দোয়া",ar:"أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",pron:"আশহাদু আল্লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু, ওয়া আশহাদু আন্না মুহাম্মাদান আবদুহু ওয়া রাসূলুহ।",meaning:"আমি সাক্ষ্য দিচ্ছি, আল্লাহ ছাড়া কোনো সত্য উপাস্য নেই; তিনি একক, তাঁর কোনো শরিক নেই। আর মুহাম্মদ ﷺ তাঁর বান্দা ও রাসূল।",ref:"সহিহ মুসলিম ২৩৪"},
{title:"মসজিদ থেকে বের হওয়ার দোয়া",ar:"اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ",pron:"আল্লাহুম্মা ইন্নী আসআলুকা মিন ফাদলিক।",meaning:"হে আল্লাহ, আমি আপনার অনুগ্রহ প্রার্থনা করছি।",ref:"সহিহ মুসলিম ৭১৩"},
{title:"আজান শেষে দোয়া",ar:"اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ وَالصَّلَاةِ الْقَائِمَةِ آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ",pron:"আল্লাহুম্মা রব্বা হাজিহিদ দা‘ওয়াতিত তাম্মাহ, ওয়াস সালাতিল কায়িমাহ, আতি মুহাম্মাদানিল ওয়াসীলাতা ওয়াল ফাদীলাহ, ওয়াব‘আছহু মাকামাম মাহমূদানিল্লাযী ওয়া‘আদতাহ।",meaning:"হে আল্লাহ, এই পূর্ণ আহ্বান ও প্রতিষ্ঠিত সালাতের রব! মুহাম্মদ ﷺ-কে ওয়াসিলা ও মর্যাদা দান করুন এবং তাঁকে সেই প্রশংসিত স্থানে অধিষ্ঠিত করুন, যার প্রতিশ্রুতি আপনি দিয়েছেন।",ref:"সহিহ বুখারি ৬১৪"},
{title:"নামাজ শেষে যিকির",ar:"سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَاللَّهُ أَكْبَرُ",pron:"সুবহানাল্লাহ, আলহামদুলিল্লাহ, আল্লাহু আকবার।",meaning:"সুবহানাল্লাহ ৩৩ বার, আলহামদুলিল্লাহ ৩৩ বার, আল্লাহু আকবার ৩৩ বার। এরপর পূর্ণ ১০০ করতে পড়বে: لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",ref:"সহিহ মুসলিম ৫৯৭"},
{title:"দুশ্চিন্তা ও দুঃখ থেকে আশ্রয়ের দোয়া",ar:"اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ وَالْعَجْزِ وَالْكَسَلِ وَالْجُبْنِ وَالْبُخْلِ وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ",pron:"আল্লাহুম্মা ইন্নী আ‘ঊযু বিকা মিনাল হাম্মি ওয়াল হাযানি ওয়াল ‘আজযি ওয়াল কাসালি ওয়াল জুবনি ওয়াল বুখলি ওয়া দালা‘ইদ দাইনি ওয়া গালাবাতির রিজাল।",meaning:"হে আল্লাহ, দুশ্চিন্তা, দুঃখ, অক্ষমতা, অলসতা, কাপুরুষতা, কৃপণতা, ঋণের বোঝা ও মানুষের আধিপত্য থেকে আপনার আশ্রয় চাই।",ref:"সহিহ বুখারি ৬৩৬৯"},
{title:"ঋণ থেকে মুক্তির দোয়া",ar:"اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ",pron:"আল্লাহুম্মাকফিনী বিহালালিকা ‘আন হারামিকা, ওয়া আগনিনী বিফাদলিকা ‘আম্মান সিওয়াক।",meaning:"হে আল্লাহ, আপনার হালাল দ্বারা আমাকে হারাম থেকে যথেষ্ট করে দিন এবং আপনার অনুগ্রহে আপনি ছাড়া অন্য সবার মুখাপেক্ষিতা থেকে মুক্ত করুন।",ref:"জামে তিরমিযি ৩৫৬৩"},
{title:"বিপদে ও দুশ্চিন্তায় পড়ার দোয়া",ar:"لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ",pron:"লা ইলাহা ইল্লা আনতা সুবহানাকা ইন্নী কুনতু মিনায যালিমীন।",meaning:"আপনি ছাড়া কোনো সত্য উপাস্য নেই। আপনি পবিত্র। নিশ্চয়ই আমি জালিমদের অন্তর্ভুক্ত ছিলাম।",ref:"কুরআন ২১:৮৭"},
{title:"রাগের সময় পড়ার দোয়া",ar:"أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ",pron:"আ‘ঊযু বিল্লাহি মিনাশ শাইতানির রাজীম।",meaning:"বিতাড়িত শয়তান থেকে আমি আল্লাহর আশ্রয় চাই।",ref:"সহিহ বুখারি ৩২৮২; সহিহ মুসলিম ২৬১০"},
{title:"হাঁচি দেওয়ার পর",ar:"الْحَمْدُ لِلَّهِ",pron:"আলহামদুলিল্লাহ।",meaning:"সমস্ত প্রশংসা আল্লাহর। হাঁচিদাতা এটি বললে শ্রোতা বলবে: يَرْحَمُكَ اللَّهُ (ইয়ারহামুকাল্লাহ)।",ref:"সহিহ বুখারি ৬২২৪"},
{title:"অসুস্থ ব্যক্তিকে দেখতে গেলে",ar:"لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ",pron:"লা বা'সা, তহূরুন ইনশাআল্লাহ।",meaning:"কোনো সমস্যা নেই; ইনশাআল্লাহ এটি পবিত্রতা ও গুনাহ মোচনের মাধ্যম হবে।",ref:"সহিহ বুখারি ৫৬৫৬"},
{title:"সফর শুরু করার দোয়া",ar:"سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنْقَلِبُونَ",pron:"সুবহানাল্লাযী সাখখারা লানা হাযা ওয়া মা কুন্না লাহু মুকরিনীন, ওয়া ইন্না ইলা রব্বিনা লামুনকালিবূন।",meaning:"পবিত্র সেই সত্তা, যিনি এটিকে আমাদের অধীন করেছেন; আমরা নিজেরা একে বশীভূত করতে সক্ষম ছিলাম না। নিশ্চয়ই আমরা আমাদের রবের কাছেই ফিরে যাব।",ref:"কুরআন ৪৩:১৩–১৪; সফরের সুন্নাহর দোয়া সহিহ মুসলিম ১৩৪২"},
{title:"জ্ঞান বৃদ্ধির দোয়া",ar:"رَبِّ زِدْنِي عِلْمًا",pron:"রব্বি যিদনী ইলমা।",meaning:"হে আমার রব, আমার জ্ঞান বৃদ্ধি করে দিন।",ref:"কুরআন ২০:১১৪"},
{title:"দুনিয়া ও আখিরাতের কল্যাণের দোয়া",ar:"رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",pron:"রব্বানা আতিনা ফিদ্দুনইয়া হাসানাতাঁও ওয়া ফিল আখিরাতি হাসানাতাঁও ওয়া কিনা ‘আযাবান নার।",meaning:"হে আমাদের রব, আমাদের দুনিয়াতে কল্যাণ দিন, আখিরাতেও কল্যাণ দিন এবং আগুনের শাস্তি থেকে রক্ষা করুন।",ref:"কুরআন ২:২০১"},
{title:"সাইয়্যিদুল ইস্তিগফার — পূর্ণ দোয়া",ar:"اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",pron:"আল্লাহুম্মা আনতা রব্বী, লা ইলাহা ইল্লা আনতা, খালাকতানী ওয়া আনা ‘আবদুক, ওয়া আনা ‘আলা ‘আহদিকা ওয়া ওয়া‘দিকা মাসতাতা‘তু, আ‘ঊযু বিকা মিন শাররি মা সানা‘তু, আবূউ লাকা বিনি‘মাতিকা ‘আলাইয়া, ওয়া আবূউ বিযাম্বী, ফাগফিরলী, ফা ইন্নাহু লা ইয়াগফিরুয যুনূবা ইল্লা আনতা।",meaning:"হে আল্লাহ, আপনি আমার রব। আপনি ছাড়া কোনো সত্য উপাস্য নেই। আপনি আমাকে সৃষ্টি করেছেন, আমি আপনার বান্দা। সাধ্যানুযায়ী আপনার অঙ্গীকারে অটল আছি। আমার কৃতকর্মের অনিষ্ট থেকে আপনার আশ্রয় চাই। আপনার নিয়ামত স্বীকার করছি এবং আমার গুনাহও স্বীকার করছি। তাই আমাকে ক্ষমা করুন; আপনি ছাড়া কেউ গুনাহ ক্ষমা করতে পারে না।",ref:"সহিহ বুখারি ৬৩০৬"},
{title:"ক্ষমা প্রার্থনার দোয়া",ar:"رَبَّنَا ظَلَمْنَا أَنْفُسَنَا وَإِنْ لَمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ",pron:"রব্বানা যালামনা আনফুসানা, ওয়া ইল্লাম তাগফির লানা ওয়া তারহামনা লানাকূনান্না মিনাল খাসিরীন।",meaning:"হে আমাদের রব, আমরা নিজেদের প্রতি জুলুম করেছি। আপনি যদি আমাদের ক্ষমা না করেন এবং দয়া না করেন, তবে আমরা অবশ্যই ক্ষতিগ্রস্তদের অন্তর্ভুক্ত হব।",ref:"কুরআন ৭:২৩"},
{title:"মা-বাবার জন্য দোয়া",ar:"رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",pron:"রব্বির হামহুমা কামা রব্বাইয়ানী সাগীরা।",meaning:"হে আমার রব, তাঁদের উভয়ের প্রতি দয়া করুন, যেমন তাঁরা শৈশবে আমাকে লালন-পালন করেছেন।",ref:"কুরআন ১৭:২৪"}
];

function dua(){
return `${head('Dua & Adhkar','প্রতিদিনের প্রয়োজনীয় ৩০টি দোয়া ও যিকির।')}
<div class="list">${duaItems.map((d,i)=>`<article class="card">
<b>${i+1}. ${d.title}</b>
<div class="arabic-text" dir="rtl">${d.ar}</div>
<p><b>উচ্চারণ:</b> ${d.pron}</p>
<p><b>অর্থ:</b> ${d.meaning}</p>
<small class="muted">সূত্র: ${d.ref}</small>
</article>`).join('')}</div>`;
}

function tasbih(){const names=['দরুদ শরিফ','ইস্তিগফার','سُبْحَانَ اللَّهِ','الْحَمْدُ لِلَّهِ','اللَّهُ أَكْبَرُ','لَا إِلَٰهَ إِلَّا اللَّهُ'],n=Number(data.tasbih[selectedDhikr]||0);return `${head('Digital Tasbih','একাধিক যিকিরের আলাদা কাউন্টার।')}<section class="card tasbih-surface" style="text-align:center;min-height:52vh;touch-action:manipulation"><div class="field" style="text-align:left"><label>যিকির নির্বাচন</label><select id="dhikrSelect">${names.map(x=>`<option ${x===selectedDhikr?'selected':''}>${x}</option>`).join('')}</select></div><div class="tasbih-count" id="count" aria-live="polite">${n.toLocaleString('bn-BD')}</div><button class="circle-btn" id="countBtn">+1</button><label class="list-row" style="margin-top:10px"><span>স্ক্রিনের ফাঁকা জায়গায় ট্যাপ করেও গণনা</span><input type="checkbox" id="touchTasbih" ${touchTasbihEnabled?'checked':''}></label><small class="muted">শুধু এই Tasbih পেজ খোলা ও চালু থাকলে কাজ করবে।</small><div class="btn-row" style="justify-content:center"><button class="btn secondary" id="minusBtn">− 1</button><button class="btn danger" id="resetBtn">Reset</button></div></section>`;}
const tasks=['Fajr','Dhuhr','Asr','Maghrib','Isha','Quran','Tahajjud','Dhikr','Istighfar','Salawat'];
function tracker(){
 const date=trackerDate||today(),record=data.goals[date]||{},prayerRecord=data.prayers[date]||{},done=tasks.filter(t=>['Fajr','Dhuhr','Asr','Maghrib','Isha'].includes(t)?prayerRecord[t]:record[t]).length;
 const selected=trackerMonth||date.slice(0,7);
 return `${head('Worship & Amal Tracker','দৈনিক হিসাব সংরক্ষণ, পুরোনো দিনের ইতিহাস এবং সাপ্তাহিক/মাসিক রিপোর্ট।')}<section class="card"><div class="field"><label>তারিখ নির্বাচন</label><input type="date" id="trackerDate" value="${date}" max="${today()}"></div><div class="list">${tasks.map(t=>{const checked=['Fajr','Dhuhr','Asr','Maghrib','Isha'].includes(t)?prayerRecord[t]:record[t];return `<label class="list-row prayer-check"><span>${t}</span><input type="checkbox" data-goal="${t}" ${checked?'checked':''}></label>`;}).join('')}</div><div class="progress" style="margin-top:16px"><i id="goalProgress" style="width:${done/tasks.length*100}%"></i></div><p class="muted" id="goalText">${done}/${tasks.length} completed</p><p class="muted">প্রতিটি পরিবর্তন স্বয়ংক্রিয়ভাবে নির্বাচিত তারিখে সংরক্ষিত হয়।</p></section><section class="card" style="margin-top:14px"><div class="field"><label>মাসিক রিপোর্ট</label><input type="month" id="trackerMonth" value="${selected}"></div><div id="monthReport"></div></section><div class="notice">এটি ব্যক্তিগত স্মরণ ও ট্র্যাকিংয়ের ব্যবস্থা; কোনো ইবাদতের গ্রহণযোগ্যতার মাপকাঠি নয়।</div>`;
}
let trackerMonth=today().slice(0,7), trackerDate=today();
function reportCounts(date){const g=data.goals[date]||{},p=data.prayers[date]||{};const salah=tasks.slice(0,5).filter(t=>!!p[t]||!!g[t]).length;const amal=tasks.slice(5).filter(t=>!!g[t]).length;return {salah,amal,total:salah+amal};}
function renderMonthReport(){
 const el=$('#monthReport');if(!el)return;const month=$('#trackerMonth').value||trackerMonth;trackerMonth=month;
 const keys=[...new Set([...Object.keys(data.goals),...Object.keys(data.prayers)])].filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d.startsWith(month)).sort();
 let html=`<p><b>${keys.length}</b> দিনের রেকর্ড সংরক্ষিত</p><div class="table-wrap"><table class="table"><thead><tr><th>তারিখ</th><th>নামাজ /৫</th><th>অন্যান্য আমল /৫</th><th>মোট /১০</th></tr></thead><tbody>`;
 for(const d of keys){const c=reportCounts(d);html+=`<tr><td>${d}</td><td>${c.salah}/5</td><td>${c.amal}/5</td><td>${c.total}/10</td></tr>`;}
 html+='</tbody></table></div>';if(!keys.length)html+='<div class="empty">এই মাসে এখনো কোনো রেকর্ড নেই।</div>';
 const chosen=trackerDate||today(),base=new Date(chosen+'T12:00:00');const weekStart=new Date(base);weekStart.setDate(base.getDate()-((base.getDay()+6)%7));
 const weekKeys=Array.from({length:7},(_,i)=>{const d=new Date(weekStart);d.setDate(weekStart.getDate()+i);return bnDate(d)});const weekRows=weekKeys.filter(d=>data.goals[d]||data.prayers[d]);
 const sum=weekRows.reduce((a,d)=>{const c=reportCounts(d);a.salah+=c.salah;a.amal+=c.amal;a.total+=c.total;return a;},{salah:0,amal:0,total:0});
 html+=`<div class="notice"><b>নির্বাচিত তারিখের সপ্তাহ (সোমবার–রবিবার)</b><br>${weekKeys[0]} – ${weekKeys[6]}<br>${weekRows.length} দিনের রেকর্ড • নামাজ ${sum.salah}/${weekRows.length*5} • অন্যান্য আমল ${sum.amal}/${weekRows.length*5} • মোট ${sum.total}/${weekRows.length*10}</div>`;el.innerHTML=html;
}
function prayer(){return `${head('Salah & Prayer Center','আপনার শহরের নামাজের সময় ও দৈনিক নামাজ ট্র্যাকার।')}<section class="card"><div class="grid two"><div class="field"><label>শহর</label><input id="city" value="${esc(data.settings.city)}"></div><div class="field"><label>দেশ</label><input id="country" value="${esc(data.settings.country)}"></div></div><div class="field"><label>Calculation method</label><select id="method">${[['1','University of Islamic Sciences, Karachi'],['2','Islamic Society of North America'],['3','Muslim World League'],['4','Umm Al-Qura, Makkah']].map(x=>`<option value="${x[0]}" ${String(data.settings.method)===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></div><div class="btn-row"><button class="btn" id="getTimes">শহর দিয়ে সময় দেখুন</button><button class="btn secondary" id="gpsTimes">GPS দিয়ে সময় নির্ধারণ</button></div><div id="times" class="list" style="margin-top:12px"></div></section><h2 class="section-title">আজকের নামাজ ট্র্যাকার</h2><section class="card"><div class="list">${['Fajr','Dhuhr','Asr','Maghrib','Isha'].map(p=>`<label class="list-row prayer-check"><span>${p}</span><input type="checkbox" data-prayer="${p}" ${((data.prayers[today()]||{})[p]||(data.goals[today()]||{})[p])?'checked':''}></label>`).join('')}</div></section>`;}
function qibla(){
 const dirs=['উত্তর','উত্তর-উত্তর-পূর্ব','উত্তর-পূর্ব','পূর্ব-উত্তর-পূর্ব','পূর্ব','পূর্ব-দক্ষিণ-পূর্ব','দক্ষিণ-পূর্ব','দক্ষিণ-দক্ষিণ-পূর্ব','দক্ষিণ','দক্ষিণ-দক্ষিণ-পশ্চিম','দক্ষিণ-পশ্চিম','পশ্চিম-দক্ষিণ-পশ্চিম','পশ্চিম','পশ্চিম-উত্তর-পশ্চিম','উত্তর-পশ্চিম','উত্তর-উত্তর-পশ্চিম'];
 const marks=dirs.map((d,i)=>`<span class="qibla-mark ${i%4===0?'major':''}" style="--angle:${i*22.5}deg" title="${d}">${i%2===0?d:''}</span>`).join('');
 return `${head('Qibla Compass','আপনার অবস্থান থেকে কাবা শরিফের সঠিক দিক নির্ণয় করুন।')}
 <style>
 .qibla-panel{overflow:hidden;text-align:center;padding:22px 14px}
 .qibla-status{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:30px;background:var(--surface2);color:var(--green);font-size:12px;font-weight:700;margin:8px auto 18px}
 .qibla-dial{width:min(82vw,340px);aspect-ratio:1;position:relative;margin:8px auto 22px;border-radius:50%;background:radial-gradient(circle at center,var(--surface) 0 49%,transparent 50%),conic-gradient(from 0deg,var(--surface2),var(--surface),var(--surface2));border:2px solid var(--gold);box-shadow:inset 0 0 0 9px var(--surface),inset 0 0 0 11px var(--line),0 12px 34px rgba(0,0,0,.12)}
 .qibla-dial:before{content:"";position:absolute;inset:17%;border:1px dashed var(--line);border-radius:50%}
 .qibla-mark{position:absolute;inset:0;display:block;transform:rotate(var(--angle));font-size:9px;font-weight:700;color:var(--muted);pointer-events:none}
 .qibla-mark:before{content:"";position:absolute;top:5%;left:calc(50% - 1px);width:2px;height:8px;background:var(--line);border-radius:2px}
 .qibla-mark.major:before{height:13px;width:3px;background:var(--gold)}
 .qibla-mark.major{color:var(--green)}
 .qibla-mark:nth-child(1){color:var(--danger)}
 .qibla-pointer{position:absolute;z-index:3;left:50%;top:50%;width:0;height:0;transform-origin:50% 0;transform:rotate(0deg)}
 .qibla-pointer:before{content:"";position:absolute;left:-8px;top:-112px;border-left:8px solid transparent;border-right:8px solid transparent;border-bottom:28px solid var(--gold);filter:drop-shadow(0 2px 2px #0003)}
 .qibla-pointer:after{content:"";position:absolute;left:-2px;top:-88px;width:4px;height:88px;border-radius:4px;background:linear-gradient(to bottom,var(--gold),var(--green))}
 .qibla-center{position:absolute;z-index:4;left:50%;top:50%;transform:translate(-50%,-50%);width:76px;height:76px;border-radius:50%;display:grid;place-items:center;background:var(--surface);border:2px solid var(--gold);box-shadow:0 4px 16px #0002;font-size:31px}
 .qibla-degree{font:800 34px Inter,sans-serif;color:var(--green);margin:2px 0}
 .qibla-info{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;text-align:left;margin-top:18px}
 .qibla-directions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:14px 0 2px;text-align:left}
 .qibla-directions span{font-size:11px;padding:7px 9px;border-radius:9px;background:var(--surface2);border:1px solid var(--line)}
 .qibla-info>div{background:var(--surface2);border:1px solid var(--line);border-radius:13px;padding:12px;min-width:0}
 .qibla-info small{display:block;color:var(--muted);font-size:11px;margin-bottom:5px}
 .qibla-info b{font-size:14px;overflow-wrap:anywhere}
 .qibla-controls{display:flex;justify-content:center;gap:9px;flex-wrap:wrap}
 @media(max-width:420px){.qibla-dial{width:min(84vw,310px)}.qibla-mark{font-size:8px}.qibla-center{width:66px;height:66px}}
 </style>
 <section class="card qibla-panel">
  <div class="eyebrow">LIVE QIBLA COMPASS</div>
  <div class="qibla-status" id="qiblaStatus">● লোকেশন ও কম্পাস চালু করতে প্রস্তুত</div>
  <div class="qibla-dial" id="compass" aria-label="১৬ দিকবিশিষ্ট কিবলা কম্পাস">
   ${marks}
   <div class="qibla-pointer" id="compassNeedle"></div>
   <div class="qibla-center">🕋</div>
  </div>
  <div class="qibla-degree" id="qiblaDegree">—°</div>
  <div class="qibla-directions" aria-label="কম্পাসের ১৬টি দিক">${dirs.map((d,i)=>`<span>${i+1}. ${d}</span>`).join('')}</div>
  <div class="muted" id="bearingCompassName">কিবলার দিক নির্ণয় করা হয়নি</div>
  <div class="qibla-info">
   <div><small>আপনার ফোনের দিক</small><b id="phoneHeading">সেন্সরের অপেক্ষায়</b></div>
   <div><small>ফোন থেকে কিবলার দিক</small><b id="relativeDirection">—</b></div>
   <div><small>কাবার বিয়ারিং</small><b id="bearingValue">—</b></div>
   <div><small>GPS নির্ভুলতা</small><b id="gpsAccuracy">—</b></div>
   <div><small>কাবা শরিফের দূরত্ব</small><b id="kaabaDistance">—</b></div>
   <div><small>আপনার অবস্থান</small><b id="qiblaLocation">—</b></div>
  </div>
  <div class="qibla-controls"><button class="btn" id="startQibla">অটো কিবলা নির্ধারণ করুন</button></div>
  <p class="muted" style="font-size:12px;margin:14px 0 0">ফোনটি সমতলভাবে রাখুন। কম্পাস সেন্সর সমর্থিত না হলে GPS থেকে কিবলার বিয়ারিং দেখানো হবে; তখন ডায়াল ফোনের সঙ্গে ঘুরবে না।</p>
 </section>
 <div class="notice">কম্পাসের সঠিকতার জন্য ফোনের কভার/চৌম্বকীয় বস্তু থেকে দূরে থাকুন এবং প্রয়োজন হলে ফোনটি ধীরে ৮ আকৃতিতে নাড়িয়ে ক্যালিব্রেট করুন।</div>`;
}
function calendar(){const now=new Date(),h=hijriArabic(now);return `${head('Islamic Calendar','বাংলাদেশের স্থানীয় তারিখ অনুযায়ী হিজরি তারিখ।')}<section class="card"><div class="eyebrow">TODAY • HIJRI DATE</div><h2 style="font-size:27px" dir="rtl">${esc(h)}</h2><p class="muted">Gregorian: ${now.toLocaleDateString('bn-BD',{timeZone:'Asia/Dhaka',dateStyle:'full'})}</p></section><div class="notice">হিজরি তারিখ Umm al-Qura ক্যালেন্ডার অনুযায়ী দেখানো হয়। বাংলাদেশের স্থানীয় চাঁদ দেখার ঘোষণায় এক দিনের পার্থক্য হতে পারে।</div>`;}
function zakat(){return `${head('Zakat Calculator','প্রাথমিক হিসাবের সহায়ক। জটিল সম্পদের ক্ষেত্রে আলেমের পরামর্শ নিন।')}<section class="card"><div class="field"><label>যোগ্য সম্পদ (BDT)</label><input type="number" id="assets" min="0" value="0"></div><div class="field"><label>তাৎক্ষণিক পরিশোধযোগ্য দায় (BDT)</label><input type="number" id="debts" min="0" value="0"></div><div class="field"><label>নিসাব সীমা (BDT)</label><input type="number" id="nisab" min="0" value="0"></div><button class="btn" id="calcZakat">হিসাব করুন</button><div id="zakatResult" class="notice">হিসাবের ফল এখানে দেখা যাবে।</div></section>`;}
 let lifeView = 'dashboard';

function lifePage(){
 const life = data.life || (data.life = clone(defaults.life));
 const todayKey = today();
 const tasks = life.tasks.filter(x => x.date === todayKey);
 const done = tasks.filter(x => x.done).length;
 const studyMinutes = life.study
  .filter(x => x.date === todayKey)
  .reduce((n,x) => n + (Number(x.minutes)||0),0);
 const spent = life.expenses
  .filter(x => x.date === todayKey)
  .reduce((n,x) => n + (Number(x.amount)||0),0);

 const items = [
  ['goals','🎯','লক্ষ্য ও স্বপ্ন','লক্ষ্য নির্ধারণ ও অগ্রগতি'],
  ['planner','🗓️','স্মার্ট প্ল্যানার','দৈনিক ও মাসিক পরিকল্পনা'],
  ['tasks','✅','টাস্ক ও অভ্যাস','কাজের তালিকা ও অভ্যাস'],
  ['student','📚','স্টুডেন্ট কর্নার','পড়াশোনা ও পরীক্ষার প্রস্তুতি'],
  ['teacher','🧑‍🏫','টিচার কর্নার','ক্লাস ও পাঠ পরিকল্পনা'],
  ['diary','📔','আমার ডায়েরি','ব্যক্তিগত জার্নাল'],
  ['money','💰','মানি ম্যানেজার','দৈনিক খরচের হিসাব'],
  ['library','📖','পার্সোনাল লাইব্রেরি','বই ও শেখার রিসোর্স'],
  ['notes','📝','ব্যক্তিগত নোট','আগের সংরক্ষিত নোট']
 ];

 if(lifeView !== 'dashboard'){
  const item = items.find(x => x[0] === lifeView);

  if(lifeView === 'notes'){
   const notes = data.notes.filter(n => n.kind === 'personal');

   return `${head('ব্যক্তিগত নোট','আপনার সংরক্ষিত ব্যক্তিগত লেখা')}
   <button class="btn secondary" id="lifeBack">← Dashboard</button>
   <section class="card" style="margin-top:14px">
    <div class="field">
     <label>শিরোনাম</label>
     <input id="noteTitle" placeholder="শিরোনাম লিখুন">
    </div>
    <div class="field">
     <label>বিস্তারিত</label>
     <textarea id="noteBody" placeholder="এখানে লিখুন..."></textarea>
    </div>
    <button class="btn" id="saveNote">নোট সংরক্ষণ</button>
   </section>
   <h2 class="section-title">সংরক্ষিত লেখা</h2>
   <div class="list">
    ${notes.map(n=>`
     <article class="card">
      <b>${esc(n.title)}</b>
      <p>${esc(n.body)}</p>
      <button class="btn danger" data-delete-note="${n.id}">মুছুন</button>
     </article>
    `).join('') || '<div class="empty">এখনো কোনো নোট নেই।</div>'}
   </div>`;
  }

  return `${head(item[2],item[3])}
   <button class="btn secondary" id="lifeBack">← Dashboard</button>
   <section class="card life-coming">
    <div class="life-coming-icon">${item[1]}</div>
    <h2>${item[2]}</h2>
    <p>${item[3]}</p>
    <div class="notice">
     এই বিভাগের বিস্তারিত ফিচার পরবর্তী ধাপে যুক্ত হবে।
    </div>
   </section>`;
 }

 return `${head('Personal Life','আপনার ব্যক্তিগত জীবন ব্যবস্থাপনার কেন্দ্র')}
 <section class="life-hero">
  <div class="life-hero-top">
   <span>MY LIFE • MY GROWTH</span>
   <span>${new Date().toLocaleDateString('bn-BD',{
    timeZone:'Asia/Dhaka',
    weekday:'long',
    day:'numeric',
    month:'long'
   })}</span>
  </div>
  <h2>আজকের দিনটি গুছিয়ে শুরু করুন</h2>
  <p>ছোট ছোট নিয়মিত পদক্ষেপই বড় অগ্রগতির ভিত্তি।</p>
  <div class="life-hero-stats">
   <div><strong>${done}/${tasks.length}</strong><small>আজকের কাজ</small></div>
   <div><strong>${Math.floor(studyMinutes/60)}ঘ ${studyMinutes%60}মি</strong><small>আজকের পড়াশোনা</small></div>
   <div><strong>৳${spent.toLocaleString('bn-BD')}</strong><small>আজকের খরচ</small></div>
  </div>
 </section>

 <div class="life-section-heading">
  <div><small>YOUR PERSONAL SPACE</small><h2>আপনার জীবন ব্যবস্থাপনা</h2></div>
  <span>৯টি বিভাগ</span>
 </div>

 <div class="life-grid">
  ${items.map((x,i)=>`
   <button class="life-tile" data-life-view="${x[0]}">
    <span class="life-tile-icon life-tone-${i%6}">${x[1]}</span>
    <span class="life-tile-title">${x[2]}</span>
    <small>${x[3]}</small>
    <span class="life-tile-arrow">বিস্তারিত <b>→</b></span>
   </button>
  `).join('')}
 </div>

 <section class="life-tip">
  <span>✦</span>
  <div>
   <b>একটি ভালো অভ্যাস দিয়ে শুরু করুন</b>
   <p>আজকের গুরুত্বপূর্ণ কাজগুলো লিখে রাখুন এবং শেষ হলে টিক চিহ্ন দিন।</p>
  </div>
 </section>

 <div class="life-local-note">
  আপনার তথ্য এই ডিভাইসে সংরক্ষিত থাকবে।
 </div>`;
}
function notesPage(kind){const title=kind==='studio'?'Insight Studio':'Personal Life',list=data.notes.filter(n=>n.kind===kind);return `${head(title,'ব্যক্তিগত লেখা ও কনটেন্ট সংরক্ষণ।')}<section class="card"><div class="field"><label>শিরোনাম</label><input id="noteTitle" placeholder="শিরোনাম লিখুন"></div><div class="field"><label>বিস্তারিত</label><textarea id="noteBody" placeholder="এখানে লিখুন..."></textarea></div><button class="btn" id="saveNote">সংরক্ষণ</button></section><h2 class="section-title">সংরক্ষিত লেখা</h2><div class="list">${list.map(n=>`<article class="card"><b>${esc(n.title)}</b><p>${esc(n.body)}</p><button class="btn danger" data-delete-note="${n.id}">মুছুন</button></article>`).join('')||'<div class="empty">এখনো কিছু সংরক্ষণ করা হয়নি।</div>'}</div>`;}
let bukhariOpen=false,bukhariSection=1,bukhariPage=1,bukhariRows=[];

const bukhariTitles=[
'ওহির সূচনা','ঈমান','জ্ঞান','অজু','গোসল','হায়েয',
'তায়াম্মুম','সালাত','সালাতের সময়','আযান','জুমার সালাত',
'ভয়ের সালাত','দুই ঈদ','বিতর','বৃষ্টির জন্য দোয়া',
'সূর্যগ্রহণ ও চন্দ্রগ্রহণ','কুরআন তিলাওয়াতে সিজদা',
'সফরের সালাত','তাহাজ্জুদ','মক্কা ও মদিনার মসজিদের ফজিলত',
'সালাতের মধ্যে আমল','সালাতে ভুল','জানাযা'
];

function hadith(){
 if(bukhariOpen){
  return `${head('সহিহ বুখারি','প্রথম অংশের হাদিস সংগ্রহ')}
  <button class="btn secondary" id="bukhariBack">← সব কিতাবে ফিরে যাও</button>
  <div class="card" style="margin-top:14px">
   <b>সহিহ বুখারি</b>
   <p class="muted">ডেটাসেটের প্রথম ২৩টি অধ্যায় • হাদিস ১–১৩৯৪</p>
   <div class="field">
    <label>অধ্যায় নির্বাচন</label>
    <select id="bukhariSection">
     ${bukhariTitles.map((x,i)=>`<option value="${i+1}" ${bukhariSection===i+1?'selected':''}>${i+1}. ${x}</option>`).join('')}
    </select>
   </div>
   <div class="field">
    <label>হাদিস খুঁজুন</label>
    <input id="bukhariSearch" placeholder="হাদিস নম্বর বা শব্দ লিখুন">
   </div>
   <button class="btn" id="bukhariLoad">হাদিস লোড করুন</button>
  </div>
  <div id="bukhariResults" class="list" style="margin-top:14px">
   ইন্টারনেট সংযোগ দিয়ে হাদিস লোড করুন।
  </div>
  <div class="notice">অনুবাদের উৎস ও প্রকাশনীর পরিচয় মূল ডেটাসেটের তথ্য অনুযায়ী দেখানো হয়েছে।</div>`;
 }

 return `${head('Hadith Library','হাদিসের নির্ভরযোগ্য জ্ঞান ও রেফারেন্স।')}
 <div class="grid two">
 ${['সহিহ বুখারি','সহিহ মুসলিম','সুনান আবু দাউদ','জামে তিরমিজি','সুনান নাসাঈ','সুনান ইবনে মাজাহ'].map((x,i)=>`
  <div class="card">
   <b>${x}</b>
   <p class="muted">${i===0?'প্রথম ২৩টি অধ্যায়':'সংগ্রহের বিভাগ'}</p>
   ${i===0?'<button class="btn" data-open-bukhari>হাদিস পড়ুন</button>':'<span class="tag">পরবর্তী আপডেটে যুক্ত হবে</span>'}
  </div>`).join('')}
 </div>
 <div class="notice">হাদিসের সংগ্রহ ধাপে ধাপে যুক্ত করা হচ্ছে।</div>`;
}

function drawBukhari(){
 const box=$('#bukhariResults');
 if(!box)return;

 const q=($('#bukhariSearch')?.value||'').trim().toLowerCase();
 const rows=bukhariRows.filter(h=>
  Number(h.hadithnumber)<=1394 &&
  (!q || String(h.hadithnumber).includes(q) ||
  String(h.text||'').toLowerCase().includes(q))
 );

 const size=20;
 const total=Math.max(1,Math.ceil(rows.length/size));
 bukhariPage=Math.min(Math.max(1,bukhariPage),total);
 const shown=rows.slice((bukhariPage-1)*size,bukhariPage*size);

 box.innerHTML=shown.map(h=>`
  <article class="card">
   <b>হাদিস নম্বর: ${esc(h.hadithnumber)}</b>
   <div class="arabic-text" dir="auto"
    style="white-space:pre-wrap;margin-top:12px">${esc(h.text||'')}</div>
   <small class="muted">সহিহ বুখারি • অধ্যায় ${bukhariSection}</small>
  </article>
 `).join('') || '<div class="empty">কোনো হাদিস পাওয়া যায়নি।</div>';

 box.innerHTML+=`<div class="card">
  <p class="muted">পৃষ্ঠা ${bukhariPage}/${total} • ফলাফল ${rows.length}</p>
  <div class="btn-row">
   <button class="btn secondary" id="bukhariPrev" ${bukhariPage<=1?'disabled':''}>আগের পৃষ্ঠা</button>
   <button class="btn secondary" id="bukhariNext" ${bukhariPage>=total?'disabled':''}>পরের পৃষ্ঠা</button>
  </div>
 </div>`;

 $('#bukhariPrev')?.addEventListener('click',()=>{
  bukhariPage--;
  drawBukhari();
 });
 $('#bukhariNext')?.addEventListener('click',()=>{
  bukhariPage++;
  drawBukhari();
 });
}

async function loadBukhariSection(){
 const box=$('#bukhariResults');
 if(!box)return;

 bukhariSection=Number($('#bukhariSection')?.value)||1;
 bukhariPage=1;
 box.textContent='হাদিস লোড হচ্ছে...';

 const base='https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ben-bukhari/sections/';
 const urls=[
  base+bukhariSection+'.min.json',
  base+bukhariSection+'.json',
  'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ben-bukhari/sections/'+bukhariSection+'.json'
 ];

 try{
  let result=null;

  for(const url of urls){
   try{
    const response=await fetch(url);
    if(!response.ok)continue;
    const json=await response.json();
    if(Array.isArray(json.hadiths)){
     result=json.hadiths;
     break;
    }
   }catch(e){}
  }

  if(!result)throw new Error('Data unavailable');

  bukhariRows=result.filter(h=>Number(h.hadithnumber)<=1394);
  drawBukhari();

 }catch(e){
  box.textContent='হাদিস লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।';
 }
}
function knowledge(){return `${head('Islamic Knowledge Library','বিষয়ভিত্তিক ইসলামি জ্ঞান শেখার বিভাগ।')}<div class="grid two">${[['আকিদা','বিশ্বাসের মৌলিক বিষয়'],['ফিকহ','ইবাদত ও দৈনন্দিন বিধান'],['সিরাত','রাসুল ﷺ-এর জীবন'],['সাহাবিদের জীবনী','সাহাবায়ে কেরামের জীবন'],['ইসলামের ইতিহাস','ইতিহাস ও সভ্যতা'],['ইসলামিক বই','পাঠ তালিকা ও নোট']].map(x=>`<div class="card"><b>${x[0]}</b><p class="muted">${x[1]}</p></div>`).join('')}</div>`;}
 const ASMAUL_NAMES = [
['اللَّهُ','আল্লাহ','একমাত্র সত্য উপাস্য; সব পরিপূর্ণ গুণের অধিকারী'],
['الرَّحْمَٰنُ','আর-রহমান','পরম দয়াময়'],
['الرَّحِيمُ','আর-রহীম','অতি দয়ালু'],
['الْمَلِكُ','আল-মালিক','সর্বময় অধিপতি'],
['الْقُدُّوسُ','আল-কুদ্দূস','অতি পবিত্র'],
['السَّلَامُ','আস-সালাম','শান্তি ও নিরাপত্তার উৎস'],
['الْمُؤْمِنُ','আল-মুমিন','নিরাপত্তা দানকারী'],
['الْمُهَيْمِنُ','আল-মুহাইমিন','সর্বতত্ত্বাবধায়ক'],
['الْعَزِيزُ','আল-আযীয','মহাপরাক্রমশালী'],
['الْجَبَّارُ','আল-জাব্বার','মহাপ্রতাপশালী'],
['الْمُتَكَبِّرُ','আল-মুতাকাব্বির','মহিমান্বিত'],
['الْخَالِقُ','আল-খালিক','সৃষ্টিকর্তা'],
['الْبَارِئُ','আল-বারি','সুনিপুণ স্রষ্টা'],
['الْمُصَوِّرُ','আল-মুসাওয়ির','আকৃতিদানকারী'],
['الْغَفَّارُ','আল-গাফফার','বারবার ক্ষমাকারী'],
['الْقَهَّارُ','আল-কাহহার','সর্বজয়ী'],
['الْوَهَّابُ','আল-ওয়াহহাব','মহাদাতা'],
['الرَّزَّاقُ','আর-রাযযাক','রিজিকদাতা'],
['الْفَتَّاحُ','আল-ফাত্তাহ','উন্মুক্তকারী ও ফয়সালাকারী'],
['الْعَلِيمُ','আল-আলীম','সর্বজ্ঞ'],
['الْقَابِضُ','আল-কাবিদ','সংকুচিতকারী'],
['الْبَاسِطُ','আল-বাসিত','প্রশস্তকারী'],
['الْخَافِضُ','আল-খাফিদ','অবনতকারী'],
['الرَّافِعُ','আর-রাফি','উন্নতকারী'],
['الْمُعِزُّ','আল-মুইয','সম্মানদাতা'],
['الْمُذِلُّ','আল-মুযিল','অবনতকারী'],
['السَّمِيعُ','আস-সামী','সর্বশ্রোতা'],
['الْبَصِيرُ','আল-বাসীর','সর্বদ্রষ্টা'],
['الْحَكَمُ','আল-হাকাম','মহাবিচারক'],
['الْعَدْلُ','আল-আদল','পরিপূর্ণ ন্যায়বিচারক'],
['اللَّطِيفُ','আল-লতীফ','সুক্ষ্মদর্শী ও অনুগ্রহশীল'],
['الْخَبِيرُ','আল-খবীর','সর্ববিষয়ে অবগত'],
['الْحَلِيمُ','আল-হালীম','পরম সহনশীল'],
['الْعَظِيمُ','আল-আযীম','মহান'],
['الْغَفُورُ','আল-গফূর','অতিশয় ক্ষমাশীল'],
['الشَّكُورُ','আশ-শাকূর','গুণগ্রাহী ও প্রতিদানদাতা'],
['الْعَلِيُّ','আল-আলী','সুউচ্চ'],
['الْكَبِيرُ','আল-কাবীর','সুমহান'],
['الْحَفِيظُ','আল-হাফীয','মহাসংরক্ষণকারী'],
['الْمُقِيتُ','আল-মুকীত','জীবিকা ও শক্তিদাতা'],
['الْحَسِيبُ','আল-হাসীব','হিসাব গ্রহণকারী'],
['الْجَلِيلُ','আল-জালীল','মহামহিম'],
['الْكَرِيمُ','আল-কারীম','মহানুভব ও দানশীল'],
['الرَّقِيبُ','আর-রকীব','সর্বদা পর্যবেক্ষণকারী'],
['الْمُجِيبُ','আল-মুজীব','দু‘আ কবুলকারী'],
['الْوَاسِعُ','আল-ওয়াসি','অসীম ব্যাপক'],
['الْحَكِيمُ','আল-হাকীম','প্রজ্ঞাময়'],
['الْوَدُودُ','আল-ওয়াদূদ','পরম প্রেমময়'],
['الْمَجِيدُ','আল-মাজীদ','অতি সম্মানিত'],
['الْبَاعِثُ','আল-বাইস','পুনরুত্থানকারী'],
['الشَّهِيدُ','আশ-শাহীদ','সর্বসাক্ষী'],
['الْحَقُّ','আল-হাক্ক','পরম সত্য'],
['الْوَكِيلُ','আল-ওকীল','কর্মবিধায়ক ও ভরসাস্থল'],
['الْقَوِيُّ','আল-ক্বাওয়ী','সর্বশক্তিমান'],
['الْمَتِينُ','আল-মাতীন','সুদৃঢ় শক্তির অধিকারী'],
['الْوَلِيُّ','আল-ওয়ালিয়্য','অভিভাবক ও সাহায্যকারী'],
['الْحَمِيدُ','আল-হামীদ','সকল প্রশংসার অধিকারী'],
['الْمُحْصِي','আল-মুহসী','সবকিছুর হিসাব সংরক্ষণকারী'],
['الْمُبْدِئُ','আল-মুবদি','প্রথমবার সৃষ্টিকারী'],
['الْمُعِيدُ','আল-মুঈদ','পুনরায় সৃষ্টিকারী'],
['الْمُحْيِي','আল-মুহয়ী','জীবনদানকারী'],
['الْمُمِيتُ','আল-মুমীত','মৃত্যুদানকারী'],
['الْحَيُّ','আল-হাইয়্য','চিরঞ্জীব'],
['الْقَيُّومُ','আল-কাইয়্যূম','সকলের ধারক ও রক্ষণাবেক্ষণকারী'],
['الْوَاجِدُ','আল-ওয়াজিদ','অভাবহীন'],
['الْمَاجِدُ','আল-মাজিদ','মহিমান্বিত'],
['الْوَاحِدُ','আল-ওয়াহিদ','একক'],
['الصَّمَدُ','আস-সামাদ','অমুখাপেক্ষী'],
['الْقَادِرُ','আল-কাদির','সর্বক্ষমতাবান'],
['الْمُقْتَدِرُ','আল-মুকতাদির','সর্বময় ক্ষমতার অধিকারী'],
['الْمُقَدِّمُ','আল-মুকাদ্দিম','অগ্রসরকারী'],
['الْمُؤَخِّرُ','আল-মুআখখির','পশ্চাৎকারী'],
['الْأَوَّلُ','আল-আউয়াল','সর্বপ্রথম'],
['الْآخِرُ','আল-আখির','সর্বশেষ'],
['الظَّاهِرُ','আয-যাহির','সুস্পষ্ট ও প্রকাশ্য'],
['الْبَاطِنُ','আল-বাতিন','অপ্রকাশ্য ও অন্তর্যামী'],
['الْوَالِي','আল-ওয়ালী','সর্বময় কর্তৃত্বশীল'],
['الْمُتَعَالِي','আল-মুতাআলী','সর্বোচ্চ মর্যাদার অধিকারী'],
['الْبَرُّ','আল-বার্র','পরম কল্যাণকারী'],
['التَّوَّابُ','আত-তাওয়াব','তাওবা কবুলকারী'],
['الْمُنْتَقِمُ','আল-মুনতাকিম','প্রতিফল প্রদানকারী'],
['الْعَفُوُّ','আল-আফুউ','অপরাধ মার্জনাকারী'],
['الرَّؤُوفُ','আর-রউফ','অতি স্নেহশীল'],
['مَالِكُ الْمُلْكِ','মালিকুল মুলক','সমগ্র রাজত্বের মালিক'],
['ذُو الْجَلَالِ وَالْإِكْرَامِ','যুল-জালালি ওয়াল-ইকরাম','মহিমা ও সম্মানের অধিকারী'],
['الْمُقْسِطُ','আল-মুকসিত','ন্যায় প্রতিষ্ঠাকারী'],
['الْجَامِعُ','আল-জামি','একত্রকারী'],
['الْغَنِيُّ','আল-গানী','অমুখাপেক্ষী ও অভাবমুক্ত'],
['الْمُغْنِي','আল-মুগনী','অভাবমুক্তকারী'],
['الْمَانِعُ','আল-মানি','নিবারণকারী'],
['الضَّارُّ','আদ-দার','ক্ষতি ঘটানোর ক্ষমতার অধিকারী'],
['النَّافِعُ','আন-নাফি','উপকারকারী'],
['النُّورُ','আন-নূর','আলো'],
['الْهَادِي','আল-হাদী','পথপ্রদর্শক'],
['الْبَدِيعُ','আল-বাদী','অতুলনীয় স্রষ্টা'],
['الْبَاقِي','আল-বাকী','চিরস্থায়ী'],
['الْوَارِثُ','আল-ওয়ারিস','চূড়ান্ত উত্তরাধিকারী'],
['الرَّشِيدُ','আর-রাশীদ','সঠিক পথপ্রদর্শক'],
['الصَّبُورُ','আস-সবূর','পরম ধৈর্যশীল']
];

function extraSection(page){
 if(page==='asmaul'){
 return `${head('আল্লাহ তা‘আলার ৯৯ নাম','আসমাউল হুসনা • মহান আল্লাহর সুন্দরতম নামসমূহ')}

   <section class="card">
    <h2 style="text-align:center">আল্লাহ তা‘আলার ৯৯ নাম</h2>

    <div class="arabic-text" dir="rtl" lang="ar"
     style="font-size:23px;text-align:right;line-height:2.2;margin-top:18px">
     عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللهُ عَنْهُ قَالَ قَالَ رَسُولُ اللهِ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ :
     <br>
     إِنَّ لِلَّهِ تَعَالَى تِسْعَةً وَتِسْعِينَ اسْمًا مَنْ أَحْصَاهَا دَخَلَ الْجَنَّةَ
     <br>
     (مِشْكَاةُ الْمَصَابِيحِ)
    </div>

    <h3 style="margin-top:18px">হাদিসের অর্থ:</h3>
    <p>
     হযরত আবু হুরাইরা (রা.) থেকে বর্ণিত, তিনি বলেন,
     রাসূলুল্লাহ ﷺ বলেছেন: আল্লাহ তা‘আলার ৯৯টি নাম রয়েছে।
     যে ব্যক্তি এগুলো আয়ত্ত করবে, সে জান্নাতে প্রবেশ করবে।
    </p>

    <div class="notice">
     <strong>বিশেষ দ্রষ্টব্য:</strong>
     এখানে أَحْصَاهَا শব্দটির অর্থ শুধু মুখস্থ করা নয়;
     নামগুলো গণনা, সংরক্ষণ, অনুধাবন ও যথাযথভাবে আমলে নেওয়ার
     ব্যাপক অর্থও রয়েছে।
    </div>
   </section>

   <section class="card" style="margin-top:14px">
    <div class="arabic-text" dir="rtl" lang="ar"
     style="font-size:29px;text-align:center;line-height:2.2">
     هُوَ اللهُ الَّذِي لَا إِلَهَ إِلَّا هُوَ
    </div>
    <p class="muted" style="text-align:center">
     তিনিই আল্লাহ, যিনি ছাড়া কোনো সত্য উপাস্য নেই।
    </p>
    <div class="tag">আসমাউল হুসনা</div>
   </section>

   <div class="notice">
    নিচে ধারাবাহিকভাবে আল্লাহ তা‘আলার ৯৯টি নাম দেওয়া হলো।
    প্রতিটি নামের সঙ্গে রয়েছে আরবি, বাংলা উচ্চারণ ও সংক্ষিপ্ত অর্থ।
   </div> 
  <div class="notice">এখানে বহুল প্রচলিত ৯৯ নামের একটি তালিকা দেওয়া হয়েছে। নামের তালিকা ও ক্রম নিয়ে আলেমদের মধ্যে মতভেদ রয়েছে। বাংলা অর্থগুলো সংক্ষিপ্ত ভাবার্থ।</div>
  <div class="field">
   <label for="asmaulSearch">নাম খুঁজুন</label>
   <input id="asmaulSearch" type="search" placeholder="আরবি, বাংলা উচ্চারণ বা অর্থ লিখুন">
  </div>
  <p class="muted" id="asmaulResultCount">৯৯টি নাম দেখানো হচ্ছে</p>
  <div class="grid two" id="asmaulNamesGrid">
   ${ASMAUL_NAMES.map((x,i)=>`
    <article class="card asmaul-name-card">
     <span class="tag">নাম ${(i+1).toLocaleString('bn-BD')}</span>
     <div class="arabic-text" dir="rtl" lang="ar" style="font-size:29px;text-align:center;line-height:2">${x[0]}</div>
     <h3 style="text-align:center">${x[1]}</h3>
     <p class="muted" style="text-align:center">${x[2]}</p>
    </article>`).join('')}
  </div>
  <div class="empty" id="asmaulNoResults" hidden>কোনো নাম পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।</div>
  <div class="notice">তথ্যসূত্র: কুরআন, সূরা আল-আ‘রাফ ৭:১৮০; সহিহ বুখারি ৭৩৯২ ও সহিহ মুসলিম ২৬৭৭।</div>`;
 }
 if(page==='makharij'){
 const items=[
 ['১','হলক্বের শুরু থেকে','ء ه'],
 ['২','হলক্বের মধ্যখান থেকে','ح ع'],
 ['৩','হলক্বের শেষ থেকে','خ غ'],
 ['৪','জিহ্বার গোড়া ও তার বরাবর উপরের তালু','ق'],
 ['৫','জিহ্বার গোড়া থেকে একটু সামনে, উপরের তালু','ك'],
 ['৬','জিহ্বার মধ্যখান ও উপরের তালু','ج ش ي'],
 ['৭','জিহ্বার গোড়ার কিনারা ও উপরের মাড়ি','ض'],
 ['৮','জিহ্বার আগার কিনারা ও উপরের দাঁতের মাড়ি','ل'],
 ['৯','জিহ্বার আগা ও উপরের তালু','ن'],
 ['১০','জিহ্বার আগার উল্টো পিঠ ও উপরের তালু','ر'],
 ['১১','জিহ্বার আগা ও উপরের দুই দাঁতের গোড়া','ط د ت'],
 ['১২','জিহ্বার আগা ও সামনের নিচের দুই দাঁত','ص س ز'],
 ['১৩','জিহ্বার আগা ও সামনের উপরের দুই দাঁতের আগা','ظ ذ ث'],
 ['১৪','নিচের ঠোঁট ও উপরের দুই দাঁতের আগা','ف'],
 ['১৫','দুই ঠোঁট থেকে উচ্চারিত হরফ','و ب م'],
 ['১৬','মুখের খালি জায়গা থেকে মদের হরফ','بَا　بُوْ　بِيْ'],
 ['১৭','নাকের ধ্বনিক্ষেত্র থেকে গুন্নাহ','إِنَّ　أَنَّ　عَمَّ　ثُمَّ']
 ];
 return `${head('মাখরাজ','আরবি হরফের উচ্চারণের ১৭টি স্থান')}
 <section class="card">
 <h2>মাখরাজ কী?</h2>
 <p>হরফ উচ্চারণের স্থানকে মাখরাজ বলে।</p>
 </section>
 <div class="grid">
 ${items.map(x=>`
 <article class="card">
 <div class="tag">মাখরাজ ${x[0]}</div>
 <div dir="rtl" lang="ar" style="font-size:32px;text-align:center;padding:12px;line-height:1.8">${x[2]}</div>
 <p>${x[1]}</p>
 </article>`).join('')}
 </div>`;
 }
 const sections={
  kalima:['কালিমায়ে তাইয়্যিবা','কালিমায়ে শাহাদাত','কালিমায়ে তামজীদ','কালিমায়ে তাওহীদ','কালিমায়ে আস্তাগফার'],
  dhikrvirtues:['যিকরের ফজিলত','সকাল-সন্ধ্যার যিকর','তাসবিহ ও তাহলিল','ইস্তিগফারের ফজিলত','দরুদের ফজিলত'],
  masnoondua:['ঘুম থেকে ওঠার দু’আ','খাবারের দু’আ','ঘরে প্রবেশের দু’আ','মসজিদে প্রবেশের দু’আ','সফরের দু’আ'],
  makharij:['গলার অক্ষর','জিহ্বার অক্ষর','ঠোঁটের অক্ষর','নাকের উচ্চারণ'],
  khutbah:['জুমার খুতবা','ঈদের খুতবা','বিবাহের খুতবা','বিষয়ভিত্তিক খুতবা']
 };
 const titles={
  kalima:'জরুরি কালিমাসমূহ',
  dhikrvirtues:'ফাযায়িলে যিকর',
  masnoondua:'মাছনূন দু’আ',
  makharij:'মাখরাজ',
  khutbah:'খুতবা'
 };
 return `${head(titles[page])}<div class="grid two">${(sections[page]||[]).map(x=>`<div class="card"><b>${x}</b><p class="muted">বিস্তারিত বিষয়বস্তু পরবর্তী ধাপে যুক্ত হবে।</p></div>`).join('')}</div>`;
}
function settings(){return `${head('Settings','থিম, ব্যাকআপ ও ব্যক্তিগত সেটিংস।')}<section class="card"><div class="field"><label>ভাষা</label><select id="language"><option value="bn">বাংলা</option><option value="ar">العربية</option><option value="en">English</option></select></div><div class="field"><label>Theme</label><select id="themeSelect"><option value="light">Light</option><option value="dark">Dark</option></select></div><div class="btn-row"><button class="btn" id="backupBtn">Backup JSON</button><label class="btn secondary" for="restoreFile">Restore JSON</label><input id="restoreFile" type="file" accept="application/json" hidden></div></section><div class="notice">অ্যাপের তথ্য এই ডিভাইসে থাকে। কুরআনের অফলাইন ডাউনলোড IndexedDB-তে আলাদাভাবে থাকে; JSON ব্যাকআপে অন্তর্ভুক্ত নয়।</div><button class="btn danger" id="clearData">সব স্থানীয় ডেটা মুছুন</button>`;}
function more(){return `${head('Explore','Insight Hub-এর সব বিভাগ।')}<div class="grid">${modules.slice(1).map(m=>`<button class="module-card" data-page="${m[0]}"><span class="mi">${m[1]}</span><span><b>${m[2]}</b><small>Open section →</small></span></button>`).join('')}</div>`;}
function renderPage(){let html='';switch(currentPage){case'home':html=home();break;case'quran':html=quranMode==='library'?quran():quranMode==='translated'?quranTranslated():mushafReader();break;case'prayer':html=prayer();break;case'qibla':html=qibla();break;case'hadith':html=hadith();break;case'dua':html=dua();break;case'tasbih':html=tasbih();break;case'tracker':html=tracker();break;case'calendar':html=calendar();break;case'zakat':html=zakat();break;case'knowledge':html=knowledge();break;case'kalima':case'dhikrvirtues':case'masnoondua':case'makharij':case'khutbah':case'asmaul':html=extraSection(currentPage);break;case'personal':html=lifePage();break;case'studio':html=notesPage('studio');break;case'settings':html=settings();break;case'more':html=more();break;default:html=home();}$('#main').innerHTML=html;bindPage();}
function incrementTasbih(){data.tasbih[selectedDhikr]=(Number(data.tasbih[selectedDhikr])||0)+1;save();const c=$('#count');if(c)c.textContent=data.tasbih[selectedDhikr].toLocaleString('bn-BD');}
function bindPage(){if(currentPage==='hadith'){
 const open=$('[data-open-bukhari]');
 if(open)open.onclick=()=>{
  bukhariOpen=true;
  bukhariSection=1;
  bukhariPage=1;
  renderPage();
  loadBukhariSection();
 };

 const back=$('#bukhariBack');
 if(back)back.onclick=()=>{
  bukhariOpen=false;
  renderPage();
 };

 const load=$('#bukhariLoad');
 if(load)load.onclick=loadBukhariSection;

 const section=$('#bukhariSection');
 if(section)section.onchange=loadBukhariSection;

 const search=$('#bukhariSearch');
 if(search)search.oninput=()=>{
  bukhariPage=1;
  drawBukhari();
 };
}
 if(currentPage==='quran'){
 if(quranMode==='library'){
  $('#openTranslatedQuran').onclick=()=>{
   quranMode='translated';
   renderPage();
  };
  $('#openMushafQuran').onclick=()=>{
   quranMode='mushaf';
   renderPage();
  };
 }
 else if(quranMode==='translated'){
  const libraryBack=$('#quranLibraryBack');
  if(libraryBack)libraryBack.onclick=()=>{
   quranMode='library';
   renderPage();
  };
  $('#loadSurah').onclick=()=>{
   selectedSurah=Number($('#surahSelect').value);
   renderSurah(selectedSurah);
  };
  $('#surahSelect').onchange=e=>selectedSurah=Number(e.target.value);
  $('#downloadSurah').onclick=downloadSelectedSurah;
  $('#showBookmarks').onclick=()=>{
   $('#quranResult').innerHTML=data.bookmarks.map(b=>
    `<div class="list-row"><span>Surah ${b.surah}, Ayah ${b.ayah}</span><button class="btn secondary" data-open="${b.surah}">Open</button></div>`
   ).join('')||'<div class="empty">কোনো বুকমার্ক নেই।</div>';
   document.querySelectorAll('[data-open]').forEach(b=>
    b.onclick=()=>renderSurah(Number(b.dataset.open))
   );
  };
  updateOfflineState();
 }
 }
 if(currentPage==='tasbih'){$('#dhikrSelect').onchange=e=>{selectedDhikr=e.target.value;renderPage();};$('#touchTasbih').onchange=e=>touchTasbihEnabled=e.target.checked;$('#main').onclick=e=>{if(currentPage!=='tasbih'||!touchTasbihEnabled)return;const target=e.target;if(target.closest('button,input,select,textarea,label,a,[role=button],.field,.list-row,[contenteditable=true]'))return;incrementTasbih();};$('#countBtn').onclick=incrementTasbih;$('#minusBtn').onclick=()=>{data.tasbih[selectedDhikr]=Math.max(0,(Number(data.tasbih[selectedDhikr])||0)-1);save();$('#count').textContent=data.tasbih[selectedDhikr].toLocaleString('bn-BD');};$('#resetBtn').onclick=()=>{if(confirm('এই যিকিরের কাউন্টার শূন্য করবেন?')){data.tasbih[selectedDhikr]=0;save();$('#count').textContent='০';}};}
 if(currentPage==='prayer'){$('#getTimes').onclick=getPrayerTimes;$('#gpsTimes').onclick=getGpsPrayerTimes;if(data.prayerTimes?.date===today())renderPrayerTimes(data.prayerTimes.timings);document.querySelectorAll('[data-prayer]').forEach(c=>c.onchange=()=>{data.prayers[today()]??={};data.prayers[today()][c.dataset.prayer]=c.checked;data.goals[today()]??={};data.goals[today()][c.dataset.prayer]=c.checked;save();});}
 if(currentPage==='tracker'){
  $('#trackerDate').onchange=e=>{trackerDate=e.target.value||today();renderPage();};
  document.querySelectorAll('[data-goal]').forEach(c=>c.onchange=()=>{const key=c.dataset.goal;if(['Fajr','Dhuhr','Asr','Maghrib','Isha'].includes(key)){data.prayers[trackerDate]??={};data.prayers[trackerDate][key]=c.checked;}else{data.goals[trackerDate]??={};data.goals[trackerDate][key]=c.checked;}save();updateTrackerProgress();renderMonthReport();});
  $('#trackerMonth').onchange=renderMonthReport;renderMonthReport();
 }
 if(currentPage==='qibla'){$('#startQibla').onclick=startQibla;}
 if(currentPage==='calendar'){}
 if(currentPage==='zakat')$('#calcZakat').onclick=()=>{const a=Number($('#assets').value)||0,d=Number($('#debts').value)||0,n=Number($('#nisab').value)||0,net=Math.max(0,a-d);$('#zakatResult').textContent=net<n?'আপনার দেওয়া নিসাবের নিচে।':`প্রাথমিক ২.৫% হিসাব: ৳${(net*.025).toLocaleString('en-BD',{maximumFractionDigits:2})}`;};
 if(currentPage==='personal'){
 const back=$('#lifeBack');

 if(back){
  back.onclick=()=>{
   lifeView='dashboard';
   renderPage();
  };
 }

 document.querySelectorAll('[data-life-view]').forEach(b=>{
  b.onclick=()=>{
   lifeView=b.dataset.lifeView;
   renderPage();
  };
 });

 const saveNoteBtn=$('#saveNote');

 if(saveNoteBtn){
  saveNoteBtn.onclick=()=>{
   const title=$('#noteTitle').value.trim();
   const body=$('#noteBody').value.trim();

   if(!title&&!body)return toast('লেখা যোগ করুন');

   data.notes.unshift({
    id:Date.now(),
    kind:'personal',
    title,
    body
   });

   save();
   renderPage();
   toast('সংরক্ষণ হয়েছে');
  };
 }

 document.querySelectorAll('[data-delete-note]').forEach(b=>{
  b.onclick=()=>{
   data.notes=data.notes.filter(
    n=>String(n.id)!==b.dataset.deleteNote
   );
   save();
   renderPage();
  };
 });
}

if(currentPage==='studio'){
 $('#saveNote').onclick=()=>{
  const title=$('#noteTitle').value.trim();
  const body=$('#noteBody').value.trim();

  if(!title&&!body)return toast('লেখা যোগ করুন');

  data.notes.unshift({
   id:Date.now(),
   kind:'studio',
   title,
   body
  });

  save();
  renderPage();
  toast('সংরক্ষণ হয়েছে');
 };

 document.querySelectorAll('[data-delete-note]').forEach(b=>{
  b.onclick=()=>{
   data.notes=data.notes.filter(
    n=>String(n.id)!==b.dataset.deleteNote
   );
   save();
   renderPage();
  };
 });
}
  if(currentPage==='asmaul'){
 const input=$('#asmaulSearch');
 const grid=$('#asmaulNamesGrid');
 const count=$('#asmaulResultCount');
 const empty=$('#asmaulNoResults');

 if(input&&grid){
  input.oninput=()=>{
   const q=input.value.trim().toLocaleLowerCase();
   let shown=0;

   grid.querySelectorAll('.asmaul-name-card').forEach(card=>{
    const match=card.textContent.toLocaleLowerCase().includes(q);

    card.hidden=!match;
    card.style.display=match?'':'none';

    if(match)shown++;
   });

   if(count){
    count.textContent=`${shown.toLocaleString('bn-BD')}টি নাম দেখানো হচ্ছে`;
   }

   if(empty){
    empty.hidden=shown!==0;
   }
  };
 }
  }                  
 if(currentPage==='settings'){$('#language').value=data.settings.language||'bn';$('#themeSelect').value=data.settings.theme||'light';$('#language').onchange=e=>{data.settings.language=e.target.value;save();toast('ভাষার পছন্দ সংরক্ষিত।');};$('#themeSelect').onchange=e=>setTheme(e.target.value);$('#backupBtn').onclick=backup;$('#restoreFile').onchange=restore;$('#clearData').onclick=()=>{if(confirm('সব স্থানীয় Insight Hub ডেটা মুছে ফেলবেন?')){localStorage.removeItem(KEY);data=clone(defaults);save();renderPage();toast('স্থানীয় ডেটা মুছে ফেলা হয়েছে');}};}
}
function renderTrackerDate(){renderPage();}
function updateTrackerProgress(){const all=[...document.querySelectorAll('[data-goal]')],n=all.filter(x=>x.checked).length,bar=$('#goalProgress'),txt=$('#goalText');if(bar)bar.style.width=(n/(all.length||1)*100)+'%';if(txt)txt.textContent=`${n}/${all.length} completed`;}
const prayerKeys=['Fajr','Dhuhr','Asr','Maghrib','Isha'];
function parseTime(t){const m=String(t||'').match(/(\d{1,2}):(\d{2})/);if(!m)return null;const d=new Date();d.setHours(Number(m[1]),Number(m[2]),0,0);return d;}
function savePrayerTimes(timings,source){prayerTimesToday=timings;data.prayerTimes={date:today(),timings,source};save();renderPrayerTimes(timings);updateHomeCountdown();}
function renderPrayerTimes(t){const el=$('#times');if(el)el.innerHTML=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].map(k=>`<div class="list-row"><b>${k}</b><strong>${esc(t[k]||'—')}</strong></div>`).join('');}
async function getPrayerTimes(){const city=$('#city').value.trim(),country=$('#country').value.trim(),method=$('#method').value;if(!city||!country)return toast('শহর ও দেশ লিখুন');data.settings={...data.settings,city,country,method:Number(method)};save();$('#times').innerHTML='<div class="empty">লোড হচ্ছে…</div>';try{const d=new Date(),url=`https://api.aladhan.com/v1/timingsByCity/${d.getDate()}-${d.getMonth()+1}-${d.getFullYear()}?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}`,r=await fetch(url),j=await r.json();if(j.code!==200)throw Error();savePrayerTimes(j.data.timings,'city');}catch(e){$('#times').innerHTML='<div class="notice">সময় পাওয়া যায়নি। শহর, দেশ ও ইন্টারনেট সংযোগ পরীক্ষা করুন।</div>';}}
async function getGpsPrayerTimes(){if(!navigator.geolocation)return toast('এই ব্রাউজারে GPS নেই');const el=$('#times');el.innerHTML='<div class="empty">GPS অবস্থান নেওয়া হচ্ছে…</div>';navigator.geolocation.getCurrentPosition(async pos=>{try{const lat=pos.coords.latitude,lon=pos.coords.longitude,method=$('#method').value,d=new Date(),url=`https://api.aladhan.com/v1/timings/${d.getDate()}-${d.getMonth()+1}-${d.getFullYear()}?latitude=${lat}&longitude=${lon}&method=${method}`,r=await fetch(url),j=await r.json();if(j.code!==200)throw Error();data.settings.lastLocation={lat,lon};savePrayerTimes(j.data.timings,'gps');toast('GPS অনুযায়ী নামাজের সময় আপডেট হয়েছে');}catch(e){el.innerHTML='<div class="notice">GPS সময় পাওয়া যায়নি। ইন্টারনেট দিয়ে আবার চেষ্টা করুন।</div>';}},e=>{el.innerHTML='<div class="notice">লোকেশন অনুমতি দিন এবং GPS চালু রাখুন।</div>';},{enableHighAccuracy:true,timeout:20000,maximumAge:300000});}
function updateHomeCountdown(){
 const title=$('#homePrayerTitle'),box=$('#homePrayerCountdown');if(!title||!box)return;
 const saved=data.prayerTimes;if(!saved||saved.date!==today()){title.textContent='নামাজের সময়';box.textContent='আজকের সময় আনতে Prayer বিভাগে GPS ব্যবহার করুন।';return;}
 const now=new Date(),entries=prayerKeys.map(k=>({name:k,time:parseTime(saved.timings[k])})).filter(x=>x.time);
 let next=entries.find(x=>x.time>now);const prev=[...entries].reverse().find(x=>x.time<=now);
 if(!next){const fajr=entries.find(x=>x.name==='Fajr');if(fajr){const tomorrow=new Date(fajr.time);tomorrow.setDate(tomorrow.getDate()+1);next={name:'Fajr',time:tomorrow};}}
 if(!next){title.textContent='নামাজের সময়';box.textContent='পরবর্তী নামাজের সময় নির্ণয় করা যায়নি। Prayer বিভাগে সময় আবার আপডেট করুন।';return;}
 title.textContent=prev?`বর্তমান সময়: ${prev.name} • পরবর্তী: ${next.name}`:`পরবর্তী নামাজ: ${next.name}`;
 const ms=Math.max(0,next.time-now),h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),sec=Math.floor(ms%60000/1000);
 box.textContent=`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')} বাকি • ${saved.source==='gps'?'GPS':'শহর'} ভিত্তিক সময়${next.name==='Fajr'&&next.time>entries[entries.length-1].time?' • আগামী ফজরের আনুমানিক সময়':''}`;
}

function bearingTo(lat,lon){const kLat=21.4225,kLon=39.8262,rad=x=>x*Math.PI/180,y=Math.sin(rad(kLon-lon)),x=Math.cos(rad(lat))*Math.tan(rad(kLat))-Math.sin(rad(lat))*Math.cos(rad(kLon-lon));return (Math.atan2(y,x)*180/Math.PI+360)%360;}
async function startQibla(){
 const status=$('#qiblaStatus'),btn=$('#startQibla');
 const setStatus=msg=>{if(status)status.textContent=msg;};
 if(!navigator.geolocation){setStatus('এই ব্রাউজারে GPS/লোকেশন সাপোর্ট নেই।');return;}
 btn.disabled=true;btn.textContent='কিবলার দিক নির্ণয় হচ্ছে…';
 setStatus('লোকেশন ও কম্পাস অনুমতি নেওয়া হচ্ছে…');
 qiblaBearing=null;window.__ihCompassHeading=null;window.__ihCompassSeen=false;
 if(compassHandler){
  window.removeEventListener('deviceorientationabsolute',compassHandler,true);
  window.removeEventListener('deviceorientation',compassHandler,true);
  compassHandler=null;
 }
 let permission='granted';
 try{
  if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){
   // Absolute permission requests magnetometer access where supported.
   permission=await DeviceOrientationEvent.requestPermission(true);
  }
 }catch(e){permission='denied';}
 if(permission==='granted'&&typeof DeviceOrientationEvent!=='undefined'){
  compassHandler=e=>{
   let heading=null;
   if(typeof e.webkitCompassHeading==='number'&&Number.isFinite(e.webkitCompassHeading)) heading=e.webkitCompassHeading;
   else if(typeof e.alpha==='number'&&e.absolute===true) heading=(360-e.alpha)%360;
   if(heading!==null&&Number.isFinite(heading)){
    window.__ihCompassHeading=(heading+360)%360;window.__ihCompassSeen=true;
    updateNeedle(window.__ihCompassHeading);
   }
  };
  window.addEventListener('deviceorientationabsolute',compassHandler,true);
  window.addEventListener('deviceorientation',compassHandler,true);
 }else{
  setStatus('কম্পাস অনুমতি পাওয়া যায়নি • GPS বিয়ারিং দেখানো হবে');
 }
 navigator.geolocation.getCurrentPosition(pos=>{
  const lat=pos.coords.latitude,lon=pos.coords.longitude;
  qiblaBearing=bearingTo(lat,lon);
  const degree=$('#qiblaDegree'),bearing=$('#bearingValue'),accuracy=$('#gpsAccuracy');
  if(degree)degree.textContent=qiblaBearing.toFixed(1)+'°';
  if(bearing)bearing.textContent=directionName(qiblaBearing)+' • '+qiblaBearing.toFixed(1)+'°';
  if(accuracy)accuracy.textContent='±'+Math.round(pos.coords.accuracy)+' মিটার';
  const location=$('#qiblaLocation');if(location)location.textContent=lat.toFixed(4)+', '+lon.toFixed(4);
  const distance=$('#kaabaDistance');if(distance)distance.textContent=distanceToKaaba(lat,lon).toLocaleString('bn-BD',{maximumFractionDigits:0})+' কিমি';
  const label=$('#bearingCompassName');if(label)label.textContent='কাবার দিক: '+directionName(qiblaBearing);
  if(window.__ihCompassSeen){updateNeedle(window.__ihCompassHeading);}
  else{
   const phone=$('#phoneHeading');if(phone)phone.textContent='সেন্সরের অপেক্ষায়';
   const rel=$('#relativeDirection');if(rel)rel.textContent='লাইভ কম্পাসের তথ্য পাওয়া যায়নি';
   const needle=$('#compassNeedle');if(needle)needle.style.opacity='.28';
   setStatus('● GPS প্রস্তুত • লাইভ কম্পাস সেন্সর পাওয়া যায়নি');
  }
  btn.disabled=false;btn.textContent='আবার কিবলা নির্ণয় করুন';
  setTimeout(()=>{
   if(qiblaBearing!==null&&!window.__ihCompassSeen){
    setStatus('● GPS বিয়ারিং প্রস্তুত • ফোন ঘোরালে ডায়াল নাও ঘুরতে পারে');
   }
  },3500);
 },err=>{
  setStatus(err.code===1?'লোকেশন অনুমতি দেওয়া হয়নি। Browser settings থেকে Location Allow করুন।':'লোকেশন পাওয়া যায়নি। ফোনের Location/GPS চালু করে আবার চেষ্টা করুন।');
  btn.disabled=false;btn.textContent='আবার চেষ্টা করুন';
 },{enableHighAccuracy:true,timeout:20000,maximumAge:0});
}
function distanceToKaaba(lat,lon){
 const rad=x=>x*Math.PI/180,earth=6371,kLat=21.4225,kLon=39.8262;
 const dLat=rad(kLat-lat),dLon=rad(kLon-lon);
 const a=Math.sin(dLat/2)**2+Math.cos(rad(lat))*Math.cos(rad(kLat))*Math.sin(dLon/2)**2;
 return earth*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}
function directionName(deg){const names=['উত্তর','উত্তর-উত্তর-পূর্ব','উত্তর-পূর্ব','পূর্ব-উত্তর-পূর্ব','পূর্ব','পূর্ব-দক্ষিণ-পূর্ব','দক্ষিণ-পূর্ব','দক্ষিণ-দক্ষিণ-পূর্ব','দক্ষিণ','দক্ষিণ-দক্ষিণ-পশ্চিম','দক্ষিণ-পশ্চিম','পশ্চিম-দক্ষিণ-পশ্চিম','পশ্চিম','পশ্চিম-উত্তর-পশ্চিম','উত্তর-পশ্চিম','উত্তর-উত্তর-পশ্চিম'];return names[Math.round(((deg%360)+360)%360/22.5)%16];}
function updateNeedle(heading){
 if(qiblaBearing===null||!Number.isFinite(heading))return;
 const h=((heading%360)+360)%360,rel=(qiblaBearing-h+360)%360;
 const needle=$('#compassNeedle');
 if(needle){needle.style.transform=`rotate(${rel}deg)`;needle.style.opacity='1';}
 const phone=$('#phoneHeading');if(phone)phone.textContent=directionName(h)+' • '+h.toFixed(0)+'°';
 const txt=$('#relativeDirection');
 if(txt)txt.textContent=`${directionName(rel)} • ${rel.toFixed(0)}°`;
 const label=$('#bearingCompassName');if(label)label.textContent=`কাবার দিক: ${directionName(qiblaBearing)}`;
 const status=$('#qiblaStatus');if(status)status.textContent='● GPS ও লাইভ কম্পাস সক্রিয়';
}
function setTheme(theme){data.settings.theme=theme;save();document.documentElement.dataset.theme=theme;$('#themeBtn').textContent=theme==='dark'?'☀':'☾';const s=$('#themeSelect');if(s)s.value=theme;}
function backup(){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='insight-hub-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function restore(e){const f=e.target.files[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{try{const p=JSON.parse(reader.result);if(!p||typeof p!=='object')throw Error();data={...clone(defaults),...p,settings:{...defaults.settings,...(p.settings||{})}};save();renderPage();toast('Backup restore হয়েছে');}catch(err){toast('সঠিক backup JSON নয়');}};reader.readAsText(f);}
$('#themeBtn').onclick=()=>setTheme(data.settings.theme==='dark'?'light':'dark');
$('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open');
document.addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b){e.preventDefault();go(b.dataset.page);}});
setTheme(data.settings.theme||'light');renderNav();go('home');if(data.prayerTimes?.date===today())prayerTimesToday=data.prayerTimes.timings;updateHomeCountdown();prayerTick=setInterval(updateHomeCountdown,1000);
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(e=>console.warn('SW registration failed',e)));
let deferredInstallPrompt = null;
const installBtn = document.getElementById('installBtn');

window.addEventListener('beforeinstallprompt', (event) => {
 event.preventDefault();
 deferredInstallPrompt = event;
 if (installBtn) installBtn.hidden = false;
});

if (installBtn) {
 installBtn.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installBtn.hidden = true;
 });
}

window.addEventListener('appinstalled', () => {
 deferredInstallPrompt = null;
 if (installBtn) installBtn.hidden = true;
});


/* NOORANI HAFEZI MUSHAF READER */
let mushafLoaded=false;
let mushafLoading=false;
let mushafPanel='read';
let mushafFontSize=23;

const mushafParaPages=[
1,22,42,62,82,102,122,142,162,182,
202,222,242,262,282,302,322,342,362,382,
402,422,442,462,482,502,522,542,562,586
];

async function ensureMushaf(){
 if(mushafLoading||mushafLoaded)return;
 mushafLoading=true;
 try{
  const [a,b]=await Promise.all([
   fetch('./assets/mushaf/mushaf-layout.json'),
   fetch('./assets/mushaf/mushaf-words.json')
  ]);
  if(!a.ok||!b.ok)throw Error('Data loading failed');
  const [layout,words]=await Promise.all([a.json(),b.json()]);
  if(layout.length!==610)throw Error('Invalid layout');
  mushafLayout=layout;
  mushafWords=words;
  mushafLoaded=true;
  renderPage();
 }catch(e){
  mushafLoading=false;
  console.error(e);
  toast('কুরআন ডেটা লোড হয়নি। আবার চেষ্টা করুন।');
 }
}

function mushafReader(){
 if(!mushafLoaded){
  setTimeout(ensureMushaf,0);
  return `${head('নূরানী হাফেজী কুরআন','১৫ লাইনের ইন্দোপাক মুশাফ')}
  <section class="card">হাফেজী কুরআন লোড হচ্ছে…</section>`;
 }

 const page=mushafLayout[mushafPage-1]||[];

 const lines=page.map(r=>{
  if(r[0]==='surah_name'){
   const n=Number(r[4])||1;
   const s=surahs[n-1]||[];
   return `<div class="mushaf-surah">
    <span>সূরা ${n}</span>
    <strong>${esc(s[2]||'القرآن الكريم')}</strong>
    <small>${esc(s[1]||'')}</small>
   </div>`;
  }

  if(r[0]==='basmallah'){
   return '<div class="mushaf-bismillah">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</div>';
  }

  if(r[0]==='ayah'){
   return `<div class="mushaf-line">${mushafWords.slice(r[2],r[3]+1).map(esc).join(' ')}</div>`;
  }
  return '';
 }).join('');

 return `${head('নূরানী হাফেজী কুরআন',`পৃষ্ঠা ${mushafPage} / ৬১০`)}
 <section class="mushaf-controls">
  <div class="mushaf-nav">
   <button class="btn secondary" id="mushafMenu">সূচি</button>
   <button class="btn secondary" id="mushafPrev">আগের</button>
   <button class="btn secondary" id="mushafNext">পরের</button>
   <button class="btn secondary" id="mushafBookmark">☆ বুকমার্ক</button>
  </div>
  <div class="mushaf-nav">
   <label>পৃষ্ঠা
    <input id="mushafPageInput" type="number" min="1" max="610" value="${mushafPage}">
   </label>
   <button class="btn" id="mushafGo">যান</button>
   <button class="btn secondary" id="mushafBack">ফিরে যান</button>
  </div>
 </section>

 <article class="mushaf-paper">
  <div class="mushaf-page-number">القرآن الكريم • ${mushafPage}</div>
  ${lines}
  <div class="mushaf-page-footer">পৃষ্ঠা ${mushafPage}</div>
 </article>

 <div id="mushafExtra">
  ${mushafPanel==='menu'?mushafMenuHtml():
    mushafPanel==='surah'?mushafSurahHtml():
    mushafPanel==='para'?mushafParaHtml():
    mushafPanel==='bookmarks'?mushafBookmarkHtml():
    mushafPanel==='settings'?mushafSettingsHtml():''}
 </div>`;
}

function mushafMenuHtml(){
 return `<section class="card">
 <h3>কুরআন সূচি</h3>
 <div class="grid two">
  <button class="btn secondary" data-mpanel="surah">সূরা ইনডেক্স</button>
  <button class="btn secondary" data-mpanel="para">পারা ইনডেক্স</button>
  <button class="btn secondary" data-mpanel="bookmarks">বুকমার্কস</button>
  <button class="btn secondary" data-mpanel="settings">সেটিংস</button>
 </div>
 <button class="btn" id="mushafClose">পড়া চালিয়ে যান</button>
 </section>`;
}

function mushafSurahHtml(){
 return `<section class="card">
 <h3>সূরা ইনডেক্স</h3>
 <div class="grid two">
 ${surahs.map(s=>{
  const i=mushafLayout.findIndex(p=>
   p.some(r=>r[0]==='surah_name'&&Number(r[4])===s[0])
  );
  return `<button class="btn secondary" data-mpage="${i+1}">
   ${s[0]}. ${esc(s[1])}
  </button>`;
 }).join('')}
 </div>
 <button class="btn secondary" id="mushafClose">বন্ধ</button>
 </section>`;
}

function mushafParaHtml(){
 return `<section class="card">
 <h3>পারা ইনডেক্স</h3>
 <p class="muted">পারা শুরুর পৃষ্ঠাগুলো আনুমানিক।</p>
 <div class="grid two">
 ${mushafParaPages.map((p,i)=>
  `<button class="btn secondary" data-mpage="${p}">
   ${i+1} নং পারা · পৃষ্ঠা ${p}
  </button>`
 ).join('')}
 </div>
 <button class="btn secondary" id="mushafClose">বন্ধ</button>
 </section>`;
}

function mushafBookmarkHtml(){
 return `<section class="card">
 <h3>বুকমার্কস</h3>
 <div class="grid two">
 ${mushafBookmarks.map(p=>
  `<button class="btn secondary" data-mpage="${p}">পৃষ্ঠা ${p}</button>`
 ).join('')||'কোনো বুকমার্ক নেই'}
 </div>
 <button class="btn secondary" id="mushafClose">বন্ধ</button>
 </section>`;
}

function mushafSettingsHtml(){
 return `<section class="card">
 <h3>সেটিংস</h3>
 <label>আরবি লেখার আকার
 <input id="mushafFont" type="range" min="18" max="30" value="${mushafFontSize}">
 </label>
 <button class="btn secondary" id="mushafClose">বন্ধ</button>
 </section>`;
}

function setMushafPage(n){
 const p=Number(n);
 if(!Number.isInteger(p)||p<1||p>610){
  toast('পৃষ্ঠা ১–৬১০ লিখুন');
  return;
 }
 mushafPage=p;
 mushafPanel='read';
 renderPage();
}

const oldBindPage=bindPage;

bindPage=function(){
 oldBindPage();

 if(currentPage!=='quran'||quranMode!=='mushaf'||!mushafLoaded)return;

 const on=(id,fn)=>{
  const e=$('#'+id);
  if(e)e.onclick=fn;
 };

 on('mushafMenu',()=>{
  mushafPanel='menu';
  renderPage();
 });

 on('mushafPrev',()=>setMushafPage(mushafPage-1));
 on('mushafNext',()=>setMushafPage(mushafPage+1));

 on('mushafBack',()=>{
  quranMode='library';
  renderPage();
 });

 on('mushafGo',()=>{
  setMushafPage($('#mushafPageInput').value);
 });

 on('mushafClose',()=>{
  mushafPanel='read';
  renderPage();
 });

 on('mushafBookmark',()=>{
  mushafBookmarks=mushafBookmarks.includes(mushafPage)
   ?mushafBookmarks.filter(p=>p!==mushafPage)
   :[...mushafBookmarks,mushafPage];

  localStorage.setItem(
   'ihMushafBookmarks',
   JSON.stringify(mushafBookmarks)
  );
  renderPage();
 });

 document.querySelectorAll('[data-mpanel]').forEach(b=>{
  b.onclick=()=>{
   mushafPanel=b.dataset.mpanel;
   renderPage();
  };
 });

 document.querySelectorAll('[data-mpage]').forEach(b=>{
  b.onclick=()=>setMushafPage(b.dataset.mpage);
 });

 const f=$('#mushafFont');
 if(f)f.oninput=()=>{
  mushafFontSize=Number(f.value);
  document.querySelectorAll('.mushaf-line').forEach(x=>{
   x.style.fontSize=mushafFontSize+'px';
  });
 };
};

(function(){
 const st=document.createElement('style');
 st.textContent="@font-face{font-family:IndopakMushaf;src:url('./assets/mushaf/indopak-nastaleeq.ttf') format('truetype');font-display:swap}";
 document.head.appendChild(st);
})();
})();
