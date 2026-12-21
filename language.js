// Source strings are Turkish. Historical names, weapon names and Akçe are proper nouns.
const languageUI=(()=>{
 const en={
  "Başla":"Start","Diğer Oyunlar":"More games","YÜKLENİYOR":"LOADING","Yükleniyor…":"Loading…",
  "Savaş kontrollerini gizle":"Hide battle controls","Harita görünümü":"Map overview","Sefer":"Campaign","Türk tarihi":"Turkish history","Orhun’dan Dumlupınar’a":"From Orhun to Dumlupınar",
  "Devam":"Continue","Yeni Oyun":"New game","Yeni oyun":"New game","Talim":"Training","Talim kilitli":"Training locked",
  "Yeni cephe · Yakında":"New front · Coming soon","Yeni oyun başlatılsın mı?":"Start a new game?",
  "Mevcut sefere dönemezsin. İlk bölümden başlayacaksın.":"You’ll start at mission one. You won’t be able to return to this campaign.",
  "Yeni kayıt açılamadı":"Could not start a new save","Vazgeç":"Cancel","Ayarlar":"Settings","Künye":"Credits",
  "Gizlilik":"Privacy","Geri dön":"Back","Yeni düşman":"New enemy","Hazine":"Treasury",
  "Market":"Shop","Bronz kaplama":"Bronze finish","Tüm kuleler · Bu sefer":"All towers · This campaign",
  "Reklamsız oyun":"Ad-free play","Web sürümü zaten reklamsız":"Web version is already ad-free","Yakında":"Coming soon",
  "Çıkar":"Remove","Kuşan":"Equip",
  "Her zaferde Akçe kazanırsın. Aynı cepheyi tekrar oynayabilirsin.":"Earn Akçe for each victory. Replay missions to earn more.",
  "İlerleme ve ses ayarların bu tarayıcıda saklanır.":"Progress and audio settings are saved in this browser.",
  "Rehber":"Guide","Silahlar":"Weapons","Genel":"General","Yükseltmeler":"Upgrades","Düşmanlar":"Enemies",
  "Cepheler":"Missions","Haritalar yükleniyor…":"Loading maps…","Görsel ·":"Art ·","Çık":"Exit",
  "Cepheyi baştan başlat?":"Restart mission?",
  "Bu cephedeki mevcut tur silinecek. Kazandığın yıldızlar korunacak.":"This run will be lost. You’ll keep the stars you’ve earned.",
  "Baştan başla":"Restart","Tamam":"OK","Geri":"Back","Ana ekran":"Home","Başlangıç ekranı":"Title screen",
  "Kapat":"Close","Ana menü":"Main menu","Oyuna dön":"Resume","Harita":"Map","Savunma haritası":"Battlefield",
  "Seçili cephenin haritası":"Mission map","Ses":"Sound","Müzik":"Music","Ses seviyesi":"Sound volume","Müzik seviyesi":"Music volume",
  "Ses açık":"Sound on","Ses kapalı":"Sound off","Müzik açık":"Music on","Müzik kapalı":"Music off",
  "Tam ekran":"Full screen","Tam ekrandan çık":"Exit full screen",
  "Tam ekrandan çıkmak için tarayıcının çıkış düğmesini kullan.":"Use your browser’s exit button to leave full screen.",
  "Oyun zaten uygulama görünümünde açık.":"The game is already running in app mode.",
  "Safari’de Paylaş → Ana Ekrana Ekle’yi seç. Web Uygulaması Olarak Aç’ı etkinleştirip oyunu ana ekrandan başlat.":"In Safari, tap Share → Add to Home Screen. Enable Open as Web App, then launch the game from your home screen.",
  "Tarayıcı tam ekrana izin vermedi. Bağlantıyı doğrudan tarayıcıda açıp yeniden dene.":"Full screen was blocked. Open the link directly in your browser and try again.",
  "Görev":"Mission","En yüksek ödül":"Max reward","Kazanılan yıldız":"Stars earned",
  "Kül Tigin Yazıtı":"Kül Tigin Inscription","Talas Muharebesi":"Battle of Talas","Tuğrul ve Çağrı Bey":"Tuğrul and Çağrı Bey",
  "Ani’nin Fethi":"Conquest of Ani","İznik Kuşatması":"Siege of İznik","Otlukbeli Muharebesi":"Battle of Otlukbeli",
  "Büyük Taarruz":"Great Offensive","Silah yatırımı":"Weapon spend","Yükselt":"Upgrade","Savun":"Defend",
  "Birlikler":"Units","Piyade":"Infantry","Motorlu":"Vehicles","Zırhlı":"Armor","Hava":"Air","Komutanlar":"Commanders",
  "Lejyoner":"Legionary","Katafrakt":"Cataphract","Kızıl Er":"Red Guard","Varyag":"Varangian","Zeplin":"Zeppelin",
  "Keşif Arabası":"Scout Car","İkmal Kamyonu":"Supply Truck","Zırhlı Kamyon":"Armored Truck",
  "Kalabalık gruplar hâlinde ilerler. Yıldırım seri atışla etkilidir.":"Advances in large groups. Counter with Yıldırım’s rapid fire.",
  "Hızlıdır. Alan hasarından kaçar.":"Fast enough to evade splash damage.",
  "Zırhını Fatih deler.":"Fatih can pierce its armor.",
  "Dayanıklı piyade. Kaleye ulaşırsa 2 can götürür.":"Tough infantry. Costs 2 lives if it reaches your base.",
  "Her üç saniyede bir kısa bir hız patlaması yapar.":"Gains a short speed boost every 3 seconds.",
  "Canının %35’i kadar ek kalkanla başlar.":"Starts with a shield worth 35% of its health.",
  "Hasar aldıktan sonra saniyede azami canının %3’ünü yeniler.":"Regenerates 3% of maximum health per second after taking damage.",
  "Tuna yavaşlatamaz. Altay durdurur.":"Immune to Tuna’s slow. Altay can freeze it.",
  "Yakınındaki birliklere kalkan verir.":"Shields nearby units.",
  "Yakındaki bir kuleyi 2 sn susturur.":"Disables a nearby tower for 2 seconds.",
  "Yenilince iki Stradiot çıkar.":"Releases two Stradiots when defeated.",
  "Her virajdan sonra kısa süreliğine %35 hızlanır.":"Briefly gains 35% speed after each turn.",
  "Hızlı ve hafif. Tuna ile yavaşlat.":"Fast and light. Slow it with Tuna.",
  "Motorlu konvoyun ikmal aracı.":"Carries supplies for the convoy.",
  "Motorlu birliğin en dayanıklı aracı.":"The toughest vehicle in the convoy.",
  "Darphane":"Mint","Başlangıç altını":"Starting gold","Kule hasarı":"Tower damage","Ek menzil":"Extra range",
  "Atış hızı":"Fire rate","Kırılan her sandıktan 4 ek altın":"4 extra gold per chest","Erken çağrıya 10 ek altın":"10 extra gold for early waves",
  "Tam canlı hedefe ilk vuruş %30 güçlü":"30% more damage against targets at full health",
  "Son %25 canda vuruşlar %30 güçlü":"30% more damage against targets at 25% health or less",
  "Fatih patlaması havayı da vurur":"Fatih’s blast hits air units too","Yıldırım zırhlılara tam hasar verir":"Yıldırım deals full damage to armor",
  "Altay sürerken %25 ek kule hasarı":"25% more tower damage during Altay",
  "Altay bitince yerde 2 sn %50 yavaşlama":"Ground units move 50% slower for 2 seconds after Altay",
  "Altay bekleme süresi":"Altay cooldown","Hasar":"Damage","Menzil":"Range","Seri aralığı":"Burst interval",
  "Yavaşlatma":"Slow","Patlama yarıçapı":"Blast radius","Roket hızı":"Rocket speed","Özel etki":"Special effect",
  "Saniyede hasar":"Damage per second","Rütbe kilitli":"Rank locked","Rütbe":"Rank","Kilitli":"Locked","Takılı":"Equipped","Açık":"Unlocked",
  "Refleks nişangâh":"Reflex sight","Şarjör":"Magazine","Soğutmalı namlu":"Cooled barrel",
  "Kristal mercek":"Crystal lens","Enerji hücresi":"Power cell","Çift buz namlusu":"Twin ice barrels",
  "Top dürbünü":"Gun sight","Yükleyici":"Loader","Şarapnel namlusu":"Shrapnel barrel",
  "Güdüm radarı":"Guidance radar","Besleme ünitesi":"Feed unit","Füze kızağı":"Launch rail",
  "Üçlü seri atış":"Three-round burst","Yavaşlamamış düşmana buz atar":"Fires ice at units not yet slowed",
  "Patlayan kor küresi":"Explosive fireball","İki hedefe roket":"Rockets for two targets",
  "Hedef önceliği":"Target priority","İlk":"First","En güçlü":"Strongest","En yakın":"Nearest",
  "Etkili silah":"Effective weapon","Güçlü":"Strong","Zayıf":"Weak","Normal hasar":"Normal damage",
  "Kalkan":"Shield","Sessiz":"Disabled","Sat":"Sell","Maksimum":"Max","Birlik":"Unit",
  "Önce dalgayı başlat":"Start a wave first","Menzil dışında":"Out of range","Önce kule kur":"Build a tower first",
  "Lav soğuyunca kurabilirsin":"Wait for the lava to cool","Lav":"Lava","Kalan":"Remaining","Kalan düşman":"Enemies left",
  "Duraklat":"Pause","Duraklatıldı":"Paused","Devam et":"Resume","Sefer haritası":"Campaign map",
  "Cephe korundu!":"Front secured!","Kale düştü":"Fortress lost","Tekrar oyna":"Retry","Oyun bitti":"Game over",
  "Kaydedilemedi":"Save failed","Yükseltme kaydedilemedi.":"Upgrade could not be saved.",
  "Tarayıcıda kayıt yapılamıyor":"Browser storage unavailable","Görseller yüklenemedi.":"Could not load artwork.",
  "Yaylım, en yoğun düşman grubuna üç atış":"Barrage, fire three shells at the largest group",
  "Yaylım’a dokun. Kalabalık grubu vur.":"Tap Barrage to strike the largest group.",
  "Altay, birlikleri 3 saniye durdur":"Altay, freeze units for 3 seconds",
  "Preveze fırtınası · Menzil %15 azalır":"Preveze storm · 15% less range",
  "Plevne ateşi · İşaretli yuva 6 sn kapanır":"Plevne fire · Marked site disabled for 6 seconds",
  "Aziziye ayazı · Kara birlikleri %15 hızlanır":"Aziziye frost · Ground units move 15% faster",
  "Çift giriş · Oku izle":"Two entrances · Follow the arrow","Giriş değişti":"Entrance changed",
  "Altın için işaretli sandığa dokun":"Tap the marked chest for gold","Altay · Birlikleri durdur":"Altay · Freeze units",
  "Yol kenarında boş bir kareye dokun.":"Tap an empty tile by the road.",
  "Yıldızlı kareye dokun. Hasar %20 artar.":"Tap the star tile for 20% more damage.",
  "Aynı kareye tekrar dokun.":"Tap the same tile again.",
  "Menzili görmek için Yıldırım’a dokun.":"Tap Yıldırım to see its range.",
  "Kurmak için Yıldırım’a tekrar dokun.":"Tap Yıldırım again to build.",
  "Haritayı sürükle veya mini haritaya dokun.":"Drag the map or tap the mini-map.",
  "İlk dalgayı başlat.":"Start the first wave.",
  "Altın için işaretli sandığa dokun.":"Tap the marked chest for gold.",
  "Altay’a dokun. Düşmanlar 3 sn donar.":"Tap Altay to freeze enemies for 3s.",
  "İki giriş var. Ok, saldırı yönünü gösterir.":"Two entrances. Watch the arrow.",
  "Giriş değişti. Yeni oku takip et.":"New entrance. Follow the arrow.",
  "Yeşil oka dokunarak kuleyi yükselt.":"Tap the green arrow to upgrade.",
  "Rütbeyi Silahlar sekmesinde aç.":"Unlock the rank in Weapons.",
  "Tuna yavaşlatır. Viraja yakın kur.":"Tuna slows enemies. Build near a bend.",
  "Fatih toplu düşmanları vurur.":"Fatih deals splash damage to groups.",
  "Barbaros iki ayrı hedefe füze atar.":"Barbaros fires at two separate targets.",
  "Yıldız harcamak için karta dokun.":"Tap a card to spend stars.",
  "Parçayı seç, Akçe ile tak.":"Choose a part and spend Akçe to fit it.",
  "Atla":"Skip",
  "Yıldız için bir görev tamamla.":"Finish a mission to earn stars.",
  "Akçe için bir görev tamamla.":"Finish a mission to earn Akçe.",
  "Eğitimi atla":"Skip tutorial",
  "Dalga":"Wave","dalga":"waves","altın":"gold","ek altın":"bonus gold","can":"HP","sonraki":"next","açıldı":"unlocked",
  "kilitli":"locked","açık":"unlocked","tam seviye":"max level","seç":"select","En fazla":"Up to","gelişimi":"upgrades",
  "yıldız kullanılabilir":"stars available","yıldız harcandı":"stars spent","yıldız":"stars","saniye":"seconds","sn":"s"
 };
 // Prefer complete phrases to individual words in compound labels.
 const keys=Object.keys(en).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^$()|[\]{}\\]/g,'\\$&'));
 const phrases=new RegExp('(^|[^\\p{L}])('+keys.join('|')+')(?!\\p{L})','gu');
 function english(text){
  if(Object.hasOwn(en,text))return en[text];
  if(!/[a-zA-ZÇçĞğİıÖöŞşÜü%]/.test(text))return text;
  return text.replace(/(\d+)\. görev açıldı/g,'Mission $1 unlocked')
   .replace(/(\d+)\. bölümde açılır/g,'Unlocks in mission $1')
   .replace(/(\d+)\. bölüm/g,'Mission $1')
   .replace(/(\d+)\. dalgaya (\d+) saniye kaldı, şimdi başlat/g,'Wave $1 in $2 seconds, start now')
   .replace(/(\d+)\. dalgayı başlat/g,'Start wave $1')
   .replace(/(\d+)\. dalga/g,'Wave $1')
   .replace(/(\d+) altın daha gerekiyor/g,'Need $1 more gold')
   .replace(/Sonraki dalgayı erken çağır, /g,'Call the next wave early, ')
   .replace(/Yaylım, (\d+) saniye sonra hazır/g,'Barrage ready in $1 seconds')
   .replace(/Altay, (\d+) saniye sonra hazır/g,'Altay ready in $1 seconds')
   .replace(/%(\d+(?:[.,]\d+)?)/g,'$1%')
   .replace(phrases,(_,prefix,key)=>prefix+en[key])
 }
 let language='tr';
 const original=new WeakMap();
 const attributes=['title','aria-label','alt','placeholder'];
 // Remember the source alongside the exact value we displayed. An updated label
 // from the game takes precedence over an older translation of the same node.
 function localize(node,key){
  const value=key?node.getAttribute(key):node.data;
  if(!value)return;
  const fields=original.get(node),last=fields?.[key];
  const source=last?.shown===value?last.source:value;
  const shown=language==='en'?(node.parentElement?.id==='dismiss'&&source==='Devam'?'Resume':english(source)):source;
  if(shown===value)return;
  if(language==='en'){
   const saved=fields||{};
   saved[key]={source,shown};
   if(!fields)original.set(node,saved)
  }else if(fields)delete fields[key];
  if(key)node.setAttribute(key,shown);else node.data=shown
 }
 function visit(node){
  if(node.nodeType===3){localize(node,'');return}
  if(node.nodeType!==1||node.matches('script,style,svg,.languageChoice'))return;
  for(const key of attributes)if(node.hasAttribute(key))localize(node,key);
  for(let child=node.firstChild;child;child=child.nextSibling)visit(child)
 }
 const area=document.getElementById('playArea');
 const options={subtree:true,childList:true,characterData:true,attributeFilter:attributes};
 // Only translate new UI fragments, never poll the canvas or game state.
 const observer=new MutationObserver(records=>{
  observer.disconnect();
  try{
   for(const r of records){
    if(!r.target.isConnected)continue;
    if(r.type==='attributes')localize(r.target,r.attributeName);
    else if(r.type==='characterData')localize(r.target,'');
    else for(const child of r.addedNodes)if(child.isConnected)visit(child)
   }
  }finally{observer.observe(area,options)}
 });
 function setLanguage(code){
  observer.disconnect();
  language=code;
  document.documentElement.lang=code;
  document.title='Kale Hattı · '+(code==='en'?'From Orhun to Dumlupınar':'Orhun’dan Dumlupınar’a');
  for(const btn of area.querySelectorAll('[data-lang]'))btn.setAttribute('aria-pressed',String(btn.dataset.lang===code));
  for(const group of area.querySelectorAll('.languageChoice'))group.setAttribute('aria-label',code==='en'?'Language':'Dil');
  visit(area);
  if(code==='en')observer.observe(area,options)
 }
 for(const group of area.querySelectorAll('.languageChoice')){
  group.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M2 12H22"/></svg>';
  for(const [code,name] of [['tr','Türkçe'],['en','English']]){
   const btn=document.createElement('button');
   btn.type='button';btn.lang=btn.dataset.lang=code;
   btn.title=name;btn.setAttribute('aria-label',name);btn.textContent=code.toUpperCase();
   btn.onclick=()=>{
    if(language===code)return;
    setLanguage(code);
    try{localStorage.setItem('kh-language',code)}catch{}
    effect('switch')
   };
   group.append(btn)
  }
 }
 let initial='tr';
 try{if(localStorage.getItem('kh-language')==='en')initial='en'}catch{}
 setLanguage(initial);
 return {text:value=>language==='en'?english(String(value)):value}
})();
