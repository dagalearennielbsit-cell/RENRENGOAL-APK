const KEY = "renrengoals_v1";
const $ = id => document.getElementById(id);
const money = n => new Intl.NumberFormat("en-PH",{style:"currency",currency:"PHP"}).format(Number(n)||0);
const dateText = d => d ? new Date(d+"T00:00:00").toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric"}) : "No target date";
let state = loadState(), editingGoalId = null, deferredPrompt = null;

function loadState(){
  try { const raw=localStorage.getItem(KEY); if(raw){const s=JSON.parse(raw);return {goals:Array.isArray(s.goals)?s.goals:[],transactions:Array.isArray(s.transactions)?s.transactions:[],dailyTarget:Number(s.dailyTarget)||0};} } catch(e){}
  return {goals:[],transactions:[],dailyTarget:0};
}
function save(){ localStorage.setItem(KEY,JSON.stringify(state)); render(); }
function total(){return state.goals.reduce((a,g)=>a+Number(g.saved||0),0);}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}
function escapeHTML(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){
  $("totalSavings").textContent=money(total());
  $("activeGoals").textContent=state.goals.filter(g=>g.saved<g.target).length;
  $("completedGoals").textContent=state.goals.filter(g=>g.saved>=g.target).length;
  $("dailyTarget").value=state.dailyTarget||"";
  $("todayLabel").textContent=new Date().toLocaleDateString("en-PH",{weekday:"short",month:"short",day:"numeric"}).toUpperCase();
  const list=$("goalsList");
  if(!state.goals.length){list.innerHTML='<div class="empty-state"><div class="empty-symbol">◎</div><h3>Your goals start here</h3><p>Add your first savings goal and track your progress.</p><button class="primary-btn" id="emptyAddBtn2">＋ Create a goal</button></div>'; $("emptyAddBtn2").onclick=openGoal; }
  else list.innerHTML=state.goals.map(g=>{
    const pct=Math.min(100,Math.round((g.saved/g.target)*100));
    return `<article class="goal-card"><div class="goal-top"><div><div class="goal-name">${escapeHTML(g.name)}</div>${g.note?`<div class="goal-note">${escapeHTML(g.note)}</div>`:""}</div><button class="goal-menu" data-edit="${g.id}" aria-label="Edit goal">···</button></div><div class="goal-amounts"><div><div class="goal-saved">${money(g.saved)}</div><div class="goal-target">of ${money(g.target)}</div></div><strong class="accent">${pct}%</strong></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><div class="goal-meta"><span>${g.saved>=g.target?"Goal completed":`Target: ${dateText(g.date)}`}</span><span>${money(Math.max(0,g.target-g.saved))} left</span></div><div class="goal-actions"><button class="primary-btn" data-money="${g.id}">＋ Add money</button><button class="secondary-btn" data-edit="${g.id}">Edit</button></div></article>`;
  }).join("");
  const tx=state.transactions.slice().sort((a,b)=>b.time-a.time);
  $("transactionsList").innerHTML=tx.length?tx.slice(0,5).map(transactionHTML).join(""):'<div class="empty-activity">Your deposits and withdrawals will appear here.</div>';
  $("fullHistory").innerHTML=tx.length?tx.map(transactionHTML).join(""):'<div class="empty-activity">No transactions yet.</div>';
}
function transactionHTML(t){return `<div class="activity-row"><div class="activity-symbol ${t.kind}">${t.kind==="deposit"?"＋":"−"}</div><div class="activity-info"><div class="activity-title">${t.kind==="deposit"?"Deposit":"Withdrawal"} · ${escapeHTML(t.goalName)}</div><div class="activity-sub">${new Date(t.time).toLocaleString("en-PH",{dateStyle:"medium",timeStyle:"short"})}${t.note?" · "+escapeHTML(t.note):""}</div></div><div class="activity-value ${t.kind==="deposit"?"positive":"negative"}">${t.kind==="deposit"?"+":"−"}${money(t.amount)}</div></div>`;}
function openGoal(id=null){
  editingGoalId=id; const g=state.goals.find(x=>x.id===id);
  $("goalDialogTitle").textContent=g?"Edit goal":"Create a goal";
  $("goalName").value=g?.name||"";$("goalAmount").value=g?.target||"";$("goalDate").value=g?.date||"";$("goalNote").value=g?.note||"";
  $("goalDialog").showModal();
}
function openMoney(id){
  const g=state.goals.find(x=>x.id===id);if(!g)return;
  $("moneyGoalId").value=id;$("moneyGoalName").textContent=`For: ${g.name} · Current: ${money(g.saved)}`;
  $("moneyAmount").value="";$("moneyNote").value="";setKind("deposit");$("moneyDialog").showModal();
}
function setKind(kind){$("moneyKind").value=kind;document.querySelectorAll(".segment").forEach(b=>b.classList.toggle("active",b.dataset.kind===kind));$("moneyDialogTitle").textContent=kind==="deposit"?"Add money":"Withdraw money";}
$("addGoalBtn").onclick=()=>openGoal();$("emptyAddBtn").onclick=()=>openGoal();
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$("goalForm").addEventListener("submit",e=>{
  e.preventDefault();const name=$("goalName").value.trim(),target=Number($("goalAmount").value);
  if(!name||target<=0){toast("Please enter a valid goal and amount.");return;}
  if(editingGoalId){const g=state.goals.find(x=>x.id===editingGoalId);if(g){g.name=name;g.target=target;g.date=$("goalDate").value;g.note=$("goalNote").value.trim();}}
  else state.goals.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name,target,saved:0,date:$("goalDate").value,note:$("goalNote").value.trim(),created:Date.now()});
  $("goalDialog").close();save();toast(editingGoalId?"Goal updated":"Goal created!");
});
document.addEventListener("click",e=>{
  const moneyBtn=e.target.closest("[data-money]"),editBtn=e.target.closest("[data-edit]");
  if(moneyBtn)openMoney(moneyBtn.dataset.money);
  if(editBtn){const id=editBtn.dataset.edit;const g=state.goals.find(x=>x.id===id);if(!g)return;const action= e.target.closest(".goal-menu") ? prompt("Type EDIT to edit or DELETE to remove this goal:","EDIT") : "EDIT";if(action===null)return;if(action.toUpperCase()==="DELETE"){if(confirm(`Delete "${g.name}" and its transaction records?`)){state.goals=state.goals.filter(x=>x.id!==id);state.transactions=state.transactions.filter(t=>t.goalId!==id);save();toast("Goal deleted.");}}else if(action.toUpperCase()==="EDIT")openGoal(id);}
});
document.querySelectorAll(".segment").forEach(b=>b.onclick=()=>setKind(b.dataset.kind));
$("moneyForm").addEventListener("submit",e=>{
  e.preventDefault();const id=$("moneyGoalId").value,g=state.goals.find(x=>x.id===id),amount=Number($("moneyAmount").value),kind=$("moneyKind").value;
  if(!g||amount<=0){toast("Enter an amount greater than zero.");return;}
  if(kind==="withdrawal"&&amount>g.saved){toast("You cannot withdraw more than this goal's savings.");return;}
  g.saved+=kind==="deposit"?amount:-amount;
  state.transactions.push({id:String(Date.now())+Math.random(),goalId:id,goalName:g.name,amount,kind,note:$("moneyNote").value.trim(),time:Date.now()});
  $("moneyDialog").close();save();toast(kind==="deposit"?"Deposit saved!":"Withdrawal saved!");
});
$("saveTargetBtn").onclick=()=>{state.dailyTarget=Math.max(0,Number($("dailyTarget").value)||0);save();toast("Daily target saved.");};
$("viewAllBtn").onclick=()=>$("historyDialog").showModal();
$("installBtn").onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("installBtn").hidden=true;}else toast("Use your browser menu and choose Install app.");};
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").hidden=false;});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
render();
