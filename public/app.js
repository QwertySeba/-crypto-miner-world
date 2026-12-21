const tg=window.Telegram?.WebApp;
if(tg){tg.ready();tg.expand();tg.setHeaderColor?.("#090e1b");tg.setBackgroundColor?.("#090e1b")}
const $=id=>document.getElementById(id);
let state={coins:0,gems:0,power:0,owned:0,ratePerHour:0,fractionalCoins:0,miningUpdatedAt:0,upgradeLevel:0,nextUpgradeCost:250,authenticated:false,busy:false,upgradeBusy:false};
function notice(s){$("notice").textContent=s}
function accruedBalance(){
 const elapsed=state.miningUpdatedAt?Math.max(0,Date.now()/1000-state.miningUpdatedAt):0;
 return Number(state.coins||0)+Number(state.fractionalCoins||0)+elapsed*Number(state.ratePerHour||0)/3600;
}
function render(){
 $("coins").textContent=accruedBalance().toLocaleString("ru-RU",{minimumFractionDigits:2,maximumFractionDigits:2});
 $("gems").textContent=state.gems??0;
 $("power").textContent=(state.power||0)+" TH/s";
 $("owned").textContent=(state.owned||0)+" / 3";
 $("rackCount").textContent=(state.owned||0)+"/3";
 $("earning").textContent=Number(state.ratePerHour||0).toFixed(2);
 $("upgradeLevel").textContent=(state.upgradeLevel||0)+" / 5";$("upgradeBonus").textContent="+"+((state.upgradeLevel||0)*5)+" TH/s";$("upgradeCost").textContent=state.upgradeLevel>=5?"МАКСИМУМ":Number(state.nextUpgradeCost||250).toLocaleString("ru-RU")+" 🪙";$("upgradeBtn").disabled=!state.authenticated||state.upgradeBusy||state.owned<1||state.upgradeLevel>=5||state.coins<state.nextUpgradeCost;$("upgradeBtn").innerHTML=state.upgradeBusy?"УЛУЧШАЕМ…":state.upgradeLevel>=5?"МАКСИМАЛЬНЫЙ УРОВЕНЬ":"УЛУЧШИТЬ <span>↗</span>";
 $("inventoryOwned").textContent=state.owned||0;
 $("inventoryPower").textContent=(state.power||0)+" TH/s";
 $("buyBtn").disabled=state.busy||!state.authenticated||state.coins<500||state.owned>=3;
 $("buyBtn").innerHTML=state.busy?"ОБРАБОТКА… <span>⌛</span>":state.owned>=3?"ВСЕ СЛОТЫ ЗАНЯТЫ <span>✓</span>":state.coins<500?"НАКОПИТЕ COINS <span>⌛</span>":'ПРИОБРЕСТИ МАЙНЕР <span>↗</span>';
 for(let i=0;i<3;i++){const slot=$("slot"+i);slot.classList.toggle("filled",i<(state.owned||0));slot.innerHTML=i<(state.owned||0)?'<div class="pixel-miner"><i></i><i></i><i></i><i></i></div>':'＋';slot.setAttribute("aria-label",i<(state.owned||0)?"Установленный Pixel Miner I":"Пустой слот")}
}
async function api(path,body){
 const r=await fetch(path,{method:body?"POST":"GET",headers:{"Content-Type":"application/json","X-Telegram-Init-Data":tg?.initData||""},body:body?JSON.stringify(body):undefined,cache:"no-store"});
 let d;try{d=await r.json()}catch{throw Error("Сервер вернул некорректный ответ")}
 if(!r.ok)throw Error(d.error||("Ошибка "+r.status));return d
}
async function refreshProfile(showNotice=false){
 const d=await api("/api/me");state={...state,...d,authenticated:true};
 if(showNotice)notice("Telegram подключён · пассивный майнинг работает · прогресс сохраняется.");
 render();
}
async function load(){
 if(!tg?.initData){notice("ДЕМО-РЕЖИМ: откройте игру через Telegram. Игровой прогресс доступен после авторизации.");render();return}
 try{await refreshProfile(true)}catch(e){state.authenticated=false;notice("Ошибка загрузки профиля: "+e.message);render()}
}
$("buyBtn").addEventListener("click",async()=>{
 if(state.busy||state.owned>=3||state.coins<500)return;
 if(!state.authenticated){notice("Откройте игру через меню Telegram-бота.");return}
 state.busy=true;render();
 try{const d=await api("/api/buy",{miner_id:"pixel-miner-1"});state={...state,...d,authenticated:true};notice("Майнер успешно куплен и установлен!")}
 catch(e){notice("Покупка не выполнена: "+e.message)}
 finally{state.busy=false;render()}
});
$("upgradeBtn").addEventListener("click",async()=>{if(state.upgradeBusy||!state.authenticated||state.owned<1||state.upgradeLevel>=5||state.coins<state.nextUpgradeCost)return;state.upgradeBusy=true;render();try{const d=await api("/api/upgrade",{});state={...state,...d,authenticated:true};notice("Улучшение установлено! Мощность майнеров увеличена.")}catch(e){notice("Не удалось улучшить оборудование: "+e.message)}finally{state.upgradeBusy=false;render()}});
for(let i=0;i<3;i++)$("slot"+i).addEventListener("click",()=>notice(i<(state.owned||0)?"В этом слоте установлен PIXEL MINER I · 10 TH/s":"Пустой слот. Приобретите майнер в магазине."));
document.querySelectorAll("[data-tab]").forEach(btn=>btn.addEventListener("click",()=>{
 const tab=btn.dataset.tab;document.querySelectorAll(".bottom-nav button").forEach(x=>x.classList.toggle("active",x===btn));document.querySelectorAll(".view").forEach(x=>x.classList.remove("active"));$(tab+"View").classList.add("active");window.scrollTo({top:0,behavior:"smooth"})
}));
render();load();
setInterval(()=>{if(state.authenticated)refreshProfile().catch(e=>notice("Не удалось обновить майнинг: "+e.message))},60000);
setInterval(()=>{if(state.authenticated)render()},5000);
