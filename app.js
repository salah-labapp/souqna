/* سوقنا — سوق بيع وشراء عربي (نسخة ويب تعمل على الجهاز، بيانات محلية) */
const DB_KEY='souq_db_v2';
const CATS=['موبايلات','إلكترونيات','أثاث ومستلزمات','ملابس','سيارات وموتوسيكلات','أدوات ومعدات','خدمات','حيوانات','أخرى'];
const AREAS=['بني عبيد','ميت سويد','ميت فارس','دكرنس','المنصورة','طلخا','أخرى'];
const EMO={'موبايلات':'📱','إلكترونيات':'💻','أثاث ومستلزمات':'🛋️','ملابس':'👕','سيارات وموتوسيكلات':'🚗','أدوات ومعدات':'🔧','خدمات':'🛠️','حيوانات':'🐐','أخرى':'📦'};
const COL={'موبايلات':'#e0f2fe','إلكترونيات':'#ede9fe','أثاث ومستلزمات':'#fef3c7','ملابس':'#fce7f3','سيارات وموتوسيكلات':'#dbeafe','أدوات ومعدات':'#e7e5e4','خدمات':'#dcfce7','حيوانات':'#fef9c3','أخرى':'#f1f5f9'};

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>Number(n||0).toLocaleString('ar-EG')+' ج.م';
const uid=p=>p+'_'+Math.random().toString(36).slice(2,9);
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return 'h'+h.toString(16)};
function timeAgo(ts){const d=Math.floor((Date.now()-ts)/1000);
  if(d<60)return 'دلوقتي'; if(d<3600)return 'من '+Math.floor(d/60)+' دقيقة';
  if(d<86400)return 'من '+Math.floor(d/3600)+' ساعة'; if(d<604800)return 'من '+Math.floor(d/86400)+' يوم';
  return new Date(ts).toLocaleDateString('ar-EG',{day:'numeric',month:'short'});}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2200);}

/* ---------- data ---------- */
let db=null, ui={q:'',cat:'',area:'',cond:'',min:'',max:'',sort:'new'}, pendingImgs=[];

function save(){localStorage.setItem(DB_KEY,JSON.stringify(db));}
function load(){
  try{const raw=localStorage.getItem(DB_KEY);if(raw){db=JSON.parse(raw);return;}}catch(e){}
  db=seed();save();
}
function seed(){
  const now=Date.now(), H=hash('1234');
  const users=[
    {id:'u_admin',name:'إدارة سوقنا',phone:'01000000000',pass:H,role:'admin',area:'بني عبيد',at:now},
    {id:'u_s1',name:'أحمد الصياد',phone:'01111111111',pass:H,role:'user',area:'بني عبيد',at:now},
    {id:'u_s2',name:'منى عبد الله',phone:'01222222222',pass:H,role:'user',area:'ميت سويد',at:now},
    {id:'u_s3',name:'محل النور تك',phone:'01333333333',pass:H,role:'user',area:'بني عبيد',at:now}
  ];
  let ln=0;
  const L=(uid_,title,desc,price,cat,area,cond,ageH)=>({id:'l'+(++ln),uid:uid_,title,desc,price,cat,area,cond,
    imgs:[],emoji:EMO[cat]||'📦',color:COL[cat]||'#f1f5f9',status:'active',at:now-ageH*3600*1000,views:Math.floor(Math.random()*90)});
  const listings=[
    L('u_s1','موبايل سامسونج A54 مستعمل نضيف','استعمال سنة، البطارية كويسة، معاه الشاحن والكرتونة. الشاشة سليمة مفيش خدوش. البيع لظرف سفر.',8500,'موبايلات','بني عبيد','used',5),
    L('u_s3','آيفون 13 — 128 جيجا','جهاز استيراد بحالة الزيرو، فحص كامل، ضمان محلي 3 شهور من المحل.',21500,'موبايلات','بني عبيد','new',9),
    L('u_s2','لاب توب لينوفو i5 للطلبة','i5 الجيل العاشر، 8 رام، 256 SSD. شغال تمام وبطاريته بتقعد ساعتين.',7300,'إلكترونيات','ميت سويد','used',26),
    L('u_s1','تليفزيون توشيبا 43 بوصة','شغال ممتاز، الريموت موجود. البيع عشان شراء أكبر.',4200,'إلكترونيات','بني عبيد','used',50),
    L('u_s2','انتريه صالون 7 مقاعد','خشب زان قوي، القماش نظيف، معاه ترابيزة. استعمال بيت واحد.',9500,'أثاث ومستلزمات','ميت سويد','used',72),
    L('u_s1','غرفة نوم أطفال (سرير + دولاب)','لون أبيض، خشب موسكي، فيها بعض الخدوش البسيطة.',5200,'أثاث ومستلزمات','بني عبيد','used',96),
    L('u_s2','أطقم ملابس أطفال جديدة','مقاسات من 2 لـ 6 سنين، جديدة باللافتة، 5 قطع.',650,'ملابس','ميت سويد','new',14),
    L('u_s1','موتوسيكل حواوشي 150','موديل 2021، رخصة سارية، صيانة دورية، حالة ممتازة.',24000,'سيارات وموتوسيكلات','بني عبيد','used',30),
    L('u_s3','شاحن سريع 65W بمنفذين','أصلي بضمان، يشتغل مع كل الموبايلات الحديثة.',550,'إلكترونيات','بني عبيد','new',8),
    L('u_s1','مولد كهرباء 3 كيلو','استعمال خفيف، شغال بكفاءة، معاه كابل.',6800,'أدوات ومعدات','دكرنس','used',120),
    L('u_s2','دروس تقوية رياضيات إعدادي','مدرس خبرة 12 سنة، مجموعات صغيرة، بني عبيد.',300,'خدمات','بني عبيد','new',40),
    L('u_s1','جدي صغير للبيع','عمره 4 شهور، سليم وبياكل كويس.',2500,'حيوانات','ميت فارس','used',60)
  ];
  return {v:2,users,listings,chats:[],msgs:[],reports:[],favs:{},session:null};
}
function me(){return db.session?db.users.find(u=>u.id===db.session)||null:null;}
function userById(id){return db.users.find(u=>u.id===id);}
function listingById(id){return db.listings.find(l=>l.id===id);}
function myFavs(){const u=me();return u?(db.favs[u.id]||[]):[];}
function isFav(id){return myFavs().includes(id);}
function visibleListings(){return db.listings.filter(l=>l.status==='active');}


