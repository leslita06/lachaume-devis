/* Maison Lachaume · Configurateur de devis événements */
const TVA = 0.20; // ⚠ à vérifier : 20 % compositions et prestations ; 10 % fleurs non transformées
const GAMMES = {
  essentiel: { nom: "Essentiel", taille: "Taille I", texte: "L'élégance Lachaume, en format juste." },
  signature: { nom: "Signature", taille: "Taille II", texte: "Le volume généreux qui fait la réputation de la maison." },
  prestige:  { nom: "Prestige",  taille: "Taille III", texte: "Les plus grandes tailles de l'atelier, pour marquer les esprits." }
};
// prix : ttc = prix public TTC relevé sur maisonlachaume.com le 30/12/2026 ; ht = hypothèse chiffrée directement HT
const PIECES = [
  { id: "mariee", nom: "Bouquet de mariée", img: "img/roses-blanches.jpg",
    ref: "Base : Le Bouquet Blanc, sans vase", prix: { essentiel: { ttc: 100, ref: "Taille I" }, signature: { ttc: 150, ref: "Taille II" }, prestige: { ttc: 200, ref: "Taille III" } } },
  { id: "demoiselle", nom: "Bouquet de demoiselle d'honneur", img: "img/bouquet-pastel.jpg",
    ref: "Base : Le Bouquet Pastel, sans vase", prix: { essentiel: { ttc: 100, ref: "Taille I" }, signature: { ttc: 100, ref: "Taille I" }, prestige: { ttc: 150, ref: "Taille II" } } },
  { id: "boutonniere", nom: "Boutonnière", img: "img/ble-dore-paysage.jpg", hyp: true,
    ref: "Épis de blé ou fleur à la boutonnière, héritage de la maison", prix: { essentiel: { ht: 25 }, signature: { ht: 35 }, prestige: { ht: 50 } } },
  { id: "arche", nom: "Arche de cérémonie en blé et fleurs", img: "img/ble-stephanie.jpg", hyp: true,
    ref: "Calcul : blé doré à 1 € l'épi (Blé Doré 450 épis = 450 €) + Bouquets Blancs Taille III à 200 €",
    prix: { essentiel: { ttc: 1000, ref: "1 000 épis" }, signature: { ttc: 1800, ref: "1 000 épis + 4 bouquets" }, prestige: { ttc: 2700, ref: "1 500 épis + 6 bouquets" } } },
  { id: "centre", nom: "Centre de table fleuri", img: "img/bouquet-blanc.jpg", parTable: true,
    ref: "Base : Le Bouquet Blanc, avec vase", prix: { essentiel: { ttc: 120, ref: "Taille I" }, signature: { ttc: 180, ref: "Taille II" }, prestige: { ttc: 240, ref: "Taille III" } } },
  { id: "bletable", nom: "Gerbe de blé de table", img: "img/ble-dore.jpg",
    ref: "Base : Le Blé Doré", prix: { essentiel: { ttc: 55, ref: "60 épis" }, signature: { ttc: 100, ref: "100 épis" }, prestige: { ttc: 150, ref: "150 épis" } } },
  { id: "totem", nom: "Totem de blé (entrée, buffet, scène)", img: "img/totem-dore.jpg",
    ref: "Base : Blé Totem et Blé Naturel", prix: { essentiel: { ttc: 110, ref: "Totem 100 épis" }, signature: { ttc: 250, ref: "Totem 250 épis" }, prestige: { ttc: 300, ref: "Blé Naturel 450 épis" } } },
  { id: "accueil", nom: "Grande composition d'accueil", img: "img/magie-hiver.jpg",
    ref: "Base : bouquet de saison (Magie d'Hiver, Féerie Rosée), avec vase", prix: { essentiel: { ttc: 205, ref: "Taille I" }, signature: { ttc: 270, ref: "Taille II" }, prestige: { ttc: 345, ref: "Taille III" } } },
  { id: "couronne", nom: "Couronne de porte", img: "img/couronne.jpg",
    ref: "Base : La Couronne", prix: { essentiel: { ttc: 230, ref: "" }, signature: { ttc: 230, ref: "" }, prestige: { ttc: 230, ref: "" } } },
  { id: "cadeau", nom: "Cadeau invité", img: "img/coffret-ble.jpg",
    ref: "Base : Le Coffret Blé, ou le Dôme de Blé en Prestige", prix: { essentiel: { ttc: 50, ref: "Coffret Blé" }, signature: { ttc: 50, ref: "Coffret Blé" }, prestige: { ttc: 115, ref: "Dôme de Blé" } } },
  { id: "pose", nom: "Livraison, installation et reprise", img: "img/boutique.jpg", hyp: true,
    ref: "Paris, Neuilly-sur-Seine, Boulogne ; forfait", prix: { essentiel: { ht: 150 }, signature: { ht: 250 }, prestige: { ht: 400 } } }
];
const TYPES = {
  mariage:    { nom: "Mariage", texte: "Cérémonie, cocktail et dîner", invites: 120,
    q: (t) => ({ mariee: 1, demoiselle: 2, boutonniere: 6, arche: 1, centre: t, bletable: 0, totem: 2, accueil: 1, couronne: 0, cadeau: 0, pose: 1 }) },
  reception:  { nom: "Réception privée", texte: "Anniversaire, fiançailles, dîner à la maison", invites: 60,
    q: (t) => ({ mariee: 0, demoiselle: 0, boutonniere: 0, arche: 0, centre: t, bletable: 0, totem: 1, accueil: 1, couronne: 1, cadeau: 0, pose: 1 }) },
  entreprise: { nom: "Événement d'entreprise", texte: "Dîner, lancement, séminaire, défilé", invites: 40,
    q: (t, n) => ({ mariee: 0, demoiselle: 0, boutonniere: 0, arche: 0, centre: t, bletable: t, totem: 1, accueil: 1, couronne: 0, cadeau: n, pose: 1 }) }
};
const PRESETS = {
  mariage120: { type: "mariage", invites: 120, parTable: 10, gamme: "signature", date: "2027-06-19", titre: "Mariage, 120 invités, Paris 16e" },
  diner40:    { type: "entreprise", invites: 40, parTable: 10, gamme: "signature", date: "2027-03-18", titre: "Maison de couture, dîner de 40 couverts, Paris 8e" }
};

