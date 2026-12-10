import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, doc, setDoc, enableIndexedDbPersistence } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
const $=id=>document.getElementById(id), today=new Date().toISOString().slice(0,10);
$("today").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"});
$("entryDate").value=today;$("filterDate").value=today;
let db,auth,user,allEntries=[],balances={cash:0,jazz:0,easy:0,bank:0};
const money=n=>"Rs. "+Number(n||0).toLocaleString("en-PK",{maximumFractionDigits:2});
function status(t,bad=false){$("status").textContent=t;$("status").style.background=bad?"#ffe8e8":"#e8f7ef";$("status").style.color=bad?"#9c2424":"#236447";$("syncText").textContent=bad?"Sync issue":"Cloud connected";}
function go(tab){document.querySelectorAll(".page").forEach(x=>x.classList.toggle("hidden",x.id!==tab));document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x.dataset.tab===tab));$("pageTitle").textContent=({dashboard:"Dashboard",entry:"New Entry",register:"Daily Register",accounts:"Cash & Accounts"})[tab];}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.tab)));
function render(){
 const todays=allEntries.filter(x=>x.date===today),sales=todays.filter(x=>x.type==="sale").reduce((a,x)=>a+x.amount,0),expenses=todays.filter(x=>x.type==="expense").reduce((a,x)=>a+x.amount,0);
 $("sale").textContent=money(sales);$("expense").textContent=money(expenses);$("net").textContent=money(sales-expenses);$("total").textContent=money(Object.values(balances).reduce((a,b)=>a+Number(b||0),0));
 const acctNames={cash:"Cash Box",jazz:"JazzCash",easy:"Easypaisa",bank:"Bank"};
 $("miniBalances").innerHTML=Object.entries(balances).map(([k,v])=>`<div><span>${acctNames[k]}</span><b>${money(v)}</b></div>`).join("");
 $("balanceList").innerHTML=Object.entries(balances).map(([k,v])=>`<div class="account-card"><span>${acctNames[k]}</span><b>${money(v)}</b></div>`).join("");
 function rows(target,list){$(target).innerHTML="";if(!list.length){const tr=document.createElement("tr");const td=document.createElement("td");td.colSpan=5;td.className="empty";td.textContent="No transactions for this date";tr.append(td);$(target).append(tr);return;}list.forEach(x=>{const tr=document.createElement("tr");const vals=[new Date(x.createdAt||Date.now()).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),x.type==="sale"?"Sale":"Expense",x.department,x.account,money(x.amount)];vals.forEach((v,i)=>{const td=document.createElement("td");td.textContent=v;if(i===4)td.className="right";tr.append(td)});$(target).append(tr);});}
 const filtered=allEntries.filter(x=>x.date===($("filterDate").value||today)).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
 rows("entries",filtered);rows("recentEntries",allEntries.slice(0,5).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)));
}
function fillBalances(){ $("balCash").value=balances.cash||0;$("balJazz").value=balances.jazz||0;$("balEasy").value=balances.easy||0;$("balBank").value=balances.bank||0;}
async function init(){
 if(firebaseConfig.apiKey==="PASTE_API_KEY"){$("loginBtn").disabled=true;status("Firebase setup required before cloud sign-in and shared data can work.",true);$("syncText").textContent="Setup required";render();return;}
 const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);try{await enableIndexedDbPersistence(db)}catch(e){}
 $("loginBtn").onclick=async()=>{try{await signInWithPopup(auth,new GoogleAuthProvider())}catch(e){status(e.message,true)}};
 onAuthStateChanged(auth,u=>{user=u;if(u){$("loginBtn").textContent="Signed in";$("avatar")?.textContent;document.querySelector(".avatar").textContent=(u.displayName||"S").charAt(0).toUpperCase();startSync()}else{$("loginBtn").textContent="Sign in with Google";$("syncText").textContent="Sign in required";status("Sign in with the same Google account on both devices.")}});
}
function startSync(){
 const ref=collection(db,"shops",user.uid,"entries");
 onSnapshot(query(ref,orderBy("createdAt","desc")),s=>{allEntries=s.docs.map(d=>({id:d.id,...d.data()}));render();status("Cloud sync is active for this Google account.")},e=>status(e.message,true));
 onSnapshot(doc(db,"shops",user.uid,"settings","balances"),s=>{if(s.exists())balances=s.data();fillBalances();render()});
 $("saveBtn").onclick=async()=>{const amount=Number($("amount").value);if(!(amount>0))return alert("Enter an amount greater than zero.");try{await addDoc(collection(db,"shops",user.uid,"entries"),{type:$("type").value,department:$("department").value,amount,account:$("account").value,date:$("entryDate").value||today,note:$("note").value.trim(),createdAt:Date.now()});$("amount").value="";$("note").value="";alert("Entry saved.")}catch(e){status(e.message,true)}};
 $("saveBalances").onclick=async()=>{try{balances={cash:Number($("balCash").value||0),jazz:Number($("balJazz").value||0),easy:Number($("balEasy").value||0),bank:Number($("balBank").value||0)};await setDoc(doc(db,"shops",user.uid,"settings","balances"),balances);status("Opening balances saved.")}catch(e){status(e.message,true)}};
 $("filterDate").onchange=render;
}
init().catch(e=>status(e.message,true));
