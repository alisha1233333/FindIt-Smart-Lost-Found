/* Author: Aleesha Akram (INFT242101029) | Group member: Sana Solangi (INFT242101023) | KFUEIT, BSIT-6A | Supervisor: Mr. Huzaifa Maqbool | 2026 */
/* FindIt - Logic: routing, forms, AI image matching, admin approval (all in the browser, no server) */
const ADMIN_PASS = "alisha123";   // <-- admin password (change here)

const CATS = ["Wallet", "Keys", "ID Card", "Phone", "Bottle", "Other"],
  $ = s => document.querySelector(s),
  esc = s => (s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let items = [], seed = [], cur = { lost: null, found: null }, filt = "All", tfilt = "All", atab = "pending", isAdmin = false;
try { items = JSON.parse(localStorage.getItem("findit") || "[]") } catch (e) {}
try { isAdmin = sessionStorage.getItem("findit_admin") == "1" } catch (e) {}
const save = () => { try { localStorage.setItem("findit", JSON.stringify(items)) } catch (e) { alert("Browser storage is full. Delete some items in the Admin panel.") } };
const st = i => i.status || "approved";                 // old items without status count as approved
const approved = () => items.filter(i => st(i) == "approved");

/* ---- AI image matching: colour histogram of the centre of the photo ---- */
function feat(img) {
  const c = document.createElement("canvas");
  c.width = c.height = 24;
  const x = c.getContext("2d");
  x.drawImage(img, 30, 30, 100, 100, 0, 0, 24, 24);
  const d = x.getImageData(0, 0, 24, 24).data, h = new Array(64).fill(0);
  for (let i = 0; i < d.length; i += 4) h[(d[i] >> 6) * 16 + (d[i + 1] >> 6) * 4 + (d[i + 2] >> 6)]++;
  return h.map(v => v / 576)
}
const imgSim = (a, b) => a.reduce((s, v, i) => s + Math.min(v, b[i]), 0),
  W = t => new Set((t || "").toLowerCase().match(/[a-z0-9]{3,}/g) || []);

function txt(a, b) {
  const A = W(a), B = W(b);
  if (!A.size || !B.size) return 0;
  let n = 0;
  A.forEach(w => B.has(w) && n++);
  return n / Math.min(A.size, B.size)
}

/* final score = 55% image + 20% text + 25% category */
function score(l, f) {
  const t = txt(l.name + " " + l.desc, f.name + " " + f.desc), c = l.cat == f.cat ? 1 : 0;
  return Math.round(Math.min(1, l.f && f.f ? .55 * imgSim(l.f, f.f) + .2 * t + .25 * c : .6 * c + .4 * t) * 100)
}

function thumb(im) {
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const m = Math.min(im.width, im.height);
  c.getContext("2d").drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, 160, 160);
  return c.toDataURL("image/jpeg", .75)
}

/* ---- Found items shown on the website (photo name, category, name, description, place, time) ---- */
const PH = [
  ["brown-wallet", "Wallet", "Brown leather wallet", "brown leather wallet with card slots", "Library", "2 hrs ago"],
  ["keychain", "Keys", "Silver car keychain", "silver metal keychain with ring", "Cafeteria", "Yesterday"],
  ["phone-blue", "Phone", "Black iPhone", "dark blue black iphone with three cameras", "Auditorium", "Yesterday"],
  ["blue-bottle", "Bottle", "Blue water bottle", "blue plastic water bottle with strap", "Sports Ground", "2 days ago"],
  ["tan-wallet", "Wallet", "Tan leather wallet", "light brown tan leather wallet", "Parking", "3 days ago"],
  ["phone-maroon", "Phone", "Maroon iPhone", "maroon red iphone with three cameras", "CS Department", "3 days ago"],
  ["id-card", "ID Card", "Student ID card", "blue student id card with photo", "CS Department", "Yesterday"],
  ["sport-bottle", "Bottle", "Black & white sport bottle", "black and white steel sport water bottle", "Gym", "4 days ago"]
];

function loadSeed() {
  return Promise.all(PH.map((p, i) => new Promise(res => {
    const im = new Image();
    im.onload = () => {
      const u = thumb(im), i2 = new Image();
      i2.onload = () => res({
        id: "p" + i, type: "found", cat: p[1], name: p[2], desc: p[3], loc: p[4],
        contact: "Security Office", img: u, f: feat(i2), date: p[5], status: "approved"
      });
      i2.src = u
    };
    im.src = PHOTOS[p[0]]
  }))).then(a => { seed = a; render() })
}

