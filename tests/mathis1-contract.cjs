const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  try {
    const baseUrl = process.argv[2] || process.env.BASE_URL || "http://127.0.0.1:4173";
    const response = await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 30000 });
    if (!response?.ok()) throw new Error("Impossible de charger Zéro à Pro.");
    const contract = await page.evaluate(() => {
      const ages = [5, 8, 11, 14, 16, 18];
      const positions = ["Gardien", "Défenseur", "Milieu", "Attaquant"];
      const cases = [];
      for (const age of ages) for (const position of positions) {
        const career = {
          age, seasonNumber: 1, talent: 45, coachTrust: 50,
          player: {
            position, qualities: [], attributes: {
              control: 35, technique: 35, passing: 35, pace: 35, power: 35,
              stamina: 35, finishing: 35, defending: 35, vision: 35,
              acceleration: 35, agility: 35, dribbling: 35, aerial: 35,
              positioning: 35, composure: 35, reflexes: 35, handling: 35,
              diving: 35, kicking: 35, command: 35
            }
          },
          stats: { appearances: 0, starts: 0, goals: 0, assists: 0, rating: 35 },
          seasons: [], decisions: [], decisionSets: {}, pendingEffects: {},
          pendingSkillGains: {}, developmentProfile: { focusCounts: {}, choicesTaken: 0 },
          currentClub: { name: "Club test", reputation: 15, type: "amateur" },
          location: { country: "France", city: "Commune test" },
          recruitmentHistory: [], interests: [], clubHistory: []
        };
        const set = decisionTemplates(age, career);
        cases.push({
          age, position, decisionCount: set.length,
          choiceCounts: set.map(decision => decision.choices.length),
          duplicateIds: set.some(decision => new Set(decision.choices.map(choice => choice.id)).size !== decision.choices.length),
          emptyChoices: set.some(decision => decision.choices.some(choice => !choice.id || !choice.title))
        });
      }
      return {
        cases,
        injuryRiskNoMatches: calculateSeasonInjuryRisk({ age: 12, appearances: 0, totalMatches: 20 }),
        ageFactors: [5, 8, 10, 13, 16, 18].map(age => [age, getAcademyRecruitmentAgeFactor(age)])
      };
    });
    const invalid = contract.cases.filter(item =>
      item.decisionCount !== 2 ||
      item.choiceCounts.length !== 2 ||
      item.choiceCounts.some(count => count !== 4) ||
      item.duplicateIds || item.emptyChoices
    );
    if (invalid.length) throw new Error("Contrat Mathis1 non respecté : chaque saison doit présenter deux décisions de quatre choix distincts. " + JSON.stringify(invalid));
    if (contract.injuryRiskNoMatches !== 0) throw new Error("Une saison sans match ne doit pas générer de risque d'exposition aux blessures.");
    if (contract.ageFactors.some(([age, factor]) => age < 8 && factor !== 0)) {
      throw new Error("Un suivi de centre ne peut pas être déclenché avant l'âge prévu par le modèle.");
    }
    if (pageErrors.length) throw new Error("Erreurs JavaScript : " + pageErrors.join(" | "));
    console.log("Contrat Mathis1 : 24 profils âge/poste, deux décisions et quatre choix distincts : OK");
    console.log("Contrôles de base âge/recrutement et blessures : OK");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
