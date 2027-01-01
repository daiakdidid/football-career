const APP_VERSION = "0.9.1";
const app = document.querySelector("#app");
const STORAGE_KEY = "football-career-v1";
const gameData = window.FOOTBALL_GAME_DATA;
const locations = gameData.locations;
const cityDirectory = window.FOOTBALL_CITY_DIRECTORY;
// Exposition des données statiques pour les contrôles navigateur automatisés.
window.gameData = gameData;
window.locations = locations;
window.cityDirectory = cityDirectory;
const positions = ["Gardien", "Défenseur", "Milieu", "Attaquant"];
const ATTRIBUTE_KEYS = ["control", "technique", "passing", "pace", "power", "stamina", "finishing", "defending", "vision", "acceleration", "agility", "dribbling", "aerial", "positioning", "composure", "reflexes", "handling", "diving", "kicking", "command"];
const qualities = ["Rapide", "Explosif", "Endurant", "Puissant", "Agile", "Technique", "Dribbleur", "Qualité de passe", "Vision du jeu", "Finition", "Sens du placement", "Jeu de tête", "Ambidextre", "Sang-froid", "Intelligent", "Vif d'esprit", "Observateur", "Leadership", "Polyvalent"];
window.qualities = qualities;
const qualityDescriptions = {
  "Rapide":"Vitesse de pointe sur les courses longues.",
  "Explosif":"Démarrages et changements de rythme.",
  "Endurant":"Répète les efforts et résiste mieux à la fatigue.",
  "Puissant":"Impact physique et résistance dans les duels.",
  "Agile":"Équilibre, appuis et changements de direction.",
  "Technique":"Aisance dans les contrôles et gestes techniques.",
  "Dribbleur":"Capacité à éliminer en un contre un.",
  "Qualité de passe":"Précision et dosage des transmissions.",
  "Vision du jeu":"Repère les espaces et les solutions.",
  "Finition":"Efficacité dans le dernier geste.",
  "Sens du placement":"Se place utilement avec ou sans ballon.",
  "Jeu de tête":"Timing et efficacité dans le jeu aérien.",
  "Ambidextre":"Utilise ses deux pieds avec aisance.",
  "Sang-froid":"Reste lucide sous pression.",
  "Intelligent":"Assimile plus facilement les consignes tactiques.",
  "Vif d'esprit":"Comprend vite les situations et corrections.",
  "Observateur":"Apprend en regardant et repère les détails.",
  "Leadership":"Communique et prend des responsabilités.",
  "Polyvalent":"S'adapte à plusieurs rôles sur le terrain."
};
const bigFive = ["France", "Angleterre", "Espagne", "Italie", "Allemagne"];
let state = loadState();
let activeCareerId = null;
let homeCountryChoice = "big-five";

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { careers: [] };
  } catch {
    return { careers: [] };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function recordRecruitmentHistory(career, club, result, details = {}) {
  if (!career || !club) return;
  career.recruitmentHistory ||= [];
  const entry = {
    clubId: club.id || null,
    clubName: club.name || "Club non renseigné",
    age: Number(career.age || 0),
    result,
    recruitmentType: club.recruitmentType || (club.academy ? "training-center" : "club"),
    stage: details.stage || ({
      observed: "observation",
      interested: "follow-up",
      invited: "trial-invitation",
      offered: "offer",
      refused: "trial-failed",
      encouraging: "trial-no-vacancy",
      declined: "offer-declined",
      "declined-direct-offer": "offer-declined",
      accepted: "signed",
      "accepted-direct-offer": "signed"
    }[result] || "contact"),
    outcome: details.outcome || result,
    offerType: details.offerType || club.acceptedOfferType || (club.directOffer ? "direct-offer" : null),
    scoutingScore: Number(details.scoutingScore ?? club.scoutingScore ?? 0) || null,
    reason: details.reason || null,
    recordedAt: new Date().toISOString()
  };
  career.recruitmentHistory.push(entry);
  if (career.recruitmentHistory.length > 40) career.recruitmentHistory.shift();
  return entry;
}
window.recordRecruitmentHistory = recordRecruitmentHistory;

function hasRecentAcademyContact(career, academyName, age = career.age) {
  const history = career.recruitmentHistory || [];
  return history.some(entry =>
    entry.clubName === academyName &&
    Number(age) - Number(entry.age) >= 0 &&
    Number(age) - Number(entry.age) < 2 &&
    ["invited", "declined", "refused", "encouraging", "accepted"].includes(entry.result)
  );
}
window.hasRecentAcademyContact = hasRecentAcademyContact;

function getCareerFootballCountry(career) {
  const country = career?.footballCountry || career?.player?.birthCountry || career?.location?.country || career?.currentClub?.country;
  return bigFive.includes(country) ? country : (bigFive.includes(career?.location?.country) ? career.location.country : "France");
}
window.getCareerFootballCountry = getCareerFootballCountry;

function ensureCareerShape(career) {
  if (!career) return null;
  career.seasons ||= [];
  career.decisions ||= [];
  career.decisionSets ||= {};
  career.pendingEffects ||= {};
  career.pendingSkillGains ||= {};
  career.storyEvents ||= [];
  career.coachTrust = clamp(Number(career.coachTrust ?? 50), 0, 100);
  career.developmentProfile ||= { focusCounts: {}, choicesTaken: 0 };
  career.developmentProfile.focusCounts ||= {};
  career.developmentProfile.choicesTaken ||= 0;
  career.player ||= {};
  career.player.positionAdaptationSeasons ??= 0;
  career.player ||= {};
  career.player.attributes ||= buildInitialAttributes(career);
  career.interests ||= [];
  career.recruitmentHistory ||= [];
  career.scoutingObservations ||= [];
  career.loanOffers ||= [];
  career.loan ||= null;
  career.contract ||= null;
  career.freeAgent ||= false;
  career.clubHistory ||= [];
  career.seasons.forEach((season, index) => {
    season.seasonNumber ??= index + 1;
  });
  career.age ??= career.player?.startAge ?? 16;
  syncCareerAgeCategory(career);
  career.startYear ??= new Date().getFullYear() - career.seasons.length;
  career.year ??= career.startYear + career.seasons.length;
  career.seasonNumber ??= career.status === "saison-terminee" ? Math.max(1, career.seasons.length) : career.seasons.length + 1;
  career.talent ??= 45;
  career.trajectory ||= buildCareerTrajectory(career.talent);
  career.player.attributePotential ||= {};
  ATTRIBUTE_KEYS.forEach(key => {
    career.player.attributePotential[key] = getAttributePotential(career, key);
  });
  career.proRoll ??= Math.random();
  career.academyProRoll ??= Math.random();
  career.lastAcademyContactAge ??= -10;
  career.location ||= locations.find(location => location.city === career.currentClub?.city && location.country === career.currentClub?.country) || locations[0];
  career.footballCountry ||= career.player?.birthCountry || career.location?.country || career.currentClub?.country || "France";
  career.player.birthCountry ||= career.footballCountry;
  career.player.birthCity ||= career.location?.city || career.currentClub?.city || null;
  career.stats ||= { appearances: 0, starts: 0, goals: 0, assists: 0, rating: 30 };
  career.stats.rating ??= 30;
  career.player ||= {};
  career.player.qualities ||= [];
  career.player.position ||= "Milieu";
  const migratedAttributes = buildInitialAttributes(career);
  ATTRIBUTE_KEYS.forEach(key => {
    career.player.attributes[key] ??= migratedAttributes[key];
  });
  // Migration des anciennes sauvegardes : un statut pro non confirmé par le club choisi est annulé.
  if (career.currentClub?.type === "professional" && !career.freeAgent) {
    career.professional = true;
    career.academy = false;
  } else if (career.professional && !career.freeAgent) {
    career.professional = false;
  }
  career.decisions = career.decisions.map((decision, index) => ({
    ...decision,
    seasonNumber: decision.seasonNumber ?? 1,
    index: decision.index ?? index % 2
  }));
  return career;
}
window.ensureCareerShape = ensureCareerShape;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
function calculateSeasonInjuryRisk({ age = 18, appearances = 0, totalMatches = 1, stamina = 40, agility = 40, fatigue = 0, recovery = 0, injuryHistory = [] } = {}) {
  const total = Math.max(1, Number(totalMatches) || 1);
  const played = clamp(Number(appearances) || 0, 0, total);
  if (!played) return 0;
  const exposure = played / total;
  const ageNumber = Math.max(5, Number(age) || 18);
  const ageLoad = ageNumber >= 31 ? 0.004 : ageNumber >= 27 ? 0.002 : 0;
  const recentInjury = (injuryHistory || []).reduce((mostRecent, item) => {
    const injuryAge = Number(item.age);
    if (!Number.isFinite(injuryAge) || injuryAge > ageNumber) return mostRecent;
    return Math.max(mostRecent, injuryAge);
  }, -Infinity);
  const seasonsSinceInjury = ageNumber - recentInjury;
  const recurrenceLoad = seasonsSinceInjury <= 1 ? 0.012 : seasonsSinceInjury <= 2 ? 0.006 : 0;
  const fatigueLoad = Math.max(0, Number(fatigue || 0)) * 0.003;
  const recoveryProtection = Math.max(0, Number(recovery || 0)) * 0.0015;
  const staminaProtection = Math.max(0, Number(stamina || 40) - 40) * 0.00045;
  const agilityProtection = Math.max(0, Number(agility || 40) - 40) * 0.00012;
  return clamp(0.008 + exposure * 0.027 + ageLoad + recurrenceLoad + fatigueLoad - recoveryProtection - staminaProtection - agilityProtection, 0.008, 0.10);
}
window.calculateSeasonInjuryRisk = calculateSeasonInjuryRisk;


function getQualityAttributeBonuses() {
  return {
    "Rapide": { pace: 15, acceleration: 7 },
    "Explosif": { acceleration: 15, pace: 8, power: 3 },
    "Endurant": { stamina: 16 },
    "Puissant": { power: 15, defending: 5 },
    "Agile": { agility: 15, control: 8, technique: 5, reflexes: 4, diving: 3 },
    "Technique": { technique: 15, control: 8, handling: 4, kicking: 4 },
    "Dribbleur": { dribbling: 15, control: 9, technique: 5, pace: 4 },
    "Qualité de passe": { passing: 15, vision: 7, kicking: 4 },
    "Vision du jeu": { vision: 15, passing: 7, composure: 3 },
    "Finition": { finishing: 15, composure: 5, positioning: 4 },
    "Sens du placement": { positioning: 15, defending: 7, finishing: 3 },
    "Jeu de tête": { aerial: 15, power: 7, finishing: 4, defending: 3 },
    "Ambidextre": { passing: 12, control: 8, technique: 5 },
    "Sang-froid": { composure: 15, finishing: 5, vision: 3, handling: 3 },
    "Intelligent": { vision: 12, passing: 5, composure: 4, positioning: 3 },
    "Vif d'esprit": { vision: 12, technique: 5, agility: 4, control: 3 },
    "Observateur": { vision: 12, positioning: 6, composure: 4, reflexes: 4 },
    "Leadership": { command: 15, vision: 12, defending: 5, composure: 3 },
    "Polyvalent": { control: 12, passing: 5, defending: 5, stamina: 4, technique: 4, vision: 4 }
  };
}

function getSelectedQualityAttributeKeys(qualities = []) {
  const bonuses = getQualityAttributeBonuses();
  return [...new Set((qualities || []).flatMap(quality => Object.keys(bonuses[quality] || {})))];
}
window.getSelectedQualityAttributeKeys = getSelectedQualityAttributeKeys;

// Chaque atout possède une compétence signature, clairement supérieure au profil de base.
// Les autres bonus restent secondaires : un atout doit façonner le joueur sans le rendre complet.
function getQualitySignatureAttributes() {
  return {
    "Rapide": "pace", "Explosif": "acceleration", "Endurant": "stamina",
    "Puissant": "power", "Agile": "agility", "Technique": "technique",
    "Dribbleur": "dribbling", "Qualité de passe": "passing", "Vision du jeu": "vision",
    "Finition": "finishing", "Sens du placement": "positioning", "Jeu de tête": "aerial",
    "Ambidextre": "passing", "Sang-froid": "composure", "Intelligent": "vision",
    "Vif d'esprit": "agility", "Observateur": "positioning", "Leadership": "command",
    "Polyvalent": "control"
  };
}
window.getQualitySignatureAttributes = getQualitySignatureAttributes;

function getYouthDreamBonus(age) {
  const playerAge = Math.max(5, Number(age) || 5);
  // Les notes des enfants expriment leur domination relative dans leur catégorie,
  // pas une équivalence avec le niveau senior. Le bonus décroît à l'approche des U18.
  if (playerAge <= 10) return 12;
  if (playerAge <= 14) return 8;
  if (playerAge <= 17) return 4;
  return 0;
}
window.getYouthDreamBonus = getYouthDreamBonus;

function buildInitialAttributes(career) {
  const age = Number(career?.age ?? career?.player?.startAge ?? 16);
  const base = 25 + Math.round(Number(career?.talent ?? 45) * 0.22) + getYouthDreamBonus(age);
  const values = Object.fromEntries(ATTRIBUTE_KEYS.map(key => [key, base]));
  const qualities = (career?.player?.qualities || []).slice(0, 2);
  const bonuses = getQualityAttributeBonuses();
  const signatures = getQualitySignatureAttributes();
  qualities.forEach(quality => {
    Object.entries(bonuses[quality] || {}).forEach(([key, amount]) => {
      values[key] += amount;
    });
  });
  // Chaque compétence signature gagne au moins +20 points bruts (+4/20).
  // Deux atouts complémentaires peuvent se renforcer, mais le plancher n'est appliqué qu'une fois par compétence.
  [...new Set(qualities.map(quality => signatures[quality]).filter(Boolean))].forEach(signature => {
    values[signature] = Math.max(values[signature], base + 20);
  });
  const positionBonuses = {
    "Attaquant": { finishing: 3, pace: 1 },
    "Milieu": { passing: 2, vision: 2 },
    "Défenseur": { defending: 3, power: 1 },
    "Gardien": { reflexes: 4, handling: 4, diving: 3, kicking: 2, command: 2 }
  };
  Object.entries(positionBonuses[career?.player?.position] || {}).forEach(([key, amount]) => {
    values[key] += amount;
  });
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, clamp(value, 1, 99)]));
}

function getAttributePotential(career, key) {
  const attributes = career?.player?.attributes || {};
  const current = clamp(Number(attributes[key] ?? 1), 1, 99);
  const saved = Number(career?.player?.attributePotential?.[key]);
  const talent = clamp(Number(career?.talent ?? 45), 1, 100);
  const qualities = career?.player?.qualities || [];
  const qualityBonuses = getQualityAttributeBonuses();
  const bonus = Object.entries(qualityBonuses).reduce((sum, [quality, attributesForQuality]) =>
    sum + (qualities.includes(quality) && Number(attributesForQuality[key]) > 0 ? 5 : 0), 0);
  const legacyQualityLinks = {
    pace: ["Rapide", "Explosif"], acceleration: ["Rapide", "Explosif"],
    agility: ["Agile"], dribbling: ["Dribbleur", "Agile"], aerial: ["Jeu de tête"],
    positioning: ["Sens du placement", "Leadership"], composure: ["Sang-froid"],
    reflexes: ["Agile", "Observateur"], handling: ["Technique", "Sang-froid"],
    diving: ["Agile"], kicking: ["Technique", "Qualité de passe"], command: ["Leadership"],
    stamina: ["Endurant"], power: ["Puissant"], control: ["Agile", "Technique", "Dribbleur"],
    technique: ["Technique", "Dribbleur", "Agile"], passing: ["Qualité de passe", "Ambidextre"],
    vision: ["Vision du jeu", "Intelligent", "Observateur"], finishing: ["Finition", "Sang-froid", "Sens du placement"],
    defending: ["Sens du placement", "Puissant", "Leadership"]
  };
  const legacyBonus = (legacyQualityLinks[key] || []).reduce((sum, quality) =>
    sum + (qualities.includes(quality) ? 2 : 0), 0);
  const calculated = Math.round(Math.max(current, 43 + talent * 0.48 + bonus) * 10) / 10;
  // Une sauvegarde conserve son plafond acquis ; seul le différentiel de bonus
  // lié aux nouveaux atouts lui est ajouté lors de la migration.
  if (Number.isFinite(saved) && saved > 0) {
    const migratedSaved = saved + Math.max(0, bonus - legacyBonus);
    return clamp(Math.max(migratedSaved, current), current, 98);
  }
  return clamp(calculated, current, 98);
}

function getAttributeTrainingPriority(career, key) {
  const weights = getPositionAttributeWeights(career?.player?.position || "Milieu");
  if (!weights || !Object.prototype.hasOwnProperty.call(weights, key)) return 1;
  const attributes = career?.player?.attributes || {};
  const weighted = Object.entries(weights).reduce((sum, [attribute, weight]) =>
    sum + Number(attributes[attribute] ?? 0) * Number(weight || 0), 0);
  const totalWeight = Object.values(weights).reduce((sum, weight) => sum + Number(weight || 0), 0);
  if (!totalWeight) return 1;
  const positionalBaseline = weighted / totalWeight;
  const current = Number(attributes[key] ?? positionalBaseline);
  // Un point faible utile au poste reçoit une légère priorité, sans bloquer la spécialisation.
  return Math.round(clamp(1 + (positionalBaseline - current) * 0.0025, 0.90, 1.10) * 1000) / 1000;
}
window.getAttributeTrainingPriority = getAttributeTrainingPriority;

function calculateAttributeProgression(career, key, amount, age, previousFocus = 0, environmentGrowth = 1) {
  const ageFactor = age <= 15 ? 0.7 : age <= 21 ? 0.55 : age <= 28 ? 0.3 : 0.12;
  const repetitionBonus = clamp(Math.max(0, Number(previousFocus) || 0) * 0.035, 0, 0.30);
  const current = Number(career?.player?.attributes?.[key] || 0);
  const ceiling = getAttributePotential(career, key);
  // Les derniers points avant le plafond individuel demandent davantage de temps :
  // la progression ralentit progressivement, sans devenir impossible trop tôt.
  const remainingPotential = Math.max(0, ceiling - current);
  const ceilingProximityFactor = 0.35 + 0.65 * clamp(remainingPotential / 18, 0, 1);
  const trajectory = career?.trajectory?.id || "classic";
  const trajectoryFactor = trajectory === "ambitious" && age <= 17 ? 1.055
    : trajectory === "atypical" && age >= 16 ? 1.09
      : trajectory === "atypical" && age <= 12 ? 0.96 : 1;
  const trainingPriority = getAttributeTrainingPriority(career, key);
  const objective = career?.developmentObjective || career?.player?.developmentObjective || "progress";
  const objectiveFactor = objective === "progress" ? 1.12 : objective === "playing-time" ? 0.96 : 1.02;
  const rawGain = Math.max(0, Number(amount) * ageFactor * (1 + repetitionBonus) * Number(environmentGrowth || 1) * trajectoryFactor * ceilingProximityFactor * trainingPriority * objectiveFactor);
  return {
    gain: Math.round(Math.max(0, Math.min(1.5, rawGain, remainingPotential)) * 10) / 10,
    ceiling,
    trainingPriority,
    remaining: Math.max(0, Math.round((ceiling - current) * 10) / 10)
  };
}

function getMatchExperienceLearning(career, appearances, starts, totalMatches, rating, age) {
  const total = Math.max(1, Number(totalMatches || 1));
  const played = clamp(Number(appearances || 0), 0, total);
  const started = clamp(Number(starts || 0), 0, played);
  if (played <= 0) return {};
  const participation = played / total;
  // Une titularisation représente généralement davantage de temps d'apprentissage
  // qu'une entrée en cours de match ; le bonus reste volontairement modéré.
  const starterShare = started / played;
  const exposure = clamp(participation * (0.78 + starterShare * 0.22), 0, 1);
  const position = career?.player?.position || "Milieu";
  const focusByPosition = {
    "Attaquant": ["positioning", "composure", "finishing"],
    "Milieu": ["vision", "passing", "control"],
    "Défenseur": ["positioning", "defending", "vision"],
    "Gardien": ["positioning", "handling", "command"]
  };
  const quality = clamp(Number(rating || 30) / 70, 0.55, 1.12);
  const ageFactor = Number(age || 16) <= 14 ? 1.08 : Number(age || 16) <= 21 ? 1 : 0.88;
  const objective = career?.developmentObjective || career?.player?.developmentObjective || "progress";
  const objectiveFactor = objective === "playing-time" ? 1.15 : objective === "competition" ? 1.08 : 0.92;
  const amount = Math.round(0.45 * exposure * quality * ageFactor * objectiveFactor * 100) / 100;
  return Object.fromEntries((focusByPosition[position] || focusByPosition["Milieu"]).map(key => [key, amount]));
}
window.getMatchExperienceLearning = getMatchExperienceLearning;

function calculateAgeRelatedDecline({ age = 18, position = "Milieu", appearances = 0, totalMatches = 1 } = {}) {
  const ageNumber = Math.max(5, Number(age) || 18);
  const total = Math.max(1, Number(totalMatches) || 1);
  const exposure = clamp((Number(appearances) || 0) / total, 0, 1);
  if (ageNumber < (position === "Gardien" ? 34 : 30) || exposure <= 0) return {};
  const baseDecline = ageNumber >= 36 ? 0.28 : ageNumber >= 33 ? 0.18 : 0.12;
  const exposureFactor = 0.65 + exposure * 0.35;
  const decline = Math.round(baseDecline * exposureFactor * 10) / 10;
  if (decline <= 0) return {};
  const physicalAttributes = position === "Gardien"
    ? ["agility", "reflexes", "diving"]
    : ["pace", "acceleration", "agility", "stamina", "power"];
  return Object.fromEntries(physicalAttributes.map(key => [key, decline]));
}
window.calculateAgeRelatedDecline = calculateAgeRelatedDecline;

function getYouthOpenGameFactor(age) {
  const ageNumber = Math.max(5, Number(age) || 5);
  // Chez les jeunes, les espaces sont plus nombreux et les erreurs défensives
  // créent davantage d'occasions franches et de passes décisives.
  return ageNumber <= 7 ? 1.32
    : ageNumber <= 10 ? 1.24
      : ageNumber <= 14 ? 1.13
        : ageNumber <= 17 ? 1.04 : 1;
}
window.getYouthOpenGameFactor = getYouthOpenGameFactor;

function getYouthProductionFactors(age) {
  const ageNumber = Math.max(5, Number(age) || 5);
  if (ageNumber <= 7) return { goals: 2.35, assists: 5.2 };
  if (ageNumber <= 10) return { goals: 2.05, assists: 4.5 };
  if (ageNumber <= 14) return { goals: 1.55, assists: 2.65 };
  if (ageNumber <= 17) return { goals: 1.18, assists: 1.45 };
  return { goals: 1, assists: 1 };
}
window.getYouthProductionFactors = getYouthProductionFactors;

function samplePoissonCount(lambda) {
  const rate = Math.max(0, Number(lambda) || 0);
  if (!rate) return 0;
  const limit = Math.exp(-rate);
  let product = 1;
  let count = 0;
  do {
    count += 1;
    product *= Math.random();
  } while (product > limit);
  return count - 1;
}

function getScoringDifficultyFactor(age, clubReputation = 20) {
  const ageNumber = Math.max(5, Number(age) || 5);
  // Les défenses sont moins structurées chez les plus jeunes ; organisation,
  // vitesse de jeu et densité athlétique augmentent avec l'âge.
  const defensiveMaturity = ageNumber <= 7 ? 1.10
    : ageNumber <= 10 ? 1.07
      : ageNumber <= 14 ? 1.03
        : ageNumber <= 17 ? 0.99
          : ageNumber <= 21 ? 0.95
            : ageNumber <= 28 ? 0.92 : 0.90;
  // Les adversaires des compétitions les plus relevées ferment mieux les espaces.
  const competitionDefence = clamp(1.06 - Math.max(0, Number(clubReputation || 0) - 20) * 0.0025, 0.88, 1.06);
  return Math.round(defensiveMaturity * competitionDefence * 1000) / 1000;
}
window.getScoringDifficultyFactor = getScoringDifficultyFactor;

function getPositionAttributeWeights(position) {
  const profiles = {
    "Attaquant": { finishing: 0.24, pace: 0.14, acceleration: 0.12, dribbling: 0.14, technique: 0.10, control: 0.08, vision: 0.08, composure: 0.06, aerial: 0.02, positioning: 0.02 },
    "Milieu": { passing: 0.20, vision: 0.20, control: 0.10, technique: 0.10, dribbling: 0.06, stamina: 0.10, agility: 0.06, positioning: 0.08, composure: 0.05, acceleration: 0.05 },
    "Défenseur": { defending: 0.22, positioning: 0.18, power: 0.10, stamina: 0.10, pace: 0.08, agility: 0.08, aerial: 0.08, passing: 0.05, control: 0.04, vision: 0.03, composure: 0.02, acceleration: 0.02 },
    "Gardien": { reflexes: 0.28, handling: 0.22, diving: 0.18, positioning: 0.12, command: 0.10, kicking: 0.10 }
  };
  return profiles[position] || null;
}

function getPositionSpecialty(position, attributes = {}) {
  const profiles = {
    "Attaquant": [
      {name:"Buteur",weights:{finishing:.28,positioning:.20,composure:.14,aerial:.12,power:.08,control:.08,pace:.06,acceleration:.04}},
      {name:"Ailier",weights:{pace:.20,acceleration:.18,dribbling:.20,technique:.12,control:.10,passing:.08,vision:.07,finishing:.05}},
      {name:"Attaquant de soutien",weights:{control:.14,passing:.16,vision:.18,technique:.14,finishing:.14,dribbling:.10,composure:.08,positioning:.06}}
    ],
    "Milieu": [
      {name:"Meneur de jeu",weights:{vision:.25,passing:.25,technique:.14,control:.12,composure:.12,dribbling:.07,positioning:.05}},
      {name:"Milieu récupérateur",weights:{defending:.22,stamina:.18,positioning:.18,power:.14,agility:.10,passing:.08,composure:.06,vision:.04}},
      {name:"Relayeur",weights:{stamina:.18,passing:.16,vision:.14,control:.12,technique:.10,agility:.10,defending:.08,pace:.06,composure:.06}}
    ],
    "Défenseur": [
      {name:"Défenseur central",weights:{defending:.24,positioning:.20,aerial:.16,power:.14,composure:.08,passing:.07,stamina:.06,control:.05}},
      {name:"Latéral",weights:{pace:.18,stamina:.16,defending:.16,acceleration:.14,agility:.10,passing:.10,control:.08,vision:.04,dribbling:.04}}
    ]
  };
  const options = profiles[position];
  if (!options) return null;
  const scored = options.map(profile => ({
    ...profile,
    score:Object.entries(profile.weights).reduce((sum,[key,weight]) =>
      sum + Number(attributes[key] || 0) / 5 * weight,0)
  })).sort((a,b) => b.score-a.score);
  const gap = scored.length > 1 ? scored[0].score-scored[1].score : 0;
  if (gap < 0.55) return {name:"Profil polyvalent",score:scored[0].score,gap,weights:getPositionAttributeWeights(position)};
  return {...scored[0],gap};
}

function getPositionOverall(career) {
  const weights = getPositionAttributeWeights(career?.player?.position);
  if (!weights) return null;
  const attributes = career?.player?.attributes || {};
  const score = Object.entries(weights).reduce((sum, [key, weight]) =>
    sum + Number(attributes[key] || 0) / 5 * weight, 0);
  return Math.round(score * 10) / 10;
}

function getPositionStyleDescription(specialtyName) {
  const descriptions = {
    "Buteur": "Attaque la surface, se démarque et cherche à conclure les actions.",
    "Ailier": "Provoque en un contre un, accélère balle au pied et crée des décalages.",
    "Attaquant de soutien": "Décroche, combine et libère des espaces pour ses partenaires.",
    "Meneur de jeu": "Organise les attaques, oriente les passes et cherche les espaces.",
    "Milieu récupérateur": "Protège l'axe, récupère le ballon et sécurise les transitions.",
    "Relayeur": "Multiplie les courses et relie le travail défensif aux attaques.",
    "Défenseur central": "Protège l'axe, anticipe et s'impose dans les duels.",
    "Latéral": "Couvre son couloir, défend en mouvement et accompagne les attaques.",
    "Profil polyvalent": "Profil équilibré, sans spécialité nettement dominante pour le moment."
  };
  return descriptions[specialtyName] || "Ton style se précisera avec tes performances et ton évolution.";
}
window.getPositionStyleDescription = getPositionStyleDescription;

function findKnownClubLocation(clubName, country) {
  const direct = locations.find(item =>
    item.country === country && item.clubs?.includes(clubName)
  );
  if (direct) return { city: direct.city, region: direct.region };
  for (const [overrideCountry, cities] of Object.entries(starterLocationOverrides || {})) {
    if (overrideCountry !== country) continue;
    for (const [city, entry] of Object.entries(cities)) {
      if (entry.clubs?.includes(clubName)) return { city, region: entry.region };
    }
  }
  return null;
}

function getAmateurClubPool(location) {
  // Une liste explicitement vérifiée à l'échelle de la commune prime toujours.
  if (location.clubsPrecision === "city" && location.clubs?.length) return location.clubs;
  const countryClubs = gameData.amateurClubs?.[location.country];
  const region = location.amateurRegion || getFrenchAmateurRegion(location.region) || location.region;
  if (countryClubs?.regions?.[region]?.length) return countryClubs.regions[region];
  // Ne jamais transformer une liste nationale en liste de clubs « proches ».
  return location.clubs || [];
}

function getStartClubOptions(location, age) {
  if (location?.unverifiedLocation) return [];
  // Un lieu international absent du répertoire ne peut hériter d'un bassin
  // national ou d'un relais arbitraire via la logique de repli.
  if (location?.country && location.country !== "France") {
    const knownCities = cityDirectory[location.country] || [];
    const knownCity = knownCities.some(item => item.city.toLocaleLowerCase() === String(location.city || "").toLocaleLowerCase());
    const knownRegion = knownCities.some(item => item.region === location.region);
    if (!knownCity && !knownRegion) return [];
  }
  const localNames = getAmateurClubPool(location);
  const localOptions = localNames.map(name => {
    const knownLocation = findKnownClubLocation(name, location.country);
    return {
      name,
      details: location.clubDetails?.[name] || {},
      precision: location.clubsPrecision === "city" ? "city" : "regional",
      city: location.clubDetails?.[name]?.city || (location.clubsPrecision === "city" ? location.city : (knownLocation?.city || null)),
      clubRegion: knownLocation?.region || null
    };
  });
  const nearbyOptions = (location.nearbyClubs || []).map(club => ({
    name: club.name,
    details: club,
    precision: "nearby",
    city: club.city,
    address: club.address,
    distanceKm: club.distanceKm,
    youthCompetition: club.youthCompetition,
    source: club.source
  }));
  const isEligibleAtAge = option => {
    const minimum = option.details.minAge ?? 5;
    const maximum = getClubMaximumAge(option.details, 35);
    const categoryEligibility = isClubEligibleAtAge(option.details, age);
    if (categoryEligibility === false) return false;
    const youthText = option.details.youthCompetition || "";
    // Les catégories U6 accueillent souvent les enfants qui ont encore 5 ans
    // au début de la saison sportive.
    const u6Entry = age === 5 && minimum === 6 && (categoryEligibility === true || /U6|U5|dès 5 ans|5 ans/i.test(youthText));
    return (age >= minimum || u6Entry) && age <= maximum;
  };
  const eligible = [...localOptions, ...nearbyOptions]
    .filter(isEligibleAtAge)
    .filter((option, index, all) => all.findIndex(item => item.name === option.name) === index);

  if (eligible.length) return eligible;

  // Une ville dont les clubs ont des preuves de catégories ne doit pas retomber
  // sur une liste régionale non auditée lorsque l'âge demandé n'est pas couvert.
  const localAgeEvidence = localOptions.some(option =>
    Array.isArray(option.details.youthContactGroups) ||
    (option.details.competitionEvidence && Object.keys(option.details.competitionEvidence).length)
  );
  if (localAgeEvidence) return [];

  // Si les clubs locaux ne proposent pas cette catégorie, on cherche d'abord
  // un bassin amateur régional documenté, puis le club-relais réellement situé
  // dans la ville de référence du secteur. Il est affiché comme régional, jamais
  // comme un club situé dans la commune du joueur.
  const amateurRegion = location.amateurRegion || getFrenchAmateurRegion(location.region);
  const regionalNames = location.country === "France"
    ? (gameData.amateurClubs?.France?.regions?.[amateurRegion] || [])
    : [];
  const regionalOptions = regionalNames.map(name => {
    const knownLocation = findKnownClubLocation(name, location.country);
    return {
      name,
      details: location.clubDetails?.[name] || {},
      precision: "regional",
      city: knownLocation?.city || null,
      clubRegion: knownLocation?.region || null
    };
  }).filter(isEligibleAtAge);
  if (regionalOptions.length) return regionalOptions;

  const hubName = getCityClubHubName({
    city: location.city,
    region: location.region,
    country: location.country
  });
  let hub = locations.find(item => item.country === location.country && item.city === hubName)
    || starterLocationOverrides[location.country]?.[hubName];
  let hubOptions = hub?.clubs?.map(name => ({
    name,
    details: hub.clubDetails?.[name] || {},
    precision: "regional",
    city: hub.city,
    clubRegion: hub.region
  })).filter(isEligibleAtAge) || [];
  if (!hubOptions.length && hub) {
    const nextHubName = getCityClubHubName({city:hub.city,region:hub.region,country:hub.country});
    if (nextHubName !== hubName) {
      hub = locations.find(item => item.country === location.country && item.city === nextHubName)
        || starterLocationOverrides[location.country]?.[nextHubName];
      hubOptions = hub?.clubs?.map(name => ({
        name,
        details: hub.clubDetails?.[name] || {},
        precision: "regional",
        city: hub.city,
        clubRegion: hub.region
      })).filter(isEligibleAtAge) || [];
    }
  }
  return hubOptions;
}

window.getStartClubOptions = getStartClubOptions;

function getCityClubHubName(city) {
  const groups = {
    France: {
      Nice:["Alpes-Maritimes","Var","Bouches-du-Rhône","Vaucluse","Alpes-de-Haute-Provence","Hautes-Alpes","Corse-du-Sud","Haute-Corse"],
      Lyon:["Rhône","Métropole de Lyon","Loire","Isère","Savoie","Haute-Savoie","Ain","Puy-de-Dôme","Drôme","Ardèche","Allier","Cantal","Haute-Loire","Doubs","Côte-d'Or","Saône-et-Loire","Haute-Saône","Territoire de Belfort"],
      Lille:["Nord","Somme","Pas-de-Calais","Oise","Aisne"],
      Nantes:["Maine-et-Loire","Loire-Atlantique","Sarthe","Mayenne","Vendée"],
      Bordeaux:["Gironde","Pyrénées-Atlantiques","Landes","Dordogne","Haute-Vienne","Charente","Charente-Maritime","Lot-et-Garonne","Vienne","Deux-Sèvres","Corrèze","Creuse"],
      Rennes:["Finistère","Morbihan","Côtes-d'Armor","Ille-et-Vilaine","Manche","Calvados","Orne","Eure","Seine-Maritime"],
      Toulouse:["Haute-Garonne","Hérault","Gard","Pyrénées-Orientales","Hautes-Pyrénées","Lozère","Ariège","Aude","Gers","Tarn","Tarn-et-Garonne","Aveyron","Lot"],
      Strasbourg:["Meuse","Meurthe-et-Moselle","Haut-Rhin","Bas-Rhin","Vosges","Moselle","Marne","Aube","Haute-Marne","Ardennes"],
      Paris:["Paris","Yvelines","Essonne","Seine-Saint-Denis","Val-de-Marne","Val-d'Oise","Hauts-de-Seine","Seine-et-Marne","Eure-et-Loir","Loiret","Loir-et-Cher","Indre-et-Loire","Cher","Indre","Yonne","Nièvre"]
    },
    Angleterre: {
      Manchester:["Greater Manchester","Merseyside","Lancashire","Cheshire West and Chester","Cheshire East","Cumbria","Blackburn with Darwen","Blackpool","Bolton","Warrington"],
      Birmingham:["West Midlands","Warwickshire","Coventry","Dudley","Walsall","Wolverhampton","Staffordshire","Worcestershire","Herefordshire","Derby","Leicester","Nottingham","Lincolnshire","Northamptonshire","West Northamptonshire"],
      Bristol:["South West","Bristol","Bath and North East Somerset","Cornwall","Devon","Wiltshire","Gloucestershire","Plymouth","Swindon","Bournemouth, Christchurch and Poole"],
      London:["Greater London","Greenwich","Islington","Westminster","Kent","Essex","Surrey","Hertfordshire","Harrow","Hampshire","East Sussex","West Sussex","Brighton and Hove","Reading","Slough","Milton Keynes","Luton","Oxfordshire","Cambridgeshire","Suffolk","Norfolk"],
      Liverpool:["North Yorkshire","Bradford","Leeds","Sheffield","Doncaster","Wakefield","York","Newcastle upon Tyne","Northumberland","Durham","Sunderland","Middlesbrough","North Tyneside","East Riding of Yorkshire","Kirklees"]
    },
    Espagne: {
      Barcelona:["Catalogne","Barcelona","Girona","Lleida","Tarragona","Valencia","Alicante","Castellón","Islas Baleares","Araba","Bizkaia","Gipuzkoa","Navarra","Zaragoza","Huesca","Teruel"],
      Madrid:["Communauté de Madrid","Madrid","Castilla y León","Salamanca","Soria","Burgos","Ávila","Segovia","Valladolid","Palencia","Zamora","Castilla-La Mancha","Ciudad Real","Cuenca","Toledo","Guadalajara","Albacete","La Rioja","Asturias","Cantabria","Galicia","A Coruña","Ourense","Lugo","Pontevedra"],
      Seville:["Andalucía","Andalousie","Almería","Cádiz","Córdoba","Granada","Huelva","Jaén","Málaga","Murcia","Extremadura","Cáceres","Badajoz","Santa Cruz de Tenerife"]
    },
    Italie: {
      Turin:["Piémont","Turin","Aosta Valley","Novara","Asti","Alessandria","Verbano-Cusio-Ossola","Liguria","Genoa","Imperia","Savona","La Spezia"],
      Milan:["Lombardie","Milan","Como","Bergamo","Brescia","Cremona","Varese","Pavia","Monza and Brianza","Veneto","Padua","Rovigo","Vicenza","Venice","Verona","Trentino","South Tyrol","Emilia-Romagna","Bologna","Modena","Parma","Reggio Emilia","Piacenza","Tuscany","Florence","Rome","Lazio","Umbria","Marche","Ancona","Pesaro and Urbino","Abruzzo","Campania","Naples","Puglia","Bari","Salerno","Calabria","Sicily","Sardinia"]
    },
    Allemagne: {
      Dortmund:["North Rhine-Westphalia","Rhineland-Palatinate","Saarland","Lower Saxony","Bremen","Hamburg","Schleswig-Holstein","Mecklenburg-Vorpommern","Saxony-Anhalt","Saxony","Thuringia","Brandenburg","Berlin"],
      Munich:["Bavaria"],
      Frankfurt:["Hessen","Hesse","Baden-Württemberg"]
    }
  };
  if (city.country === "France") {
    if (city.region === "Eure-et-Loir") return city.city === "Vert-en-Drouais" ? "Dreux" : "Chartres";
    if (city.region === "Indre-et-Loire") return city.city === "Chargé" ? "Amboise" : "Tours";
    if (city.region === "Indre") return "Châteauroux";
    if (city.region === "Loiret") return "Orléans";
  }
  // Priorité à une ville-relais déjà documentée dans le même département,
  // comté, province ou Land. On évite ainsi d'envoyer une petite commune vers
  // une métropole située à plusieurs centaines de kilomètres.
  const knownCities = cityDirectory[city.country] || [];
  const knownCity = knownCities.find(item => item.city.toLocaleLowerCase() === city.city.toLocaleLowerCase());
  const knownRegion = knownCities.some(item => item.region === city.region);
  // Une zone administrative inconnue ne constitue pas une preuve de proximité.
  // Sans ville ou région présente dans le répertoire, aucun relais ne peut être choisi.
  if (city.country !== "France" && !knownCity && !knownRegion) return null;
  const targetArea = knownCity?.region || city.region;
  const sameAreaAnchors = locations.filter(item => {
    if (item.country !== city.country || item.city === city.city || !item.clubs?.length) return false;
    const area = (cityDirectory[item.country] || [])
      .find(entry => entry.city.toLocaleLowerCase() === item.city.toLocaleLowerCase())?.region || item.region;
    return area === targetArea;
  });
  // Les bassins explicitement associés à une zone priment sur un choix
  // alphabétique parmi les villes-relais : cela évite qu'une petite commune
  // soit rattachée à un club éloigné simplement parce que sa ville commence
  // plus tôt dans l'alphabet.
  // Les correspondances larges historiques ne sont conservées que pour
  // la France, où elles servent de dernier recours avec les bassins régionaux.
  // Pour les quatre autres pays, un relais n'est valide que si une fiche de
  // club existe dans exactement la même zone administrative connue.
  if (city.country === "France") {
    const countryGroups = groups.France || {};
    const hubName = Object.entries(countryGroups).find(([, regions]) => regions.includes(city.region))?.[0];
    if (hubName) return hubName;
  }

  if (sameAreaAnchors.length) {
    sameAreaAnchors.sort((a, b) => a.city.localeCompare(b.city));
    return sameAreaAnchors[0].city;
  }

  // Aucun relais national générique : mieux vaut signaler l'absence de bassin
  // vérifié que présenter un club distant comme régional.
  return city.country === "France" ? "Paris" : null;
}
window.getCityClubHubName = getCityClubHubName;

function getFrenchAmateurRegion(region) {
  const regions = {
    "Provence-Alpes-Côte d'Azur":["Alpes-Maritimes","Var","Bouches-du-Rhône","Vaucluse"],
    "Auvergne-Rhône-Alpes":["Rhône","Métropole de Lyon","Loire","Isère","Savoie","Haute-Savoie","Puy-de-Dôme","Drôme"],
    "Centre-Val de Loire":["Eure-et-Loir","Loiret","Loir-et-Cher","Indre-et-Loire","Indre","Cher"],
    "Hauts-de-France":["Nord","Somme","Pas-de-Calais"],
    "Pays de la Loire":["Maine-et-Loire","Loire-Atlantique","Sarthe"],
    "Nouvelle-Aquitaine":["Gironde","Pyrénées-Atlantiques","Haute-Vienne","Charente-Maritime","Lot-et-Garonne","Vienne"],
    "Île-de-France":["Paris","Yvelines","Essonne","Seine-Saint-Denis","Val-de-Marne","Val-d'Oise","Hauts-de-Seine","Seine-et-Marne"]
  };
  return Object.entries(regions).find(([, departments]) => departments.includes(region))?.[0] || null;
}

function getRandomStartCities(scope) {
  const countryByScope = {
    "random-france": "France",
    "random-england": "Angleterre",
    "random-italy": "Italie",
    "random-spain": "Espagne",
    "random-germany": "Allemagne"
  };
  const countries = scope === "random-big-five"
    ? bigFive
    : countryByScope[scope] ? [countryByScope[scope]] : [];
  return countries.flatMap(country =>
    (cityDirectory[country] || []).map(city => ({
      city: city.city, region: city.region, country
    }))
  );
}
window.getRandomStartCities = getRandomStartCities;

function getFirstClubLocationLabel(club, career) {
  if (club.distanceKm != null) return `À ${club.distanceKm} km`;
  if (club.locationPrecision === "city") return `Dans ${club.city || career.location?.city}`;
  if (club.city && !club.city.startsWith("Secteur ")) return `Ville du club : ${club.city}`;
  return `Bassin régional : ${career.location?.region || "non précisé"}`;
}

const starterLocationOverrides = {
  France: {
    Chartres: {
      city:"Chartres", region:"Eure-et-Loir", country:"France", clubsPrecision:"city",
      clubs:["C'Chartres Football","Chartres Horizon Football","FC Fulbert Chartres"],
      clubDetails:{
        "C'Chartres Football":{minAge:5,youthCompetition:"École de football U6-U7 à U18 ; recrutement sur évaluation",reputation:43,source:"https://cchartresfootball.com/2026/06/11/recrutement-portesouvertes/"},
        "Chartres Horizon Football":{minAge:5,youthCompetition:"École de football U6-U7, U8-U9 et U10-U11 ; label FFF Prestige",reputation:32,source:"https://chartreshorizon-football.com/ecole-de-foot/"},
        "FC Fulbert Chartres":{minAge:5,youthCompetition:"École de football U6 à U13 ; club amateur régional",reputation:27,source:"https://www.fcfulbert.com/"}
      }
    },
    Dreux: {
      city:"Dreux", region:"Eure-et-Loir", country:"France", clubsPrecision:"city",
      clubs:["FC Drouais","AS des Oriels"],
      clubDetails:{
        "FC Drouais":{minAge:5,youthCompetition:"Foot animation U6 à U9 ; équipes de jeunes et seniors",reputation:34,source:"https://fcdrouais.fr/"},
        "AS des Oriels":{minAge:5,youthCompetition:"Équipes jeunes U6 à U13 ; club amateur de proximité",reputation:22,source:"https://monpetitclub.fr/clubs/as-des-oriels-199467/"}
      }
    },
    Tours: {
      city:"Tours", region:"Indre-et-Loire", country:"France", clubsPrecision:"city",
      clubs:["AS Tours Sud","ACP Tours"],
      clubDetails:{
        "AS Tours Sud":{minAge:5,youthCompetition:"École de football ; catégories jeunes U6 à U19",reputation:31,source:"https://www.astoursud.fr/"},
        "ACP Tours":{minAge:11,youthCompetition:"Équipes de jeunes U12 à U13 et seniors",reputation:27,source:"https://monpetitclub.fr/clubs/acp-tours-8539/"}
      }
    },
    Amboise: {
      city:"Amboise", region:"Indre-et-Loire", country:"France", clubsPrecision:"city",
      clubs:["AC Amboise Football"],
      clubDetails:{
        "AC Amboise Football":{minAge:5,youthCompetition:"École de football U6 à U18 ; club local fondé en 1920",reputation:30,source:"https://acamboisefootball.fr/le-club/"}
      }
    },
    Châteauroux: {
      city:"Châteauroux", region:"Indre", country:"France", clubsPrecision:"city",
      clubs:["La Berrichonne de Châteauroux"],
      clubDetails:{
        "La Berrichonne de Châteauroux":{minAge:5,youthCompetition:"École de football U6 à U11 ; parcours de formation sélectif",reputation:48,source:"https://www.berrichonne.net/actualites/saison-2023-2024/actu/4825/billetterie.berrichonne.net",type:"professional",professional:true,academy:true}
      }
    },
    Orléans: {
      city:"Orléans", region:"Loiret", country:"France", clubsPrecision:"city",
      clubs:["US Orléans Loiret Football","ASPTT Orléans Football","ESCALE Orléans"],
      clubDetails:{
        "US Orléans Loiret Football":{minAge:5,youthCompetition:"École de football U6-U7 à U11 ; parcours de préformation ensuite",reputation:45,source:"https://orleansloiretfoot.com/ecole-de-foot/",type:"professional",professional:true,academy:true},
        "ASPTT Orléans Football":{minAge:5,youthCompetition:"Football d'animation U6-U7 et U8-U9 ; pratique ouverte aux jeunes",reputation:27,source:"https://orleans-football.asptt.com/activity/jeunes/"},
        "ESCALE Orléans":{minAge:5,youthCompetition:"École de football accueillant les enfants de 5 à 11 ans ; groupes U6-U7 et U8-U9",reputation:23,source:"https://assoescaleorleans.fr/ecole-de-foot"}
      }
    }
  }
};

function cityToLocation(city) {
  const existing = locations.find(location =>
    location.city.toLocaleLowerCase() === city.city.toLocaleLowerCase() &&
    location.country === city.country
  ) || starterLocationOverrides[city.country]?.[city.city];
  if (existing) return {
    ...existing,
    region: city.region,
    amateurRegion: existing.amateurRegion || getFrenchAmateurRegion(city.region) || existing.region
  };

  // Pour une commune sans fiche individuelle, on utilise un bassin de clubs
  // documenté dans le même secteur géographique. Le jeu ne fabrique ni club,
  // ni adresse, ni distance : la ville de référence reste distincte du joueur.
  const hubName = getCityClubHubName(city);
  const hub = hubName
    ? (locations.find(location => location.country === city.country && location.city === hubName)
      || starterLocationOverrides[city.country]?.[hubName])
    : null;
  const amateurRegion = city.country === "France" ? getFrenchAmateurRegion(city.region) : null;
  const unverifiedInternationalLocation = city.country !== "France" && !hubName;
  const regionalClubs = amateurRegion ? gameData.amateurClubs?.France?.regions?.[amateurRegion] : null;
  return {
    city: city.city,
    region: city.region,
    country: city.country,
    clubs: Array.isArray(regionalClubs) && regionalClubs.length ? regionalClubs : (hub?.clubs || []),
    clubDetails: hub?.clubDetails || {},
    academies: hub?.academies || [],
    nearbyClubs: [],
    clubsPrecision: "regional",
    amateurRegion,
    referenceCity: hub?.city || null,
    regionalClubPool: Boolean(regionalClubs?.length),
    unverifiedLocation: unverifiedInternationalLocation
  };
}

window.cityToLocation = cityToLocation;
window.getAmateurClubPool = getAmateurClubPool;

function topbar(title = "Zéro à Pro") {
  const active = state?.careers?.find(item => item.id === activeCareerId);
  applyStadiumBackground(active);
  return `
    <header class="topbar">
      <div class="brand">${escapeHtml(title)} <span class="app-version" aria-label="Version ${APP_VERSION}">v${APP_VERSION}</span></div>
      <button class="icon-button" data-action="home" aria-label="Accueil">⌂</button>
    </header>
  `;
}

function homeScreen() {
  const hasCareers = state.careers.length > 0;
  const directoryTotal = Object.values(cityDirectory).reduce((sum, cities) => sum + cities.length, 0);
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

function buildCareerTrajectory(talent) {
  const score = Number(talent) || 45;
  if (score >= 78) return {
    id: "ambitious", label: "Le rêve des recruteurs",
    opening: "Dès les premiers entraînements, ses qualités attirent l'attention. Les éducateurs lui parlent de progression et de détections, mais il devra apprendre à supporter la concurrence et les attentes.",
    earlyGoal: "Confirmer ses qualités face à des adversaires de plus en plus forts.",
    development: "high-expectation"
  };
  if (score <= 32) return {
    id: "atypical", label: "Le chemin des détours",
    opening: "Au départ, rien ne le distingue vraiment. Il devra gagner sa place, apprendre à aimer le travail invisible et saisir les occasions qui ne se présentent pas toujours au bon moment.",
    earlyGoal: "Progresser régulièrement, obtenir du temps de jeu et ne pas se décourager.",
    development: "late-bloomer"
  };
  return {
    id: "classic", label: "La progression pas à pas",
    opening: "Il découvre le football comme beaucoup d'enfants : avec des progrès, des périodes plus difficiles et l'envie de monter les échelons. La régularité peut devenir sa meilleure force.",
    earlyGoal: "Construire des bases solides et gagner progressivement la confiance du staff.",
    development: "steady"
  };
}
window.buildCareerTrajectory = buildCareerTrajectory;

function createScreen() {
  // Le répertoire géographique est la source du tirage : une ville n'a pas
  // besoin d'avoir sa propre fiche de clubs pour être sélectionnable.
  const cityCountries = bigFive.slice();
  const playableByCountry = Object.fromEntries(cityCountries.map(country => [
    country,
    (cityDirectory[country] || []).map(city => ({ city:city.city, region:city.region, country }))
  ]));
  const cityCountryOptions = cityCountries
    .map(country => `<option value="${escapeHtml(country)}" ${country === (homeCountryChoice === "big-five" ? "France" : homeCountryChoice) ? "selected" : ""}>${escapeHtml(country)}</option>`).join("");
  const allCities = cityCountries.flatMap(country => playableByCountry[country]);
  const regionOptions = [...new Set(allCities.map(city => `${city.region}|${city.country}`))]
    .map(value => {
      const [region, country] = value.split("|");
      return `<option value="${escapeHtml(value)}">${escapeHtml(region)}, ${escapeHtml(country)}</option>`;
    }).join("");
  const countryOptions = cityCountries
    .map(country => `<option value="${escapeHtml(country)}">${escapeHtml(country)}</option>`).join("");

  app.innerHTML = `
    <section class="screen">
      ${topbar("Création")}
      <p class="eyebrow">Nouveau joueur</p>
      <h2 class="section-title">Ton identité</h2>
      <div class="progress"><div style="width:50%"></div></div>
      <form id="create-form" class="form-grid">
        <div class="field"><label for="firstName">Prénom</label><input id="firstName" name="firstName" value="" required maxlength="30" autocomplete="given-name" placeholder="Ton prénom" /></div>
        <div class="field"><label for="lastName">Nom</label><input id="lastName" name="lastName" value="" required maxlength="30" autocomplete="family-name" placeholder="Ton nom" /></div>
        <div class="field"><label for="startAge">Âge au début de carrière</label><input id="startAge" name="startAge" type="number" min="5" max="18" value="5" required /></div>
        <div class="field"><label>Ville de naissance</label><p class="field-hint">La ville sélectionnée dans « Lieu de départ » devient la ville de naissance et détermine le pays footballistique initial.</p></div>
        <div class="field"><label for="nationality">Nationalité</label><input id="nationality" name="nationality" value="Française" required maxlength="50" /></div>
        <fieldset class="field">
          <legend>Lieu de départ</legend>
          <div class="segmented">
            <button type="button" class="chip" data-location-kind="city">Ville choisie</button>
            <button type="button" class="chip selected" data-location-kind="random">Ville au hasard</button>
          </div>
        </fieldset>
        <div class="field" id="random-field">
          <label for="random-scope">Zone du tirage au sort</label>
          <select id="random-scope">
            <option value="random-france" ${homeCountryChoice === "France" ? "selected" : ""}>France</option>
            <option value="random-england" ${homeCountryChoice === "Angleterre" ? "selected" : ""}>Angleterre</option>
            <option value="random-italy" ${homeCountryChoice === "Italie" ? "selected" : ""}>Italie</option>
            <option value="random-spain" ${homeCountryChoice === "Espagne" ? "selected" : ""}>Espagne</option>
            <option value="random-germany" ${homeCountryChoice === "Allemagne" ? "selected" : ""}>Allemagne</option>
            <option value="random-big-five" ${homeCountryChoice === "big-five" ? "selected" : ""}>Les cinq grands championnats</option>
            <option value="region">Région précise</option>
            <option value="country">Pays précis</option>
          </select>
        </div>
        <div class="field hidden" id="city-field">
          <label for="city-country">Pays</label>
          <select id="city-country">${cityCountryOptions}</select>
          <label for="start-city">Ville</label>
          <select id="start-city" required></select>
        </div>
        <div class="field hidden" id="region-field"><label for="start-region">Région</label><select id="start-region">${regionOptions}</select></div>
        <div class="field hidden" id="country-field"><label for="start-country">Pays</label><select id="start-country">${countryOptions}</select></div>
        <fieldset class="field">
          <legend>Choisis exactement deux atouts</legend>
          <p class="field-hint">Tes deux atouts créent une vraie spécialité dès le départ. Ils améliorent une compétence signature et quelques aptitudes secondaires, sans garantir une carrière réussie.</p>
          <div class="chips">
            ${qualities.map(q => `<button type="button" class="chip" data-quality="${escapeHtml(q)}" title="${escapeHtml(qualityDescriptions[q])}">${escapeHtml(q)}</button>`).join("")}
          </div>
          <p class="field-hint" id="quality-count">0 / 2 atouts sélectionnés</p>
          <div class="quality-preview" id="quality-preview" aria-live="polite">
            <strong>Ton profil se dessinera ici</strong>
            <span>Choisis deux atouts pour voir les compétences qui progresseront dès la création.</span>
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
          <select name="position">
            <option value="discover">Je découvre le football, aucune préférence</option>
            ${positions.map(p => `<option value="${p}">${p}</option>`).join("")}
          </select>
        </fieldset>
        <fieldset class="field development-objective-field">
          <legend>Ton objectif de développement ?</legend>
          <label class="choice-option"><input type="radio" name="developmentObjective" value="progress" checked><span><strong>Progresser avant tout, même si je joue moins</strong><small>Privilégier un encadrement et un travail adaptés à ton évolution, même si le temps de jeu est plus limité.</small></span></label>
          <label class="choice-option"><input type="radio" name="developmentObjective" value="playing-time"><span><strong>Jouer le plus possible pour apprendre</strong><small>Rechercher un environnement où tu peux participer régulièrement, sans garantie d'être titulaire.</small></span></label>
          <label class="choice-option"><input type="radio" name="developmentObjective" value="competition"><span><strong>Rechercher la compétition et la difficulté</strong><small>Accepter une concurrence plus forte et des exigences élevées pour te mesurer à un niveau supérieur.</small></span></label>
        </fieldset>
        <p class="field-hint">Le passage au professionnalisme reste rare, même en centre de formation. Aucun objectif ne garantit une réussite.</p>
        <button class="primary-button" type="submit">Générer mon départ</button>
      </form>
    </section>
  `;

  const selectedQualities = [];
  let foot = "Droit";
  let locationKind = "random";
  const randomField = document.querySelector("#random-field");
  const randomScope = document.querySelector("#random-scope");
  const cityField = document.querySelector("#city-field");
  const cityCountry = document.querySelector("#city-country");
  const startCity = document.querySelector("#start-city");
  const regionField = document.querySelector("#region-field");
  const countryField = document.querySelector("#country-field");

  function updateCityOptions() {
    const cities = playableByCountry[cityCountry.value] || [];
    startCity.innerHTML = cities.map(city =>
      `<option value="${escapeHtml(city.city)}">${escapeHtml(city.city)} — ${escapeHtml(city.region)}</option>`
    ).join("");
  }

  function updateLocationFields() {
    const scope = randomScope.value;
    cityField.classList.toggle("hidden", locationKind !== "city");
    randomField.classList.toggle("hidden", locationKind !== "random");
    regionField.classList.toggle("hidden", locationKind !== "random" || scope !== "region");
    countryField.classList.toggle("hidden", locationKind !== "random" || scope !== "country");
  }
  cityCountry.addEventListener("change", updateCityOptions);
  updateCityOptions();
  document.querySelectorAll("[data-location-kind]").forEach(button => {
    button.addEventListener("click", () => {
      locationKind = button.dataset.locationKind;
      document.querySelectorAll("[data-location-kind]").forEach(item =>
        item.classList.toggle("selected", item === button)
      );
      updateLocationFields();
    });
  });
  randomScope.addEventListener("change", updateLocationFields);
  updateLocationFields();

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
        showToast("Tu as déjà choisi deux atouts.");
      }
      const counter = document.querySelector("#quality-count");
      if (counter) counter.textContent = `${selectedQualities.length} / 2 atouts sélectionnés`;
      updateQualityPreview();
    });
  });

  function updateQualityPreview() {
    const preview = document.querySelector("#quality-preview");
    if (!preview) return;
    if (!selectedQualities.length) {
      preview.innerHTML = "<strong>Ton profil se dessinera ici</strong><span>Choisis deux atouts pour voir les compétences qui progresseront dès la création.</span>";
      return;
    }
    const labels = {
      control:"Contrôle de balle", technique:"Technique", passing:"Qualité de passe",
      pace:"Vitesse", power:"Puissance", stamina:"Endurance", finishing:"Finition",
      defending:"Défense", vision:"Vision du jeu", acceleration:"Accélération",
      agility:"Agilité", dribbling:"Dribble", aerial:"Jeu aérien",
      positioning:"Placement", composure:"Sang-froid", reflexes:"Réflexes",
      handling:"Prises de balle", diving:"Détente", kicking:"Jeu au pied", command:"Commandement"
    };
    const signatures = getQualitySignatureAttributes();
    const bonuses = getQualityAttributeBonuses();
    const cards = selectedQualities.map(quality => {
      const key = signatures[quality];
      const rawBonus = Math.max(20, Number(bonuses[quality]?.[key] || 0));
      const secondary = Object.entries(bonuses[quality] || {})
        .filter(([skill]) => skill !== key)
        .sort((a,b) => b[1]-a[1]).slice(0,2)
        .map(([skill,amount]) => `${labels[skill] || skill} +${Math.round(amount/5*10)/10}`)
        .join(" · ");
      return `<div class="quality-preview-item"><b>${escapeHtml(quality)}</b><span>${escapeHtml(labels[key] || key)} : <strong>+4/20 minimum au-dessus de ta base</strong></span>${secondary ? `<small>Effets secondaires : ${escapeHtml(secondary)}</small>` : ""}</div>`;
    }).join("");
    preview.innerHTML = `<strong>Impact de tes atouts</strong>${cards}<small>Simulation indicative sur une base de talent moyenne. Le poste, le talent naturel et l'âge ajusteront les notes finales.</small>`;
  }

  document.querySelectorAll("[data-foot]").forEach(button => {
    button.addEventListener("click", () => {
      foot = button.dataset.foot;
      document.querySelectorAll("[data-foot]").forEach(item => item.classList.toggle("selected", item === button));
    });
  });

  document.querySelector("#create-form").onsubmit = event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const age = Number(form.get("startAge"));
    if (selectedQualities.length !== 2) {
      showToast("Choisis exactement deux atouts pour commencer.");
      document.querySelector("#quality-count")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const mode = locationKind === "city" ? "city" : randomScope.value;
    let candidates = locations;
    if (mode.startsWith("random-")) candidates = getRandomStartCities(mode);
    if (mode === "city") {
      candidates = (playableByCountry[cityCountry.value] || []).filter(city => city.city === startCity.value);
    }
    if (mode === "region") {
      const [region, country] = document.querySelector("#start-region").value.split("|");
      candidates = allCities.filter(city => city.region === region && city.country === country);
    }
    if (mode === "country") {
      const country = document.querySelector("#start-country").value;
      candidates = playableByCountry[country] || [];
    }
    if (!candidates.length) {
      showToast("Aucune ville disponible pour ce choix.");
      return;
    }

    const chosenPlace = randomItem(candidates);
    const location = cityToLocation(chosenPlace);
    const selectedPosition = form.get("position");
    const positionAssignedByCoach = selectedPosition === "discover" || selectedPosition === "coach";
    const position = positionAssignedByCoach ? randomItem(positions) : selectedPosition;
    const currentYear = new Date().getFullYear();
    const firstName = form.get("firstName").trim();
    const lastName = form.get("lastName").trim();
    const player = {
      firstName,
      lastName,
      startAge: age,
      birthYear: currentYear - age,
      birthCity: chosenPlace.city,
      birthCountry: chosenPlace.country,
      nationality: form.get("nationality").trim(),
      qualities: [...selectedQualities],
      foot,
      position,
      positionAssignedByCoach,
      developmentObjective: form.get("developmentObjective") || "progress"
    };
    const talent = 1 + Math.floor(Math.random() * 100);
    const clubOptions = getStartClubOptions(location, age);
    const clubs = clubOptions.map((option, index) => makeClub(option.name, location, age, index, {
      locationPrecision: option.precision,
      clubCity: option.city || undefined,
      clubRegion: option.clubRegion || undefined,
      address: option.address,
      distanceKm: option.distanceKm,
      youthCompetition: option.youthCompetition,
      source: option.source,
      ...(option.details || {})
    }));
    if (!clubs.length) {
      showToast("Aucun club local ou régional n'est encore référencé de façon fiable pour cette ville. Choisis une autre ville pour éviter un club fictivement proche.");
      return;
    }
    const career = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      player,
      developmentObjective: player.developmentObjective || "progress",
      location,
      footballCountry: chosenPlace.country,
      age,
      startYear: currentYear,
      year: currentYear,
      seasonNumber: 1,
      status: "origin-story",
      talent,
      trajectory: buildCareerTrajectory(talent),
      proRoll: Math.random(),
      academyProRoll: Math.random(),
      professional: false,
      academy: false,
      academySeasons: 0,
      clubs,
      currentClub: null,
      clubHistory: [],
      interests: [],
      seasons: [],
      decisions: [],
      pendingEffects: {},
      stats: {
        appearances: 0,
        starts: 0,
        goals: 0,
        assists: 0,
        rating: 22 + Math.round(talent * 0.22)
      }
    };

    state.careers.push(career);
    activeCareerId = career.id;
    saveState();
    originStoryScreen(career.id);
  };
}

function ageLevel(age, professional = false, country = "France") {
  const playerAge = Math.max(5, Number(age) || 5);
  const competition = {
    France: "District",
    Angleterre: "County League",
    Espagne: "Ligue régionale",
    Italie: "Ligue provinciale",
    Allemagne: "Kreisliga"
  }[country] || "Ligue locale";
  // Les catégories jeunes suivent l'âge du joueur : 5 ans = U6, 9 ans = U10,
  // 18 ans = U19. Le statut professionnel du club ne change pas cette règle.
  if (playerAge <= 6) return `École de foot · U${playerAge + 1}`;
  if (playerAge <= 18) return `${competition} · U${playerAge + 1}`;
  return professional ? "Équipe professionnelle" : `${competition} · Seniors amateurs`;
}
window.ageLevel = ageLevel;

function getFrenchYouthCategory(age) {
  const numericAge = Number(age);
  if (!Number.isFinite(numericAge) || numericAge < 5 || numericAge > 19) return null;
  return `U${numericAge + 1}`;
}

function getClubMaximumAge(details = {}, defaultMaximum = 35) {
  // Les anciennes valeurs maxAge décrivaient la dernière catégorie jeune
  // documentée, pas l'âge maximal d'accueil du club. Seule une limite adulte
  // explicitement vérifiée peut restreindre le vivier ; sinon, les seniors
  // amateurs restent accessibles après 18 ans.
  return Number(details.verifiedMaxAge ?? defaultMaximum);
}

window.getClubMaximumAge = getClubMaximumAge;

function isClubEligibleAtAge(details = {}, age) {
  // Les sources d'équipes jeunes restent documentaires : elles ne bloquent
  // pas l'accès au vivier. Seule une limite minimale explicitement vérifiée
  // (ex. structure adulte/futsal loisir) est appliquée.
  const numericAge = Number(age);
  if (!Number.isFinite(numericAge)) return false;
  const verifiedMinimumAge = Number(details.verifiedMinAge);
  if (Number.isFinite(verifiedMinimumAge) && numericAge < verifiedMinimumAge) return false;
  return true;
}
window.getFrenchYouthCategory = getFrenchYouthCategory;
window.isClubEligibleAtAge = isClubEligibleAtAge;

function syncCareerAgeCategory(career) {
  if (!career || !Number.isFinite(Number(career.age))) return career;
  const country = career.location?.country || career.currentClub?.country || "France";
  if (career.currentClub) {
    career.currentClub.level = ageLevel(
      career.age,
      career.currentClub.professional || career.currentClub.type === "professional",
      country
    );
  }
  (career.interests || []).forEach(club => {
    club.level = ageLevel(career.age, club.professional || club.type === "professional", club.country || country);
  });
  (career.loanOffers || []).forEach(club => {
    club.level = ageLevel(career.age, club.professional || club.type === "professional", club.country || country);
  });
  (career.seasons || []).forEach(season => {
    if (Number.isFinite(Number(season.age))) {
      season.level = ageLevel(season.age, season.professional === true, season.country || country);
    }
  });
  return career;
}
window.syncCareerAgeCategory = syncCareerAgeCategory;

function makeClub(name, location, age, index = 0, extras = {}) {
  const leagueInfo = extras.leagueInfo || findLeagueMembership(name, location.country);
  const leagueStatus = leagueInfo?.status || "";
  const inferredProfessional = /professionnel/i.test(leagueStatus) && !/non professionnel/i.test(leagueStatus);
  const academyListed = (location.academies || []).some(academy => academy.name === name);
  const venueInfo = gameData.venueDirectory?.[name] || {};
  return {
    id: crypto.randomUUID(),
    name,
    city: extras.clubCity || (extras.locationPrecision === "regional" ? `Secteur ${location.region}` : location.city),
    region: extras.clubRegion || location.region,
    locationPrecision: extras.locationPrecision || "city",
    country: location.country,
    level: ageLevel(age, extras.professional || extras.type === "professional", location.country),
    reputation: extras.reputation ?? 8 + index * 3,
    type: extras.type || (extras.professional || inferredProfessional ? "professional" : "amateur"),
    professional: Boolean(extras.professional || extras.type === "professional" || inferredProfessional),
    academy: Boolean(extras.academy || academyListed),
    stadium: extras.stadium || venueInfo.stadium || null,
    stadiumAddress: extras.stadiumAddress || venueInfo.stadiumAddress || null,
    stadiumSourceUrl: extras.stadiumSourceUrl || venueInfo.venueSource || null,
    venueType: extras.venueType || venueInfo.venueType || null,
    address: extras.address || null,
    distanceKm: extras.distanceKm ?? null,
    sourceUrl: extras.source || null,
    seniorCompetition: extras.seniorCompetition || null,
    youthCompetition: extras.youthCompetition || null,
    contact: Boolean(extras.contact),
    contactAge: extras.contactAge ?? null,
    recruitmentType: extras.recruitmentType || null,
    trialChance: extras.trialChance ?? null,
    profileDescription: extras.profileDescription || null,
    leagueInfo,
    trainingCenterAccredited: Boolean(extras.trainingCenterAccredited ?? isFffAccreditedTrainingCenter(name)),
    profile: extras.profile || gameData.clubProfiles?.[name] || null
  };
}

function isFffAccreditedTrainingCenter(clubName) {
  const aliases = {
    "Paris FC": "Paris Football Club",
    "Paris Saint-Germain": "Paris-Saint-Germain",
    "RC Lens": "Racing Club de Lens",
    "RC Strasbourg": "Racing Club de Strasbourg",
    "Stade Rennais": "Stade Rennais FC",
    "Stade Brestois 29": "Stade Brestois",
    "SM Caen": "Stade Malherbe de Caen",
    "EA Guingamp": "En Avant Guingamp",
    "Montpellier HSC": "Montpellier-Hérault SC",
    "AS Saint-Étienne": "AS Saint-Etienne"
  };
  const canonicalName = aliases[clubName] || clubName;
  return Boolean(gameData.accreditedTrainingCenters?.clubs?.includes(canonicalName));
}

function normalizeClubLookupName(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim()
    .replace(/\b([a-z])\s+([a-z])\b/g, "$1$2")
    .replace(/\b(fc|afc|cf|sc)\b/g, "").replace(/\s+/g, " ").trim();
}

function findLeagueMembership(clubName, country) {
  const countryLeagues = gameData.leagueDirectory?.[country] || [];
  const aliases = {
    "psg": "Paris Saint-Germain",
    "paris saint germain": "Paris Saint-Germain",
    "paris saint-germain": "Paris Saint-Germain",
    "paris football club": "Paris FC",
    "racing club de lens": "RC Lens",
    "racing club de strasbourg": "RC Strasbourg",
    "stade rennais fc": "Stade Rennais",
    "stade brestois": "Stade Brestois 29",
    "montpellier herault sc": "Montpellier HSC",
    "as saint etienne": "AS Saint-Étienne",
    "man utd": "Manchester United",
    "man united": "Manchester United",
    "man city": "Manchester City",
    "spurs": "Tottenham Hotspur",
    "wolves": "Wolverhampton Wanderers",
    "bayern": "FC Bayern München",
    "bayern munich": "FC Bayern München",
    "bvb": "Borussia Dortmund",
    "inter milan": "Inter",
    "internazionale": "Inter",
    "ac milan": "Milan",
    "barca": "FC Barcelona",
    "barça": "FC Barcelona",
    "barcelona": "FC Barcelona",
    "atleti": "Atlético de Madrid",
    "atletico madrid": "Atlético de Madrid"
  };
  const rawName = String(clubName || "").trim();
  const canonicalName = aliases[rawName.toLowerCase()] || rawName;
  const target = normalizeClubLookupName(canonicalName);
  for (const league of countryLeagues) {
    if (league.clubs.some(name => normalizeClubLookupName(name) === target)) return league;
  }
  return null;
}

function getClubProfileDescription(career, club) {
  if (club.profileDescription) return club.profileDescription;
  const profile = club.profile || gameData.clubProfiles?.[club.name];
  const leagueInfo = club.leagueInfo || findLeagueMembership(club.name, club.country);
  if (profile?.description) {
    const ageContext = career.age <= 10
      ? "À cet âge, l'essentiel reste l'apprentissage, le plaisir et l'adaptation au groupe."
      : career.age <= 15
        ? "À cet âge, la progression dépendra aussi du niveau de l'équipe de ta catégorie et de la régularité des évaluations."
        : career.age <= 18
          ? "À l'approche du football senior, la concurrence et les perspectives de passage en équipe première deviennent déterminantes."
          : "Pour un joueur senior, le niveau de compétition et la place réellement disponible dans l'effectif priment sur le seul nom du club.";
    return `${profile.description} ${ageContext}`;
  }
  if (club.trainingCenterAccredited || isFffAccreditedTrainingCenter(club.name)) {
    return `${club.name} dispose d'un centre de formation agréé recensé par la FFF. Ces structures encadrent la formation des jeunes joueurs, avec un projet sportif et un accompagnement scolaire et éducatif. Cela confirme l'existence d'une filière structurée, mais ne renseigne pas à lui seul sur le niveau de chaque équipe, les places disponibles ni les chances de rejoindre le groupe professionnel.`;
  }
  if (leagueInfo) {
    const countryLabel = club.country === "Angleterre" ? "anglais" : "français";
    const tierDescription = leagueInfo.tier === 1
      ? "L'élite nationale : effectifs professionnels, exigences quotidiennes élevées et concurrence particulièrement dense. Pour un jeune, une place dans une équipe de catégorie ne signifie pas un accès rapide au groupe senior."
      : leagueInfo.tier === 2
        ? "Deuxième échelon professionnel : les clubs disposent d'un environnement senior exigeant, avec des trajectoires différentes entre candidats à la montée, clubs installés et équipes en reconstruction."
        : leagueInfo.tier === 3 && club.country === "France"
          ? "Première saison de la nouvelle Ligue 3 professionnelle fédérale (ancien National). Les projets, moyens et statuts des clubs peuvent être hétérogènes ; il faut distinguer le niveau du championnat de la structure de formation proposée."
          : leagueInfo.tier === 3
            ? "Troisième échelon professionnel anglais : championnat senior dense, avec une forte exigence physique et tactique. Le statut de joueur de l'équipe première dépendra de l'effectif et du recrutement."
            : leagueInfo.tier === 4
              ? "Quatrième échelon professionnel anglais : environnement senior professionnel, mais budgets et ambitions varient sensiblement d'un club à l'autre."
              : leagueInfo.tier === 5
                ? "Cinquième niveau national anglais : la National League réunit des clubs aux moyens et statuts variés, du professionnel au semi-professionnel. Les conditions d'entraînement et de contrat doivent être vérifiées club par club."
                : "Sixième niveau anglais, organisé en deux groupes régionaux. Les structures sont majoritairement semi-professionnelles ou amateures, avec des ressources, horaires d'entraînement et possibilités de rémunération très variables.";
    const status = leagueInfo.status ? ` Statut de la division : ${leagueInfo.status}.` : "";
    const tierLabel = leagueInfo.tier === 1 ? "1er" : leagueInfo.tier === 2 ? "2e" : leagueInfo.tier === 3 ? "3e" : leagueInfo.tier === 4 ? "4e" : leagueInfo.tier === 5 ? "5e" : "6e";
    return `${club.name} évolue en ${leagueInfo.division}, au ${tierLabel} niveau du football ${countryLabel}. ${tierDescription}${status} Le niveau de l'équipe de jeunes, les installations et les conditions d'accueil ne sont pas déduits automatiquement du championnat senior : ils doivent être confirmés pour ce club.`;
  }
  if (club.loanOffer) {
    return "Club d'accueil temporaire : l'intérêt de ce choix est d'obtenir du temps de jeu dans un autre environnement, sans rompre le lien avec ton club d'origine.";
  }
  if (club.academy) {
    return "Structure de formation identifiée dans la base du jeu. Le parcours est sélectif : l'accès aux équipes supérieures dépendra des évaluations, de la progression et des places disponibles.";
  }
  if (club.type === "professional" || club.professional) {
    return "Club doté d'une équipe première professionnelle. Le niveau d'exigence, le rythme de travail et la concurrence y sont nettement plus élevés ; une intégration immédiate n'est pas acquise.";
  }
  const youth = club.youthCompetition || "";
  const senior = club.seniorCompetition || "";
  if (/National|Régional 1|Régional 2|Régional 3|U19 National|U17 National/i.test(youth)) {
    return "Club amateur disposant d'équipes de jeunes engagées à un niveau régional ou national recensé. C'est un environnement de formation compétitif, avec une sélection sportive plus exigeante.";
  }
  if (/District|County League|provincial|Kreisliga/i.test(youth + " " + senior)) {
    return "Club de proximité évoluant dans les compétitions locales ou de district recensées. Le cadre est plus ancré dans le football amateur local ; le niveau exact dépend de la catégorie.";
  }
  if (club.locationPrecision === "nearby") {
    return "Club situé dans une commune voisine et référencé comme possibilité de proximité. Les informations disponibles confirment son implantation, mais pas un niveau de formation supérieur.";
  }
  if (club.locationPrecision === "regional") {
    return "Club rattaché au secteur régional de départ. La fiche ne documente pas encore assez précisément ses équipes et ses installations pour lui attribuer un statut de club formateur réputé.";
  }
  return "Club recensé dans la ville de départ. Les données disponibles ne permettent pas de confirmer une réputation particulière ou un niveau de formation supérieur : il s'agit d'une option locale, à évaluer d'abord sur le terrain.";
}

function getClubMoveAssessment(career, club) {
  if (club.loanOffer) {
    return "Prêt d'une saison : tu restes lié à ton club d'origine et ton temps de jeu dépendra de ta place dans l'effectif d'accueil.";
  }
  if (!club.contact) {
    return "Continuité : tu connais déjà le staff, les coéquipiers et les exigences du club. Tu peux conserver tes repères et chercher à gagner du temps de jeu.";
  }
  const lastSeason = career.seasons[career.seasons.length - 1];
  const playerLevel = Number(lastSeason?.rating ?? career.stats?.rating ?? 30);
  const targetLevel = Number(club.reputation ?? 20);
  const gap = targetLevel - playerLevel;
  if (club.type === "professional" && !career.professional) {
    return "Premier engagement professionnel possible : le passage au niveau senior implique une concurrence plus forte et une adaptation au rythme d'entraînement.";
  }
  if (club.academy && career.age < 18) {
    return "Parcours de formation : le club évaluera ton potentiel et ta progression. Une place dans le groupe ne garantit pas une intégration immédiate aux équipes supérieures.";
  }
  if (gap >= 22) {
    return "Palier très ambitieux : tu serais probablement en concurrence avec des joueurs déjà plus expérimentés. Le temps de jeu pourrait être limité.";
  }
  if (gap >= 10) {
    return "Palier supérieur : une intégration progressive ou un rôle de rotation paraît plus réaliste qu'une place de titulaire immédiate.";
  }
  if (gap <= -12) {
    return "Niveau sportif plus accessible : tu pourrais avoir davantage de responsabilités, à condition de confirmer à l'entraînement.";
  }
  return "Niveau relativement proche du tien : le changement peut être cohérent, mais ta place dépendra des performances et de la concurrence à ton poste.";
}


function getFirstClubOptions(career) {
  const clubs = [...(career.clubs || [])];
  // Au premier choix, la proximité réelle passe avant le prestige du club.
  // Un centre de formation éloigné ne doit pas remonter artificiellement
  // devant une structure locale simplement parce qu'il est plus réputé.
  const locationRank = club => {
    if (club.locationPrecision === "city") return 0;
    if (club.locationPrecision === "nearby") return 1;
    if (club.locationPrecision === "regional") return 2;
    return 3;
  };
  const developmentRank = club => {
    if (club.trainingCenterAccredited || club.academy) return 0;
    if (/National|Régional/i.test(club.youthCompetition || "")) return 1;
    if (/préformation|formation|U6-U9/i.test(club.youthCompetition || "")) return 2;
    return 3;
  };
  clubs.sort((a, b) =>
    locationRank(a) - locationRank(b) ||
    (a.distanceKm ?? (locationRank(a) === 0 ? 0 : Number.POSITIVE_INFINITY)) -
      (b.distanceKm ?? (locationRank(b) === 0 ? 0 : Number.POSITIVE_INFINITY)) ||
    developmentRank(a) - developmentRank(b) ||
    (Number(b.reputation) || 0) - (Number(a.reputation) || 0) ||
    a.name.localeCompare(b.name, "fr")
  );
  return clubs.slice(0, 4);
}
window.getFirstClubOptions = getFirstClubOptions;

function getFirstClubChoiceLabel(club) {
  if (club.trainingCenterAccredited || club.academy) return "Formation structurée";
  if (/National|Régional/i.test(club.youthCompetition || "")) return "Club amateur compétitif";
  if (/école de football|école de foot|baby-foot|préformation|formation|jeunes|U\\d{1,2}/i.test(club.youthCompetition || "")) return "École de football";
  if (club.locationPrecision === "nearby") return "Club amateur voisin";
  if (club.locationPrecision === "city") return "Club amateur local";
  return "Club du secteur";
}
function getFirstClubChoiceConsequence(club) {
  if (club.trainingCenterAccredited || club.academy) return "Environnement de formation plus structuré, avec une sélection et une concurrence potentiellement plus fortes. L'accès à une équipe supérieure n'est jamais automatique.";
  if (/National|Régional/i.test(club.youthCompetition || "")) return "Les équipes de jeunes recensées évoluent à un niveau compétitif. Tu pourrais être davantage stimulé, mais les places se gagneront à l'entraînement.";
  if (/école de football|école de foot|baby-foot|préformation|formation|jeunes|U\d{1,2}/i.test(club.youthCompetition || "")) return "Le club recense une école de football ou plusieurs étapes de formation des jeunes. Cela offre un parcours identifié, sans garantir une place dans chaque catégorie.";
  if (club.locationPrecision === "nearby") return "Un trajet supplémentaire pour la famille, en échange d'une autre ambiance et d'un autre encadrement. Le temps de jeu dépendra de ta catégorie.";
  return "Un premier cadre pour découvrir le football près de chez toi. La priorité sera l'apprentissage, le plaisir et la régularité, pas le résultat immédiat.";
}

// Le contexte sportif du club influence progressivement le parcours, sans
// transformer une étiquette (centre, club amateur) en promesse de réussite.
function getClubDevelopmentEnvironment(club) {
  if (!club) return { type: "unknown", label: "Environnement non documenté", growth: 1, selection: 0, exposure: 0 };
  if (club.trainingCenterAccredited || club.academy) {
    return {
      type: "structured",
      label: club.trainingCenterAccredited ? "Filière de formation agréée" : "Structure de formation",
      growth: 1.035,
      selection: -0.035,
      exposure: 0.025
    };
  }
  if (/National|Régional/i.test(club.youthCompetition || "")) {
    return { type: "competitive", label: "Formation en environnement compétitif", growth: 1.02, selection: -0.015, exposure: 0.012 };
  }
  if (/école de football|école de foot|baby-foot|préformation|formation|jeunes|U\d{1,2}/i.test(club.youthCompetition || "")) {
    return { type: "organized", label: "Parcours de jeunes identifié", growth: 1.01, selection: -0.005, exposure: 0.006 };
  }
  return { type: "local", label: "Club de proximité", growth: 1, selection: 0.025, exposure: -0.006 };
}

function originStoryScreen(careerId) {
  const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
  if (!career) return homeScreen();
  activeCareerId = careerId;
  const fullName = career.player.firstName + " " + career.player.lastName;
  const age = career.age;
  const city = career.location?.city || career.player.birthCity;
  const country = career.location?.country || "";
  const regionalSearch = career.location?.clubsPrecision !== "city";
  const opening = age <= 7
    ? "À " + age + " ans, " + fullName + " vit à " + city + ". Il a envie de découvrir le football en club."
    : age <= 12
      ? fullName + " a " + age + " ans et vit à " + city + ". Il veut rejoindre une équipe et apprendre à jouer en club."
      : fullName + " a " + age + " ans et vit à " + city + ". Il veut commencer le football en club et trouver sa place dans une équipe.";
  const trajectory = career.trajectory || buildCareerTrajectory(career.talent);
  career.trajectory = trajectory;
  const trajectoryText = trajectory.opening;
  const clubSearchNote = regionalSearch
    ? "Les clubs disponibles sont issus du bassin régional référencé. Leur commune d'implantation est indiquée pour éviter de les confondre avec un club local."
    : "Les clubs de la ville et les clubs voisins recensés seront proposés, avec leur commune ou leur distance lorsqu'elle est connue.";
  app.innerHTML = '<section class="screen">' +
    topbar("Début de carrière") +
    '<p class="eyebrow">Chapitre 1 · ' + age + ' ans · ' + escapeHtml(city) + (country ? ' · ' + escapeHtml(country) : '') + '</p>' +
    '<h2 class="section-title">Son envie : jouer au football</h2>' +
    '<div class="event-card dialogue-scene"><h3>' + escapeHtml(fullName) + '</h3><p>' + escapeHtml(opening) + '</p><p>' + escapeHtml(trajectoryText) + '</p><p><strong>Premier objectif :</strong> ' + escapeHtml(trajectory.earlyGoal) + '</p>' +
    '<p><strong>Parent :</strong> « On va regarder les clubs du coin et du secteur. Tu choisiras selon le niveau et le trajet. »</p>' +
    '<p class="field-hint">' + escapeHtml(clubSearchNote) + '</p></div>' +
    '<section class="event-card career-origin-profile"><h3>Ton profil au départ</h3><ul>' +
    '<li>Né en ' + escapeHtml(String(career.player.birthYear || (career.startYear - age))) + ' à ' + escapeHtml(career.player.birthCity || city) + '</li>' +
    '<li>Nationalité : ' + escapeHtml(career.player.nationality || "non renseignée") + '</li>' +
    '<li>Pied fort : ' + escapeHtml(career.player.foot || "non renseigné") + '</li>' +
    '<li>Atouts : ' + escapeHtml((career.player.qualities || []).join(", ") || "aucun atout particulier") + '</li>' +
    '<li>Début du football : ' + escapeHtml(String(career.startAge || age)) + ' ans</li>' +
    '<li>Lieu de vie actuel : ' + escapeHtml(city) + (country ? ', ' + escapeHtml(country) : '') + '</li>' +
    '</ul><p class="field-hint">Ces éléments décrivent ton point de départ. Ils ne prédisent pas la réussite de ta carrière.</p></section>' +
    '<button class="primary-button" data-action="show-first-clubs">Voir les clubs accessibles autour de moi</button></section>';
}
function clubSelectionScreen(careerId, firstClub = false) {
  const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
  if (!career) return homeScreen();
  activeCareerId = careerId;
  const options = firstClub ? getFirstClubOptions(career) : getNextClubOptions(career);

  app.innerHTML = `
    <section class="screen">
      ${topbar(firstClub ? "Premier club" : "Transfert")}
      <p class="eyebrow">${firstClub ? `Âge ${career.age} ans · premier engagement` : `À ${career.age} ans · choisis la suite`}</p>
      <h2 class="section-title">${escapeHtml(career.location?.city || career.currentClub?.city)}, ${escapeHtml(career.location?.country || career.currentClub?.country)}</h2>
      <p class="subtitle">${firstClub ? "Choisis le club où tu veux commencer." : "Les clubs intéressés par tes performances."}</p>
      ${!firstClub && !options.length ? `<div class="event-card"><strong>Aucun intérêt pour le moment.</strong><p>Continue à performer : de nouvelles opportunités pourront arriver.</p></div>` : ""}
      <div class="club-list">
        ${options.map(club => `
          <button class="club-button" data-club="${club.id}">
            ${firstClub
              ? `<span class="first-club-summary"><strong>${escapeHtml(club.name)} : ${escapeHtml(getFirstClubChoiceLabel(club))}</strong></span><small class="first-club-context">${escapeHtml(getClubMarketLocationLabel(club))} · ${escapeHtml(club.country)} — ${escapeHtml(getFirstClubChoiceConsequence(club))}</small>`
              : `<span>
                  <strong>${escapeHtml(club.name)}</strong>
                  <div class="club-meta">${escapeHtml(getClubMarketLocationLabel(club))} · ${escapeHtml(club.country)} · ${escapeHtml(club.level)}</div>
                  ${career.age >= 16 ? `<div class="club-competition-meta">${escapeHtml(getClubCompetitionDisplay(club, career.age))}</div>` : ""}
                </span>
                <span class="level">${escapeHtml(getClubOpportunityLabel(club))}</span>`}
          </button>
        `).join("")}
      </div>
    </section>
  `;

  document.querySelectorAll("[data-club]").forEach(button => {
    button.addEventListener("click", () => {
      const club = options.find(item => item.id === button.dataset.club);
      // Toute sollicitation extérieure est d'abord un essai.
      // Un essai réussi ne vaut jamais signature : le joueur décide ensuite.
      if (club.loanOffer) {
        if (career.loan || !career.currentClub || career.age < 17) return;
        const parentClub = { ...career.currentClub };
        const accepted = confirm(
          `PROPOSITION DE PRÊT — ${club.name}\n\nTon club actuel, ${parentClub.name}, souhaite te prêter pour une saison afin de te donner davantage de temps de jeu.\n\nTu resteras sous contrat / licencié avec ton club d'origine et reviendras à la fin de la saison. Acceptes-tu ?`
        );
        if (!accepted) {
          career.loanOffers = [];
          saveState();
          showToast("Tu refuses le prêt et restes dans ton club.");
          return clubSelectionScreen(careerId, false);
        }
        if (career.status === "saison-terminee") career.seasonNumber += 1;
        career.loan = {
          parentClub,
          hostClub: { ...club },
          startedAtAge: career.age,
          seasonNumber: career.seasonNumber,
          returnAfterSeasonNumber: career.seasonNumber
        };
        career.currentClub = { ...club, contact: false, loanOffer: false };
        career.location = locations.find(location => location.city === club.city && location.country === club.country) || cityDirectory?.[club.country]?.find(location => location.city === club.city) || career.location;
        career.loanOffers = [];
        career.interests = [];
        career.status = "debut";
        career.updatedAt = new Date().toISOString();
        saveState();
        return firstSeasonIntroScreen(career.id);
      }
      if (club.directOffer) {
        const directAccept = confirm("OFFRE DU CLUB — " + club.name + "\n\nLe club souhaite te recruter directement après avoir évalué ton profil. Il n’exige pas de nouvel essai. La place et le temps de jeu ne sont toutefois pas garantis.\n\nSouhaites-tu accepter cette proposition ?");
        if (!directAccept) {
          career.interests = career.interests.filter(item => item.id !== club.id);
          career.lastTrialOutcome = { club: club.name, result: "declined-direct-offer", age: career.age };
          recordRecruitmentHistory(career, club, "declined-direct-offer", { stage: "offer-declined", reason: "Offre directe refusée par le joueur" });
          saveState();
          showToast("Tu déclines l’offre. Tu peux étudier les autres possibilités.");
          return clubSelectionScreen(careerId, false);
        }
        club.acceptedOfferType = "recrutement direct";
        career.lastTrialOutcome = { club: club.name, result: "accepted-direct-offer", age: career.age };
        recordRecruitmentHistory(career, club, "accepted-direct-offer", { stage: "signed", offerType: "recrutement direct", reason: "Offre directe acceptée par le joueur" });
      } else if (club.contact) {
        const isTrainingCenterTrial = club.recruitmentType === "training-center" || club.academy || club.trainingCenterAccredited;
        if (isTrainingCenterTrial) {
          const attendTrial = confirm(
            `INVITATION — CENTRE DE FORMATION ${club.name}\\n\\nLe club souhaite te voir lors d'un essai après avoir suivi tes performances. Un essai ne garantit pas une place dans le centre.\\n\\nVeux-tu participer à cet essai ?`
          );
          if (!attendTrial) {
            career.interests = career.interests.filter(item => item.id !== club.id);
            career.lastTrialOutcome = { club: club.name, result: "declined", age: career.age };
            recordRecruitmentHistory(career, club, "declined", { scoutingScore: club.scoutingScore, stage: "invitation-declined", reason: "Invitation à l'essai refusée par le joueur" });
            career.updatedAt = new Date().toISOString();
            saveState();
            showToast("Tu déclines l'essai. Tu restes dans ton club actuel.");
            return clubSelectionScreen(careerId, false);
          }
        }
        const lastSeason = career.seasons[career.seasons.length - 1];
        const appearances = lastSeason?.appearances || 0;
        const playingTimeRate = lastSeason ? lastSeason.starts / Math.max(1, appearances) : 0;
        const currentEnvironment = getClubDevelopmentEnvironment(career.currentClub);
        const trialChance = clamp(
          (club.trialChance ?? (
            0.28 + (career.stats.rating - 50) * 0.012 +
            (career.talent - 50) * 0.004 + playingTimeRate * 0.12 +
            (career.coachTrust - 50) * 0.0025
          )) + currentEnvironment.exposure,
          0.12,
          0.78
        );
        if (Math.random() >= trialChance) {
          career.interests = [];
          career.lastTrialOutcome = { club: club.name, result: "refused", age: career.age };
          recordRecruitmentHistory(career, club, "refused", { scoutingScore: club.scoutingScore, stage: "trial-failed", reason: "Essai non concluant" });
          career.updatedAt = new Date().toISOString();
          saveState();
          showToast("L'essai n'a pas convaincu le staff. Tu restes dans ton club.");
          clubSelectionScreen(careerId, false);
          return;
        }
        // Un essai réussi ne garantit pas une place : le club évalue aussi ses besoins et la concurrence.
        const positionNeed = getPositionRecruitmentNeed(career, club);
        const squadNeed = clamp(0.36 + positionNeed * 0.0045 +
          ((club.reputation || 20) - career.stats.rating) * 0.003 +
          (career.coachTrust - 50) * 0.0012, 0.22, 0.82);
        if (Math.random() > squadNeed) {
          career.interests = [];
          career.lastTrialOutcome = { club: club.name, result: "encouraging", age: career.age };
          recordRecruitmentHistory(career, club, "encouraging", { scoutingScore: club.scoutingScore, stage: "trial-no-vacancy", reason: "Essai encourageant, mais aucune place disponible" });
          career.updatedAt = new Date().toISOString();
          saveState();
          showToast("Essai encourageant, mais le club ne propose pas de place cette saison.");
          clubSelectionScreen(careerId, false);
          return;
        }
        const levelGap = (club.reputation || 20) - career.stats.rating;
        const proposedRole = levelGap > 22 ? "intégration progressive et concurrence forte" :
          levelGap > 8 ? "groupe élargi avec objectif de gagner du temps de jeu" :
          playingTimeRate < 0.35 ? "rotation avec possibilité de gagner une place" :
          "rôle régulier dans le groupe";
        const minimumProAge = club.country === "Angleterre" ? 17 : 16;
        const canSignProfessional = career.age >= minimumProAge;
        const offerType = club.type === "professional" && canSignProfessional ? "premier contrat professionnel" :
          club.academy || club.type === "professional" ? "place dans le groupe de formation" : "licence dans le groupe senior ou jeune";
        const accepts = confirm(
          `ESSAI CONCLUANT — ${club.name}\n\nLe club te propose : ${offerType}.\nRôle envisagé : ${proposedRole}.\n\nAttention : le temps de jeu n'est pas garanti.\n\nAcceptes-tu cette proposition ?`
        );
        if (!accepts) {
          career.interests = [];
          career.lastTrialOutcome = { club: club.name, result: "declined", age: career.age };
          recordRecruitmentHistory(career, club, "declined", { stage: "offer-declined", offerType, reason: "Proposition après essai refusée par le joueur" });
          career.updatedAt = new Date().toISOString();
          saveState();
          showToast("Tu déclines la proposition et restes dans ton club actuel.");
          clubSelectionScreen(careerId, false);
          return;
        }
        club.acceptedRole = proposedRole;
        club.acceptedOfferType = offerType;
        if (club.type === "professional" && career.age >= (club.country === "Angleterre" ? 17 : 16)) {
          career.contract = {
            clubId: club.id,
            clubName: club.name,
            yearsRemaining: career.age < 18 ? 2 : 3,
            signedAtAge: career.age,
            renewalDeclined: false
          };
          career.freeAgent = false;
        }
        career.lastTrialOutcome = { club: club.name, result: "accepted", age: career.age, role: proposedRole };
        recordRecruitmentHistory(career, club, "accepted", { scoutingScore: club.scoutingScore, stage: "signed", offerType, reason: proposedRole });
      }
      if (career.currentClub && career.currentClub.id !== club.id) {
        career.clubHistory.push({ age: career.age, year: career.year, club: career.currentClub.name, nextClub: club.name });
      }
      if (!firstClub && career.status === "saison-terminee") career.seasonNumber += 1;
      career.currentClub = club;
      if (club.locationPrecision !== "regional") {
        career.location = locations.find(location => location.city === club.city && location.country === club.country) || career.location;
      }
      // Une proposition ne rend pas le joueur professionnel : seul le choix du club compte.
      // Le premier club est une inscription sportive, jamais un contrat professionnel.
      // Une offre ultérieure ne peut devenir professionnelle qu'à l'âge légal du pays.
      const minimumProAge = club.country === "Angleterre" ? 17 : 16;
      career.professional = !firstClub && career.age >= minimumProAge &&
        Boolean(club.professional || club.type === "professional");
      career.academy = Boolean(club.academy) && !career.professional &&
        (!firstClub || career.age >= 13);
      career.freeAgent = false;
      if (career.professional && (!career.contract || career.contract.clubId !== club.id)) {
        career.contract = {
          clubId: club.id,
          clubName: club.name,
          yearsRemaining: career.age < 18 ? 2 : 3,
          signedAtAge: career.age,
          renewalDeclined: false
        };
      } else if (!career.professional) {
        career.contract = null;
      }
      // Les autres propositions du même mercato expirent dès que le joueur choisit.
      career.interests = [];
      career.status = "debut";
      career.updatedAt = new Date().toISOString();
      saveState();
      firstSeasonIntroScreen(career.id);
    });
  });
}

function getSeniorCompetitionLabel(club) {
  if (!club) return "Niveau senior non référencé";
  const competition = typeof club.seniorCompetition === "string" ? club.seniorCompetition.trim() : "";
  if (competition) return competition;
  // Le référentiel saisonnier du jeu est prioritaire sur une ancienne leagueInfo
  // éventuellement conservée dans une sauvegarde ou un objet de recrutement.
  const league = findLeagueMembership(club.name, club.country) || club.leagueInfo;
  if (league?.division) return league.division;
  if (league?.name) return league.name;
  if (club.professional || club.type === "professional") return "Club professionnel · division non référencée";
  if (club.type === "amateur" || club.professional === false) return "Football amateur · division exacte non renseignée";
  return "Niveau senior non référencé";
}
window.getSeniorCompetitionLabel = getSeniorCompetitionLabel;

function getClubCompetitionDisplay(club, age = 16) {
  const seniorLevel = getSeniorCompetitionLabel(club);
  const playerCategory = age >= 6 && age <= 18 ? "U" + (Number(age) + 1) : "Seniors";
  return age >= 16
    ? "Équipe première : " + seniorLevel + " · Ta catégorie : " + playerCategory
    : seniorLevel;
}
window.getClubCompetitionDisplay = getClubCompetitionDisplay;

function getClubOpportunityLabel(club) {
  if (club.stayOffer) return "Rester · club te conserve";
  if (club.directOffer) return "Offre directe";
  if (club.loanOffer) return "Prêt";
  if (club.recruitmentType === "training-center" || (club.contact && (club.academy || club.trainingCenterAccredited))) return "Essai · centre de formation";
  if (club.contact) return "Essai";
  if (club.academy) return "Formation";
  if (club.type === "professional") return "Pro";
  return "Amateur";
}
window.getClubOpportunityLabel = getClubOpportunityLabel;

function getClubMarketLocationLabel(club) {
  const city = String(club?.city || "").trim();
  const distance = club?.distanceKm;
  if (distance !== null && distance !== undefined && distance !== "" && Number.isFinite(Number(distance))) {
    return (city ? city + " · " : "") + Math.round(Number(distance)) + " km";
  }
  if (club?.locationPrecision === "regional") return city ? city + " · secteur régional" : "Secteur régional";
  return city || club?.country || "Localisation non précisée";
}
window.getClubMarketLocationLabel = getClubMarketLocationLabel;

function getNextClubOptions(career) {
  const options = [];
  const location = career.location || locations.find(item => item.city === career.currentClub?.city) || locations[0];
  const lastSeason = career.seasons?.find(item => item.seasonNumber === career.seasonNumber);
  const stayAvailable = lastSeason?.endOfSeasonMarket?.stayAvailable !== false;
  if (stayAvailable) options.push({
    ...career.currentClub,
    level: ageLevel(career.age, career.currentClub.professional || career.currentClub.type === "professional", location.country),
    contact: false,
    stayOffer: true
  });

  // Aucun club n'est proposé spontanément : seules les sollicitations réelles
  // générées après une saison peuvent ouvrir une possibilité de changement.
  career.interests.forEach(club => {
    if (!options.some(option => option.id === club.id)) options.push({
      ...club,
      level: ageLevel(career.age, club.professional || club.type === "professional", club.country || location.country)
    });
  });
  (career.loanOffers || []).forEach(club => {
    if (!options.some(option => option.id === club.id)) options.push({
      ...club,
      level: ageLevel(career.age, club.professional || club.type === "professional", club.country || location.country)
    });
  });

  // Aucun club professionnel n'est ajouté artificiellement à la liste :
  // un changement de club doit partir d'un contact réel ou d'une démarche explicite.
  return options;
}
window.getNextClubOptions = getNextClubOptions;



const ENGLISH_PYRAMID_CLUB_CITIES = {
  "Chester":"Chester","Hereford":"Hereford","Truro City":"Truro","Oxford City":"Oxford",
  "Carlisle United":"Carlisle","Wealdstone":"London",
  "Walsall":"Walsall","Swindon Town":"Swindon","York City":"York","Exeter City":"Exeter","Bristol Rovers":"Bristol",
  "Bolton Wanderers":"Bolton","Bradford City":"Bradford","Doncaster Rovers":"Doncaster","Leicester City":"Leicester","Stockport County":"Manchester","Reading":"Reading",
  "Birmingham City":"Birmingham","Southampton":"Southampton","Norwich City":"Norwich","Middlesbrough":"Middlesbrough","Blackburn Rovers":"Blackburn","Preston North End":"Preston","Watford":"Watford","Coventry City":"Coventry","Portsmouth":"Portsmouth","Bristol City":"Bristol"
};
function isEnglishPyramidMarketLocationEligible(career, location, opportunity = {}) {
  if (career?.location?.country !== "Angleterre" || location?.country !== "Angleterre") return false;
  const age = Number(career.age || 0);
  if (age >= 18) return true;
  const currentRegion = career.location?.region || career.location?.department || null;
  const targetRegion = location.region || location.department || null;
  if (currentRegion && targetRegion === currentRegion) return true;
  if (!currentRegion && career.location?.city && location.city === career.location.city) return true;
  // Exception sportive : un jeune qui domine sa catégorie peut attirer un club
  // d'une autre région, mais seulement si le club a un besoin crédible à son poste.
  const tier = Number(opportunity.tier || 0);
  const rating = Number(opportunity.rating ?? career.stats?.rating ?? 0);
  const appearances = Number(opportunity.appearances || 0);
  const participation = Number(opportunity.participation || 0);
  const positionNeed = Number(opportunity.positionNeed || 0);
  const minimumRating = ({2:76,3:68,4:60,5:53,6:46}[tier] || 99) + 8;
  return age >= 16 && tier >= 2 && tier <= 6 && rating >= minimumRating &&
    appearances >= 10 && participation >= 0.65 && positionNeed >= 70;
}
window.isEnglishPyramidMarketLocationEligible = isEnglishPyramidMarketLocationEligible;

function isDomesticMarketLocationEligible(career, location, clubDetails = {}, opportunity = {}) {
  if (location?.country !== career?.location?.country) return false;
  const age = Number(career.age || 0);
  if (age >= 18) return true;
  const currentCity = career.location?.city || null;
  const targetCity = location?.city || null;
  if (age < 12) return Boolean(currentCity && targetCity === currentCity);
  if (currentCity && targetCity === currentCity) return true;
  const currentRegion = career.location?.region || career.location?.department || null;
  const targetRegion = location?.region || location?.department || null;
  // À partir de 12 ans, un joueur déjà performant peut être évalué dans sa région,
  // sans ouvrir trop tôt un marché national ou des déplacements disproportionnés.
  if (age >= 12 && currentRegion && targetRegion === currentRegion) return true;
  // Une exception nationale reste possible pour un jeune remarquable,
  // mais uniquement si le club a un besoin crédible à son poste.
  const rating = Number(opportunity.rating ?? career.stats?.rating ?? 0);
  const appearances = Number(opportunity.appearances || 0);
  const participation = Number(opportunity.participation || 0);
  const positionNeed = Number(opportunity.positionNeed || 0);
  const reputation = Number(clubDetails.reputation ?? 20);
  const ageThreshold = age < 16 ? 65 : 60;
  return age >= 14 && rating >= Math.max(ageThreshold, reputation + 10) &&
    appearances >= 10 && participation >= 0.65 && positionNeed >= 70;
}
window.isDomesticMarketLocationEligible = isDomesticMarketLocationEligible;
function getEnglishPyramidMarketCandidates(career) {
  if (career.location?.country !== "Angleterre" || Number(career.age || 0) < 16) return [];
  const currentLeague = career.currentClub?.leagueInfo || findLeagueMembership(career.currentClub?.name, "Angleterre");
  const currentTier = Number(currentLeague?.tier || 0);
  if (currentTier < 2 || currentTier > 6) return [];
  const rating = Number(career.stats?.rating || 0);
  const lastSeason = career.seasons?.find(item => item.seasonNumber === career.seasonNumber) || career.seasons?.slice(-1)[0];
  const appearances = Number(lastSeason?.appearances || 0);
  const total = Math.max(1, Number(lastSeason?.totalTeamMatches || appearances || 1));
  const participation = appearances / total;
  if (appearances < 5 || participation < 0.30) return [];
  const minimumRating = tier => ({2:76,3:68,4:60,5:53,6:46}[tier] || 99);
  const standoutJump = currentTier >= 4 && rating >= minimumRating(currentTier - 2) + 5 && participation >= 0.65;
  const lowestTier = Math.max(2, currentTier - (standoutJump ? 2 : 1));
  const cityEntries = window.FOOTBALL_CITY_DIRECTORY?.Angleterre || [];
  const candidates = [];
  (gameData.leagueDirectory?.Angleterre || []).filter(league =>
    league.tier >= lowestTier && league.tier <= currentTier
  ).forEach(league => league.clubs.forEach(name => {
    const city = ENGLISH_PYRAMID_CLUB_CITIES[name];
    if (!city || name === career.currentClub?.name || rating < minimumRating(league.tier)) return;
    const location = locations.find(item => item.country === "Angleterre" && item.city === city) ||
      cityEntries.find(item => item.city === city);
    if (!location) return;
    if (candidates.some(item => item.name.toLowerCase() === name.toLowerCase())) return;
    const positionNeed = getPositionRecruitmentNeed(career, { name, country: "Angleterre" });
    if (!isEnglishPyramidMarketLocationEligible(career, location, {
      tier: league.tier, rating, appearances, participation, positionNeed
    })) return;
    const reputation = 12 + (6 - league.tier) * 4;
    const club = makeClub(name, location, career.age, league.tier, {
      type: league.tier <= 4 ? "professional" : "amateur",
      professional: league.tier <= 4,
      reputation,
      seniorCompetition: league.division,
      leagueInfo: league,
      contact: true,
      contactAge: career.age,
      locationPrecision: "city",
      clubCity: city,
      trialChance: clamp(0.20 + (rating - minimumRating(league.tier)) * 0.012 + participation * 0.18 + (career.coachTrust - 50) * 0.002, 0.12, 0.76)
    });
    club.professional = league.tier <= 4;
    club.type = league.tier <= 4 ? "professional" : "amateur";
    club.pyramidTargetTier = league.tier;
    club.marketApproach = "country";
    club.directOffer = league.tier <= 4 && career.age >= 17 &&
      rating >= minimumRating(league.tier) + 9 && participation >= 0.65 &&
      Number(career.coachTrust || 0) >= 55;
    club.positionNeed = positionNeed;
    candidates.push(club);
  }));
  return candidates;
}
window.getEnglishPyramidMarketCandidates = getEnglishPyramidMarketCandidates;

function getMarketApproachAvailability(career, scope) {
  if (!career || !career.currentClub || !["country", "abroad"].includes(scope)) return false;
  const age = Number(career.age || 0);
  const attemptKey = [career.age, career.seasonNumber, scope].join(":");
  if (career.marketApproaches?.[attemptKey]) return false;
  if (scope === "abroad") {
    const lastSeason = career.seasons?.find(item => item.seasonNumber === career.seasonNumber) || career.seasons?.slice(-1)[0];
    const appearances = Number(lastSeason?.appearances || 0);
    return age >= 16 && Number(career.stats?.rating || 0) >= 58 && appearances >= 5 && Number(career.coachTrust || 0) >= 48;
  }
  return true;
}
window.getMarketApproachAvailability = getMarketApproachAvailability;
function attemptMarketMove(careerId, scope) {
  const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
  if (!career || !career.currentClub || !['country', 'abroad'].includes(scope)) return clubSelectionScreen(careerId, false);
  const age = Number(career.age || 0);
  const lastSeason = career.seasons?.find(item => item.seasonNumber === career.seasonNumber) || career.seasons?.slice(-1)[0];
  const appearances = Number(lastSeason?.appearances || 0);
  const starts = Number(lastSeason?.starts || 0);
  const total = Math.max(1, Number(lastSeason?.totalTeamMatches || appearances || 1));
  const participation = appearances / total;
  const rating = Number(career.stats?.rating || 0);
  const sameCountry = scope === 'country';
  if (!getMarketApproachAvailability(career, scope)) {
    showToast(scope === 'abroad' ? 'Un départ à l’étranger serait prématuré : ton âge, ton niveau, ton temps de jeu ou la confiance du staff ne suffisent pas.' : 'Tu as déjà tenté cette démarche pour ce mercato.');
    return clubSelectionScreen(careerId, false);
  }
  const attemptKey = [career.age, career.seasonNumber, scope].join(':');
  career.marketApproaches ||= {};
  career.marketApproaches[attemptKey] = true;
  const candidatePool = [];
  const seen = new Set();
  locations.filter(location => sameCountry
    ? location.country === career.location.country
    : location.country !== career.location.country)
    .forEach(location => (location.nearbyClubs || []).forEach((details, index) => {
      const clubName = details.name;
      const key = [clubName, details.city || location.city, location.country].join('|');
      if (!clubName || seen.has(key) || clubName === career.currentClub.name) return;
      seen.add(key);
      if (age < (details.minAge ?? 5) || age > getClubMaximumAge(details, 35) || isClubEligibleAtAge(details, age) === false) return;
      const reputation = Number(details.reputation ?? 20);
      const maximumReach = rating + (sameCountry ? 14 : 8) + (career.talent - 50) * 0.18;
      if (reputation > maximumReach) return;
      const clubCity = details.city || location.city;
      const clubLocation = locations.find(item =>
        item.country === location.country && item.city === clubCity
      ) || { ...location, city: clubCity };
      const positionNeed = getPositionRecruitmentNeed(career, { name: clubName, country: location.country });
      if (sameCountry && !isDomesticMarketLocationEligible(career, clubLocation, details, {
        rating, appearances, participation, positionNeed
      })) return;
      const candidate = makeClub(clubName, clubLocation, age, index, {
        ...details,
        locationPrecision: 'city',
        clubCity,
        contact: true,
        contactAge: age,
        reputation,
        trialChance: clamp(0.18 + (rating - reputation) * 0.012 + participation * 0.16 + (career.coachTrust - 50) * 0.002, 0.08, 0.68)
      });
      candidate.marketApproach = scope;
      candidate.positionNeed = positionNeed;
      candidate.trialChance = clamp(candidate.trialChance + (candidate.positionNeed - 50) * 0.0025, 0.06, 0.72);
      candidate.directOffer = Boolean((candidate.professional || candidate.type === 'professional') &&
        age >= (candidate.country === 'Angleterre' ? 17 : 16) &&
        rating >= reputation + 8 && participation >= 0.55 && candidate.positionNeed >= 62);
      candidatePool.push(candidate);
    }));
  if (sameCountry && career.location?.country === "Angleterre") {
    getEnglishPyramidMarketCandidates(career).forEach(candidate => {
      if (!candidatePool.some(existing => existing.name === candidate.name)) candidatePool.push(candidate);
    });
  }
  if (!candidatePool.length) {
    career.updatedAt = new Date().toISOString();
    saveState();
    showToast(sameCountry ? 'Aucun club référencé de ton pays ne correspond actuellement à ton âge et à ton niveau.' : 'Aucun club étranger référencé ne correspond actuellement à ton profil.');
    return clubSelectionScreen(careerId, false);
  }
  const candidate = chooseRecruitmentCandidate(career, candidatePool, rating);
  if (!candidate) {
    career.updatedAt = new Date().toISOString();
    saveState();
    showToast('Aucun club adapté ne retient finalement ton profil.');
    return clubSelectionScreen(careerId, false);
  }
  const responseChance = clamp((sameCountry ? 0.16 : 0.055) + (rating - Number(candidate.reputation || 20)) * (sameCountry ? 0.009 : 0.006) + participation * 0.14 + (career.coachTrust - 50) * 0.0015 + (starts / Math.max(1, appearances) - 0.4) * 0.06, sameCountry ? 0.04 : 0.015, sameCountry ? 0.58 : 0.28);
  if (!candidate || Math.random() > responseChance) {
    career.lastMarketApproach = { scope, age, result: 'no-response' };
    career.updatedAt = new Date().toISOString();
    saveState();
    showToast('Aucun club ne donne suite à ta démarche. Tu peux rester dans ton club si celui-ci te conserve.');
    return clubSelectionScreen(careerId, false);
  }
  career.interests = (career.interests || []).filter(item => item.id !== candidate.id);
  career.interests.push(candidate);
  career.lastMarketApproach = { scope, age, result: 'contact', club: candidate.name };
  career.updatedAt = new Date().toISOString();
  saveState();
  showToast(candidate.directOffer ? candidate.name + ' te fait une offre directe.' : candidate.name + ' accepte de t’évaluer lors d’un essai.');
  return clubSelectionScreen(careerId, false);
}
function buildSeasonChapterScene(career) {
  const age = Number(career.age || 0);
  const seasonNumber = Number(career.seasonNumber || 1);
  const playerName = career.player.firstName || "Le joueur";
  const clubName = career.currentClub?.name || "le club";
  const previous = career.seasons
    .filter(item => Number(item.seasonNumber) < seasonNumber)
    .sort((a, b) => Number(b.seasonNumber) - Number(a.seasonNumber))[0] || null;
  const appearances = Number(previous?.appearances || 0);
  const totalMatches = Math.max(1, Number(previous?.totalTeamMatches || appearances || 1));
  const participation = appearances / totalMatches;
  const lines = [];
  let id = "season-chapter-" + seasonNumber;

  // Chaque scène s'appuie sur un fait sauvegardé. Aucun transfert, blessure ou intérêt
  // de recruteur n'est raconté s'il n'existe pas dans les données de carrière.
  const recentMove = career.clubHistory?.slice(-1)[0];
  const changedClubThisSeason = recentMove &&
    recentMove.nextClub === career.currentClub?.name &&
    Number(recentMove.age) === age;

  if (changedClubThisSeason) {
    id += "-new-club";
    lines.push(
      {speaker:"Entraîneur",line:"Tu viens d'arriver à " + clubName + ". Avant de parler de ta place, je veux voir comment tu assimiles nos consignes et tes nouveaux repères."},
      {speaker:playerName,line:"Je dois d'abord comprendre ce qu'on attend de moi et gagner la confiance du groupe."},
      {speaker:"Entraîneur",line:"Exactement. Ici, personne ne te doit du temps de jeu parce que tu as changé de club."}
    );
  } else if (previous && Number(previous.clubTenure || 0) === 3 && previous.clubName === clubName) {
    id += "-third-season-same-club";
    lines.push(
      {speaker:"Éducateur",line:"Tu entames ta quatrième saison ici. Tu connais les habitudes du club et les attentes du groupe, mais cela ne te donne aucun droit sur ta place."},
      {speaker:playerName,line:"Je me sens plus à l'aise dans cet environnement. J'aimerais maintenant montrer que je peux apporter davantage à l'équipe."},
      {speaker:"Entraîneur",line:"C'est justement le moment de franchir un cap : être plus régulier, aider les nouveaux à trouver leurs repères et rester exigeant avec toi-même."}
    );
  } else if (previous?.injury) {
    id += "-injury";
    lines.push(
      {speaker:"Préparateur",line:"La saison dernière, ta blessure t'a éloigné des terrains pendant environ " + Number(previous.injury.weeks || 0) + " semaines. On ne va pas chercher à récupérer ce temps en accélérant trop vite."},
      {speaker:playerName,line:"Je veux retrouver le rythme, mais je ne veux pas reprendre trop tôt et risquer une rechute."},
      {speaker:"Entraîneur",line:"On évaluera ta disponibilité séance après séance. Ta place se regagnera sur le terrain, progressivement."}
    );
  } else if (previous && Number(previous.coachTrustChange || 0) >= 5) {
    id += "-coach-trust-earned";
    lines.push(
      {speaker:"Entraîneur",line:"La saison dernière, tu as gagné " + Number(previous.coachTrustChange).toFixed(0) + " points de confiance auprès du staff. Ce n'est pas un statut acquis : il faut continuer à répondre présent."},
      {speaker:playerName,line:"Je veux que cette confiance se traduise par des responsabilités sur le terrain, pas seulement par des paroles."},
      {speaker:"Entraîneur",line:"C'est à toi de la confirmer dans le travail quotidien et quand tu entres en match."}
    );
  } else if (previous && Number(previous.coachTrustChange || 0) <= -5) {
    id += "-coach-trust-lost";
    lines.push(
      {speaker:"Entraîneur",line:"La saison dernière, ta relation avec le staff s'est fragilisée. Je ne vais pas effacer ça d'une discussion, mais tu peux repartir sur des bases claires."},
      {speaker:playerName,line:"Je veux savoir ce que je dois corriger concrètement pour regagner ta confiance."},
      {speaker:"Entraîneur",line:"De la régularité, de l'écoute et des choix justes dans ton rôle. On jugera sur les faits."}
    );
  } else if (previous && Number(previous.assists || 0) >= 3 && appearances >= 6 && participation >= 0.22) {
    id += "-teammate-combination";
    lines.push(
      {speaker:"Coéquipier",line:"Tu as délivré " + Number(previous.assists) + " passes décisives la saison dernière. J'ai apprécié nos combinaisons, surtout quand tu as pris l'information avant de recevoir."},
      {speaker:playerName,line:"On commence à mieux se comprendre. Si on répète les mêmes appels à l'entraînement, ça peut devenir un vrai repère."},
      {speaker:"Entraîneur",line:"La relation technique est intéressante. Mais elle doit servir le collectif, pas devenir une habitude prévisible."}
    );
  } else if (previous && (appearances === 0 || participation < 0.22)) {
    id += "-limited-minutes";
    lines.push(
      {speaker:"Entraîneur",line:"La saison dernière, tu as joué " + appearances + " match(s) sur " + totalMatches + ". C'est trop peu pour installer une vraie continuité."},
      {speaker:playerName,line:"Je veux comprendre ce qui m'a empêché d'avoir plus de minutes, et ce que je peux changer."},
      {speaker:"Entraîneur",line:"On va regarder ton rôle, tes performances à l'entraînement et la concurrence. Je ne peux pas te promettre une place."}
    );
  } else if (previous && !previous.positionChange && participation >= 0.65 && Number(previous.rating || 0) >= 65) {
    id += "-established-role";
    lines.push(
      {speaker:"Entraîneur",line:"Tu as disputé " + appearances + " des " + totalMatches + " matches de la saison dernière, avec une note moyenne de " + Number(previous.rating) + "/99. C'est une base intéressante, pas une garantie pour la suite."},
      {speaker:playerName,line:"Je veux confirmer. Je sais que la concurrence peut changer avec les arrivées et les choix du staff."},
      {speaker:"Entraîneur",line:"C'est justement ce que je veux entendre. Repars avec la même exigence."}
    );
  } else if (previous?.positionChange) {
    id += "-position-change";
    lines.push(
      {speaker:"Entraîneur",line:"Ton changement de poste de " + String(previous.positionChange.from || "ton ancien rôle").toLowerCase() + " vers " + String(previous.positionChange.to || "ton nouveau rôle").toLowerCase() + " demande encore du travail."},
      {speaker:playerName,line:"Je commence à comprendre les responsabilités, mais je dois encore gagner des automatismes."},
      {speaker:"Entraîneur",line:"On va juger ton adaptation sur les tâches du poste, pas seulement sur tes qualités habituelles."}
    );
  } else if (!previous) {
    id += "-first-season";
    if (age <= 10) {
      lines.push(
        {speaker:"Parent",line:"C'est ta première saison en club. Le plus important, c'est de prendre tes repères et d'avoir envie de revenir à l'entraînement."},
        {speaker:playerName,line:"Je ne connais pas encore tout le monde, mais j'ai envie d'apprendre."},
        {speaker:"Éducateur",line:"On va commencer simplement : écouter, essayer, jouer ensemble."}
      );
    } else {
      lines.push(
        {speaker:"Entraîneur",line:"Tu découvres le fonctionnement de " + clubName + ". Cette première saison servira surtout à comprendre le niveau, le rythme et les attentes du groupe."},
        {speaker:playerName,line:"Je veux trouver ma place sans brûler les étapes."},
        {speaker:"Entraîneur",line:"Alors commence par être régulier. Le reste se construira avec le travail et les matches."}
      );
    }
  } else {
    id += "-steady-season";
    if (age <= 10) {
      lines.push(
        {speaker:"Éducateur",line:"On continue à apprendre les bases : regarder avant de recevoir, jouer avec les autres et essayer même quand on se trompe."},
        {speaker:playerName,line:"Je veux réussir à refaire en match ce qu'on travaille à l'entraînement."},
        {speaker:"Éducateur",line:"C'est un bon objectif. On ne va pas mesurer ta saison seulement au score."}
      );
    } else if (age <= 18) {
      lines.push(
        {speaker:"Entraîneur",line:"Tu connais mieux le fonctionnement du groupe cette saison. Ce que j'attends maintenant, c'est de la régularité dans ton rôle."},
        {speaker:playerName,line:"Je veux progresser sans chercher à brûler les étapes."},
        {speaker:"Entraîneur",line:"Alors concentre-toi sur ce qui dépend de toi : les séances, les choix en match et ta capacité à répondre après une difficulté."}
      );
    } else {
      lines.push(
        {speaker:"Entraîneur",line:"Une nouvelle saison commence à " + clubName + ". La hiérarchie dépendra des performances et des besoins de l'équipe, pas de ce qui s'est passé l'an dernier."},
        {speaker:playerName,line:"Je veux être prêt à saisir ma chance, quel que soit le rôle qu'on me confie."},
        {speaker:"Entraîneur",line:"C'est la bonne approche. On fera le point sur des éléments concrets."}
      );
    }
  }

  // Faire réapparaître un choix réellement enregistré la saison précédente.
  // Le dialogue rappelle l'intention du joueur sans prétendre que l'objectif a été atteint.
  const previousChoice = Array.isArray(previous?.decisions)
    ? previous.decisions.find(choice => typeof choice === "string" && choice.trim())
    : null;
  if (previousChoice) {
    id += "-previous-choice";
    lines.push(
      {speaker:"Entraîneur",line:"La saison dernière, tu avais choisi : « " + previousChoice + " ». Je veux savoir ce que tu en as retenu, pas simplement répéter le même objectif."},
      {speaker:playerName,line:"Ce choix m'a donné un cap. Cette saison, je veux voir ce que je peux réellement en faire sur le terrain."}
    );
  }
  return {id, priority:true, lines};
}

function getTrainingNarrative(choiceId, title = '') {
 const specific={
 'train-scan-before-receive':{coach:'Regarde avant meme que le ballon parte. Cette information doit te permettre de jouer plus vite, pas de te precipiter.',teammate:'Je vais essayer de te proposer une solution avant meme que tu recoives.'},
 'train-first-touch-space':{coach:'Ton premier contact doit preparer la suite. Sors de la pression des le controle si tu le peux.',teammate:'Je vais te donner le ballon dans le bon pied pour faciliter ton premier contact.'},
 'train-switch-play':{coach:'Changer le jeu est utile seulement si tu as identifie l’espace libre. Ne force pas la passe longue.',teammate:'Quand tu renverses le jeu au bon moment, on a plus de place de l’autre cote.'},
 'train-defensive-transition':{coach:'A la perte du ballon, protege l’axe et replace-toi avant de vouloir recuperer a tout prix.',teammate:'Si on reagit ensemble a la perte, on laissera moins d’espaces.'},
 'train-timing-runs':{coach:'Un bon appel n’est pas forcement une course rapide. Le depart doit correspondre au moment ou le porteur peut te trouver.',teammate:'Je vais lever la tete plus tot pour te servir au bon moment.'},
 'train-finishing-variety':{coach:'Tu as travaille plusieurs gestes de finition. En match, choisis celui qui correspond a ton equilibre et a la position du gardien.',teammate:'Je vais essayer de te trouver dans differentes zones pour varier tes finitions.'},
 'train-press-resistance':{coach:'Resister au pressing ne veut pas dire garder le ballon trop longtemps. Protege-le, puis trouve la passe utile.',teammate:'Je vais rester proche de toi pour offrir une solution courte quand tu es presse.'},
 'train-support-angle':{coach:'Apres ta passe, deplace-toi pour offrir un nouvel angle et permettre a l’equipe de conserver le ballon.',teammate:'Si tu te rends disponible apres avoir donne, on pourra enchainer davantage.'},
 'train-aerial-timing':{coach:'Le jeu aerien depend de la lecture de trajectoire. Le bon timing vaut mieux qu’un duel engage trop tot.',teammate:'Je vais mieux doser mes centres pour que tu puisses attaquer le ballon.'},
 'train-combination-play':{coach:'Les remises a deux demandent de la precision et un deplacement immediat. La passe n’est que le debut de l’action.',teammate:'On peut repeter nos appels courts pour jouer plus vite ensemble.'},
 'train-change-of-rhythm':{coach:'Changer de rythme sert a desequilibrer l’adversaire. Alterne acceleration et temporisation.',teammate:'Je vais essayer de suivre tes changements de rythme et de proposer une solution.'},
 'train-set-piece-delivery':{coach:'Sur coup de pied arrete, la precision et la decision comptent plus que la puissance.',teammate:'Je vais travailler mes deplacements dans la surface pour mieux attaquer tes ballons.'},
 'keeper-cross-claim':{coach:'Sur un centre, prends l’information tot : trajectoire, adversaires et position des partenaires. La sortie doit etre decidee.',teammate:'Je vais mieux proteger la zone et ecouter tes annonces avant de defendre le ballon.'},
 'keeper-rebound-control':{coach:'Apres une premiere parade, replace-toi vite et garde les yeux sur le ballon. L’action continue.',teammate:'Je vais suivre les frappes repoussees pour t’eviter une deuxieme intervention seul.'},
 'keeper-angle-reduction':{coach:'Ton placement doit evoluer avec la position du porteur. Ne reste pas fige au milieu du but si l’angle change.',teammate:'Je vais essayer de mieux fermer le tireur pour te laisser lire la frappe.'},
 'keeper-one-on-one':{coach:'Dans un face-a-face, ne te jette pas trop tot. Reste equilibre et oblige l’attaquant a prendre sa decision.',teammate:'Je vais essayer de retarder l’attaquant avant qu’il arrive seul devant toi.'},
 'keeper-communication':{coach:'Une consigne precoce aide toute la defense. Parle clairement et seulement quand l’information est utile.',teammate:'Tes annonces m’aident a savoir si je dois attaquer le ballon ou couvrir derriere.'},
 'keeper-short-build':{coach:'La relance courte doit etre preparee avant la reception. Si la pression ferme les solutions, choisis une option plus directe.',teammate:'Je vais m’ecarter pour te proposer une passe simple et ne pas t’enfermer.'},
 'keeper-set-position':{coach:'Tes appuis doivent etre prets avant la frappe. Quelques ajustements bien faits peuvent rendre l’intervention plus simple.',teammate:'Je vais essayer de gener le tireur sans masquer ta vision du ballon.'},
 'keeper-high-ball':{coach:'Sur les ballons aeriens, decide tot si tu peux intervenir. Si la sortie n’est pas sure, reste place et protege ton but.',teammate:'Je vais mieux proteger ton espace et eviter de te gener quand tu annonces ta sortie.'}
 };
 if(specific[choiceId]) return specific[choiceId];
 const text=String(title||'').toLowerCase();
 const coach=text.includes('contrôle')?'Le premier contrôle te permet de gagner du temps. Pense à regarder avant que le ballon arrive.':text.includes('technique')?'Les gestes, c’est bien, mais il faut choisir le bon moment pour les tenter.':text.includes('vitesse')?'Tu as travaillé les courses. Varie aussi tes appels, pas seulement ta vitesse.':text.includes('puissance')?'Utilise ton corps sans faire faute et protège mieux le ballon.':text.includes('passe')?'La bonne décision est parfois de jouer simple.':text.includes('endurance')||text.includes('récup')?'La récupération fait partie du travail, elle aussi.':'Le travail choisi doit maintenant se voir dans tes décisions sur le terrain.';
 const teammate=text.includes('passe')?'Oui, je veux mieux voir les appels avant de donner le ballon.':text.includes('vitesse')?'Oui, mais il faut aussi que je choisisse mieux quand accélérer.':'Oui. J’essaie surtout de progresser sans brûler les étapes.';
 return {coach,teammate};
}
window.getTrainingNarrative=getTrainingNarrative;
function dialogueInterludeScreen(careerId, decisionIndex) {
  const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
  if (!career) return homeScreen();
  activeCareerId = careerId;
  career.dialogueScenes ||= {};
  career.dialogueHistory ||= [];
  const sceneKey = `${career.seasonNumber}-${decisionIndex}`;
  if (!career.dialogueScenes[sceneKey]) {
    const age = career.age;
    const playerName = career.player.firstName;
    const position = career.player.position || "joueur";
    const previous = career.seasons.filter(item => item.seasonNumber < career.seasonNumber).slice(-1)[0] || null;
    const firstChoice = career.decisions.find(item => item.seasonNumber === career.seasonNumber && item.index === 0);
    const training = firstChoice?.choice || "";
    const appearances = previous?.appearances ?? null;
    const starts = previous?.starts ?? null;
    const goals = previous?.goals ?? null;
    const rating = previous?.rating ?? null;
    const teammate = age <= 10 ? "Un coéquipier" : "Un partenaire de l'équipe";
    const scenes = [];
    if (decisionIndex === 0) scenes.push(buildSeasonChapterScene(career));
    const developmentIdentity = getDevelopmentIdentity(career);

    if (decisionIndex === 0 && developmentIdentity.established) {
      scenes.push({id:"development-identity-" + developmentIdentity.skill,priority:true,lines:[
        {speaker:"Entraîneur",line:"Je commence à reconnaître une vraie signature dans ton jeu : tu travailles beaucoup " + developmentIdentity.focus + ". C'est une force qui se construit, pas une étiquette définitive."},
        {speaker:playerName,line:"J'aime progresser dans ce domaine, mais je ne veux pas devenir prévisible."},
        {speaker:"Entraîneur",line:"Bonne réflexion. Les joueurs qui durent savent s'appuyer sur leur point fort sans négliger le reste."}
      ]});
    }
    if (decisionIndex === 0 && previous && previous.developmentPath &&
        previous.developmentPath !== "Profil en construction" &&
        previous.developmentPath !== developmentIdentity.label) {
      scenes.push({id:"development-shift-" + career.seasonNumber,priority:true,lines:[
        {speaker:"Entraîneur",line:"J'ai remarqué que ton travail évolue. Tu ne mets plus exactement l'accent sur les mêmes qualités que la saison dernière."},
        {speaker:playerName,line:"Je veux compléter mon jeu. Je ne veux pas dépendre d'une seule qualité."},
        {speaker:"Entraîneur",line:"C'est intéressant, mais changer de priorité demande de la patience. Il faut laisser le temps aux nouveaux automatismes de s'installer."}
      ]});
    }

    if (decisionIndex === 1 && firstChoice) {

      const focusLabels = { control: "premier contrôle", technique: "technique", passing: "jeu de passe", pace: "vitesse", power: "puissance", stamina: "endurance", finishing: "finition", defending: "défense", vision: "vision du jeu" };
      const selectedFocus = Object.entries(firstChoice.skills || {}).sort((a, b) => Number(b[1]) - Number(a[1]))[0];
      if (selectedFocus) {
        const focusName = focusLabels[selectedFocus[0]] || selectedFocus[0];
        scenes.push({id:"training-choice-" + career.seasonNumber,priority:true,lines:[
          {speaker:"Entraîneur",line:"Tu as choisi de travailler surtout " + focusName + ". Je veux voir ce que tu en fais avec un adversaire en face, pas seulement dans un exercice sans pression."},
          {speaker:playerName,line:age <= 10 ? "Je vais essayer de m'en servir pendant le petit match." : "Je vais chercher les bonnes situations pour l'utiliser, sans oublier le reste du jeu."},
          {speaker:"Entraîneur",line:training.includes("récupérer") || training.includes("récupération") ? "Savoir lever le pied au bon moment fait aussi partie de la progression." : "Une qualité devient utile quand tu sais quand et pourquoi l'utiliser."}
        ]});
      }
      const trainingNarrative = getTrainingNarrative(firstChoice.choiceId, training);
      scenes.push({id:"reaction-training",lines:[
        {speaker:"Entraîneur",line:`J'ai vu ton choix de travail : « ${training} ». ${trainingNarrative.coach}`},
        {speaker:playerName,line:"Je veux essayer de l'appliquer en match, pas seulement pendant les exercices."}
      ]});
      scenes.push({id:"teammate-training",lines:[
        {speaker:teammate,line:"Tu as changé un peu ta façon de travailler cette semaine ?"},
        {speaker:playerName,line:trainingNarrative.teammate},
        {speaker:"Entraîneur",line:"C'est ce qu'on évaluera sur le terrain."}
      ]});
      if (developmentIdentity.established && selectedFocus?.[0] === developmentIdentity.skill) {
        scenes.push({id:"specialist-work-" + developmentIdentity.skill,priority:true,lines:[
          {speaker:"Entraîneur",line:"Tu as encore choisi de travailler " + developmentIdentity.focus + ". La répétition commence à porter ses fruits, mais je veux que tu saches aussi reconnaître les situations où une autre solution est meilleure."},
          {speaker:playerName,line:"Je veux en faire une force, pas une habitude que les adversaires pourront anticiper."},
          {speaker:teammate,line:"Si tu progresses là-dessus, ça peut aussi nous aider à mieux jouer ensemble."}
        ]});
      }
    }

    if (previous && appearances !== null) {
      if (appearances <= 4) scenes.push({id:"low-playing-time",lines:[
        {speaker:"Entraîneur",line:`La saison dernière, tu n'as disputé que ${appearances} match(s). Il faut qu'on trouve comment te donner du temps de jeu sans te brûler.`},
        {speaker:playerName,line:"Je veux comprendre ce qui me manque pour gagner la confiance du staff."}
      ]});
      if (appearances >= 12 && starts / Math.max(1,appearances) < 0.4) scenes.push({id:"substitute-role",lines:[
        {speaker:teammate,line:"Tu es souvent entré en cours de match cette saison."},
        {speaker:playerName,line:"Oui. Je dois être prêt tout de suite quand le coach m'appelle."},
        {speaker:"Entraîneur",line:"Et montre-moi que tu peux tenir le rythme dès le coup d'envoi."}
      ]});
      if (rating !== null && rating >= 65) scenes.push({id:"good-rating",lines:[
        {speaker:"Entraîneur",line:`Ta note moyenne de ${rating}/99 est encourageante. Mais je veux voir la même exigence contre des adversaires plus difficiles.`},
        {speaker:playerName,line:"Je sais que je dois confirmer. Une bonne saison ne m'assure rien pour la suite."}
      ]});
      if (goals !== null && goals >= 8) scenes.push({id:"scoring-season",lines:[
        {speaker:teammate,line:`${goals} buts la saison dernière, tu as été décisif.`},
        {speaker:playerName,line:"C'est positif, mais je peux aussi mieux participer au jeu quand je ne marque pas."}
      ]});
      if (appearances >= 12 && goals === 0 && position === "Attaquant") scenes.push({id:"striker-drought",lines:[
        {speaker:"Entraîneur",line:"Tu as eu du temps de jeu, mais tu n'as pas marqué cette saison. On va revoir tes déplacements et tes choix dans la surface."},
        {speaker:playerName,line:"Je ne veux pas forcer chaque frappe. Je dois mieux choisir mes occasions."}
      ]});
    } else if (decisionIndex === 0) {
      scenes.push({id:"first-season-welcome",lines:[
        {speaker:"Éducateur",line:"Bienvenue. Ici, on va d'abord apprendre à jouer ensemble, écouter les consignes et prendre du plaisir."},
        {speaker:playerName,line:"Je ne connais pas encore tout le monde, mais j'ai envie d'apprendre."}
      ]});
    }

    if (age <= 10) {
      scenes.push({id:"young-rainy-session",lines:[
        {speaker:"Éducateur",line:"Le terrain est lourd aujourd'hui. On va faire plus simple et privilégier les contrôles et les passes au sol."},
        {speaker:playerName,line:"Le ballon ne roule pas pareil. Je vais essayer de mieux doser."},
        {speaker:teammate,line:"Si on se rapproche, ce sera plus facile de se trouver."}
      ]});
      scenes.push({id:"young-friendship",lines:[
        {speaker:teammate,line:"Tu veux être dans mon équipe pour le petit match ?"},
        {speaker:playerName,line:"Oui, mais on essaie de se faire des passes."},
        {speaker:"Éducateur",line:"Et si vous perdez le ballon, vous essayez de le récupérer ensemble."}
      ]});
      scenes.push({id:"young-mistake",lines:[
        {speaker:playerName,line:"J'ai raté mon contrôle tout à l'heure."},
        {speaker:"Éducateur",line:"Ça arrive à tout le monde. Replace-toi et demande encore le ballon."}
      ]});
      scenes.push({id:"young-parent",lines:[
        {speaker:"Parent",line:"Tu as préféré quoi aujourd'hui : le match ou les exercices ?"},
        {speaker:playerName,line:"Le match. Mais l'exercice m'a aidé à mieux contrôler le ballon."}
      ]});
    } else if (age <= 15) {
      scenes.push({id:"youth-selection-pressure",lines:[
        {speaker:"Entraîneur",line:"Le groupe sera réduit pour le prochain match. Je ne peux pas promettre que tout le monde jouera, même si les séances sont bonnes."},
        {speaker:playerName,line:"Je préfère savoir ce que je dois améliorer plutôt que de deviner."},
        {speaker:"Entraîneur",line:"Alors observe aussi les détails : replacement, écoute et réaction après une erreur."}
      ]});
      scenes.push({id:"youth-school",lines:[
        {speaker:"Parent",line:"Tu as un contrôle à préparer et deux entraînements cette semaine. Tu as organisé ton travail ?"},
        {speaker:playerName,line:"Je vais m'y mettre ce soir. Je ne veux pas laisser l'école de côté."}
      ]});
      scenes.push({id:"youth-coach",lines:[
        {speaker:"Entraîneur",line:`À ton poste de ${position.toLowerCase()}, je veux que tu comprennes aussi ce qui se passe loin du ballon.`},
        {speaker:playerName,line:"Je vais regarder davantage autour de moi avant de recevoir."}
      ]});
      scenes.push({id:"youth-teammate",lines:[
        {speaker:teammate,line:"On n'a pas toujours les mêmes idées sur le terrain."},
        {speaker:playerName,line:"On peut en parler. Si on se replace bien, on sera plus faciles à trouver."}
      ]});
      scenes.push({id:"youth-selection",lines:[
        {speaker:"Entraîneur",line:"Je vais faire tourner le groupe. Les places ne sont pas promises, même après un bon match."},
        {speaker:playerName,line:"Je comprends. Je vais essayer d'être régulier à chaque séance."}
      ]});
    } else if (age <= 18) {
      scenes.push({id:"academy-pressure",lines:[
        {speaker:"Responsable sportif",line:"À cet âge, on regarde aussi ta capacité à répéter les performances et à suivre le projet scolaire."},
        {speaker:playerName,line:"Je veux continuer à progresser, mais je sais que le football ne garantit rien."}
      ]});
      scenes.push({id:"youth-contract",lines:[
        {speaker:"Entraîneur",line:"Ne joue pas chaque ballon comme si un recruteur décidait de ton avenir. Fais le bon choix pour l'équipe."},
        {speaker:playerName,line:"Je vais rester concentré sur le match."}
      ]});
      scenes.push({id:"youth-competition",lines:[
        {speaker:teammate,line:"La concurrence augmente et le groupe va peut-être changer la saison prochaine."},
        {speaker:playerName,line:"Je ne peux pas contrôler les décisions du club. Je peux contrôler mon travail."}
      ]});
    } else {
      scenes.push({id:"senior-video-review",lines:[
        {speaker:"Entraîneur",line:"On a revu quelques séquences du dernier match. Tu as parfois gagné ton duel, mais tu as aussi laissé un espace derrière toi."},
        {speaker:playerName,line:"Je me suis surtout concentré sur le ballon. Je dois mieux regarder ce qui se passe autour."},
        {speaker:"Entraîneur",line:"C'est ce genre de détail qui fait la différence quand le rythme augmente."}
      ]});
      scenes.push({id:"senior-contract",lines:[
        {speaker:"Entraîneur",line:"Le club a besoin de joueurs disponibles, fiables et capables de respecter le plan de jeu."},
        {speaker:playerName,line:"Je veux être jugé sur ce que j'apporte au collectif, pas sur une seule action."}
      ]});
      scenes.push({id:"senior-work",lines:[
        {speaker:teammate,line:"Tu as récupéré après le dernier match ? Le calendrier s'accélère."},
        {speaker:playerName,line:"Oui. Je préfère arriver frais plutôt que forcer et manquer la prochaine rencontre."}
      ]});
      scenes.push({id:"senior-role",lines:[
        {speaker:"Entraîneur",line:`Je réfléchis à ton rôle de ${position.toLowerCase()} pour le prochain match. Prépare-toi à t'adapter.`},
        {speaker:playerName,line:"D'accord. Je veux comprendre ce que l'équipe attend de moi."}
      ]});
    }

    // Scènes contextuelles supplémentaires : elles réagissent à des faits précis du parcours.
    if (decisionIndex === 0 && previous) {

      const previousTraining = career.decisions.find(item => item.seasonNumber === previous.seasonNumber && item.index === 0);
      const focusLabels = { control: "le premier contrôle", technique: "la technique", passing: "le jeu de passe", pace: "la vitesse", power: "la puissance", stamina: "l'endurance", finishing: "la finition", defending: "la défense", vision: "la vision du jeu" };
      const previousFocus = Object.entries(previousTraining?.skills || {}).sort((a, b) => Number(b[1]) - Number(a[1]))[0];
      if (previousFocus) {
        const focusName = focusLabels[previousFocus[0]] || previousFocus[0];
        const gainLabels = {control:"contrôle",technique:"technique",passing:"passes",pace:"vitesse",power:"puissance",stamina:"endurance",finishing:"finition",defending:"défense",vision:"vision"};
        const recordedGain = (previous.skillGains || []).find(item => item.toLowerCase().includes(gainLabels[previousFocus[0]] || previousFocus[0]));
        scenes.push({id:"training-review-" + previous.seasonNumber,priority:true,lines:[
          {speaker:"Entraîneur",line:"La saison dernière, tu avais choisi de travailler " + focusName + ". J'ai regardé comment tu l'as appliqué en match."},
          {speaker:playerName,line:recordedGain ? "J'ai senti une progression : " + recordedGain + ". Je dois maintenant être capable de le refaire sous pression." : "Je n'ai pas encore transformé tout ce travail en différence visible. Je dois continuer."},
          {speaker:"Entraîneur",line:"On ne juge pas une progression sur un seul geste. Je veux voir si cette qualité t'aide à mieux jouer avec les autres."}
        ]});
      }
      if (previous.injury) scenes.push({id:"return-from-injury-" + previous.seasonNumber,priority:true,lines:[
        {speaker:"Entraîneur",line:"Ta blessure t'a éloigné des terrains pendant environ " + previous.injury.weeks + " semaines. On ne va pas rattraper ce temps en forçant."},
        {speaker:playerName,line:"C'est frustrant de regarder les autres jouer. Mais je préfère revenir correctement plutôt que rechuter."},
        {speaker:"Préparateur",line:"On va augmenter la charge progressivement. La première victoire, c'est de pouvoir enchaîner les séances."}
      ]});
      if (["Hors rotation", "Remplaçant", "Remplaçant / rotation limitée"].includes(previous.squadRole) || (previous.appearances || 0) <= 4) scenes.push({id:"fight-for-minutes-" + previous.seasonNumber,priority:true,lines:[
        {speaker:"Entraîneur",line:"Tu as peu joué. Je ne vais pas te promettre une place, mais je peux te dire ce qui bloque : régularité, intensité et compréhension du rôle."},
        {speaker:playerName,line:"Je veux une chance, mais je comprends que je dois d'abord te donner des raisons de me sélectionner."},
        {speaker:"Entraîneur",line:"Alors on fixe un objectif concret à l'entraînement. La concurrence ne disparaîtra pas, mais tu peux changer ta place dans le groupe."}
      ]});
      if (previous.squadRole === "Titulaire régulier" && (previous.appearances || 0) >= 12) scenes.push({id:"earned-responsibility-" + previous.seasonNumber,priority:true,lines:[
        {speaker:"Entraîneur",line:"Tu as beaucoup joué cette saison. La prochaine étape, ce n'est pas de réclamer plus : c'est de rendre l'équipe meilleure quand tu es sur le terrain."},
        {speaker:playerName,line:"Je peux aider les nouveaux à comprendre les consignes et garder le même niveau d'exigence."},
        {speaker:"Entraîneur",line:"C'est ce que j'attends d'un joueur sur lequel je commence à compter."}
      ]});
      if (previous.positionChange) scenes.push({id:"new-role-consequences-" + previous.seasonNumber,priority:true,lines:[
        {speaker:"Entraîneur",line:"Ton changement de poste t'a demandé un temps d'adaptation. Tu as découvert les exigences du rôle de " + String(previous.positionChange.to || position).toLowerCase() + "."},
        {speaker:playerName,line:"Je commence à comprendre les déplacements, mais je dois encore gagner des automatismes."},
        {speaker:"Entraîneur",line:"Ne confonds pas nouveauté et échec. Il faut du temps, mais aussi accepter d'être évalué sur les tâches de ce poste."}
      ]});
      if (career.coachTrust >= 72) scenes.push({id:"staff-trust-high-" + career.seasonNumber,priority:true,lines:[
        {speaker:"Entraîneur",line:"Tu as gagné du crédit auprès du staff. Ça ne te donne aucun passe-droit, mais tes efforts sont reconnus."},
        {speaker:playerName,line:"Je veux garder cette confiance. Je sais qu'elle peut partir aussi vite qu'elle est venue."}
      ]});
      if (career.coachTrust <= 35) scenes.push({id:"staff-trust-low-" + career.seasonNumber,priority:true,lines:[
        {speaker:"Entraîneur",line:"Je vais être direct : aujourd'hui, je ne suis pas totalement convaincu. Il faut plus de constance et une meilleure réponse quand tu es en difficulté."},
        {speaker:playerName,line:"Je préfère savoir ce que tu penses plutôt que d'attendre une sélection qui ne vient pas."},
        {speaker:"Entraîneur",line:"Alors montre-le sur la durée. Une bonne séance ne suffira pas."}
      ]});
      const recentMove = career.clubHistory[career.clubHistory.length - 1];
      if (recentMove?.nextClub === career.currentClub?.name && recentMove.age === age) scenes.push({id:"new-club-integration-" + career.seasonNumber,priority:true,lines:[
        {speaker:"Entraîneur",line:"Tu viens d'arriver à " + career.currentClub.name + ". Ici, les habitudes, les exigences et la concurrence ne sont pas forcément les mêmes qu'avant."},
        {speaker:playerName,line:"Je dois d'abord comprendre ce que vous attendez de moi et trouver ma place dans le groupe."},
        {speaker:"Coéquipier",line:"Viens, je vais te montrer comment on travaille ici. Sur le terrain, on apprendra à se connaître."}
      ]});
      if ((previous.assists || 0) === 0 && (previous.goals || 0) === 0 && (previous.appearances || 0) >= 8 && position !== "Attaquant") scenes.push({id:"team-play-review-"+career.seasonNumber,lines:[
        {speaker:"Entraîneur",line:"Tu as beaucoup joué sans être directement impliqué dans un but. J'aimerais aussi voir comment tu aides à faire avancer le jeu."},
        {speaker:playerName,line:"Je peux mieux orienter mes premières passes et accompagner les actions."},
        {speaker:teammate,line:"Quand tu joues vers l'avant, je peux prendre l'espace derrière la défense."}
      ]});
      if ((previous.goals || 0) >= 1 && (previous.appearances || 0) >= 8 && position !== "Attaquant") scenes.push({id:"unexpected-goals-"+career.seasonNumber,lines:[
        {speaker:"Entraîneur",line:"Tu as marqué quelques fois cette saison. Ce n'est pas forcément ton rôle principal, mais tes courses dans la surface ont été utiles."},
        {speaker:playerName,line:"Je veux continuer à choisir le bon moment pour accompagner l'action."},
        {speaker:teammate,line:"Préviens-moi quand tu pars, je pourrai lever la tête plus tôt."}
      ]});
      if ((previous.appearances || 0) >= 10 && (previous.starts || 0) >= 8) scenes.push({id:"seniority-group-"+career.seasonNumber,lines:[
        {speaker:"Entraîneur",line:"Tu connais mieux le fonctionnement du groupe maintenant. J'attends aussi que tu aides les nouveaux à comprendre les consignes."},
        {speaker:playerName,line:"Je peux leur expliquer les habitudes, sans me prendre pour le coach."},
        {speaker:teammate,line:"Ça aide quand quelqu'un connaît déjà les exercices et les déplacements."}
      ]});
      if ((previous.appearances || 0) >= 8 && (previous.goals || 0) === 0 && (previous.assists || 0) === 0) scenes.push({id:"quiet-contribution-"+career.seasonNumber,lines:[
        {speaker:teammate,line:"Les buts et les passes ne racontent pas toute une saison. Ton rôle, c'est aussi de faire le travail demandé."},
        {speaker:playerName,line:"Je veux quand même être plus utile près des deux surfaces."},
        {speaker:"Entraîneur",line:"Garde ton travail pour l'équipe, puis ajoute progressivement de l'influence avec le ballon."}
      ]});
    }
    if (decisionIndex === 0 && age >= 12 && age <= 18 && career.currentClub?.type !== "professional") scenes.push({id:"pathway-reality-"+career.seasonNumber,lines:[
      {speaker:"Responsable sportif",line:"Tu entendras peut-être parler de détections et de centres de formation. Il faut comprendre qu'un essai n'est ni une promesse ni un contrat."},
      {speaker:playerName,line:"Je veux tenter ma chance si une occasion sérieuse se présente, mais je dois continuer à travailler ici."},
      {speaker:"Entraîneur",line:"C'est exactement ça. Pour l'instant, tu es joueur de " + (career.currentClub?.name || "ton club") + ". Fais bien les choses à ton niveau."}
    ]});
    if (decisionIndex === 1 && firstChoice) {
      const earlierGoal = career.decisions.find(item => item.seasonNumber < career.seasonNumber && item.target);
      if (earlierGoal?.target) scenes.push({id:"past-ambition-"+career.seasonNumber,lines:[
        {speaker:"Entraîneur",line:"La saison dernière, tu t'étais fixé un objectif personnel. Cette année, je veux surtout voir comment tu mets tes ambitions au service du collectif."},
        {speaker:playerName,line:"Je ne veux pas courir après les chiffres. Je veux faire les bons choix dans le match."},
        {speaker:"Entraîneur",line:"Alors choisis un objectif que tu peux réellement poursuivre."}
      ]});
      if (career.player.positionHistory?.length) scenes.push({id:"position-adaptation-"+career.seasonNumber,lines:[
        {speaker:"Entraîneur",line:"Depuis ton changement de poste, certains repères sont différents. Tu dois encore apprendre les déplacements et les responsabilités de ce rôle."},
        {speaker:playerName,line:"Je ne maîtrise pas encore tout, mais je commence à mieux comprendre les espaces."},
        {speaker:teammate,line:"Si tu me donnes l'information plus tôt, on pourra mieux se coordonner."}
      ]});
    }

    // Petites scènes de vestiaire : un détail concret du quotidien, jamais une promesse de carrière.
    const role = previous?.squadRole || "";
    const clubName = career.currentClub?.name || "ton club";
    const shortScenes = [];
    if (decisionIndex === 0 && age >= 12 && age <= 18 && previous && (previous.appearances || 0) >= 8) {
      shortScenes.push({id:"dialogue-video-clip-"+career.seasonNumber,priority:true,lines:[
        {speaker:"Entraîneur",line:"J'ai gardé une séquence de samedi : tu lèves la tête trop tard avant de recevoir. Regarde-la avec moi."},
        {speaker:playerName,line:"Je vois. La prochaine fois, je veux déjà savoir où est la solution avant le contrôle."}
      ]});
    }
    if (decisionIndex === 0 && age >= 15 && age <= 20 && career.coachTrust < 55) {
      shortScenes.push({id:"dialogue-honest-talk-"+career.seasonNumber,priority:true,lines:[
        {speaker:"Entraîneur",line:"Je ne vais pas te vendre du rêve : tu es derrière deux joueurs dans la hiérarchie. À toi de me faire changer d'avis."},
        {speaker:playerName,line:"Alors dis-moi ce qui fera la différence, et juge-moi là-dessus."}
      ]});
    }
    if (decisionIndex === 0 && previous?.injury) {
      shortScenes.push({id:"dialogue-return-rhythm-"+career.seasonNumber,priority:true,lines:[
        {speaker:"Préparateur",line:"Le ballon te manque, je le sais. Mais aujourd'hui, tu arrêtes dès que la gêne revient."},
        {speaker:playerName,line:"Compris. Je veux retrouver mon niveau, pas repartir de zéro."}
      ]});
    }
    if (decisionIndex === 1 && firstChoice && age >= 13) {
      shortScenes.push({id:"dialogue-training-test-"+career.seasonNumber,priority:true,lines:[
        {speaker:"Entraîneur",line:"On termine la séance par un jeu réduit. Je veux voir si ton travail de la semaine tient quand tu manques de temps."},
        {speaker:playerName,line:"Mets-moi sous pression. C'est là que je dois progresser."}
      ]});
    }
    if (decisionIndex === 0 && age >= 16 && previous && (previous.starts || 0) >= 8) {
      shortScenes.push({id:"dialogue-leadership-"+career.seasonNumber,lines:[
        {speaker:"Coéquipier",line:"Le groupe est tendu avant le derby. Tu peux calmer le jeu dans le vestiaire ?"},
        {speaker:playerName,line:"On n'a encore rien gagné. On se concentre sur le terrain et on se parle après."}
      ]});
    }
    if (decisionIndex === 0 && age <= 11) {
      shortScenes.push({id:"dialogue-kit-mixup-"+career.seasonNumber,lines:[
        {speaker:"Éducateur",line:"On a oublié les chasubles : aujourd'hui, les équipes se font avec les maillots clairs et foncés."},
        {speaker:playerName,line:"Pas grave. Je vais surtout essayer de trouver mes partenaires."}
      ]});
    }
    if (decisionIndex === 1 && previous && (previous.goals || 0) >= 1) {
      shortScenes.push({id:"dialogue-finishing-detail-"+career.seasonNumber,lines:[
        {speaker:"Coéquipier",line:"Sur ton dernier but, tu as attendu que le gardien bouge. Tu l'avais vu venir ?"},
        {speaker:playerName,line:"Un peu. J'essaie de regarder le gardien avant de choisir, pas après."}
      ]});
    }
    if (decisionIndex === 0 && career.clubHistory?.length && career.clubHistory[career.clubHistory.length - 1]?.nextClub === clubName) {
      shortScenes.push({id:"dialogue-new-dressing-room-"+career.seasonNumber,priority:true,lines:[
        {speaker:"Coéquipier",line:"Ta place est libre ici. Le vestiaire est bruyant, mais on s'y fait vite."},
        {speaker:playerName,line:"Merci. Je préfère gagner ma place sur le terrain, pas avec les présentations."}
      ]});
    }

    // Situations moins attendues : le quotidien et les responsabilités changent avec le parcours.
    if (decisionIndex === 0 && age >= 12 && age <= 18 && previous && (previous.appearances || 0) >= 5 && career.currentClub?.type !== "professional") {
      scenes.push({id:"dialogue-school-football-balance-"+career.seasonNumber,topic:"organisation",lines:[
        {speaker:"Parent",line:"Les entraînements prennent plus de place cette année. Tu as prévu comment gérer les devoirs et les déplacements ?"},
        {speaker:playerName,line:"Je vais mieux m’organiser. Je ne veux pas que le football me fasse négliger le reste."}
      ]});
    }
    if (decisionIndex === 1 && firstChoice && age >= 14 && previous && (previous.appearances || 0) >= 6 && position === "Défenseur") {
      scenes.push({id:"dialogue-defensive-line-"+career.seasonNumber,topic:"tactique",lines:[
        {speaker:"Entraîneur adjoint",line:"Quand notre ligne remonte, tu regardes encore trop souvent le ballon. Il faut aussi voir le partenaire à côté de toi."},
        {speaker:playerName,line:"Je vais communiquer plus tôt. Une bonne intervention commence parfois avant que l’adversaire reçoive."}
      ]});
    }
    if (decisionIndex === 1 && firstChoice && age >= 14 && previous && (previous.appearances || 0) >= 6 && position === "Milieu") {
      scenes.push({id:"dialogue-midfield-scan-"+career.seasonNumber,topic:"tactique",lines:[
        {speaker:"Entraîneur adjoint",line:"Tu demandes souvent le ballon dans les pieds. Essaie parfois de te déplacer avant la passe pour ouvrir une autre ligne."},
        {speaker:playerName,line:"Je peux attirer un adversaire puis libérer l’espace pour un partenaire."}
      ]});
    }
    if (decisionIndex === 0 && age >= 16 && previous && (previous.appearances || 0) >= 8 && career.currentClub?.type === "professional") {
      scenes.push({id:"dialogue-squad-video-room-"+career.seasonNumber,topic:"professionnel",lines:[
        {speaker:"Analyste",line:"On prépare le prochain adversaire. Regarde leur latéral : il avance tôt, mais laisse parfois de l’espace derrière lui."},
        {speaker:playerName,line:"Je vais garder cette information en tête. Il faudra surtout reconnaître le bon moment en match."}
      ]});
    }
    if (decisionIndex === 0 && career.clubHistory?.length && age >= 13) {
      scenes.push({id:"dialogue-old-club-contact-"+career.seasonNumber,topic:"parcours",lines:[
        {speaker:"Coéquipier",line:"Tu as encore des nouvelles de ton ancien club ?"},
        {speaker:playerName,line:"Oui, je garde de bons souvenirs. Mais maintenant, je veux construire quelque chose ici."}
      ]});
    }
    if (decisionIndex === 1 && firstChoice && age >= 12 && previous && (previous.assists || 0) >= 2 && (previous.goals || 0) >= 2) {
      scenes.push({id:"dialogue-shared-credit-"+career.seasonNumber,topic:"collectif",lines:[
        {speaker:"Coéquipier",line:"On parle beaucoup de tes statistiques, mais plusieurs de tes actions viennent de nos combinaisons."},
        {speaker:playerName,line:"C’est normal. Si on se trouve mieux, on sera tous les deux plus dangereux."}
      ]});
    }
    // Le dialogue s'appuie aussi sur l'écart entre production attendue et production réelle.
    if (decisionIndex === 0 && age >= 15 && previous &&
        (previous.appearances || 0) >= 10 &&
        Number.isFinite(previous.expectedGoals) &&
        previous.expectedGoals - (previous.goals || 0) >= 2 &&
        (position === "Attaquant" || position === "Milieu")) {
      scenes.push({id:"dialogue-finishing-efficiency-"+career.seasonNumber,topic:"efficacité",lines:[
        {speaker:"Entraîneur adjoint",line:"Les occasions étaient là, mais tu as marqué moins que ce que tes situations laissaient espérer. On va travailler le choix du geste, pas te demander de frapper davantage."},
        {speaker:playerName,line:"Je dois mieux lire la position du gardien et rester calme dans la surface."}
      ]});
    }
    if (decisionIndex === 0 && age >= 15 && previous &&
        (previous.appearances || 0) >= 10 &&
        Number.isFinite(previous.expectedAssists) &&
        previous.expectedAssists - (previous.assists || 0) >= 2 &&
        (position === "Milieu" || position === "Attaquant")) {
      scenes.push({id:"dialogue-final-pass-"+career.seasonNumber,topic:"création",lines:[
        {speaker:"Entraîneur",line:"Tu arrives à trouver les bonnes zones, mais tes dernières passes n'ont pas toujours créé le danger attendu. Parfois, il faut attendre une seconde de plus."},
        {speaker:playerName,line:"Je vais mieux observer la course du partenaire avant de déclencher. La passe doit lui donner un avantage."}
      ]});
    }
    if (decisionIndex === 1 && age >= 16 && previous &&
        (previous.appearances || 0) >= 10 &&
        (position === "Défenseur" || position === "Milieu") &&
        Number.isFinite(previous.defensiveContribution) && previous.defensiveContribution >= 68) {
      scenes.push({id:"dialogue-defensive-balance-"+career.seasonNumber,topic:"équilibre défensif",lines:[
        {speaker:"Entraîneur adjoint",line:"Ton travail sans ballon est devenu un vrai point fort. Maintenant, je veux que tu choisisses mieux quand sortir au duel et quand protéger l'espace."},
        {speaker:playerName,line:"Je peux être agressif sans me jeter. Je dois aussi penser à ce qu'il y a derrière moi."}
      ]});
    }

    // Événements de saison : des scènes ancrées dans ce qui vient réellement de se passer.
    if (decisionIndex === 0 && previous && (previous.appearances || 0) >= 6 && (previous.losses || 0) >= 5) {
      scenes.push({id:"dialogue-difficult-run-"+career.seasonNumber,lines:[
        {speaker:"Entraîneur",line:"On sort d'une série compliquée. Je ne veux pas entendre parler de malchance : dimanche, on a manqué de discipline sans ballon."},
        {speaker:playerName,line:"Je l'ai vu aussi. Je peux commencer par mieux replacer le bloc et parler davantage sur le terrain."}
      ]});
    }
    if (decisionIndex === 0 && previous && (previous.wins || 0) >= 8 && (previous.appearances || 0) >= 10) {
      scenes.push({id:"dialogue-good-season-pressure-"+career.seasonNumber,lines:[
        {speaker:"Entraîneur",line:"Les résultats ont été bons, mais la saison prochaine, les adversaires vont nous préparer autrement. Il faudra être plus malin."},
        {speaker:playerName,line:"Je ne veux pas qu'on se repose sur ce qu'on a fait. On doit encore progresser."}
      ]});
    }
    if (decisionIndex === 0 && age >= 14 && age <= 19 && previous && (previous.appearances || 0) >= 5 && (previous.starts || 0) <= 2) {
      scenes.push({id:"dialogue-bench-frustration-"+career.seasonNumber,lines:[
        {speaker:"Entraîneur",line:"Je sais que tu n'as pas aimé ton rôle cette saison. Mais quand tu es entré, tu n'as pas toujours changé le rythme."},
        {speaker:playerName,line:"C'est dur à entendre, mais je dois être prêt dès l'échauffement, pas seulement quand je commence."}
      ]});
    }
    if (decisionIndex === 1 && age >= 13 && previous && (previous.assists || 0) >= 3) {
      scenes.push({id:"dialogue-link-up-"+career.seasonNumber,lines:[
        {speaker:"Coéquipier",line:"Tes dernières passes m'ont fait gagner du temps. Si tu lèves la tête plus tôt, je peux partir dans le dos."},
        {speaker:playerName,line:"On essaie ça à l'entraînement. Je veux qu'on se comprenne sans devoir se parler à chaque action."}
      ]});
    }
    if (decisionIndex === 1 && age >= 15 && age <= 20 && career.currentClub?.type === "professional" && previous && (previous.appearances || 0) < 8) {
      scenes.push({id:"dialogue-pro-standard-"+career.seasonNumber,lines:[
        {speaker:"Entraîneur adjoint",line:"Ici, le rythme ne baisse pas parce que tu es jeune. Chaque contrôle approximatif te met sous pression."},
        {speaker:playerName,line:"Je le découvre. Je dois simplifier mes premières touches et jouer plus vite."}
      ]});
    }
    if (decisionIndex === 0 && age >= 16 && previous && (previous.appearances || 0) >= 10 && (previous.yellowCards || 0) >= 4) {
      scenes.push({id:"dialogue-discipline-"+career.seasonNumber,lines:[
        {speaker:"Entraîneur",line:"Tu as souvent été averti cette saison. Ton agressivité est utile, mais plusieurs interventions étaient évitables."},
        {speaker:playerName,line:"Je dois mieux choisir le moment d'aller au duel. Je ne veux pas laisser l'équipe à dix."}
      ]});
    }
    scenes.push(...shortScenes);

    const usedIds = new Set(career.dialogueHistory);
    let candidates = scenes.filter(scene => !usedIds.has(scene.id));
    if (!candidates.length) {
      career.dialogueHistory = [];
      candidates = scenes;
    }
    // Évite deux échanges de même nature à la suite, même si leurs textes diffèrent.
    const recentTopics = (career.dialogueTopics || []).slice(-2);
    const variedCandidates = candidates.filter(scene => !scene.topic || !recentTopics.includes(scene.topic));
    if (variedCandidates.length) candidates = variedCandidates;
    // Les scènes prioritaires restent possibles, sans monopoliser les dialogues.
    const priorityScenes = candidates.filter(scene => scene.priority);
    const ordinaryScenes = candidates.filter(scene => !scene.priority);
    const pool = priorityScenes.length && ordinaryScenes.length && Math.random() < 0.45
      ? priorityScenes
      : (ordinaryScenes.length ? ordinaryScenes : priorityScenes);
    const selected = randomItem(pool.length ? pool : candidates);
    career.dialogueTopics ||= [];
    if (selected.topic) {
      career.dialogueTopics.push(selected.topic);
      if (career.dialogueTopics.length > 12) career.dialogueTopics = career.dialogueTopics.slice(-12);
    }
    career.dialogueScenes[sceneKey] = selected.lines;
    career.dialogueHistory.push(selected.id);
    if (career.dialogueHistory.length > 30) career.dialogueHistory = career.dialogueHistory.slice(-30);
    saveState();
  }
  const lines = career.dialogueScenes[sceneKey];
  app.innerHTML = `
    <section class="screen">
      ${topbar("Dans les coulisses")}
      <p class="eyebrow">Âge ${career.age} ans · ${escapeHtml(career.currentClub.name)} · avant le choix ${decisionIndex + 1}/2</p>
      <h2 class="section-title">${decisionIndex === 0 ? "Avant la séance" : "Après le premier choix"}</h2>
      ${renderCareerAtmosphere(career, true)}
      <div class="event-card dialogue-scene">
        ${lines.slice(0, 2).map(line => `<p class="dialogue-line"><strong>${escapeHtml(line.speaker)} :</strong> « ${escapeHtml(line.line)} »</p>`).join("")}
      </div>
      <p class="subtitle">Les échanges évoluent avec ton parcours et ta place dans l'équipe.</p>
      <button class="primary-button" data-action="decision" data-index="${decisionIndex}">${decisionIndex === 0 ? "Faire mon premier choix" : "Faire mon deuxième choix"}</button>
    </section>
  `;
}

function getAttributeRatings(career) {
  const attributes = career?.player?.attributes || {};
  const outfieldDefinitions = [
    ["pace", "Vitesse"], ["stamina", "Endurance"], ["power", "Puissance"],
    ["control", "Contrôle de balle"], ["technique", "Technique"],
    ["passing", "Qualité de passe"], ["vision", "Vision du jeu"],
    ["finishing", "Finition"], ["defending", "Défense"],
    ["acceleration", "Accélération"], ["agility", "Agilité"],
    ["dribbling", "Dribble"], ["aerial", "Jeu aérien"],
    ["positioning", "Placement"], ["composure", "Sang-froid"]
  ];
  const goalkeeperDefinitions = [
    ["reflexes", "Réflexes"], ["handling", "Prises de balle"],
    ["diving", "Détente et plongeons"], ["positioning", "Placement"],
    ["command", "Commandement"], ["kicking", "Jeu au pied"],
    ["agility", "Agilité"], ["composure", "Sang-froid"],
    ["passing", "Relance"], ["vision", "Lecture du jeu"],
    ["power", "Puissance"], ["stamina", "Endurance"]
  ];
  const isGoalkeeper = career?.player?.position === "Gardien";
  const selectedQualitiesForPanel = career?.player?.qualities || [];
  const signatureMap = getQualitySignatureAttributes();
  const selectedSignatureKeys = new Set(selectedQualitiesForPanel.map(quality => signatureMap[quality]).filter(Boolean));
  const baseDefinitions = isGoalkeeper ? goalkeeperDefinitions : outfieldDefinitions;
  const allDefinitions = [...outfieldDefinitions, ...goalkeeperDefinitions];
  const signatureDefinitions = allDefinitions.filter(([key], index) =>
    selectedSignatureKeys.has(key) &&
    !baseDefinitions.some(([baseKey]) => baseKey === key) &&
    allDefinitions.findIndex(([candidateKey]) => candidateKey === key) === index
  );
  const definitions = [...baseDefinitions, ...signatureDefinitions];
  return definitions.map(([key, label]) => {
    const raw = clamp(Number(attributes[key] ?? 0), 0, 100);
    const potential = getAttributePotential(career, key);
    const remaining = Math.max(0, potential - raw);
    const margin = remaining >= 20 ? "Importante" : remaining >= 8 ? "Réelle" : remaining >= 3 ? "Réduite" : "Proche du plafond";
    const selectedQualities = career?.player?.qualities || [];
    const qualityBonuses = getQualityAttributeBonuses();
    const chosenBy = selectedQualities.filter(quality =>
      Object.prototype.hasOwnProperty.call(qualityBonuses[quality] || {}, key)
    );
    const signatureAttributes = getQualitySignatureAttributes();
    const primaryFor = selectedQualities.filter(quality => signatureAttributes[quality] === key);
    return { key, label, value: Math.round(raw / 5 * 10) / 10, raw: Math.round(raw * 10) / 10, margin, chosenBy, primaryFor };
  });
}

function renderAttributePanel(career) {
  const position = career?.player?.position || "Non défini";
  const positionWeights = getPositionAttributeWeights(position) || {};
  const ratings = getAttributeRatings(career).sort((a, b) =>
    (positionWeights[b.key] || 0) - (positionWeights[a.key] || 0));
  const overall = getPositionOverall(career);
  const specialty = getPositionSpecialty(position, career?.player?.attributes || {});
  const relevantRatings = ratings.filter(item => positionWeights[item.key]);
  const strongest = [...relevantRatings].sort((a, b) => b.raw - a.raw)[0] || ratings[0];
  const weakest = [...relevantRatings].sort((a, b) => a.raw - b.raw)[0] || ratings[ratings.length - 1];
  return `
    <div class="event-card attribute-panel" style="margin-top:8px">
      <h3>Profil du joueur · compétences sur 20</h3>
      <p><strong>${overall === null ? "Évaluation spécifique du gardien non disponible" : "Indice lié au poste (" + escapeHtml(position) + ") : " + overall + "/20"}</strong></p>
      ${specialty ? "<p><strong>Profil dominant :</strong> " + escapeHtml(specialty.name) + (specialty.name === "Profil polyvalent" ? " · plusieurs rôles possibles" : " · qualités naturellement adaptées à ce rôle") + "</p><p><strong>Style de jeu :</strong> " + escapeHtml(getPositionStyleDescription(specialty.name)) + "</p>" : ""}
      <p><strong>Atouts de départ :</strong> ${(career?.player?.qualities || []).map(escapeHtml).join(" · ") || "Aucun"}</p>
      <p class="field-hint">Chaque atout donne au moins +4/20 sur sa compétence signature au départ, puis des bonus plus modestes sur des compétences liées. Les compétences non choisies gardent leur niveau naturel : elles ne sont pas artificiellement alignées sur tes spécialités.</p>
      <p class="field-hint">L'indice du poste pondère les qualités utiles à ton rôle ; les notes influencent aussi tes performances, ta sélection et ton style de jeu.</p>
      <div class="attribute-grid">
        ${ratings.map(item => `
          <div class="attribute-row" style="margin:10px 0">
            <div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:4px">
              <span>${escapeHtml(item.label)}${item.primaryFor.length ? ' <small class="quality-origin">Atout principal : ' + escapeHtml(item.primaryFor.join(', ')) + '</small>' : item.chosenBy.length ? ' <small class="quality-origin">Influencé par : ' + escapeHtml(item.chosenBy.join(', ')) + '</small>' : ''}</span>
              <strong>${item.value}/20</strong>
            </div>
            <div role="meter" aria-label="${escapeHtml(item.label)}" aria-valuemin="0" aria-valuemax="20" aria-valuenow="${item.value}" style="height:7px;background:var(--line,#e5e7eb);border-radius:8px;overflow:hidden">
              <span style="display:block;width:${item.value * 5}%;height:100%;background:var(--accent,#287a55);border-radius:8px"></span>
            </div>
            <p class="field-hint" style="margin:3px 0 0">Marge de progression : ${item.margin}</p>
          </div>
        `).join("")}
      </div>
      <p><strong>Qualité dominante :</strong> ${escapeHtml(strongest.label)} · <strong>Priorité de travail :</strong> ${escapeHtml(weakest.label)}.</p>
      <p class="field-hint">Le plafond individuel dépend du potentiel caché, des atouts et du profil du joueur. Les progrès ralentissent à mesure qu'une qualité approche de ce plafond.</p>
    </div>
  `;
}

 
function getSeasonAttributeChanges(season) {
  const before = season?.attributesBefore;
  const after = season?.attributesAfter || season?.attributes;
  if (!before || !after || typeof before !== "object" || typeof after !== "object") {
    return {available:false,reason:"Les relevés de début et de fin de saison ne sont pas tous deux enregistrés.",improved:[],stable:[],regressed:[],compared:0};
  }
  const compared = ATTRIBUTE_KEYS.filter(key =>
    Object.prototype.hasOwnProperty.call(before,key) &&
    Object.prototype.hasOwnProperty.call(after,key) &&
    before[key] !== null && after[key] !== null &&
    Number.isFinite(Number(before[key])) && Number.isFinite(Number(after[key]))
  ).map(key => {
    const delta = Math.round(((Number(after[key])-Number(before[key]))/5)*10)/10;
    return {key,before:Number(before[key]),after:Number(after[key]),delta};
  });
  if (!compared.length) return {available:false,reason:"Aucune compétence ne possède deux valeurs comparables pour cette saison.",improved:[],stable:[],regressed:[],compared:0};
  return {
    available:true,reason:null,compared:compared.length,
    improved:compared.filter(item=>item.delta>0),
    stable:compared.filter(item=>item.delta===0),
    regressed:compared.filter(item=>item.delta<0)
  };
}
window.getSeasonAttributeChanges=getSeasonAttributeChanges;

function renderSeasonAttributeProgression(season) {
  const labels = {
    control: "Contrôle de balle", technique: "Technique", passing: "Qualité de passe",
    pace: "Vitesse", power: "Puissance", stamina: "Endurance",
    finishing: "Finition", defending: "Défense", vision: "Vision du jeu",
    acceleration: "Accélération", agility: "Agilité", dribbling: "Dribble",
    aerial: "Jeu aérien", positioning: "Placement", composure: "Sang-froid",
    reflexes: "Réflexes", handling: "Prises de balle", diving: "Détente et plongeons",
    kicking: "Jeu au pied", command: "Commandement"
  };
  const report = getSeasonAttributeChanges(season);
  const list = (items,sign) => items.map(item=>`<li>${escapeHtml(labels[item.key]||item.key)} : ${sign}${Math.abs(item.delta)}/20</li>`).join("");
  return `
    <div class="event-card season-attribute-progression" style="margin-top:8px">
      <h3>Évolution des qualités cette saison</h3>
      ${!report.available ? `<p>${escapeHtml(report.reason)}</p>` : `
        <p><strong>${report.improved.length}</strong> en progrès · <strong>${report.stable.length}</strong> stables · <strong>${report.regressed.length}</strong> en recul.</p>
        ${report.improved.length ? `<p><strong>En progrès</strong></p><ul>${list(report.improved,"+")}</ul>` : ""}
        ${report.stable.length ? `<p><strong>Stables</strong></p><ul>${list(report.stable,"")}</ul>` : ""}
        ${report.regressed.length ? `<p><strong>En recul</strong></p><ul>${list(report.regressed,"−")}</ul>` : ""}
        <small>Comparaison fondée sur ${report.compared} compétence(s) disposant de deux relevés réels.</small>
      `}
    </div>
  `;
}

function renderSeasonStatDetail(season) {
  const appearances = Math.max(0, Number(season?.appearances || 0));
  const starts = Math.max(0, Number(season?.starts || 0));
  const total = Math.max(0, Number(season?.totalTeamMatches || 0));
  const goals = Math.max(0, Number(season?.goals || 0));
  const assists = Math.max(0, Number(season?.assists || 0));
  const participation = total ? appearances / total * 100 : 0;
  const starterShare = appearances ? starts / appearances * 100 : 0;
  const goalsPerMatch = appearances ? goals / appearances : 0;
  const assistsPerMatch = appearances ? assists / appearances : 0;
  const expectedGoals = Number(season?.expectedGoals || 0);
  const expectedAssists = Number(season?.expectedAssists || 0);
  const influence = season?.scoringInfluence || {};
  const goalEffect = Math.round((Number(influence.goalFactor || 1) - 1) * 100);
  const assistEffect = Math.round((Number(influence.assistFactor || 1) - 1) * 100);
  const focusLabels = {finishing:"finition",positioning:"placement",composure:"sang-froid",dribbling:"dribble",passing:"passe",vision:"vision",control:"contrôle",technique:"technique"};
  const goalFocusText = Object.keys(influence.goalFocus || {}).map(key => focusLabels[key] || key).join(" · ");
  const assistFocusText = Object.keys(influence.assistFocus || {}).map(key => focusLabels[key] || key).join(" · ");
  return '<div class="event-card season-stat-detail"><h3>Lecture des statistiques</h3>' +
    '<div class="review-stats"><span><strong>' + Math.round(participation) + '%</strong><small>Matchs disputés</small></span>' +
    '<span><strong>' + Math.round(starterShare) + '%</strong><small>Apparitions comme titulaire</small></span>' +
    '<span><strong>' + (goals + assists) + '</strong><small>Buts + passes D.</small></span></div>' +
    '<p class="review-role">Moyenne par match disputé : ' + goalsPerMatch.toFixed(2) + ' but · ' + assistsPerMatch.toFixed(2) + ' passe décisive.</p>' +
    '<p class="review-role"><strong>Production offensive :</strong> ' + goals + ' but(s) obtenu(s) pour ' + expectedGoals.toFixed(1) + ' attendu(s) · ' + assists + ' passe(s) décisive(s) pour ' + expectedAssists.toFixed(1) + ' attendue(s).</p>' +
    '<p class="review-role"><strong>Effet de tes choix sur les actions offensives :</strong> ' + (goalEffect >= 0 ? "+" : "") + goalEffect + '% sur les chances de but' + (goalFocusText ? ' (travail : ' + escapeHtml(goalFocusText) + ')' : '') + ' · ' + (assistEffect >= 0 ? "+" : "") + assistEffect + '% sur les chances de passe décisive' + (assistFocusText ? ' (travail : ' + escapeHtml(assistFocusText) + ')' : '') + '.</p>' +
    '<p class="review-role">Titularisations : ' + starts + '/' + appearances + ' · Matchs de l’équipe : ' + appearances + '/' + (total || '—') + '.</p>' +
    '<small>Les choix et progrès ciblés modifient les probabilités d’actions, pas le résultat garanti. Les statistiques réelles peuvent être supérieures ou inférieures à la projection. Les moyennes sont calculées par apparition, pas par 90 minutes.</small></div>';
}

function renderSeasonProgressionDetail(season, career) {
  const report = getSeasonAttributeChanges(season);
  const after = season?.attributesAfter;
  const before = season?.attributesBefore;
  const dimensions = report.available && ATTRIBUTE_KEYS.every(key => Object.prototype.hasOwnProperty.call(before,key) && Object.prototype.hasOwnProperty.call(after,key))
    ? (() => {
        const readinessBefore=getPlayerReadinessProfile({player:{...(career.player||{}),attributes:before}});
        const readinessAfter=season?.playerReadiness||getPlayerReadinessProfile({player:{...(career.player||{}),attributes:after}});
        return [{label:'Technique',before:readinessBefore.technical,after:readinessAfter.technical},{label:'Décisions',before:readinessBefore.decisions,after:readinessAfter.decisions},{label:'Tactique',before:readinessBefore.tactical,after:readinessAfter.tactical}];
      })() : [];
  const labels = {control:'Contrôle',technique:'Technique',passing:'Passe',pace:'Vitesse',power:'Puissance',stamina:'Endurance',finishing:'Finition',defending:'Défense',vision:'Vision',acceleration:'Accélération',agility:'Agilité',dribbling:'Dribble',aerial:'Jeu aérien',positioning:'Placement',composure:'Sang-froid',reflexes:'Réflexes',handling:'Prises de balle',diving:'Détente',kicking:'Jeu au pied',command:'Commandement'};
  const list = (items,sign) => items.map(item=>'<li>'+escapeHtml(labels[item.key]||item.key)+' : '+sign+Math.abs(item.delta)+'/20</li>').join('');
  return '<div class="event-card season-progression-detail"><h3>Progression du joueur</h3><p class="review-role">Bilan technique détaillé de la saison</p>' +
    (dimensions.length ? '<p class="review-role">Profil global : technique, décisions et tactique comparés entre les deux relevés.</p>'+dimensions.map(item=>'<p class="review-role"><strong>'+item.label+'</strong> : '+item.before+' → '+item.after+' ('+(item.after-item.before>0?'+':'')+(item.after-item.before)+')</p>').join('') : '') +
    (!report.available ? '<p>'+escapeHtml(report.reason)+'</p>' :
      '<p><strong>'+report.improved.length+'</strong> compétences en progrès · <strong>'+report.stable.length+'</strong> stables · <strong>'+report.regressed.length+'</strong> en recul.</p>'+
      (report.improved.length?'<p class="review-role"><strong>Progrès</strong></p><ul>'+list(report.improved,'+')+'</ul>':'')+
      (report.stable.length?'<p class="review-role"><strong>Stagnations</strong></p><ul>'+list(report.stable,'')+'</ul>':'')+
      (report.regressed.length?'<p class="review-role"><strong>Régressions</strong></p><ul>'+list(report.regressed,'−')+'</ul>':'')+
      '<small>Analyse calculée sur '+report.compared+' compétence(s) avec des valeurs présentes au début et à la fin de saison.</small>') +
    (season?.experienceLearning?.length ? '<p class="review-role"><strong>Apprentissage en match</strong></p><ul>' + season.experienceLearning.map(item => '<li>' + escapeHtml(item) + '</li>').join('') + '</ul>' : '<p class="review-role">Aucun apprentissage de match mesurable n’est enregistré pour cette saison.</p>') +
    '<small>Les tendances reflètent les valeurs enregistrées, pas une promesse de progression future. L’âge, le temps de jeu, la régularité, le poste et le potentiel influencent l’évolution.</small></div>';
}
function renderSeasonDecisionImpact(season) {
  const decisions = (season?.decisionChoices || []).slice().sort((a,b)=>Number(a.index||0)-Number(b.index||0));
  if (!decisions.length) return '<div class="event-card season-decision-impact"><h3>Tes choix</h3><small>Aucun impact particulier à signaler.</small></div>';
  const cards = decisions.map((decision,index) => {
    const impact = formatImpact(decision.impact || {});
    return '<div class="decision-impact-row"><strong>Choix '+(index+1)+'</strong><span>'+escapeHtml(decision.choice||decision.title||'Choix enregistré')+'</span>'+
      (impact ? '<small>'+escapeHtml(impact)+'</small>' : '')+'</div>';
  }).join('');
  return '<div class="event-card season-decision-impact"><h3>Effet de tes choix</h3>'+cards+'</div>';
}
function renderSeasonToSeasonComparison(season, career) {
  const previous = (career.seasons || []).filter(item => Number(item.seasonNumber) < Number(season.seasonNumber)).sort((a,b) => Number(b.seasonNumber)-Number(a.seasonNumber))[0];
  if (!previous) return '<div class="event-card season-comparison"><h3>Comparaison des saisons</h3><p>Première saison enregistrée : elle servira de référence pour mesurer tes progrès la saison prochaine.</p></div>';
  const metrics = [{label:'Apparitions',now:Number(season.appearances||0),before:Number(previous.appearances||0)},{label:'Titularisations',now:Number(season.starts||0),before:Number(previous.starts||0)},{label:'Buts',now:Number(season.goals||0),before:Number(previous.goals||0)},{label:'Passes décisives',now:Number(season.assists||0),before:Number(previous.assists||0)},{label:'Note moyenne',now:Number(season.rating||0),before:Number(previous.rating||0),precision:1}];
  const rows = metrics.map(item => { const diff = Math.round((item.now-item.before)*10)/10; const sign = diff>0?'+':''; const value = n => item.precision ? n.toFixed(1) : String(n); const trend = diff>0?'hausse':diff<0?'baisse':'stable'; return '<tr><td>'+item.label+'</td><td>'+value(item.before)+'</td><td>'+value(item.now)+'</td><td><strong>'+sign+value(diff)+'</strong> · '+trend+'</td></tr>'; }).join('');
  const before = previous.attributesAfter || previous.attributes || {};
  const after = season.attributesAfter || season.attributes || {};
  const attributeDelta = ATTRIBUTE_KEYS.map(key => ({key,delta:Math.round(((Number(after[key]||0)-Number(before[key]||0))/5)*10)/10})).filter(item => item.delta !== 0).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta));
  const labels = {control:'Contrôle',technique:'Technique',passing:'Passe',pace:'Vitesse',power:'Puissance',stamina:'Endurance',finishing:'Finition',defending:'Défense',vision:'Vision',acceleration:'Accélération',agility:'Agilité',dribbling:'Dribble',aerial:'Jeu aérien',positioning:'Placement',composure:'Sang-froid'};
  const changeText = attributeDelta.length ? attributeDelta.slice(0,4).map(item=>'<li>'+escapeHtml(labels[item.key]||item.key)+' : '+(item.delta>0?'+':'')+item.delta+'/20</li>').join('') : '<li>Pas de variation mesurable des compétences.</li>';
  const goalRate = n => Number(n.appearances||0) ? (Number(n.goals||0)/Number(n.appearances||0)) : 0;
  const assistRate = n => Number(n.appearances||0) ? (Number(n.assists||0)/Number(n.appearances||0)) : 0;
  const rateText = (label, now, old) => { const d=now-old; return '<p class="review-role">'+label+' par apparition : '+now.toFixed(2)+' contre '+old.toFixed(2)+' la saison précédente ('+(d>0?'+':'')+d.toFixed(2)+').</p>'; };
  return '<div class="event-card season-comparison"><h3>Comparaison avec la saison précédente</h3><p class="review-role">Saison '+previous.seasonNumber+' → saison '+season.seasonNumber+'</p><div class="table-wrap"><table><thead><tr><th>Indicateur</th><th>Avant</th><th>Cette saison</th><th>Évolution</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+rateText('Buts',goalRate(season),goalRate(previous))+rateText('Passes décisives',assistRate(season),assistRate(previous))+'<p class="review-role"><strong>Évolution technique depuis la saison précédente</strong></p><ul>'+changeText+'</ul><small>Les volumes bruts dépendent aussi du nombre de matchs et du temps de jeu. Les ratios par apparition aident à interpréter les différences, sans remplacer l’analyse du poste et du niveau de compétition.</small></div>';
}
function getCareerEnvironment(career) {
  const club = career?.currentClub || {};
  const age = Number(career?.age || 0);
  const level = String(club.level || "");
  const youth = String(club.youthCompetition || "");
  const isProfessional = club.professional === true || club.type === "professional" ||
    /Ligue 1|Ligue 2|Premier League|Championship|Serie A|Serie B|Bundesliga|La Liga/i.test(level);
  let label = "Club de proximité";
  let detail = "Le quotidien se construit autour des entraînements, du collectif et de la régularité.";
  if (isProfessional) {
    label = age < 18 ? "Centre de formation" : "Environnement professionnel";
    detail = "La concurrence est structurée. Chaque séance, chaque convocation et chaque minute sur le terrain comptent.";
  } else if (/National|Régional|U\d{1,2}/i.test(youth + " " + level)) {
    label = "Parcours compétitif";
    detail = "Le niveau d'exigence monte : il faut apprendre à répéter les efforts et à répondre présent le week-end.";
  } else if (age >= 18) {
    label = "Équipe senior";
    detail = "Tu découvres les exigences du football adulte : impact, régularité et place à gagner dans le groupe.";
  } else if (/formation|académie|academy/i.test(youth + " " + level)) {
    label = "Formation";
    detail = "La progression se joue dans l'apprentissage, les séances et la capacité à appliquer les consignes en match.";
  }
  const movedHere = career?.clubHistory?.slice(-1)[0];
  const newArrival = movedHere && movedHere.nextClub === club.name && Number(movedHere.age) === age;
  if (newArrival) detail = "Nouveau vestiaire, nouveaux repères : tu dois comprendre les attentes du staff et gagner ta place.";
  return {
    label,
    detail,
    location: [club.city, club.country].filter(Boolean).join(" · "),
    competition: club.youthCompetition || club.level || "",
    stadium: age >= 16 ? club.stadium || "" : ""
  };
}

function getCareerChapter(career) {
  const age = Number(career?.age || 5);
  if (age <= 7) return {title:"Découvrir le football",stage:"Les premiers gestes",text:"Le ballon, les copains, les repères et le plaisir de jouer passent avant les statistiques. Les progrès sont irréguliers et c'est normal."};
  if (age <= 11) return {title:"Construire les bases",stage:"Apprentissage",text:"Tu développes tes gestes, ta coordination et ta compréhension du jeu. Les éducateurs observent surtout ton assiduité, ton écoute et ta capacité à apprendre."};
  if (age <= 15) return {title:"Trouver ton identité de joueur",stage:"Structuration",text:"Les différences de niveau deviennent plus visibles. Tu dois consolider tes points forts, corriger tes lacunes et apprendre à répondre à une concurrence plus précise."};
  if (age <= 18) return {title:"Franchir le cap vers le football adulte",stage:"Transition",text:"Le rythme, l'intensité et les exigences tactiques augmentent. Une place dans un groupe ne garantit ni du temps de jeu ni un avenir professionnel."};
  if (age <= 23) return {title:"Gagner ta place chez les seniors",stage:"Installation",text:"La carrière se joue désormais sur les performances répétées, la disponibilité, le niveau de compétition et les opportunités réellement accessibles."};
  if (age <= 29) return {title:"Confirmer et durer",stage:"Maturité",text:"Tu dois maintenir ton niveau, t'adapter aux adversaires et faire des choix cohérents pour conserver un rôle utile dans ton équipe."};
  if (age <= 34) return {title:"Préserver ton niveau",stage:"Expérience",text:"La récupération, la gestion de la charge et l'expérience prennent davantage de poids. Chaque saison demande d'adapter ton jeu."};
  return {title:"Prolonger ta carrière",stage:"Derniers chapitres",text:"Le temps de jeu et le niveau peuvent évoluer. Ton expérience, ta condition physique et les besoins des clubs déterminent la suite."};
}
function renderCareerChapter(career, season = null) {
  const age = Number(season?.age ?? career?.age ?? 5);
  const chapter = getCareerChapter({ ...career, age });
  const seasonNumber = Number(season?.seasonNumber ?? career?.seasonNumber ?? 1);
  return `<section class="event-card career-chapter">
    <div class="consequence-section-heading"><h3>${escapeHtml(chapter.title)}</h3><span>${escapeHtml(chapter.stage)}</span></div>
    <p>${escapeHtml(chapter.text)}</p>
    <small>Chapitre ${seasonNumber} · ${age} ans · ${escapeHtml(career.currentClub?.name || "Club non renseigné")}</small>
  </section>`;
}
window.getCareerChapter = getCareerChapter;
window.renderCareerChapter = renderCareerChapter;

function renderCareerAtmosphere(career, compact = false) {
  const environment = getCareerEnvironment(career);
  return `<section class="career-atmosphere${compact ? " is-compact" : ""}">
    <div class="career-atmosphere-top"><span>TON CLUB</span></div>
    <h3>${escapeHtml(career.currentClub?.name || "Club non renseigné")}</h3>
    ${environment.location ? `<p class="career-atmosphere-location">${escapeHtml(environment.location)}</p>` : ""}
    <p class="career-atmosphere-detail">${escapeHtml(environment.detail)}</p>
    ${environment.competition ? `<small>${escapeHtml(environment.competition)}</small>` : ""}
    ${environment.stadium ? `<small class="career-atmosphere-stadium">🏟 ${escapeHtml(environment.stadium)}</small>` : ""}
  </section>`;
}


function getDevelopmentObjectiveLabel(objective) {
  return ({
    progress: "Progresser avant tout, même si je joue moins",
    "playing-time": "Jouer le plus possible pour apprendre",
    competition: "Rechercher la compétition et la difficulté"
  })[objective] || "Progresser avant tout, même si je joue moins";
}
function getDevelopmentObjectiveDescription(objective) {
  return ({
    progress: "Le développement technique et la qualité de l'encadrement passent avant le volume de jeu. Un rôle réduit peut être accepté si l'environnement permet de progresser.",
    "playing-time": "Le temps de jeu et l'expérience en situation réelle sont prioritaires. Le choix du club doit rester cohérent avec le niveau et les possibilités réelles.",
    competition: "Le joueur recherche un cadre exigeant et une concurrence plus forte. Le risque de moins jouer est assumé, sans confondre difficulté et progression garantie."
  })[objective] || "Le développement se construit progressivement, sans garantie de réussite.";
}
window.getDevelopmentObjectiveLabel = getDevelopmentObjectiveLabel;
function getSeasonDevelopmentSummary(season) {
 const recordedChoices=Array.isArray(season?.decisionChoices)&&season.decisionChoices.length
  ? season.decisionChoices.slice().sort((a,b)=>Number(a.index||0)-Number(b.index||0))
  : (Array.isArray(season?.decisions)?season.decisions.map((choice,index)=>({index,title:choice})):[]);
 const labels=recordedChoices.map((item,index)=>({number:index+1,title:item.title||item.choice||'Choix enregistré'}));
 return {
  decisions:labels,
  trainingGains:Array.isArray(season?.trainingSkillGains)?season.trainingSkillGains.slice():[],
  competitionGains:Array.isArray(season?.competitionSkillGains)?season.competitionSkillGains.slice():[],
  matchExperience:Array.isArray(season?.experienceLearning)?season.experienceLearning.slice():[],
  totalGains:Array.isArray(season?.skillGains)?season.skillGains.slice():[]
 };
}
window.getSeasonDevelopmentSummary=getSeasonDevelopmentSummary;
function getSeasonComparison(season, previousSeason = null) {
 if (!season) return {available:false,reason:"Aucune saison à comparer."};
 if (!previousSeason) return {available:false,reason:"Cette saison constitue le premier bilan enregistré."};
 const n=value=>Number.isFinite(Number(value))?Number(value):0;
 const ca=n(season.appearances),pa=n(previousSeason.appearances),cm=n(season.totalTeamMatches),pm=n(previousSeason.totalTeamMatches);
 const cs=n(season.starts),ps=n(previousSeason.starts),cg=n(season.goals),pg=n(previousSeason.goals),cAs=n(season.assists),pAs=n(previousSeason.assists);
 const rate=(value,matches)=>matches?value/matches:0;
 return {
  available:true,positionChanged:Boolean(season.position&&previousSeason.position&&season.position!==previousSeason.position),
  previousPosition:previousSeason.position||"Poste non renseigné",currentPosition:season.position||"Poste non renseigné",
  appearances:{current:ca,previous:pa,delta:ca-pa},
  participation:{current:cm>0?Math.round(rate(ca,cm)*100):null,previous:pm>0?Math.round(rate(pa,pm)*100):null,delta:cm>0&&pm>0?Math.round((rate(ca,cm)-rate(pa,pm))*100):null},
  starts:{current:cs,previous:ps,delta:cs-ps},
  goals:{current:cg,previous:pg,delta:cg-pg,rate:Math.round(rate(cg,ca)*100)/100,previousRate:Math.round(rate(pg,pa)*100)/100},
  assists:{current:cAs,previous:pAs,delta:cAs-pAs,rate:Math.round(rate(cAs,ca)*100)/100,previousRate:Math.round(rate(pAs,pa)*100)/100},
  rating:{current:n(season.rating),previous:n(previousSeason.rating),delta:Math.round((n(season.rating)-n(previousSeason.rating))*10)/10}
 };
}
window.getSeasonComparison=getSeasonComparison;
function renderIndividualAttributeComparison(season) {
  if (!season) return "";
  const before = season.attributesBefore || {};
  const after = season.attributesAfter || season.attributes || {};
  const keys = ["vision","composure","passing","control","technique","agility","pace"];
  const labels = {vision:"Vision du jeu",composure:"Concentration",passing:"Passes",control:"Contrôle",technique:"Technique",agility:"Coordination",pace:"Vitesse"};
  const measured = keys.filter(key => Number.isFinite(Number(before[key])) && Number.isFinite(Number(after[key]))).map(key => ({
    key,label:labels[key],start:Math.round(Number(before[key])/5*10)/10,end:Math.round(Number(after[key])/5*10)/10
  }));
  const rows = measured.map(item => {
    const delta = Math.round((item.end-item.start)*10)/10;
    return '<tr><td>'+item.label+'</td><td>'+item.start+'/20</td><td>'+item.end+'/20</td><td class="attribute-delta">'+(delta>0?'+':'')+delta+'</td></tr>';
  }).join("");
  if (!rows) return '<section class="event-card individual-attribute-report"><h3>Bilan sportif individuel</h3><p>Les relevés de début et de fin de saison ne sont pas tous deux disponibles pour cette carrière.</p></section>';
  const best = measured.slice().sort((a,b)=>b.end-a.end)[0];
  const weak = measured.slice().sort((a,b)=>a.end-b.end)[0];
  const years = String(season.year || "").match(/(\d{4})\D+(\d{4})/);
  const startLabel = years ? "Juin "+years[1] : "Début saison";
  const endLabel = years ? "Juin "+years[2] : "Fin saison";
  const profile = '<div class="individual-profile"><strong>Ton profil commence à se dessiner</strong><p>Ton point fort actuel est '+escapeHtml(best.label.toLowerCase())+' ('+best.end+'/20).</p><p><strong>Point faible :</strong> '+escapeHtml(weak.label.toLowerCase())+' ('+weak.end+'/20), un axe à travailler progressivement.</p></div>';
  return '<section class="event-card individual-attribute-report"><h3>2. Bilan sportif individuel</h3><p class="field-hint">Évaluations indicatives sur 20, calculées à partir des attributs enregistrés.</p><div class="table-wrap"><table><thead><tr><th>Compétence</th><th>'+startLabel+'</th><th>'+endLabel+'</th><th>Évolution</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+profile+'</section>';
}
window.renderIndividualAttributeComparison = renderIndividualAttributeComparison;

function renderCareerOpportunityPanel(career, season) {
  if (!career || !season) return "";
  const seasonNumber = Number(season.seasonNumber || career.seasonNumber || 0);
  const history = (career.recruitmentHistory || []).filter(item =>
    Number(item.seasonNumber || 0) === seasonNumber ||
    (item.seasonNumber == null && Number(item.age || -1) === Number(season.age || -2))
  );
  const observations = (career.scoutingObservations || []).filter(item => Number(item.seasonNumber || 0) === seasonNumber);
  const pending = career.interests || [];
  const labels = {observation:"Observation sans invitation", "follow-up":"Suivi par un recruteur", "trial-invitation":"Invitation à un essai", offer:"Offre concrète", signed:"Engagement confirmé", "trial-failed":"Essai non concluant", "trial-no-vacancy":"Essai encourageant, aucune place disponible", "invitation-declined":"Invitation refusée", "offer-declined":"Offre refusée"};
  const rows = [];
  if (season.endOfSeasonMarket?.stayAvailable !== false) rows.push('<tr><td>'+escapeHtml(season.clubName || career.currentClub?.name || "Club actuel")+'</td><td>Tu peux poursuivre dans ton club actuel</td></tr>');
  if (season.storyEvent?.id === "local-youth-football-day") {
    rows.push('<tr><td>'+escapeHtml(career.currentClub?.name || "Club actuel")+'</td><td>Journée locale de football · découverte d’une opposition différente, sans détection professionnelle</td></tr>');
  }
  if (season.storyEvent?.id === "local-club-follow-up") {
    rows.push('<tr><td>'+escapeHtml(career.currentClub?.name || "Club actuel")+'</td><td>Piste de progression locale évoquée par l’éducateur · aucun club contacté</td></tr>');
  }
  [...history,...observations].sort((a,b)=>String(a.recordedAt||"").localeCompare(String(b.recordedAt||""))).forEach(item => {
    const status = labels[item.stage] || labels[item.result] || item.result || item.stage || "Contact enregistré";
    rows.push('<tr><td>'+escapeHtml(item.clubName || "Club non précisé")+'</td><td>'+escapeHtml(status)+'</td></tr>');
  });
  pending.forEach(item => rows.push('<tr><td>'+escapeHtml(item.name || "Club intéressé")+'</td><td>'+ (item.directOffer ? "Offre directe à étudier" : "Invitation à un essai à étudier")+'</td></tr>'));
  const uniqueRows = [...new Set(rows)];
  const detail = observations.length
    ? "Une observation signifie qu’un club a suivi ton évolution, mais aucune invitation n’en découle automatiquement."
    : pending.length
      ? "Une invitation à un essai n’est pas une offre. Un essai ne garantit pas une place ni un contrat."
      : history.length
        ? "Chaque étape est affichée séparément : observation, invitation, essai, offre et engagement ne sont pas interchangeables."
        : season.storyEvent?.id === "local-club-follow-up"
          ? "Ton éducateur estime qu'un niveau supérieur pourrait te convenir. Aucun club n'a encore pris contact : une démarche réelle reste nécessaire."
          : "Aucun contact officiel n’est enregistré pour cette saison. Une journée locale ou un match observé ne constitue pas à lui seul une détection professionnelle.";
  return '<section class="event-card career-opportunity-panel"><h3>3. Les premières opportunités</h3><p>'+escapeHtml(detail)+'</p>' +
    (uniqueRows.length ? '<div class="table-wrap"><table><thead><tr><th>Club</th><th>Situation</th></tr></thead><tbody>'+uniqueRows.join("")+'</tbody></table></div>' : '<p>Aucun intérêt confirmé pour le moment. Continue à jouer et à progresser dans ton environnement actuel.</p>')+
    '<small>Les opportunités affichées proviennent uniquement des contacts et événements enregistrés dans ta carrière. Aucune détection ni offre n’est inventée.</small></section>';
}
window.renderCareerOpportunityPanel = renderCareerOpportunityPanel;

function renderDevelopmentReport(career, season = null, initial = false) {
  const keys = ["vision","composure","passing","control","technique","agility","pace"];
  const labels = {vision:"Vision du jeu",composure:"Concentration",passing:"Passes",control:"Contrôle du ballon",technique:"Technique",agility:"Coordination",pace:"Vitesse"};
  const attrs = career.player?.attributes || {};
  const scores = keys.map(key => ({key,label:labels[key],score:Math.round((Number(attrs[key] || 20) / 5) * 10) / 10}));
  const best = scores.slice().sort((a,b)=>b.score-a.score)[0];
  const weak = scores.slice().sort((a,b)=>a.score-b.score)[0];
  const profile = initial
    ? "Tu découvres encore le football. Certaines facilités apparaissent, mais tes gestes et tes décisions restent en construction."
    : season?.appearances
      ? "Ton profil évolue avec les entraînements et les situations vécues en match. Les points forts ne dispensent pas de travailler les bases."
      : "Tu as encore peu d'occasions de te mesurer en match. Les évaluations restent provisoires et devront être confirmées sur le terrain.";
  const title = initial ? "Ton premier bilan" : "Ton bilan de saison";
  const period = initial ? "Évaluation de départ — sur 20, indicative et non officielle." :
    `Bilan de la saison ${season?.year || career.year} — évaluation indicative sur 20.`;
  return `<section class="event-card development-report">
    <h3>${title}</h3><p class="field-hint">${period}</p>
    <div class="development-rating-list"><div class="development-rating-head"><strong>Qualité</strong><strong>Niveau</strong></div>
      ${scores.map(item=>`<div class="development-rating-row"><span>${item.label}</span><strong>${item.score}/20</strong></div>`).join("")}
    </div>
    <p class="development-profile"><strong>Ton profil :</strong> ${profile} ${best ? `Ton point fort actuel est ${best.label.toLowerCase()} ; ` : ""}${weak ? `tu peux notamment progresser en ${weak.label.toLowerCase()}.` : ""}</p>
    ${season ? (() => {
      const previousSeason=career.seasons.filter(item=>Number(item.seasonNumber||0)<Number(season.seasonNumber||0)).sort((a,b)=>Number(b.seasonNumber||0)-Number(a.seasonNumber||0))[0]||null;
      const comparison=getSeasonComparison(season,previousSeason);
      const delta=value=>value>0?"+"+value:String(value);
      return `<div class="season-observations season-comparison"><h4>Comparaison avec la saison précédente</h4>${comparison.available?`
        <p><strong>Temps de jeu :</strong> ${comparison.appearances.current} match(s), contre ${comparison.appearances.previous} (${delta(comparison.appearances.delta)}).</p>
        ${comparison.participation.current!==null&&comparison.participation.previous!==null?`<p><strong>Place dans l'équipe :</strong> ${comparison.participation.current}% des matchs, contre ${comparison.participation.previous}% (${delta(comparison.participation.delta)} points).</p>`:`<p><strong>Place dans l'équipe :</strong> comparaison indisponible, le nombre total de matchs n'est pas enregistré pour les deux saisons.</p>`}
        <p><strong>Titularisations :</strong> ${comparison.starts.current}, contre ${comparison.starts.previous} (${delta(comparison.starts.delta)}).</p>
        <p><strong>Production offensive :</strong> ${comparison.goals.current} but(s) et ${comparison.assists.current} passe(s), contre ${comparison.goals.previous} et ${comparison.assists.previous}. Par match joué : ${comparison.goals.rate} but et ${comparison.assists.rate} passe(s), contre ${comparison.goals.previousRate} et ${comparison.assists.previousRate}.</p>
        <p><strong>Évaluation :</strong> ${comparison.rating.current.toFixed(1)}, contre ${comparison.rating.previous.toFixed(1)} (${delta(comparison.rating.delta)}).</p>
        ${comparison.positionChanged?`<p><strong>Poste :</strong> ${escapeHtml(comparison.previousPosition)} → ${escapeHtml(comparison.currentPosition)}. Les statistiques doivent être interprétées en tenant compte de ce changement de rôle.</p>`: ""}
        <small>Une comparaison brute ne suffit pas à mesurer la progression : le poste, l'âge, le niveau de compétition et le contexte de l'équipe comptent aussi.</small>
      `:`<p>${escapeHtml("Cette saison constitue le premier bilan enregistré.")}</p>`}</div>`;
    })() : ""}
    ${season ? (() => { const review = buildSeasonReview(season, career); return `<div class="season-observations season-story-review"><h4>Lecture de ta saison</h4><p>${escapeHtml(review.summary)}</p><p><strong>Ce qui ressort :</strong> ${escapeHtml(review.strength)}.</p><p><strong>Le prochain chantier :</strong> ${escapeHtml(review.improvement)}</p><p>${escapeHtml(review.narrative)}</p></div>`; })() : ""}
    ${season ? (() => { const report=getSeasonDevelopmentSummary(season); return `<div class="season-development-impact"><h4>Travail et progression réels</h4><p><strong>Choix de développement :</strong> ${report.decisions.length ? report.decisions.map(item=>"Choix "+item.number+" : "+escapeHtml(item.title)).join(" · ") : "Aucun choix enregistré"}.</p><p><strong>Compétences améliorées par les choix d’entraînement :</strong> ${report.trainingGains.length ? report.trainingGains.map(escapeHtml).join(" · ") : "Aucun gain direct mesurable issu des choix d’entraînement cette saison."}</p><p><strong>Compétences influencées par ton comportement en compétition :</strong> ${report.competitionGains.length ? report.competitionGains.map(escapeHtml).join(" · ") : "Aucun gain direct mesurable issu de ce choix cette saison."}</p><p><strong>Apprentissage lié aux matchs :</strong> ${report.matchExperience.length ? report.matchExperience.map(escapeHtml).join(" · ") : "Aucun gain d’expérience de match mesurable."}</p><p><strong>Évolution totale enregistrée :</strong> ${report.totalGains.length ? report.totalGains.map(escapeHtml).join(" · ") : "Aucune hausse nette mesurable cette saison."}</p><small>Les progrès dépendent aussi de l’âge, du temps de jeu, de la régularité et de l’environnement d’entraînement. Un choix ne garantit pas une hausse immédiate.</small>${season.storyEvent ? `<p><strong>Événement marquant :</strong> ${escapeHtml(season.storyEvent.title)} — ${escapeHtml(season.storyEvent.text)}</p>` : ""}${season.event ? `<p class="season-event-narrative">${escapeHtml(season.event)}</p>` : ""}</div><div class="season-observations"><h4>Bilan sportif</h4><ul>
      <li>Assiduité : ${season.appearances ? "tu as participé à " + season.appearances + " rencontre(s)." : "aucune apparition en match cette saison."}</li>
      <li>Progression : ${season.rating >= 60 ? "des progrès visibles, à confirmer dans la durée." : season.rating >= 40 ? "une progression mesurée, avec des étapes encore à franchir." : "une saison difficile qui demande du travail et de la patience."}</li>
      <li>Difficulté : ${season.appearances < Math.max(1,(season.totalTeamMatches || 1)*.35) ? "le temps de jeu est resté limité." : "maintenir la régularité lorsque le rythme augmente."}</li>
      <li>Point fort : ${best ? best.label.toLowerCase() : "l'investissement au quotidien"}.</li>
      <li>Point à travailler : ${weak ? weak.label.toLowerCase() : "la constance"}.</li>
    </ul></div>`; })() : ""}
  </section>`;
}

function firstSeasonIntroScreen(careerId) {
  const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
  if (!career) return homeScreen();
  activeCareerId = careerId;
  app.innerHTML = `
    <section class="screen">
      ${topbar("Début de saison")}
      <p class="eyebrow">Saison ${career.seasonNumber} · ${career.age} ans</p>
      <h2 class="section-title">${escapeHtml(career.currentClub.name)}</h2>
      <p class="subtitle">${escapeHtml(career.currentClub.city)} · ${escapeHtml(career.currentClub.level)}</p>
      ${career.age >= 16 ? `<p class="club-competition-meta">Niveau du club : ${escapeHtml(getSeniorCompetitionLabel(career.currentClub))} · Catégorie du joueur : ${escapeHtml(getClubCompetitionDisplay(career.currentClub, career.age).split("Ta catégorie : ")[1] || "Seniors")}</p>` : ""}
      ${renderCareerChapter(career)}
      ${renderCareerAtmosphere(career)}
      <div class="event-card compact-intro">
        <strong>${escapeHtml(career.player.firstName)} ${escapeHtml(career.player.lastName)}</strong>
        <p>${escapeHtml(career.player.position)} · ${escapeHtml(career.player.nationality)}</p>
        <p>Deux décisions vont orienter ta saison. Le temps de jeu et le travail feront le reste.</p>
      </div>
      ${renderDevelopmentReport(career, null, true)}
      <div class="event-card development-objective-summary"><strong>Ton objectif de développement</strong><p>${escapeHtml(getDevelopmentObjectiveLabel(career.developmentObjective))}</p><small>${escapeHtml(getDevelopmentObjectiveDescription(career.developmentObjective))}</small></div>
      <details class="career-details">
        <summary>Voir mes qualités</summary>
        ${renderAttributePanel(career)}
      </details>
      <button class="primary-button" data-action="dialogue" data-index="0">Commencer la saison</button>
    </section>
  `;
}
function getPositionAdvice(career) {
  if (!career?.player?.attributes || !career.player.position) return null;
  const age = Number(career.age || 0);
  if (age < 9) return null;
  if (age - Number(career.player.lastPositionProposalAge ?? -10) < 2) return null;
  const a = career.player.attributes;
  const qualities = career.player.qualities || [];
  const trait = name => qualities.includes(name) ? 4 : 0;
  const scores = {
    "Attaquant": a.finishing * 0.38 + a.pace * 0.22 + a.technique * 0.16 + a.control * 0.12 + a.vision * 0.06 + a.power * 0.06 + trait("Rapide") + trait("Explosif") + trait("Finition") + trait("Sens du placement") + trait("Dribbleur") + trait("Jeu de tête"),
    "Milieu": a.passing * 0.26 + a.vision * 0.26 + a.control * 0.16 + a.stamina * 0.12 + a.technique * 0.12 + a.defending * 0.08 + trait("Intelligent") + trait("Observateur") + trait("Qualité de passe") + trait("Vision du jeu") + trait("Polyvalent"),
    "Défenseur": a.defending * 0.36 + a.power * 0.18 + a.stamina * 0.16 + a.vision * 0.10 + a.control * 0.08 + a.pace * 0.06 + a.technique * 0.06 + trait("Puissant") + trait("Jeu de tête") + trait("Sens du placement") + trait("Leadership")
  };
  const current = career.player.position;
  if (!Object.prototype.hasOwnProperty.call(scores, current)) return null;
  const alternatives = Object.entries(scores)
    .filter(([position]) => position !== current)
    .sort((left, right) => right[1] - left[1]);
  const [recommended, score] = alternatives[0] || [];
  if (!recommended || score < scores[current] + 6) return null;
  const reasons = {
    "Attaquant": "ta finition, ta vitesse et ta technique offensive",
    "Milieu": "ta qualité de passe, ta vision et ton contrôle",
    "Défenseur": "ta défense, ta puissance et ton endurance"
  };
  return { position: recommended, reason: reasons[recommended], scoreGap: Math.round(score - scores[current]) };
}

function getAdaptiveTrainingChoices(career, baseChoices = []) {
  const age = Number(career?.age || 5);
  const position = career?.player?.position || "Milieu";
  const objective = career?.developmentObjective || career?.player?.developmentObjective || "progress";
  const weights = getPositionAttributeWeights(position) || {};
  const weakest = Object.keys(weights).sort((a,b) =>
    Number(career?.player?.attributes?.[a] || 0) - Number(career?.player?.attributes?.[b] || 0)
  )[0] || (position === "Gardien" ? "positioning" : position === "Défenseur" ? "defending" : position === "Attaquant" ? "finishing" : "passing");
  const labels = {control:"contrôle du ballon",technique:"technique",passing:"qualité de passe",pace:"vitesse",power:"puissance",stamina:"endurance",finishing:"finition",defending:"défense",vision:"vision du jeu",acceleration:"accélération",agility:"agilité",dribbling:"dribble",aerial:"jeu aérien",positioning:"placement",composure:"sang-froid",reflexes:"réflexes",handling:"prises de balle",diving:"détente",kicking:"jeu au pied",command:"communication"};
  const ageGuidance = age <= 7
    ? "À cet âge, privilégie les jeux courts, la coordination et les contacts fréquents avec le ballon."
    : age <= 11
      ? "À cet âge, travaille les bases techniques et la prise d'information dans des situations variées."
      : age <= 15
        ? "À cet âge, apprends à exécuter les gestes justes quand le rythme et la concurrence augmentent."
        : "À ce stade, adapte l'intensité, la récupération et les exigences tactiques au football adulte.";
  const roleSkill = position === "Gardien" ? "reflexes"
    : position === "Défenseur" ? "defending"
      : position === "Attaquant" ? "finishing" : "vision";
  const choices = (baseChoices || []).slice(0,3).map((choice,index) => ({
    ...choice, skills:{...(choice.skills || {})}, impact:{...(choice.impact || {})}
  }));
  if (choices[0]) {
    choices[0].detail = (choices[0].detail || "") + " " + ageGuidance;
    if (age <= 7) choices[0].skills.agility = Number(choices[0].skills.agility || 0) + .12;
    else if (age >= 16) choices[0].skills.composure = Number(choices[0].skills.composure || 0) + .12;
  }
  if (choices[1]) {
    const roleLabel = position === "Gardien" ? "spécifique au poste de gardien"
      : position === "Défenseur" ? "adapté au rôle défensif"
        : position === "Attaquant" ? "orienté vers le jeu offensif" : "adapté au jeu du milieu";
    choices[1].detail = (choices[1].detail || "") + " Le contenu est " + roleLabel + ".";
    choices[1].skills[roleSkill] = Number(choices[1].skills[roleSkill] || 0) + .12;
  }
  if (choices[2]) {
    choices[2].detail = (choices[2].detail || "") + " Point de vigilance individuel : " + (labels[weakest] || weakest) + ".";
    choices[2].skills[weakest] = Number(choices[2].skills[weakest] || 0) + .18;
  }
  if (choices[2]) {
    if (objective === "playing-time") {
      choices[2].title += " · priorité à la disponibilité";
      choices[2].detail = (choices[2].detail || "") + " Ton objectif donne la priorité à la récupération et à la capacité d'enchaîner les matchs.";
      choices[2].skills.stamina = Number(choices[2].skills.stamina || 0) + .2;
      choices[2].impact.playingTime = Number(choices[2].impact.playingTime || 0) + 1;
      choices[2].impact.recovery = Number(choices[2].impact.recovery || 0) + 1;
      choices[2].impact.fatigue = Number(choices[2].impact.fatigue || 0) - .5;
    } else if (objective === "competition") {
      choices[2].title += " · exigence renforcée";
      choices[2].detail = (choices[2].detail || "") + " Ton objectif t'expose à un travail plus exigeant, avec une charge et une concurrence plus fortes.";
      choices[2].skills[roleSkill] = Number(choices[2].skills[roleSkill] || 0) + .2;
      choices[2].skills.composure = Number(choices[2].skills.composure || 0) + .15;
      choices[2].impact.training = Number(choices[2].impact.training || 0) + .5;
      choices[2].impact.exposure = Number(choices[2].impact.exposure || 0) + .4;
      choices[2].impact.fatigue = Number(choices[2].impact.fatigue || 0) + .4;
    } else {
      choices[2].title += " · travail individualisé";
      choices[2].detail = (choices[2].detail || "") + " Ton objectif privilégie un travail régulier sur ton point faible : " + (labels[weakest] || weakest) + ".";
      choices[2].skills[weakest] = Number(choices[2].skills[weakest] || 0) + .35;
      choices[2].impact.training = Number(choices[2].impact.training || 0) + .5;
    }
  }
  return choices;
}
window.getAdaptiveTrainingChoices = getAdaptiveTrainingChoices;

function getNonRepeatingTrainingChoices(career, choiceGroups = [], supplements = []) {
 const season=Math.max(1,Number(career?.seasonNumber||1));
 const recentIds=new Set((career?.decisions||[]).filter(item=>item.index===0&&season-Number(item.seasonNumber||0)<=4).map(item=>item.choiceId).filter(Boolean));
 const seenIds=new Set();
 const pool=[...(choiceGroups||[]).flat(),...(supplements||[])].filter(choice=>{if(!choice?.id||recentIds.has(choice.id)||seenIds.has(choice.id))return false;seenIds.add(choice.id);return true;}).map(choice=>({...choice,skills:{...(choice.skills||{})},impact:{...(choice.impact||{})}}));
 const preferredIds=new Set((choiceGroups?.[0]||[]).map(choice=>choice.id));
 const weights=getPositionAttributeWeights(career?.player?.position||'Milieu')||{},attributes=career?.player?.attributes||{};
 const score=choice=>{const skills=Object.keys(choice.skills||{});const need=skills.reduce((sum,key)=>sum+Number(weights[key]||0)*Math.max(0,75-Number(attributes[key]||25)),0);const rotation=((season*17+[...choice.id].reduce((sum,char)=>sum+char.charCodeAt(0),0))%23)/100;return (preferredIds.has(choice.id)?1000:0)+need+Math.min(.12,skills.length*.025)+rotation;};
 const selected=[],remaining=pool.slice();
 const seasonalAnchorIndex=season===1?1:season===2?2:season===3?3:0;
 const seasonalAnchor=choiceGroups?.[0]?.[seasonalAnchorIndex];
 if(seasonalAnchor&&!recentIds.has(seasonalAnchor.id)){const anchorIndex=remaining.findIndex(item=>item.id===seasonalAnchor.id);if(anchorIndex>=0)selected.push(remaining.splice(anchorIndex,1)[0]);}
 while(selected.length<4&&remaining.length){const ranked=remaining.map(choice=>({choice,score:score(choice)})).sort((a,b)=>b.score-a.score);const next=ranked.find(item=>selected.every(existing=>Object.keys(item.choice.skills||{}).filter(key=>Object.prototype.hasOwnProperty.call(existing.skills||{},key)).length<2))||ranked[0];selected.push(next.choice);remaining.splice(remaining.findIndex(item=>item.id===next.choice.id),1);}
 return selected;
}
window.getNonRepeatingTrainingChoices=getNonRepeatingTrainingChoices;
function decisionTemplates(age, career = null) {
  const season = Math.max(1, Number(career?.seasonNumber || 1));
  const position = career?.player?.position || "Milieu";
  const trainingSets = [
    [
      {id:"train-control",title:"Soigner mon premier contrôle",detail:"Enchaîner contrôle orienté et passe, sans aller trop vite.",skills:{control:1,passing:.2},impact:{training:1,fatigue:.3}},
      {id:"train-dribble",title:"Oser provoquer en un contre un",detail:"Protéger le ballon, changer de direction et choisir le bon moment.",skills:{dribbling:.8,agility:.25,technique:.25},impact:{training:1,fatigue:.8}},
      {id:"train-pass",title:"Jouer plus juste avec mes partenaires",detail:"Travailler les passes courtes et la prise d'information.",skills:{passing:.75,vision:.65},impact:{awareness:1,training:1}},
      {id:"train-games",title:"Multiplier les jeux avec ballon",detail:"Privilégier les petits jeux et les décisions plutôt que le physique.",skills:{technique:.55,control:.55,vision:.25},impact:{training:1,fatigue:-.5}}
    ],
    [
      {id:"train-finish",title:"Mieux terminer mes actions",detail:"Choisir entre frappe, conduite et passe dans la zone de finition.",skills:{finishing:.9,control:.25},impact:{training:1,fatigue:.6}},
      {id:"train-vision",title:"Lever davantage la tête",detail:"Repérer les partenaires et les espaces avant de recevoir.",skills:{vision:.9,passing:.4},impact:{awareness:1,training:1}},
      {id:"train-defend",title:"Apprendre à défendre en avançant",detail:"Travailler le placement et le bon timing pour récupérer le ballon.",skills:{defending:.55,positioning:.45,stamina:.25},impact:{training:1,fatigue:.6}},
      {id:"train-weak-foot",title:"Utiliser davantage mon mauvais pied",detail:"Répéter des gestes simples des deux pieds.",skills:{control:.5,passing:.45,technique:.35},impact:{training:1,fatigue:.4}}
    ],
    [
      {id:"train-pace",title:"Travailler mes démarrages",detail:"Améliorer les premiers mètres avec une charge adaptée à l'âge.",skills:{pace:.55,acceleration:.65},impact:{training:1,fatigue:.8}},
      {id:"train-stamina",title:"Mieux répéter les efforts",detail:"Développer progressivement l'endurance par des jeux adaptés.",skills:{stamina:.75},impact:{recovery:1,fatigue:.2}},
      {id:"train-balance",title:"Mieux résister dans les duels",detail:"Travailler l'équilibre et la protection du ballon, sans musculation précoce.",skills:{power:.45,agility:.5,control:.2},impact:{strength:1,fatigue:.5}},
      {id:"train-recovery",title:"Mieux récupérer entre les séances",detail:"Écouter les consignes et arriver plus frais aux rencontres.",skills:{stamina:.35},impact:{recovery:2,fatigue:-1}}
    ],
    [
      {id:"train-role",title:"Approfondir mon rôle de "+position.toLowerCase(),detail:"Travailler les déplacements et les gestes utiles à mon poste.",skills:{vision:.35,positioning:.35,control:.25,...(position==="Défenseur"?{defending:.55,aerial:.25}:position==="Attaquant"?{finishing:.55,dribbling:.25}:{passing:.55,composure:.2})},impact:{training:1,awareness:1}},
      {id:"train-versatile",title:"Découvrir d'autres situations de jeu",detail:"Essayer des exercices à plusieurs postes pour comprendre les déplacements.",skills:{vision:.6,control:.35},impact:{awareness:1,confidence:.25}},
      {id:"train-composure",title:"Garder mon calme sous pression",detail:"Prendre de bonnes décisions quand un adversaire arrive.",skills:{control:.35,composure:.55,vision:.25},impact:{confidence:.5,training:1}},
      {id:"train-coordination",title:"Améliorer ma coordination",detail:"Enchaîner appuis, changements de direction et gestes techniques.",skills:{technique:.65,pace:.25},impact:{training:1,fatigue:.4}}
    ]
  ];
 const supplementalTraining=[
 {id:'train-scan-before-receive',title:'Prendre l’information avant de recevoir',detail:'Regarder autour de soi avant la passe et orienter le premier contrôle.',skills:{vision:.55,control:.45,composure:.2},impact:{awareness:1,training:.5}},
 {id:'train-first-touch-space',title:'Orienter mon contrôle vers l’espace libre',detail:'Utiliser le premier contact pour sortir de la pression et préparer l’action suivante.',skills:{control:.7,technique:.35,agility:.2},impact:{training:1,fatigue:.25}},
 {id:'train-switch-play',title:'Changer le côté du jeu',detail:'Identifier le côté libre et ajuster la qualité des transmissions longues.',skills:{passing:.65,vision:.5,kicking:.25},impact:{awareness:.8,training:.5}},
 {id:'train-defensive-transition',title:'Réagir dès la perte du ballon',detail:'Se replacer rapidement et fermer la première solution adverse.',skills:{defending:.55,positioning:.45,stamina:.2},impact:{training:.7,fatigue:.35}},
 {id:'train-timing-runs',title:'Mieux choisir le moment de mes appels',detail:'Varier les courses et partir au bon moment plutôt que courir systématiquement.',skills:{positioning:.6,acceleration:.35,vision:.2},impact:{awareness:.7,training:.5}},
 {id:'train-finishing-variety',title:'Varier mes gestes dans la surface',detail:'Travailler les frappes placées, les reprises et les choix face au gardien.',skills:{finishing:.7,composure:.35,control:.2},impact:{training:1,fatigue:.4}},
 {id:'train-press-resistance',title:'Conserver le ballon sous pression',detail:'Protéger la balle, jouer en appui et ressortir sans précipitation.',skills:{control:.55,passing:.4,power:.2},impact:{confidence:.4,training:.6}},
 {id:'train-support-angle',title:'Proposer de meilleurs angles de soutien',detail:'Se rendre disponible après la passe et offrir une solution au porteur.',skills:{vision:.5,stamina:.3,passing:.3},impact:{awareness:.8,training:.4}},
 {id:'train-aerial-timing',title:'Améliorer mon timing dans le jeu aérien',detail:'Lire la trajectoire et choisir le moment du saut sans rechercher le contact inutile.',skills:{aerial:.65,positioning:.3,power:.2},impact:{training:.7,fatigue:.3}},
 {id:'train-combination-play',title:'Enchaîner les passes à deux',detail:'Travailler les remises, les appels courts et les déplacements après transmission.',skills:{passing:.55,control:.4,technique:.25},impact:{awareness:.7,training:.5}},
 {id:'train-change-of-rhythm',title:'Changer de rythme avec le ballon',detail:'Alterner conduite, accélération et temporisation selon l’adversaire.',skills:{dribbling:.45,agility:.4,acceleration:.3},impact:{training:.8,fatigue:.45}},
 {id:'train-set-piece-delivery',title:'Travailler la précision sur coups de pied arrêtés',detail:'Répéter les centres, les passes arrêtées et les trajectoires adaptées.',skills:{kicking:.55,passing:.35,vision:.2},impact:{training:.6,awareness:.5}}
 ];
  const trainingTitles=["Ce que je veux améliorer","Le travail de la semaine","Un point à développer","Mon prochain cap"];
  const training={version:5,title:trainingTitles[(season-1)%4],choices:getAdaptiveTrainingChoices(career,getNonRepeatingTrainingChoices(career,[trainingSets[(season-1)%4],...trainingSets.filter((_,index)=>index!==(season-1)%4)],supplementalTraining))};
  if (position === "Gardien") {
    const goalkeeperTrainingSets = [
      [
        {id:"keeper-reflexes",title:"Travailler mes réflexes sur les tirs rapprochés",detail:"Enchaîner des réactions courtes sans multiplier les plongeons inutiles.",skills:{reflexes:.8,agility:.25},impact:{training:1,fatigue:.45}},
        {id:"keeper-handling",title:"Sécuriser mes prises de balle",detail:"Fixer le ballon et apprendre à choisir entre capter et repousser.",skills:{handling:.8,composure:.2},impact:{training:1,confidence:.3}},
        {id:"keeper-footwork",title:"Améliorer mes déplacements dans le but",detail:"Ajuster mes appuis avant la frappe et rester équilibré.",skills:{positioning:.55,agility:.45},impact:{training:1,fatigue:.35}},
        {id:"keeper-distribution",title:"Soigner mon jeu au pied",detail:"Travailler les relances courtes et les dégagements adaptés à la situation.",skills:{kicking:.65,passing:.35,vision:.2},impact:{training:1,awareness:.5}}
      ],
      [
        {id:"keeper-diving",title:"Gagner en qualité sur mes plongeons",detail:"Travailler les impulsions et la coordination sans négliger la sécurité.",skills:{diving:.8,agility:.25},impact:{training:1,fatigue:.6}},
        {id:"keeper-command",title:"Mieux communiquer avec ma défense",detail:"Annoncer les sorties et organiser le placement sur les phases arrêtées.",skills:{command:.7,positioning:.3},impact:{awareness:1,confidence:.35}},
        {id:"keeper-handling",title:"Mieux bloquer les ballons difficiles",detail:"Travailler les prises de balle et les secondes interventions.",skills:{handling:.75,reflexes:.25},impact:{training:1,confidence:.25}},
        {id:"keeper-distribution",title:"Varier mes relances",detail:"Choisir entre jeu court, passe longue et dégagement selon le pressing.",skills:{kicking:.55,vision:.35,passing:.3},impact:{training:1,awareness:.5}}
      ],
      [
        {id:"keeper-positioning",title:"Améliorer mon placement",detail:"Lire l'angle de tir et me replacer avant que l'adversaire frappe.",skills:{positioning:.75,vision:.3},impact:{training:1,awareness:.5}},
        {id:"keeper-reflexes",title:"Réagir plus vite sur ma ligne",detail:"Travailler les premiers appuis et les réactions après déviation.",skills:{reflexes:.75,agility:.3},impact:{training:1,fatigue:.4}},
        {id:"keeper-command",title:"Prendre davantage d'informations",detail:"Communiquer tôt et guider les partenaires sans multiplier les consignes.",skills:{command:.65,vision:.3},impact:{confidence:.35,awareness:.5}},
        {id:"keeper-diving",title:"Mieux gérer les ballons aériens",detail:"Coordonner impulsion, timing et décision de sortie.",skills:{diving:.5,handling:.35,power:.2},impact:{training:1,fatigue:.45}}
      ],
      [
        {id:"keeper-composure",title:"Rester lucide après une erreur",detail:"Reprendre ses repères et choisir la solution simple sous pression.",skills:{composure:.65,handling:.25},impact:{confidence:.5,training:1}},
        {id:"keeper-footwork",title:"Être prêt avant la frappe",detail:"Répéter les petits ajustements qui facilitent l'intervention.",skills:{positioning:.45,agility:.4,reflexes:.2},impact:{training:1,fatigue:.3}},
        {id:"keeper-distribution",title:"Participer à la première relance",detail:"Offrir une solution aux défenseurs et jouer juste sous pression.",skills:{kicking:.55,passing:.35,vision:.2},impact:{awareness:1,training:1}},
        {id:"keeper-handling",title:"Travailler mes sorties",detail:"Décider plus tôt de capter, boxer ou rester sur ma ligne.",skills:{handling:.55,command:.3,diving:.2},impact:{training:1,confidence:.25}}
      ]
    ];
    training.title = ["Les bases du poste","Sécuriser mes interventions","Lire le jeu","Gagner en maîtrise"][(season-1)%4];
    const goalkeeperSupplement=[
      {id:'keeper-cross-claim',title:'Mieux lire les centres',detail:'Prendre l’information tôt et décider de sortir ou de rester sur sa ligne.',skills:{handling:.5,positioning:.4,command:.3},impact:{awareness:.8,confidence:.3}},
      {id:'keeper-rebound-control',title:'Gérer les deuxièmes ballons',detail:'Se replacer après une première parade et sécuriser la zone proche.',skills:{reflexes:.5,handling:.45,agility:.25},impact:{training:.8,fatigue:.3}},
      {id:'keeper-angle-reduction',title:'Réduire l’angle avant la frappe',detail:'Ajuster sa position en fonction du porteur et de la profondeur.',skills:{positioning:.65,vision:.3,agility:.2},impact:{awareness:.7,training:.4}},
      {id:'keeper-one-on-one',title:'Gérer les face-à-face',detail:'Rester équilibré, retarder l’attaquant et choisir le bon moment pour intervenir.',skills:{composure:.4,reflexes:.4,diving:.3},impact:{training:.8,confidence:.25}},
      {id:'keeper-communication',title:'Donner des consignes plus précoces',detail:'Annoncer les informations utiles avant que la situation ne devienne urgente.',skills:{command:.6,vision:.3,composure:.2},impact:{awareness:.9,confidence:.2}},
      {id:'keeper-short-build',title:'Construire court depuis la surface',detail:'Offrir une ligne de passe et jouer proprement malgré le pressing.',skills:{kicking:.45,passing:.4,control:.25},impact:{training:.6,awareness:.6}},
      {id:'keeper-set-position',title:'Stabiliser mes appuis avant l’action',detail:'Trouver une position équilibrée avant les frappes et les centres.',skills:{agility:.4,positioning:.45,reflexes:.25},impact:{training:.7,fatigue:.25}},
      {id:'keeper-high-ball',title:'Sécuriser les sorties aériennes',detail:'Lire la trajectoire, protéger sa zone et choisir le bon geste.',skills:{handling:.5,diving:.4,command:.25},impact:{training:.7,confidence:.25}}
    ];
    training.choices=getAdaptiveTrainingChoices(career,getNonRepeatingTrainingChoices(career,[goalkeeperTrainingSets[(season-1)%4],...goalkeeperTrainingSets.filter((_,index)=>index!==(season-1)%4)],goalkeeperSupplement));
  }
  const goals=age<=10?2:age<=14?4:6, assists=age<=10?1:age<=14?3:4;

  const previousSeason = career?.seasons?.slice(-1)[0] || null;
  const previousChoiceIds = (career?.decisions || []).filter(item => item.index === 1).slice(-2).map(item => item.choiceId).filter(Boolean);
  const participation = previousSeason ? Number(previousSeason.appearances || 0) / Math.max(1, Number(previousSeason.totalTeamMatches || 0)) : null;
  const startsShare = previousSeason ? Number(previousSeason.starts || 0) / Math.max(1, Number(previousSeason.appearances || 0)) : null;
  const lowMinutes = participation !== null && participation < 0.35;
  const strongSeason = participation !== null && participation >= 0.7 && Number(previousSeason.rating || 0) >= 60;
  const recovering = Boolean(previousSeason?.injury);
  const choicesPool = [
    {id:"second-role-minutes",title:"Gagner une place dans la rotation",detail:"Demander un retour précis au coach et travailler les points qui limitent ton temps de jeu.",target:{type:"starts",value:0.5,label:"être titulaire dans au moins la moitié de tes apparitions"},impact:{playingTime:1,training:.5,confidence:.25}},
    {id:"second-consistency",title:"Enchaîner des prestations régulières",detail:"Privilégier les choix simples et répéter les efforts utiles à l'équipe.",impact:{confidence:.7,awareness:.6,recovery:.4,fatigue:-.35},skills:{composure:.3}},
    {id:"second-team-defence",title:"Devenir plus utile sans ballon",detail:"Mieux fermer les espaces et participer au replacement collectif.",impact:{awareness:.7,training:.35,fatigue:.35},skills:{defending:.45,stamina:.3,positioning:.3}},
    {id:"second-build-up",title:"Participer davantage à la construction",detail:"Proposer des solutions, jouer vers l'avant et accélérer au bon moment.",impact:{awareness:.8,confidence:.2},skills:{passing:.45,vision:.45,control:.2}},
    {id:"second-leadership",title:"Prendre la parole sur le terrain",detail:"Communiquer plus tôt et aider les partenaires à garder leur organisation.",impact:{confidence:.65,awareness:.6},skills:{command:.35,composure:.25}},
    {id:"second-duels",title:"Mieux répondre aux duels",detail:"Travailler le placement, l'équilibre et le bon timing plutôt que chercher le contact.",impact:{training:.5,fatigue:.4},skills:{power:.3,defending:.35,agility:.25}},
    {id:"second-final-pass",title:"Faire davantage de différences dans la dernière passe",detail:"Lever la tête avant de recevoir et mieux choisir le moment de servir un partenaire.",target:{type:"assists",value:assists,label:assists+" passe(s) décisive(s)"},impact:{awareness:.7,confidence:.25},skills:{vision:.45,passing:.35}},
    {id:"second-finishing",title:"Être plus efficace dans les zones décisives",detail:"Mieux choisir entre frappe, conduite et passe à proximité du but.",target:{type:"goals",value:goals,label:goals+" but(s)"},impact:{training:.5,confidence:.25},skills:{finishing:.5,composure:.2}},
    {id:"second-versatility",title:"Accepter un rôle différent si l'équipe en a besoin",detail:"Découvrir une autre fonction sans abandonner les repères de ton poste.",impact:{awareness:.8,confidence:.2},skills:{vision:.35,control:.25}},
    {id:"second-recovery",title:"Mieux gérer mon énergie sur la saison",detail:"Adapter les efforts, écouter les signaux de fatigue et privilégier la disponibilité.",impact:{recovery:1.2,fatigue:-.8,confidence:.15},skills:{stamina:.25}},
    {id:"second-pressure",title:"Mieux réagir après une erreur",detail:"Rester dans le match, retrouver une solution simple et ne pas se cacher.",impact:{confidence:.8,training:.25},skills:{composure:.45,control:.2}},
    {id:"second-next-level",title:"Me préparer à une concurrence plus forte",detail:"Élever mes exigences à l'entraînement avant d'envisager un nouveau palier.",request:"higher-level",impact:{exposure:1,training:.5,fatigue:.25}}
  ];
  let eligibleChoices = choicesPool.filter(choice => {
    if (previousChoiceIds.includes(choice.id)) return false;
    if (choice.id === "second-finishing") return position === "Attaquant" || (position === "Milieu" && age >= 12);
    if (choice.id === "second-final-pass") return position !== "Gardien" && age >= 9;
    if (choice.id === "second-next-level") return age >= 14 && strongSeason;
    if (choice.id === "second-role-minutes") return age >= 10 && (lowMinutes || !previousSeason || startsShare < .65);
    if (choice.id === "second-recovery") return age >= 12 || recovering;
    return true;
  });
  if (position === "Gardien") {
    eligibleChoices = eligibleChoices.filter(choice => !["second-finishing","second-final-pass","second-duels"].includes(choice.id));
    eligibleChoices.push(
      {id:"second-keeper-command",title:"Mieux organiser ma défense",detail:"Annoncer les informations tôt et coordonner les placements sur les centres.",impact:{awareness:.8,confidence:.3},skills:{command:.55,positioning:.25}},
      {id:"second-keeper-distribution",title:"Devenir un premier relanceur fiable",detail:"Choisir la relance courte ou longue selon le pressing adverse.",impact:{training:.4,awareness:.6},skills:{kicking:.5,passing:.25,vision:.25}}
    );
  }
  if (lowMinutes) eligibleChoices.push({id:"second-patience",title:"Consolider mes bases avant de réclamer plus",detail:"Accepter un rôle limité pour progresser et répondre aux attentes du staff.",impact:{recovery:.7,confidence:.45,training:.4},skills:{control:.25,composure:.25}});
  if (recovering) eligibleChoices.push({id:"second-return-injury",title:"Reprendre progressivement après ma blessure",detail:"Privilégier la disponibilité et retrouver les sensations sans précipiter le retour.",impact:{recovery:1.1,fatigue:-.9,confidence:.2},skills:{stamina:.2,composure:.2}});
  if (strongSeason && age >= 14) eligibleChoices.push({id:"second-confirm-form",title:"Confirmer ma bonne saison",detail:"Ne pas me satisfaire de mes progrès et maintenir le même niveau d'exigence.",impact:{training:.7,confidence:.45,exposure:.35},skills:{composure:.25,vision:.2}});
  const advice=getPositionAdvice(career);
  if(advice && season%2===0 && age>=12 && !previousChoiceIds.includes("accept-position-change")){
    eligibleChoices.push({id:"accept-position-change",title:"Tester le poste de "+advice.position,detail:"Le coach propose un essai sur quelques séances.",position:advice.position,positionReason:advice.reason,impact:{confidence:.25,awareness:.2}});
  }
    const uniqueChoices=eligibleChoices.filter((choice,index,list)=>list.findIndex(item=>item.id===choice.id)===index);
  // Idée 1 : les décisions doivent répondre au parcours réel du protagoniste,
  // pas seulement sortir d'un tirage aléatoire.
  const readiness = getPlayerReadinessProfile(career);
  const weakestDimension = [
    {key:"technical",value:Number(readiness.technical||0),skills:["control","technique","dribbling"]},
    {key:"decisions",value:Number(readiness.decisions||0),skills:["vision","passing","positioning","composure"]},
    {key:"tactical",value:Number(readiness.tactical||0),skills:position==="Défenseur"?["defending","positioning","vision","aerial"]:position==="Attaquant"?["positioning","vision","composure","acceleration"]:["vision","positioning","passing","stamina"]}
  ].sort((a,b)=>a.value-b.value)[0];
  const choicePriority = choice => {
    const skills = Object.keys(choice.skills||{});
    let score = skills.reduce((sum,key)=>sum+(weakestDimension.skills.includes(key)?1.35:0),0);
    if (lowMinutes && ["second-role-minutes","second-patience","second-recovery"].includes(choice.id)) score += 2.2;
    if (recovering && ["second-return-injury","second-recovery","second-patience"].includes(choice.id)) score += 2.5;
    if (strongSeason && ["second-confirm-form","second-next-level"].includes(choice.id)) score += 1.4;
    if (previousSeason && Number(previousSeason.goals||0) < Math.max(1,goals-1) && skills.includes("finishing")) score += position==="Attaquant"?1.5:.5;
    if (previousSeason && Number(previousSeason.assists||0) < Math.max(1,assists-1) && (skills.includes("vision")||skills.includes("passing"))) score += .8;
    if (choice.target && choice.target.type==="starts" && lowMinutes) score += 1;
    return score + Math.random()*.45;
  };
  // La seconde décision complète la première : éviter de proposer deux fois
  // le même axe de progression au cours d'une saison.
  const firstDecision = (career?.decisions || []).find(item =>
    item.seasonNumber === season && item.index === 0
  );
  const firstSkills = new Set(Object.keys(firstDecision?.skills || {}));
  const distinctChoices = uniqueChoices.filter(choice => {
    const overlap = Object.keys(choice.skills || {}).filter(skill => firstSkills.has(skill)).length;
    return overlap < 2;
  });
  const candidateChoices = distinctChoices.length >= 4 ? distinctChoices : uniqueChoices;
  const rankedChoices=candidateChoices.map(choice=>({choice,score:choicePriority(choice)})).sort((a,b)=>b.score-a.score);
  const choices=rankedChoices.slice(0,3).map(item=>item.choice);
  const firstChoiceId = firstDecision?.choiceId || "";
  const firstWasTechnical = firstChoiceId.startsWith("train-") || firstChoiceId.startsWith("keeper-");
  const secondTitle = recovering ? "Comment gérer mon retour ?" :
    lowMinutes ? "Comment retrouver du temps de jeu ?" :
    strongSeason ? "Comment confirmer mes progrès ?" :
    firstWasTechnical ? "Quel autre défi relever cette saison ?" :
    season % 3 === 0 ? "Quelle dimension de mon jeu faire évoluer ?" :
    "Quel rôle veux-tu prendre cette saison ?";
  return [training,{version:6,title:secondTitle,choices}];
}
function getSeasonDecisionSet(career) {
  const key = String(career.seasonNumber);
  if (!career.decisionSets[key]) {
    career.decisionSets[key] = decisionTemplates(career.age, career);
    saveState();
  }
  const firstDecisionAlreadyMade = career.decisions.some(item =>
    item.seasonNumber === career.seasonNumber && item.index === 0
  );
  if (!firstDecisionAlreadyMade && career.decisionSets[key][0]?.version !== 5) {
    career.decisionSets[key][0] = { ...decisionTemplates(career.age, career)[0], version: 5 };
    saveState();
  }
  const secondDecisionAlreadyMade = career.decisions.some(item =>
    item.seasonNumber === career.seasonNumber && item.index === 1
  );
  const firstDecisionAlreadyMadeForSeason = career.decisions.some(item =>
    item.seasonNumber === career.seasonNumber && item.index === 0
  );
  if (!secondDecisionAlreadyMade && (
    career.decisionSets[key][1]?.version !== 6 ||
    (firstDecisionAlreadyMadeForSeason && !career.decisionSets[key][1]?.basedOnFirstChoice)
  )) {
    career.decisionSets[key][1] = {
      ...decisionTemplates(career.age, career)[1],
      basedOnFirstChoice: firstDecisionAlreadyMadeForSeason
    };
    saveState();
  }
  return career.decisionSets[key];
}
function getSeasonDecisionContext(career, decisionIndex) {
  const previous = career.seasons?.slice(-1)[0] || null;
  if (decisionIndex === 0) {
    const position = career.player?.position || "ton poste";
    return `À ${career.age} ans, au poste de ${position.toLowerCase()}, l'objectif est de travailler un axe précis sans négliger le plaisir de jouer. Choisis une priorité adaptée à ton niveau actuel.`;
  }
  if (!previous) {
    return "Le staff veut voir comment tu appliques tes premiers apprentissages en match. Ton comportement et tes choix compteront autant que le résultat.";
  }
  const appearances = Number(previous.appearances || 0);
  const goals = Number(previous.goals || 0);
  const assists = Number(previous.assists || 0);
  if (!appearances) {
    return "Tu n'as pas encore disputé de match officiel la saison passée. Le staff attend surtout de la patience, de l'assiduité et des progrès visibles à l'entraînement.";
  }
  return `La saison passée, tu as disputé ${appearances} match(s), marqué ${goals} but(s) et délivré ${assists} passe(s) décisive(s). Le staff attend que tu transformes cette expérience en progrès concrets pour l'équipe.`;
}

function seasonDecisionScreen(careerId, decisionIndex) {
  const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
  activeCareerId = careerId;
  const saved = career.decisions.find(item => item.seasonNumber === career.seasonNumber && item.index === decisionIndex);
  if (saved) return seasonResultScreen(careerId, decisionIndex);
  const decision = getSeasonDecisionSet(career)[decisionIndex];
  if (!decision) return seasonResultScreen(careerId, 1);

  app.innerHTML = `
    <section class="screen">
      ${topbar(`Décision ${decisionIndex + 1}/2`)}
      <p class="eyebrow">Âge ${career.age} ans · ${escapeHtml(career.currentClub.name)}</p>
      <h2 class="section-title">Décision ${decisionIndex + 1} — ${decisionIndex === 0 ? "Ton développement" : "Ton ambition sportive"}</h2>
      <div class="decision-context">
        <strong>${decisionIndex === 0 ? "Le travail proposé par ton éducateur" : "La situation de la saison"}</strong>
        <p>${escapeHtml(getSeasonDecisionContext(career, decisionIndex))}</p>
      </div>
      <div class="decision-question"><strong>${decisionIndex === 0 ? "Sur quoi vas-tu travailler ?" : "Quelle attitude adoptes-tu ?"}</strong>
        <p>${decisionIndex === 0 ? "Choisis une priorité concrète, adaptée à ton poste et à tes qualités actuelles." : "Ton choix influencera ton comportement, ta progression et la confiance du staff."}</p>
      </div>
      <div class="choice-list seasonal-decision-choices">
        ${decision.choices.slice(0,3).map((choice,index) => `
          <button class="choice-button seasonal-choice" data-choice="${choice.id}">
            <span class="choice-letter">${String.fromCharCode(65+index)}.</span>
            <span class="choice-copy"><strong>${escapeHtml(choice.title)}</strong>
            <span>${escapeHtml(choice.detail || getConciseChoiceDetail(choice))}</span>
            ${formatChoiceDetails(choice)}</span>
          </button>
        `).join("")}
      </div>
    </section>
  `;

  document.querySelectorAll("[data-choice]").forEach(button => {
    button.addEventListener("click", () => {
      const choice = decision.choices.find(item => item.id === button.dataset.choice);
      Object.entries(choice.impact || {}).forEach(([key, value]) => {
        career.pendingEffects[key] = (career.pendingEffects[key] || 0) + value;
      });
      Object.entries(choice.skills || {}).forEach(([key, value]) => {
        career.pendingSkillGains[key] = (career.pendingSkillGains[key] || 0) + value;
      });
      if (choice.target) career.pendingSeasonTarget = { ...choice.target };
      if (choice.request) career.pendingRecruitmentRequest = choice.request;
      if (choice.id === "keep-current-position" || choice.position) {
        career.player.lastPositionProposalAge = career.age;
      }
      if (choice.position && choice.position !== career.player.position) {
        career.pendingPositionChange = {
          from: career.player.position,
          to: choice.position,
          reason: choice.positionReason || "profil individuel",
          seasonNumber: career.seasonNumber
        };
        career.player.position = choice.position;
        career.player.positionAssignedByCoach = true;
        career.player.positionAdaptationSeasons = 1;
        career.player.positionHistory ||= [];
        career.player.positionHistory.push({ age: career.age, from: career.pendingPositionChange.from, to: choice.position, reason: career.pendingPositionChange.reason });
      }
      career.developmentProfile.choicesTaken += 1;
      Object.entries(choice.skills || {}).forEach(([skill, amount]) => {
        career.developmentProfile.focusCounts[skill] =
          (career.developmentProfile.focusCounts[skill] || 0) + Number(amount || 0);
      });
      career.developmentProfile.lastChoice = choice.title;
      career.decisions.push({
        seasonNumber: career.seasonNumber,
        index: decisionIndex,
        age: career.age,
        club: career.currentClub.name,
        title: decision.title,
        choice: choice.title,
        choiceId: choice.id,
        target: choice.target || null,
        request: choice.request || null,
        skills: choice.skills || {},
        impact: choice.impact || {}
      });
      career.status = "decision";
      career.updatedAt = new Date().toISOString();
      saveState();
      seasonResultScreen(career.id, decisionIndex);
    });
  });
}

function getConciseChoiceDetail(choice) {
  const conciseDetails = {
    "train-control":"Contrôle orienté et passe.",
    "train-dribble":"Dribble et changements de direction.",
    "train-pass":"Passes courtes et prise d'information.",
    "train-games":"Jeux réduits et décisions avec ballon.",
    "train-finish":"Choix et précision dans la zone de finition.",
    "train-vision":"Repérer partenaires et espaces.",
    "train-defend":"Placement et récupération du ballon.",
    "train-weak-foot":"Gestes simples des deux pieds.",
    "train-pace":"Démarrages et premiers mètres.",
    "train-stamina":"Répéter les efforts progressivement.",
    "train-balance":"Équilibre et protection du ballon.",
    "train-recovery":"Mieux récupérer entre les séances.",
    "train-role":"Déplacements et gestes de ton poste.",
    "train-versatile":"Découvrir d'autres rôles.",
    "train-composure":"Décider calmement sous pression.",
    "train-coordination":"Appuis et coordination.",
    "target-goals":"Un objectif de buts adapté à ton âge.",
    "target-assists":"Créer des occasions pour tes partenaires.",
    "target-starter":"Gagner progressivement du temps de jeu.",
    "target-consistency":"Enchaîner des prestations régulières.",
    "team-pass":"Privilégier la bonne passe.",
    "team-defend":"Aider l'équipe sans ballon.",
    "team-talk":"Mieux communiquer sur le terrain.",
    "team-reliable":"Respecter les consignes et limiter les erreurs.",
    "challenge-goals":"Progresser dans la zone de finition.",
    "challenge-training":"Convaincre le coach à l'entraînement.",
    "challenge-adapt":"Dépanner à un autre poste si besoin.",
    "challenge-patience":"Consolider tes bases sans brûler les étapes.",
    "step-goals":"Un repère personnel de progression.",
    "step-assists":"Améliorer la dernière passe.",
    "step-ready":"Être prêt quand l'équipe a besoin de toi.",
    "step-level":"Évaluer les possibilités de niveau supérieur.",
    "keeper-reflexes":"Réactions courtes sur tirs rapprochés.",
    "keeper-handling":"Capter ou repousser au bon moment.",
    "keeper-footwork":"Appuis et déplacements dans le but.",
    "keeper-distribution":"Relances courtes et longues.",
    "keeper-diving":"Impulsion et qualité des plongeons.",
    "keeper-command":"Organiser et guider la défense.",
    "keeper-positioning":"Placement et lecture de l'angle de tir.",
    "keeper-composure":"Rester lucide après une erreur."
  };
  if (conciseDetails[choice.id]) return conciseDetails[choice.id];
  const text = String(choice.detail || "").trim();
  if (!text) return "";
  const firstSentence = text.split(/(?<=[.!?])\s+/)[0];
  if (firstSentence.length <= 66) return firstSentence;
  const words = firstSentence.split(/\\s+/);
  let result = "";
  for (const word of words) {
    if ((result + " " + word).trim().length > 63) break;
    result = (result + " " + word).trim();
  }
  return result ? result + "…" : firstSentence.slice(0, 60).trimEnd() + "…";
}
function formatChoiceDetails(choice) {
  const skillLabels = { control:"contrôle", technique:"technique", passing:"passes", pace:"vitesse", power:"puissance", stamina:"endurance", finishing:"finition", defending:"défense", vision:"vision", reflexes:"réflexes", handling:"prises de balle", diving:"plongeons", positioning:"placement", kicking:"jeu au pied", command:"communication", agility:"agilité", dribbling:"dribble", acceleration:"accélération", composure:"sang-froid", aerial:"jeu aérien" };
  const skills = [...new Set(Object.keys(choice.skills || {}).map(key => skillLabels[key] || key))];
  const effects = choice.impact || {};
  const effectLabels = [];
  if (effects.playingTime) effectLabels.push("temps de jeu");
  if (effects.confidence) effectLabels.push("confiance");
  if (effects.awareness) effectLabels.push("lecture du jeu");
  if (effects.recovery) effectLabels.push("récupération");
  if (effects.fatigue) effectLabels.push("fatigue");
  if (effects.exposure) effectLabels.push("visibilité");
  if (effects.strength) effectLabels.push("puissance");
  return (skills.length ? '<small class="choice-effect">Développe : ' + escapeHtml(skills.join(" · ")) + '</small>' : '') +
    (effectLabels.length ? '<small class="choice-effect">Peut agir sur : ' + escapeHtml(effectLabels.join(" · ")) + '</small>' : '');
}function getDevelopmentIdentity(career) {
  const focusLabels = {
    control: "premier contrôle et maîtrise technique",
    technique: "créativité et conduite de balle",
    passing: "qualité de passe et construction",
    pace: "vitesse et appels en profondeur",
    power: "impact et résistance dans les duels",
    stamina: "volume de jeu et répétition des efforts",
    finishing: "sens du but et finition",
    defending: "lecture défensive et récupération",
    vision: "vision du jeu et organisation"
  };
  const entries = Object.entries(career.developmentProfile?.focusCounts || {})
    .map(([skill, points]) => ({ skill, points: Number(points) || 0 }))
    .sort((a, b) => b.points - a.points);
  const total = entries.reduce((sum, item) => sum + item.points, 0);
  const lead = entries[0];
  if (!lead || lead.points < 2.2) {
    return { label: "Profil en construction", focus: "", skill: null, points: lead?.points || 0, concentration: 0, established: false };
  }
  const concentration = total ? lead.points / total : 0;
  const label = focusLabels[lead.skill] || lead.skill;
  const stage = lead.points >= 7.5 ? "affirmé" : lead.points >= 4 ? "visible" : "émergent";
  return {
    label: label.charAt(0).toUpperCase() + label.slice(1),
    focus: label,
    skill: lead.skill,
    points: lead.points,
    concentration,
    stage,
    established: lead.points >= 4
  };
}

function getPositionSkillFit(position, attributes) {
  const profile = getPositionAttributeWeights(position);
  if (!profile) return 0;
  const specialty = getPositionSpecialty(position, attributes);
  const weights = specialty?.weights || profile;
  const generalScore = Object.entries(profile).reduce((sum,[key,weight]) => sum + Number(attributes[key] || 0)*weight,0);
  const specialtyScore = Object.entries(weights).reduce((sum,[key,weight]) => sum + Number(attributes[key] || 0)*weight,0);
  const score = generalScore * 0.72 + specialtyScore * 0.28;
  return clamp((score - 35) / 420, -0.035, 0.055);
}

function getAttributePerformanceFactors(attributes = {}) {
  const factor = (key, base, divisor, min, max) =>
    clamp(base + (Number(attributes[key] || 35) - 35) / divisor, min, max);
  return {
    finishing: factor("finishing", .78, 115, .45, 1.55),
    pace: factor("pace", .88, 180, .65, 1.25),
    acceleration: factor("acceleration", .88, 175, .65, 1.25),
    passing: factor("passing", .78, 115, .45, 1.55),
    vision: factor("vision", .82, 140, .5, 1.4),
    control: factor("control", .88, 190, .68, 1.25),
    technique: factor("technique", .9, 210, .72, 1.22),
    dribbling: factor("dribbling", .84, 155, .62, 1.32),
    agility: factor("agility", .88, 180, .68, 1.25),
    positioning: factor("positioning", .9, 190, .7, 1.25),
    composure: factor("composure", .9, 190, .7, 1.25),
    power: factor("power", .9, 220, .75, 1.2),
    aerial: factor("aerial", .9, 220, .75, 1.2),
    defending: factor("defending", .9, 170, .65, 1.3),
    stamina: factor("stamina", .9, 220, .72, 1.2)
  };
}
window.getAttributePerformanceFactors = getAttributePerformanceFactors;

function formatImpact(impact) {
  const descriptions = {
    training: "travail",
    confidence: "confiance",
    fatigue: "fatigue",
    awareness: "lecture du jeu",
    playingTime: "temps de jeu",
    recovery: "récupération",
    exposure: "visibilité",
    strength: "puissance"
  };
  return Object.entries(impact).map(([key, value]) =>
    `${value > 0 ? "+" : ""}${value} ${descriptions[key] || key}`
  ).join(" · ");
}

function getSquadRoleFromStats(appearances, starts, totalTeamMatches) {
  const played = Math.max(0, Number(appearances || 0));
  const started = Math.max(0, Number(starts || 0));
  const total = Math.max(1, Number(totalTeamMatches || played || 1));
  if (!played) return "Remplaçant";
  const participation = played / total;
  const starterShare = started / played;
  if (starterShare >= 0.78 && participation >= 0.70) return "Titulaire indiscutable";
  if (starterShare >= 0.58 && participation >= 0.50) return "Titulaire régulier";
  if (participation >= 0.22) return "Rotation";
  return "Remplaçant";
}
window.getSquadRoleFromStats = getSquadRoleFromStats;

function getCurrentSquadRole(career) {
  const club = career?.currentClub || {};
  const seasons = career?.seasons || [];
  const currentClubSeasons = seasons.filter(season => {
    if (club.id && season.clubId) return season.clubId === club.id;
    return Boolean(club.name && season.clubName === club.name);
  });
  const latest = currentClubSeasons[currentClubSeasons.length - 1];
  return latest
    ? getSquadRoleFromStats(latest.appearances, latest.starts, latest.totalTeamMatches)
    : "Remplaçant";
}
window.getCurrentSquadRole = getCurrentSquadRole;

function ensureCareerRivals(career) {
  career.rivals ||= [];
  if (Number(career.age || 0) < 8) return career.rivals;
  const country = career.location?.country || career.currentClub?.country || "France";
  const namePools = {
    France: [["Adam","Nielsen"],["Emil","Larsen"],["Noah","Bernard"],["Lucas","Moreau"],["Hugo","Petit"]],
    Angleterre: [["Adam","Taylor"],["Ethan","Walker"],["Noah","Clarke"],["Oliver","Bennett"],["Jack","Turner"]],
    Italie: [["Luca","Rossi"],["Matteo","Bianchi"],["Leonardo","Romano"],["Gabriele","Conti"],["Tommaso","Greco"]],
    Espagne: [["Adrián","García"],["Pablo","Martín"],["Hugo","López"],["Daniel","Sánchez"],["Álvaro","Ruiz"]],
    Allemagne: [["Lukas","Müller"],["Jonas","Weber"],["Felix","Schneider"],["Leon","Fischer"],["Ben","Wagner"]]
  };
  const names = namePools[country] || namePools.France;
  const startingAge = Number(career.age || 8);
  const startingClub = career.currentClub?.name || "Club local";
  const templates = [
    ["Attaquant","Percutant, cherche la profondeur",5,.78],
    ["Milieu","Technique, régulier et créatif",1,.86],
    ["Défenseur","Solide dans les duels et discipliné",0,.81],
    ["Gardien","Réactif, bon sur sa ligne",2,.76],
    ["Attaquant","Rapide, irrégulier mais dangereux", -2,.68]
  ];
  templates.forEach((template,index) => {
    const id = "youth-rival-"+(index+1);
    if (career.rivals.some(rival => rival.id === id)) return;
    career.rivals.push({
      id, firstName:names[index][0], lastName:names[index][1], position:template[0],
      style:template[1], age:startingAge,
      level:Math.max(18,Math.min(82,Number(career.talent||45)+template[2])),
      consistency:template[3], seasons:[], clubName:startingClub,
      pathwayStatus:"amateur", pathwayHistory:[], lastPathwayEventAge:startingAge-1,
      pendingTrial:false, nextObservationAge:startingAge+3
    });
  });
  return career.rivals;
}
window.ensureCareerRivals = ensureCareerRivals;

function getRivalCompetitionEffect(career) {
  const rivals = ensureCareerRivals(career);
  if (!rivals.length) return { averageLevel: null, gap: 0, selectionPenalty: 0, starterPenalty: 0 };
  const averageLevel = rivals.reduce((sum, rival) => sum + Number(rival.level || 0), 0) / rivals.length;
  const gap = averageLevel - Number(career.stats?.rating || 35);
  return { averageLevel: Math.round(averageLevel), gap: Math.round(gap * 10) / 10,
    selectionPenalty: clamp(gap * 0.0012, -0.025, 0.055),
    starterPenalty: clamp(gap * 0.0010, -0.02, 0.045) };
}
window.getRivalCompetitionEffect = getRivalCompetitionEffect;

function simulateCareerRivals(career, season, randomFn = Math.random) {
  return ensureCareerRivals(career).map(rival => {
    const matches = Math.max(8, Number(season.totalTeamMatches || 18));
    const currentAge = Number(season.age || career.age || rival.age || 8);
    const consistency = clamp(Number(rival.consistency || 0.7), 0.35, 0.98);
    const currentLevel = Number(rival.level || 40);
    rival.potential ??= clamp(currentLevel + 18 + (consistency - 0.5) * 18, 45, 94);
    rival.developmentFactor ??= clamp(0.78 + consistency * 0.35, 0.75, 1.15);
    rival.injuryHistory ||= [];
    rival.seasons ||= [];

    // Les trajectoires individuelles ne progressent pas toutes au même rythme :
    // l'âge, la régularité, le potentiel restant et la dernière saison comptent.
    const ageGrowth = currentAge <= 12 ? 1.15
      : currentAge <= 16 ? 0.78
        : currentAge <= 20 ? 0.42
          : currentAge <= 25 ? 0.15
            : currentAge <= 29 ? -0.05 : -0.38;
    const headroom = clamp((Number(rival.potential) - currentLevel) / 18, 0, 1);
    const previousSeason = rival.seasons[rival.seasons.length - 1];
    const previousForm = previousSeason
      ? clamp((Number(previousSeason.rating || 6.5) - 6.5) * 0.12, -0.22, 0.22)
      : 0;
    const individualNoise = (randomFn() - 0.5) * 0.7;
    const growth = ageGrowth * Number(rival.developmentFactor) * headroom + previousForm + individualNoise;
    rival.level = Math.round(clamp(currentLevel + growth, 18, Number(rival.potential)) * 10) / 10;
    rival.age = currentAge;

    const lastInjury = rival.injuryHistory[rival.injuryHistory.length - 1];
    const recurrenceRisk = lastInjury && currentAge - Number(lastInjury.age || currentAge) <= 2 ? 0.012 : 0;
    const ageInjuryRisk = currentAge >= 30 ? 0.012 : currentAge >= 25 ? 0.005 : 0;
    const injuryChance = clamp(0.018 + recurrenceRisk + ageInjuryRisk, 0.012, 0.06);
    const injuryWeeks = randomFn() < injuryChance ? 2 + Math.floor(randomFn() * 7) : 0;
    if (injuryWeeks) {
      rival.injuryHistory.push({ age: currentAge, weeks: injuryWeeks });
      if (rival.injuryHistory.length > 8) rival.injuryHistory.shift();
    }
    const availability = injuryWeeks ? clamp(1 - injuryWeeks / (matches * 0.55), 0.45, 1) : 1;
    const appearances = Math.round(matches * clamp(
      0.54 + consistency * 0.30 + (rival.level - 50) * 0.002, 0.28, 0.96
    ) * availability);
    const starts = Math.min(appearances, Math.round(appearances * consistency));
    const attackingRole = rival.position === "Attaquant" ? 1 : rival.position === "Milieu" ? .62 : rival.position === "Défenseur" ? .18 : .03;
    const creativeRole = rival.position === "Milieu" ? .22 : rival.position === "Attaquant" ? .12 : .055;
    const goals = Math.max(0, Math.round(appearances * attackingRole * rival.level / 100 *
      (.20 + consistency * .12) + (randomFn() - .5) * 2));
    const assists = Math.max(0, Math.round(appearances * creativeRole * rival.level / 100 +
      (randomFn() - .5) * 2));
    const cleanSheets = rival.position === "Gardien" || rival.position === "Défenseur"
      ? Math.max(0, Math.round(appearances * (.18 + rival.level / 260) + (randomFn() - .5) * 2)) : 0;
    const rating = Math.round(clamp(
      48 + rival.level * .34 + consistency * 9 + (randomFn() - .5) * 8, 42, 88
    )) / 10;
    const snapshot = {
      id: rival.id, name: rival.firstName + " " + rival.lastName, position: rival.position,
      level: Math.round(rival.level), potential: Math.round(Number(rival.potential)),
      appearances, starts, goals, assists, cleanSheets, rating, injuryWeeks,
      clubName: rival.clubName || career.currentClub?.name || "Club local"
    };
    rival.seasons.push(snapshot);
    if (rival.seasons.length > 12) rival.seasons.shift();
    return snapshot;
  });
}
window.simulateCareerRivals = simulateCareerRivals;

function getPlayerReadinessProfile(career) {
  const attributes = career?.player?.attributes || {};
  const position = career?.player?.position || "Milieu";
  const average = keys => keys.reduce((sum, key) => sum + Number(attributes[key] || 0), 0) / keys.length;
  const technical = average(["control", "technique", "dribbling"]);
  const decisions = average(["vision", "passing", "positioning", "composure"]);
  const tacticalKeys = position === "Défenseur" ? ["defending", "positioning", "vision", "aerial"] : position === "Attaquant" ? ["positioning", "vision", "composure", "acceleration"] : ["vision", "positioning", "passing", "stamina"];
  const tactical = average(tacticalKeys);
  const overall = technical * 0.34 + decisions * 0.36 + tactical * 0.30;
  const concerns = [];
  if (technical < 42) concerns.push("maîtrise technique");
  if (decisions < 42) concerns.push("prise de décision");
  if (tactical < 42) concerns.push("compréhension tactique");
  const age = Number(career?.age || 0);
  const weakestDimension = Math.min(technical, decisions, tactical);
  const agePressure = age >= 14 ? 1 : age >= 11 ? 0.78 : age >= 8 ? 0.52 : 0.22;
  const weaknessPenalty = clamp((45 - weakestDimension) * 0.0025, 0, 0.06) * agePressure;
  // À mesure que le niveau de compétition augmente, une faiblesse marquée pèse davantage sur la sélection et les titularisations.
  const selectionAdjustment = clamp((overall - 48) * 0.0022 - weaknessPenalty, -0.12, 0.07);
  return { technical: Math.round(technical), decisions: Math.round(decisions), tactical: Math.round(tactical), overall: Math.round(overall), concerns, selectionAdjustment: Math.round(selectionAdjustment * 1000) / 1000 };
}
window.getPlayerReadinessProfile = getPlayerReadinessProfile;
function evaluateScoutingProfile(career, season) {
  const a = career.player.attributes || {};
  const position = season.position || career.player.position || "Milieu";
  const technical = (Number(a.control || 0) + Number(a.technique || 0) + Number(a.dribbling || 0)) / 3;
  const decisions = (Number(a.vision || 0) + Number(a.passing || 0) + Number(a.positioning || 0) + Number(a.composure || 0)) / 4;
  const tacticalKeys = position === "Défenseur" ? ["defending", "positioning", "vision", "aerial"]
    : position === "Attaquant" ? ["positioning", "vision", "composure", "acceleration"]
      : ["vision", "positioning", "passing", "stamina"];
  const tactical = tacticalKeys.reduce((sum, key) => sum + Number(a[key] || 0), 0) / tacticalKeys.length;
  const participation = Number(season.appearances || 0) / Math.max(1, Number(season.totalTeamMatches || 1));
  const consistency = Number(season.rating || 0) * 0.62 + participation * 38;
  const coachTrust = clamp(Number(career.coachTrust ?? 50), 0, 100);
  const behavior = coachTrust * 0.72 + participation * 28;
  const output = Number(season.goals || 0) * (position === "Attaquant" ? 1.1 : position === "Milieu" ? 0.75 : 0.35) +
    Number(season.assists || 0) * (position === "Milieu" ? 1.1 : position === "Attaquant" ? 0.9 : 0.65);
  const offensiveImpact = Math.min(100, output * 2.2);
  const score = Math.round(technical * 0.22 + decisions * 0.22 + tactical * 0.20 +
    consistency * 0.22 + behavior * 0.09 + offensiveImpact * 0.05);
  const concerns = [];
  if (technical < 48) concerns.push("maîtrise technique");
  if (decisions < 48) concerns.push("lecture et choix de jeu");
  if (tactical < 48) concerns.push("compréhension tactique");
  if (consistency < 48) concerns.push("régularité");
  if (behavior < 48) concerns.push("attitude et fiabilité");
  return { score, verdict: score >= 72 ? "Profil convaincant" : score >= 58 ? "À suivre" : score >= 45 ? "Encore irrégulier" : "Niveau insuffisant pour cette détection",
    technical: Math.round(technical), decisions: Math.round(decisions), tactical: Math.round(tactical),
    consistency: Math.round(consistency), behavior: Math.round(behavior), offensiveImpact: Math.round(offensiveImpact), concerns };
}
window.evaluateScoutingProfile = evaluateScoutingProfile;

function getRecruitmentPerformanceIndex(season, position = "Milieu") {
  if (!season) return 0;
  const rating = Number(season.rating || 0);
  const appearances = Number(season.appearances || 0);
  const total = Math.max(1, Number(season.totalTeamMatches || appearances || 1));
  const participation = appearances / total;
  const starterShare = Number(season.starts || 0) / Math.max(1, appearances);
  const actions = Number(season.goals || 0) + Number(season.assists || 0);
  const outputPerMatch = actions / Math.max(1, appearances);
  const outputWeight = position === "Attaquant" ? 1 : position === "Milieu" ? 0.72 : 0.38;
  const outputScore = clamp((outputPerMatch * outputWeight - 0.25) / 1.25, -0.5, 1);
  return clamp((rating - 52) / 28 * 0.42 + (participation - 0.45) * 0.62 + (starterShare - 0.45) * 0.28 + outputScore * 0.34, -1, 1.35);
}
window.getRecruitmentPerformanceIndex = getRecruitmentPerformanceIndex;

function renderScoutingReport(season) {
  const report = season?.scoutingAssessment;
  if (!report) return "";
  const dimensions = [["Technique", report.technical], ["Lecture du jeu", report.decisions], ["Compréhension tactique", report.tactical], ["Régularité", report.consistency], ["Attitude et fiabilité", report.behavior]];
  const score = Number(report.score || 0);
  const concerns = report.concerns || [];
  const effects = [];
  if (report.technical < 48) effects.push("Tes contrôles et gestes sous pression restent un frein : à niveau égal, un staff peut préférer un joueur plus sûr techniquement.");
  if (report.decisions < 48) effects.push("Tes choix avec le ballon doivent gagner en justesse : cela peut limiter les titularisations, même avec de bonnes statistiques offensives.");
  if (report.tactical < 48) effects.push("Ton placement et ta compréhension des situations doivent progresser pour répondre aux consignes du poste.");
  if (report.consistency < 48) effects.push("Tes prestations ne sont pas encore assez régulières pour installer une confiance durable.");
  if (report.behavior < 48) effects.push("La confiance du staff reste fragile : implication, écoute et fiabilité comptent dans les décisions.");
  const explanation = score >= 72 ? "Ton dossier présente plusieurs garanties. Un recruteur peut envisager un suivi ou un essai, sans que cela garantisse une place." : score >= 58 ? "Ton profil mérite d'être suivi, mais certains aspects doivent encore devenir plus fiables avant de viser une structure plus exigeante." : score >= 45 ? "Tu as des éléments intéressants, mais ton dossier reste irrégulier. Consolider tes bases et ton temps de jeu est prioritaire." : "À ce stade, le niveau global observé ne justifie pas une détection supérieure. Cela ne ferme pas ta carrière : tu peux progresser dans ton environnement actuel.";
  const played = Number(season.appearances || 0);
  const total = Math.max(1, Number(season.totalTeamMatches || played || 1));
  const production = Number(season.goals || 0) + Number(season.assists || 0);
  return '<section class="event-card scouting-assessment"><h3>Ton rapport de détection</h3><p><strong>' + escapeHtml(report.verdict) + ' · ' + score + '/100</strong></p><p class="review-role">Cette saison : ' + played + '/' + total + ' matchs · ' + Number(season.starts || 0) + ' titularisations · ' + Number(season.goals || 0) + ' buts · ' + Number(season.assists || 0) + ' passes décisives.</p><div class="scouting-dimensions">' + dimensions.map(([label, value]) => { const rating = clamp(Number(value || 0), 0, 100); return '<div class="scouting-dimension"><span>' + label + '</span><strong>' + rating + '/100</strong><div class="scouting-meter"><i style="width:' + rating + '%"></i></div></div>'; }).join('') + '</div><p>' + explanation + '</p>' + (effects.length ? '<div class="scouting-impact"><strong>Ce que cela change concrètement</strong>' + effects.map(effect => '<p>' + escapeHtml(effect) + '</p>').join('') + '</div>' : '<p><strong>Ce que cela change concrètement :</strong> tes bases actuelles soutiennent ta sélection, mais tu dois confirmer ce niveau dans la durée.</p>') + '<p><strong>Production offensive :</strong> ' + production + ' action(s) décisive(s). Elle compte dans ton dossier, mais ne compense pas automatiquement une faiblesse technique, tactique ou comportementale.</p>' + (concerns.length ? '<p><strong>Priorités identifiées :</strong> ' + escapeHtml(concerns.join(', ')) + '.</p>' : '<p><strong>Profil équilibré :</strong> aucune faiblesse majeure détectée sur les critères évalués.</p>') + '<small>Évaluation indicative du modèle : elle synthétise tes qualités et ta saison, ce n’est ni une note officielle ni une promesse de recrutement.</small></section>';
}
window.renderScoutingReport = renderScoutingReport;
function renderPlayerReadinessPanel(readiness) {
  if (!readiness) return "";
  const adjustment = Math.round(Number(readiness.selectionAdjustment || 0) * 100);
  const effect = (adjustment > 0 ? "+" : "") + adjustment + " points";
  const explanation = (readiness.concerns || []).length
    ? "Tes statistiques ne masquent pas tes points faibles : " + readiness.concerns.join(", ") + ". Une faiblesse importante peut réellement te coûter des convocations ou des titularisations, surtout quand le niveau monte."
    : "Tes bases techniques, tes décisions et ta compréhension tactique soutiennent actuellement ta candidature à une place.";
  return '<div class="event-card player-readiness"><h3>Ton niveau de jeu réel</h3><p>Technique : ' + readiness.technical + '/100 · Décisions : ' + readiness.decisions + '/100 · Tactique : ' + readiness.tactical + '/100</p><p><strong>Effet sur ta sélection :</strong> ' + effect + ' dans le calcul de sélection, avec un effet associé sur les titularisations.</p><p>' + escapeHtml(explanation) + '</p><small>Ce modificateur agit avec les autres facteurs : niveau du club, concurrence, forme, confiance du coach et disponibilité.</small></div>';
}
window.renderPlayerReadinessPanel = renderPlayerReadinessPanel;
function evaluateCoachFeedback(career, season) {
  const readiness = season?.playerReadiness || getPlayerReadinessProfile(career);
  const appearances = Number(season?.appearances || 0);
  const total = Math.max(1, Number(season?.totalTeamMatches || appearances || 1));
  const participation = appearances / total;
  const starterShare = Number(season?.starts || 0) / Math.max(1, appearances);
  const dimensions = [
    { key: 'technical', label: 'la maîtrise technique', value: Number(readiness.technical || 0) },
    { key: 'decisions', label: 'la justesse des décisions', value: Number(readiness.decisions || 0) },
    { key: 'tactical', label: 'la compréhension tactique', value: Number(readiness.tactical || 0) }
  ];
  const weakest = [...dimensions].sort((a, b) => a.value - b.value)[0];
  const score = Math.round(dimensions[0].value * 0.25 + dimensions[1].value * 0.28 + dimensions[2].value * 0.25 + participation * 12 + starterShare * 10);
  const trustDelta = Math.round(clamp((score - 58) * 0.045, -1.3, 1.3) * 10) / 10;
  let verdict;
  let message;
  if (appearances === 0) {
    verdict = 'Confiance à reconstruire';
    message = 'Tu dois d’abord retrouver une place dans la rotation. Le travail individuel doit se traduire par des prestations observables en match.';
  } else if (participation < 0.3) {
    verdict = 'Place encore fragile';
    message = 'Tu as eu peu de temps pour convaincre. Le staff attend des progrès visibles sur ' + weakest.label + ' avant d’élargir ton rôle.';
  } else if (weakest.value < 45) {
    verdict = 'Un cap à franchir';
    message = 'Ton investissement est observé, mais ' + weakest.label + ' reste un frein concret. Le staff veut voir ce point progresser avant de te confier davantage de responsabilités.';
  } else if (score >= 70 && participation >= 0.55) {
    verdict = 'Confiance en hausse';
    message = 'Tu réponds de mieux en mieux aux attentes. Continue à confirmer tes qualités et à garder un niveau fiable d’un match à l’autre.';
  } else {
    verdict = 'Encouragement prudent';
    message = 'Tu avances, mais ton rôle n’est pas encore acquis. Le prochain palier dépendra surtout de ' + weakest.label + ' et de ta régularité.';
  }
  return { score, verdict, message, focus: weakest.label, trustDelta, trustBefore: Number(career.coachTrust ?? 50), participation: Math.round(participation * 100), starterShare: Math.round(starterShare * 100) };
}
window.evaluateCoachFeedback = evaluateCoachFeedback;

function renderCoachFeedbackPanel(feedback) {
  if (!feedback) return '';
  const delta = Number(feedback.trustDelta || 0);
  const deltaLabel = (delta > 0 ? '+' : '') + delta.toFixed(1);
  return '<section class="event-card coach-feedback"><h3>Le regard de ton entraîneur</h3><p><strong>' + escapeHtml(feedback.verdict) + '</strong> · Évaluation ' + Number(feedback.score || 0) + '/100</p><p>' + escapeHtml(feedback.message) + '</p><p class="review-role">Axe prioritaire : ' + escapeHtml(feedback.focus) + ' · Temps de jeu : ' + Number(feedback.participation || 0) + '% des matchs · Titularisations : ' + Number(feedback.starterShare || 0) + '% de tes apparitions.</p><small>Effet de cette évaluation sur la confiance du staff : ' + deltaLabel + ' point(s). Cette confiance influencera tes chances de sélection la saison prochaine, sans garantir une place.</small></section>';
}
window.renderCoachFeedbackPanel = renderCoachFeedbackPanel;

function renderRecruitmentHistory(career) {
  const stageLabels = {
    observation: "Observation sans invitation",
    "follow-up": "Suivi par le recruteur",
    "trial-invitation": "Invitation à un essai",
    "invitation-declined": "Invitation refusée",
    offer: "Offre reçue",
    "offer-declined": "Offre refusée",
    "trial-failed": "Essai non concluant",
    "trial-no-vacancy": "Essai concluant · aucune place",
    signed: "Engagement confirmé"
  };
  const entries = (career.recruitmentHistory || []).map(entry => ({
    ...entry,
    displayLabel: ({
      invited: "Invitation à un essai",
      offered: "Offre reçue",
      declined: "Proposition refusée",
      "declined-direct-offer": "Offre directe refusée",
      refused: "Essai non concluant",
      encouraging: "Essai concluant, aucune place disponible",
      accepted: "Proposition acceptée",
      "accepted-direct-offer": "Offre directe acceptée"
    }[entry.result] || stageLabels[entry.stage] || entry.stage || entry.result || "Contact enregistré")
  }));
  const observations = (career.scoutingObservations || []).map(entry => ({
    ...entry,
    displayLabel: stageLabels[entry.stage] || "Observation sans invitation"
  }));
  const recent = [...entries, ...observations]
    .sort((a,b) => String(b.recordedAt || "").localeCompare(String(a.recordedAt || "")))
    .slice(0,5);
  const active = (career.interests || []).map(club => ({
    clubName: club.name || "Club intéressé",
    label: club.directOffer ? "Offre directe à étudier" : "Invitation à un essai à étudier",
    detail: [club.city, club.country].filter(Boolean).join(", "),
    directOffer: Boolean(club.directOffer)
  }));
  if (!recent.length && !active.length) return "";
  return '<section class="event-card recruitment-history"><h3>Marché des clubs · tes contacts</h3>' +
    (active.length ? '<div class="recruitment-active"><strong>Opportunités en attente</strong>' +
      active.map(item => '<p class="recruitment-active-item"><strong>' + escapeHtml(item.clubName) + '</strong> · ' + escapeHtml(item.label) +
        (item.detail ? '<small>' + escapeHtml(item.detail) + '</small>' : '') + '</p>').join('') +
      '<small>Tu peux étudier ces possibilités dans « Choisir mon club pour la suite ». Une invitation n’est pas une offre et un essai ne garantit pas une place.</small></div>' : '') +
    (recent.length ? '<div class="recruitment-timeline"><strong>Historique récent</strong>' +
      recent.map(entry => '<p><strong>' + escapeHtml(entry.clubName || "Club non précisé") + '</strong> · ' + escapeHtml(entry.displayLabel) +
        ' <small>À ' + Number(entry.age || 0) + ' ans' + (entry.reason ? ' · ' + escapeHtml(entry.reason) : '') + '</small></p>').join('') +
      '</div>' : '<p>Aucun contact passé enregistré pour le moment.</p>') +
    '</section>';
}
window.renderRecruitmentHistory = renderRecruitmentHistory;

function renderRivalComparison(season) {
  const rivals = season.rivalSnapshots || [];
  if (!rivals.length) return '';
  const strongest = [...rivals].sort((a,b)=>Number(b.level||0)-Number(a.level||0))[0];
  const playerLevel = Number(season.scoutingAssessment?.score || season.rating || 0);
  const comparison = strongest && playerLevel < Number(strongest.level || 0)
    ? "Un concurrent affiche une évaluation supérieure : la concurrence peut te faire perdre ta place."
    : "Ton évaluation rivalise avec les meilleurs de ta génération.";
  const cards = [...rivals].sort((a,b)=>Number(b.rating||0)-Number(a.rating||0)).map(r =>
    '<span class="rival-player-card"><strong>'+escapeHtml(r.name)+'</strong><small>'+escapeHtml(r.position)+' · '+escapeHtml(r.clubName||'Club local')+'</small><small>'+Number(r.appearances||0)+' matchs · '+Number(r.starts||0)+' tit. · '+Number(r.goals||0)+' buts · '+Number(r.assists||0)+' passes</small><small>Note '+Number(r.rating||0).toFixed(1)+'/10'+((r.cleanSheets||0)?' · '+Number(r.cleanSheets)+' clean sheets':'')+'</small></span>'
  ).join('');
  return '<section class="event-card rival-comparison"><h3>Les joueurs de ta génération</h3><p>'+escapeHtml(comparison)+'</p><p><strong>Ton bilan :</strong> '+Number(season.appearances||0)+' matchs · '+Number(season.goals||0)+' buts · '+Number(season.assists||0)+' passes décisives · note '+Number(season.rating||0).toFixed(1)+'/10</p><div class="review-stats">'+cards+'</div><small>Les concurrents ont leur propre évolution et leurs statistiques de saison. Leurs notes restent des estimations simulées, pas des données réelles de joueurs licenciés.</small></section>';
}
window.renderRivalComparison = renderRivalComparison;
function buildSeasonReview(season, career) {
  const appearances = Number(season.appearances || 0);
  const total = Number(season.totalTeamMatches || appearances);
  const starts = Number(season.starts || 0);
  const goals = Number(season.goals || 0);
  const assists = Number(season.assists || 0);
  const position = season.position || career.player.position;
  const attributes = career.player.attributes || {};
  const participation = total ? appearances / total : 0;
  const starterShare = appearances ? starts / appearances : 0;
  let summary;
  if (!appearances) summary = "Tu n'as disputé aucun match officiel. Il faudra retrouver la confiance du staff et obtenir du temps de jeu.";
  else if (participation >= 0.78 && starterShare >= 0.58) summary = "Tu as pris une place importante dans l'équipe et le staff t'a régulièrement fait confiance.";
  else if (participation >= 0.5) summary = "Tu as participé à une bonne partie de la saison, avec un rôle partagé entre titularisations et entrées en jeu.";
  else if (participation >= 0.25) summary = "Tu as eu un rôle de rotation. Tu progresses, mais ta place dans l'équipe reste à consolider.";
  else summary = "Ton temps de jeu est resté limité. La concurrence ou ton adaptation ont freiné ta saison.";
  if (season.age <= 10) summary += " À cet âge, l'apprentissage, le plaisir et la régularité comptent davantage que les statistiques.";
  else if (season.age <= 15) summary += " La régularité et l'application des consignes deviennent progressivement déterminantes.";
  else summary += " Le niveau de compétition et la constance des performances pèsent désormais davantage.";

  const strengths = [];
  const specialty = getPositionSpecialty(position, attributes);
  const positionWeights = specialty?.weights || getPositionAttributeWeights(position) || {};
  const labels = {control:"contrôle",technique:"technique",passing:"jeu de passe",pace:"vitesse",power:"puissance",stamina:"endurance",finishing:"finition",defending:"défense",vision:"vision du jeu",acceleration:"accélération",agility:"agilité",dribbling:"dribble",aerial:"jeu aérien",positioning:"placement",composure:"sang-froid"};
  const relevantAttributes = Object.entries(positionWeights)
    .map(([key, weight]) => ({key, weight, value:Number(attributes[key] || 0)}))
    .sort((a,b) => b.weight - a.weight);
  const best = relevantAttributes.slice().sort((a,b) => b.value - a.value)[0];
  const weakest = relevantAttributes.slice().sort((a,b) => a.value - b.value)[0];
  const goalThreshold = Math.max(1, Math.round((position === "Attaquant" ? 0.22 : position === "Milieu" ? 0.12 : 0.04) * appearances));
  const assistThreshold = Math.max(1, Math.round((position === "Attaquant" ? 0.10 : position === "Milieu" ? 0.18 : 0.06) * appearances));
  if (participation >= 0.65) strengths.push("la confiance accordée par le coach");
  if (starterShare >= 0.65 && appearances >= 5) strengths.push("ta capacité à gagner une place de titulaire");
  if (goals >= goalThreshold && position !== "Défenseur") strengths.push("ton efficacité devant le but");
  if (assists >= assistThreshold && position !== "Défenseur") strengths.push("ta qualité dans la dernière passe");
  if (position === "Défenseur" && Number(attributes.defending || 0) >= 45) strengths.push("ta solidité défensive");
  if (position === "Défenseur" && Number(attributes.positioning || 0) >= 45) strengths.push("ton sens de l'anticipation et du placement");
  if (position === "Milieu" && Number(attributes.vision || 0) >= 45) strengths.push("ta lecture du jeu");
  if (position === "Milieu" && Number(attributes.passing || 0) >= 45) strengths.push("ta qualité de distribution");
  if (best && best.value >= 35) strengths.push("ton " + (labels[best.key] || best.key));
  const strength = strengths[0] || (appearances ? "ton expérience accumulée en match" : "ton investissement à l'entraînement");

  let weakness;
  if (!appearances || participation < 0.25) weakness = "gagner la confiance du staff et obtenir davantage de temps de jeu";
  else if (starterShare < 0.35) weakness = "transformer tes entrées en jeu en titularisations";
  else if (position === "Attaquant" && goals < goalThreshold) weakness = "mieux exploiter les occasions et varier les appels";
  else if (position === "Milieu" && assists < assistThreshold && Number(attributes.vision || 0) < 48) weakness = "lever la tête plus tôt et jouer vers l'avant";
  else if (position === "Défenseur" && Number(attributes.defending || 0) < 48) weakness = "mieux défendre debout et anticiper les déplacements adverses";
  else if (weakest && weakest.value < 48) weakness = "renforcer " + (labels[weakest.key] || weakest.key);
  else weakness = "la constance d'un match à l'autre";
  let improvement = weakness;
  if (position === "Attaquant") improvement += " : travailler les appels, le choix du dernier geste et le sang-froid.";
  else if (position === "Défenseur") improvement += " : travailler l'anticipation, le placement et la relance.";
  else if (position === "Gardien") improvement += " : travailler les prises de balle, le placement et la communication.";
  else improvement += " : travailler la prise d'information, le jeu vers l'avant et la justesse technique.";
  let narrative;
  if (season.injury) {
    narrative = "La blessure a coupé ton rythme au moment où tu cherchais à t'installer. Le staff attend une reprise progressive : retrouver les sensations compte davantage que vouloir récupérer immédiatement le temps perdu.";
  } else if (appearances === 0) {
    narrative = "Les semaines ont passé sans véritable occasion de te montrer en match. Les progrès réalisés à l'entraînement n'ont pas encore convaincu le staff de te donner une place dans la rotation.";
  } else if (participation >= 0.72 && starterShare >= 0.6) {
    narrative = season.coachTrust >= 65
      ? "Tu as gagné une vraie place dans le fonctionnement de l'équipe. Le staff commence à savoir ce qu'il peut attendre de toi, mais cette confiance devra être confirmée face à une concurrence qui évolue."
      : "Tu as beaucoup joué, sans que cela signifie que ta place soit acquise. Le staff attend encore davantage de constance dans tes choix et ton implication.";
  } else if (participation < 0.3) {
    narrative = "Tu as surtout vécu la saison depuis le bord du terrain. Les entraînements restent importants, mais il faudra peut-être envisager un environnement où tu pourrais retrouver des minutes de jeu si la situation ne change pas.";
  } else if (season.positionChange) {
    narrative = "Le changement de poste t'a obligé à réapprendre certains déplacements. Les automatismes ne viennent pas immédiatement : le staff évaluera ta capacité à remplir les nouvelles tâches, pas seulement tes qualités naturelles.";
  } else {
    narrative = "Ta saison a alterné des périodes encourageantes et des moments plus discrets. Tu as montré que tu pouvais contribuer, mais la prochaine étape sera de répéter ces prestations sans attendre que le match tourne en ta faveur.";
  }
  if (season.goals >= 5 && position === "Attaquant") {
    narrative += " Ton efficacité devant le but a aussi modifié la façon dont les adversaires te surveillent : il faudra apprendre à créer des espaces même lorsque tu es marqué de près.";
  } else if (season.assists >= 4) {
    narrative += " Ta capacité à faire jouer les autres devient un élément identifiable de ton profil.";
  }
  return {summary, strength, weakness, improvement, narrative, specialty: specialty?.name || null};
}

function seasonResultScreen(careerId, decisionIndex) {
  const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
  const decision = career.decisions.find(item => item.seasonNumber === career.seasonNumber && item.index === decisionIndex);
  if (!decision) return firstSeasonIntroScreen(careerId);
  const seasonDecisions = career.decisions.filter(item => item.seasonNumber === career.seasonNumber);
  const hasSeason = career.seasons.some(item => item.seasonNumber === career.seasonNumber);
  const lastSeason = career.seasons.find(item => item.seasonNumber === career.seasonNumber);
  const completedBoth = seasonDecisions.length >= 2;
  const review = hasSeason ? buildSeasonReview(lastSeason, career) : null;
  const careerPath = hasSeason ? getCareerPathAssessment(career, lastSeason) : null;
  const opportunities = career.interests || [];
  const marketOffers = [...opportunities, ...(career.loanOffers || [])];
  const marketDecision = lastSeason?.endOfSeasonMarket || null;
  const participation = lastSeason ? lastSeason.appearances / Math.max(1,lastSeason.totalTeamMatches || lastSeason.appearances) : 0;
  const careerAdvice = !hasSeason ? "" : opportunities.length
    ? "Un autre club a remarqué tes performances. Un essai peut ouvrir une porte, mais ne garantit ni une place ni un contrat."
    : participation < 0.35
      ? "La priorité est de retrouver du temps de jeu. Rester dans ton club peut être plus judicieux qu'un départ sans garantie."
      : lastSeason.rating >= 65
        ? "Ton niveau progresse. Continue à performer : une opportunité plus exigeante pourra se présenter si un club s'intéresse réellement à toi."
        : "La continuité peut être précieuse. Consolide ton rôle avant de viser un niveau supérieur.";

  app.innerHTML = `
    <section class="screen">
      ${topbar("Conséquences")}
      <p class="eyebrow">Âge ${decision.age} ans · ${escapeHtml(decision.club)} · choix ${decisionIndex + 1}/2</p>
      <h2 class="section-title">${escapeHtml(decision.choice)}</h2>
      <div class="consequence choice-impact consequence-choice-impact">
        <strong>Impact</strong>
        <span>${escapeHtml(formatImpact(decision.impact) || "Effet intégré à ta progression.")}</span>
      </div>
      ${hasSeason ? `
        <div class="event-card season-review compact-review consequence-review season-hero-review">
          <div class="consequence-section-heading"><h3>Bilan de saison</h3><span>${escapeHtml(lastSeason.squadRole || "Effectif")}</span></div>
          <p class="season-hero-kicker">TES STATISTIQUES DE LA SAISON</p>
          <div class="review-stats consequence-stats season-hero-stats">
            <span><strong>${lastSeason.appearances}</strong><small>Matchs</small></span>
            <span><strong>${lastSeason.goals}</strong><small>Buts</small></span>
            <span><strong>${lastSeason.assists}</strong><small>Passes décisives</small></span>
          </div>
          <p class="review-role">${lastSeason.starts} titularisations · Note moyenne ${lastSeason.rating}/100</p>
          ${renderSeasonDecisionImpact(lastSeason)}
        </div>
        ${renderCareerChapter(career, lastSeason)}
        ${renderCareerOpportunityPanel(career, lastSeason)}
        ${renderStoryEventPanel(lastSeason)}
        ${renderDevelopmentReport(career, lastSeason, false)}
        ${renderIndividualAttributeComparison(lastSeason)}
        ${renderSeasonProgressionDetail(lastSeason, career)}
        <div class="event-card end-season-market compact-market">
          <h3>Prochaine étape</h3>
          <p>${!marketDecision
            ? "Situation du club non précisée."
            : marketDecision.stayAvailable === false
              ? `${escapeHtml(lastSeason.clubName || career.currentClub.name)} ne te conserve pas.`
              : `${escapeHtml(lastSeason.clubName || career.currentClub.name)} souhaite te garder.`}</p>
          ${marketOffers.length
            ? `<div class="consequence-offers">${marketOffers.map(offer => `<div class="consequence-offer"><strong>${escapeHtml(offer.name)}</strong><span>${escapeHtml(offer.directOffer ? "Offre" : offer.loanOffer ? "Prêt" : offer.academy ? "Essai · centre de formation" : "Essai")}</span>${decision.age >= 16 ? `<small class="club-competition-meta">${escapeHtml(getSeniorCompetitionLabel(offer))}</small>` : ""}</div>`).join("")}</div>`
            : `<small>Aucune proposition extérieure.</small>`}
          ${completedBoth && hasSeason ? `<div class="market-search-actions">
            <p>Tu peux aussi prendre l’initiative. Une démarche ne garantit aucune réponse ni aucun essai.</p>
            <small>${decision.age < 12 ? "Avant 12 ans, les démarches restent limitées aux clubs de ta ville." : decision.age < 14 ? "De 12 à 13 ans, les démarches peuvent s’étendre aux clubs de ta région." : decision.age < 18 ? "Avant 18 ans, les démarches restent encadrées par la proximité et ton niveau réel." : "À partir de 18 ans, le marché peut s’élargir selon ton niveau et les besoins des clubs."}</small>
            ${getMarketApproachAvailability(career, "country") ? `<button class="secondary-button" data-action="market-attempt" data-scope="country">Démarcher des clubs ${decision.age < 12 ? "dans ma ville" : decision.age < 18 ? "dans ma région" : "dans mon pays"}</button>` : ""}
            ${getMarketApproachAvailability(career, "abroad") ? `<button class="secondary-button" data-action="market-attempt" data-scope="abroad">Tenter une démarche à l’étranger</button>` : ""}
          </div>` : ""}
        </div>
      ` : ""}
      ${completedBoth && !hasSeason
        ? `<button class="primary-button" data-action="simulate-season">Simuler la saison</button>`
        : decisionIndex === 0
          ? `<button class="primary-button" data-action="dialogue" data-index="1">Continuer</button>`
          : hasSeason
            ? lastSeason.storyEvent && !lastSeason.storyEventChoice
              ? `<p class="story-choice-required">Choisis ta réaction à cet événement pour continuer.</p>`
              : `<button class="primary-button" data-action="next-clubs">Choisir la suite de ma carrière</button>`
            : `<button class="primary-button" data-action="decision" data-index="1">Voir le deuxième choix</button>`}
      ${lastSeason && lastSeason.age >= 16 ? `<div class="event-card stadium-gallery" id="stadium-gallery"><h3>Stade · ${escapeHtml(career.currentClub.name)}</h3><p>Recherche de photos vérifiées…</p></div>` : ""}
    </section>
  `;
  if (career.contract || career.freeAgent) {
    const card = document.createElement("div");
    card.className = "event-card contract-card";
    const heading = document.createElement("h3");
    heading.textContent = career.contract ? "Contrat professionnel" : "Sans contrat professionnel";
    card.appendChild(heading);
    const detail = document.createElement("p");
    if (career.contract) {
      detail.textContent = "Avec " + career.contract.clubName + " · " + career.contract.yearsRemaining + " saison(s) restante(s).";
    } else {
      detail.textContent = "Ton engagement est arrivé à son terme. Tu peux poursuivre ta carrière et étudier les propositions de clubs."; 
    }
    card.appendChild(detail);
    if (career.contract && career.contract.renewalOffer) {
      const note = document.createElement("p");
      note.textContent = "Ton club souhaite discuter d’une prolongation. Tu peux signer pour deux saisons supplémentaires ou terminer ton engagement actuel."; 
      card.appendChild(note);
      const renew = document.createElement("button");
      renew.className = "primary-button";
      renew.dataset.action = "renew-contract";
      renew.textContent = "Prolonger de 2 saisons";
      card.appendChild(renew);
      const decline = document.createElement("button");
      decline.className = "menu-button";
      decline.dataset.action = "decline-renewal";
      decline.textContent = "Ne pas prolonger";
      card.appendChild(decline);
    } else if (career.contract && career.contract.renewalDeclined) {
      detail.textContent += " Tu as choisi de ne pas prolonger et termineras ton engagement actuel."; 
    }
    app.querySelector(".season-review")?.after(card);
  }
  if (lastSeason?.age >= 16) loadStadiumPhotos(career.currentClub);
}

// Classe les sollicitations selon un palier sportif crédible et le bassin géographique.
function getPositionRecruitmentNeed(career, club) {
  // Le jeu ne dispose pas des feuilles d'effectif réelles de chaque club.
  // Ce besoin est une simulation stable, pas une donnée réelle sur l'effectif.
  const position = career.player?.position || "Polyvalent";
  const seedText = [club.name, club.country, position, career.seasonNumber || 1].join("|");
  let hash = 2166136261;
  for (let index = 0; index < seedText.length; index += 1) {
    hash ^= seedText.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.round(25 + ((hash >>> 0) / 4294967295) * 70);
}

function getPositionRecruitmentLabel(career, club) {
  const need = getPositionRecruitmentNeed(career, club);
  return need >= 76 ? "Besoin estimé élevé à ton poste" :
    need >= 55 ? "Besoin estimé modéré à ton poste" :
      "Poste estimé déjà bien couvert";
}

function getInternationalRecruitmentChance(career, season, rating = career?.stats?.rating, age = career?.age) {
  const playerAge = Number(age || 0);
  const playerRating = Number(rating || 0);
  const appearances = Number(season?.appearances || 0);
  const totalMatches = Math.max(1, Number(season?.totalTeamMatches || appearances || 1));
  const participation = appearances / totalMatches;
  const performance = getRecruitmentPerformanceIndex(season, career?.player?.position || "Milieu");

  if (playerAge < 16 || playerAge > 23 || playerRating < 76 ||
      appearances < 10 || participation < 0.45 || performance < 0.4) return 0;

  const ageFactor = playerAge <= 18 ? 1 : playerAge <= 20 ? 0.82 : 0.58;
  const ratingFactor = clamp((playerRating - 72) / 18, 0, 1.2);
  const performanceFactor = clamp((performance - 0.35) / 0.65, 0, 1.2);
  const playingTimeFactor = clamp((participation - 0.4) / 0.5, 0, 1);
  const talentFactor = clamp(0.9 + (Number(career?.talent || 50) - 50) * 0.002, 0.8, 1.1);
  const trustFactor = clamp(0.85 + Number(career?.coachTrust ?? 50) / 300, 0.85, 1.18);

  return Math.round(clamp(
    0.002 + 0.035 * ratingFactor * performanceFactor * playingTimeFactor *
      ageFactor * talentFactor * trustFactor,
    0.002, 0.045
  ) * 10000) / 10000;
}
window.getInternationalRecruitmentChance = getInternationalRecruitmentChance;

function scoreRecruitmentCandidate(career, club, playerRating) {
  const currentReputation = Number(career.currentClub?.reputation ?? 15);
  const targetReputation = Number(club.reputation ?? 15);
  const step = targetReputation - currentReputation;
  const gapToPlayer = targetReputation - Number(playerRating ?? career.stats?.rating ?? 30);
  const distance = Number.isFinite(Number(club.distanceKm)) ? Math.max(0, Number(club.distanceKm)) : 0;
  const stepPenalty = Math.abs(step - 7) * 1.15;
  const abilityPenalty = Math.max(0, gapToPlayer - 12) * 2.1 +
    Math.max(0, -gapToPlayer - 22) * 0.65;
  const distancePenalty = Math.min(24, distance * 0.16);
  const agePenalty = club.academy && career.age < 10 ? 18 : 0;
  // Les qualités choisies façonnent les attributs : le recruteur évalue donc
  // aussi l'adéquation réelle du joueur à son poste, sans qu'un atout suffise.
  const roleFit = getPositionSkillFit(career.player?.position, career.player?.attributes || {});
  const profileBonus = clamp(roleFit * 55, -2, 3);
  const positionNeed = getPositionRecruitmentNeed(career, club);
  const squadCompetitionPenalty = Math.max(0, 60 - positionNeed) * 0.22;
  const recruitmentNeedBonus = Math.max(0, positionNeed - 60) * 0.12;
  const lastSeason = career.seasons?.find(item => item.seasonNumber === career.seasonNumber) ||
    career.seasons?.slice(-1)[0];
  const performanceIndex = getRecruitmentPerformanceIndex(lastSeason, career.player?.position || "Milieu");
  // Le rapport de détection synthétise technique, décisions, tactique,
  // régularité et comportement. Les anciennes sauvegardes sans rapport restent neutres.
  const scoutingScore = Number(lastSeason?.scoutingAssessment?.score ?? 55);
  const scoutingFit = clamp((scoutingScore - 55) * 0.08, -4, 4);
  // Une excellente saison rend les paliers supérieurs plus crédibles ;
  // une saison faible oriente davantage les clubs modestes vers le joueur.
  const performanceFit = step >= 4
    ? performanceIndex * 12
    : step <= -4
      ? -performanceIndex * 10
      : performanceIndex * 3;
  return 100 - stepPenalty - abilityPenalty - distancePenalty - agePenalty +
    profileBonus - squadCompetitionPenalty + recruitmentNeedBonus + performanceFit + scoutingFit;
}

function chooseRecruitmentCandidate(career, candidates, playerRating) {
  if (!candidates?.length) return null;
  const ranked = candidates
    .map(club => ({ club, score: scoreRecruitmentCandidate(career, club, playerRating) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  const weights = ranked.map(item => Math.max(1, item.score - ranked[ranked.length - 1].score + 1));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let roll = Math.random() * total;
  for (let index = 0; index < ranked.length; index += 1) {
    roll -= weights[index];
    if (roll <= 0) return ranked[index].club;
  }
  return ranked[0].club;
}

// Lecture de trajectoire : décrit la situation sportive sans inventer
// une promotion, une exclusion ou une offre qui n'a pas eu lieu.
function getCareerPathAssessment(career, season) {
  const age = Number(season.age ?? career.age ?? 0);
  const appearances = Number(season.appearances ?? 0);
  const totalMatches = Math.max(1, Number(season.totalTeamMatches ?? appearances));
  const participation = appearances / totalMatches;
  const starts = Number(season.starts ?? 0);
  const starterShare = appearances ? starts / appearances : 0;
  const rating = Number(season.rating ?? career.stats?.rating ?? 0);
  const role = String(season.squadRole || "");
  const club = career.currentClub || {};
  const isAcademy = Boolean(career.academy || club.academy);
  const isProfessional = Boolean(career.professional || club.type === "professional");

  if (season.injury && Number(season.injury.weeks || 0) >= 5) {
    return {
      label: "Reprise à gérer après blessure",
      detail: "La blessure a pesé sur la saison. Le prochain objectif est de retrouver progressivement le rythme et la confiance, sans brûler les étapes.",
      nextStep: "Privilégier une reprise progressive et réévaluer le temps de jeu après quelques semaines."
    };
  }
  if (appearances === 0 || participation < 0.22) {
    if (isAcademy && age >= 14) {
      return {
        label: "Place à consolider en formation",
        detail: "Le joueur reste dans une structure de formation, mais son accès aux matches est limité. La concurrence et la progression seront déterminantes ; cela ne signifie pas qu'une sortie est décidée.",
        nextStep: "Discuter du rôle avec le staff et envisager un environnement offrant davantage de matches si la situation persiste."
      };
    }
    if (isProfessional) {
      return {
        label: "Temps de jeu à retrouver",
        detail: "L'intégration au groupe professionnel ne se traduit pas encore par une place régulière. L'entraînement et les besoins de l'effectif décideront de la suite.",
        nextStep: "Chercher d'abord une place dans la rotation ; un prêt ne sera pertinent que si une proposition adaptée existe."
      };
    }
    return {
      label: age <= 12 ? "Apprentissage encore discret" : "Temps de jeu insuffisant",
      detail: age <= 12
        ? "Le joueur a encore peu joué. À cet âge, l'apprentissage et le plaisir restent prioritaires, mais il a besoin de situations de match pour progresser."
        : "La saison a offert trop peu de minutes pour mesurer pleinement les progrès. La continuité n'est utile que si une place réelle peut être gagnée.",
      nextStep: "Échanger avec l'entraîneur sur le rôle et les possibilités de jouer davantage avant d'envisager un départ."
    };
  }
  if (participation >= 0.65 && rating >= 65 && starterShare >= 0.55) {
    return {
      label: isProfessional ? "Installation dans le groupe professionnel" : isAcademy ? "Progression solide en formation" : "S'impose dans son équipe",
      detail: "Le temps de jeu et les performances montrent une vraie progression. Cette saison renforce sa crédibilité, sans garantir une promotion ou un recrutement.",
      nextStep: "Consolider ce niveau et n'envisager un palier supérieur qu'en présence d'un intérêt concret et d'un rôle sportif crédible."
    };
  }
  if (participation >= 0.45 && rating >= 52) {
    return {
      label: "Progression régulière",
      detail: "Le joueur participe de façon significative et reste dans la course pour gagner un rôle plus important. La prochaine étape dépendra de sa régularité.",
      nextStep: "Continuer à travailler les points faibles et transformer les entrées en jeu en prestations plus constantes."
    };
  }
  if (rating < 45 && participation < 0.45) {
    return {
      label: "Saison d'adaptation difficile",
      detail: "Le niveau et le temps de jeu restent en retrait. Un changement de club n'est pas automatiquement la solution : il faut d'abord identifier si la difficulté vient du niveau, du poste ou de la concurrence.",
      nextStep: "Prioriser un cadre adapté et un rôle accessible plutôt qu'un club plus réputé."
    };
  }
  return {
    label: role.toLowerCase().includes("titulaire") ? "Concurrence pour confirmer sa place" : "Progression encore irrégulière",
    detail: "Le parcours avance, mais les performances ou le temps de jeu ne permettent pas encore de parler d'une installation durable. La situation peut évoluer avec les prochains choix.",
    nextStep: "Chercher davantage de constance et réévaluer la situation au prochain bilan."
  };
}

function getInjuryReturnStoryEvent(previousSeason) {
  const weeks = Number(previousSeason?.injury?.weeks ?? previousSeason?.injury?.durationWeeks ?? 0);
  if (!previousSeason?.injury || weeks < 3) return null;
  return { id: "injury-return", title: "Reprendre après une blessure",
    text: "Après plusieurs semaines d’indisponibilité, le staff veut éviter une reprise précipitée. Tes sensations et ta disponibilité seront réévaluées progressivement.",
    impact: { recovery: 1, confidence: -0.5 } };
}
window.getInjuryReturnStoryEvent = getInjuryReturnStoryEvent;

function getScoutObservationLine(career) {
  const position = career.player?.position || "";
  const qualities = career.player?.qualities || [];
  const preferred = position === "Attaquant"
    ? ["Finition", "Sens du placement", "Rapide", "Explosif", "Jeu de tête", "Sang-froid", "Dribbleur"]
    : position === "Milieu"
      ? ["Vision du jeu", "Qualité de passe", "Technique", "Intelligent", "Dribbleur", "Ambidextre", "Endurant"]
      : position === "Défenseur"
        ? ["Sens du placement", "Puissant", "Jeu de tête", "Leadership", "Rapide", "Endurant"]
        : ["Agile", "Leadership", "Sang-froid", "Technique"];
  const observed = preferred.find(quality => qualities.includes(quality));
  const signals = {
    "Finition": "son instinct devant le but", "Sens du placement": "son sens du placement",
    "Rapide": "sa vitesse", "Explosif": "ses premiers appuis", "Jeu de tête": "son jeu aérien",
    "Sang-froid": "son calme dans les moments importants", "Dribbleur": "sa capacité à éliminer",
    "Vision du jeu": "sa lecture du jeu", "Qualité de passe": "sa qualité de passe",
    "Technique": "sa maîtrise technique", "Intelligent": "sa compréhension du jeu",
    "Ambidextre": "son aisance des deux pieds", "Endurant": "son volume de jeu",
    "Puissant": "son impact dans les duels", "Leadership": "son influence sur ses partenaires",
    "Agile": "sa vivacité"
  };
  return observed ? " Le recruteur relève notamment " + signals[observed] + "." : "";
}
window.getScoutObservationLine = getScoutObservationLine;

function getCareerStoryEventCandidates(career, previousSeason) {
  if (!career || !previousSeason) return [];
  const age = Number(career.age || 0);
  const rating = Number(previousSeason.rating || 0);
  const appearances = Number(previousSeason.appearances || 0);
  const totalMatches = Math.max(1, Number(previousSeason.totalTeamMatches || appearances));
  const starts = Number(previousSeason.starts || 0);
  const participation = appearances / totalMatches;
  const starterShare = starts / Math.max(1, appearances);
  const history = career.storyEvents || [];
  const available = (id, cooldown = 4) =>
    !history.some(item => item.id === id && Number(career.seasonNumber || 1) - Number(item.seasonNumber || 0) < cooldown);
  const candidates = [];
  const trajectory = career.trajectory?.id || "classic";

  // Chaque trajectoire reçoit des situations distinctes dès les premières saisons.
  if (trajectory === "ambitious" && age >= 8 && age <= 13 &&
      rating >= 60 && appearances >= 10 && participation >= 0.5 &&
      available("trajectory-early-attention", 4)) {
    candidates.push({ id: "trajectory-early-attention", title: "Les premières attentes",
      text: "Tes qualités commencent à se voir dans les rencontres de jeunes. Le club envisage de te confronter à une opposition plus relevée, mais rien n'est acquis : tu dois continuer à progresser sans brûler les étapes.",
      impact: { exposure: 2, confidence: 1, fatigue: 1 } });
  }
  if (trajectory === "classic" && age >= 8 && age <= 14 &&
      appearances >= 12 && participation >= 0.65 && starterShare >= 0.5 &&
      available("trajectory-steady-trust", 4)) {
    candidates.push({ id: "trajectory-steady-trust", title: "La confiance se construit",
      text: "Ton éducateur remarque surtout ta régularité. Tu n'es pas forcément le joueur le plus spectaculaire, mais tu réponds présent et tu comprends de mieux en mieux le jeu.",
      impact: { coachTrust: 2, confidence: 1, awareness: 1 } });
  }
  if (trajectory === "atypical" && age >= 11 && age <= 16 &&
      appearances >= 8 && participation >= 0.35 && rating >= 45 &&
      available("trajectory-late-progress", 4)) {
    candidates.push({ id: "trajectory-late-progress", title: "Un progrès que tout le monde ne voit pas",
      text: "Tu n'es pas encore le joueur qui attire les regards. Mais ton éducateur remarque tes progrès dans les déplacements, les efforts et la compréhension des consignes. Il te propose un objectif individuel pour les prochains mois.",
      impact: { training: 2, confidence: 1, coachTrust: 1 } });
  }

  if (age >= 7 && age <= 12 && appearances >= 6 && participation >= 0.30 &&
      Boolean(career.location?.region || career.location?.city) && available("local-youth-football-day", 3)) {
    candidates.push({ id: "local-youth-football-day", title: "Une journée de football dans ton secteur",
      text: "Ton éducateur te propose de participer à une journée réunissant plusieurs équipes de jeunes du secteur. Tu découvriras une opposition différente et de nouveaux joueurs. Ce rendez-vous local n’est pas une détection professionnelle et ne garantit aucun contact avec un club.",
      impact: { exposure: 1, awareness: 1, confidence: 1, fatigue: 0.5 } });
  }
  if (age >= 9 && age <= 13 && rating >= 58 && appearances >= 10 && participation >= 0.45 &&
      available("local-club-follow-up", 4)) {
    candidates.push({ id: "local-club-follow-up", title: "Ton éducateur évoque un niveau supérieur",
      text: "Après plusieurs prestations régulières, ton éducateur estime que tu pourrais te confronter à un niveau supérieur. Il te propose d'identifier avec tes parents un club adapté dans ton secteur. Aucun club ne t'a encore contacté : il s'agit d'une piste à explorer, pas d'une invitation ni d'une offre.",
      impact: { exposure: 2, confidence: 1, awareness: 1 } });
  }

  if (age >= 14 && rating >= 60 && appearances >= 10 && participation >= 0.45 && available("scout-observation", 5)) {
    candidates.push({ id: "scout-observation", title: "Un recruteur prend des notes",
      text: "Un observateur assiste à plusieurs de tes matchs. Il ne promet rien, mais ton nom entre dans son suivi." + getScoutObservationLine(career),
      impact: { exposure: 3, confidence: 1 } });
  }
  if (age >= 12 && appearances >= 8 && starterShare >= 0.65 && available("competition-arrival", 4)) {
    candidates.push({ id: "competition-arrival", title: "Un concurrent arrive à ton poste",
      text: "Le club accueille un joueur qui évolue au même poste. La hiérarchie va être remise en jeu à l’entraînement.",
      impact: { playingTime: -3, confidence: -1 } });
  }
  if (age >= 16 && rating >= 57 && appearances >= 12 &&
      (career.currentClub?.academy || career.currentClub?.trainingCenterAccredited) &&
      available("first-team-training", 5)) {
    candidates.push({ id: "first-team-training", title: "Une séance avec les seniors",
      text: "Le staff t’invite à découvrir une séance du groupe senior. C’est une observation, pas une promotion.",
      impact: { exposure: 2, awareness: 1, fatigue: 1 } });
  }
  if (age >= 13 && rating >= 50 && appearances >= 8 && participation < 0.4 && available("coach-review", 3)) {
    candidates.push({ id: "coach-review", title: "Le coach veut te relancer",
      text: "Malgré un temps de jeu limité, le staff apprécie ton travail. Une nouvelle occasion pourrait se présenter si tu restes régulier.",
      impact: { playingTime: 2, confidence: 1, awareness: 1 } });
  }
  if (age >= 13 && age <= 16 && rating >= 58 && appearances >= 12 && starterShare >= 0.55 &&
      participation >= 0.5 && available("territorial-detection", 5)) {
    candidates.push({ id: "territorial-detection", title: "Un rassemblement de détection territorial",
      text: "Tes performances régulières attirent l’attention d’un encadrement local. Une invitation à un rassemblement d’observation est évoquée, sans garantie de sélection.",
      impact: { exposure: 2, confidence: 1, fatigue: 1 } });
  }
  const injuryReturnEvent = getInjuryReturnStoryEvent(previousSeason);
  if (injuryReturnEvent && available("injury-return", 4)) candidates.push(injuryReturnEvent);
  const recentMove = career.clubHistory?.slice(-1)[0];
  const arrivedThisSeason = recentMove && recentMove.nextClub === career.currentClub?.name && Number(recentMove.age) === age;
  if (arrivedThisSeason && age >= 12 && appearances >= 6 && available("new-club-adaptation", 3)) {
    candidates.push({ id: "new-club-adaptation", title: "Trouver tes marques dans ton nouveau club",
      text: "Les automatismes ne sont pas encore installés. Le staff attend de voir comment tu assimiles les consignes et trouves ta place dans le groupe.",
      impact: { awareness: 1, confidence: -1 } });
  }
  return candidates;
}
window.getCareerStoryEventCandidates = getCareerStoryEventCandidates;

function getCareerStoryEvent(career, previousSeason, randomValue = Math.random()) {
  const candidates = getCareerStoryEventCandidates(career, previousSeason);
  if (!candidates.length) return null;
  const trajectoryCandidates = candidates.filter(item => item.id.startsWith("trajectory-"));
  // Les trajectoires individuelles gardent la priorité : elles structurent la personnalité du joueur.
  if (trajectoryCandidates.length && randomValue <= 0.3) return randomItem(trajectoryCandidates);
  const standoutLocalEvent = candidates.find(item => item.id === "local-club-follow-up");
  const earlyLocalEvent = candidates.find(item => item.id === "local-youth-football-day");
  // Une saison remarquable ouvre une piste de progression plus exigeante avant l'événement générique.
  if (standoutLocalEvent && randomValue <= 0.42) return standoutLocalEvent;
  if (earlyLocalEvent && randomValue <= 0.42) return earlyLocalEvent;
  if (randomValue > 0.14) return null;
  return randomItem(candidates);
}
window.getCareerStoryEvent = getCareerStoryEvent;

function getCareerStoryChoices(eventId) {
  const choices = {
    "trajectory-early-attention": [
      { id: "accept-higher-level", title: "Accepter de jouer plus haut", description: "Tu affrontes une opposition plus forte. Tu peux progresser plus vite, mais aussi perdre du temps de jeu.", impact: { exposure: 2, training: 1, fatigue: 1, playingTime: -1 } },
      { id: "consolidate-first", title: "Consolider ta place actuelle", description: "Tu préfères continuer à jouer régulièrement avant de changer de niveau.", impact: { playingTime: 2, confidence: 1, recovery: 1 } }
    ],
    "trajectory-steady-trust": [
      { id: "ask-more-responsibility", title: "Demander davantage de responsabilités", description: "Tu souhaites prendre progressivement plus de place dans le collectif.", impact: { coachTrust: 2, confidence: 1, playingTime: 1 } },
      { id: "keep-learning", title: "Continuer à apprendre", description: "Tu privilégies les bases, l'écoute et la régularité.", impact: { training: 1, awareness: 1, recovery: 1 } }
    ],
    "trajectory-late-progress": [
      { id: "follow-individual-plan", title: "Suivre le programme individuel", description: "Tu travailles tes points faibles avec patience. Les progrès seront graduels.", impact: { training: 2, confidence: 1, fatigue: 1 } },
      { id: "focus-on-playing-time", title: "Chercher davantage de matchs", description: "Tu demandes à jouer plus souvent pour apprendre en compétition.", impact: { playingTime: 2, confidence: 1, recovery: 1 } }
    ],
    "scout-observation": [
      { id: "request-feedback", title: "Demander un retour au recruteur", description: "Tu montres ton intérêt sans réclamer de promesse. Ton profil gagne en visibilité.", impact: { exposure: 2, confidence: 1 } },
      { id: "stay-focused", title: "Rester concentré sur ton club", description: "Tu privilégies la régularité et la récupération plutôt que de te disperser.", impact: { training: 1, recovery: 1 } }
    ],
    "local-youth-football-day": [
      { id: "accept-local-football-day", title: "Participer à la journée locale", description: "Tu découvres d’autres équipes et affrontes une opposition différente. Tu restes inscrit dans ton club actuel.", impact: { exposure: 1, awareness: 1, confidence: 1, fatigue: 0.5 } },
      { id: "decline-local-football-day", title: "Privilégier les activités de ton club", description: "Tu déclines cette journée pour garder tes repères et ta récupération.", impact: { training: 0.5, recovery: 1, coachTrust: 0.5 } }
    ],
    "local-club-follow-up": [
      { id: "accept-local-follow-up", title: "Demander une démarche vers un club du secteur", description: "Avec tes parents et ton éducateur, tu demandes à être présenté à un club réel de niveau supérieur dans ton secteur. Le club peut refuser ou ne pas répondre : aucun essai ni transfert n’est garanti.", request: "higher-level", impact: { exposure: 1, confidence: 1, awareness: 2 } },
      { id: "stay-with-current-club", title: "Continuer dans ton club actuel", description: "Tu préfères consolider ton niveau et ton temps de jeu avant d'envisager un changement.", impact: { playingTime: 1, training: 1, recovery: 1 } }
    ],
    "competition-arrival": [
      { id: "work-for-place", title: "Répondre par le travail", description: "Tu intensifies ton investissement pour défendre ta place dans la rotation.", impact: { training: 1, playingTime: 1 } },
      { id: "talk-to-coach", title: "Échanger avec le coach", description: "Tu demandes des attentes précises pour savoir comment regagner du temps de jeu.", impact: { confidence: 1, playingTime: 2 } }
    ],
    "first-team-training": [
      { id: "accept-senior-session", title: "Accepter la séance avec les seniors", description: "Tu saisis l’occasion de te montrer, au prix d’une charge supplémentaire.", impact: { exposure: 2, awareness: 1, fatigue: 1 } },
      { id: "prepare-senior-session", title: "Préparer la séance avec le staff", description: "Tu demandes des consignes et privilégies une intégration progressive.", impact: { awareness: 1, recovery: 1 } }
    ],
    "territorial-detection": [
      { id: "attend-detection", title: "Accepter le rassemblement", description: "Tu te rends disponible pour être observé, avec une charge supplémentaire et aucune garantie de suite.", impact: { exposure: 2, awareness: 1, fatigue: 1 } },
      { id: "prioritize-club", title: "Privilégier ton club", description: "Tu déclines cette fois pour consolider ta place et préserver ta récupération.", impact: { playingTime: 1, recovery: 1 } }
    ],
    "injury-return": [
      { id: "progressive-return", title: "Reprendre progressivement", description: "Tu suis les étapes du staff et privilégies une disponibilité durable plutôt qu’un retour précipité.", impact: { recovery: 2, fatigue: -1, confidence: 1 } },
      { id: "push-for-minutes", title: "Demander à retrouver du temps de jeu", description: "Tu veux retrouver rapidement la compétition, mais le staff devra juger ta préparation réelle.", impact: { playingTime: 1, fatigue: 1, confidence: 1 } }
    ],
    "new-club-adaptation": [
      { id: "ask-integration-plan", title: "Demander un plan d’intégration", description: "Tu échanges avec le staff pour clarifier ton rôle et les attentes à ton poste.", impact: { awareness: 2, confidence: 1 } },
      { id: "observe-and-adapt", title: "Observer et t’adapter", description: "Tu prends le temps de comprendre les automatismes du groupe et de retrouver tes repères.", impact: { training: 1, recovery: 1 } }
    ],
    "coach-review": [
      { id: "ask-clear-target", title: "Demander un objectif clair", description: "Tu demandes au coach ce qu’il faut accomplir pour gagner des minutes.", impact: { playingTime: 2, confidence: 1 } },
      { id: "individual-work", title: "Travailler individuellement", description: "Tu privilégies un travail ciblé et une meilleure récupération.", impact: { training: 1, recovery: 1 } }
    ],
    
  };
  return (choices[eventId] || []).map(choice => ({ ...choice, impact: { ...choice.impact } }));
}
window.getCareerStoryChoices = getCareerStoryChoices;

function queueStoryChoiceEffects(career, choice) {
  if (!career || !choice) return false;
  career.pendingStoryChoiceEffects ||= {};
  Object.entries(choice.impact || {}).forEach(([key, value]) => {
    career.pendingStoryChoiceEffects[key] = (Number(career.pendingStoryChoiceEffects[key]) || 0) + Number(value || 0);
  });
  return true;
}
window.queueStoryChoiceEffects = queueStoryChoiceEffects;

function renderStoryEventPanel(season) {
  if (!season?.storyEvent) return "";
  const choices = getCareerStoryChoices(season.storyEvent.id);
  const selected = choices.find(item => item.id === season.storyEventChoice);
  const buttons = choices.map(choice =>
    '<button class="menu-button story-choice-button" data-action="story-event-choice" data-event-id="' + escapeHtml(season.storyEvent.id) + '" data-choice-id="' + escapeHtml(choice.id) + '"><strong>' + escapeHtml(choice.title) + '</strong><small>' + escapeHtml(choice.description) + '</small></button>'
  ).join("");
  return '<div class="story-choice-panel"><h4>' + escapeHtml(season.storyEvent.title) + '</h4><p>' + escapeHtml(season.storyEvent.text) + '</p>' +
    (selected ? '<p class="story-choice-confirmation">Ta décision : <strong>' + escapeHtml(selected.title) + '</strong></p>' : '<p class="story-choice-prompt">Comment souhaites-tu réagir ?</p><div class="story-choice-actions">' + buttons + '</div>') +
    '</div>';
}

function getNewLegendaryMoments(career, season) {
  if (!career || !season) return [];
  const previous = career.seasons || [];
  const priorAppearances = previous.reduce((sum,item)=>sum+Number(item.appearances||0),0);
  const priorGoals = previous.reduce((sum,item)=>sum+Number(item.goals||0),0);
  const priorAssists = previous.reduce((sum,item)=>sum+Number(item.assists||0),0);
  const priorStarts = previous.reduce((sum,item)=>sum+Number(item.starts||0),0);
  const appearances = priorAppearances + Number(season.appearances||0);
  const goals = priorGoals + Number(season.goals||0);
  const assists = priorAssists + Number(season.assists||0);
  const starts = priorStarts + Number(season.starts||0);
  const proBefore = previous.some(item=>item.professionalAppearance===true);
  const proGoalBefore = previous.some(item=>item.professionalAppearance===true&&Number(item.goals||0)>0);
  const referenceSeason = Number(season.rating||0)>=80 && Number(season.appearances||0)>=16;
  const regularStarter = Number(season.appearances||0)>=20 &&
    Number(season.starts||0)/Math.max(1,Number(season.appearances||0))>=0.85 &&
    Number(season.appearances||0)/Math.max(1,Number(season.totalTeamMatches||season.appearances||1))>=0.7;
  const definitions = [
    {id:"first-pro-goal",condition:season.professionalAppearance===true&&Number(season.goals||0)>0&&!proGoalBefore,title:"Premier but professionnel",description:"Tu marques pour la première fois dans une compétition disputée sous statut professionnel. Un moment rare, au terme d'un parcours qui t'a mené jusque-là.",icon:"🌟",rarity:"Moment exceptionnel",priority:100},
    {id:"professional-debut",condition:career.professional===true&&Number(season.age||0)>=18&&Number(season.appearances||0)>0&&!proBefore,title:"Les débuts professionnels",description:"Tu fais tes premiers pas en compétition sous statut professionnel. Une étape que beaucoup de joueurs poursuivent sans jamais l'atteindre.",icon:"⭐",rarity:"Moment exceptionnel",priority:95},
    {id:"250-appearances",condition:priorAppearances<250&&appearances>=250,title:"Le cap des 250 matchs",description:"Deux cent cinquante apparitions officielles : une longévité remarquable, construite saison après saison.",icon:"🏟️",rarity:"Très rare",priority:90},
    {id:"500-appearances",condition:priorAppearances<500&&appearances>=500,title:"Le cap des 500 matchs",description:"Cinq cents apparitions au compteur. Tu as bâti une carrière d'une longévité exceptionnelle.",icon:"🏆",rarity:"Légendaire",priority:89},
    {id:"50-goals",condition:priorGoals<50&&goals>=50,title:"Les 50 buts en carrière",description:"Cinquante buts inscrits au fil des saisons : une marque de régularité offensive qui mérite d'être célébrée.",icon:"🔥",rarity:"Très rare",priority:85},
    {id:"100-goals",condition:priorGoals<100&&goals>=100,title:"Les 100 buts en carrière",description:"Cent buts en carrière. Tu as laissé une empreinte durable dans les défenses que tu as affrontées.",icon:"💯",rarity:"Légendaire",priority:84},
    {id:"50-assists",condition:priorAssists<50&&assists>=50,title:"Les 50 passes décisives",description:"Cinquante dernières passes décisives : ton influence sur le jeu dépasse largement tes propres buts.",icon:"🎯",rarity:"Très rare",priority:80},
    {id:"100-starts",condition:priorStarts<100&&starts>=100,title:"100 titularisations",description:"Cent fois choisi au coup d'envoi. Tu as gagné la confiance de plusieurs staffs dans la durée.",icon:"👕",rarity:"Rare",priority:70},
    {id:"10-seasons",condition:previous.length<10&&previous.length+1>=10,title:"Dix saisons au compteur",description:"Dix saisons de football, de choix et de persévérance. Une carrière déjà riche en chapitres.",icon:"📖",rarity:"Rare",priority:65},
    {id:"reference-season",condition:referenceSeason&&!previous.some(item=>Number(item.rating||0)>=80&&Number(item.appearances||0)>=16),title:"Une saison référence",description:"Une note d'au moins 80 confirmée par seize apparitions ou plus : une saison de très haut niveau.",icon:"💎",rarity:"Rare",priority:60},
    {id:"regular-starter",condition:regularStarter&&!previous.some(item=>Number(item.appearances||0)>=20&&Number(item.starts||0)/Math.max(1,Number(item.appearances||0))>=0.85&&Number(item.appearances||0)/Math.max(1,Number(item.totalTeamMatches||item.appearances||1))>=0.7),title:"Un titulaire incontournable",description:"Tu as débuté au moins 85 % de tes apparitions et participé à 70 % des matchs possibles. Tu es devenu un élément majeur de l'équipe.",icon:"🟢",rarity:"Rare",priority:55}
  ];
  const alreadyEarned=new Set((career.legendaryMoments||[]).map(item=>item.id));
  const currentEligible=definitions.filter(item=>item.condition&&!alreadyEarned.has(item.id)).map(item=>({
    id:item.id,title:item.title,description:item.description,icon:item.icon,rarity:item.rarity,priority:item.priority,
    age:Number(season.age||career.age||0),clubName:season.clubName||career.currentClub?.name||"Club non renseigné",year:season.year||""
  }));
  const pending=(career.pendingLegendaryMoments||[]).filter(item=>!alreadyEarned.has(item.id));
  const combined=[...pending,...currentEligible];
  const unique=[...new Map(combined.map(item=>[item.id,item])).values()].sort((a,b)=>Number(b.priority||0)-Number(a.priority||0));
  if(!unique.length) return [];
  const moment=unique[0];
  career.pendingLegendaryMoments=unique.slice(1);
  return [{
    id:moment.id,title:moment.title,description:moment.description,icon:moment.icon,rarity:moment.rarity,
    age:Number(moment.age||season.age||career.age||0),clubName:moment.clubName||season.clubName||career.currentClub?.name||"Club non renseigné",
    year:moment.year||season.year||""
  }];
}
window.getNewLegendaryMoments = getNewLegendaryMoments;

function renderLegendaryMoments(moments, compact = false) {
  if (!moments?.length) return "";
  return '<section class="legendary-moments' + (compact ? ' is-compact' : '') + '">' +
    '<div class="legendary-moments-heading"><span>✦</span><div><h3>Moments légendaires</h3><p>Des étapes réellement franchies dans ta carrière.</p></div></div>' +
    '<div class="legendary-moments-grid">' + moments.map(moment =>
      '<article class="legendary-moment-card"><span class="legendary-moment-icon">' + escapeHtml(moment.icon || "★") +
      '</span><div><small>' + escapeHtml(moment.rarity || "Moment fort") + '</small><strong>' +
      escapeHtml(moment.title) + '</strong><p>' + escapeHtml(moment.description) +
      '</p><span class="legendary-moment-meta">' + escapeHtml(String(moment.age || "") + " ans · " + (moment.clubName || "") + (moment.year ? " · " + moment.year : "")) +
      '</span><button type="button" class="legendary-share-button" data-action="share-legendary-moment" data-moment-id="' + escapeHtml(moment.id) + '">Partager ce moment</button></div></article>'
    ).join("") + '</div></section>';
}
window.renderLegendaryMoments = renderLegendaryMoments;

function getAcademyRecruitmentAgeFactor(age) {
  const value = Number(age || 0);
  // Les premiers suivis structurés peuvent commencer avant 10 ans,
  // mais restent rares et ne signifient pas une entrée immédiate en centre.
  if (value >= 8 && value <= 9) return 0.18;
  if (value >= 10 && value <= 12) return 0.55;
  if (value >= 13 && value <= 15) return 1;
  if (value >= 16 && value <= 17) return 0.72;
  return 0;
}
window.getAcademyRecruitmentAgeFactor = getAcademyRecruitmentAgeFactor;

function simulateSeasonScreen(careerId) {
  const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
  activeCareerId = careerId;
  const alreadySimulated = career.seasons.find(item => item.seasonNumber === career.seasonNumber);
  if (alreadySimulated) return seasonResultScreen(careerId, 1);
  const decisions = career.decisions.filter(item => item.seasonNumber === career.seasonNumber);
  if (decisions.length !== 2) {
    showToast("Les deux choix de la saison sont nécessaires.");
    return seasonDecisionScreen(careerId, decisions.length);
  }

  const age = career.age;
  const eventParts = [];
  if (career.pendingPositionChange) {
    eventParts.push(`Après observation de tes qualités, le coach te fait essayer le poste de ${career.pendingPositionChange.to} (tu jouais ${career.pendingPositionChange.from}).`);
  }
  const previousSeasonForEvent = career.seasons[career.seasons.length - 1] || null;
  const storyEvent = getCareerStoryEvent(career, previousSeasonForEvent);
  if (storyEvent) {
    if (storyEvent.id === "scout-observation") {
      career.scoutingObservations ||= [];
      career.scoutingObservations.push({
        age,
        seasonNumber: career.seasonNumber,
        clubName: career.currentClub?.name || "Club actuel",
        stage: "observation",
        outcome: "observed",
        reason: "Un observateur suit les performances sans invitation ni promesse de recrutement.",
        recordedAt: new Date().toISOString()
      });
      if (career.scoutingObservations.length > 40) career.scoutingObservations.shift();
    }
    Object.entries(storyEvent.impact || {}).forEach(([key, value]) => {
      career.pendingEffects[key] = (career.pendingEffects[key] || 0) + value;
    });
    career.storyEvents.push({ id: storyEvent.id, seasonNumber: career.seasonNumber, age, choice: null });
    eventParts.push(`${storyEvent.title} : ${storyEvent.text}`);
  }
  const effects = career.pendingEffects;
  const effect = key => Number(effects[key] || 0);
  const skillGains = career.pendingSkillGains || {};
  const skillNames = {
    control: "contrôle", technique: "technique", passing: "passes",
    pace: "vitesse", power: "puissance", stamina: "endurance",
    finishing: "finition", defending: "défense", vision: "vision du jeu",
    acceleration: "accélération", agility: "agilité", dribbling: "dribble",
    aerial: "jeu aérien", positioning: "placement", composure: "sang-froid",
    reflexes: "réflexes", handling: "prises de balle", diving: "détente",
    kicking: "jeu au pied", command: "commandement"
  };
  const skillGainSummary = [];
  const trainingSkillGains = [];
  const competitionSkillGains = [];
  const attributesBefore = { ...career.player.attributes };
  const currentSeasonFocus = {};
  const trainingFocus = {};
  const competitionFocus = {};
  decisions.forEach(decision => Object.entries(decision.skills || {}).forEach(([key, amount]) => {
    const numericAmount = Number(amount || 0);
    currentSeasonFocus[key] = (currentSeasonFocus[key] || 0) + numericAmount;
    const target = Number(decision.index) === 0 ? trainingFocus : competitionFocus;
    target[key] = (target[key] || 0) + numericAmount;
  }));
  // Les deux décisions influencent les attributs, mais leurs contributions
  // restent séparées dans le bilan. La progression réelle est calculée une
  // seule fois par compétence afin de préserver le plafonnement du moteur.
  const decisionFocus = { ...currentSeasonFocus };
  Object.entries(skillGains).forEach(([key, amount]) => {
    if (!Object.prototype.hasOwnProperty.call(career.player.attributes, key)) return;
    const previousFocus = Math.max(0, Number(career.developmentProfile.focusCounts[key] || 0) - Number(currentSeasonFocus[key] || 0));
    const environment = getClubDevelopmentEnvironment(career.currentClub);
    const progression = calculateAttributeProgression(career, key, amount, age, previousFocus, environment.growth);
    const before = career.player.attributes[key];
    career.player.attributes[key] = clamp(Math.round((before + progression.gain) * 10) / 10, 1, progression.ceiling);
    const actualGain = Math.round((career.player.attributes[key] - before) * 10) / 10;
    if (actualGain > 0) {
      const label = `+${actualGain} ${skillNames[key] || key}`;
      skillGainSummary.push(label);
      const trainingAmount = Number(trainingFocus[key] || 0);
      const competitionAmount = Number(competitionFocus[key] || 0);
      const totalDecisionAmount = trainingAmount + competitionAmount;
      const trainingGain = totalDecisionAmount > 0
        ? Math.round(actualGain * trainingAmount / totalDecisionAmount * 10) / 10
        : 0;
      const competitionGain = Math.round((actualGain - trainingGain) * 10) / 10;
      if (trainingGain > 0) trainingSkillGains.push(`+${trainingGain} ${skillNames[key] || key}`);
      if (competitionGain > 0) competitionSkillGains.push(`+${competitionGain} ${skillNames[key] || key}`);
    }
  });
  const ratingBefore = career.stats.rating;
  const baseMatches = age <= 7 ? 18 : age <= 10 ? 22 : age <= 14 ? 26 : 30;
  const traits = career.player.qualities || [];
  const attributes = career.player.attributes;
  const clubReputation = Number(career.currentClub.reputation || 15);
  const teamChanceFactor = clamp(0.78 + (clubReputation - 20) / 140, 0.62, 1.28);
  const fatigueAvailability = clamp(1 - Math.max(0, effect("fatigue") - effect("recovery")) * 0.035, 0.55, 1);
  const previousSeason = career.seasons[career.seasons.length - 1] || null;
  const previousParticipation = previousSeason ? previousSeason.appearances / Math.max(1, previousSeason.totalTeamMatches || previousSeason.appearances) : null;
  const previousStarterShare = previousSeason ? previousSeason.starts / Math.max(1, previousSeason.appearances) : null;
  const competitionPressure = clamp((clubReputation - ratingBefore) / 100, -0.12, 0.16);
  const clubPositionNeed = getPositionRecruitmentNeed(career, career.currentClub);
  const positionCompetitionPressure = clamp((58 - clubPositionNeed) / 180, -0.08, 0.20);
  const squadLevelGap = clamp((clubReputation - ratingBefore) / 120, -0.12, 0.18);
  const previousRolePenalty = previousSeason
    ? ["Hors rotation", "Remplaçant"].includes(previousSeason.squadRole) ? 0.035
      : ["Remplaçant / rotation limitée", "Rotation"].includes(previousSeason.squadRole) ? 0.018 : 0
    : 0;
  const clubEnvironment = getClubDevelopmentEnvironment(career.currentClub);
  const recentFormAdjustment = previousSeason
    ? clamp((previousParticipation - 0.5) * 0.16 + (previousStarterShare - 0.45) * 0.10 +
      (Number(previousSeason.rating || ratingBefore) - ratingBefore) * 0.002, -0.13, 0.13)
    : 0;
  const coachTrustBefore = clamp(Number(career.coachTrust ?? 50), 0, 100);
  const coachTrustOffset = (coachTrustBefore - 50) / 400;
  const playerReadiness = getPlayerReadinessProfile(career);
  const rivalCompetition = getRivalCompetitionEffect(career);
  const positionAdaptationPenalty = career.player.positionAdaptationSeasons > 0 ? 0.06 : 0;
  const selectionRate = clamp(
    (age <= 7 ? 0.70 : age <= 10 ? 0.60 : 0.42) + (ratingBefore - 35) / 180 +
    (clubReputation - 20) / 320 + effect("confidence") / 55 + recentFormAdjustment - competitionPressure -
    positionCompetitionPressure * 0.72 - squadLevelGap * 0.28 - previousRolePenalty +
    coachTrustOffset + getPositionSkillFit(career.player.position, attributes) + playerReadiness.selectionAdjustment - positionAdaptationPenalty -
    rivalCompetition.selectionPenalty + clubEnvironment.selection,
    age <= 7 ? 0.42 : 0.12,
    0.97
  );
  let appearances = Math.max(0, Math.min(baseMatches, Math.round(baseMatches * selectionRate * fatigueAvailability)));
  const startingRate = clamp(
    (age <= 7 ? 0.48 : age <= 10 ? 0.38 : 0.22) + (ratingBefore - 30) / 160 +
    effect("playingTime") / 26 - effect("fatigue") / 42 +
    (previousStarterShare === null ? 0 : (previousStarterShare - 0.45) * 0.20) -
    competitionPressure * 0.55 - positionCompetitionPressure * 0.9 -
    squadLevelGap * 0.35 - previousRolePenalty * 0.7 + coachTrustOffset * 0.7 +
    getPositionSkillFit(career.player.position, attributes) * 0.7 + playerReadiness.selectionAdjustment * 0.8 - positionAdaptationPenalty * 0.6 -
    rivalCompetition.starterPenalty + clubEnvironment.selection * 0.65,
    0.08,
    age <= 7 ? 0.82 : 0.88
  );
  let starts = Math.min(appearances, Math.round(appearances * startingRate));
  let substitutes = Math.max(0, appearances - starts);
  const position = career.player.position;
  if (positionCompetitionPressure >= 0.12 && squadLevelGap > 0.04) {
    eventParts.push("La concurrence est dense à ton poste et le niveau attendu dans ce club est élevé. Tu dois encore convaincre le staff pour gagner des titularisations.");
  } else if (positionCompetitionPressure <= -0.04) {
    eventParts.push("Le club semble avoir un besoin plus marqué à ton poste. C'est une opportunité, mais tes performances restent déterminantes.");
  }

  // Le risque suit l'exposition réelle, la charge de fatigue et les antécédents récents.
  const injuryRisk = calculateSeasonInjuryRisk({
    age, appearances, totalMatches: baseMatches,
    stamina: attributes.stamina + (traits.includes("Endurant") ? 13 : 0),
    agility: attributes.agility,
    fatigue: effect("fatigue"), recovery: effect("recovery"),
    injuryHistory: career.injuryHistory || []
  });
  let injury = null;
  let missedMatches = 0;
  if (appearances > 0 && Math.random() < injuryRisk) {
    const roll = Math.random();
    injury = roll < 0.62 ? { type: "Lésion musculaire légère", weeks: 1 + Math.floor(Math.random() * 3), severity: "légère" } : roll < 0.91 ? { type: "Entorse ou contusion", weeks: 3 + Math.floor(Math.random() * 5), severity: "modérée" } : { type: "Blessure sérieuse", weeks: 8 + Math.floor(Math.random() * 9), severity: "sérieuse" };
    missedMatches = Math.min(appearances, Math.ceil((injury.weeks / 36) * baseMatches));
    appearances -= missedMatches;
    starts = Math.min(starts, appearances);
    substitutes = Math.max(0, appearances - starts);
    eventParts.push(`Blessure : ${injury.type.toLowerCase()} (${injury.weeks} semaine(s) d’indisponibilité estimée). Tu manques environ ${missedMatches} match(s) et dois respecter la reprise.`);
    career.injuryHistory ||= [];
    career.injuryHistory.push({ age, year: career.year, ...injury, missedMatches });
  }
  // Les jeunes sont souvent plus directement décisifs dans les petits formats
  // et les championnats de jeunes. À l'âge senior, l'efficacité dépend davantage
  // du niveau réel du joueur par rapport à celui de son environnement.
  const ageScoringFactor = age <= 6 ? 2.5
    : age <= 7 ? 2.05
      : age <= 10 ? 1.65
        : age <= 14 ? 1.35
          : age <= 17 ? 1.12
            : age <= 21 ? 0.92
              : age <= 28 ? 0.78 : 0.68;
  const youthOpenGameFactor = getYouthOpenGameFactor(age);
  const youthProductionFactors = getYouthProductionFactors(age);
  const defensiveDifficultyFactor = getScoringDifficultyFactor(age, clubReputation);
  const levelScoringFactor = clamp(0.9 + (ratingBefore - clubReputation) * 0.012, 0.58, 1.28);
  const goalBaseRate = position === "Attaquant" ? 0.15
    : position === "Milieu" ? 0.052
      : position === "Défenseur" ? 0.019 : 0.002;
  const assistBaseRate = position === "Attaquant" ? 0.047
    : position === "Milieu" ? 0.074
      : position === "Défenseur" ? 0.024 : 0.003;
  const performance = getAttributePerformanceFactors(attributes);
  const {
    finishing: finishingFactor, pace: paceFactor, acceleration: accelerationFactor,
    passing: passingFactor, vision: visionFactor, control: controlFactor,
    technique: techniqueFactor, dribbling: dribblingFactor, agility: agilityFactor,
    positioning: positioningFactor, composure: composureFactor, power: powerFactor,
    aerial: aerialFactor, defending: defendingFactor
  } = performance;
  const traitFactor = (name, bonus) => traits.includes(name) ? bonus : 1;
  // Le rôle spécialisé nuance les occasions : il ne remplace jamais le poste,
  // le niveau, l'âge ou les qualités individuelles du joueur.
  const specialty = getPositionSpecialty(position, attributes);
  const specialtyRateFactors = {
    "Buteur": { goals: 1.16, assists: 0.88 },
    "Ailier": { goals: 0.94, assists: 1.18 },
    "Attaquant de soutien": { goals: 0.91, assists: 1.16 },
    "Meneur de jeu": { goals: 0.84, assists: 1.22 },
    "Milieu récupérateur": { goals: 0.82, assists: 0.92 },
    "Relayeur": { goals: 0.96, assists: 1.08 },
    "Défenseur central": { goals: 0.88, assists: 0.84 },
    "Latéral": { goals: 0.86, assists: 1.16 },
    "Profil polyvalent": { goals: 1, assists: 1 }
  };
  const specialtyRates = specialtyRateFactors[specialty?.name] || { goals: 1, assists: 1 };
  const attributeDelta = key => Math.max(0, Number(attributes[key] || 0) - Number(attributesBefore[key] || 0));
  const goalFocus = Number(decisionFocus.finishing || 0) * 0.014 +
    Number(decisionFocus.positioning || 0) * 0.009 +
    Number(decisionFocus.composure || 0) * 0.007 +
    Number(decisionFocus.dribbling || 0) * 0.005;
  const assistFocus = Number(decisionFocus.passing || 0) * 0.014 +
    Number(decisionFocus.vision || 0) * 0.012 +
    Number(decisionFocus.control || 0) * 0.008 +
    Number(decisionFocus.technique || 0) * 0.005;
  const goalDevelopmentFactor = clamp(1 + goalFocus +
    attributeDelta("finishing") * 0.012 + attributeDelta("positioning") * 0.007 +
    attributeDelta("composure") * 0.005 + effect("confidence") * 0.006 +
    effect("training") * 0.004, 0.88, 1.16);
  const assistDevelopmentFactor = clamp(1 + assistFocus +
    attributeDelta("passing") * 0.012 + attributeDelta("vision") * 0.010 +
    attributeDelta("control") * 0.006 + attributeDelta("technique") * 0.005 +
    effect("awareness") * 0.007 + effect("exposure") * 0.004, 0.88, 1.16);
  const goalChance = clamp(goalBaseRate * specialtyRates.goals * teamChanceFactor * ageScoringFactor * youthOpenGameFactor * youthProductionFactors.goals * defensiveDifficultyFactor * levelScoringFactor * finishingFactor * controlFactor * techniqueFactor * goalDevelopmentFactor *
    (position === "Attaquant" ? paceFactor * accelerationFactor * dribblingFactor * agilityFactor * positioningFactor * composureFactor * powerFactor * aerialFactor : position === "Milieu" ? dribblingFactor * agilityFactor * positioningFactor * composureFactor * powerFactor * aerialFactor : defendingFactor * positioningFactor * aerialFactor * powerFactor) *
    traitFactor("Rapide", 1.04) * traitFactor("Explosif", 1.03) *
    traitFactor("Finition", 1.08) * traitFactor("Sens du placement", 1.04) *
    traitFactor("Dribbleur", position === "Attaquant" || position === "Milieu" ? 1.025 : 1) *
    traitFactor("Jeu de tête", position === "Attaquant" || position === "Défenseur" ? 1.035 : 1) *
    traitFactor("Sang-froid", 1.025), 0.001, age <= 7 ? 1.05 : age <= 10 ? 0.95 : age <= 14 ? 0.72 : age <= 17 ? 0.50 : 0.32);
  const assistChance = clamp(assistBaseRate * specialtyRates.assists * teamChanceFactor * ageScoringFactor * youthOpenGameFactor * youthProductionFactors.assists * defensiveDifficultyFactor * levelScoringFactor * passingFactor * visionFactor * controlFactor * techniqueFactor * assistDevelopmentFactor *
    (position === "Attaquant" ? dribblingFactor * agilityFactor * accelerationFactor * composureFactor : position === "Milieu" ? dribblingFactor * agilityFactor * accelerationFactor * positioningFactor * composureFactor : positioningFactor * composureFactor) *
    traitFactor("Ambidextre", 1.04) * traitFactor("Qualité de passe", 1.08) *
    traitFactor("Vision du jeu", 1.07) * traitFactor("Technique", 1.025) *
    traitFactor("Dribbleur", 1.035), 0.001, age <= 7 ? 1.00 : age <= 10 ? 0.90 : age <= 14 ? 0.65 : age <= 17 ? 0.42 : 0.22);
  let goals = 0;
  let assists = 0;
  let expectedGoals = 0;
  let expectedAssists = 0;
  // Projection statistique du modèle, distincte du résultat réellement obtenu.
  // Une entrée en jeu pèse moins qu'une titularisation.
  for (let match = 0; match < appearances; match += 1) {
    const involvement = match < starts ? 1 : 0.38;
    expectedGoals += goalChance * involvement;
    expectedAssists += assistChance * involvement;
    // Un match de jeunes peut produire plusieurs buts et passes : on tire un
    // nombre d'actions de type Poisson plutôt que de plafonner à une seule.
    goals += samplePoissonCount(goalChance * involvement);
    assists += samplePoissonCount(assistChance * involvement);
  }
  // Indice défensif estimé depuis les qualités : pas un décompte d'actions réelles.
  let defensiveContribution = null;
  if (position === "Défenseur" || position === "Milieu") {
    const defensiveWeights = specialty?.name === "Milieu récupérateur"
      ? {defending:.24,stamina:.20,positioning:.18,agility:.12,power:.10,passing:.08,composure:.08}
      : specialty?.name === "Latéral"
        ? {defending:.22,positioning:.16,stamina:.16,pace:.14,acceleration:.12,agility:.08,passing:.06,composure:.06}
        : position === "Défenseur"
          ? {defending:.30,positioning:.22,aerial:.14,power:.12,stamina:.10,composure:.07,passing:.05}
          : {defending:.16,positioning:.14,stamina:.16,agility:.10,power:.08,passing:.14,vision:.12,composure:.10};
    const weighted = Object.entries(defensiveWeights).reduce((sum,[key,weight]) =>
      sum + clamp(Number(attributes[key] || 0),0,99) * weight,0);
    defensiveContribution = Math.round(weighted);
  }
  const seasonTarget = career.pendingSeasonTarget;
  let targetAchieved = null;
  let targetTrustDelta = 0;
  if (seasonTarget) {
    if (seasonTarget.type === "goals") targetAchieved = goals >= seasonTarget.value;
    if (seasonTarget.type === "assists") targetAchieved = assists >= seasonTarget.value;
    if (seasonTarget.type === "starts") targetAchieved = starts / Math.max(1, appearances) >= seasonTarget.value;
    eventParts.push(targetAchieved
      ? "Objectif atteint : " + seasonTarget.label + ". Cette réussite renforce ta confiance."
      : "Objectif non atteint : " + seasonTarget.label + ". Le coach attendra de voir ta réaction la saison prochaine.");
    career.pendingEffects.confidence = (career.pendingEffects.confidence || 0) + (targetAchieved ? 0.8 : -0.45);
    targetTrustDelta = targetAchieved ? 2.2 : -1.4;
  }
  const staminaRelief = Math.max(0, (career.player.attributes.stamina - 35) * 0.025);
  const fatiguePenalty = Math.max(0, effect("fatigue") - effect("recovery") - staminaRelief -
    (traits.includes("Endurant") ? 1.2 : 0) - (traits.includes("Puissant") ? 0.4 : 0) -
    (traits.includes("Calme") || traits.includes("Sang-froid") ? 0.5 : 0));
  // Développement volontairement lent : le potentiel n'est pas le niveau actuel.
  // La progression ralentit à mesure que le joueur approche de son plafond individuel.
  const potentialCeiling = clamp(28 + career.talent * 0.68, 32, 96);
  const remainingPotential = clamp((potentialCeiling - ratingBefore) / Math.max(12, potentialCeiling - 20), 0, 1);
  const ageDevelopment = age <= 12 ? 0.72 : age <= 17 ? 1 : age <= 23 ? 0.72 : age <= 28 ? 0.38 : 0.12;
  const trainingContribution = clamp(effect("training"), -3, 3) * 0.16;
  const learningContribution =
    (traits.includes("Intelligent") ? 0.08 : 0) +
    (traits.includes("Vif d'esprit") ? 0.06 : 0) +
    (traits.includes("Observateur") ? 0.06 : 0) +
    (traits.includes("Technique") ? 0.015 : 0) +
    (traits.includes("Polyvalent") ? 0.015 : 0);
  const attributeAverage = getPositionOverall(career) === null
    ? 35
    : getPositionOverall(career) * 5;
  const attributeContribution = (attributeAverage - 35) * 0.003;
  const developmentIdentity = getDevelopmentIdentity(career);
  const masteryContribution = developmentIdentity.established
    ? clamp((developmentIdentity.points - 3.5) * 0.012, 0, 0.075)
    : 0;
  const growth = clamp(
    (0.12 + career.talent / 180 + trainingContribution + learningContribution + attributeContribution +
      masteryContribution + effect("awareness") * 0.035 + effect("recovery") * 0.025 + effect("strength") * 0.04 -
      fatiguePenalty * 0.12) * remainingPotential * ageDevelopment + (Math.random() - 0.5) * 0.42,
    -0.65,
    1.05
  );
  const rating = clamp(Math.round(ratingBefore + growth), 1, potentialCeiling);
  if (developmentIdentity.established && career.developmentProfile.lastAnnouncedPath !== developmentIdentity.skill) {
    eventParts.push("Un profil commence à se dessiner : ton travail répété autour de " + developmentIdentity.focus + " devient une vraie caractéristique de ton jeu. Cela peut t'aider à gagner ta place dans un rôle adapté, mais tu devras aussi entretenir les autres aspects de ton football.");
    career.developmentProfile.lastAnnouncedPath = developmentIdentity.skill;
  } else if (developmentIdentity.established && developmentIdentity.points >= 7.5 &&
      !career.developmentProfile.masteryMilestone) {
    eventParts.push("Le travail accumulé autour de " + developmentIdentity.focus + " atteint un nouveau palier. Les progrès sont plus nets, mais les adversaires chercheront aussi à limiter cette force.");
    career.developmentProfile.masteryMilestone = true;
  }
  const contribution = goals * 2 + assists + Math.round(starts / 5) + effect("exposure");
  career.stats.appearances += appearances;
  career.stats.starts += starts;
  career.stats.goals += goals;
  career.stats.assists += assists;
  career.stats.rating = rating;

  const participationRate = appearances / Math.max(1, baseMatches);
  const starterShareForTrust = starts / Math.max(1, appearances);
  const choiceTrustDelta =
    effect("confidence") * 1.15 + effect("awareness") * 0.45 +
    effect("playingTime") * 0.65 + effect("recovery") * 0.2 -
    Math.max(0, effect("fatigue")) * 0.22;
  const performanceTrustDelta =
    (participationRate - 0.45) * 2.5 +
    (rating - ratingBefore) * 0.35 +
    (starterShareForTrust - 0.45) * 1.2;
  const trustDelta = clamp(choiceTrustDelta + performanceTrustDelta + targetTrustDelta, -4, 4);
  career.coachTrust = clamp(coachTrustBefore + trustDelta, 0, 100);
  career.lastCoachTrustChange = Math.round((career.coachTrust - coachTrustBefore) * 10) / 10;
  if (career.lastCoachTrustChange >= 1.5) {
    eventParts.push("Tes choix et ta régularité renforcent la confiance du staff. Tu pars avec un peu plus de crédit pour la suite.");
  } else if (career.lastCoachTrustChange <= -1.5) {
    eventParts.push("Le staff attend davantage de constance. Tu devras regagner sa confiance par tes prochaines séances et tes performances.");
  }

  // Les essais peuvent être proposés dès le plus jeune âge, mais uniquement
  // si les performances observées justifient l'intérêt d'un autre club.
  // Sans niveau suffisant, aucun autre club n'apparaît dans les choix.
  if (!career.academy && age >= 5 && age <= 35 &&
      age - (career.lastAcademyContactAge ?? -10) >= 1 && !career.interests.length) {
    const playingTimeRate = starts / Math.max(1, appearances);
    const recruitmentPerformance = getRecruitmentPerformanceIndex({ rating, appearances, totalTeamMatches: baseMatches, starts, goals, assists }, position);
    const currentClubEnvironment = getClubDevelopmentEnvironment(career.currentClub);
    const exposure = clamp((effect("exposure") + 2 + (traits.includes("Observateur") ? 1 : 0)) / 5, 0.35, 1.15) *
      (1 + currentClubEnvironment.exposure);
    const localCandidates = [];
    const academyCandidates = [];
    const localNames = getAmateurClubPool(career.location).filter(name => name !== career.currentClub.name);
    localNames.forEach((name, index) => {
      const details = career.location.clubDetails?.[name] || {};
      if (age < (details.minAge ?? 5) || age > getClubMaximumAge(details, 35) || isClubEligibleAtAge(details, age) === false) return;
      const clubReputation = Number(details.reputation ?? 15);
      const lowerLevelOption = clubReputation <= Number(career.currentClub.reputation || 15) - 4;
      const requiredRating = lowerLevelOption ? Math.max(27, 33 + Math.max(0, clubReputation - 12) * 0.22) : 38 + Math.max(0, clubReputation - 20) * 0.35;
      if (rating < requiredRating || starts < (lowerLevelOption ? 1 : 3)) return;
      localCandidates.push(makeClub(name, career.location, age, index, {
        locationPrecision: career.location.clubsPrecision === "city" ? "city" : "regional",
        ...details,
        contact: true,
        contactAge: age,
        trialChance: clamp(0.3 + (rating - requiredRating) * 0.025 + playingTimeRate * 0.12 + (career.coachTrust - 50) * 0.002, 0.2, 0.8)
      }));
    });
    (career.location.nearbyClubs || []).forEach((details, index) => {
      // Les clubs de proximité peuvent aussi accueillir des seniors :
      // le parcours amateur ne s'arrête pas artificiellement à 18 ans.
      const nearbyMaxAge = getClubMaximumAge(details, age >= 18 ? 35 : 18);
      if (details.name === career.currentClub.name ||
          age < (details.minAge ?? 5) || age > nearbyMaxAge || isClubEligibleAtAge(details, age) === false) return;
      const clubReputation = Number(details.reputation ?? 20);
      const lowerLevelOption = clubReputation <= Number(career.currentClub.reputation || 15) - 4;
      const requiredRating = lowerLevelOption ? Math.max(28, 34 + Math.max(0, clubReputation - 15) * 0.22) : 40 + Math.max(0, clubReputation - 20) * 0.35;
      if (rating < requiredRating || starts < (lowerLevelOption ? 1 : 3)) return;
      localCandidates.push(makeClub(details.name, career.location, age, index, {
        locationPrecision: "nearby",
        clubCity: details.city,
        address: details.address,
        distanceKm: details.distanceKm,
        youthCompetition: details.youthCompetition,
        seniorCompetition: details.seniorCompetition,
        source: details.source,
        contact: true,
        contactAge: age,
        trialChance: clamp(0.28 + (rating - requiredRating) * 0.025 + playingTimeRate * 0.12 + (career.coachTrust - 50) * 0.002, 0.16, 0.78)
      }));
    });
    // Détection internationale automatique, réservée aux saisons vraiment solides.
    if (age >= 14 && rating >= 62 && appearances >= 8 &&
        appearances / Math.max(1, baseMatches) >= 0.55 && starts >= 6 &&
        career.talent >= 52 && career.coachTrust >= 50) {
      const foreignSeen = new Set(localCandidates.map(club => club.name + "|" + club.country));
      locations.filter(location => location.country !== career.location.country)
        .forEach(location => {
          const entries = [
            ...getAmateurClubPool(location).map((name, index) => ({
              name, details: location.clubDetails?.[name] || {}, index
            })),
            ...(location.nearbyClubs || []).map((details, index) => ({
              name: details.name, details, index: index + 1000
            }))
          ];
          entries.forEach(({ name, details, index }) => {
            const key = name + "|" + location.country;
            if (!name || foreignSeen.has(key) ||
                age < (details.minAge ?? 14) || age > getClubMaximumAge(details, 35) || isClubEligibleAtAge(details, age) === false) return;
            const reputation = Number(details.reputation ?? 35);
            const requiredRating = Math.max(62, 48 + reputation * 0.42);
            if (rating < requiredRating) return;
            foreignSeen.add(key);
            const knownLocation = findKnownClubLocation(name, location.country);
            const foreignClub = makeClub(name, location, age, index, {
              ...details,
              locationPrecision: details.city ? "city" : (knownLocation ? "city" : "regional"),
              clubCity: details.city || knownLocation?.city || location.city,
              contact: true, contactAge: age, reputation, internationalInterest: true,
              trialChance: clamp(0.08 + (rating - requiredRating) * 0.012 +
                (appearances / Math.max(1, baseMatches)) * 0.10 +
                (career.coachTrust - 50) * 0.0015, 0.06, 0.30)
            });
            foreignClub.internationalInterest = true;
            foreignClub.positionNeed = getPositionRecruitmentNeed(career, foreignClub);
            foreignClub.directOffer = Boolean((foreignClub.professional || foreignClub.type === "professional") &&
              age >= 17 && rating >= requiredRating + 12 &&
              appearances / Math.max(1, baseMatches) >= 0.75 && career.coachTrust >= 60);
            localCandidates.push(foreignClub);
          });
        });
    }
        const eligibleAcademies = (career.location.academies || []).filter(item =>
      age >= (item.minContactAge ?? 8) && age <= (item.maxContactAge ?? 17) &&
      !hasRecentAcademyContact(career, item.name, age)
    );
    eligibleAcademies.forEach((academy, index) => {
      const scoutingAssessment = evaluateScoutingProfile(career, {
        position, rating, appearances, totalTeamMatches: baseMatches, goals, assists, defensiveContribution
      });
      const requiredRating = age < 10 ? 48 : 44 + (age - 10) * 1.6;
      if (rating < requiredRating || starts < 5 || scoutingAssessment.score < 42) return;
      const academyContact = makeClub(academy.name, career.location, age, index, {
        type: "academy", academy: true, recruitmentType: "training-center",
        stadium: academy.stadium, level: academy.level,
        reputation: 75, contact: true, contactAge: age,
        scoutingScore: scoutingAssessment.score,
        scoutingVerdict: scoutingAssessment.verdict,
        trialChance: clamp(0.16 + (rating - requiredRating) * 0.018 + playingTimeRate * 0.10 + (career.coachTrust - 50) * 0.002 + (scoutingAssessment.score - 50) * 0.0025, 0.08, 0.72)
      });
      academyCandidates.push(academyContact);
      localCandidates.push(academyContact);
    });
    let requestedCandidate = null;
    if (career.pendingRecruitmentRequest === "higher-level") {
      const betterOptions = localCandidates.filter(club =>
        club.reputation >= (career.currentClub.reputation || 0) + 8
      );
      if (rating >= 48 && starts >= 5 && betterOptions.length) {
        requestedCandidate = chooseRecruitmentCandidate(career, betterOptions, rating);
      } else {
        eventParts.push("Tu as demandé un essai dans un club supérieur, mais aucun club adapté n'a donné suite cette saison. Tu restes dans ton club.");
      }
    }
    if (requestedCandidate) {
      career.interests.push(requestedCandidate);
      recordRecruitmentHistory(career, requestedCandidate, requestedCandidate.directOffer ? "offered" : "invited", {
        scoutingScore: requestedCandidate.scoutingScore,
        stage: requestedCandidate.directOffer ? "offer" : "trial-invitation",
        reason: requestedCandidate.directOffer ? "Proposition directe générée après évaluation" : "Invitation à un essai après évaluation"
      });
      career.lastAcademyContactAge = age;
      eventParts.push(`${requestedCandidate.name} te propose un essai. Tu restes libre de l'accepter ou de le refuser.`);
    } else if (!career.pendingRecruitmentRequest && localCandidates.length) {
      // Un centre de formation peut repérer le joueur indépendamment des clubs amateurs.
      // Le contact reste rare et exige un niveau, du temps de jeu et un potentiel crédibles.
      const academyCandidate = academyCandidates.length
        ? chooseRecruitmentCandidate(career, academyCandidates, rating)
        : null;
      const academyAgeFactor = getAcademyRecruitmentAgeFactor(age);
      const academyContactChance = academyCandidate ? clamp(
        0.026 * academyAgeFactor * exposure * (career.talent / 60) *
        clamp(0.55 + playingTimeRate * 0.65, 0.45, 1.1) *
        clamp(0.7 + (rating - 44) / 28, 0.35, 1.25) *
        clamp(0.82 + career.coachTrust / 280, 0.82, 1.18) *
        clamp(0.72 + scoutingAssessment.score / 180, 0.85, 1.25),
        0.002, 0.065
      ) : 0;
      if (academyCandidate && Math.random() < academyContactChance) {
        career.lastAcademyContactAge = age;
        career.interests.push(academyCandidate);
        recordRecruitmentHistory(career, academyCandidate, "invited", { scoutingScore: academyCandidate.scoutingScore, stage: "trial-invitation", reason: "Invitation à un essai en centre de formation" });
        eventParts.push(`${academyCandidate.name} a observé tes performances et t'invite à un essai dans son centre de formation. Tu peux accepter ou refuser cette invitation.`);
      } else {
        const candidate = chooseRecruitmentCandidate(career, localCandidates.filter(club => !club.academy), rating);
        if (candidate) {
          // Une mobilité amateur ordinaire doit être possible : un joueur régulier
          // peut être invité par un club voisin sans être un phénomène ni un futur pro.
          const candidateIsLowerLevel = Number(candidate.reputation || 15) <= Number(career.currentClub.reputation || 15) - 4;
          const levelFit = candidateIsLowerLevel
            ? clamp(0.72 - recruitmentPerformance * 0.16 + (rating < 42 ? 0.12 : 0), 0.55, 1.05)
            : clamp(0.72 + recruitmentPerformance * 0.58, 0.25, 1.5);
          const contactChance = candidate.internationalInterest
              ? clamp(0.012 * exposure * levelFit * (career.talent / 60) *
                clamp(0.55 + playingTimeRate * 0.65, 0.45, 1.1) *
                clamp(0.65 + (rating - 62) / 28, 0.35, 1.3) *
                clamp(0.82 + career.coachTrust / 280, 0.82, 1.18), 0.003, 0.075)
              : candidateIsLowerLevel
                ? clamp(0.055 * exposure * levelFit * clamp(0.65 + playingTimeRate * 0.45, 0.55, 1.05) * clamp(0.82 + career.coachTrust / 300, 0.75, 1.15), 0.012, 0.13)
                : clamp(0.065 * exposure * (career.talent / 60) * levelFit * clamp(0.55 + playingTimeRate * 0.65, 0.45, 1.1) * clamp(0.65 + (rating - 38) / 30, 0.35, 1.3) * clamp(0.82 + career.coachTrust / 280, 0.82, 1.18), 0.01, 0.19);
          if (Math.random() < contactChance) {
            career.lastAcademyContactAge = age;
            career.interests.push(candidate);
            recordRecruitmentHistory(career, candidate, candidate.directOffer ? "offered" : "invited", {
              stage: candidate.directOffer ? "offer" : "trial-invitation",
              reason: candidate.directOffer ? "Proposition directe après observation" : "Invitation à un essai après observation"
            });
            eventParts.push(candidate.internationalInterest
              ? `${candidate.name} (${candidate.country}) s'intéresse à toi après tes performances. Le club te propose ${candidate.directOffer ? "un recrutement" : "un essai"}.`
              : age >= 18
                ? `${candidate.name} t'invite à un essai avec son équipe senior après avoir suivi tes performances. Une opportunité de poursuivre ton parcours amateur dans un nouvel environnement.`
                : `${candidate.name} te propose un essai après avoir observé tes performances. Tu restes libre de l'accepter ou de le refuser.`);
          }
        }
      }
    }
    career.pendingRecruitmentRequest = null;
  }

  // Les prêts concernent ici uniquement les joueurs déjà intégrés à une structure
  // de formation ou professionnelle, à partir de 17 ans, et en manque de temps de jeu.
  career.loanOffers = [];
  if (!career.loan && age >= 17 && (career.academy || career.professional) &&
      appearances < Math.max(8, baseMatches * 0.55) && rating >= 48 &&
      Math.random() < clamp(0.28 + (baseMatches * 0.55 - appearances) / baseMatches, 0.18, 0.62)) {
    const destinations = (career.location.nearbyClubs || []).filter(item =>
      item.name !== career.currentClub.name &&
      age >= (item.minAge ?? 16) && age <= getClubMaximumAge(item, 35) && isClubEligibleAtAge(item, age) !== false &&
      (item.reputation ?? 20) <= (clubReputation + 12)
    );
    if (destinations.length) {
      const destination = randomItem(destinations);
      const host = makeClub(destination.name, career.location, age, 0, {
        locationPrecision: "nearby",
        clubCity: destination.city,
        address: destination.address,
        distanceKm: destination.distanceKm,
        youthCompetition: destination.youthCompetition,
        source: destination.source,
        reputation: destination.reputation ?? Math.max(12, clubReputation - 8),
        level: ageLevel(age, false, career.location.country)
      });
      host.loanOffer = true;
      career.loanOffers.push(host);
      eventParts.push(`Ton club estime que tu as besoin de jouer davantage. ${host.name} pourrait t'accueillir en prêt pour une saison ; aucune obligation d'accepter.`);
    }
  }

  if (career.academy) {
    career.academySeasons += 1;
    // Le taux de 17 % représente un ordre de grandeur sur six saisons de formation,
    // et non une probabilité annuelle ni une promotion automatique à 16 ans.
    if (age >= 16 && !career.professional && career.academySeasons > 0) {
      const pathwaySeasons = clamp(career.academySeasons, 0, 6);
      const cumulativeChance = 1 - Math.pow(1 - 0.17, pathwaySeasons / 6);
      const performanceFactor = clamp((rating / 70) * (career.talent / 65), 0.35, 1.5);
      const currentClubPositionNeed = getPositionRecruitmentNeed(career, career.currentClub);
      const positionNeedFactor = clamp(0.72 + (currentClubPositionNeed - 50) * 0.006, 0.42, 1.12);
      const adjustedChance = clamp(cumulativeChance * performanceFactor *
        clamp(0.82 + career.coachTrust / 280, 0.82, 1.18) * positionNeedFactor, 0, 0.35);
      if (!career.interests.some(club => club.type === "professional") && career.academyProRoll < adjustedChance) {
        const proClub = makeClub(career.currentClub.name, career.location, age, 0, {
          type: "professional", professional: true, academy: false, directOffer: true,
          stadium: career.currentClub.stadium,
          level: "Équipe première professionnelle",
          reputation: 95, contact: true, contactAge: age
        });
        career.interests.push(proClub);
        eventParts.push(`Après plusieurs saisons de formation et des performances convaincantes, le club propose un premier contrat professionnel. Tu dois encore choisir de l'accepter.`);
      }
    }
  } else if (age >= 16 && !career.professional && !career.interests.some(club => club.type === "professional")) {
    const ageProgress = clamp((age - 15) / 5, 0, 1);
    const performanceFactor = clamp((rating / 60) * (career.talent / 55) * (1 + contribution / 100), 0.15, 3);
    const localRecruiters = career.location.academies || [];
    // Le seuil historique de 0,05 % devient une probabilité annuelle, pas un seuil fixe à vie.
    if (localRecruiters.length && Math.random() <
        0.0005 * ageProgress * performanceFactor *
        clamp(0.82 + career.coachTrust / 280, 0.82, 1.18)) {
      const recruiter = randomItem(localRecruiters);
      const offer = makeClub(recruiter.name, career.location, age, 0, {
        type: "professional", professional: true, academy: false,
        stadium: recruiter.stadium, level: "Équipe première professionnelle",
        reputation: 90, contact: true, contactAge: age
      });
      career.interests.push(offer);
      recordRecruitmentHistory(career, offer, "offered", { stage: "offer", offerType: "premier contrat professionnel", reason: "Proposition professionnelle après évaluation" });
      eventParts.push(`${recruiter.name} souhaite te proposer une opportunité professionnelle. Tu dois encore choisir de l'accepter.`);
    }
  }

  // Un club étranger peut repérer une saison réellement dominante, même si le potentiel
  // théorique du joueur n'est pas exceptionnel. Le niveau, le temps de jeu et la régularité
  // restent déterminants ; le talent n'est qu'un facteur secondaire.
  const internationalChance = getInternationalRecruitmentChance(career, {
    rating, appearances, totalTeamMatches: baseMatches, starts, goals, assists
  }, rating, age);
  if (internationalChance > 0 && !career.interests.length && Math.random() < internationalChance) {
    const abroad = locations.filter(location =>
      location.country !== career.location.country && location.academies?.length
    );
    const destination = abroad.length ? randomItem(abroad) : null;
    const academy = destination?.academies?.length ? randomItem(destination.academies) : null;
    if (academy) {
      const offer = makeClub(academy.name, destination, age, 0, {
        type: "academy", academy: true, recruitmentType: "training-center",
        trainingCenterAccredited: true, stadium: academy.stadium, level: academy.level,
        reputation: 82, contact: true, contactAge: age,
        internationalInterest: true
      });
      career.interests.push(offer);
      recordRecruitmentHistory(career, offer, "invited", { stage: "trial-invitation", reason: "Invitation internationale après une saison remarquée" });
      eventParts.push(offer.name + " (" + destination.country + ") t'invite à un essai après une saison remarquée.");
    }
  }

  if (!eventParts.length) {
    eventParts.push("Aucune proposition d'essai cette saison. Sans intérêt sportif concret d'un autre club, tu continues dans ton club actuel.");
  }
  const currentClubId = career.currentClub.id;
  const currentClubName = career.currentClub.name;
  let consecutiveClubSeasons = 0;
  for (let index = career.seasons.length - 1; index >= 0; index -= 1) {
    const past = career.seasons[index];
    const sameClub = currentClubId && past.clubId
      ? past.clubId === currentClubId
      : past.clubName === currentClubName;
    if (!sameClub) break;
    consecutiveClubSeasons += 1;
  }
  const clubTenure = consecutiveClubSeasons + 1;
  // Le temps de jeu apporte aussi un apprentissage concret : les compétences
  // travaillées dépendent du poste et restent modestes, même pour un titulaire.
  const experienceLearning = getMatchExperienceLearning(career, appearances, starts, baseMatches, rating, age);
  const experienceLearningSummary = [];
  Object.entries(experienceLearning).forEach(([key, amount]) => {
    if (!Object.prototype.hasOwnProperty.call(career.player.attributes, key)) return;
    const before = career.player.attributes[key];
    const previousFocus = Number(career.developmentProfile.focusCounts[key] || 0);
    const progression = calculateAttributeProgression(career, key, amount, age, previousFocus, clubEnvironment.growth);
    career.player.attributes[key] = clamp(Math.round((before + progression.gain) * 10) / 10, 1, progression.ceiling);
    const actualGain = Math.round((career.player.attributes[key] - before) * 10) / 10;
    if (actualGain > 0) {
      experienceLearningSummary.push(`+${actualGain} ${skillNames[key] || key} (expérience de match)`);
      skillGainSummary.push(`+${actualGain} ${skillNames[key] || key} en match`);
    }
  });

  const ageRelatedDecline = calculateAgeRelatedDecline({
    age, position, appearances, totalMatches: baseMatches
  });
  Object.entries(ageRelatedDecline).forEach(([key, amount]) => {
    if (!Object.prototype.hasOwnProperty.call(career.player.attributes, key)) return;
    const before = career.player.attributes[key];
    career.player.attributes[key] = Math.max(1, Math.round((before - amount) * 10) / 10);
    const actualLoss = Math.round((before - career.player.attributes[key]) * 10) / 10;
    if (actualLoss > 0) skillGainSummary.push(`-${actualLoss} ${skillNames[key] || key} (déclin physique lié à l'âge)`);
  });

  const season = {
    rivalSnapshots: [],
    scoutingAssessment: null,
    playerReadiness: { ...playerReadiness },
    seasonNumber: career.seasonNumber,
    clubTenure,
    year: `${career.year}-${career.year + 1}`,
    age,
    clubId: career.currentClub.id,
    clubName: career.currentClub.name,
    level: career.currentClub.level,
    seniorCompetition: age >= 18 ? getSeniorCompetitionLabel(career.currentClub) : null,
    clubEnvironment: clubEnvironment.label,
    clubEnvironmentType: clubEnvironment.type,
    position,
    positionChange: career.pendingPositionChange || null,
    coachTrust: Math.round(career.coachTrust),
    coachTrustChange: career.lastCoachTrustChange,
    totalTeamMatches: baseMatches,
    appearances,
    starts,
    squadRole: getSquadRoleFromStats(appearances, starts, baseMatches),
    competitionPressure: Math.round(competitionPressure * 100),
    positionCompetitionPressure: Math.round(positionCompetitionPressure * 100),
    positionNeedEstimate: clubPositionNeed,
    squadLevelGap: Math.round(squadLevelGap * 100),
    rivalCompetition: { averageLevel: rivalCompetition.averageLevel, levelGap: rivalCompetition.gap,
      selectionPenalty: Math.round(rivalCompetition.selectionPenalty * 1000) / 1000 },
    substitutes,
    injury: injury ? { ...injury, missedMatches } : null,
    missedMatches,
    ageRelatedDecline: { ...ageRelatedDecline },
    goals,
    assists,
    expectedGoals: Math.round(expectedGoals * 100) / 100,
    expectedAssists: Math.round(expectedAssists * 100) / 100,
    scoringInfluence: {
      goalFactor: Math.round(goalDevelopmentFactor * 1000) / 1000,
      assistFactor: Math.round(assistDevelopmentFactor * 1000) / 1000,
      goalFocus: Object.fromEntries(["finishing","positioning","composure","dribbling"].filter(key => Number(decisionFocus[key] || 0) > 0).map(key => [key, Number(decisionFocus[key])])),
      assistFocus: Object.fromEntries(["passing","vision","control","technique"].filter(key => Number(decisionFocus[key] || 0) > 0).map(key => [key, Number(decisionFocus[key])])),
      attributeGains: Object.fromEntries(["finishing","positioning","composure","passing","vision","control","technique"].filter(key => attributeDelta(key) > 0).map(key => [key, Math.round(attributeDelta(key) * 10) / 10]))
    },
    defensiveContribution,
    specialty: specialty?.name || null,
    scoringContext: {
      ageFactor: ageScoringFactor,
      levelFactor: levelScoringFactor,
      specialtyGoalFactor: specialtyRates.goals,
      specialtyAssistFactor: specialtyRates.assists
    },
    rating,
    skillGains: skillGainSummary,
    trainingSkillGains,
    competitionSkillGains,
    experienceLearning: experienceLearningSummary,
    developmentPath: developmentIdentity.label,
    developmentFocus: developmentIdentity.focus,
    developmentMastery: Math.round(developmentIdentity.points * 10) / 10,
    attributesBefore,
    attributesAfter: { ...career.player.attributes },
    attributes: { ...career.player.attributes },
    event: eventParts.join(" "),
    storyEvent: storyEvent ? { id: storyEvent.id, title: storyEvent.title, text: storyEvent.text } : null,
    storyEventChoice: null,
    decisions: decisions.map(item => item.choice),
    decisionChoices: decisions.map(item => ({ index:item.index, title:item.choice, choiceId:item.choiceId || null, skills:item.skills || {}, impact:item.impact || {}, target:item.target || null })),
    seasonTarget: seasonTarget ? { ...seasonTarget, achieved:targetAchieved } : null
  };
  const participationForMarket = appearances / Math.max(1, baseMatches);
  const contractedToCurrentClub = Boolean(career.contract && career.contract.clubId === career.currentClub.id && career.contract.yearsRemaining > 1);
  const recruitmentPerformance = getRecruitmentPerformanceIndex(season, position);
  const retentionScore = (career.coachTrust - 50) * 0.48 +
    (participationForMarket - 0.35) * 48 + (rating - (career.currentClub.reputation || 35)) * 0.34 +
    (starts / Math.max(1, appearances) - 0.4) * 14 + recruitmentPerformance * 8 - (injury ? 4 : 0);
  const stayAvailable = contractedToCurrentClub || age < 18
    ? (contractedToCurrentClub || retentionScore >= -38 || appearances > 0)
    : retentionScore >= -28 || appearances >= 4;
  season.endOfSeasonMarket = { stayAvailable, retentionScore: Math.round(retentionScore), clubDecision: stayAvailable ? (contractedToCurrentClub ? 'contract' : 'retain') : 'release' };
  if (!stayAvailable) eventParts.push('Le club ne prévoit pas de te conserver dans son effectif pour la saison prochaine. Tu devras trouver une autre solution sportive.');
  else if (!contractedToCurrentClub && retentionScore < -5) eventParts.push('Le club accepte de te conserver, mais ton rôle n’est pas garanti. Tu devras convaincre le staff dès la reprise.');
  // Le bilan affiché doit inclure la décision du club, calculée après la construction initiale de la saison.
  season.event = eventParts.join(" ");
  season.coachFeedback = evaluateCoachFeedback(career, season);
  career.coachTrust = clamp(Number(career.coachTrust ?? 50) + season.coachFeedback.trustDelta, 0, 100);
  career.lastCoachTrustChange = Math.round((career.coachTrust - coachTrustBefore) * 10) / 10;
  season.coachTrust = Math.round(career.coachTrust);
  season.coachTrustChange = career.lastCoachTrustChange;
  season.coachFeedback.trustAfter = season.coachTrust;
  season.rivalSnapshots = simulateCareerRivals(career, season);
  season.scoutingAssessment = evaluateScoutingProfile(career, season);
  season.playerReadiness = getPlayerReadinessProfile(career);
  season.professionalAppearance = career.professional === true && age >= 18 && appearances > 0;
  season.legendaryMoments = getNewLegendaryMoments(career, season);
  career.legendaryMoments ||= [];
  career.legendaryMoments.push(...season.legendaryMoments);
  career.seasons.push(season);
  if (career.contract && career.contract.yearsRemaining > 0) {
    career.contract.yearsRemaining -= 1;
    if (career.contract.yearsRemaining === 1 && !career.contract.renewalDeclined) {
      career.contract.renewalOffer = true;
      eventParts.push(`Il te reste une saison de contrat avec ${career.contract.clubName}. Le club ouvre des discussions pour une prolongation.`);
    }
    if (career.contract.yearsRemaining === 0) {
      career.contract = null;
      career.professional = false;
      career.freeAgent = true;
      eventParts.push("Ton contrat professionnel arrive à son terme. Tu es désormais libre de t'engager avec un autre club.");
    }
    season.event = eventParts.join(" ");
  }
  if (career.loan && career.loan.returnAfterSeasonNumber <= career.seasonNumber) {
    const parent = career.loan.parentClub;
    eventParts.push(`Ton prêt à ${career.currentClub.name} prend fin. Tu retournes à ${parent.name}, ton club d'origine.`);
    season.event = eventParts.join(" ");
    career.currentClub = { ...parent };
    career.location = locations.find(location => location.city === parent.city && location.country === parent.country) || career.location;
    career.clubHistory.push({
      age,
      year: career.year,
      club: career.loan.hostClub.name,
      nextClub: parent.name,
      type: "loan-return",
      loanFrom: career.loan.hostClub.name
    });
    career.loan = null;
  }
  career.age += 1;
  career.year += 1;
  syncCareerAgeCategory(career);
  career.pendingEffects = { ...(career.pendingStoryChoiceEffects || {}) };
  career.pendingStoryChoiceEffects = {};
  career.pendingSkillGains = {};
  career.player.positionAdaptationSeasons = Math.max(0, (career.player.positionAdaptationSeasons || 0) - 1);
  career.pendingSeasonTarget = null;
  career.pendingRecruitmentRequest = null;
  career.pendingPositionChange = null;
  career.status = "saison-terminee";
  career.updatedAt = new Date().toISOString();
  saveState();
  seasonResultScreen(careerId, 1);
}

function nextClubScreen(careerId) {
  const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
  activeCareerId = careerId;
  if (career.age > 35) return careerOverviewScreen(careerId);
  clubSelectionScreen(careerId, false);
}

const stadiumBackgroundCache = new Map();
let activeStadiumBackgroundKey = "";

function normalizeVenueSearchText(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function isTrainingVenueName(value) {
  return /centre d entrainement|centre de formation|centre sportif|complexe d entrainement|training ground|training centre|training complex|academy training/i
    .test(normalizeVenueSearchText(value));
}

function getVerifiedVenueTokens(venueName) {
  return normalizeVenueSearchText(venueName).split(/\s+/)
    .filter(token => token.length > 2 && !["stadium", "football", "ground", "arena", "stade", "sportif"].includes(token));
}

async function findVerifiedVenueImage(venueName, view = "exterior") {
  const tokens = getVerifiedVenueTokens(venueName);
  if (!tokens.length) return null;
  const viewTerms = view === "interior"
    ? ["interior", "stands", "stand", "tribune", "inside", "terrace"]
    : ["exterior", "outside", "facade", "aerial", "panorama"];
  const query = '"' + venueName + '" football stadium ' + (view === "interior" ? "interior stands" : "exterior");
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query", generator: "search", gsrsearch: query,
    gsrnamespace: "6", gsrlimit: "20", prop: "imageinfo",
    iiprop: "url|extmetadata", iiurlwidth: "960",
    format: "json", origin: "*"
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error("Wikimedia Commons venue lookup failed");
  const data = await response.json();
  const candidates = Object.values(data.query?.pages || {}).map(page => {
    const title = normalizeVenueSearchText(page.title);
    const info = page.imageinfo?.[0];
    const matchedTokens = tokens.filter(token => title.split(/\s+/).includes(token));
    const hasViewClue = viewTerms.some(term => title.split(/\s+/).includes(term));
    const hasStadiumClue = /\b(stadium|stadion|stadio|stade|arena|ground|football)\b/.test(title);
    return { page, info, title, score: matchedTokens.length * 5 + Number(hasViewClue) * 2 + Number(hasStadiumClue) };
  }).filter(item => item.info && (item.info.thumburl || item.info.url) &&
    item.title.startsWith("file ") && item.score > 0 &&
    viewTerms.some(term => item.title.split(/\s+/).includes(term)) &&
    tokens.every(token => item.title.split(/\s+/).includes(token)));
  candidates.sort((a, b) => b.score - a.score);
  const chosen = candidates[0];
  if (!chosen) return null;
  const info = chosen.info;
  return {
    title: chosen.page.title,
    url: info.thumburl || info.url,
    artist: info.extmetadata?.Artist?.value?.replace(/<[^>]*>/g, "") || "Auteur non indiqué",
    license: info.extmetadata?.LicenseShortName?.value || "Licence indiquée sur Wikimedia Commons",
    source: "https://commons.wikimedia.org/wiki/" + encodeURIComponent(chosen.page.title.replace(/ /g, "_"))
  };
}

function applyStadiumBackground(career) {
  const age = Number(career?.age || 0);
  const club = career?.currentClub;
  if (!club || age < 16 || !club.stadium || isTrainingVenueName(club.stadium)) {
    document.body.classList.remove("stadium-background-active");
    document.body.style.removeProperty("--stadium-background-image");
    activeStadiumBackgroundKey = "";
    return;
  }
  const key = (club.id || club.name) + "|" + club.stadium;
  document.body.classList.add("stadium-background-active");
  if (activeStadiumBackgroundKey === key) return;
  activeStadiumBackgroundKey = key;
  document.body.style.removeProperty("--stadium-background-image");
  if (stadiumBackgroundCache.has(key)) {
    const cached = stadiumBackgroundCache.get(key);
    if (cached) document.body.style.setProperty("--stadium-background-image", 'url("' + cached + '")');
    return;
  }
  findVerifiedVenueImage(club.stadium, "exterior").then(result => {
    const imageUrl = result?.url || null;
    stadiumBackgroundCache.set(key, imageUrl);
    if (activeStadiumBackgroundKey === key && imageUrl) {
      document.body.style.setProperty("--stadium-background-image", 'url("' + imageUrl + '")');
    }
  }).catch(() => stadiumBackgroundCache.set(key, null));
}

function loadStadiumPhotos(club) {
  const gallery = document.querySelector("#stadium-gallery");
  if (!gallery) return;
  gallery.replaceChildren();
  const heading = document.createElement("h3");
  const note = document.createElement("p");
  const venueName = String(club?.stadium || "").trim();
  if (!venueName) {
    heading.textContent = "Installations · " + (club?.name || "club");
    note.textContent = "Le stade de l’équipe première n’est pas renseigné dans les données vérifiées. Aucune photo n’est affichée plutôt que de risquer une mauvaise association.";
    gallery.append(heading, note);
    return;
  }
  if (isTrainingVenueName(venueName)) {
    heading.textContent = "Centre d’entraînement · " + club.name;
    note.textContent = venueName + ". Cette installation est identifiée comme un lieu d’entraînement ou de formation, pas comme le stade où l’équipe dispute nécessairement ses matches.";
    gallery.append(heading, note);
    if (club.sourceUrl) {
      const source = document.createElement("a");
      source.href = club.sourceUrl;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      source.textContent = "Consulter la source du club";
      gallery.appendChild(source);
    }
    return;
  }
  heading.textContent = "Stade · " + venueName;
  note.textContent = "Recherche de photos dont le nom de fichier correspond précisément à ce stade…";
  gallery.append(heading, note);
  Promise.all([
    findVerifiedVenueImage(venueName, "exterior"),
    findVerifiedVenueImage(venueName, "interior")
  ]).then(results => {
    gallery.replaceChildren();
    gallery.appendChild(heading);
    results.forEach((result, index) => {
      const card = document.createElement("div");
      card.className = "stadium-photo";
      const title = document.createElement("strong");
      title.textContent = index === 0 ? "Extérieur" : "Intérieur";
      card.appendChild(title);
      if (result) {
        const image = document.createElement("img");
        image.src = result.url;
        image.alt = title.textContent + " du stade " + venueName;
        image.loading = "lazy";
        const credit = document.createElement("small");
        credit.textContent = result.title.replace(/^File:/, "") + " · " + result.artist + " · " + result.license;
        const link = document.createElement("a");
        link.href = result.source;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Source et licence";
        card.append(image, credit, link);
      } else {
        const missing = document.createElement("p");
        missing.textContent = "Aucune photo suffisamment identifiable trouvée pour cette vue.";
        card.appendChild(missing);
      }
      gallery.appendChild(card);
    });
  }).catch(() => {
    gallery.replaceChildren(heading);
    const unavailable = document.createElement("p");
    unavailable.textContent = "La recherche d’images est momentanément indisponible. Le nom du stade est conservé, sans photo non vérifiée.";
    gallery.appendChild(unavailable);
  });
}


function getCareerShareCardData(career) {
  if (!career?.player) return null;
  const seasons = Array.isArray(career.seasons) ? career.seasons : [];
  const validSeasons = seasons.filter(item => item && (item.clubName || item.appearances || item.goals || item.assists));
  const clubs = [...new Set([...validSeasons.map(item => item.clubName), career.currentClub?.name].filter(Boolean))];
  const bestSeason = validSeasons.reduce((best, item) => !best || Number(item.rating || 0) > Number(best.rating || 0) ? item : best, null);
  const appearances = validSeasons.reduce((sum, item) => sum + Number(item.appearances || 0), 0);
  const starts = validSeasons.reduce((sum, item) => sum + Number(item.starts || item.startingAppearances || 0), 0);
  const goals = validSeasons.reduce((sum, item) => sum + Number(item.goals || 0), 0);
  const assists = validSeasons.reduce((sum, item) => sum + Number(item.assists || 0), 0);
  const currentClub = career.currentClub?.name || clubs[clubs.length - 1] || "Carrière en cours";
  const status = career.freeAgent ? "Sans club" : career.professional ? "Professionnel" : career.academy ? "Centre de formation" : "Amateur";
  const bestSeasonText = bestSeason
    ? "Meilleure saison : " + (bestSeason.clubName || "club") + " · " + Number(bestSeason.rating || 0) + "/100"
    : "";
  const journey = validSeasons.map(item => ({
    clubName: item.clubName || "Club",
    year: item.year || "",
    age: Number(item.age || 0)
  })).filter((item, index, list) => index === 0 || item.clubName !== list[index - 1].clubName);
  return {
    playerName:[career.player.firstName,career.player.lastName].filter(Boolean).join(" ") || "Mon joueur",
    position:career.player.position||"Joueur",
    age:Number(career.age||career.player.startAge||5),
    seasons:validSeasons.length,
    appearances:Number(career.stats?.appearances??appearances),
    starts:Number(career.stats?.starts??starts),
    goals,assists,
    bestRating:bestSeason?Number(bestSeason.rating||0):Number(career.stats?.rating||0),
    bestSeasonText,currentClub,status,clubs,journey
  };
}
window.getCareerShareCardData = getCareerShareCardData;

async function shareLegendaryMoment(careerId, momentId) {
  const career = state.careers.find(item => item.id === careerId);
  const moment = career?.legendaryMoments?.find(item => item.id === momentId);
  if (!career || !moment) return;
  const canvas = document.createElement("canvas");
  canvas.width = 1080; canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) { showToast("La création de l’image n’est pas disponible."); return; }
  const bg = ctx.createLinearGradient(0,0,1080,1350);
  bg.addColorStop(0,"#071d16"); bg.addColorStop(.58,"#12452e"); bg.addColorStop(1,"#176b40");
  ctx.fillStyle=bg; ctx.fillRect(0,0,1080,1350);
  ctx.save(); ctx.globalAlpha=.12; ctx.strokeStyle="#d9f5e2"; ctx.lineWidth=2;
  for(let x=-250;x<1350;x+=95){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+500,1350);ctx.stroke();}
  ctx.restore();
  ctx.fillStyle="#c6f0d2"; ctx.font="800 30px Arial"; ctx.fillText("ZÉRO À PRO",70,88);
  ctx.fillStyle="rgba(255,255,255,.62)"; ctx.font="700 22px Arial"; ctx.fillText("MOMENT LÉGENDAIRE",72,145);
  ctx.fillStyle="#fff"; ctx.font="900 150px Arial"; ctx.fillText(moment.icon || "★",70,370);
  ctx.fillStyle="#c8ead3"; ctx.font="800 24px Arial"; ctx.fillText(String(moment.rarity || "MOMENT FORT").toUpperCase(),72,455);
  const fit=(value,max,size)=>{ctx.font="900 "+size+"px Arial";while(ctx.measureText(value).width>max&&size>34){size-=2;ctx.font="900 "+size+"px Arial";}return size;};
  ctx.fillStyle="#fff"; ctx.font="900 "+fit(moment.title,920,76)+"px Arial";
  const words=String(moment.title).split(" ");let line="",y=570;
  for(const word of words){const test=line?line+" "+word:word;if(ctx.measureText(test).width>900){ctx.fillText(line,72,y);line=word;y+=95;}else line=test;}
  if(line)ctx.fillText(line,72,y);
  ctx.fillStyle="#e4f2e8";ctx.font="500 34px Arial";
  const description=String(moment.description || "Une étape marquante de ton parcours.");
  const descWords=description.split(" ");let descLine="",dy=y+145;
  for(const word of descWords){const test=descLine?descLine+" "+word:word;if(ctx.measureText(test).width>900){ctx.fillText(descLine,72,dy);descLine=word;dy+=52;}else descLine=test;}
  if(descLine)ctx.fillText(descLine,72,dy);
  ctx.fillStyle="#c8ead3";ctx.font="700 28px Arial";
  ctx.fillText(String(moment.age || career.age)+" ANS  ·  "+String(moment.clubName || career.currentClub?.name || ""),72,1110);
  if(moment.year)ctx.fillText(String(moment.year),72,1160);
  ctx.fillStyle="rgba(255,255,255,.72)";ctx.font="700 22px Arial";
  ctx.fillText(String(career.player?.firstName || "")+" "+String(career.player?.lastName || ""),72,1260);
  ctx.fillText("ET TOI, QUEL SERA TON MOMENT ?  ·  ZÉRO À PRO",72,1310);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
  if(!blob){showToast("Impossible de générer cette image.");return;}
  const safe=(career.player?.lastName || "joueur").toLowerCase().replace(/[^a-z0-9]+/g,"-");
  const file=new File([blob],"zero-a-pro-moment-"+safe+".png",{type:"image/png"});
  if(navigator.share&&navigator.canShare?.({files:[file]})){
    try{await navigator.share({title:moment.title,text:"Mon moment sur Zéro à Pro",files:[file]});return;}
    catch(error){if(error?.name==="AbortError")return;}
  }
  const url=URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  showToast("Ton moment légendaire a été téléchargé.");
}
window.shareLegendaryMoment = shareLegendaryMoment;

async function shareCareerCard(careerId) {
  const career = state.careers.find(item => item.id === careerId);
  const data = getCareerShareCardData(career);
  if (!data) return;
  const canvas = document.createElement("canvas");
  canvas.width = 1080; canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) { showToast("La création de la carte n’est pas disponible sur cet appareil."); return; }
  const rounded = (x,y,w,h,r,fill) => {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fill();
  };
  const fitText = (value, maxWidth, initialSize, weight = 700) => {
    let size = initialSize;
    ctx.font = weight + " " + size + "px Arial";
    while (ctx.measureText(value).width > maxWidth && size > 22) {
      size -= 2; ctx.font = weight + " " + size + "px Arial";
    }
    return size;
  };
  const drawLabel = (value,x,y) => {
    ctx.fillStyle = "#b9d8c5"; ctx.font = "700 22px Arial";
    ctx.fillText(String(value).toUpperCase(),x,y);
  };
  const bg = ctx.createLinearGradient(0,0,1080,1350);
  bg.addColorStop(0,"#071d16"); bg.addColorStop(.55,"#123e2a"); bg.addColorStop(1,"#176b40");
  ctx.fillStyle=bg; ctx.fillRect(0,0,1080,1350);
  ctx.save();
  ctx.globalAlpha=.12; ctx.strokeStyle="#d9f5e2"; ctx.lineWidth=2;
  for(let x=-250;x<1350;x+=95){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+500,1350);ctx.stroke();}
  ctx.restore();
  ctx.fillStyle="rgba(255,255,255,.06)";ctx.beginPath();ctx.arc(970,120,330,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#c6f0d2";ctx.font="800 30px Arial";ctx.fillText("ZÉRO À PRO",68,82);
  ctx.fillStyle="rgba(255,255,255,.65)";ctx.font="700 20px Arial";ctx.fillText("CARTE DE CARRIÈRE  /  "+(data.seasons ? data.seasons+" SAISON"+(data.seasons>1?"S":"") : "NOUVELLE AVENTURE"),70,128);
  ctx.fillStyle="#fff";ctx.font="900 74px Arial";ctx.fillText("MON PARCOURS",68,235);
  const name=data.playerName;
  ctx.font="800 "+fitText(name,920,66,800)+"px Arial";ctx.fillStyle="#fff";ctx.fillText(name,70,340);
  ctx.fillStyle="#ccebd6";ctx.font="700 30px Arial";
  ctx.fillText(data.position.toUpperCase()+"   ·   "+data.age+" ANS",72,398);
  rounded(68,455,944,405,30,"rgba(255,255,255,.10)");
  drawLabel("BILAN DE CARRIÈRE",108,510);
  const metrics=[
    {value:data.appearances,label:"MATCHS"},
    {value:data.goals,label:"BUTS"},
    {value:data.assists,label:"PASSES D."},
    {value:data.starts,label:"TITULARISATIONS"},
    {value:data.seasons,label:"SAISONS"}
  ];
  metrics.forEach((metric,i)=>{
    const x=112+(i%3)*300,y=625+Math.floor(i/3)*155;
    ctx.fillStyle="#fff";ctx.font="900 64px Arial";ctx.fillText(String(metric.value),x,y);
    ctx.fillStyle="#b9e8c8";ctx.font="700 19px Arial";ctx.fillText(metric.label,x,y+38);
  });
  rounded(68,895,944,190,26,"rgba(4,22,15,.34)");
  drawLabel("CLUB ACTUEL",108,950);
  ctx.fillStyle="#fff";ctx.font="800 "+fitText(data.currentClub,850,48,800)+"px Arial";
  ctx.fillText(data.currentClub,108,1015);
  ctx.fillStyle="#c8ead3";ctx.font="700 25px Arial";ctx.fillText(data.status.toUpperCase(),108,1055);
  drawLabel("LES ÉTAPES DU PARCOURS",70,1150);
  const journey=data.journey.slice(-3);
  const journeyText=journey.length ? journey.map(item=>item.clubName+(item.year?" · "+item.year:"")).join("   ›   ") : "Le début de l’aventure";
  ctx.fillStyle="#fff";ctx.font="700 "+fitText(journeyText,930,26,700)+"px Arial";
  ctx.fillText(journeyText,70,1200);
  if(data.bestSeasonText){
    ctx.fillStyle="#c8ead3";ctx.font="600 22px Arial";
    ctx.fillText(data.bestSeasonText,70,1250);
  }
  ctx.fillStyle="rgba(255,255,255,.62)";ctx.font="600 19px Arial";
  ctx.fillText("ET TOI, JUSQU’OÙ IRAS-TU ?  ·  ZÉRO À PRO",70,1310);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
  if(!blob){showToast("Impossible de générer l’image sur cet appareil.");return;}
  const safeName=data.playerName.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"joueur";
  const file=new File([blob],"zero-a-pro-"+safeName+".png",{type:"image/png"});
  if(navigator.share&&navigator.canShare?.({files:[file]})){
    try{await navigator.share({title:"Mon parcours · Zéro à Pro",text:"Voici mon parcours sur Zéro à Pro. Jusqu’où iras-tu ?",files:[file]});return;}
    catch(error){if(error?.name==="AbortError")return;}
  }
  const url=URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  showToast("Ta carte de carrière a été téléchargée.");
}

function getCareerChallenges(career) {
  const seasons = Array.isArray(career?.seasons) ? career.seasons : [];
  const appearances = seasons.reduce((n, item) => n + Number(item.appearances || 0), 0);
  const goals = seasons.reduce((n, item) => n + Number(item.goals || 0), 0);
  const assists = seasons.reduce((n, item) => n + Number(item.assists || 0), 0);
  const clubs = new Set([...seasons.map(item => item.clubName), career?.currentClub?.name].filter(Boolean));
  const professional = Boolean(career?.professional || seasons.some(item => /Ligue 1|Ligue 2|Ligue 3|Premier League|Championship|League One|League Two|Bundesliga|Serie A|Serie B|Serie C|Primera|Segunda/i.test(item.seniorCompetition || "")));
  const academy = Boolean(career?.academy || career?.currentClub?.academy || career?.currentClub?.trainingCenterAccredited);
  const definitions = [
    {id:"debut",title:"Premier match",description:"Disputer ta première rencontre officielle.",value:Math.min(appearances,1),target:1,unit:"match"},
    {id:"regular",title:"Prendre ta place",description:"Atteindre dix apparitions en compétition.",value:Math.min(appearances,10),target:10,unit:"matchs"},
    {id:"scorer",title:"Ouvrir ton compteur",description:"Inscrire ton premier but.",value:Math.min(goals,1),target:1,unit:"but"},
    {id:"creator",title:"Faire jouer les autres",description:"Délivrer cinq passes décisives.",value:Math.min(assists,5),target:5,unit:"passes"},
    {id:"journeyman",title:"Changer d'air",description:"Porter les couleurs de trois clubs différents.",value:Math.min(clubs.size,3),target:3,unit:"clubs"},
    {id:"academy",title:"Être repéré",description:"Intégrer un centre de formation.",value:academy?1:0,target:1,unit:"objectif"},
    {id:"senior",title:"Entrer dans le monde senior",description:"Atteindre 18 ans et jouer une saison senior.",value:career?.age>=18 && seasons.some(item=>Number(item.age)>=18)?1:0,target:1,unit:"objectif"},
    {id:"pro",title:"Devenir professionnel",description:"Décrocher un statut professionnel.",value:career?.professional?1:0,target:1,unit:"objectif"}
  ];
  return definitions.map(item=>({...item,completed:item.value>=item.target,progress:Math.round(Math.min(1,item.value/item.target)*100)}));
}
window.getCareerChallenges = getCareerChallenges;

function getZeroToProJourneyChallenge(career) {
  const seasons=career?.seasons||[];
  const appearances=seasons.reduce((n,x)=>n+Number(x.appearances||0),0);
  const senior=seasons.filter(x=>Number(x.age||0)>=18).reduce((n,x)=>n+Number(x.appearances||0),0);
  const pro=seasons.filter(x=>x.professionalAppearance===true).reduce((n,x)=>n+Number(x.appearances||0),0);
  const goals=seasons.reduce((n,x)=>n+Number(x.goals||0),0);
  return [
    {id:"first-match",title:"Trouver sa place",description:"Disputer ses 10 premiers matchs.",value:Math.min(appearances,10),target:10},
    {id:"first-goal",title:"Faire trembler les filets",description:"Inscrire son premier but.",value:goals>0?1:0,target:1},
    {id:"senior",title:"Franchir le cap senior",description:"Jouer 10 matchs à partir de 18 ans.",value:Math.min(senior,10),target:10},
    {id:"professional",title:"Décrocher le statut professionnel",description:"Atteindre le statut professionnel.",value:career?.professional?1:0,target:1},
    {id:"pro-minutes",title:"S'installer chez les pros",description:"Disputer 25 matchs professionnels.",value:Math.min(pro,25),target:25}
  ].map(x=>({...x,completed:x.value>=x.target,progress:Math.round(Math.min(1,x.value/x.target)*100)}));
}
window.getZeroToProJourneyChallenge=getZeroToProJourneyChallenge;

function getCareerRankingSnapshot(career) {
  const seasons=career?.seasons||[];
  const appearances=seasons.reduce((n,x)=>n+Number(x.appearances||0),0);
  const goals=seasons.reduce((n,x)=>n+Number(x.goals||0),0);
  const assists=seasons.reduce((n,x)=>n+Number(x.assists||0),0);
  const bestRating=seasons.reduce((n,x)=>Math.max(n,Number(x.rating||0)),0);
  const proAppearances=seasons.filter(x=>x.professionalAppearance===true).reduce((n,x)=>n+Number(x.appearances||0),0);
  const score=Math.round((career?.professional?10000:0)+proAppearances*18+appearances*3+goals*2+assists+bestRating*2+seasons.length*5);
  return {id:career?.id,name:[career?.player?.firstName,career?.player?.lastName].filter(Boolean).join(" ")||"Joueur",club:career?.currentClub?.name||"Sans club",age:Number(career?.age||0),professional:!!career?.professional,appearances,goals,assists,bestRating,proAppearances,seasons:seasons.length,score};
}
window.getCareerRankingSnapshot=getCareerRankingSnapshot;

function getCareerTransferStories(career) {
  return (career?.clubHistory||[]).map((move,index)=>{
    const next=(career.seasons||[]).find(x=>x.clubName===move.nextClub&&Number(x.age)>=Number(move.age||0));
    let reason="Nouveau chapitre : il faut découvrir un autre environnement et gagner sa place.";
    if(next&&Number(next.appearances||0)>=10) reason="L'intégration a porté ses fruits : tu as obtenu du temps de jeu dans ton nouveau club.";
    else if(next&&Number(next.appearances||0)<5) reason="L'adaptation a été difficile : la concurrence a limité tes apparitions.";
    return {id:index,age:move.age,year:move.year,from:move.club,to:move.nextClub,reason};
  }).reverse();
}
window.getCareerTransferStories=getCareerTransferStories;

function buildCareerDocumentary(career) {
  const p=career.player||{}, seasons=career.seasons||[];
  const name=[p.firstName,p.lastName].filter(Boolean).join(" ")||"Le joueur";
  const clubs=[...new Set([...seasons.map(x=>x.clubName),career.currentClub?.name].filter(Boolean))];
  const appearances=seasons.reduce((n,x)=>n+Number(x.appearances||0),0);
  const goals=seasons.reduce((n,x)=>n+Number(x.goals||0),0);
  const assists=seasons.reduce((n,x)=>n+Number(x.assists||0),0);
  const best=seasons.reduce((a,b)=>!a||Number(b.rating||0)>Number(a.rating||0)?b:a,null);
  const moments=career.legendaryMoments||[];
  return [
    "ZÉRO À PRO — LE DOCUMENTAIRE",name.toUpperCase(),(p.position||"Footballeur")+" · "+career.age+" ans","",
    "LE POINT DE DÉPART",name+" a commencé son parcours à "+(p.startAge||career.age)+" ans. Son histoire s'est construite saison après saison.",
    "Clubs traversés : "+(clubs.length?clubs.join(" → "):"Aucun club enregistré."),"",
    "LES CHIFFRES",seasons.length+" saison(s) · "+appearances+" matchs · "+goals+" buts · "+assists+" passes décisives.",
    "Statut : "+(career.professional?"Professionnel":career.academy?"Centre de formation":career.freeAgent?"Sans club":"Amateur")+".",
    "Meilleure note : "+(best?best.rating+"/100 avec "+best.clubName:"Aucune saison évaluée."),"",
    "LES SAISONS",...seasons.map(x=>x.year+" — "+x.clubName+" · "+x.age+" ans : "+x.appearances+" matchs, "+x.goals+" buts, "+x.assists+" passes. Note "+x.rating+"/100."),
    "","LES MOMENTS MARQUANTS",...(moments.length?moments.map(x=>(x.title||x.id)+" — "+(x.description||x.text||"Étape marquante.")):["Aucun moment légendaire enregistré."]),
    "","ÉPILOGUE",career.professional?"Le pari du professionnalisme est devenu réalité. La suite s'écrit au plus haut niveau accessible.":"Le parcours continue. Le professionnalisme reste un objectif, jamais une promesse.",
    "","Document généré depuis les données sauvegardées dans Zéro à Pro."
  ].join("\n");
}
window.buildCareerDocumentary=buildCareerDocumentary;

function buildFriendChallengeCode(career) {
  const p=career.player||{}, seasons=career.seasons||[];
  const snapshot=getCareerRankingSnapshot(career);
  const payload={game:"zero-a-pro",version:1,player:snapshot,challenge:"De zéro à pro"};
  return "ZAP1-"+btoa(unescape(encodeURIComponent(JSON.stringify(payload)))).replace(/=+$/,"").replace(/\+/g,"-").replace(/\//g,"_");
}
window.buildFriendChallengeCode=buildFriendChallengeCode;

function decodeFriendChallengeCode(code) {
  try {
    const raw=String(code||"").trim().replace(/^ZAP1-/,"").replace(/-/g,"+").replace(/_/g,"/");
    const data=JSON.parse(decodeURIComponent(escape(atob(raw))));
    return data.game==="zero-a-pro"&&data.version===1&&data.player?.name?data:null;
  } catch(error) { return null; }
}
window.decodeFriendChallengeCode=decodeFriendChallengeCode;

function downloadCareerDocumentary(careerId) {
  const career=state.careers.find(x=>x.id===careerId);
  if(!career) return;
  const blob=new Blob([buildCareerDocumentary(career)],{type:"text/plain;charset=utf-8"});
  const url=URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download="zero-a-pro-"+(career.player?.lastName||"carriere").toLowerCase()+".txt";
  document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
}


function getCareerJerseyClubs(career) {
  const seen = new Map();
  (career.seasons || []).forEach(season => {
    const name = season.clubName || season.club?.name;
    if (name && !seen.has(name)) seen.set(name, { name, year: season.year || "", clubId: season.clubId || season.club?.id || null });
  });
  (career.clubHistory || []).forEach(entry => {
    const name = entry.clubName || entry.name;
    if (name && !seen.has(name)) seen.set(name, { name, year: entry.year || "", clubId: entry.clubId || entry.id || null });
  });
  return [...seen.values()];
}
function renderCareerJerseyMemory(career) {
  const clubs = getCareerJerseyClubs(career);
  if (!clubs.length) return "";
  const memory = career.jerseyMemory || {};
  const selected = clubs.find(x => x.name === memory.clubName)?.name || clubs[clubs.length - 1].name;
  const number = Math.max(1, Math.min(99, Number(memory.number || career.player.number || 10)));
  const options = clubs.map(club => '<option value="' + escapeHtml(club.name) + '"' + (club.name === selected ? " selected" : "") + '>' + escapeHtml(club.name) + '</option>').join("");
  return '<section class="career-jersey-memory"><p class="eyebrow">SOUVENIR DE CARRIÈRE</p><h3>Le maillot qui raconte ton histoire</h3><p>Choisis un club de ton parcours et personnalise le flocage pour garder un souvenir à partager.</p><div class="jersey-memory-controls"><label>Club<select id="career-jersey-club">' + options + '</select></label><label>Numéro<input id="career-jersey-number" type="number" min="1" max="99" value="' + number + '"></label></div><div class="jersey-memory-preview" id="career-jersey-preview"><div class="jersey-memory-shirt"><span class="jersey-memory-club">' + escapeHtml(selected) + '</span><strong>' + number + '</strong><span class="jersey-memory-name">' + escapeHtml((career.player.lastName || career.player.firstName || "JOUEUR").toUpperCase()) + '</span></div><div class="jersey-memory-caption">' + escapeHtml(career.player.firstName + " " + career.player.lastName) + ' · Souvenir de carrière</div></div><div class="jersey-memory-actions"><button class="primary-button" data-action="share-career-jersey">Partager mon maillot souvenir</button><button class="secondary-button" data-action="download-career-jersey">Télécharger le visuel</button></div></section>';
}
function updateCareerJerseyPreview(career) {
  const club = document.querySelector("#career-jersey-club")?.value;
  const number = Math.max(1, Math.min(99, Number(document.querySelector("#career-jersey-number")?.value || 10)));
  const preview = document.querySelector("#career-jersey-preview");
  if (!club || !preview) return;
  career.jerseyMemory = { clubName: club, number };
  saveState();
  preview.querySelector(".jersey-memory-club").textContent = club;
  preview.querySelector(".jersey-memory-shirt strong").textContent = number;
}
function buildCareerJerseyBlob(careerId) {
  const career = state.careers.find(item => item.id === careerId);
  if (!career) return;
  const clubs = getCareerJerseyClubs(career);
  const memory = career.jerseyMemory || {};
  const club = clubs.find(item => item.name === memory.clubName)?.name || clubs[clubs.length - 1]?.name || "Mon club";
  const number = Math.max(1, Math.min(99, Number(memory.number || 10)));
  const player = ((career.player.firstName || "") + " " + (career.player.lastName || "")).trim() || "Joueur";
  const safe = value => String(value).replace(/[&<>"]/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[char]));
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#10251a"/><stop offset="1" stop-color="#07130d"/></linearGradient><linearGradient id="shirt" x2="0" y2="1"><stop stop-color="#d9f99d"/><stop offset="1" stop-color="#6ea83d"/></linearGradient></defs><rect width="1080" height="1350" fill="url(#bg)"/><text x="540" y="130" fill="#d9f99d" font-family="Arial,sans-serif" font-size="38" text-anchor="middle" letter-spacing="8">SOUVENIR DE CARRIÈRE</text><path d="M330 300 L430 220 Q540 280 650 220 L750 300 L900 440 L790 570 L720 500 L720 1040 L360 1040 L360 500 L290 570 L180 440 Z" fill="url(#shirt)" stroke="#efffe0" stroke-width="12"/><path d="M430 220 Q540 360 650 220" fill="none" stroke="#10251a" stroke-width="26"/><text x="540" y="430" fill="#10251a" font-family="Arial,sans-serif" font-size="38" font-weight="bold" text-anchor="middle">' + safe(club.toUpperCase()) + '</text><text x="540" y="760" fill="#10251a" font-family="Arial,sans-serif" font-size="230" font-weight="bold" text-anchor="middle">' + number + '</text><text x="540" y="900" fill="#10251a" font-family="Arial,sans-serif" font-size="66" font-weight="bold" text-anchor="middle">' + safe((career.player.lastName || player).toUpperCase()) + '</text><text x="540" y="1170" fill="#f3f7f1" font-family="Arial,sans-serif" font-size="48" text-anchor="middle">' + safe(player) + '</text><text x="540" y="1240" fill="#a9c5ae" font-family="Arial,sans-serif" font-size="28" text-anchor="middle">Football Career · De zéro à pro</text></svg>';
  return new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
}
function downloadCareerJersey(careerId) {
  const blob = buildCareerJerseyBlob(careerId);
  if (!blob) return;
  const career = state.careers.find(item => item.id === careerId);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = "maillot-souvenir-" + (career.player.lastName || "joueur").toLowerCase().replace(/[^a-z0-9-]/g, "-") + ".svg";
  document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
}
async function shareCareerJersey(careerId) {
  const blob = buildCareerJerseyBlob(careerId);
  if (!blob) return;
  const career = state.careers.find(item => item.id === careerId);
  const filename = "maillot-souvenir-" + (career.player.lastName || "joueur").toLowerCase().replace(/[^a-z0-9-]/g, "-") + ".svg";
  const file = new File([blob], filename, { type: "image/svg+xml" });
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ title: "Mon maillot souvenir · Zéro à Pro", text: "Le maillot qui raconte ma carrière.", files: [file] });
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
  }
  downloadCareerJersey(careerId);
  showToast("Le partage de fichier n'est pas disponible ici : le visuel a été téléchargé.");
}

function careerOverviewScreen(careerId) {
  const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
  if (!career) return homeScreen();
  activeCareerId = careerId;
  const seasons = career.seasons || [];
  const latestSeason = seasons[seasons.length - 1];
  const bestSeason = seasons.reduce((best, item) => !best || Number(item.rating || 0) > Number(best.rating || 0) ? item : best, null);
  const clubNames = [...new Set([...seasons.map(item => item.clubName), career.currentClub?.name].filter(Boolean))];
  const years = seasons.length ? `${seasons[0].year} – ${seasons[seasons.length - 1].year}` : "Première saison à venir";
  const status = career.freeAgent ? "Sans club" : career.professional ? "Professionnel" : career.academy ? "Centre de formation" : "Amateur";
  const trustLabel = career.coachTrust >= 72 ? "Élevée" : career.coachTrust >= 50 ? "Correcte" : career.coachTrust >= 35 ? "Fragile" : "Faible";
  const milestones = seasons.slice().sort((a,b) => Number(b.rating || 0) - Number(a.rating || 0)).slice(0,3);
  app.innerHTML = `
    <section class="screen career-profile-screen">
      ${topbar("Ma carrière")}
      <article class="career-hero-card">
        <p class="eyebrow">DOSSIER JOUEUR · ${escapeHtml(status.toUpperCase())}</p>
        <h2 class="career-player-name">${escapeHtml(career.player.firstName)} ${escapeHtml(career.player.lastName)}</h2>
        <p class="career-period">${escapeHtml(career.player.position)} · ${years}</p>
        <div class="career-metrics-grid">
          <div class="career-metric"><strong>${career.age}</strong><span>Âge actuel</span></div>
          <div class="career-metric"><strong>${bestSeason ? bestSeason.rating : career.stats.rating}</strong><span>Meilleure note</span></div>
          <div class="career-metric"><strong>${career.stats.appearances}</strong><span>Matchs joués</span></div>
          <div class="career-metric"><strong>${seasons.length}</strong><span>Saisons</span></div>
        </div>
        <div class="career-club-history"><strong>Clubs :</strong> ${clubNames.length ? clubNames.map(escapeHtml).join(" · ") : "Aucun club pour le moment"}</div>
      </article>
      <button class="share-career-button" data-action="share-career">Partager ma carrière</button>
      ${career.age > 35 ? renderCareerJerseyMemory(career) : ""}
      <section class="viral-tools-section"><h3>Le défi « De zéro à pro »</h3><p>Cinq étapes exigeantes, calculées sur tes performances réelles.</p><div class="career-challenges-grid">${getZeroToProJourneyChallenge(career).map(x=>'<article class="career-challenge-card '+(x.completed?'is-complete':'')+'"><div class="career-challenge-heading"><strong>'+escapeHtml(x.title)+'</strong><span>'+(x.completed?'Validé':x.progress+'%')+'</span></div><p>'+escapeHtml(x.description)+'</p><div class="career-challenge-track"><span style="width:'+x.progress+'%"></span></div><small>'+x.value+'/'+x.target+'</small></article>').join('')}</div></section>
      <section class="viral-tools-section"><h3>Classement des carrières</h3><p>Classement local des sauvegardes présentes sur cet appareil. Le score valorise le statut professionnel, les matchs pros, l'expérience, les buts, les passes, la meilleure note et la longévité. Ce n'est pas encore un classement mondial connecté.</p>${(()=>{const rows=state.careers.map(getCareerRankingSnapshot).sort((a,b)=>b.score-a.score);const rank=rows.findIndex(x=>x.id===career.id)+1;return '<div class="local-ranking-summary"><strong>'+rank+' <small>/ '+rows.length+'</small></strong><span>Ta position parmi tes carrières sauvegardées</span></div><ol class="local-ranking-list">'+rows.slice(0,5).map((x,i)=>'<li><b>#'+(i+1)+' '+escapeHtml(x.name)+'</b><span>'+(x.professional?'Pro':'Amateur')+' · '+x.appearances+' matchs · '+x.score+' pts</span></li>').join('')+'</ol>'})()}</section>
      <section class="viral-tools-section"><h3>Les transferts qui font parler</h3><p>Les changements de club sont racontés selon le temps de jeu obtenu ensuite.</p>${(()=>{const moves=getCareerTransferStories(career);return moves.length?'<div class="transfer-story-list">'+moves.map(x=>'<article><small>'+escapeHtml(String(x.age||'—'))+' ans · '+escapeHtml(String(x.year||''))+'</small><strong>'+escapeHtml(x.from)+' → '+escapeHtml(x.to)+'</strong><p>'+escapeHtml(x.reason)+'</p></article>').join('')+'</div>':'<p class="career-empty-state">Tes changements de club et leurs conséquences apparaîtront ici.</p>'})()}</section>
      <section class="viral-tools-section"><h3>Défie ton ami</h3><p>Partage ton bilan. Ton ami joue sa carrière puis vous comparez vos résultats réels.</p><div class="friend-challenge-actions"><button class="secondary-button" data-action="copy-friend-challenge">Copier mon code défi</button><button class="secondary-button" data-action="compare-friend-challenge">Comparer un code reçu</button></div><p class="viral-tools-note">Le code contient les statistiques de cette carrière. La comparaison est manuelle tant qu'un serveur partagé n'existe pas.</p></section>
      <section class="viral-tools-section"><h3>Le documentaire de ta carrière</h3><p>Une biographie créée depuis tes saisons, tes clubs, tes statistiques et tes moments marquants.</p><button class="secondary-button" data-action="download-career-documentary">Générer mon documentaire</button></section>
      <section class="career-challenges-section">
        <h3>Défis de carrière</h3>
        <p class="career-challenges-intro">Des objectifs qui se débloquent au fil de ton histoire.</p>
        <div class="career-challenges-grid">
          ${getCareerChallenges(career).map(challenge => `
            <article class="career-challenge-card ${challenge.completed ? "is-complete" : ""}">
              <div class="career-challenge-heading"><strong>${escapeHtml(challenge.title)}</strong><span>${challenge.completed ? "Validé" : challenge.progress + "%"}</span></div>
              <p>${escapeHtml(challenge.description)}</p>
              <div class="career-challenge-track"><span style="width:${challenge.progress}%"></span></div>
              <small>${challenge.value}/${challenge.target} ${escapeHtml(challenge.unit)}</small>
            </article>`).join("")}
        </div>
      </section>
      ${renderLegendaryMoments((career.legendaryMoments || []).slice().reverse())}
      <section class="career-honours-section">
        <h3>Ton parcours</h3>
        ${seasons.length ? `<div class="career-timeline">${seasons.slice().reverse().map(season => `
          <article class="career-season-item">
            <div class="career-season-marker"></div>
            <div class="career-season-content">
              <strong>${escapeHtml(season.clubName)}</strong>
              <span>${escapeHtml(season.year)} · ${season.age} ans · ${escapeHtml(season.position || career.player.position)}</span>
              ${season.age >= 18 ? `<small>Division de l’équipe première : ${escapeHtml(season.seniorCompetition || "Niveau senior non référencé")}</small>` : ""}
              <p>${season.appearances} matchs · ${season.goals} buts · ${season.assists} passes décisives</p>
              <small>${escapeHtml(season.squadRole || "Saison disputée")} · Note ${season.rating}</small>
            </div>
          </article>`).join("")}</div>` : `<p class="career-empty-state">Ton histoire commence ici. Tes saisons et tes clubs apparaîtront dans cette rubrique.</p>`}
      </section>
      ${milestones.length ? `<section class="career-highlights-section"><h3>Temps forts personnels</h3><ul>${milestones.map(season => `<li><strong>${escapeHtml(season.clubName)}</strong> · ${escapeHtml(season.year)} : meilleure note de ${season.rating}/100.</li>`).join("")}</ul></section>` : ""}
      <section class="career-current-status"><h3>Situation actuelle</h3><p><strong>${escapeHtml(career.currentClub?.name || "Sans club")}</strong> · ${escapeHtml(status)} · Rôle actuel : <strong>${escapeHtml(getCurrentSquadRole(career))}</strong> · Confiance du staff : ${trustLabel.toLowerCase()}.</p>${career.age >= 16 && career.currentClub ? `<p class="club-competition-meta">Niveau du club : ${escapeHtml(getSeniorCompetitionLabel(career.currentClub))} · Catégorie du joueur : ${escapeHtml(ageLevel(career.age, career.currentClub.professional || career.currentClub.type === "professional", career.currentClub.country || career.location?.country))}</p>` : ""}</section>
      ${renderRecruitmentHistory(career)}
      <details class="career-details"><summary>Voir mes qualités et ma progression</summary>
        ${renderAttributePanel(career)}
        ${latestSeason ? renderSeasonAttributeProgression(latestSeason) : ""}
      </details>
      ${career.age <= 35 ? `<button class="primary-button" data-action="next-clubs">Choisir mon club pour la suite</button>` : `<button class="primary-button" data-action="home">Retour à l’accueil</button>`}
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
            <p>${escapeHtml(career.player.position)} · ${escapeHtml(career.currentClub?.name || "Sans club")} · ${career.age || career.player.startAge || "?"} ans</p>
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
  const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
  if (!career) return homeScreen();
  activeCareerId = careerId;
  if (career.status === "origin-story") return originStoryScreen(careerId);
  if (!career.currentClub) return clubSelectionScreen(careerId, true);
  if (career.status === "decision") {
    const count = career.decisions.filter(item => item.seasonNumber === career.seasonNumber).length;
    if (count < 2) return dialogueInterludeScreen(careerId, count);
    return seasonResultScreen(careerId, 1);
  }
  if (career.status === "saison-terminee") {
    if (career.seasons.length) return seasonResultScreen(careerId, 1);
    return firstSeasonIntroScreen(careerId);
  }
  if (career.status === "origin-story") return originStoryScreen(careerId);
  if (career.status === "club-selection") return clubSelectionScreen(careerId, !career.clubHistory.length && !career.seasons.length);
  if (career.status === "debut") return firstSeasonIntroScreen(careerId);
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
        <p>Les carrières sont sauvegardées dans ce navigateur.</p>
      </div>
      <button class="menu-button" id="delete-all" style="margin-top:12px">Effacer toutes les carrières</button>
    </section>
  `;
  document.querySelector("#delete-all").addEventListener("click", () => {
    if (!confirm("Effacer définitivement toutes les carrières ?")) return;
    state.careers = [];
    saveState();
    homeScreen();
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

app.addEventListener("change", event => {
  if (event.target.matches("#career-jersey-club, #career-jersey-number")) {
    const career = state.careers.find(item => item.id === activeCareerId);
    if (career) updateCareerJerseyPreview(career);
  }
});

app.addEventListener("click", event => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const careerId = activeCareerId;
  if (target.dataset.action === "home") homeScreen();
  if (target.dataset.action === "create") { homeCountryChoice = document.querySelector("#home-country-choice")?.value || homeCountryChoice; createScreen(); }
  if (target.dataset.action === "continue" && state.careers.length) openCareer(state.careers[state.careers.length - 1].id);
  if (target.dataset.action === "saved") savedScreen();
  if (target.dataset.action === "settings") settingsScreen();
  if (target.dataset.action === "decision") seasonDecisionScreen(careerId, Number(target.dataset.index));
  if (target.dataset.action === "dialogue") dialogueInterludeScreen(careerId, Number(target.dataset.index));
  if (target.dataset.action === "show-first-clubs") {
    const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
    if (career) {
      career.status = "club-selection";
      career.updatedAt = new Date().toISOString();
      saveState();
      clubSelectionScreen(careerId, true);
    }
  }
  if (target.dataset.action === "simulate-season") simulateSeasonScreen(careerId);
  if (target.dataset.action === "story-event-choice") {
    const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
    const season = career?.seasons?.find(item => item.seasonNumber === career.seasonNumber);
    if (!career || !season?.storyEvent || season.storyEvent.id !== target.dataset.eventId || season.storyEventChoice) return;
    const choice = getCareerStoryChoices(season.storyEvent.id).find(item => item.id === target.dataset.choiceId);
    if (!choice) return;
    queueStoryChoiceEffects(career, choice);
    season.storyEventChoice = choice.id;
    const history = [...(career.storyEvents || [])].reverse().find(item => item.id === season.storyEvent.id && item.seasonNumber === season.seasonNumber);
    if (history) history.choice = choice.id;
    career.updatedAt = new Date().toISOString();
    saveState();
    showToast("Ta réaction est enregistrée. Elle influencera la prochaine saison.");
    seasonResultScreen(careerId, 1);
  }
  if (target.dataset.action === "market-attempt") attemptMarketMove(careerId, target.dataset.scope);
  if (target.dataset.action === "next-clubs") nextClubScreen(careerId);
  if (target.dataset.action === "share-career") shareCareerCard(careerId);
  if(target.dataset.action==="copy-friend-challenge"){
    const career=state.careers.find(x=>x.id===careerId);
    if(career){const code=buildFriendChallengeCode(career);if(navigator.clipboard?.writeText)navigator.clipboard.writeText(code).then(()=>showToast("Code défi copié. Envoie-le à ton ami.")).catch(()=>prompt("Copie ce code :",code));else prompt("Copie ce code :",code);}
  }
  if(target.dataset.action==="compare-friend-challenge"){
    const code=prompt("Colle le code défi reçu de ton ami :");
    if(code!==null){const data=decodeFriendChallengeCode(code);if(!data)showToast("Code invalide ou incompatible.");else{const own=getCareerRankingSnapshot(state.careers.find(x=>x.id===careerId)),other=data.player;const winner=own.score===other.score?"Égalité":own.score>other.score?own.name:other.name;alert("DÉFI DE ZÉRO À PRO\n\n"+own.name+" : "+own.score+" pts · "+own.appearances+" matchs · "+own.goals+" buts\n"+other.name+" : "+other.score+" pts · "+other.appearances+" matchs · "+other.goals+" buts\n\n"+(winner==="Égalité"?"Vous êtes à égalité !":"Avantage : "+winner));}}
  }
  if(target.dataset.action==="download-career-documentary") downloadCareerDocumentary(careerId);
  if(target.dataset.action==="download-career-jersey") downloadCareerJersey(careerId);
  if(target.dataset.action==="share-career-jersey") shareCareerJersey(careerId);
  if (target.dataset.action === "share-legendary-moment") shareLegendaryMoment(careerId, target.dataset.momentId);
  if (target.dataset.action === "renew-contract") {
    const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
    if (career?.contract?.renewalOffer) {
      career.contract.yearsRemaining += 2;
      career.contract.renewalOffer = false;
      career.contract.renewalDeclined = false;
      career.contract.lastRenewalAge = career.age;
      career.updatedAt = new Date().toISOString();
      saveState();
      showToast("Prolongation signée pour deux saisons supplémentaires.");
      seasonResultScreen(careerId, 1);
    }
  }
  if (target.dataset.action === "decline-renewal") {
    const career = ensureCareerShape(state.careers.find(item => item.id === careerId));
    if (career?.contract?.renewalOffer) {
      career.contract.renewalOffer = false;
      career.contract.renewalDeclined = true;
      career.updatedAt = new Date().toISOString();
      saveState();
      showToast("Tu iras au terme de ton contrat actuel.");
      seasonResultScreen(careerId, 1);
    }
  }
});

homeScreen();