function form(t) {
  cur[t] = null;
  $("#" + t + "Form").innerHTML = `<label class="l">Item name</label><input id="${t}n" placeholder="e.g. Brown wallet"><label class="l">Category</label><select id="${t}c">${CATS.map(c => `<option>${c}</option>`).join("")}</select><label class="l">Description</label><textarea id="${t}d" rows="2" placeholder="colour, brand, marks…"></textarea><label class="l">${t == "lost" ? "Where did you lose it?" : "Where did you find it?"}</label><input id="${t}l"><label class="l">Contact</label><input id="${t}p" placeholder="Phone or email"><label class="l">Photo (enables AI matching)</label><label class="drop">📷 Tap to upload photo<input id="${t}i" type="file" accept="image/*" hidden><img id="${t}v"></label><div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="submit('${t}')">${t == "lost" ? "Find Matches" : "Submit Found Item"}</button>${t == "lost" ? '<button class="btn o" onclick="demo()">Load demo item</button>' : ""}</div>`;
  $("#" + t + "i").onchange = e => {
    const f = e.target.files[0];
    if (!f) return;
    const im = new Image();
    im.onload = () => {
      const u = thumb(im), i2 = new Image();
      cur[t] = { img: u };
      i2.onload = () => cur[t].f = feat(i2);
      i2.src = u;
      $("#" + t + "v").src = u;
      $("#" + t + "v").style.display = "block"
    };
    im.src = URL.createObjectURL(f)
  }
}

/* "Load demo item": a flipped copy of the brown wallet photo as the lost item */
function demo() {
  const im = new Image();
  im.onload = () => {
    const c = document.createElement("canvas");
    c.width = c.height = 160;
    const x = c.getContext("2d");
    x.filter = "brightness(.92) contrast(1.05)";
    x.translate(160, 0);
    x.scale(-1, 1);
    x.drawImage(im, 0, 0, im.width, im.height, -6, -6, 172, 172);
    cur.lost = { img: c.toDataURL("image/jpeg", .8), f: feat(c) };
    $("#lostn").value = "My brown wallet";
    $("#lostc").value = "Wallet";
    $("#lostd").value = "Brown leather wallet with card slots";
    $("#lostl").value = "Near library";
    $("#lostp").value = "03xx-xxxxxxx";
    $("#lostv").src = cur.lost.img;
    $("#lostv").style.display = "block"
  };
  im.src = PHOTOS["brown-wallet"]
}

const NOTE = `<div class="mu" style="margin-top:12px">⏳ Your report was sent to the admin. It will appear in Browse after approval.</div>`;

function submit(t) {
  const g = k => $("#" + t + k).value.trim();
  if (!g("n")) return alert("Please enter item name");
  const it = {
    id: "u" + Date.now(), type: t, name: g("n"), cat: g("c"), desc: g("d"), loc: g("l"), contact: g("p"),
    img: cur[t] ? cur[t].img : "", f: cur[t] ? cur[t].f : null, date: "Just now", status: "pending"
  };
  items.push(it);
  save();
  if (t == "lost") {
    const r = [...seed, ...approved().filter(i => i.type == "found")].map(f => ({ f, s: score(it, f) })).sort((a, b) => b.s - a.s).slice(0, 3);
    $("#res").innerHTML = `<b>🤖 AI Match Results</b><div style="display:grid;gap:12px;margin-top:10px">` + r.map((m, i) => `<div class="it ${i == 0 && m.s >= 50 ? "best" : ""}" style="display:flex">${m.f.img ? `<img src="${m.f.img}" style="width:110px;height:auto">` : ""}<div class="b"><span class="tag found">${i == 0 && m.s >= 50 ? "BEST MATCH" : "FOUND"}</span><h4>${esc(m.f.name)}</h4><div class="bar"><i style="width:${m.s}%"></i></div><b style="font-size:13px">${m.s}% match</b><div class="mu">📍 ${esc(m.f.loc)} • Collect: ${esc(m.f.contact || "Security Office")}</div></div></div>`).join("") + `</div>` + NOTE
  } else {
    form("found");
    $("#fres").innerHTML = `<div class="empty" style="margin-top:14px">✅ Thank you! Your found item was sent to the admin.<br><small>It will appear in Browse after approval.</small><br><a href="#browse" style="color:var(--pr);font-weight:600">Go to Browse →</a></div>`
  }
  render();
  adm()
}

const card = i => `<div class="it">${i.img ? `<img src="${i.img}">` : ""}<div class="b"><span class="tag ${i.type}">${i.type.toUpperCase()}</span><h4>${esc(i.name)}</h4><div class="mu">${i.cat} • 📍 ${esc(i.loc)}<br>${i.date}</div></div></div>`;

