const app = document.querySelector("#app");
const toastEl = document.querySelector("#toast");

const venues = [
  ["underground","Underground","Warehouses, fight clubs, basements and factories","#14121f","#5b3070","#2a2522"],
  ["urban","Urban","City streets, rooftops and landmarks","#1b2347","#e0785a","#33323d"],
  ["sporting","Sporting","Stadiums, boxing arenas and sports grounds","#0f1838","#2e5ea8","#2f6a3a"],
  ["historical","Historical","Castles, Roman arenas and medieval towns","#2a2035","#c9925a","#6b5a42"],
  ["fantasy","Fantasy","Mythical worlds, alien planets and supernatural places","#170f33","#7d3fb0","#2e2448"],
  ["survival","Survival","Jungles, deserts, forests and abandoned islands","#12301f","#d6b25a","#3d4a26"],
  ["custom","Custom","Describe absolutely any location","#151a30","#5a5f9a","#2b2d3f"]
];
const formats = [
  ["team","TEAMS","Team vs team","Teams work together against their rivals"],
  ["ffa","ALL","Free-for-all","Everyone fights everyone"],
  ["survival","LAST","Survival","Last fighter or team standing wins"],
  ["tournament","CUP","Tournament","Elimination rounds lead to a final"]
];
const rules = ["Anything goes","Hand-to-hand only","Weapons permitted","Realistic combat","No special abilities","Custom rules"];
const victories = ["Knockout","Unable to continue","Submission","Surrender","Last person standing","Team elimination","Judges' decision","Custom"];
const tones = [["realistic","Realistic"],["anime","Anime"],["absurd","Absurd"],["gritty","Gritty"]];
const depths = [["quick","Quick","10–15"],["standard","Standard","20–30"],["advanced","Advanced","35–50"],["ultimate","Ultimate","50–75"]];
const lengths = [["quick","Quick Scrap"],["epic","Epic Battle"],["cinematic","Cinematic"]];
const reveal = [["secret","Secret","Nobody sees other teams"],["partial","Partial","Looks visible, abilities hidden"],["open","Open","Everyone sees everything"]];

const defaultSettings = () => ({
  name:"", host:"", venue:"underground", custom:"", format:"team", bros:2, size:1, uneven:false,
  preset:"Anything goes", presetCustom:"", victory:"Knockout", victoryCustom:"",
  toggles:{death:false,alliances:true,betray:false,surrender:true,environment:true,hidden:true,found:false},
  tone:"absurd", depth:"standard", length:"epic", reveal:"secret"
});
let settings = defaultSettings();

const state = {
  battles: JSON.parse(localStorage.getItem("bro-battles") || "[]"),
  characters: JSON.parse(localStorage.getItem("bro-characters") || "[]")
};
function save() {
  localStorage.setItem("bro-battles", JSON.stringify(state.battles));
  localStorage.setItem("bro-characters", JSON.stringify(state.characters));
}
function uid() { return Math.random().toString(36).slice(2,8); }
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastEl.timer);
  toastEl.timer = setTimeout(()=>toastEl.classList.remove("show"),2200);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast("Copied"); }
  catch { toast("Press and hold to copy"); }
}

function route() {
  const hash = location.hash.slice(1) || "home";
  window.scrollTo(0,0);
  if (hash === "home") return home();
  if (hash === "create") return createView();
  if (hash === "characters") return charactersView();
  if (hash === "library") return libraryView();
  if (hash.startsWith("lobby-")) return lobbyView(hash.slice(6));
  if (hash.startsWith("reader-")) return readerView(hash.slice(7));
  if (hash.startsWith("character-")) return characterView(hash.slice(10));
  home();
}
window.addEventListener("hashchange", route);
function go(hash) { location.hash = hash; }

function heroScene() {
  return `<svg class="hero-art" viewBox="0 0 400 230" role="img" aria-label="Two fighters squaring up in a warehouse">
    ${venueBackdrop(400,230,"underground","hero")}
    <path d="M200 40 l24 47 52 8 -38 36 9 52 -47 -24 -47 24 9 -52 -38 -36 52 -8Z" fill="#fff3b0" stroke="#0b0b14" stroke-width="3"/>
    <text x="200" y="132" text-anchor="middle" font-family="Anton,Impact" font-size="34" fill="#0b0b14">VS</text>
    ${fighterFigure({name:"Kev",skin:"#e7b88f",outfit:"#3e3aa8",accent:"#e3fb6f",hair:"#2a1f1a"},105,212,1.05,false)}
    ${fighterFigure({name:"Saff",skin:"#8d5a3b",outfit:"#b5384b",accent:"#8f88ff",hair:"#ff8b6a"},295,212,1.05,true)}
  </svg>`;
}