/* ---------- icons (SVG, no emoji dependency) ---------- */
const svg=(d,size=18,fill=false)=>`<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px">${d}</svg>`;
const P={
 search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
 user:'<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c0-3.8 3.4-5.6 7.5-5.6s7.5 1.8 7.5 5.6"/>',
 heart:'<path d="M12 20.5S4.5 16 4.5 10.6A3.9 3.9 0 0 1 12 8.3a3.9 3.9 0 0 1 7.5 2.3C19.5 16 12 20.5 12 20.5z"/>',
 chat:'<path d="M20 12c0 3.9-3.6 7-8 7-1 0-2-.2-2.9-.5L5 20l1.3-3.2C5.5 15.5 5 13.8 5 12c0-3.9 3.6-7 8-7s7 3.1 7 7z"/>',
 home:'<path d="M4 11l8-6.5 8 6.5v8.2a1 1 0 0 1-1 1h-4.5v-5.4h-5V20H5a1 1 0 0 1-1-1z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
 flag:'<path d="M6 21V4h9l-1 3.5L19 9l-5 1.5L15 14H6"/>',
 pin:'<path d="M12 21s6-5.3 6-10a6 6 0 1 0-12 0c0 4.7 6 10 6 10z"/><circle cx="12" cy="11" r="2.2"/>',
 shield:'<path d="M12 3l7 3v6c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
 lock:'<rect x="4.5" y="10" width="15" height="10" rx="2"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/>',
 box:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
 phone:'<rect x="7" y="3" width="10" height="18" rx="2.4"/><path d="M11 18h2"/>',
 laptop:'<rect x="4" y="5" width="16" height="10" rx="1.6"/><path d="M3 19h18"/>',
 sofa:'<path d="M4 12V9a2 2 0 0 1 4 0v3M16 12V9a2 2 0 0 1 4 0v3M4 12h16v5H4z"/><path d="M6 17v2M18 17v2"/>',
 shirt:'<path d="M9 3l3 2 3-2 4 3-2 3-1-.6V21H8V8.4L7 9 5 6z"/>',
 car:'<path d="M5 16v-3l2-5h10l2 5v3"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/><path d="M5 16h14"/>',
 tools:'<path d="M14.5 3.5a4 4 0 0 0 5 5L11 17l-4-4z"/><path d="M6 14l4 4-3 3-4-4z"/>',
 service:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"/><circle cx="12" cy="12" r="3"/>',
 animal:'<path d="M7 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/><path d="M6 20c0-4 2.7-7 6-7s6 3 6 7"/>',
 check:'<path d="M5 13l4 4L19 7"/>',
 trash:'<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>',
 eye:'<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/>'
};
const I={}; for(const k in P) I[k]=svg(P[k]);
I.heartFill=svg(P.heart,18,true);
I.empty=svg(P.search,44); I.chatBig=svg(P.chat,44); I.heartBig=svg(P.heart,44);
I.boxBig=svg(P.box,44); I.lockBig=svg(P.lock,44); I.userBig=svg(P.user,44);
const CATICON={'موبايلات':'phone','إلكترونيات':'laptop','أثاث ومستلزمات':'sofa','ملابس':'shirt','سيارات وموتوسيكلات':'car','أدوات ومعدات':'tools','خدمات':'service','حيوانات':'animal','أخرى':'box'};
const catIcon=(cat,size=44)=>svg(P[CATICON[cat]||'box'],size);