const S = { type: "mariage", invites: 120, parTable: 10, gamme: "signature", date: "", titre: "", q: {} };
const eur = (v) => v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const eur0 = (v) => Math.round(v).toLocaleString("fr-FR") + " €";
const r2 = (v) => Math.round(v * 100) / 100;
function puHT(p) { const x = p.prix[S.gamme]; return x.ht != null ? x.ht : r2(x.ttc / (1 + TVA)); }
function refTxt(p) { const x = p.prix[S.gamme]; return x.ref ? x.ref : ""; }
function tables() { return Math.max(1, Math.ceil(S.invites / Math.max(1, S.parTable))); }
function applyType() { const t = TYPES[S.type]; S.q = t.q(tables(), S.invites); }

function totals() {
  let ht = 0; const lignes = [];
  PIECES.forEach((p) => { const q = S.q[p.id] || 0; if (q > 0) { const pu = puHT(p); const m = r2(pu * q); ht += m; lignes.push({ p, q, pu, m }); } });
  ht = r2(ht); const tva = r2(ht * TVA); return { lignes, ht, tva, ttc: r2(ht + tva) };
}

function $(s, el = document) { return el.querySelector(s); }
function h(tag, attrs = {}, html = "") { const e = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); e.innerHTML = html; return e; }

function renderTypes() {
  const box = $("#types"); box.innerHTML = "";
  Object.entries(TYPES).forEach(([k, t]) => {
    const b = h("button", { class: "choice" + (S.type === k ? " on" : ""), type: "button" }, `<strong>${t.nom}</strong><span>${t.texte}</span>`);
    b.onclick = () => { S.type = k; S.invites = t.invites; $("#invites").value = S.invites; applyType(); renderAll(); };
    box.appendChild(b);
  });
}
function renderGammes() {
  const box = $("#gammes"); box.innerHTML = "";
  Object.entries(GAMMES).forEach(([k, g]) => {
    const b = h("button", { class: "choice" + (S.gamme === k ? " on" : ""), type: "button" }, `<strong>${g.nom}</strong><em>${g.taille} des créations</em><span>${g.texte}</span>`);
    b.onclick = () => { S.gamme = k; renderAll(); };
    box.appendChild(b);
  });
}
function renderPieces() {
  const box = $("#pieces"); box.innerHTML = "";
  PIECES.forEach((p) => {
    const q = S.q[p.id] || 0;
    const row = h("div", { class: "piece" + (q > 0 ? " on" : "") },
      `<img src="${p.img}" alt="${p.nom}">
       <div class="pi"><strong>${p.nom}${p.hyp ? ' <b class="hyp" title="Prix établi sur hypothèse">H</b>' : ""}</strong>
       <span>${p.ref}${refTxt(p) ? " · " + refTxt(p) : ""}</span>
       <em>${eur(puHT(p))} HT l'unité${p.parTable ? " · 1 par table" : ""}</em></div>
       <div class="step"><button type="button" aria-label="Retirer">−</button><output>${q}</output><button type="button" aria-label="Ajouter">+</button></div>`);
    const [m, pl] = row.querySelectorAll("button");
    m.onclick = () => { S.q[p.id] = Math.max(0, q - 1); renderAll(); };
    pl.onclick = () => { S.q[p.id] = q + 1; renderAll(); };
    box.appendChild(row);
  });
}
function dateTxt() {
  if (!S.date) return "Date à préciser";
  const d = new Date(S.date + "T12:00:00");
  return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
function dateNote() {
  if (!S.date) return "";
  const j = new Date(S.date + "T12:00:00").getDay();
  if (j === 0 || j === 1 || j === 6) return "La livraison de fleurs fraîches est publiée du mardi au vendredi : l'intervention ce jour-là se confirme avec l'atelier.";
  return "Jour de livraison des fleurs fraîches (mardi au vendredi).";
}
function renderSummary() {
  const t = totals();
  $("#s-ht").textContent = eur(t.ht); $("#s-tva").textContent = eur(t.tva); $("#s-ttc").textContent = eur(t.ttc);
  $("#m-ttc").textContent = eur0(t.ttc);
  $("#s-meta").textContent = `${TYPES[S.type].nom} · ${S.invites} invités · ${GAMMES[S.gamme].nom}`;
  $("#s-pp").textContent = S.invites > 0 ? eur(r2(t.ttc / S.invites)) + " TTC par invité" : "";
  $("#datenote").textContent = dateNote();
  $("#tables").textContent = `${tables()} table${tables() > 1 ? "s" : ""}`;
  renderDevis(t);
}
function numDevis() {
  const d = S.date ? S.date.replace(/-/g, "").slice(2) : "000000";
  const code = { mariage: "MA", reception: "RE", entreprise: "EN" }[S.type];
  return `LCH-${code}-${d}-${String(S.invites).padStart(3, "0")}`;
}
function renderDevis(t) {
  const today = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const em = S.dateEmission || today;
  $("#devis").innerHTML = `
  <header class="dv-head">
    <img src="img/lachaume_logo_noir.png" alt="Lachaume, maître fleuriste depuis 1845, Paris" class="dv-logo">
    <div class="dv-ref"><span>Devis</span><strong>${numDevis()}</strong><small>Émis le ${em}</small></div>
  </header>
  <section class="dv-obj">
    <div><span>Événement</span><strong>${S.titre || TYPES[S.type].nom + ", " + S.invites + " invités"}</strong></div>
    <div><span>Date</span><strong>${dateTxt()}</strong></div>
    <div><span>Invités</span><strong>${S.invites} · ${tables()} tables</strong></div>
    <div><span>Gamme</span><strong>${GAMMES[S.gamme].nom}</strong></div>
  </section>
  <table class="dv-tab">
    <thead><tr><th>Désignation</th><th>Qté</th><th>Prix unit. HT</th><th>Montant HT</th></tr></thead>
    <tbody>${t.lignes.map((l) => `<tr><td><strong>${l.p.nom}${l.p.hyp ? "*" : ""}</strong><small>${l.p.ref}${refTxt(l.p) ? " · " + refTxt(l.p) : ""}</small></td><td>${l.q}</td><td>${eur(l.pu)}</td><td>${eur(l.m)}</td></tr>`).join("")}</tbody>
  </table>
  <div class="dv-bas">
    <div class="dv-notes">
      <p><strong>Ce que comprend le devis.</strong> Création dans l'atelier parisien de la maison, fleurs de saison choisies avec vous, ${S.q.pose ? "livraison, installation sur place et reprise du matériel" : "retrait en boutique"}.</p>
      <p>${dateNote()}</p>
      <p class="dv-h">* Prix établis à partir des prix publics TTC de la boutique en ligne maisonlachaume.com (relevés le 30/12/2026), ramenés hors taxes. Lignes marquées * : hypothèses de chiffrage à confirmer par l'atelier. TVA appliquée : 20 % sur les compositions et prestations, à vérifier ; les fleurs coupées vendues sans transformation relèvent du taux de 10 %. Validité, acompte et conditions de règlement selon les conditions de la maison.</p>
    </div>
    <table class="dv-tot">
      <tr><td>Total HT</td><td>${eur(t.ht)}</td></tr>
      <tr><td>TVA 20 %</td><td>${eur(t.tva)}</td></tr>
      <tr class="ttc"><td>Total TTC</td><td>${eur(t.ttc)}</td></tr>
    </table>
  </div>
  <footer class="dv-pied">Maison Lachaume · 103 rue du Faubourg Saint-Honoré, 75008 Paris · +33 (0)1 42 60 59 74 · contact@lachaume.com · maisonlachaume.com</footer>`;
}
function renderAll() { renderTypes(); renderGammes(); renderPieces(); renderSummary(); }

function mailto() {
  const t = totals();
  const corps = `Bonjour,\n\nJe souhaite échanger avec l'atelier sur le devis ${numDevis()} :\n${TYPES[S.type].nom}, ${S.invites} invités, le ${dateTxt()}, gamme ${GAMMES[S.gamme].nom}.\n\n` +
    t.lignes.map((l) => `- ${l.q} × ${l.p.nom}`).join("\n") + `\n\nTotal indicatif : ${eur(t.ht)} HT, soit ${eur(t.ttc)} TTC.\n\nBien cordialement,`;
  return `mailto:contact@lachaume.com?subject=${encodeURIComponent("Devis événement " + numDevis())}&body=${encodeURIComponent(corps)}`;
}
function telecharger() {
  const el = $("#devis");
  const btn = $("#dl"); btn.disabled = true; btn.textContent = "Préparation du PDF…";
  el.classList.add("export");
  const fin = () => { el.classList.remove("export"); btn.disabled = false; btn.textContent = "Télécharger le devis (PDF)"; };
  if (window.html2pdf) {
    html2pdf().set({ margin: 0, filename: `Devis-Lachaume-${numDevis()}.pdf`, image: { type: "jpeg", quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true }, pagebreak: { mode: [] }, jsPDF: { unit: "mm", format: "a4", orientation: "portrait" } })
      .from(el).save().then(fin).catch(() => { fin(); window.print(); });
  } else { fin(); window.print(); }
}

document.addEventListener("DOMContentLoaded", () => {
  const u = new URLSearchParams(location.search);
  if (u.get("theme") === "couleur") document.body.classList.add("couleur");
  const pr = PRESETS[u.get("preset")];
  if (pr) Object.assign(S, pr);
  if (u.get("emis")) S.dateEmission = u.get("emis");
  if (!S.date) { const d = new Date(); d.setDate(d.getDate() + 90); S.date = d.toISOString().slice(0, 10); }
  $("#invites").value = S.invites; $("#partable").value = S.parTable; $("#date").value = S.date;
  applyType();
  $("#invites").oninput = (e) => { S.invites = Math.max(1, parseInt(e.target.value || "1", 10)); applyType(); renderAll(); };
  $("#partable").oninput = (e) => { S.parTable = Math.max(1, parseInt(e.target.value || "10", 10)); applyType(); renderAll(); };
  $("#date").oninput = (e) => { S.date = e.target.value; renderAll(); };
  $("#dl").onclick = telecharger; $("#m-dl").onclick = telecharger;
  $("#rdv").onclick = () => { location.href = mailto(); };
  $("#voir").onclick = () => $("#apercu").scrollIntoView({ behavior: "smooth" });
  document.querySelectorAll("[data-theme]").forEach((b) => b.onclick = () => {
    document.body.classList.toggle("couleur", b.dataset.theme === "couleur");
    document.querySelectorAll("[data-theme]").forEach((x) => x.classList.toggle("on", x === b));
  });
  if (document.body.classList.contains("couleur")) document.querySelectorAll("[data-theme]").forEach((x) => x.classList.toggle("on", x.dataset.theme === "couleur"));
  if (u.get("print")) document.body.classList.add("print-only");
  renderAll();
});