function home() {
  const battles = state.battles.filter(b=>b.status==="done").reverse();
  app.innerHTML = `<div class="wrap">
    <section class="hero">
      ${heroScene()}
      <div class="hero-copy">
        <h1>Who's getting <em>scrapped?</em></h1>
        <p>Create your fighters. Gather your mates. Let the battle begin.</p>
        <button class="primary" data-go="create">Create new scrap <span>›</span></button>
      </div>
    </section>
    ${state.battles.length ? `<button class="card" style="width:100%;text-align:left;margin-top:14px" data-go="${state.battles.at(-1).status==="done"?"reader-":"lobby-"}${state.battles.at(-1).id}">
      <b>${esc(state.battles.at(-1).name)}</b><br><span class="muted small">${state.battles.at(-1).status==="done"?"Read the finished scrap":"Continue in the lobby"}</span>
    </button>` : ""}
    <div class="nav-grid">
      <button data-route="characters"><b>My characters</b><span>Reuse or remix your fighters</span></button>
      <button data-route="library"><b>Battle library</b><span>Every finished scrap</span></button>
      <button data-route="create"><b>New match</b><span>Choose venue and rules</span></button>
      <button data-route="library"><b>Leaderboards</b><span>Who keeps winning</span></button>
    </div>
    <div class="how">
      <div><span>01</span>Create your characters</div>
      <div><span>02</span>Build your teams</div>
      <div><span>03</span>Choose your battlefield</div>
      <div><span>04</span>Watch the scrap unfold</div>
    </div>
  </div>`;
}

function createView() {
  const fighters = settings.bros * settings.size;
  app.innerHTML = `<div class="wrap">
    <h1 style="font-size:44px">Set the match</h1>
    <p class="muted">The host sets the rules. Everyone builds their own fighters.</p>
    <div class="section"><div class="label">Name the scrap</div><input class="text-input" id="battleName" maxlength="60" placeholder="Sunday Night Scrap" value="${esc(settings.name)}"></div>
    <div class="section"><div class="label">Your bro name</div><input class="text-input" id="hostName" maxlength="30" placeholder="e.g. Jack" value="${esc(settings.host)}"></div>
    <div class="section"><div class="label">Venue <small>AI-style location</small></div><div class="grid3">
      ${venues.map(v=>`<button class="option ${settings.venue===v[0]?"on":""}" data-venue="${v[0]}"><b>${v[1]}</b><span>${v[2]}</span></button>`).join("")}
    </div>
    ${settings.venue==="custom"?`<textarea class="text-input" id="customVenue" style="margin-top:10px" placeholder="A Wetherspoons on Christmas Eve, just after last orders">${esc(settings.custom)}</textarea>`:""}
    </div>
    <div class="section"><div class="label">Format</div><div class="grid">
      ${formats.map(f=>`<button class="option ${settings.format===f[0]?"on":""}" data-format="${f[0]}" style="text-align:center"><span class="display">${f[1]}</span><b>${f[2]}</b><span>${f[3]}</span></button>`).join("")}
    </div></div>
    <div class="section grid">
      ${stepControl("bros","Bros",settings.bros,2,8)}
      ${stepControl("size","Fighters",settings.size,1,5)}
    </div>
    <div class="toggle"><span>Let each bro pick their own team size</span><button class="switch ${settings.uneven?"on":""}" data-toggle-setting="uneven" aria-label="Uneven teams"></button></div>
    <div class="section"><div class="label">Rules</div><div class="chips">${rules.map(r=>`<button class="chip ${settings.preset===r?"on":""}" data-preset="${esc(r)}">${r}</button>`).join("")}</div></div>
    ${settings.preset==="Custom rules"?`<div class="section"><input class="text-input" id="customRules" placeholder="Only kitchen utensils, no biting" value="${esc(settings.presetCustom)}"></div>`:""}
    <div class="section"><div class="label">How you win</div><div class="chips">${victories.map(v=>`<button class="chip ${settings.victory===v?"on":""}" data-victory="${esc(v)}">${v}</button>`).join("")}</div></div>
    ${settings.victory==="Custom"?`<div class="section"><input class="text-input" id="customVictory" placeholder="First to ring the bell" value="${esc(settings.victoryCustom)}"></div>`:""}
    <div class="section card" style="padding:4px 18px">
      ${toggleRow("death","Characters can die")}
      ${toggleRow("alliances","Temporary alliances")}
      ${toggleRow("betray","Teammates can betray")}
      ${toggleRow("surrender","Fighters can surrender")}
      ${toggleRow("environment","Use the surroundings")}
      ${toggleRow("hidden","Hidden abilities")}
      ${toggleRow("found","Weapons found in the venue")}
    </div>
    <div class="section"><div class="label">Tone</div><div class="chips">${tones.map(t=>`<button class="chip ${settings.tone===t[0]?"on":""}" data-tone="${t[0]}">${t[1]}</button>`).join("")}</div></div>
    <div class="section"><div class="label">Interview depth</div><div class="seg">${depths.map(d=>`<button class="${settings.depth===d[0]?"on":""}" data-depth="${d[0]}">${d[1]}</button>`).join("")}</div></div>
    <div class="section"><div class="label">Fight length</div><div class="seg">${lengths.map(l=>`<button class="${settings.length===l[0]?"on":""}" data-length="${l[0]}">${l[1]}</button>`).join("")}</div></div>
    <div class="section"><div class="label">Who sees what before the bell</div><div class="grid3">${reveal.map(r=>`<button class="option ${settings.reveal===r[0]?"on":""}" data-reveal="${r[0]}"><b>${r[1]}</b><span>${r[2]}</span></button>`).join("")}</div></div>
    <p class="small" style="text-align:center;margin:22px 0 14px"><b style="color:var(--lime)">${fighters} fighters · 7 chapters</b></p>
    <button class="primary" id="buildBattle">Build the battlefield <span>›</span></button>
  </div>`;
}
function stepControl(key,label,value,min,max) {
  return `<div><div class="label">${label}</div><div class="step"><button data-step="${key}" data-d="-1" ${value<=min?"disabled":""}>−</button><output>${value}<small>${key==="bros"?"bros":"each"}</small></output><button data-step="${key}" data-d="1" ${value>=max?"disabled":""}>+</button></div></div>`;
}
function toggleRow(key,label) {
  return `<div class="toggle"><span>${label}</span><button class="switch ${settings.toggles[key]?"on":""}" data-toggle="${key}" aria-label="${label}"></button></div>`;
}