/* ---------- components ---------- */
function cardHTML(l){
  const seller=userById(l.uid)||{name:'مستخدم'};
  const img=l.imgs&&l.imgs.length?`<img src="${l.imgs[0]}" alt="${esc(l.title)}">`:`<span class="ci">${catIcon(l.cat)}</span>`;
  return `<a class="card" href="#/item/${l.id}">
    <div class="thumb" style="background:${l.color||'#f1f5f9'}">${img}
      <span class="tag ${l.cond==='new'?'new':'used'}">${l.cond==='new'?'جديد':'مستعمل'}</span>
      <button class="fav" data-act="fav" data-id="${l.id}" aria-label="المفضلة">${isFav(l.id)?I.heartFill:I.heart}</button>
    </div>
    <div class="body">
      <div class="title">${esc(l.title)}</div>
      <div class="price">${money(l.price)}</div>
      <div class="meta"><span>${I.pin} ${esc(l.area)}</span><span>· ${esc(seller.name)}</span></div>
    </div></a>`;
}
function chipsHTML(){
  const all=['',...CATS];
  return `<div class="chips">${all.map(c=>`<button class="chip ${ui.cat===c?'on':''}" data-act="chip" data-cat="${esc(c)}">${c?esc(c):'الكل'}</button>`).join('')}</div>`;
}
function filtered(){
  let out=visibleListings().slice();
  const q=ui.q.trim();
  if(q) out=out.filter(l=>(l.title+' '+l.desc+' '+l.cat+' '+l.area).includes(q));
  if(ui.cat) out=out.filter(l=>l.cat===ui.cat);
  if(ui.area) out=out.filter(l=>l.area===ui.area);
  if(ui.cond) out=out.filter(l=>l.cond===ui.cond);
  if(ui.min!=='') out=out.filter(l=>Number(l.price)>=Number(ui.min));
  if(ui.max!=='') out=out.filter(l=>Number(l.price)<=Number(ui.max));
  if(ui.sort==='cheap') out.sort((a,b)=>a.price-b.price);
  else if(ui.sort==='pricey') out.sort((a,b)=>b.price-a.price);
  else out.sort((a,b)=>b.at-a.at);
  return out;
}
function activeFilters(){
  let n=0; if(ui.area)n++; if(ui.cond)n++; if(ui.min!=='')n++; if(ui.max!=='')n++; if(ui.sort!=='new')n++; return n;
}

/* ---------- views ---------- */
function viewHome(){
  const list=filtered();
  const u=me();
  return `
  <div class="promo">
    <div>
      <div class="big">${u?'أهلاً '+esc(u.name.split(' ')[0])+' 👋':'بيع واشتري حاجتك من جيرانك'}</div>
      <div class="sm">انشر إعلانك ببلاش بصور، وكلّم البايع على طول — من غير عمولة ولا وسيط.</div>
    </div>
    <a class="badge" href="#/new">انشر مجانًا</a>
  </div>
  <div class="searchrow">
    <div class="search">🔍<input id="q" placeholder="بتدور على إيه؟ (موبايل، انتريه، موتوسيكل...)" value="${esc(ui.q)}"></div>
    <button class="filterbtn" data-act="filter">فلتر${activeFilters()?' ('+activeFilters()+')':''}</button>
  </div>
  ${chipsHTML()}
  <div class="section-title">إعلانات ${ui.cat?'— '+esc(ui.cat):''}<span class="count">${list.length}</span></div>
  ${list.length?`<div class="grid">${list.map(cardHTML).join('')}</div>`
   :`<div class="empty"><span class="big">${I.empty}</span>مفيش إعلانات بالفلتر ده.<br>جرّب تغيّر البحث أو الفلتر.</div>`}
  <div class="hint" style="margin-top:16px;text-align:center">البيانات محفوظة على الجهاز ده بس — مفيش سيرفر ولا فلوس.</div>`;
}

function viewItem(id){
  const l=listingById(id);
  if(!l||l.status!=='active') return `<div class="empty"><span class="big">${I.empty}</span>الإعلان ده مش موجود أو اتشال.</div>`;
  const seller=userById(l.uid)||{name:'مستخدم',area:l.area};
  const u=me(); const mine=u&&u.id===l.uid;
  const hero=l.imgs&&l.imgs.length?`<img src="${l.imgs[0]}" id="hero">`:`<span class="ci">${catIcon(l.cat,90)}</span>`;
  const thumbs=l.imgs&&l.imgs.length>1?`<div class="thumbs">${l.imgs.map((s,i)=>`<img src="${s}" data-act="thumb" data-src="${i}" class="${i===0?'on':''}">`).join('')}</div>`:'';
  return `<div class="detail">
    <a href="#/" class="hint" style="display:inline-block;margin-bottom:8px">← رجوع للسوق</a>
    <div class="hero" style="background:${l.color||'#e8efee'};border-radius:16px;overflow:hidden">${hero}</div>
    ${thumbs}
    <div style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;margin-top:12px">
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
        <span class="tag ${l.cond==='new'?'new':'used'}" style="position:static">${l.cond==='new'?'جديد':'مستعمل'}</span>
        <span class="pill">${catIcon(l.cat,16)} ${esc(l.cat)}</span>
        <span class="pill">${I.pin} ${esc(l.area)}</span>
      </div>
      <h2 style="margin:4px 0 6px;font-size:19px;line-height:1.4">${esc(l.title)}</h2>
      <div style="font-size:24px;font-weight:800;color:var(--teal-d);margin-bottom:10px">${money(l.price)}</div>
      <p style="white-space:pre-wrap;line-height:1.9;font-size:14.5px;color:#22302e;margin:0 0 12px">${esc(l.desc)}</p>
      <div class="hint">نُشر ${timeAgo(l.at)} · ${l.views||0} مشاهدة</div>
    </div>
    <div style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;margin-top:10px">
      <div style="display:flex;align-items:center;gap:10px">
        <div class="mark" style="width:40px;height:40px;border-radius:50%;background:var(--teal-l);color:var(--teal-d);display:grid;place-items:center;font-weight:800">${esc(seller.name.slice(0,1))}</div>
        <div><div class="t" style="font-weight:800">${esc(seller.name)}</div><div class="s hint">${esc(seller.area||l.area)} · عضو من ${new Date(seller.at||Date.now()).toLocaleDateString('ar-EG',{month:'long',year:'numeric'})}</div></div>
      </div>
    </div>
    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
      ${mine?`<button class="btn gray" style="flex:1" data-act="del-listing" data-id="${l.id}">احذف إعلاني</button>`
        :`<button class="btn" style="flex:2" data-act="chat-start" data-id="${l.id}">${I.chat} كلّم البايع</button>
          <button class="btn ghost" style="flex:1" data-act="fav" data-id="${l.id}">${isFav(l.id)?I.heartFill+' في المفضلة':I.heart+' المفضلة'}</button>`}
      <button class="btn danger" style="flex:1" data-act="report" data-id="${l.id}">${I.flag} إبلاغ</button>
    </div>
  </div>`;
}

