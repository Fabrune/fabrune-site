/* Fabrune client portal. Talks to Supabase (Auth + REST + Storage) with plain fetch, no SDK.
   Config comes from config.js: window.FAB_PORTAL = {url, key}. Demo data at ?demo. */
(function(){
"use strict";
var C=window.FAB_PORTAL||{},U=(C.url||"").replace(/\/$/,""),K=C.key||"",root=document.getElementById("portal");
var SK="fab_portal_session",DEMO=new URLSearchParams(location.search).has("demo");
var S=null,data=null,cur=0;

function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function day(d){if(!d)return "–";var x=new Date(d.length<=10?d+"T12:00:00":d);return isNaN(x)?esc(d):x.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}
function kr(n){return n==null?"–":Number(n).toLocaleString("sv-SE",{minimumFractionDigits:0,maximumFractionDigits:2})+" kr"}
function here(){return location.origin+location.pathname}

/* ---------- session ---------- */
function save(s){S=s;if(s)localStorage.setItem(SK,JSON.stringify(s));else localStorage.removeItem(SK)}
function fromHash(){
  if(!location.hash||location.hash.length<2)return null;
  var h=new URLSearchParams(location.hash.slice(1));
  if(h.get("error_description")){history.replaceState(null,"",here()+location.search);return {err:h.get("error_description")}}
  if(!h.get("access_token"))return null;
  history.replaceState(null,"",here()+location.search);
  return {access_token:h.get("access_token"),refresh_token:h.get("refresh_token"),expires_at:Date.now()/1000+Number(h.get("expires_in")||3600)};
}
function auth(path,body){
  return fetch(U+"/auth/v1/"+path,{method:"POST",headers:{apikey:K,"Content-Type":"application/json"},body:JSON.stringify(body)})
   .then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok)throw j;return j})});
}
function refresh(){
  if(!S||!S.refresh_token)return Promise.reject("no session");
  return auth("token?grant_type=refresh_token",{refresh_token:S.refresh_token}).then(function(j){
    save({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:j.expires_at||Date.now()/1000+j.expires_in});
  });
}
function fresh(){return S&&S.expires_at-60>Date.now()/1000?Promise.resolve():refresh()}
function call(method,path,body,retried){
  return fresh().then(function(){
    return fetch(U+path,{method:method,headers:{apikey:K,Authorization:"Bearer "+S.access_token,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});
  }).then(function(r){
    if(r.status===401&&!retried)return refresh().then(function(){return call(method,path,body,true)});
    if(!r.ok)throw r.status;return r.json();
  });
}
function rest(t,q){return call("GET","/rest/v1/"+t+"?"+(q||"select=*"))}

/* ---------- login ---------- */
function loginView(msg,bad){
  var off=!U||!K;
  root.innerHTML='<div class="plog"><div class="tile"><p class="eyebrow">Client portal</p><h1 class="pt">Log in</h1>'+
  '<p class="lead">Follow your project: what is done, what comes next, invoices and documents.</p>'+
  (off?'<p class="pnote">The portal is being set up. Clients will get an e-mail invitation when it opens.</p>':
  '<form id="plf" class="pform" novalidate><label for="pe">Your e-mail</label><input id="pe" type="email" required autocomplete="email" placeholder="you@company.com">'+
  '<button class="btn pop big" type="submit">E-mail me a login link</button></form>')+
  '<p id="pmsg" class="pmsg'+(bad?' err':'')+'" role="status">'+esc(msg||"")+'</p>'+
  '<p class="small">No password needed: we send a one-time link to the address you use with us. Only invited clients can log in. Not a client yet? <a href="../contact.html">Get a proposal</a>.</p>'+
  '<p class="small"><a href="?demo">See a demo of the portal →</a></p></div></div>';
  var f=document.getElementById("plf");if(!f)return;
  f.addEventListener("submit",function(e){
    e.preventDefault();var el=document.getElementById("pe"),m=document.getElementById("pmsg"),b=f.querySelector("button");
    if(!el.checkValidity()){m.textContent="Please enter a valid e-mail address.";m.className="pmsg err";el.focus();return}
    b.disabled=true;b.textContent="Sending…";
    var ok=function(){f.hidden=true;m.className="pmsg ok";m.textContent="Check your inbox. If "+el.value.trim()+" belongs to a Fabrune client, a login link is on its way. It works once and expires within an hour."};
    auth("otp?redirect_to="+encodeURIComponent(here()),{email:el.value.trim().toLowerCase(),create_user:false})
     .then(ok,function(j){
       if(j&&(j.code===429||/rate|seconds/i.test(j.msg||j.message||""))){m.className="pmsg err";m.textContent="Too many attempts. Wait a minute and try again.";b.disabled=false;b.textContent="E-mail me a login link";return}
       ok(); /* same answer whether or not the address exists */
     });
  });
}

/* ---------- data ---------- */
function load(){
  return Promise.all([
    call("GET","/auth/v1/user"),
    rest("clients","select=*&order=name"),
    rest("projects","select=*&order=start_date.desc.nullslast"),
    rest("tasks","select=*&order=sort.asc,due.asc.nullslast"),
    rest("updates","select=*&order=created_at.desc"),
    rest("invoices","select=*&order=issued.desc"),
    rest("documents","select=*&order=created_at.desc")
  ]).then(function(r){return{user:r[0],clients:r[1],projects:r[2],tasks:r[3],updates:r[4],invoices:r[5],documents:r[6]}});
}
function openFile(path,btn){
  if(DEMO){alert("In the demo there is no real file. Clients open the PDF here.");return}
  var t=btn.textContent;btn.textContent="Opening…";btn.disabled=true;
  var w=window.open("","_blank");
  call("POST","/storage/v1/object/sign/portal/"+path.split("/").map(encodeURIComponent).join("/"),{expiresIn:300})
   .then(function(j){var u=U+"/storage/v1"+(j.signedURL||j.signedUrl);if(w)w.location=u;else location.href=u})
   .catch(function(){if(w)w.close();alert("The file could not be opened. E-mail jesper@fabrune.se and we will send it.")})
   .then(function(){btn.textContent=t;btn.disabled=false});
}

/* ---------- dashboard ---------- */
var ST={planned:"Planned",active:"In progress",review:"In review",paused:"Paused",done:"Delivered"};
var IST={unpaid:"Unpaid",paid:"Paid",overdue:"Overdue",credited:"Credited"};
function pill(cls,txt){return '<span class="ps ps-'+esc(cls)+'">'+esc(txt)+'</span>'}
function taskList(list,empty){
  if(!list.length)return '<p class="pempty">'+empty+'</p>';
  return '<ul class="ptasks">'+list.map(function(t){return '<li class="pt-'+esc(t.status)+'"><span class="pchk" aria-hidden="true"></span><span><b>'+esc(t.title)+'</b>'+
    (t.note?'<small>'+esc(t.note)+'</small>':'')+(t.due&&t.status!=="done"?'<small class="pdue">Due '+day(t.due)+'</small>':'')+'</span></li>'}).join("")+'</ul>';
}
function dash(){
  var d=data,clientName=d.clients.length?d.clients.map(function(c){return c.name}).join(", "):"";
  if(!d.clients.length){
    root.innerHTML='<div class="plog"><div class="tile"><h1 class="pt">Almost there</h1><p class="lead">You are logged in as '+esc(d.user.email)+', but your account is not linked to a client yet.</p><p>We will connect it shortly. Questions? <a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></p><p><button class="btn" id="pout">Log out</button></p></div></div>';
    document.getElementById("pout").onclick=logout;return;
  }
  var P=d.projects,p=P[cur]||null;
  var tabs=P.length>1?'<div class="ptabs" role="tablist">'+P.map(function(x,i){return '<button role="tab" aria-selected="'+(i===cur)+'" data-i="'+i+'">'+esc(x.name)+'</button>'}).join("")+'</div>':'';
  var proj='';
  if(!p)proj='<div class="tile"><p class="pempty">No projects yet. When we start working together, your project shows up here.</p></div>';
  else{
    var T=d.tasks.filter(function(t){return t.project_id===p.id}),done=T.filter(function(t){return t.status==="done"}),
        doing=T.filter(function(t){return t.status==="doing"}),todo=T.filter(function(t){return t.status==="todo"});
    var pr=p.progress!=null?p.progress:(T.length?Math.round(done.length/T.length*100):0);
    var ups=d.updates.filter(function(u){return u.project_id===p.id});
    proj='<div class="tile pproj"><div class="phead"><div><p class="eyebrow">'+esc(p.service||"Project")+'</p><h2>'+esc(p.name)+'</h2></div>'+pill(p.status,ST[p.status]||p.status)+'</div>'+
    (p.summary?'<p class="psum">'+esc(p.summary)+'</p>':'')+
    '<div class="pbar" role="progressbar" aria-valuenow="'+pr+'" aria-valuemin="0" aria-valuemax="100" aria-label="Progress"><span style="width:'+Math.max(0,Math.min(100,pr))+'%"></span></div>'+
    '<dl class="pmeta"><div><dt>Progress</dt><dd>'+pr+' %</dd></div><div><dt>Started</dt><dd>'+day(p.start_date)+'</dd></div><div><dt>Planned delivery</dt><dd>'+day(p.target_date)+'</dd></div><div><dt>Tasks done</dt><dd>'+done.length+' of '+T.length+'</dd></div></dl></div>'+
    '<div class="pcols"><div class="tile"><h3>In progress</h3>'+taskList(doing,"Nothing in progress right now.")+'</div>'+
    '<div class="tile"><h3>Next up</h3>'+taskList(todo,"Nothing planned yet.")+'</div>'+
    '<div class="tile"><h3>Done</h3>'+taskList(done,"Nothing finished yet.")+'</div></div>'+
    '<div class="tile"><h3>Updates</h3>'+(ups.length?'<ol class="ptime">'+ups.map(function(u){return '<li><time>'+day(u.created_at)+'</time><b>'+esc(u.title)+'</b>'+(u.body?'<p>'+esc(u.body).replace(/\n/g,"<br>")+'</p>':'')+'</li>'}).join("")+'</ol>':'<p class="pempty">No updates yet.</p>')+'</div>';
  }
  var inv=d.invoices,open=inv.filter(function(i){return i.status==="unpaid"||i.status==="overdue"}),
      due=open.reduce(function(s,i){return s+Number(i.total||0)},0);
  var invT=inv.length?'<div class="ptable"><table><thead><tr><th>Invoice</th><th>Date</th><th>Due</th><th class="r">Amount incl. VAT</th><th>Status</th><th><span class="sr">File</span></th></tr></thead><tbody>'+
    inv.map(function(i){return '<tr><td>'+esc(i.number)+(i.description?'<small>'+esc(i.description)+'</small>':'')+'</td><td data-l="Date">'+day(i.issued)+'</td><td data-l="Due">'+day(i.due)+'</td><td class="r" data-l="Amount">'+kr(i.total)+'</td><td>'+pill(i.status,IST[i.status]||i.status)+'</td><td>'+
    (i.file_path?'<button class="btn sm" data-f="'+esc(i.file_path)+'">PDF</button>':'')+'</td></tr>'}).join("")+'</tbody></table></div>':'<p class="pempty">No invoices yet.</p>';
  var docs=d.documents.length?'<ul class="pdocs">'+d.documents.map(function(x){return '<li><span><b>'+esc(x.title)+'</b><small>'+esc(x.kind||"Document")+' · '+day(x.created_at)+'</small></span>'+
    (x.file_path?'<button class="btn sm" data-f="'+esc(x.file_path)+'">Open</button>':'')+'</li>'}).join("")+'</ul>':'<p class="pempty">No documents yet.</p>';
  root.innerHTML=(DEMO?'<p class="pdemo">Demo with example data. <a href="./">Go to the real login →</a></p>':'')+
  '<div class="ptop"><div><p class="eyebrow">Client portal</p><h1 class="pt">'+esc(clientName)+'</h1><p class="small">Logged in as '+esc(d.user.email)+'</p></div>'+
  '<div class="btns"><a class="btn" href="mailto:jesper@fabrune.se?subject='+encodeURIComponent("Question: "+(p?p.name:clientName))+'">Ask a question</a><button class="btn" id="pout">Log out</button></div></div>'+
  tabs+proj+
  '<div class="pcols two"><div class="tile"><div class="phead"><h3>Invoices</h3>'+(open.length?'<span class="pdueamt">To pay: <b>'+kr(due)+'</b></span>':'')+'</div>'+invT+'</div>'+
  '<div class="tile"><h3>Documents</h3>'+docs+'</div></div>';
  document.getElementById("pout").onclick=logout;
  root.querySelectorAll("[data-i]").forEach(function(b){b.onclick=function(){cur=+b.dataset.i;dash()}});
  root.querySelectorAll("[data-f]").forEach(function(b){b.onclick=function(){openFile(b.dataset.f,b)}});
}
function logout(){
  if(DEMO){location.href="./";return}
  var s=S;save(null);
  if(s)fetch(U+"/auth/v1/logout",{method:"POST",headers:{apikey:K,Authorization:"Bearer "+s.access_token}}).catch(function(){});
  loginView("You are logged out.");
}

/* ---------- demo data ---------- */
function demo(){
  var t=new Date(),d=function(n){var x=new Date(t);x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
  return {user:{email:"anna@example.com"},clients:[{id:1,name:"Example Company AB"}],
  projects:[{id:1,name:"Order automation",service:"Automation & AI",status:"active",progress:60,start_date:d(-24),target_date:d(18),
    summary:"Orders from the web shop go straight into the accounting system and the warehouse list, and customers get an automatic confirmation."},
    {id:2,name:"New landing page",service:"Web development",status:"planned",progress:0,start_date:d(20),target_date:d(40),summary:"Campaign page for the spring launch."}],
  tasks:[{project_id:1,title:"Workshop: map today's order flow",status:"done"},{project_id:1,title:"Connect web shop API",status:"done"},
    {project_id:1,title:"Order data into accounting",status:"done"},{project_id:1,title:"Warehouse list in Google Sheets",status:"doing",note:"Test version running, waiting for feedback"},
    {project_id:1,title:"Automatic order confirmation e-mail",status:"doing",due:d(5)},{project_id:1,title:"Test with real orders for a week",status:"todo",due:d(12)},
    {project_id:1,title:"Handover and short training",status:"todo",due:d(18)},
    {project_id:2,title:"Text and images from you",status:"todo",due:d(18)},{project_id:2,title:"Design draft",status:"todo",due:d(25)}],
  updates:[{project_id:1,created_at:d(-2),title:"Warehouse list is live in test",body:"New orders now show up in the warehouse sheet within a minute. Have a look and tell us if any column is missing."},
    {project_id:1,created_at:d(-9),title:"Accounting connected",body:"Orders are booked automatically with the right VAT and account."},
    {project_id:1,created_at:d(-24),title:"Project started",body:"Kick-off workshop done. Plan and time line agreed."}],
  invoices:[{number:"2026-0007",description:"Order automation, part 2 of 2",issued:d(-3),due:d(27),total:37375,status:"unpaid",file_path:"x"},
    {number:"2026-0003",description:"Order automation, part 1 of 2",issued:d(-24),due:d(6),total:37375,status:"paid",file_path:"x"}],
  documents:[{title:"Proposal: order automation",kind:"Proposal",created_at:d(-30),file_path:"x"},{title:"Agreement",kind:"Agreement",created_at:d(-26),file_path:"x"}]};
}

/* ---------- start ---------- */
function start(){
  if(DEMO){data=demo();dash();return}
  if(!U||!K){loginView();return}
  var h=fromHash();
  if(h&&h.err){loginView("The login link did not work ("+h.err+"). Links work once and expire; ask for a new one.",true);return}
  if(h)save(h);else{try{S=JSON.parse(localStorage.getItem(SK))}catch(e){S=null}}
  if(!S){loginView();return}
  load().then(function(r){data=r;dash()}).catch(function(e){
    if(e===401||e===403||e==="no session"||(typeof e==="object"&&!(e instanceof TypeError))){save(null);loginView("Your session has ended. Log in again.")}
    else root.innerHTML='<div class="plog"><div class="tile"><h1 class="pt">Something went wrong</h1><p>We could not load your project right now. Try again in a minute, or e-mail <a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a>.</p><p><button class="btn" onclick="location.reload()">Try again</button></p></div></div>';
  });
}
start();
})();
