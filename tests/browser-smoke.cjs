const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  try {
    await page.goto("http://127.0.0.1:4173", { waitUntil: "networkidle" });
    if (await page.title() !== "Football Career") throw new Error("Titre de page incorrect.");
    await page.locator("#home-country-choice").waitFor();

    const countryOptions = await page.locator("#home-country-choice option").evaluateAll(options =>
      options.filter(option => option.value !== "big-five").map(option => ({
        country: option.value,
        label: option.textContent.trim()
      }))
    );
    if (countryOptions.length !== 5) throw new Error("Le menu ne propose pas les cinq pays.");
    for (const option of countryOptions) {
      const match = option.label.match(/\((\d+) villes?\)/i);
      if (!match || Number(match[1]) < 1) {
        throw new Error("Aucune ville jouable annoncée pour " + option.country + " : " + option.label);
      }
    }

    await page.locator("#home-country-choice").selectOption("France");
    await page.getByRole("button", { name: "Nouvelle carrière" }).click();
    await page.locator("#firstName").fill("Test");
    await page.locator("#lastName").fill("Navigateur");
    await page.locator("#startAge").fill("5");
    await page.locator("[data-quality]").nth(0).click();
    await page.locator("[data-quality]").nth(1).click();
    await page.getByRole("button", { name: "Générer mon départ" }).click();

    const clubs = page.locator(".club-button");
    await clubs.first().waitFor();
    if (await clubs.count() < 1) throw new Error("Aucun club proposé au départ.");
    await clubs.first().click();

    await page.getByRole("button", { name: "Entrer dans le vestiaire" }).click();
    await page.getByRole("button", { name: "Faire mon premier choix" }).click();
    await page.locator(".choice-button").first().click();
    await page.getByRole("button", { name: "Continuer" }).click();
    await page.getByRole("button", { name: "Faire mon deuxième choix" }).click();
    await page.locator(".choice-button").first().click();
    await page.getByRole("button", { name: "Simuler la saison" }).click();

    await page.locator(".season-review").waitFor();
    const reviewText = await page.locator(".season-review").innerText();
    if (!reviewText.includes("Bilan de la saison")) throw new Error("Le bilan de saison ne s'affiche pas.");
    if (pageErrors.length) throw new Error("Erreurs JavaScript navigateur : " + pageErrors.join(" | "));

    console.log("SMOKE TEST OK");
    console.log("Menu des cinq pays : OK");
    console.log("Création du joueur et choix d'un club : OK");
    console.log("Deux décisions et simulation d'une saison : OK");
    console.log("Affichage du bilan : OK");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