function viewNew(){
  const u=me();
  if(!u) return authPromptHTML('عشان تنشر إعلان لازم تدخل بحسابك الأول (دقيقة واحدة).');
  return `<h2 class="section-title" style="margin-top:0">انشر إعلانك</h2>
  <form id="adForm" style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px">
    <div class="field"><label>صور الإعلان (لحد 5 صور)</label>
      <div class="imgs" id="imgsPreview">${pendingImgs.map((s,i)=>`<div style="position:relative"><img class="ph" src="${s}"><button type="button" data-act="rm-img" data-i="${i}" style="position:absolute;top:-6px;inset-inline-end:-6px;border:0;background:#111;color:#fff;border-radius:50%;width:22px;height:22px">×</button></div>`).join('')}
        <label class="add" for="imgsInput">${I.plus}</label>
      </div>
      <input id="imgsInput" type="file" accept="image/*" multiple class="hide">
      <div class="hint" style="margin-top:6px">الصور بتتصغّر أوتوماتيك وتتحفظ على الجهاز.</div>
    </div>
    <div class="field"><label>عنوان الإعلان</label><input id="f_title" maxlength="70" placeholder="مثال: موبايل سامسونج A54 مستعمل نضيف" required></div>
    <div class="row2">
      <div class="field"><label>القسم</label><select id="f_cat">${CATS.map(c=>`<option>${esc(c)}</option>`).join('')}</select></div>
      <div class="field"><label>الحالة</label><select id="f_cond"><option value="used">مستعمل</option><option value="new">جديد</option></select></div>
    </div>
    <div class="row2">
      <div class="field"><label>السعر (ج.م)</label><input id="f_price" type="number" min="0" step="1" placeholder="0" required></div>
      <div class="field"><label>المنطقة</label><select id="f_area">${AREAS.map(a=>`<option${a===(u.area||'بني عبيد')?' selected':''}>${esc(a)}</option>`).join('')}</select></div>
    </div>
    <div class="field"><label>تفاصيل الإعلان</label><textarea id="f_desc" placeholder="اكتب حالة الحاجة، سبب البيع، ورقم التواصل لو حبيت..." required></textarea></div>
    <button class="btn" type="submit">انشر الإعلان</button>
    <div class="hint" style="margin-top:8px">بالنشر أنت موافق إن الإعلان يظهر لكل الناس على الجهاز ده، وإنك مسؤول عن صحة الكلام.</div>
  </form>`;
}

function viewFav(){
  const u=me();
  if(!u) return authPromptHTML('سجّل دخولك عشان تحفظ إعلانات في المفضلة.');
  const list=myFavs().map(listingById).filter(l=>l&&l.status==='active');
  return `<h2 class="section-title" style="margin-top:0">المفضلة <span class="count">${list.length}</span></h2>
  ${list.length?`<div class="grid">${list.map(cardHTML).join('')}</div>`
   :`<div class="empty"><span class="big">${I.heartBig}</span>لسه مفيش حاجة في المفضلة.<br>دوس على القلب في أي إعلان يعجبك.</div>`}`;
}

function viewChats(){
  const u=me();
  if(!u) return authPromptHTML('سجّل دخولك عشان تشوف محادثاتك مع البايعين والمشترين.');
  const cs=db.chats.filter(c=>c.buyerId===u.id||c.sellerId===u.id)
    .map(c=>({c,msgs:db.msgs.filter(m=>m.chatId===c.id),l:listingById(c.listingId)}))
    .filter(x=>x.l).sort((a,b)=>{const la=a.msgs.length?a.msgs[a.msgs.length-1].at:a.c.at;const lb=b.msgs.length?b.msgs[b.msgs.length-1].at:b.c.at;return lb-la;});
  if(!cs.length) return `<h2 class="section-title" style="margin-top:0">محادثاتي</h2><div class="empty"><span class="big">${I.chatBig}</span>مفيش محادثات لسه.<br>افتح أي إعلان ودوس «كلّم البايع».</div>`;
  return `<h2 class="section-title" style="margin-top:0">محادثاتي <span class="count">${cs.length}</span></h2>
  ${cs.map(({c,msgs,l})=>{const other=userById(c.buyerId===u.id?c.sellerId:c.buyerId)||{name:'مستخدم'};
    const last=msgs[msgs.length-1];
    return `<a class="listrow" href="#/chat/${c.id}">
      <div class="thumb" style="width:52px;height:52px;border-radius:12px;background:${l.color};font-size:24px;flex:none">${catIcon(l.cat,24)}</div>
      <div style="flex:1;min-width:0">
        <div class="t">${esc(other.name)} <span class="hint">· ${esc(l.title.slice(0,26))}</span></div>
        <div class="s" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${last?esc(last.text):'ابدأ الكلام'}</div>
      </div>
      <div class="hint">${last?timeAgo(last.at):''}</div></a>`;}).join('')}`;
}