function venueBackdrop(width,height,key,seed) {
  const v = venues.find(x=>x[0]===(key||"underground"));
  const sky1=v?.[3]||"#14121f", sky2=v?.[4]||"#5b3070", ground=v?.[5]||"#2a2522";
  return `<defs><linearGradient id="sky-${seed}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient></defs>
    <rect width="${width}" height="${height}" fill="url(#sky-${seed})"/>
    <circle cx="${width*.78}" cy="${height*.22}" r="${height*.1}" fill="#ffffff" opacity=".12"/>
    <rect y="${height*.75}" width="${width}" height="${height*.25}" fill="${ground}"/>
    <rect y="${height*.75}" width="${width}" height="3" fill="#0b0b14"/>
    <path d="M0 ${height*.74} L${width*.18} ${height*.58} L${width*.36} ${height*.74} L${width*.58} ${height*.54} L${width*.77} ${height*.74}Z" fill="#000" opacity=".22"/>`;
}

function fighterFigure(p,x,y,scale=1,flip=false) {
  const skin=p.skin||"#e0b48f", outfit=p.outfit||"#5b5bd6", accent=p.accent||"#e3fb6f";
  const sx=flip?-scale:scale;
  return `<g transform="translate(${x} ${y}) scale(${sx} ${scale})">
    <ellipse cx="0" cy="2" rx="24" ry="4" fill="#000" opacity=".35"/>
    <path d="M-12 -42 L-18 0 L-6 0 L0 -28 L6 0 L18 0 L12 -42Z" fill="${shade(outfit,.55)}" stroke="#0b0b14" stroke-width="3"/>
    <rect x="-17" y="-80" width="34" height="42" rx="10" fill="${outfit}" stroke="#0b0b14" stroke-width="3"/>
    <rect x="-17" y="-46" width="34" height="6" fill="${accent}" stroke="#0b0b14" stroke-width="2"/>
    <path d="M13 -72 L30 -62 L40 -76" stroke="#0b0b14" stroke-width="12" stroke-linecap="round" fill="none"/>
    <path d="M13 -72 L30 -62 L40 -76" stroke="${outfit}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <circle cx="40" cy="-77" r="7" fill="${skin}" stroke="#0b0b14" stroke-width="3"/>
    <ellipse cx="0" cy="-99" rx="24" ry="28" fill="${skin}" stroke="#0b0b14" stroke-width="3"/>
    <path d="M-24 -100 Q-21 -130 0 -130 Q21 -130 24 -100Z" fill="${p.hair||"#2a1f1a"}" stroke="#0b0b14" stroke-width="3"/>
    <circle cx="-8" cy="-101" r="3" fill="#0b0b14"/><circle cx="8" cy="-101" r="3" fill="#0b0b14"/>
    <path d="M-8 -87 Q0 -82 8 -87" fill="none" stroke="#0b0b14" stroke-width="3"/>
  </g>`;
}
function shade(hex,amount) {
  const n=parseInt(hex.slice(1),16);
  const r=Math.round(((n>>16)&255)*amount), g=Math.round(((n>>8)&255)*amount), b=Math.round((n&255)*amount);
  return "#"+[r,g,b].map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,"0")).join("");
}
function portrait(p) {
  const skin=p.skin||"#e0b48f", outfit=p.outfit||"#5b5bd6", accent=p.accent||"#e3fb6f";
  return `<svg class="portrait" viewBox="0 0 120 120" role="img" aria-label="${esc(p.name||"Fighter")}">
    <rect width="120" height="120" fill="${accent}"/><rect width="120" height="120" fill="#000" opacity=".08"/>
    <path d="M6 122 Q10 84 60 80 Q110 84 114 122Z" fill="${outfit}" stroke="#0b0b14" stroke-width="3"/>
    <rect x="52" y="72" width="16" height="11" fill="${skin}" stroke="#0b0b14" stroke-width="3"/>
    <ellipse cx="60" cy="55" rx="24" ry="28" fill="${skin}" stroke="#0b0b14" stroke-width="3"/>
    <path d="M36 51 Q34 23 60 22 Q86 23 84 51 Q73 36 60 36 Q47 36 36 51Z" fill="${p.hair||"#2a1f1a"}" stroke="#0b0b14" stroke-width="3"/>
    <circle cx="50" cy="57" r="3" fill="#0b0b14"/><circle cx="70" cy="57" r="3" fill="#0b0b14"/>
    <path d="M51 71 Q60 66 69 70" fill="none" stroke="#0b0b14" stroke-width="3"/>
  </svg>`;
}

