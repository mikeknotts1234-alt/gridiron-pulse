/* GRIDIRON PULSE
   Multi-division college football hub.
   Included records are clearly labeled demo/sample data.
   Connect a licensed/verified provider before displaying live claims.
*/
(() => {
  "use strict";

  const DIVISIONS = {
    FBS: { label: "FBS", description: "FBS — bowl games and the College Football Playoff.", postseason: "Bowl games and the College Football Playoff.", format: "FBS postseason overview" },
    FCS: { label: "FCS", description: "FCS — Division I football with a national championship playoff.", postseason: "FCS national championship playoff.", format: "FCS postseason overview" },
    D2: { label: "Division II", description: "NCAA Division II — conference races and national championship playoffs.", postseason: "Division II national championship playoff.", format: "Division II postseason overview" },
    D3: { label: "Division III", description: "NCAA Division III — conference races and national championship playoffs.", postseason: "Division III national championship playoff.", format: "Division III postseason overview" }
  };

  const STORE = {
    division: "gp_division_v1",
    favoriteTeams: "gp_favorite_teams_v1",
    favoritePlayers: "gp_favorite_players_v1",
    watchlist: "gp_watchlist_v1"
  };

  // Demonstration records only. Replace these arrays with provider responses.
  const SAMPLE = {
    FBS: {
      teams: [
        ["Georgia","SEC","12-1","9-0","W5"],["Ohio State","Big Ten","11-2","8-1","W3"],
        ["Oregon","Big Ten","11-2","8-1","W2"],["Texas","SEC","10-3","7-2","W1"],
        ["Notre Dame","Independent","10-2","—","W4"],["Penn State","Big Ten","10-2","7-2","W2"]
      ],
      players: [
        ["Jordan Example","QB","Example State","Passing yards","3,420"],
        ["Marcus Sample","RB","North College","Rushing yards","1,245"],
        ["Eli Placeholder","WR","Central University","Receiving yards","1,108"]
      ],
      games: [
        ["Sample State","Central College","Sat · 12:00 PM","Upcoming"],
        ["North University","Valley Tech","Sat · 3:30 PM","Upcoming"],
        ["East College","West State","Final · 28–21","Final"]
      ]
    },
    FCS: {
      teams: [
        ["North Dakota State","MVFC","11-2","7-1","W4"],["Montana State","Big Sky","10-3","7-1","W3"],
        ["South Dakota State","MVFC","9-3","6-2","W2"],["Montana","Big Sky","9-4","6-2","W1"],
        ["Villanova","CAA","9-3","6-2","W2"],["Idaho","Big Sky","8-4","5-3","W1"]
      ],
      players: [["Avery Example","QB","Prairie State","Passing yards","3,105"],["Dylan Sample","RB","Mountain College","Rushing yards","1,190"]],
      games: [["Prairie State","Mountain College","Sat · 1:00 PM","Upcoming"],["River University","Pioneer Tech","Final · 24–17","Final"]]
    },
    D2: {
      teams: [
        ["Ferris State","GLIAC","12-1","8-0","W8"],["Colorado School of Mines","RMAC","11-2","8-1","W4"],
        ["Harding","GAC","11-2","8-0","W6"],["Valdosta State","GSC","10-2","7-1","W3"],
        ["Pittsburg State","MIAA","9-3","7-2","W2"],["Slippery Rock","PSAC","9-2","7-1","W2"]
      ],
      players: [["Casey Example","QB","Lakeside College","Passing yards","2,890"],["Taylor Sample","RB","Summit University","Rushing yards","1,075"]],
      games: [["Lakeside College","Summit University","Sat · 1:00 PM","Upcoming"],["Western Tech","Eastern State","Final · 31–20","Final"]]
    },
    D3: {
      teams: [
        ["North Central","CCIW","13-1","8-0","W9"],["Mount Union","OAC","12-1","8-0","W7"],
        ["UW–Whitewater","WIAC","11-2","7-0","W5"],["Johns Hopkins","Centennial","10-2","8-0","W4"],
        ["Susquehanna","Landmark","9-2","7-0","W3"],["RPI","Liberty League","9-2","6-1","W2"]
      ],
      players: [["Morgan Example","QB","Elm College","Passing yards","2,710"],["Riley Sample","WR","Hill University","Receiving yards","980"]],
      games: [["Elm College","Hill University","Sat · 12:00 PM","Upcoming"],["Lake College","Forest State","Final · 21–14","Final"]]
    }
  };

  const NEWS_CATEGORIES = ["Playoffs","Conference","Players","Teams"];
  let division = safeGet(STORE.division, "FBS");
  if (!DIVISIONS[division]) division = "FBS";
  let currentView = "dashboard";
  let newsFilter = "All";
  let statCategory = "passing";
  let scheduleFilter = "All";
  let searchTerm = "";
  let toastTimer;
  let liveGames = null;
  let installPrompt = null;
  const divisionCode = {FBS:"fbs",FCS:"fcs",D2:"ii",D3:"iii"};

  const $ = id => document.getElementById(id);
  const readArray = key => {
    try { const value = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(value) ? value : []; }
    catch { return []; }
  };
  function safeGet(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } }
  function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { toast("Storage unavailable in this browser."); } }
  function esc(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function toast(message) {
    const el = $("toast"); if (!el) return;
    el.textContent = message; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2300);
  }
  function currentData() { return SAMPLE[division]; }
  function teamId(name) { return `${division}:team:${name}`; }
  function playerId(name) { return `${division}:player:${name}`; }

  function setDivision(next) {
    if (!DIVISIONS[next]) return;
    division = next;
    try { localStorage.setItem(STORE.division, division); } catch {}
    document.querySelectorAll(".division-option").forEach(btn => btn.classList.toggle("selected", btn.dataset.division === division));
    $("divisionBadge").textContent = DIVISIONS[division].label;
    $("divisionDescription").textContent = DIVISIONS[division].description;
    $("rankingDivisionLabel").textContent = `${DIVISIONS[division].label} rankings`;
    $("championshipTitle").textContent = `${DIVISIONS[division].label} postseason`;
    $("championshipDescription").textContent = DIVISIONS[division].postseason;
    $("dataStatus").textContent = "DEMO MODE · SAMPLE DATA";
    renderAll();
    if(safeGet("gp_backend_url_v1","")) connectLiveData(); else liveGames=null;
  }

  function showView(view) {
    if (view === "more") view = "standings";
    if (!$(`view-${view}`)) view = "dashboard";
    currentView = view;
    document.querySelectorAll(".view").forEach(el => el.classList.toggle("active", el.id === `view-${view}`));
    document.querySelectorAll(".nav-btn").forEach(el => el.classList.toggle("active", el.dataset.view === view || (view === "standings" && el.dataset.view === "more")));
    window.scrollTo({top: 0, behavior: "smooth"});
  }

  function renderMetrics() {
    const data = currentData();
    const metrics = [
      ["Teams indexed", data.teams.length, "Sample directory entries"],
      ["Tracked players", readArray(STORE.watchlist).filter(x => x.startsWith(`${division}:`)).length, "Your division watchlist"],
      ["Conferences", new Set(data.teams.map(t => t[1])).size, "In sample directory"],
      ["Games listed", data.games.length, "Sample schedule entries"]
    ];
    $("overviewMetrics").innerHTML = metrics.map(m => `<div class="metric-card"><strong>${esc(m[1])}</strong><span>${esc(m[0])}<br>${esc(m[2])}</span></div>`).join("");
  }

  function newsItems() {
    const name = DIVISIONS[division].label;
    return [
      {cat:"Playoffs",title:`${name} postseason picture: format and selection guide`,body:"Review the championship pathway, selection process and key dates for this division.",date:"Division guide"},
      {cat:"Conference",title:`Conference races to watch in ${name}`,body:"Compare conference standings and keep an eye on the teams shaping the postseason field.",date:"Conference desk"},
      {cat:"Players",title:`Players to follow across ${name}`,body:"Build a personal watchlist and track player performance as verified statistics become available.",date:"Player tracker"},
      {cat:"Teams",title:`Team directory expanded for ${name}`,body:"Explore schools, conference affiliations, schedules and team profiles.",date:"Gridiron Pulse"}
    ];
  }

  function renderNews() {
    const items = newsItems().filter(n => newsFilter === "All" || n.cat === newsFilter);
    const card = n => `<article class="news-card"><div><span class="tag">${esc(n.cat)}</span><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><p class="muted">${esc(n.date)} · Demo content</p></div></article>`;
    $("featuredNews").innerHTML = newsItems().slice(0,3).map(card).join("");
    $("newsList").innerHTML = items.length ? items.map(card).join("") : `<div class="empty-state">No headlines match this filter.</div>`;
  }

  function renderSchedule() {
    const sourceGames = liveGames || currentData().games;
    const games = sourceGames.filter(g => scheduleFilter === "All" || g[3] === scheduleFilter);
    const markup = games.map(g => `<div class="schedule-item"><div><strong>${esc(g[0])} vs. ${esc(g[1])}</strong><div class="muted">${esc(g[2])}</div></div><span class="tag">${esc(g[3])}</span></div>`).join("");
    $("dashboardSchedule").innerHTML = sourceGames.slice(0,3).map(g => `<div class="compact-row"><span>${esc(g[0])} vs. ${esc(g[1])}</span><span class="muted">${esc(g[2])}</span></div>`).join("");
    $("scheduleList").innerHTML = markup || `<div class="empty-state">No games match this filter.</div>`;
  }

  function populateConferenceSelects() {
    const conferences = [...new Set(currentData().teams.map(t => t[1]))].sort();
    ["conferenceFilter","standingsConference"].forEach(id => {
      const select = $(id), previous = select.value;
      select.innerHTML = `<option value="All">All conferences</option>` + conferences.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
      if (conferences.includes(previous)) select.value = previous;
    });
  }

  function renderTeams() {
    const q = ($("teamSearch").value || searchTerm).toLowerCase();
    const conf = $("conferenceFilter").value;
    const favorites = readArray(STORE.favoriteTeams);
    const teams = currentData().teams.filter(t => (!q || t.join(" ").toLowerCase().includes(q)) && (conf === "All" || t[1] === conf));
    $("teamsGrid").innerHTML = teams.length ? teams.map(t => {
      const id = teamId(t[0]), fav = favorites.includes(id);
      return `<article class="team-card"><div class="team-top"><span class="tag">${esc(division)} · ${esc(t[1])}</span><button class="star-btn" data-fav-team="${esc(t[0])}" aria-label="${fav?"Remove":"Add"} ${esc(t[0])} ${fav?"from":"to"} favorites">${fav?"★":"☆"}</button></div><h3>${esc(t[0])}</h3><div class="team-meta">Sample record: ${esc(t[2])} · Conf: ${esc(t[3])} · Streak: ${esc(t[4])}</div><div class="card-actions"><button class="small-btn" data-team-details="${esc(t[0])}">Team profile</button><button class="small-btn" data-team-schedule="${esc(t[0])}">Schedule</button></div></article>`;
    }).join("") : `<div class="empty-state">No teams found. Try another search or conference.</div>`;
  }

  function playerRows() {
    const base = currentData().players.map(p => ({name:p[0],pos:p[1],school:p[2],stat:p[3],value:p[4],sample:true}));
    const custom = readArray(STORE.watchlist).filter(x => x.startsWith(`${division}:custom:`)).map(x => {
      const parts = x.split(":"); return {name:parts[2],pos:parts[3] || "—",school:parts[4] || "Custom entry",stat:"Tracking",value:"—",sample:false};
    });
    return [...base,...custom];
  }

  function renderPlayers() {
    const q = $("playerSearch").value.toLowerCase();
    const pos = $("positionFilter").value;
    const favorites = readArray(STORE.favoritePlayers);
    const onlyFav = $("watchFilter").value === "Favorites";
    const rows = playerRows().filter(p => (!q || `${p.name} ${p.pos} ${p.school}`.toLowerCase().includes(q)) && (pos === "All" || p.pos === pos) && (!onlyFav || favorites.includes(playerId(p.name))));
    $("playersGrid").innerHTML = rows.length ? rows.map(p => {
      const fav = favorites.includes(playerId(p.name));
      return `<article class="player-card"><div class="team-top"><span class="tag">${esc(p.pos)} · ${esc(division)}</span><button class="star-btn" data-fav-player="${esc(p.name)}" aria-label="${fav?"Remove":"Add"} ${esc(p.name)} ${fav?"from":"to"} favorites">${fav?"★":"☆"}</button></div><h3>${esc(p.name)}</h3><div class="player-meta">${esc(p.school)}</div><p>${esc(p.stat)}: <strong>${esc(p.value)}</strong></p><div class="card-actions"><button class="small-btn" data-player-details="${esc(p.name)}">Player profile</button></div>${p.sample?'<span class="muted">Illustrative sample player</span>':''}</article>`;
    }).join("") : `<div class="empty-state">No players match your filters. Track a player to add a custom watchlist entry.</div>`;
    $("watchlistCountLabel") && ($("watchlistCountLabel").textContent = `Tracked: ${readArray(STORE.watchlist).filter(x => x.startsWith(`${division}:`)).length} players`);
  }

  const STAT_ROWS = {
    passing:[["1","Sample QB","Example State","3,420","28","8"],["2","Placeholder QB","North College","3,105","25","6"]],
    rushing:[["1","Sample RB","North College","1,245","14","—"],["2","Placeholder RB","Mountain College","1,190","12","—"]],
    receiving:[["1","Sample WR","Central University","1,108","11","—"],["2","Placeholder WR","Hill University","980","9","—"]],
    defense:[["1","Sample LB","Prairie State","112","4","—"],["2","Placeholder DB","Valley Tech","6","3","—"]],
    team:[["1","Example State","—","485.2","38.1","—"],["2","North College","—","461.7","35.4","—"]]
  };
  function renderStats() {
    const rows = STAT_ROWS[statCategory];
    const headers = statCategory === "passing" ? ["#","Player","School","Yards","TD","INT"] :
      statCategory === "rushing" || statCategory === "receiving" ? ["#","Player","School","Yards","TD","—"] :
      statCategory === "defense" ? ["#","Player","School","Tackles","INT","—"] : ["#","Team","Conference","Yards/game","Points/game","—"];
    $("statsHead").innerHTML = `<tr>${headers.map(h=>`<th>${esc(h)}</th>`).join("")}</tr>`;
    $("statsBody").innerHTML = rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("");
  }

  function renderRankings() {
    $("dashboardRankings").innerHTML = currentData().teams.slice(0,4).map((t,i)=>`<div class="compact-row"><span><strong>${i+1}.</strong> ${esc(t[0])}</span><span class="muted">${esc(t[2])}</span></div>`).join("");
    $("rankingsBody").innerHTML = currentData().teams.map((t,i)=>`<tr><td>${i+1}</td><td>${esc(t[0])}</td><td>${esc(t[1])}</td><td>${esc(t[2])}</td><td>—</td></tr>`).join("");
  }

  function renderStandings() {
    const conf = $("standingsConference").value, sort = $("standingsSort").value;
    const teams = currentData().teams.filter(t=>conf==="All"||t[1]===conf).slice().sort((a,b)=>{
      const parse = s=>s.split("-").map(Number);
      const idx = sort==="overall"?2:3, aa=parse(a[idx]), bb=parse(b[idx]);
      return (bb[0]-bb[1])-(aa[0]-aa[1]);
    });
    $("standingsBody").innerHTML = teams.map((t,i)=>`<tr><td>${i+1}</td><td>${esc(t[0])}</td><td>${esc(t[1])}</td><td>${esc(t[3])}</td><td>${esc(t[2])}</td><td>${esc(t[4])}</td></tr>`).join("") || `<tr><td colspan="6">No sample standings available.</td></tr>`;
  }

  function renderChampionship() {
    const label = DIVISIONS[division].label;
    const cards = division === "FBS"
      ? [["Bowl season","Bowl schedule and postseason matchups"],["College Football Playoff","Playoff bracket and selection information"],["National title","Championship game information"]]
      : [["Selection","Selection and playoff qualification information"],["National playoff","Bracket, rounds and results"],["Championship","National championship game information"]];
    $("bracketOverview").innerHTML = cards.map(c=>`<article class="bracket-card"><span class="tag">${esc(label)}</span><h3>${esc(c[0])}</h3><p>${esc(c[1])}. Connect a verified data feed for current bracket details.</p></article>`).join("");
    $("championshipHistory").innerHTML = `<div class="empty-state">Championship history for ${esc(label)} will appear here when a verified historical data source is connected.</div>`;
  }

  function renderFavorites() {
    const teams = readArray(STORE.favoriteTeams).filter(x=>x.startsWith(`${division}:`));
    const players = readArray(STORE.favoritePlayers).filter(x=>x.startsWith(`${division}:`));
    $("favoriteTeams").innerHTML = teams.length ? teams.map(x=>`<div class="compact-row">${esc(x.split(":").slice(2).join(":"))}<span class="tag">${esc(division)}</span></div>`).join("") : `<div class="empty-state">No favorite teams saved for this division.</div>`;
    $("favoritePlayers").innerHTML = players.length ? players.map(x=>`<div class="compact-row">${esc(x.split(":").slice(2).join(":"))}<span class="tag">${esc(division)}</span></div>`).join("") : `<div class="empty-state">No favorite players saved for this division.</div>`;
  }

  function renderAll() {
    $("seasonEyebrow").textContent = `2026 SEASON · ${division}`;
    $("pageSubtitle").textContent = `${DIVISIONS[division].description} News, scores, rankings and championship coverage.`;
    populateConferenceSelects();
    renderMetrics(); renderNews(); renderSchedule(); renderTeams(); renderPlayers();
    renderStats(); renderRankings(); renderStandings(); renderChampionship(); renderFavorites();
  }

  function toggleFavorite(key, id) {
    const arr = readArray(key), next = arr.includes(id) ? arr.filter(x=>x!==id) : [...arr,id];
    write(key,next); renderTeams(); renderPlayers(); renderFavorites(); renderMetrics();
    toast(arr.includes(id) ? "Removed from favorites." : "Added to favorites.");
  }

  function openModal(title, body) {
    $("modalTitle").textContent = title; $("modalBody").innerHTML = body;
    $("modalBackdrop").hidden = false; $("closeModalBtn").focus();
  }
  function closeModal() { $("modalBackdrop").hidden = true; }

  function addPlayerModal() {
    openModal("Track a player", `<form id="addPlayerForm"><label for="newPlayerName">Player name</label><input id="newPlayerName" required maxlength="60" placeholder="Enter player name"><label for="newPlayerPosition">Position</label><select id="newPlayerPosition"><option>QB</option><option>RB</option><option>WR</option><option>TE</option><option value="Defense">Defense</option><option>Other</option></select><label for="newPlayerSchool">School</label><input id="newPlayerSchool" maxlength="70" placeholder="School name"><div class="modal-actions"><button type="button" class="small-btn" id="cancelPlayerBtn">Cancel</button><button class="primary-btn" type="submit">Add to watchlist</button></div></form>`);
    $("cancelPlayerBtn").addEventListener("click",closeModal);
    $("addPlayerForm").addEventListener("submit",e=>{
      e.preventDefault();
      const name=$("newPlayerName").value.trim(), pos=$("newPlayerPosition").value, school=$("newPlayerSchool").value.trim()||"School not specified";
      if(!name)return;
      const arr=readArray(STORE.watchlist), id=`${division}:custom:${name}:${pos}:${school}`;
      if(!arr.includes(id)) arr.push(id);
      write(STORE.watchlist,arr); closeModal(); renderPlayers(); renderMetrics(); toast(`${name} added to your watchlist.`);
    });
  }

  function bindEvents() {
    $("divisionSelector").addEventListener("click",e=>{const btn=e.target.closest("[data-division]");if(btn)setDivision(btn.dataset.division);});
    document.querySelectorAll(".nav-btn").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
    document.querySelectorAll("[data-view]").forEach(b=>{if(!b.classList.contains("nav-btn"))b.addEventListener("click",()=>showView(b.dataset.view));});
    $("newsFilters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;newsFilter=b.dataset.filter;document.querySelectorAll("#newsFilters .filter-chip").forEach(x=>x.classList.toggle("active",x===b));renderNews();});
    $("statTabs").addEventListener("click",e=>{const b=e.target.closest("[data-stat]");if(!b)return;statCategory=b.dataset.stat;document.querySelectorAll("#statTabs button").forEach(x=>x.classList.toggle("active",x===b));renderStats();});
    $("scheduleFilters").addEventListener("click",e=>{const b=e.target.closest("[data-schedule]");if(!b)return;scheduleFilter=b.dataset.schedule;document.querySelectorAll("#scheduleFilters button").forEach(x=>x.classList.toggle("active",x===b));renderSchedule();});
    $("teamsGrid").addEventListener("click",e=>{
      const fav=e.target.closest("[data-fav-team]");if(fav)return toggleFavorite(STORE.favoriteTeams,teamId(fav.dataset.favTeam));
      const detail=e.target.closest("[data-team-details]");if(detail){const t=currentData().teams.find(x=>x[0]===detail.dataset.teamDetails);openModal(t[0],`<p><b>Division:</b> ${esc(division)}</p><p><b>Conference:</b> ${esc(t[1])}</p><p><b>Sample record:</b> ${esc(t[2])}</p><p class="muted">Team profile details and verified season history require a connected data provider.</p>`);}
      const sched=e.target.closest("[data-team-schedule]");if(sched){openModal(`${sched.dataset.teamSchedule} schedule`,`<p>Schedule entries for this team will populate when a verified schedule feed is connected.</p>`);}
    });
    $("playersGrid").addEventListener("click",e=>{
      const fav=e.target.closest("[data-fav-player]");if(fav)return toggleFavorite(STORE.favoritePlayers,playerId(fav.dataset.favPlayer));
      const detail=e.target.closest("[data-player-details]");if(detail){const p=playerRows().find(x=>x.name===detail.dataset.playerDetails);openModal(p.name,`<p><b>Position:</b> ${esc(p.pos)}</p><p><b>School:</b> ${esc(p.school)}</p><p><b>Division:</b> ${esc(division)}</p><p><b>Displayed category:</b> ${esc(p.stat)}</p><p class="muted">Player biography, roster status and verified statistics require a connected data provider.</p>`);}
    });
    $("teamSearch").addEventListener("input",renderTeams);$("conferenceFilter").addEventListener("change",renderTeams);
    $("playerSearch").addEventListener("input",renderPlayers);$("positionFilter").addEventListener("change",renderPlayers);$("watchFilter").addEventListener("change",renderPlayers);
    $("standingsConference").addEventListener("change",renderStandings);$("standingsSort").addEventListener("change",renderStandings);
    $("addPlayerBtn").addEventListener("click",addPlayerModal);
    $("closeModalBtn").addEventListener("click",closeModal);
    $("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal();});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("modalBackdrop").hidden)closeModal();});
    $("favoritesQuickBtn").addEventListener("click",()=>showView("favorites"));
    $("refreshBtn").addEventListener("click",()=>{if(safeGet("gp_backend_url_v1","")) connectLiveData(); else {renderAll();toast("Sample display refreshed. Connect live data to load real scores.");}});
    $("connectDataBtn").addEventListener("click",configureBackend);
    $("installAppBtn").addEventListener("click",async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("installAppBtn").hidden=true;}else toast("Use Chrome menu → Add to Home screen.");});
    $("globalSearch").addEventListener("input",e=>{searchTerm=e.target.value.trim().toLowerCase();if(!searchTerm)return;showView("teams");$("teamSearch").value=searchTerm;renderTeams();});
    $("clearSearchBtn").addEventListener("click",()=>{$("globalSearch").value="";$("teamSearch").value="";searchTerm="";renderTeams();});
  }

  // Secure live-data connection: browser talks only to your Supabase Edge Function.
  function configureBackend(){
    const current=safeGet("gp_backend_url_v1","");
    const value=window.prompt("Paste your deployed Supabase Edge Function URL (never paste your CFBD API key here):",current);
    if(value===null)return;
    const url=value.trim().replace(/\/$/,"");
    if(url && !/^https:\/\//i.test(url)){toast("Use the HTTPS function URL from Supabase.");return;}
    try{localStorage.setItem("gp_backend_url_v1",url);}catch{}
    if(url) connectLiveData(); else {liveGames=null;$ ("dataStatus").textContent="DEMO MODE · SAMPLE DATA";renderAll();}
  }
  async function connectLiveData(){
    const base=safeGet("gp_backend_url_v1","");
    if(!base){configureBackend();return;}
    $("dataStatus").textContent="CONNECTING · VERIFIED PROVIDER";
    try{
      const year=new Date().getFullYear();
      const url=`${base}?resource=games&year=${year}&division=${divisionCode[division]}`;
      const response=await fetch(url,{headers:{"Accept":"application/json"}});
      if(!response.ok)throw new Error(`Data service returned ${response.status}`);
      const payload=await response.json();
      const rows=Array.isArray(payload)?payload:(payload.games||payload.data||[]);
      if(!Array.isArray(rows))throw new Error("Unexpected games response format");
      liveGames=rows.map(g=>{
        const home=g.homeTeam||g.home_team||g.home||"Home team";
        const away=g.awayTeam||g.away_team||g.away||"Away team";
        const status=String(g.status||g.gameStatus||"");
        const completed=!!g.completed||/final|completed/i.test(status);
        const date=g.startDate||g.start_date||g.date||"Schedule time pending";
        const score=(g.homePoints!=null||g.awayPoints!=null)?`${g.awayPoints??0}–${g.homePoints??0}`:"";
        const label=completed?`Final · ${score}`:(score?`Live · ${score}`:date);
        return [away,home,label,completed?"Final":"Upcoming"];
      });
      $("dataStatus").textContent=`LIVE DATA CONNECTED · ${division}`;
      renderSchedule();toast(`Loaded ${liveGames.length} college football games.`);
    }catch(error){liveGames=null;$("dataStatus").textContent="LIVE DATA CONNECTION FAILED · SAMPLE DATA";renderAll();toast(error.message||"Could not load live data.");}
  }
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("installAppBtn").hidden=false;});
  window.GridironPulse = {
    getDivision: () => division,
    getSampleData: () => currentData(),
    connectLiveData,
    async loadProviderData(provider) {
      if (typeof provider !== "function") throw new TypeError("Provider must be a function.");
      const result = await provider(division);
      if (!result || !Array.isArray(result.teams)) throw new Error("Provider response must include a teams array.");
      return result;
    }
  };

  bindEvents();
  setDivision(division);
})();