function viewChat(id){
  const u=me(); if(!u) return authPromptHTML('سجّل دخولك عشان تكلّم البايع.');
  const c=db.chats.find(x=>x.id===id); if(!c) return `<div class="empty">المحادثة مش موجودة.</div>`;
  const l=listingById(c.listingId); const other=userById(c.buyerId===u.id?c.sellerId:c.buyerId)||{name:'مستخدم'};
  const msgs=db.msgs.filter(m=>m.chatId===id).sort((a,b)=>a.at-b.at);
  return `<a href="#/chats" class="hint" style="display:inline-block;margin-bottom:8px">← كل المحادثات</a>
  <div style="background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px;display:flex;gap:10px;align-items:center">
    <div class="thumb" style="width:44px;height:44px;border-radius:10px;background:${l.color};font-size:22px;flex:none">${catIcon(l.cat,22)}</div>
    <div style="flex:1;min-width:0"><div style="font-weight:800;font-size:14px">${esc(other.name)}</div>
    <div class="hint" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(l.title)} · ${money(l.price)}</div></div>
    <a class="btn sm ghost" href="#/item/${l.id}">الإعلان</a>
  </div>
  <div class="chatbox">${msgs.map(m=>`<div class="msg ${m.fromId===u.id?'me':'them'}">${esc(m.text)}<span class="t">${new Date(m.at).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}</span></div>`).join('')||'<div class="hint" style="text-align:center;padding:20px">قول أهلاً 👋</div>'}</div>
  <form id="msgForm" class="chatinput" data-chat="${id}">
    <input id="msgInput" placeholder="اكتب رسالتك..." autocomplete="off" required>
    <button class="btn sm" type="submit">إرسال</button>
  </form>
  <div class="hint" style="margin-top:8px">المحادثة محفوظة على الجهاز ده. عشان تجرّب من ناحية التاني، سجّل خروج وادخل بحسابه.</div>`;
}

function viewMe(){
  const u=me();
  if(!u) return authPromptHTML('سجّل دخولك عشان تدير إعلاناتك.');
  const mine=db.listings.filter(l=>l.uid===u.id).sort((a,b)=>b.at-a.at);
  const reports=db.reports.filter(r=>r.byId===u.id);
  return `<h2 class="section-title" style="margin-top:0">حسابي</h2>
  <div style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;display:flex;gap:12px;align-items:center">
    <div class="mark" style="width:46px;height:46px;border-radius:50%;background:var(--teal);color:#fff;display:grid;place-items:center;font-weight:800;font-size:18px">${esc(u.name.slice(0,1))}</div>
    <div style="flex:1"><div style="font-weight:800">${esc(u.name)}</div><div class="hint">${esc(u.phone)} · ${esc(u.area||'')}${u.role==='admin'?' · إدارة':''}</div></div>
    <button class="btn sm gray" data-act="logout">خروج</button>
  </div>
  ${u.role==='admin'?`<a class="listrow" href="#/admin" style="margin-top:10px"><div style="flex:1"><div class="t">${I.shield} لوحة الإدارة</div><div class="s">الإبلاغات والإعلانات — ${db.reports.filter(r=>r.status==='open').length} بلاغ مفتوح</div></div><div>›</div></a>`:''}
  <div class="section-title">إعلاناتي <span class="count">${mine.length}</span></div>
  ${mine.length?mine.map(l=>`<div class="listrow">
      <div class="thumb" style="width:52px;height:52px;border-radius:12px;background:${l.color};font-size:24px;flex:none">${l.imgs&&l.imgs[0]?`<img src="${l.imgs[0]}" style="width:100%;height:100%;object-fit:cover">`:catIcon(l.cat,24)}</div>
      <div style="flex:1;min-width:0"><div class="t" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(l.title)}</div>
      <div class="s">${money(l.price)} · ${l.status==='active'?'ظاهر':'متشال'} · ${timeAgo(l.at)}</div></div>
      <a class="btn sm ghost" href="#/item/${l.id}">فتح</a>
      <button class="btn sm danger" data-act="del-listing" data-id="${l.id}">حذف</button>
    </div>`).join(''):`<div class="empty"><span class="big">${I.boxBig}</span>لسه منشرتش حاجة.<br><a href="#/new" style="color:var(--teal);font-weight:800">انشر أول إعلان</a></div>`}
  <div class="section-title">بلاغاتي <span class="count">${reports.length}</span></div>
  ${reports.length?reports.map(r=>{const l=listingById(r.listingId);return `<div class="listrow"><div style="flex:1"><div class="t">${esc(l?l.title:'إعلان محذوف')}</div><div class="s">${esc(r.reason)} · ${r.status==='open'?'قيد المراجعة':'اتشاف'}</div></div></div>`}).join(''):'<div class="hint">مفيش بلاغات.</div>'}`;
}