function buildBattle() {
  settings.name=document.querySelector("#battleName")?.value.trim()||settings.name;
  settings.host=document.querySelector("#hostName")?.value.trim()||settings.host;
  settings.custom=document.querySelector("#customVenue")?.value.trim()||settings.custom;
  settings.presetCustom=document.querySelector("#customRules")?.value.trim()||settings.presetCustom;
  settings.victoryCustom=document.querySelector("#customVictory")?.value.trim()||settings.victoryCustom;
  const id=uid();
  const battle={
    id,name:settings.name||"The "+(venues.find(v=>v[0]===settings.venue)?.[1]||"Pub")+" Scrap",
    host:settings.host||"Host",settings:{...settings},status:"lobby",created:Date.now(),
    slots:Array.from({length:settings.bros},(_,i)=>({slot:i+1,name:i===0?(settings.host||"Host"):null,team:["Alpha","Bravo","Charlie","Delta","Echo","Foxtrot","Golf","Hotel"][i],size:settings.size,ready:i===0?false:false,fighters:[]}))
  };
  state.battles.push(battle); save(); go("lobby-"+id);
}

function lobbyView(id) {
  const battle=state.battles.find(b=>b.id===id);
  if(!battle) return app.innerHTML=`<div class="wrap"><h1>Scrap not found</h1></div>`;
  const venue=venues.find(v=>v[0]===battle.settings.venue)||venues[0];
  app.innerHTML=`<div class="wrap">
    <p class="muted" style="margin:0">Battle lobby · You’re the host</p>
    <h1 style="font-size:40px;margin:4px 0 16px">${esc(battle.name)}</h1>
    <div class="venue-card">
      <svg viewBox="0 0 400 150" role="img" aria-label="${esc(venue[1]+" venue")}">${venueBackdrop(400,150,venue[0],"lobby")}</svg>
      <div class="in"><h2>${esc(venue[1]==="Custom"?(battle.settings.custom||"Your custom arena"):venueName(venue))}</h2><p class="muted">${esc(venueDescription(venue,battle.settings.custom))}</p></div>
    </div>
    <div class="section"><div class="chips">
      <span class="chip">${formats.find(f=>f[0]===battle.settings.format)?.[2]}</span>
      <span class="chip">${battle.settings.bros} bros · ${battle.settings.size} each</span>
      <span class="chip">${esc(battle.settings.preset)}</span>
      <span class="chip">Win: ${esc(battle.settings.victory)}</span>
    </div></div>
    <div class="section"><div class="label">The bros <small>${battle.slots.filter(s=>s.ready).length}/${battle.settings.bros} ready</small></div>
      ${battle.slots.map((s,i)=>`<div class="slot">
        <div class="avatar" style="background:${["#e3fb6f","#8f88ff","#ff8b6a","#5fd4c4","#ffcf5a","#ff6fa8","#7ec0ff","#c08bff"][i]}">${esc((s.name||"Open")[0].toUpperCase())}</div>
        <div class="who"><b>${esc(s.name||"Open slot")}</b><span class="small">Team ${esc(s.team)} · ${s.fighters.filter(f=>f.locked).length}/${s.size} fighters locked</span><div class="minis">${Array.from({length:s.size},(_,n)=>s.fighters[n]?.locked?`<span class="mini" style="overflow:hidden">${portrait(s.fighters[n].profile).replace('class="portrait"','style="width:36px;height:36px;border-width:2px"')}</span>`:"<span class='mini' style='border:2px dashed #3a3d5c'></span>").join("")}</div></div>
        <span class="pill ${s.ready?"ok":""}">${s.ready?"Ready":s.name?"Building":"Waiting"}</span>
        <div class="actions">${i===0?`<button class="secondary hot small-button" data-character="${id}-${i+1}-1">Build my fighter</button>`:`<button class="secondary small-button" data-copy="${esc(location.origin+location.pathname+"#lobby-"+id)}">Copy invite</button>`}</div>
      </div>`).join("")}
    </div>
    <div class="section"><button class="primary" id="startBattle">${battle.status==="done"?"Read the scrap":"Start the scrap"} <span>›</span></button></div>
  </div>`;
}
function venueName(v){return {Underground:"The Knackered Foundry",Urban:"Rain Street Roofline",Sporting:"The Palladium Arena",Historical:"The Ember Amphitheatre",Fantasy:"Blackstar Cradle",Survival:"The Saltwood Expanse"}[v[1]]||"The Bro Scrap";}
function venueDescription(v,custom){return custom||`${v[2].replace(/and /,"and dynamic ")}. A persistent venue with changing zones, hazards and tactical advantages.`;}

