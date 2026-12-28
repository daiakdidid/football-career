const app = document.querySelector("#app");
const STORAGE_KEY = "football-career-v1";

const qualities = ["Rapide", "Vif d'esprit", "Intelligent", "Puissant", "Ambidextre", "Calme"];
const positions = ["Gardien", "Défenseur", "Milieu", "Attaquant"];

const regions = {
  France: [
    ["Lyon", "Auvergne-Rhône-Alpes", "France"],
    ["Lille", "Hauts-de-France", "France"],
    ["Nantes", "Pays de la Loire", "France"],
    ["Bordeaux", "Nouvelle-Aquitaine", "France"],
    ["Nice", "Provence-Alpes-Côte d'Azur", "France"]
  ],
  Angleterre: [
    ["Manchester", "Greater Manchester", "Angleterre"],
    ["Birmingham", "West Midlands", "Angleterre"],
    ["Bristol", "South West", "Angleterre"],
    ["London", "Greater London", "Angleterre"]
  ],
  "5 grands championnats": [
    ["Lyon", "Auvergne-Rhône-Alpes", "France"],
    ["Manchester", "Greater Manchester", "Angleterre"],
    ["Madrid", "Communauté de Madrid", "Espagne"],
    ["Turin", "Piémont", "Italie"],
    ["Dortmund", "Rhénanie-du-Nord-Westphalie", "Allemagne"]
  ],
  Monde: [
    ["Lyon", "Auvergne-Rhône-Alpes", "France"],
    ["Manchester", "Greater Manchester", "Angleterre"],
    ["Madrid", "Communauté de Madrid", "Espagne"],
    ["Turin", "Piémont", "Italie"],
    ["Dortmund", "Rhénanie-du-Nord-Westphalie", "Allemagne"],
    ["São Paulo", "São Paulo", "Brésil"],
    ["Buenos Aires", "Buenos Aires", "Argentine"],
    ["Dakar", "Dakar", "Sénégal"]
  ]
};

const clubNames = {
  Lyon: ["AS Monts", "FC Caluire", "Oullins FC"],
  Lille: ["OSC Mouscron", "FC Roubaix", "Lille Sud"],
  Nantes: ["AS Rezé", "FC Bouguenais", "Nantes Atlantique"],
  Bordeaux: ["Pessac FC", "Talence Sport", "AS Mérignac"],
  Nice: ["AS Cagnes", "OGC Azur", "Nice Est"],
  Manchester: ["Longsight FC", "Manchester Juniors", "United Borough"],
  Birmingham: ["Selly Park", "Birmingham Celtic", "Kings Heath FC"],
  Bristol: ["Easton Athletic", "Bristol County", "Redfield United"],
  London: ["Enfield Borough", "Hackney FC", "South London United"],
  Madrid: ["Rayo Sur", "Madrid Vallecas", "Atlético Norte"],
  Turin: ["Torino Don Bosco", "Mirafiori FC", "San Paolo Athletic"],
  Dortmund: ["Westfalen Juniors", "Borussia Holzwickede", "Dortmund Nord"],
  "São Paulo": ["Jardins FC", "Paulista Suburbano", "São Paulo B"],
  "Buenos Aires": ["Barrio Norte", "La Plata Central", "Buenos Aires Club"],
  Dakar: ["Ngor FC", "Dakar Atlantique", "Mermoz United"]
};