function viewAdmin(){
  const u=me();
  if(!u||u.role!=='admin') return `<div class="empty"><span class="big">${I.lockBig}</span>الصفحة دي للإدارة بس.</div>`;
  const open=db.reports.filter(r=>r.status==='open');
  const all=db.listings.slice().sort((a,b)=>b.at-a.at);
  return `<h2 class="section-title" style="margin-top:0">لوحة الإدارة</h2>
  <div class="tabs"><button class="on">البلاغات (${open.length})</button></div>
  ${open.length?open.map(r=>{const l=listingById(r.listingId);return `<div class="listrow" style="align-items:flex-start">
    <div style="flex:1"><div class="t">${I.flag} ${esc(l?l.title:'إعلان محذوف')}</div>
    <div class="s">السبب: ${esc(r.reason)}${r.note?' — '+esc(r.note):''}</div>
    <div class="s">من: ${esc((userById(r.byId)||{name:'مستخدم'}).name)} · ${timeAgo(r.at)}</div></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">
      ${l?`<button class="btn sm danger" data-act="admin-hide" data-id="${l.id}" data-r="${r.id}">شيل الإعلان</button>`:''}
      <button class="btn sm gray" data-act="admin-close" data-r="${r.id}">تجاهل</button>
    </div></div>`}).join(''):'<div class="hint">مفيش بلاغات مفتوحة 👌</div>'}
  <div class="section-title">كل الإعلانات <span class="count">${all.length}</span></div>
  ${all.map(l=>`<div class="listrow"><div style="flex:1"><div class="t" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(l.title)}</div>
    <div class="s">${money(l.price)} · ${esc((userById(l.uid)||{name:'?'}).name)} · ${l.status==='active'?'ظاهر':'متشال'}</div></div>
    ${l.status==='active'?`<button class="btn sm gray" data-act="admin-hide" data-id="${l.id}">شيل</button>`:`<button class="btn sm ghost" data-act="admin-show" data-id="${l.id}">رجّع</button>`}
  </div>`).join('')}`;
}

function authPromptHTML(msg){
  return `<div class="empty"><span class="big">${I.lockBig}</span>${esc(msg)}</div>
  <div style="max-width:420px;margin:0 auto">
    <a class="btn" href="#/login" style="display:block;text-align:center;margin-bottom:8px">دخول</a>
    <a class="btn ghost" href="#/signup" style="display:block;text-align:center">حساب جديد</a>
  </div>`;
}

function viewAuth(mode){
  const login=mode==='login';
  return `<h2 class="section-title" style="margin-top:0">${login?'تسجيل الدخول':'حساب جديد'}</h2>
  <form id="authForm" data-mode="${mode}" style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;max-width:460px;margin:0 auto">
    ${login?'':`<div class="field"><label>الاسم</label><input id="a_name" placeholder="اسمك اللي هيظهر في الإعلانات" required></div>`}
    <div class="field"><label>رقم الموبايل</label><input id="a_phone" inputmode="numeric" placeholder="01xxxxxxxxx" required></div>
    <div class="field"><label>كلمة السر</label><input id="a_pass" type="password" placeholder="••••" required></div>
    ${login?'':`<div class="field"><label>منطقتك</label><select id="a_area">${AREAS.map(a=>`<option>${esc(a)}</option>`).join('')}</select></div>`}
    <button class="btn" type="submit">${login?'دخول':'إنشاء الحساب'}</button>
    <div style="text-align:center;margin-top:10px">
      <a class="hint" href="#/${login?'signup':'login'}" style="color:var(--teal);font-weight:700">${login?'معنديش حساب — أعمل واحد':'عندي حساب — أدخل'}</a>
    </div>
    ${login?`<div class="hint" style="margin-top:12px;border-top:1px dashed var(--line);padding-top:10px">
      حسابات تجربة (كلمة السر 1234):<br>
      إدارة: 01000000000<br>بايع: 01111111111 · 01222222222<br>مشتري: اعمل حساب جديد بأي رقم.</div>`:''}
  </form>`;
}

/* ---------- sheets ---------- */
function closeSheet(){$('#sheetRoot').innerHTML='';}
function openSheet(html){
  $('#sheetRoot').innerHTML=`<div class="sheet" data-act="sheet-bg"><div class="panel">${html}</div></div>`;
}
function filterSheet(){
  openSheet(`<h3>فلتر الإعلانات</h3>
  <div class="row2">
    <div class="field"><label>المنطقة</label><select id="s_area"><option value="">كل المناطق</option>${AREAS.map(a=>`<option${ui.area===a?' selected':''}>${esc(a)}</option>`).join('')}</select></div>
    <div class="field"><label>الحالة</label><select id="s_cond"><option value="">الكل</option><option value="new"${ui.cond==='new'?' selected':''}>جديد</option><option value="used"${ui.cond==='used'?' selected':''}>مستعمل</option></select></div>
  </div>
  <div class="row2">
    <div class="field"><label>السعر من</label><input id="s_min" type="number" min="0" value="${ui.min}"></div>
    <div class="field"><label>السعر لـ</label><input id="s_max" type="number" min="0" value="${ui.max}"></div>
  </div>
  <div class="field"><label>الترتيب</label><select id="s_sort">
    <option value="new"${ui.sort==='new'?' selected':''}>الأحدث</option>
    <option value="cheap"${ui.sort==='cheap'?' selected':''}>الأرخص الأول</option>
    <option value="pricey"${ui.sort==='pricey'?' selected':''}>الأغلى الأول</option></select></div>
  <div style="display:flex;gap:8px">
    <button class="btn" data-act="apply-filter">اعرض النتايج</button>
    <button class="btn gray" style="flex:0 0 120px" data-act="reset-filter">مسح</button>
  </div>`);
}
function reportSheet(id){
  const reasons=['إعلان مكرر','سعر وهمي أو نصب','صور مش للسلعة','محتوى غير لائق','سلعة ممنوعة','حاجة تانية'];
  openSheet(`<h3>${I.flag} إبلاغ عن الإعلان</h3>
  <div class="hint" style="margin-bottom:10px">قولنا المشكلة فين وهنراجعها.</div>
  <form id="reportForm" data-id="${id}">
    <div class="field"><label>السبب</label><select id="r_reason">${reasons.map(r=>`<option>${esc(r)}</option>`).join('')}</select></div>
    <div class="field"><label>تفاصيل (اختياري)</label><textarea id="r_note" placeholder="اكتب اللي شوفته..."></textarea></div>
    <button class="btn" type="submit">ابعت البلاغ</button>
    <button class="btn gray" type="button" data-act="close-sheet" style="margin-top:8px">إلغاء</button>
  </form>`);
}