function makeProfile(name="Maverick", index=0) {
  const palettes=[
    ["#e0b48f","#5b5bd6","#e3fb6f","#2a1f1a"],
    ["#8d5a3b","#b5384b","#8f88ff","#ff8b6a"],
    ["#f0c89e","#2f7f73","#ffcf5a","#55331f"],
    ["#b98969","#aa4d55","#5fd4c4","#17151a"]
  ][index%4];
  return {name,skin:palettes[0],outfit:palettes[1],accent:palettes[2],hair:palettes[3],title:index?"The problem with directions":"The Croydon Hammer",tagline:index?"Fast hands. Faster excuses.":"Calm until the bins come out.",look:index?"Lean, sharp-eyed street fighter with a bright jacket":"Wide-set bruiser in hi-vis workwear",strengths:["Heavy hooks","Good reactions"],weaknesses:["Runs out of stamina","Reacts badly to provocation"],limits:"No superhuman recovery",weapons:index?"Switchblade—defensive, not carried":"None",signature:index?"Lantern Step":"The Bin Lid Slam",voice:"Dry, blunt London banter",catchphrase:index?"Keep up, mate.":"Bins are out, son.",temperament:"Competitive and short-tempered",stats:{strength:index?6:9,speed:index?9:5,stamina:index?7:5,durability:index?6:8,technique:index?8:5,intelligence:index?7:6,adaptability:index?8:6,resilience:index?7:8,teamwork:index?5:7,special:index?4:3}};
}

function characterView(payload) {
  const [battleId,slot,n="1"]=payload.split("-");
  const battle=state.battles.find(b=>b.id===battleId);
  if(!battle) return app.innerHTML=`<div class="wrap"><h1>Scrap not found</h1></div>`;
  const existing=battle.slots.find(s=>s.slot==slot)?.fighters?.[+n-1];
  if(existing?.locked) return fighterCardView(battle,slot,n,existing.profile);
  app.innerHTML=`<div class="wrap">
    <button class="secondary small-button" data-go="lobby-${battleId}">‹ Lobby</button>
    <h1 style="font-size:40px;margin:14px 0 4px">Build fighter ${n}</h1>
    <p class="muted">Team ${esc(battle.slots.find(s=>s.slot==slot)?.team||"Alpha")} · ${esc(battle.name)}</p>
    <div class="section question-card">
      <div class="category">Identity</div>
      <h2>What’s your fighter called, and who are they?</h2>
      <textarea class="text-input" id="fighterAnswer" placeholder="A retired bin man from Croydon who never lost an arm-wrestle"></textarea>
      <button class="hint" id="useExample">Not sure? <b>Tap to use an example</b></button>
    </div>
    <div class="section question-card">
      <div class="category">Appearance</div>
      <h2>What do they look like?</h2>
      <textarea class="text-input" id="fighterLook" placeholder="Six foot four, shaved head, hi-vis vest, one gold tooth"></textarea>
    </div>
    <div class="section question-card">
      <div class="category">Fighting style</div>
      <h2>How do they fight?</h2>
      <textarea class="text-input" id="fighterStyle" placeholder="Heavy haymakers, then sits on you"></textarea>
    </div>
    <div class="section"><button class="primary" id="forgeFighter" data-battle="${battleId}" data-slot="${slot}" data-n="${n}">Forge the fighter <span>›</span></button></div>
  </div>`;
}

