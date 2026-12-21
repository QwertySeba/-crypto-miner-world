const tg=window.Telegram?.WebApp;
if(tg){tg.ready();tg.expand();tg.setHeaderColor?.("#090e1b");tg.setBackgroundColor?.("#090e1b")}
const $=id=>document.getElementById(id);
let state={coins:0,gems:0,power:0,owned:0,ratePerHour:0,fractionalCoins:0,miningUpdatedAt:0,upgradeLevel:0,nextUpgradeCost:250,authenticated:false,busy:false,upgradeBusy:false,miners:[],tasks:[],profile:null,leaderboardType:"weekly",leaderboard:null,season:null};
function notice(s){$("notice").textContent=s}
function accruedBalance(){
 const elapsed=state.miningUpdatedAt?Math.max(0,Date.now()/1000-state.miningUpdatedAt):0;
 return Number(state.coins||0)+Number(state.fractionalCoins||0)+elapsed*Number(state.ratePerHour||0)/3600;
}
function minerArt(id){const c=id==="pixel-miner-legendary"?"#ffd36b":id==="pixel-miner-epic"?"#c18cff":id==="pixel-miner-rare"?"#63d7ff":"#66edff";return '<div class="miner-art"><div class="pixel-miner" style="border-color:'+c+'"><i></i><i></i><i></i><i></i></div></div>'}
function renderPlayerProfile(){
 const p=state.profile||{},name=p.displayName||"Игрок",lvl=state.progression||{};
 $("profileName").textContent=name;$("profileUsername").textContent=p.username?"@"+p.username:"Ник не указан";$("profileId").textContent="ID: "+(p.telegramId||"—");
 $("profileCoins").textContent=Math.floor(accruedBalance()).toLocaleString("ru-RU");$("profileGems").textContent=state.gems??0;$("profilePower").textContent=(state.power||0)+" TH/s";$("profileOwned").textContent=(state.owned||0)+" / 3";
 $("profileJoined").textContent=p.createdAt?new Date(p.createdAt.replace(" ","T")+"Z").toLocaleDateString("ru-RU"):"—";
 $("playerLevel").textContent=String(lvl.level||1).padStart(2,"0");$("profileLevelName").textContent="Уровень "+(lvl.level||1)+" · "+(lvl.rank||"Новичок");
 $("profileXpText").textContent=Number(lvl.xp||0).toLocaleString("ru-RU")+" XP · "+Number(lvl.currentLevelXp||0).toLocaleString("ru-RU")+" / "+Number(lvl.nextLevelXp||100).toLocaleString("ru-RU");
 $("profileXpBar").style.width=(lvl.progress||0)+"%";$("profileXpHint").textContent=lvl.level>=100?"Максимальный уровень достигнут":"До следующего уровня: "+Number(lvl.remaining||0).toLocaleString("ru-RU")+" XP";
 const achievements=state.achievements||[];$("achievementCount").textContent=achievements.filter(x=>x.unlocked).length+" / "+achievements.length;
 $("achievementGrid").innerHTML=achievements.map(x=>'<article class="achievement-card '+(x.unlocked?"unlocked":"locked")+'"><div class="achievement-icon">'+(x.unlocked?"🏆":"🔒")+'</div><div class="achievement-copy"><b>'+x.title+'</b><p>'+x.description+'</p><small>+'+x.rewardXp+' XP · +'+x.rewardCoins+' Coins</small></div><span class="achievement-state">'+(x.unlocked?"ПОЛУЧЕНО":"ЗАКРЫТО")+'</span></article>').join("");
 const avatar=$("profileAvatar");if(p.photoUrl){avatar.innerHTML='<img src="'+p.photoUrl+'" alt="Аватар Telegram">'}else{avatar.textContent=(name.trim()[0]||"👤").toUpperCase()}
}
function render(){
 $("coins").textContent=accruedBalance().toLocaleString("ru-RU",{minimumFractionDigits:2,maximumFractionDigits:2});$("gems").textContent=state.gems??0;$("playerLevel").textContent=String((state.progression||{}).level||1).padStart(2,"0");$("power").textContent=(state.power||0)+" TH/s";$("owned").textContent=(state.owned||0)+" / 3";$("rackCount").textContent=(state.owned||0)+"/3";$("earning").textContent=Number(state.ratePerHour||0).toFixed(2);
 $("upgradeLevel").textContent=(state.upgradeLevel||0)+" / 5";$("upgradeBonus").textContent="+"+((state.upgradeLevel||0)*5)+" TH/s";$("upgradeCost").textContent=state.upgradeLevel>=5?"МАКСИМУМ":Number(state.nextUpgradeCost||250).toLocaleString("ru-RU")+" 🪙";$("upgradeBtn").disabled=!state.authenticated||state.upgradeBusy||state.owned<1||state.upgradeLevel>=5||state.coins<state.nextUpgradeCost;$("upgradeBtn").innerHTML=state.upgradeBusy?"УЛУЧШАЕМ…":state.upgradeLevel>=5?"МАКСИМАЛЬНЫЙ УРОВЕНЬ":"УЛУЧШИТЬ <span>↗</span>";
 $("inventoryOwned").textContent=state.owned||0;$("inventoryPower").textContent=(state.power||0)+" TH/s";
 renderPlayerProfile();
 const list=state.miners||[];
 $("shopGrid").innerHTML=list.map(m=>{const r=(m.rarity||"common").toLowerCase(),q=Number(m.quantity||0),blocked=state.busy||!state.authenticated||state.coins<Number(m.price)||state.owned>=3||q>=Number(m.max_per_player||3),label=q>=Number(m.max_per_player||3)?"ЛИМИТ ДОСТИГНУТ":state.owned>=3?"НЕТ СЛОТОВ":state.coins<m.price?"НАКОПИТЕ COINS":"ПРИОБРЕСТИ";return '<article class="miner-card">'+minerArt(m.id)+'<div class="miner-info"><b>'+m.name+'</b><span class="rarity '+r+'">◆ '+r.toUpperCase()+'</span><small>Мощность <strong>'+m.power+' TH/s</strong></small><small>Установлено <strong>'+q+' / '+m.max_per_player+'</strong></small></div><div class="miner-price"><b>'+Number(m.price).toLocaleString("ru-RU")+' 🪙</b><small>'+m.description+'</small></div><div class="miner-description">'+m.details+'</div><button class="primary-btn" data-buy-miner="'+m.id+'" '+(blocked?"disabled":"")+'>'+label+' <span>↗</span></button></article>'}).join("");
 $("inventoryGrid").innerHTML=list.filter(m=>Number(m.quantity)>0).map(m=>'<article class="inventory-item">'+minerArt(m.id)+'<div><b>'+m.name+' · '+m.rarity.toUpperCase()+'</b><p>Количество: '+m.quantity+' · Мощность: '+(m.power*m.quantity)+' TH/s · Улучшение: '+m.upgrade_level+'/5</p></div></article>').join("")||'<div class="shop-empty">Пока нет оборудования.</div>';
 const installed=list.filter(x=>Number(x.quantity)>0).flatMap(x=>Array(Number(x.quantity)).fill(x));for(let i=0;i<3;i++){const slot=$("slot"+i),m=installed[i];slot.classList.toggle("filled",!!m);slot.innerHTML=m?minerArt(m.id):"＋";slot.setAttribute("aria-label",m?"Установлен "+m.name:"Пустой слот")}
}
async function api(path,body){
 const r=await fetch(path,{method:body?"POST":"GET",headers:{"Content-Type":"application/json","X-Telegram-Init-Data":tg?.initData||""},body:body?JSON.stringify(body):undefined,cache:"no-store"});
 let d;try{d=await r.json()}catch{throw Error("Сервер вернул некорректный ответ")}
 if(!r.ok)throw Error(d.error||("Ошибка "+r.status));return d
}
async function refreshTasks(){try{const d=await api("/api/tasks");state.tasks=d.tasks||[];renderTasks()}catch(e){$("taskList").innerHTML='<div class="shop-empty">Не удалось загрузить задания.</div>'}}
function renderTasks(){const icons={daily_login:"🎁",mining_setup:"⚡",pixel_tap:"🎮"};$("taskList").innerHTML=(state.tasks||[]).map(t=>'<article class="task-card"><div class="task-icon">'+(icons[t.id]||"◆")+'</div><div class="task-copy"><b>'+t.title+'</b><p>'+t.description+'</p><span class="task-reward">+'+t.reward+' 🪙</span></div>'+(t.done?'<span class="task-done">✓ ГОТОВО</span>':'<button class="task-claim" data-claim-task="'+t.id+'" '+(!t.available?"disabled":"")+'>'+(t.available?"ЗАБРАТЬ":"НЕ ВЫПОЛНЕНО")+'</button>')+'</article>').join("")||'<div class="shop-empty">Заданий пока нет.</div>'}
function escapeText(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function refreshLeaderboard(type=state.leaderboardType||"weekly"){
 state.leaderboardType=type;
 $("leaderboardRows").innerHTML='<div class="shop-empty">Загружаем рейтинг…</div>';
 try{const d=await api("/api/leaderboard?type="+encodeURIComponent(type));state.leaderboard=d;
 document.querySelectorAll("[data-leaderboard-type]").forEach(b=>b.classList.toggle("active",b.dataset.leaderboardType===type));
 $("leaderboardMine").textContent=d.myRank?"Ваша позиция: №"+d.myRank+" · "+Number(d.myScore||0).toLocaleString("ru-RU")+(type==="power"?" TH/s":type==="weekly"?" XP за неделю":" XP"):"Ваша позиция появится после первых начислений XP.";
 $("leaderboardPeriod").textContent=type==="weekly"?"Текущая неделя · "+d.weekKey:type==="power"?"По мощности фермы":"По общему опыту";
 $("leaderboardRows").innerHTML=(d.players||[]).map(x=>'<div class="leader-row"><b class="leader-place">#'+x.rank+'</b><span class="leader-name">'+escapeText(x.name)+'</span><strong class="leader-score">'+Number(x.score||0).toLocaleString("ru-RU")+(type==="power"?" TH/s":type==="weekly"?" XP":" XP")+'</strong></div>').join("")||'<div class="shop-empty">Пока нет участников рейтинга.</div>';
 }catch(e){$("leaderboardRows").innerHTML='<div class="shop-empty">Не удалось загрузить рейтинг: '+escapeText(e.message)+'</div>'}
}
async function refreshSeason(){ $("seasonRows").innerHTML='<div class="shop-empty">Загружаем сезонный рейтинг…</div>'; try{const d=await api("/api/season");state.season=d;$("seasonTitle").textContent=d.season?.title||"СЕЗОН";$("seasonHeader").textContent=(d.season?.title||"SEASON 01").toUpperCase();const start=d.season?.startsAt?new Date(d.season.startsAt*1000).toLocaleDateString("ru-RU"):"—",end=d.season?.endsAt?new Date(d.season.endsAt*1000).toLocaleDateString("ru-RU"):"—";$("seasonDates").textContent="Период: "+start+" — "+end;$("seasonMine").textContent=d.myRank?"Ваша позиция: №"+d.myRank+" · "+Number(d.myScore||0).toLocaleString("ru-RU")+" сезонных XP":"Ваша позиция появится после первого начисления XP в сезоне.";$("seasonRows").innerHTML=(d.players||[]).map(x=>'<div class="leader-row"><b class="leader-place">#'+x.rank+'</b><span class="leader-name">'+escapeText(x.name)+'</span><strong class="leader-score">'+Number(x.score||0).toLocaleString("ru-RU")+' XP</strong></div>').join("")||'<div class="shop-empty">Пока нет участников сезонного рейтинга.</div>';updateSeasonCountdown()}catch(e){$("seasonRows").innerHTML='<div class="shop-empty">Не удалось загрузить сезон: '+escapeText(e.message)+'</div>'}}
function updateSeasonCountdown(){const end=state.season?.season?.endsAt;if(!end)return;const left=Math.max(0,end-Math.floor(Date.now()/1000)),days=Math.floor(left/86400),hours=Math.floor(left%86400/3600),minutes=Math.floor(left%3600/60);$("seasonCountdown").textContent=days+"д "+String(hours).padStart(2,"0")+"ч "+String(minutes).padStart(2,"0")+"м"}
async function refreshProfile(showNotice=false){
 const d=await api("/api/me");state={...state,...d,authenticated:true};
 if(showNotice)notice("Telegram подключён · пассивный майнинг работает · прогресс сохраняется.");
 render();
 await refreshTasks();
}
async function load(){
 if(!tg?.initData){notice("ДЕМО-РЕЖИМ: откройте игру через Telegram. Игровой прогресс доступен после авторизации.");render();return}
 try{await refreshProfile(true)}catch(e){state.authenticated=false;notice("Ошибка загрузки профиля: "+e.message);render()}
}
$("shopGrid").addEventListener("click",async ev=>{const btn=ev.target.closest("[data-buy-miner]");if(!btn||state.busy)return;const id=btn.dataset.buyMiner,m=(state.miners||[]).find(x=>x.id===id);if(!m||!state.authenticated)return;state.busy=true;render();try{const d=await api("/api/buy",{miner_id:id});state={...state,...d,authenticated:true};notice("Майнер "+m.name+" приобретён и установлен!")}catch(e){notice("Покупка не выполнена: "+e.message)}finally{state.busy=false;render()}});
let tapSession=null,tapCount=0,tapEnds=0,tapClock=null;
function updateTapClock(){const left=Math.max(0,(tapEnds-Date.now())/1000);$("tapTime").textContent=left.toFixed(1);$("tapScore").textContent=tapCount;$("tapReward").textContent=Math.min(10,Math.floor(tapCount/10))+" 🪙";if(left<=0&&tapSession)finishTapGame()}
async function finishTapGame(){if(!tapSession)return;const id=tapSession;tapSession=null;clearInterval(tapClock);$("tapButton").disabled=true;$("tapStart").disabled=true;try{const d=await api("/api/game/finish",{session_id:id,taps:tapCount});$("gameStatus").textContent="Раунд завершён: "+tapCount+" нажатий · получено "+d.reward+" Coins. Задание можно забрать внизу.";notice("Pixel Tap: +"+d.reward+" Coins!");await refreshProfile();}catch(e){$("gameStatus").textContent="Раунд не засчитан: "+e.message}finally{$("tapStart").disabled=false;$("tapStart").textContent="ИГРАТЬ ЕЩЁ";await refreshTasks()}}
$("tapStart").addEventListener("click",async()=>{if(tapSession)return;$("tapStart").disabled=true;try{const d=await api("/api/game/start",{});tapSession=d.session_id;tapCount=0;tapEnds=Date.now()+10000;$("tapButton").disabled=false;$("tapStart").textContent="ИГРА ИДЁТ…";$("gameStatus").textContent="Быстро нажимай на кнопку TAP!";updateTapClock();tapClock=setInterval(updateTapClock,100)}catch(e){$("gameStatus").textContent=e.message;$("tapStart").disabled=false}});
$("tapButton").addEventListener("click",()=>{if(!tapSession||Date.now()>tapEnds)return;tapCount=Math.min(100,tapCount+1);$("tapScore").textContent=tapCount;$("tapReward").textContent=Math.min(25,Math.floor(tapCount/3))+" 🪙"});
$("taskList").addEventListener("click",async ev=>{const btn=ev.target.closest("[data-claim-task]");if(!btn)return;btn.disabled=true;try{const d=await api("/api/tasks/claim",{task_id:btn.dataset.claimTask});notice("Задание выполнено: +"+d.reward+" Coins!");await refreshProfile();}catch(e){notice("Не удалось получить награду: "+e.message)}finally{await refreshTasks()}});
$("upgradeBtn").addEventListener("click",async()=>{if(state.upgradeBusy||!state.authenticated||state.owned<1||state.upgradeLevel>=5||state.coins<state.nextUpgradeCost)return;state.upgradeBusy=true;render();try{const d=await api("/api/upgrade",{});state={...state,...d,authenticated:true};notice("Улучшение установлено! Мощность майнеров увеличена.")}catch(e){notice("Не удалось улучшить оборудование: "+e.message)}finally{state.upgradeBusy=false;render()}});
for(let i=0;i<3;i++)$("slot"+i).addEventListener("click",()=>notice(i<(state.owned||0)?"В этом слоте установлен PIXEL MINER I · 10 TH/s":"Пустой слот. Приобретите майнер в магазине."));
document.querySelectorAll("[data-tab]").forEach(btn=>btn.addEventListener("click",()=>{
 const tab=btn.dataset.tab;if(tab==="rating"&&state.authenticated){refreshLeaderboard(state.leaderboardType||"weekly");refreshSeason()}document.querySelectorAll(".bottom-nav button").forEach(x=>x.classList.toggle("active",x===btn));document.querySelectorAll(".view").forEach(x=>x.classList.remove("active"));$(tab+"View").classList.add("active");window.scrollTo({top:0,behavior:"smooth"})
}));
document.querySelectorAll("[data-leaderboard-type]").forEach(btn=>btn.addEventListener("click",()=>refreshLeaderboard(btn.dataset.leaderboardType)));
render();load();
setInterval(()=>{if(state.authenticated)refreshProfile().catch(e=>notice("Не удалось обновить майнинг: "+e.message))},60000);
setInterval(()=>{if(state.authenticated)render();updateSeasonCountdown()},5000);