function render() {
  const all = [...approved().slice().reverse(), ...seed], q = ($("#q").value || "").toLowerCase();
  $("#feat").innerHTML = all.filter(i => i.type == "found").slice(0, 3).map(card).join("");
  $("#tchips").innerHTML = [["All", "All"], ["found", "Found"], ["lost", "Lost"]].map(c => `<button class="${c[0] == tfilt ? "on" : ""}" onclick="tfilt='${c[0]}';render()">${c[1]}</button>`).join("");
  $("#chips").innerHTML = ["All", ...CATS].map(c => `<button class="${c == filt ? "on" : ""}" onclick="filt='${c}';render()">${c}</button>`).join("");
  $("#grid").innerHTML = all.filter(i => (tfilt == "All" || i.type == tfilt) && (filt == "All" || i.cat == filt) && (i.name + i.desc + i.loc).toLowerCase().includes(q)).map(card).join("") || '<div class="empty">No items found.</div>'
}

/* ---- Admin panel (password login, approve / reject / delete) ---- */
function alogin() {
  if ($("#ap").value == ADMIN_PASS) {
    isAdmin = true;
    try { sessionStorage.setItem("findit_admin", "1") } catch (e) {}
    adm()
  } else $("#aerr").textContent = "❌ Wrong password"
}
function alogout() {
  isAdmin = false;
  try { sessionStorage.removeItem("findit_admin") } catch (e) {}
  adm()
}
function setS(id, s) { const i = items.find(x => x.id == id); if (i) { i.status = s; save(); adm(); render() } }
function del(id) { if (confirm("Delete this item permanently?")) { items = items.filter(x => x.id != id); save(); adm(); render() } }

function adm() {
  const box = $("#adm");
  if (!isAdmin) {
    box.style.cssText = "max-width:420px;margin-inline:auto";
    box.innerHTML = `<div class="alog"><h3 style="margin-top:0">🔒 Admin Login</h3><input id="ap" type="password" placeholder="Password" onkeydown="if(event.key=='Enter')alogin()"><button class="btn" onclick="alogin()">Login</button><div id="aerr" class="mu" style="margin-top:10px"></div></div>`;
    return
  }
  box.style.cssText = "";
  const n = s => items.filter(i => st(i) == s).length,
    list = items.filter(i => atab == "all" || st(i) == atab).slice().reverse();
  box.innerHTML = `<button class="aout" onclick="alogout()">Logout</button>
  <div class="acards"><div class="stat"><b>${items.length}</b><span>Total</span></div><div class="stat"><b>${n("pending")}</b><span>Pending</span></div><div class="stat"><b>${n("approved")}</b><span>Approved</span></div><div class="stat"><b>${n("rejected")}</b><span>Rejected</span></div></div>
  <div class="atabs">${["pending", "approved", "rejected", "all"].map(t => `<button class="${t == atab ? "on" : ""}" onclick="atab='${t}';adm()">${t[0].toUpperCase() + t.slice(1)}</button>`).join("")}</div>` +
    (list.map(i => `<div class="arow">${i.img ? `<img src="${i.img}">` : `<div class="noimg">No photo</div>`}<div class="info"><span class="tag ${i.type}">${i.type.toUpperCase()}</span> <span class="tag ${st(i)}">${st(i).toUpperCase()}</span><h4>${esc(i.name)}</h4><div class="mu">${esc(i.cat)} • 📍 ${esc(i.loc)} • ${esc(i.contact)}<br>${esc(i.desc)}</div></div><div class="abtn">${st(i) != "approved" ? `<button class="ap" onclick="setS('${i.id}','approved')">Approve</button>` : ""}${st(i) != "rejected" ? `<button class="rj" onclick="setS('${i.id}','rejected')">Reject</button>` : ""}<button class="dl" onclick="del('${i.id}')">Delete</button></div></div>`).join("") || '<div class="empty">Nothing here.</div>')
}

function route() {
  const p = (location.hash || "#splash").slice(1),
    n = ["splash", "home", "lost", "found", "browse", "about", "admin"].includes(p) ? p : "splash";
  document.body.classList.toggle("splash", n == "splash");
  document.querySelectorAll(".page").forEach(e => e.classList.toggle("on", e.id == "p-" + n));
  document.querySelectorAll("#links a").forEach(a => a.classList.toggle("on", a.dataset.p == n));
  $("#links").classList.remove("open");
  if (n == "admin") adm();
  window.scrollTo(0, 0)
}

/* ---- University name and logo (change here) ---- */
const UNI = { name: "Khwaja Fareed University of Engineering & IT, Rahim Yar Khan", logo: "logo.png" };
const CREST = '<svg viewBox="0 0 64 64"><path d="M32 4l24 8v18c0 16-10 26-24 30C18 56 8 46 8 30V12z" fill="#14307a" stroke="#c8a45c" stroke-width="3"/><circle cx="32" cy="19" r="4" fill="#c8a45c"/></svg>';
document.querySelectorAll(".mk").forEach(e => e.innerHTML = UNI.logo ? `<img src="${UNI.logo}" alt="logo">` : CREST);
document.querySelectorAll(".un").forEach(e => e.textContent = UNI.name);
addEventListener("hashchange", route);
form("lost");
form("found");
render();
loadSeed();
route();