let state = loadState();
let activeCareerId = null;

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { careers: [], settings: { reducedMotion: false } };
  } catch {
    return { careers: [], settings: { reducedMotion: false } };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function topbar(title = "Football Career") {
  return `
    <header class="topbar">
      <div class="brand">${escapeHtml(title)}</div>
      <button class="icon-button" data-action="home" aria-label="Accueil">⌂</button>
    </header>
  `;
}

function homeScreen() {
  const hasCareers = state.careers.length > 0;
  app.innerHTML = `
    <section class="screen">
      ${topbar()}
      <div class="hero">
        <h1>Football<br>Career</h1>
        <nav class="menu" aria-label="Menu principal">
          <button class="menu-button" data-action="create">Nouvelle carrière</button>
          <button class="menu-button" data-action="continue" ${hasCareers ? "" : "disabled"}>Continuer une carrière</button>
          <button class="menu-button" data-action="saved">Mes carrières sauvegardées</button>
          <button class="menu-button" data-action="settings">Paramètres</button>
        </nav>
      </div>
    </section>
  `;
}

function createScreen() {
  app.innerHTML = `
    <section class="screen">
      ${topbar("Création")}
      <div>
        <p class="eyebrow">Nouveau joueur</p>
        <h2 class="section-title">Ton identité</h2>
      </div>
      <div class="progress"><div style="width:50%"></div></div>
      <form id="create-form" class="form-grid">
        <div class="field">
          <label for="firstName">Prénom</label>
          <input id="firstName" name="firstName" required maxlength="30" autocomplete="given-name" />
        </div>
        <div class="field">
          <label for="lastName">Nom</label>
          <input id="lastName" name="lastName" required maxlength="30" autocomplete="family-name" />
        </div>
        <div class="field">
          <label for="birthDate">Date de naissance</label>
          <input id="birthDate" name="birthDate" type="date" value="2008-06-15" required />
        </div>
        <div class="field">
          <label for="birthCity">Ville de naissance</label>
          <input id="birthCity" name="birthCity" required maxlength="50" placeholder="Ex. Lyon" />
        </div>
        <div class="field">
          <label for="nationality">Nationalité</label>
          <input id="nationality" name="nationality" required maxlength="50" placeholder="Ex. Française" />
        </div>
        <fieldset class="field">
          <legend>Départ aléatoire</legend>
          <select name="region" id="region">
            <option value="France">France</option>
            <option value="Angleterre">Angleterre</option>
            <option value="5 grands championnats">Cinq grands championnats</option>
            <option value="Monde">Monde entier</option>
          </select>
        </fieldset>
        <fieldset class="field">
          <legend>Deux qualités maximum</legend>
          <div class="chips" id="quality-chips">
            ${qualities.map(q => `<button type="button" class="chip" data-quality="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join("")}
          </div>
        </fieldset>
        <fieldset class="field">
          <legend>Pied fort</legend>
          <div class="segmented">
            <button type="button" class="chip selected" data-foot="Droit">Droit</button>
            <button type="button" class="chip" data-foot="Gauche">Gauche</button>
          </div>
        </fieldset>
        <fieldset class="field">
          <legend>Poste</legend>
          <select name="position" id="position">
            ${positions.map(p => `<option value="${p}">${p}</option>`).join("")}
          </select>
        </fieldset>
        <button class="primary-button" type="submit">Générer mon départ</button>
      </form>
    </section>
  `;

  const selectedQualities = [];
  let foot = "Droit";

  document.querySelectorAll("[data-quality]").forEach(button => {
    button.addEventListener("click", () => {
      const quality = button.dataset.quality;
      if (selectedQualities.includes(quality)) {
        selectedQualities.splice(selectedQualities.indexOf(quality), 1);
        button.classList.remove("selected");
      } else if (selectedQualities.length < 2) {
        selectedQualities.push(quality);
        button.classList.add("selected");
      } else {
        showToast("Maximum deux qualités.");
      }
    });
  });

  document.querySelectorAll("[data-foot]").forEach(button => {
    button.addEventListener("click", () => {
      foot = button.dataset.foot;
      document.querySelectorAll("[data-foot]").forEach(b => b.classList.toggle("selected", b === button));
    });
  });

  document.querySelector("#create-form").addEventListener("submit", event => {
    event.preventEventDefault?.();
  });

  document.querySelector("#create-form").onsubmit = event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const regionChoice = form.get("region");
    const location = randomItem(regions[regionChoice]);
    const city = location[0];
    const clubPool = clubNames[city] || ["Sporting District", "FC Municipal", "Club des Rives"];

    const clubs = clubPool.map((name, index) => ({
      id: crypto.randomUUID(),
      name,
      city,
      region: location[1],
      country: location[2],
      level: ["Régional 2", "Régional 1", "Départemental"][index % 3],
      reputation: 35 + index * 8
    }));

    const career = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: "debut",
      player: {
        firstName: form.get("firstName").trim(),
        lastName: form.get("lastName").trim(),
        birthDate: form.get("birthDate"),
        birthCity: form.get("birthCity").trim(),
        nationality: form.get("nationality").trim(),
        qualities: [...selectedQualities],
        foot,
        position: form.get("position")
      },
      clubs,
      currentClub: null,
      seasons: [],
      decisions: [],
      stats: {
        appearances: 0,
        starts: 0,
        goals: 0,
        assists: 0,
        rating: 55
      }
    };

    state.careers.push(career);
    activeCareerId = career.id;
    saveState();
    clubSelectionScreen(career.id);
  };
}

function clubSelectionScreen(careerId) {
  const career = state.careers.find(c => c.id === careerId);
  if (!career) return homeScreen();
  activeCareerId = careerId;

  app.innerHTML = `
    <section class="screen">
      ${topbar("Premier club")}
      <p class="eyebrow">Choisis ton départ</p>
      <h2 class="section-title">${escapeHtml(career.clubs[0].city)}, ${escapeHtml(career.clubs[0].country)}</h2>
      <p class="subtitle">Plusieurs clubs amateurs sont proches de chez toi.</p>
      <div class="club-list">
        ${career.clubs.map(club => `
          <button class="club-button" data-club="${club.id}">
            <span>
              <strong>${escapeHtml(club.name)}</strong>
              <div class="club-meta">${escapeHtml(club.city)} · ${escapeHtml(club.region)}</div>
            </span>
            <span class="level">${escapeHtml(club.level)}</span>
          </button>
        `).join("")}
      </div>
    </section>
  `;

  document.querySelectorAll("[data-club]").forEach(button => {
    button.addEventListener("click", () => {
      const club = career.clubs.find(c => c.id === button.dataset.club);
      career.currentClub = club;
      career.updatedAt = new Date().toISOString();
      saveState();
      firstSeasonIntroScreen(career.id);
    });
  });
}

function firstSeasonIntroScreen(careerId) {
  const career = state.careers.find(c => c.id === careerId);
  activeCareerId = careerId;
  app.innerHTML = `
    <section class="screen">
      ${topbar("Saison 1")}
      <p class="eyebrow">${escapeHtml(career.currentClub.name)}</p>
      <h2 class="section-title">Ta première saison</h2>
      <p class="subtitle">2 décisions détermineront ton début de carrière.</p>
      <div class="event-card">
        <h3>Le staff t'attend</h3>
        <p>Tu commences à ${escapeHtml(career.currentClub.city)}. Tes qualités, ton poste et ton niveau changeront les conséquences de chaque choix.</p>
      </div>
      <button class="primary-button" data-action="season-decision" data-index="0">Commencer la saison</button>
    </section>
  `;
}

function seasonDecisionScreen(careerId, decisionIndex) {
  const career = state.careers.find(c => c.id === careerId);
  const existing = career.decisions.find(d => d.index === decisionIndex);
  if (existing) return seasonResultScreen(careerId, decisionIndex);

  const decisions = [
    {
      title: "Ton premier objectif",
      choices: [
        { id: "train", title: "Travailler les finitions", detail: "+2 buts potentiels, +1 pression physique", impact: { goals: 2, rating: 1, fatigue: 2 } },
        { id: "role", title: "Gagner du temps de jeu", detail: "+2 titularisations potentielles, équipe de confiance", impact: { starts: 2, assists: 1, rating: 1 } }
      ]
    },
    {
      title: "Une offre arrive",
      choices: [
        { id: "ambition", title: "Rejoindre un club plus ambitieux", detail: "Plus de visibilité, plus difficile à percer", impact: { rating: 2, starts: -3, assists: 1 } },
        { id: "loyalty", title: "Rester fidèle à ton club", detail: "Plus de temps de jeu, progression stable", impact: { starts: 4, goals: 1, rating: 1 } }
      ]
    }
  ];

  const decision = decisions[decisionIndex];
  app.innerHTML = `
    <section class="screen">
      ${topbar(`Décision ${decisionIndex + 1}/2`)}
      <p class="eyebrow">Choix important</p>
      <h2 class="section-title">${decision.title}</h2>
      <p class="subtitle">Choisis une seule option. Elle modifiera ta saison.</p>
      <div class="choice-list">
        ${decision.choices.map(choice => `
          <button class="choice-button" data-choice="${choice.id}">
            <strong>${escapeHtml(choice.title)}</strong>
            <span>${escapeHtml(choice.detail)}</span>
          </button>
        `).join("")}
      </div>
    </section>
  `;

  document.querySelectorAll("[data-choice]").forEach(button => {
    button.addEventListener("click", () => {
      const choice = decision.choices.find(c => c.id === button.dataset.choice);
      career.decisions.push({ index: decisionIndex, title: decision.title, choice: choice.title, impact: choice.impact });
      applyImpact(career, choice.impact);
      career.updatedAt = new Date().toISOString();
      saveState();
      seasonResultScreen(careerId, decisionIndex);
    });
  });
}

function applyImpact(career, impact) {
  career.stats.goals += impact.goals || 0;
  career.stats.assists += impact.assists || 0;
  career.stats.starts += impact.starts || 0;
  career.stats.appearances += impact.starts || 0;
  career.stats.rating = Math.max(40, Math.min(99, career.stats.rating + (impact.rating || 0)));
  if (career.player.qualities.includes("Rapide")) career.stats.goals += 1;
  if (career.player.qualities.includes("Ambidextre")) career.stats.assists += 1;
}

function seasonResultScreen(careerId, decisionIndex) {
  const career = state.careers.find(c => c.id === careerId);
  const decision = career.decisions.find(d => d.index === decisionIndex);
  app.innerHTML = `
    <section class="screen">
      ${topbar("Conséquences")}
      <p class="eyebrow">Décision ${decisionIndex + 1}/2</p>
      <h2 class="section-title">${escapeHtml(decision.choice)}</h2>
      <div class="consequence">
        ${formatImpact(decision.impact)}
      </div>
      ${decisionIndex === 0
        ? `<button class="primary-button" data-action="season-decision" data-index="1">Décision suivante</button>`
        : `<button class="primary-button" data-action="simulate-season">Simuler la saison</button>`}
    </section>
  `;
}

function formatImpact(impact) {
  const items = [];
  if (impact.goals) items.push(`${impact.goals > 0 ? "+" : ""}${impact.goals} but(s)`);
  if (impact.assists) items.push(`${impact.assists > 0 ? "+" : ""}${impact.assists} passe(s) décisive(s)`);
  if (impact.starts) items.push(`${impact.starts > 0 ? "+" : ""}${impact.starts} titularisation(s)`);
  if (impact.rating) items.push(`${impact.rating > 0 ? "+" : ""}${impact.rating} note globale`);
  return items.join(" · ");
}

function simulateSeasonScreen(careerId) {
  const career = state.careers.find(c => c.id === careerId);

  if (!career.seasons.length) {
    const qualityBoost = career.player.qualities.length;
    const appearances = Math.max(12, 18 + career.stats.starts + Math.floor(Math.random() * 8));
    const starts = Math.max(5, career.stats.starts + Math.floor(appearances * 0.55));
    const goals = Math.max(1, career.stats.goals + Math.floor(starts * (career.player.position === "Attaquant" ? 0.28 : 0.08)) + qualityBoost);
    const assists = Math.max(1, career.stats.assists + Math.floor(starts * (career.player.position === "Milieu" ? 0.22 : 0.12)));

    career.stats.appearances = appearances;
    career.stats.starts = starts;
    career.stats.goals = goals;
    career.stats.assists = assists;
    career.stats.rating = Math.max(50, Math.min(99, career.stats.rating + Math.floor(goals / 3) + qualityBoost));

    career.seasons.push({
      year: "2026-2027",
      clubId: career.currentClub.id,
      clubName: career.currentClub.name,
      appearances,
      starts,
      goals,
      assists,
      rating: career.stats.rating
    });
    career.status = "saison-terminee";
    career.updatedAt = new Date().toISOString();
    saveState();
  }

  const season = career.seasons[0];
  app.innerHTML = `
    <section class="screen">
      ${topbar("Fin de saison")}
      <p class="eyebrow">${escapeHtml(season.year)}</p>
      <h2 class="section-title">${escapeHtml(season.clubName)}</h2>
      <div class="stats-grid">
        <div class="stat"><strong>${season.appearances}</strong><span>Matchs</span></div>
        <div class="stat"><strong>${season.starts}</strong><span>Titularisations</span></div>
        <div class="stat"><strong>${season.goals}</strong><span>Buts</span></div>
        <div class="stat"><strong>${season.assists}</strong><span>Passes</span></div>
      </div>
      <div class="event-card">
        <h3>Note finale : ${season.rating}/99</h3>
        <p>${career.stats.rating >= 65 ? "Ton club veut poursuivre avec toi. Plusieurs opportunités s'ouvrent." : "Tu dois confirmer ton potentiel avec une seconde saison."}</p>
      </div>
      <button class="primary-button" data-action="next-clubs">Choisir mon club suivant</button>
    </section>
  `;
}

function nextClubScreen(careerId) {
  const career = state.careers.find(c => c.id === careerId);
  const options = [
    { id: crypto.randomUUID(), name: "FC Horizon", city: career.currentClub.city, level: "National 3", reputation: 55 },
    { id: crypto.randomUUID(), name: "Union Sportive Proximité", city: career.currentClub.city, level: "Régional 1", reputation: 48 },
    { id: crypto.randomUUID(), name: "Académie Métropole", city: "Ville voisine", level: "National 3", reputation: 52 }
  ];

  app.innerHTML = `
    <section class="screen">
      ${topbar("Transfert")}
      <p class="eyebrow">Choisir la suite</p>
      <h2 class="section-title">Ton prochain club</h2>
      <p class="subtitle">Une première saison réalisée. Sélectionne ton prochain défi.</p>
      <div class="club-list">
        ${options.map(club => `
          <button class="club-button" data-next-club="${club.id}">
            <span><strong>${escapeHtml(club.name)}</strong><div class="club-meta">${escapeHtml(club.city)}</div></span>
            <span class="level">${escapeHtml(club.level)}</span>
          </button>
        `).join("")}
      </div>
    </section>
  `;

  document.querySelectorAll("[data-next-club]").forEach((button, index) => {
    button.addEventListener("click", () => {
      const club = options[index];
      career.currentClub = club;
      career.clubs.push(club);
      career.status = "en-carriere";
      career.updatedAt = new Date().toISOString();
      saveState();
      showToast(`Transfert confirmé : ${club.name}`);
      setTimeout(() => careerOverviewScreen(careerId), 350);
    });
  });
}

function careerOverviewScreen(careerId) {
  const career = state.careers.find(c => c.id === careerId);
  app.innerHTML = `
    <section class="screen">
      ${topbar("Ma carrière")}
      <p class="eyebrow">${escapeHtml(career.player.position)} · ${escapeHtml(career.player.nationality)}</p>
      <h2 class="section-title">${escapeHtml(career.player.firstName)} ${escapeHtml(career.player.lastName)}</h2>
      <p class="subtitle">${escapeHtml(career.currentClub.name)} · ${escapeHtml(career.currentClub.level)}</p>
      <div class="stats-grid">
        <div class="stat"><strong>${career.stats.appearances}</strong><span>Matchs</span></div>
        <div class="stat"><strong>${career.stats.goals}</strong><span>Buts</span></div>
        <div class="stat"><strong>${career.stats.assists}</strong><span>Passes</span></div>
        <div class="stat"><strong>${career.stats.rating}</strong><span>Note</span></div>
      </div>
      <div class="event-card">
        <h3>Décisions prises</h3>
        <p>${career.decisions.map(d => d.choice).join(" · ") || "Aucune décision"}</p>
      </div>
      <button class="primary-button" data-action="home">Retour à l'accueil</button>
    </section>
  `;
}

function savedScreen() {
  app.innerHTML = `
    <section class="screen">
      ${topbar("Sauvegardes")}
      <p class="eyebrow">${state.careers.length} carrière(s)</p>
      <h2 class="section-title">Mes carrières</h2>
      <div class="career-list">
        ${state.careers.length ? state.careers.map(career => `
          <button class="career-card" data-career="${career.id}">
            <h3>${escapeHtml(career.player.firstName)} ${escapeHtml(career.player.lastName)}</h3>
            <p>${escapeHtml(career.player.position)} · ${escapeHtml(career.currentClub?.name || "Sans club")}</p>
          </button>
        `).join("") : `<div class="event-card"><h3>Aucune sauvegarde</h3><p>Crée ta première carrière pour commencer.</p></div>`}
      </div>
    </section>
  `;

  document.querySelectorAll("[data-career]").forEach(button => {
    button.addEventListener("click", () => openCareer(button.dataset.career));
  });
}

function openCareer(careerId) {
  const career = state.careers.find(c => c.id === careerId);
  if (!career) return homeScreen();
  activeCareerId = careerId;
  if (!career.currentClub) return clubSelectionScreen(careerId);
  if (career.status === "debut") return firstSeasonIntroScreen(careerId);
  if (career.status === "saison-terminee") return careerOverviewScreen(careerId);
  return careerOverviewScreen(careerId);
}

function settingsScreen() {
  app.innerHTML = `
    <section class="screen">
      ${topbar("Paramètres")}
      <p class="eyebrow">Application</p>
      <h2 class="section-title">Sauvegarde locale</h2>
      <div class="event-card">
        <h3>Stockage sur cet appareil</h3>
        <p>Les carrières sont conservées automatiquement dans le navigateur.</p>
      </div>
      <button class="menu-button" id="delete-all" style="margin-top:12px">Effacer toutes les carrières</button>
    </section>
  `;

  document.querySelector("#delete-all").addEventListener("click", () => {
    if (!confirm("Effacer définitivement toutes les carrières ?")) return;
    state.careers = [];
    saveState();
    showToast("Sauvegardes effacées.");
  });
}

function showToast(message) {
  document.querySelector(".toast")?.remove();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

app.addEventListener("click", event => {
  const actionTarget = event.target.closest("[data-action]");
  if (!actionTarget) return;
  const action = actionTarget.dataset.action;
  if (action === "home") homeScreen();
  if (action === "create") createScreen();
  if (action === "continue") state.careers.length && openCareer(state.careers[state.careers.length - 1].id);
  if (action === "saved") savedScreen();
  if (action === "settings") settingsScreen();
  if (action === "season-decision") seasonDecisionScreen(activeCareerId, Number(actionTarget.dataset.index));
  if (action === "simulate-season") simulateSeasonScreen(activeCareerId);
  if (action === "next-clubs") nextClubScreen(activeCareerId);
});

homeScreen();