/* ---------- router ---------- */
function route(){
  const h=location.hash||'#/';
  const p=h.replace(/^#\/?/,'').split('/');
  const app=$('#app');
  let html='';
  if(p[0]==='' ) html=viewHome();
  else if(p[0]==='item') html=viewItem(p[1]);
  else if(p[0]==='new') html=viewNew();
  else if(p[0]==='fav') html=viewFav();
  else if(p[0]==='chats') html=viewChats();
  else if(p[0]==='chat') html=viewChat(p[1]);
  else if(p[0]==='me') html=viewMe();
  else if(p[0]==='admin') html=viewAdmin();
  else if(p[0]==='login') html=viewAuth('login');
  else if(p[0]==='signup') html=viewAuth('signup');
  else html=viewHome();
  app.innerHTML=html;
  // nav highlight
  const navKey={home:'',fav:'fav',new:'new',chats:'chats',me:'me'}[p[0]||'home']??'';
  document.querySelectorAll('.nav a').forEach(a=>{
    const k=a.getAttribute('data-nav');
    a.classList.toggle('on',(k==='home'&&p[0]==='')||k===p[0]);
  });
  if(p[0]==='item'&&p[1]){const l=listingById(p[1]); if(l){l.views=(l.views||0)+1; save();}}
  window.scrollTo(0,0);
  if(p[0]===''||p[0]==='item'){const q=$('#q'); if(q&&ui.q){q.value=ui.q;}}
}

/* ---------- auth ---------- */
function doAuth(mode,fd){
  const phone=String(fd.phone||'').replace(/\s/g,'');
  const pass=String(fd.pass||'');
  if(!/^01\d{9}$/.test(phone)){toast('رقم الموبايل لازم يبدأ بـ 01 ويكون 11 رقم');return;}
  if(pass.length<4){toast('كلمة السر 4 حروف على الأقل');return;}
  const existing=db.users.find(u=>u.phone===phone);
  if(mode==='signup'){
    if(existing){toast('الرقم ده مسجل قبل كده — جرّب تدخل');return;}
    if(!fd.name||fd.name.trim().length<3){toast('اكتب اسمك');return;}
    const u={id:uid('u'),name:fd.name.trim(),phone,pass:hash(pass),role:'user',area:fd.area||'بني عبيد',at:Date.now()};
    db.users.push(u);db.session=u.id;save();toast('أهلاً بيك يا '+u.name.split(' ')[0]+' 🎉');
  }else{
    if(!existing||existing.pass!==hash(pass)){toast('الرقم أو كلمة السر غلط');return;}
    db.session=existing.id;save();toast('أهلاً بيك تاني 👋');
  }
  location.hash='#/';
}

/* ---------- chat ---------- */
function startChat(listingId){
  const u=me(); if(!u){location.hash='#/login';return;}
  const l=listingById(listingId); if(!l)return;
  if(l.uid===u.id){toast('ده إعلانك إنت 🙂');return;}
  let c=db.chats.find(x=>x.listingId===listingId&&x.buyerId===u.id);
  if(!c){c={id:uid('c'),listingId,buyerId:u.id,sellerId:l.uid,at:Date.now()};db.chats.push(c);save();}
  location.hash='#/chat/'+c.id;
}

/* ---------- images ---------- */
function shrink(file){
  return new Promise(res=>{
    const fr=new FileReader();
    fr.onload=()=>{const img=new Image();
      img.onload=()=>{
        const max=900, sc=Math.min(1,max/Math.max(img.width,img.height));
        const cv=document.createElement('canvas');
        cv.width=Math.round(img.width*sc);cv.height=Math.round(img.height*sc);
        cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
        res(cv.toDataURL('image/jpeg',0.72));
      };
      img.onerror=()=>res(null); img.src=fr.result;
    };
    fr.onerror=()=>res(null); fr.readAsDataURL(file);
  });
}

/* ---------- events ---------- */
document.addEventListener('click',async e=>{
  const el=e.target.closest('[data-act]');
  if(!el) return;
  const act=el.getAttribute('data-act');
  if(act==='sheet-bg'){ if(e.target===el) closeSheet(); return; }
  if(act==='close-sheet'){closeSheet();return;}
  if(act==='filter'){filterSheet();return;}
  if(act==='apply-filter'){
    ui.area=$('#s_area').value; ui.cond=$('#s_cond').value;
    ui.min=$('#s_min').value; ui.max=$('#s_max').value; ui.sort=$('#s_sort').value;
    closeSheet(); route(); return;
  }
  if(act==='reset-filter'){ui.area='';ui.cond='';ui.min='';ui.max='';ui.sort='new';closeSheet();route();return;}
  if(act==='chip'){ ui.cat=el.getAttribute('data-cat')||''; route(); return; }
  if(act==='fav'){
    const u=me(); if(!u){location.hash='#/login';return;}
    const id=el.getAttribute('data-id');
    const arr=db.favs[u.id]||(db.favs[u.id]=[]);
    const i=arr.indexOf(id);
    if(i>=0){arr.splice(i,1);toast('اتشال من المفضلة');}else{arr.push(id);toast('اتحفظ في المفضلة ❤️');}
    save(); route(); return;
  }
  if(act==='chat-start'){ startChat(el.getAttribute('data-id')); return; }
  if(act==='report'){ reportSheet(el.getAttribute('data-id')); return; }
  if(act==='thumb'){ const i=Number(el.getAttribute('data-src'));
    const l=listingById((location.hash.split('/')[2]||''));
    if(l&&l.imgs&&l.imgs[i]){ const hero=$('#hero'); if(hero) hero.src=l.imgs[i];
      document.querySelectorAll('.thumbs img').forEach(x=>x.classList.remove('on')); el.classList.add('on'); }
    return; }
  if(act==='del-listing'){
    const id=el.getAttribute('data-id'); const l=listingById(id);
    if(!l)return; if(!confirm('متأكد تحذف الإعلان؟ الخطوة دي مش هترجع.'))return;
    l.status='deleted'; save(); toast('الإعلان اتحذف'); location.hash='#/me'; route(); return;
  }
  if(act==='logout'){ db.session=null; save(); toast('خروجت'); location.hash='#/'; route(); return; }
  if(act==='go-account'){ location.hash=me()?'#/me':'#/login'; return; }
  if(act==='search-focus'){ const q=$('#q'); if(q){q.focus();q.scrollIntoView({block:'center'});} return; }
  if(act==='rm-img'){ const i=Number(el.getAttribute('data-i')); pendingImgs.splice(i,1); route(); return; }
  if(act==='admin-hide'){
    const id=el.getAttribute('data-id'), r=el.getAttribute('data-r');
    const l=listingById(id); if(l){l.status='hidden';}
    if(r){const rp=db.reports.find(x=>x.id===r); if(rp)rp.status='closed';}
    save(); toast('الإعلان اتشال'); route(); return;
  }
  if(act==='admin-show'){ const l=listingById(el.getAttribute('data-id')); if(l){l.status='active';save();toast('رجّع الإعلان');route();} return; }
  if(act==='admin-close'){ const rp=db.reports.find(x=>x.id===el.getAttribute('data-r')); if(rp){rp.status='closed';save();toast('اتقفل البلاغ');route();} return; }
});

document.addEventListener('input',e=>{
  if(e.target.id==='q'){ ui.q=e.target.value; clearTimeout(window._qh);
    window._qh=setTimeout(()=>{ const v=ui.q; route(); const q=$('#q'); if(q){q.focus();q.value=v;q.setSelectionRange(v.length,v.length);} },260); }
});

document.addEventListener('change',async e=>{
  if(e.target.id==='imgsInput'){
    const files=[...e.target.files].slice(0,5-pendingImgs.length);
    for(const f of files){ const s=await shrink(f); if(s) pendingImgs.push(s); }
    route(); return;
  }
});

document.addEventListener('submit',e=>{
  const f=e.target;
  if(f.id==='authForm'){
    e.preventDefault();
    doAuth(f.getAttribute('data-mode'),{
      name:f.querySelector('#a_name')?.value,
      phone:f.querySelector('#a_phone').value,
      pass:f.querySelector('#a_pass').value,
      area:f.querySelector('#a_area')?.value
    });
    return;
  }
  if(f.id==='adForm'){
    e.preventDefault();
    const u=me(); if(!u){location.hash='#/login';return;}
    const title=$('#f_title').value.trim(), price=Number($('#f_price').value), desc=$('#f_desc').value.trim();
    if(title.length<5){toast('العنوان قصير — اكتب 5 حروف على الأقل');return;}
    if(!(price>=0)){toast('اكتب سعر صحيح');return;}
    if(desc.length<10){toast('اكتب تفاصيل أكتر عن الحاجة');return;}
    const cat=$('#f_cat').value;
    db.listings.unshift({id:uid('l'),uid:u.id,title,desc,price,cat,area:$('#f_area').value,cond:$('#f_cond').value,
      imgs:pendingImgs.slice(),emoji:EMO[cat]||'📦',color:COL[cat]||'#f1f5f9',status:'active',at:Date.now(),views:0});
    pendingImgs=[]; save(); toast('إعلانك اتنشر ✅'); location.hash='#/me'; return;
  }
  if(f.id==='reportForm'){
    e.preventDefault();
    const u=me(); if(!u){location.hash='#/login';return;}
    db.reports.unshift({id:uid('r'),listingId:f.getAttribute('data-id'),byId:u.id,
      reason:$('#r_reason').value,note:$('#r_note').value.trim(),status:'open',at:Date.now()});
    save(); closeSheet(); toast('وصلنا البلاغ — شكرًا 🙏'); return;
  }
  if(f.id==='msgForm'){
    e.preventDefault();
    const u=me(); if(!u){location.hash='#/login';return;}
    const input=$('#msgInput'); const text=input.value.trim(); if(!text)return;
    const chatId=f.getAttribute('data-chat');
    db.msgs.push({id:uid('m'),chatId,fromId:u.id,text,at:Date.now()});
    save(); route(); const ni=$('#msgInput'); if(ni){ni.focus();} window.scrollTo(0,document.body.scrollHeight);
    return;
  }
});

window.addEventListener('hashchange',route);
document.addEventListener('DOMContentLoaded',()=>{
  load();
  route();
  if('serviceWorker' in navigator && location.protocol.startsWith('http')){
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  }
});