function forgeFighter() {
  const button=document.querySelector("#forgeFighter");
  const battleId=button.dataset.battle, slot=+button.dataset.slot, n=+button.dataset.n;
  const battle=state.battles.find(b=>b.id===battleId);
  const name=(document.querySelector("#fighterAnswer").value.match(/[A-Za-z][A-Za-z '-]{1,20}/)||[])[0]?.trim() || "Maverick";
  const profile=makeProfile(name,n);
  const answer=document.querySelector("#fighterAnswer").value;
  const look=document.querySelector("#fighterLook").value;
  if(look) profile.look=look;
  const style=document.querySelector("#fighterStyle").value;
  if(style) profile.signature=style;
  const fighter={profile,answers:[answer,look,style],locked:true};
  const slotData=battle.slots.find(s=>s.slot===slot);
  slotData.fighters[n-1]=fighter;
  slotData.ready=true;
  state.characters.push({id:uid(),profile}); save();
  fighterCardView(battle,slot,n,profile);
}

function fighterCardView(battle,slot,n,p) {
  app.innerHTML=`<div class="wrap">
    <button class="secondary small-button" data-go="lobby-${battle.id}">‹ Lobby</button>
    <div class="section card">
      <div class="fighter-card"><div>${portrait(p)}</div><div><h2>${esc(p.name)}</h2><div class="title">${esc(p.title)}</div><p>${esc(p.tagline)}</p></div></div>
      ${statsHTML(p.stats)}
      <div class="kv">
        <div><b>Look</b>${esc(p.look)}</div><div><b>Strengths</b>${esc(p.strengths.join(" · "))}</div><div><b>Weaknesses</b>${esc(p.weaknesses.join(" · "))}</div><div><b>Weapons</b>${esc(p.weapons)}</div><div><b>Signature move</b>${esc(p.signature)}</div><div><b>Voice</b>${esc(p.voice)} · “${esc(p.catchphrase)}”</div>
      </div>
    </div>
    <div class="section"><p><span class="pill ok">Locked for this scrap</span></p><button class="primary" data-go="lobby-${battle.id}">Back to the lobby <span>›</span></button></div>
  </div>`;
}
function statsHTML(stats) {
  const labels={strength:"Strength",speed:"Speed",stamina:"Stamina",durability:"Durability",technique:"Technique",intelligence:"Intelligence",adaptability:"Adaptability",resilience:"Mental grit",teamwork:"Teamwork",special:"Special"};
  return `<div class="stats">${Object.entries(labels).map(([k,l])=>{const v=stats?.[k]||5;return `<div><span>${l}</span><span class="stat-bar"><i style="width:${v*10}%"></i></span><b>${v}</b></div>`}).join("")}</div>`;
}

function startBattle(button) {
  const id=location.hash.slice(7);
  const battle=state.battles.find(b=>b.id===id);
  if(!battle) return;
  battle.slots.forEach((slot,i)=>{
    slot.ready=true;
    if(!slot.fighters.length) {
      for(let n=0;n<slot.size;n++){
        slot.fighters[n]={locked:true,profile:makeProfile(["Bot Barry","Bot Shaz","Bot Dazza","Bot Precious","Bot Gaz","Bot Tel","Bot Bev","Bot Nige"][i+n]||"Rival "+(i+n+1),i+n)};
      }
    }
  });
  battle.status="done";
  battle.result={winner:"Team "+battle.slots[Math.floor(Math.random()*battle.slots.length)].team,summary:"The final exchange came down to timing, nerve and one very unfortunate missed step.",turning:"A rival exposed a stamina weakness, but the arena shifted at exactly the wrong moment."};
  save();
  button.disabled=true;
  go("reader-"+id);
}

function readerView(id) {
  const battle=state.battles.find(b=>b.id===id);
  if(!battle) return app.innerHTML=`<div class="wrap"><h1>Scrap not found</h1></div>`;
  const fighters=battle.slots.flatMap(s=>s.fighters.map(f=>f.profile));
  const sample=fighters.length?fighters:[makeProfile("Kev"),makeProfile("Saff",1)];
  const chapters=[
    ["The opening","Two rivals enter beneath the arena lights."],
    ["The confrontation","Names are traded, then the smiles disappear."],
    ["The first exchange","A clean opening strike changes the pace."],
    ["The escalation","The whole arena becomes part of the fight."],
    ["The turning point","A weakness is exposed at the worst possible moment."],
    ["The climax","No team can afford to blink."],
    ["The aftermath","The winner raises a hand while the defeated learn to live with it."]
  ];
  let chapter=0;
  const venue=venues.find(v=>v[0]===battle.settings.venue)||venues[0];
  const render=()=>{
    const [title,caption]=chapters[chapter];
    const primary=sample[chapter%sample.length];
    app.innerHTML=`<div class="prog"></div><div class="wrap reader">
      <p class="muted" style="margin:0">${esc(venueName(venue))} · ${esc(battle.name)}</p>
      <h1 style="margin:4px 0 12px">${esc(battle.name)}</h1>
      <div class="tabs">${chapters.map((c,i)=>`<button class="${i===chapter?"on":""}" data-chapter="${i}" aria-label="${esc(c[0])}">${i+1}</button>`).join("")}<button class="${chapter===7?"on":""}" data-chapter="7">Result</button></div>
      ${chapter<7?`<div class="section">
        <p class="muted" style="margin:0 0 4px">Chapter ${chapter+1} · ${esc(chapters[chapter][0])}</p>
        <h2 style="font-size:34px;margin-bottom:14px">${esc(title)}</h2>
        <div class="panel">${battleScene(battle,primary,chapter)}<div class="caption">${esc(caption)}</div></div>
        <div class="story">${chapterStory(battle,primary,sample,chapter)}</div>
      </div>`:resultView(battle,sample)}
    </div>`;
  };
  window.readerRender=render;
  window.readerSetChapter=(n)=>{chapter=n;render();};
  render();
}

function battleScene(battle,primary,chapter) {
  const venue=venues.find(v=>v[0]===battle.settings.venue)||venues[0];
  const width=400,height=240;
  const second={...primary,outfit:shade(primary.accent||"#8f88ff",.75)};
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Battle scene">
    ${venueBackdrop(width,height,venue[0],"reader"+chapter)}
    <path d="M200 70 l28 58 64 8 -46 44 11 60 -57 -30 -57 30 11 -60 -46 -44 64 -8Z" fill="#fff3b0" stroke="#0b0b14" stroke-width="3" opacity=".9"/>
    ${fighterFigure(primary,110,212,1.02,false)}
    ${fighterFigure(second,290,212,1.02,true)}
  </svg>`;
}
function chapterStory(battle,p,all,i) {
  const rival=all[(i+1)%all.length];
  const paragraphs=[
    `The crowd expected theatre, but ${p.name} made it look like a warning. ${p.catchphrase ? "“"+p.catchphrase+"” " : ""}${rival.name} answered with a smile that didn't reach the eyes.`,
    `${rival.name} stepped in first. ${p.name} stayed patient, reading the shoulders and the feet. One mistake was all the opening the city could offer.`,
    `The opening exchange was short and vicious. ${p.signature} turned the first clash in ${p.name}'s favour, sending sparks and loose metal across the arena.`,
    `Teammates closed the angles and the fight became a moving problem. ${battle.settings.venue==="sporting"?"A dugout collapsed under the pressure.":"The environment stopped being decoration."}`,
    `At the turning point, ${rival.name} found the weakness everyone had hoped would stay hidden. ${p.name} hesitated for half a heartbeat.`,
    `Nothing about the climax was neat. ${p.name} adapted, ${rival.name} risked everything, and the final decision arrived in a single brutal exchange.`,
    `When the noise faded, ${battle.result?.winner || "Team Alpha"} stood in the middle of it all. The losers respected the result. The winners knew they would remember it forever.`
  ];
  return paragraphs.map((t,idx)=>idx===i||i===6?`<p>${esc(t)}</p>`:`<p>${esc(t)}</p>`).join("");
}
function resultView(battle,all) {
  const winner=battle.result?.winner||"Team Alpha";
  return `<div class="section winner"><div class="label-win">WINNER</div><h2>${esc(winner)}</h2>
    <p>${esc(battle.result?.summary||"A decisive final exchange.")}</p></div>
    <div class="section card"><div class="label">How it went</div><p>${esc(battle.result?.turning||"The turning point came at exactly the wrong time.")}</p></div>
    <div class="section"><div class="label">Final fighters</div>${all.slice(0,4).map(p=>`<div class="card" style="display:flex;gap:12px;align-items:center;margin-bottom:8px"><div style="width:72px">${portrait(p)}</div><b>${esc(p.name)}</b></div>`).join("")}</div>
    <div class="section row"><button class="secondary hot" id="copyResult">Copy result</button><button class="secondary" data-go="create">New scrap</button></div>`;
}

document.addEventListener("click",e=>{
  const routeEl=e.target.closest("[data-route]");
  if(routeEl){go(routeEl.dataset.route);return;}
  const goEl=e.target.closest("[data-go]");
  if(goEl){go(goEl.dataset.go);return;}
  const copyEl=e.target.closest("[data-copy]");
  if(copyEl){copyText(copyEl.dataset.copy);return;}
  const charEl=e.target.closest("[data-character]");
  if(charEl){go("character-"+charEl.dataset.character);return;}
  const openChar=e.target.closest("[data-character-open]");
  if(openChar){
    const c=state.characters[+openChar.dataset.characterOpen];
    if(c) alert(c.profile.name+" — "+c.profile.title);
    return;
  }
  if(location.hash==="")return;
  const step=e.target.closest("[data-step]");
  if(step){const k=step.dataset.step,d=+step.dataset.d;settings[k]=Math.max(k==="bros"?2:1,Math.min(k==="bros"?8:5,settings[k]+d));createView();return;}
  const venue=e.target.closest("[data-venue]");
  if(venue){settings.venue=venue.dataset.venue;createView();return;}
  const format=e.target.closest("[data-format]");
  if(format){settings.format=format.dataset.format;createView();return;}
  const preset=e.target.closest("[data-preset]");
  if(preset){settings.preset=preset.dataset.preset;createView();return;}
  const victory=e.target.closest("[data-victory]");
  if(victory){settings.victory=victory.dataset.victory;createView();return;}
  const tone=e.target.closest("[data-tone]");
  if(tone){settings.tone=tone.dataset.tone;createView();return;}
  const depth=e.target.closest("[data-depth]");
  if(depth){settings.depth=depth.dataset.depth;createView();return;}
  const length=e.target.closest("[data-length]");
  if(length){settings.length=length.dataset.length;createView();return;}
  const revealEl=e.target.closest("[data-reveal]");
  if(revealEl){settings.reveal=revealEl.dataset.reveal;createView();return;}
  const toggle=e.target.closest("[data-toggle]");
  if(toggle){settings.toggles[toggle.dataset.toggle]=!settings.toggles[toggle.dataset.toggle];createView();return;}
  const toggleSetting=e.target.closest("[data-toggle-setting]");
  if(toggleSetting){settings[toggleSetting.dataset.toggleSetting]=!settings[toggleSetting.dataset.toggleSetting];createView();return;}
  if(e.target.id==="buildBattle")buildBattle();
  if(e.target.id==="startBattle")startBattle(e.target);
  if(e.target.id==="forgeFighter")forgeFighter();
  if(e.target.id==="copyResult"){
    const id=location.hash.slice(7),b=state.battles.find(x=>x.id===id);
    copyText(`${b.name}: ${b.result?.winner||"Team Alpha"} won.`);
  }
  if(e.target.id==="useExample"){
    const area=document.querySelector("#fighterAnswer");
    if(area) area.value="Big Kev, a retired bin man from Croydon who never lost an arm-wrestle";
  }
  const chapter=e.target.closest("[data-chapter]");
  if(chapter){
    if(window.readerSetChapter) window.readerSetChapter(+chapter.dataset.chapter);
    return;
  }
});

function charactersView() {
  app.innerHTML=`<div class="wrap"><h1 style="font-size:44px">My characters</h1><p class="muted">Every fighter you lock is saved here.</p>
  <div class="section" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">${state.characters.length?state.characters.map((c,i)=>`<button class="card" data-character-open="${i}" style="text-align:left;padding:10px"><div style="max-width:150px">${portrait(c.profile)}</div><b>${esc(c.profile.name)}</b><br><span class="small">${esc(c.profile.title)}</span></button>`).join(""):"<p class='muted'>No fighters yet. Create a scrap and build one.</p>"}</div>
  <div class="section"><button class="primary" data-go="create">Create new scrap <span>›</span></button></div></div>`;
}
function libraryView() {
  const finished=state.battles.filter(b=>b.status==="done");
  app.innerHTML=`<div class="wrap"><h1 style="font-size:44px">Battle library</h1><p class="muted">${finished.length} finished scrap${finished.length===1?"":"s"}.</p>
  <div class="section library-list">${finished.length?finished.map((b,i)=>`<button data-go="reader-${b.id}"><span class="rank">${i+1}</span><span><b>${esc(b.name)}</b><br><span class="small">${esc(b.result?.winner||"No winner yet")} won</span></span></button>`):"<p class='muted'>No finished scraps yet.</p>"}</div></div>`;
}

route();
