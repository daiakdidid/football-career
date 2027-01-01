const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  try {
    const baseUrl = process.argv[2] || process.env.BASE_URL || "http://127.0.0.1:4173";
    let loaded = false;
    for (let attempt = 0; attempt < 5 && !loaded; attempt += 1) {
      try {
        const response = await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 20000 });
        loaded = Boolean(response && response.ok());
      } catch (error) {
        if (attempt === 4) throw error;
      }
      if (!loaded) await page.waitForTimeout(3000);
    }
    if (!loaded) throw new Error("Le site ne répond pas correctement : " + baseUrl);
    if (await page.title() !== "Zéro à Pro") throw new Error("Titre de page incorrect.");
    if (await page.locator("#home-country-choice").count()) throw new Error("Le choix du pays doit être absent de l’accueil.");

    const recruitmentPanel = await page.evaluate(() => renderRecruitmentHistory({
      interests:[{name:"Club Exemple",city:"Nice",country:"France",contact:true}],
      recruitmentHistory:[{clubName:"AS Test",age:15,result:"refused",stage:"trial-failed",reason:"Essai non concluant"}],
      scoutingObservations:[{clubName:"FC Observation",age:14,stage:"observation",reason:"Suivi des performances"}]
    }));
    if (!recruitmentPanel.includes("Marché des clubs · tes contacts") ||
        !recruitmentPanel.includes("Opportunités en attente") ||
        !recruitmentPanel.includes("Club Exemple") ||
        !recruitmentPanel.includes("FC Observation") ||
        !recruitmentPanel.includes("Essai non concluant") ||
        !recruitmentPanel.includes("Observation sans invitation")) {
      throw new Error("Le suivi visible du marché doit distinguer les opportunités en attente, les observations et les résultats d'essai : " + recruitmentPanel);
    }

    const firstClubProximity = await page.evaluate(() => {
      const career = {clubs:[
        {id:"regional-academy",name:"Centre régional éloigné",locationPrecision:"regional",academy:true,reputation:99},
        {id:"nearby-five",name:"Club voisin à 5 km",locationPrecision:"nearby",distanceKm:5,reputation:35},
        {id:"local",name:"Club de la commune",locationPrecision:"city",reputation:24},
        {id:"nearby-two",name:"Club voisin à 2 km",locationPrecision:"nearby",distanceKm:2,reputation:20},
        {id:"regional-local",name:"Club du bassin",locationPrecision:"regional",reputation:30}
      ]};
      return getFirstClubOptions(career).map(club => club.id);
    });
    if (firstClubProximity.join(",") !== "local,nearby-two,nearby-five,regional-academy") {
      throw new Error("Le premier choix doit privilégier la proximité avant le prestige : " + JSON.stringify(firstClubProximity));
    }

    const ainTwentyClubCoverage = await page.evaluate(() => {
      const expectedNames = [
        "Ain Sud","Ambérieu FC","AS Misérieux Trévoux","AS Montréal-la-Cluse","CS Belley",
        "Bourg Sud","CS Viriat","Dombes Bresse FC","Entente Sportive Revermontoise",
        "Entente Val de Saône","ESB Marboz","Essor Bresse Saône","FC Plaine Tonique",
        "FC Saint-Maurice-de-Gourdans","FC Veyle Saône","Football Bourg-en-Bresse Péronnas 01",
        "Oyonnax Plastics Vallée FC","US Replonges","Valserhône Foot","AS Attignat"
      ];
      const expectedCities = [
        "Saint-Maurice-de-Beynost","Ambérieu-en-Bugey","Trévoux","Montréal-la-Cluse","Belley",
        "Bourg-en-Bresse","Viriat","Châtillon-sur-Chalaronne","Saint-Martin-du-Mont","Thoissey",
        "Marboz","Feillens","Montrevel-en-Bresse","Saint-Maurice-de-Gourdans","Saint-André-d'Huiriat",
        "Péronnas","Bellignat","Replonges","Valserhône","Attignat"
      ];
      const expectedCityByName = Object.fromEntries(expectedNames.map((name,index)=>[name,expectedCities[index]]));
      const cityDirectory = window.cityDirectory?.France || [];
      const ainDirectoryEntries = cityDirectory.filter(entry => entry.region === "Ain");
      const missingCityDirectory = expectedCities.filter(city =>
        !ainDirectoryEntries.some(entry => entry.city === city)
      );
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "01" &&
        location.region === "Auvergne-Rhône-Alpes" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name,
        city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        uniqueCities: new Set(clubs.map(club => club.city)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        unexpected: clubs.filter(club => !expectedNames.includes(club.name)).map(club => club.name),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name]).map(club => club.name),
        missingLocation: clubs.filter(club => !club.city || !club.details.locationSource).map(club => club.name),
        missingCityDirectory,
        cityDirectoryAinCount: ainDirectoryEntries.length,
        uniqueCityDirectoryAin: new Set(ainDirectoryEntries.map(entry => entry.city)).size,
        untaggedLocations: locations.filter(location => location.departmentNumber !== "01").map(location => location.city),
        ageAccess: [5,6,9,12,15,18].map(age => ({age,eligible:isClubEligibleAtAge({},age)})),
        evidenceDoesNotBlock: [
          isClubEligibleAtAge({ youthContactGroups: [] }, 5),
          isClubEligibleAtAge({ competitionEvidence: {} }, 12),
          isClubEligibleAtAge({ secondaryCompetitionEvidence: {} }, 17)
        ],
        seniorAccess: getClubMaximumAge({maxAge:18,competitionEvidence:{U17:"source"}},35) === 35,
        verifiedAgeLimitRespected: getClubMaximumAge({verifiedMaxAge:30},35) === 30
      };
    });
    if (ainTwentyClubCoverage.count !== 20 ||
        ainTwentyClubCoverage.uniqueCount !== 20 ||
        ainTwentyClubCoverage.uniqueCities !== 20 ||
        ainTwentyClubCoverage.missing.length ||
        ainTwentyClubCoverage.unexpected.length ||
        ainTwentyClubCoverage.wrongCity.length ||
        ainTwentyClubCoverage.missingLocation.length ||
        ainTwentyClubCoverage.missingCityDirectory.length ||
        ainTwentyClubCoverage.cityDirectoryAinCount !== 20 ||
        ainTwentyClubCoverage.uniqueCityDirectoryAin !== 20 ||
        ainTwentyClubCoverage.untaggedLocations.length ||
        ainTwentyClubCoverage.ageAccess.some(item => item.eligible !== true) ||
        ainTwentyClubCoverage.evidenceDoesNotBlock.some(value => value !== true) ||
        !ainTwentyClubCoverage.seniorAccess ||
        !ainTwentyClubCoverage.verifiedAgeLimitRespected) {
      throw new Error("L'Ain doit proposer 20 clubs réels dans 20 communes, correctement identifiés et sans verrouillage par preuves de catégories : " + JSON.stringify(ainTwentyClubCoverage));
    }

    const aisneTwentyClubCoverage = await page.evaluate(() => {
      const expectedNames = [
        "PTT Laon","Thiérache du Centre","Marle","Montcornet","Guignicourt",
        "Chemin des Dames","Buire Hirson Watigny","Athies SS Laon","Bohain",
        "Olympique Saint-Quentin","Moy Aisne","Brissy-Hamégicourt","Arsenal Club",
        "Itancourt","Ribemont","3 Châteaux","Chauny","Vallée Ailette","Belleu","BCV"
      ];
      const expectedCities = [
        "Laon","La Capelle","Marle","Montcornet","Guignicourt","Corbeny","Buire",
        "Athies-sous-Laon","Bohain-en-Vermandois","Saint-Quentin","Moy-de-l'Aisne",
        "Brissy-Hamégicourt","Charmes","Itancourt","Ribemont","Coucy-le-Château-Auffrique",
        "Chauny","Chavignon","Belleu","Braine"
      ];
      const expectedCityByName = Object.fromEntries(expectedNames.map((name,index)=>[name,expectedCities[index]]));
      const cityDirectory = window.cityDirectory?.France || [];
      const aisneDirectoryEntries = cityDirectory.filter(entry => entry.region === "Aisne");
      const missingCityDirectory = expectedCities.filter(city =>
        !aisneDirectoryEntries.some(entry => entry.city === city)
      );
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "02" &&
        location.region === "Hauts-de-France" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name,
        city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        uniqueCities: new Set(clubs.map(club => club.city)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        unexpected: clubs.filter(club => !expectedNames.includes(club.name)).map(club => club.name),
        missingLocationEvidence: clubs.filter(club =>
          !club.city || !club.details.locationSource || !club.details.source ||
          !club.details.officialName || !club.details.districtGroup
        ).map(club => club.name),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name]).map(club => club.name),
        groupCounts: ["A","B","C"].map(group => clubs.filter(club => club.details.districtGroup === "U13 D1 groupe " + group).length),
        missingCityDirectory,
        cityDirectoryAisneCount: aisneDirectoryEntries.length,
        uniqueCityDirectoryAisne: new Set(aisneDirectoryEntries.map(entry=>entry.city)).size,
        untaggedLocations: locations.filter(location=>location.departmentNumber!=="02").map(location=>location.city),
        ageEvidenceDoesNotBlock: [
          isClubEligibleAtAge({},5),
          isClubEligibleAtAge({youthContactGroups:[]},12),
          isClubEligibleAtAge({competitionEvidence:{}},17)
        ]
      };
    });
    if (aisneTwentyClubCoverage.count !== 20 ||
        aisneTwentyClubCoverage.uniqueCount !== 20 ||
        aisneTwentyClubCoverage.uniqueCities !== 20 ||
        aisneTwentyClubCoverage.missing.length ||
        aisneTwentyClubCoverage.unexpected.length ||
        aisneTwentyClubCoverage.missingLocationEvidence.length ||
        aisneTwentyClubCoverage.wrongCity.length ||
        aisneTwentyClubCoverage.groupCounts.join(",") !== "8,9,3" ||
        aisneTwentyClubCoverage.missingCityDirectory.length ||
        aisneTwentyClubCoverage.cityDirectoryAisneCount !== 20 ||
        aisneTwentyClubCoverage.uniqueCityDirectoryAisne !== 20 ||
        aisneTwentyClubCoverage.untaggedLocations.length ||
        aisneTwentyClubCoverage.ageEvidenceDoesNotBlock.some(value=>value!==true)) {
      throw new Error("L'Aisne doit proposer 20 clubs documentés dans 20 communes, avec rattachement départemental et sans verrouillage par preuves de catégories : " + JSON.stringify(aisneTwentyClubCoverage));
    }

    const allierTwentyClubCoverage = await page.evaluate(() => {
      const expectedNames = [
        "Montluçon Football","AS Moulins Foot","Moulins Yzeure Foot","RC Vichy","SCA Cusset",
        "AS Domérat","FC Commentry","SC Gannat","AA Lapalisse","US Vendat Bellerive Brugheas",
        "US Cœur Allier","FC Haut d'Allier","Bourbon Sportif","FC Ebreuil","Bezenet Doyet Foot",
        "UST Huriel","US Lusigny","SC Avermes","AS Néris","US Vallon"
      ];
      const expectedCities = [
        "Montluçon","Moulins","Yzeure","Vichy","Cusset","Domérat","Commentry","Gannat",
        "Lapalisse","Bellerive-sur-Allier","Villefranche-d'Allier","Trévol",
        "Bourbon-l'Archambault","Ébreuil","Bézenet","Huriel","Lusigny","Avermes",
        "Néris-les-Bains","Vallon-en-Sully"
      ];
      const expectedCityByName = Object.fromEntries(expectedNames.map((name,index)=>[name,expectedCities[index]]));
      const cityDirectory = window.cityDirectory?.France || [];
      const allierDirectoryEntries = cityDirectory.filter(entry=>entry.region==="Allier");
      const missingCityDirectory = expectedCities.filter(city=>
        !allierDirectoryEntries.some(entry=>entry.city===city)
      );
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location=>
        location.departmentNumber==="03" &&
        location.region==="Auvergne-Rhône-Alpes" &&
        location.country==="France"
      );
      const clubs = locations.flatMap(location=>(location.clubs||[]).map(name=>({
        name,city:location.clubDetails?.[name]?.city||location.city,details:location.clubDetails?.[name]||{}
      })));
      const pathwayChecks = [
        ["AA Lapalisse","GJ Pays de Lapalisse"],
        ["US Cœur Allier","Centre Allier Foot"]
      ];
      const incorrectYouthPathways = pathwayChecks.filter(([name,expected])=>{
        const club=clubs.find(item=>item.name===name);
        return !club?.details.youthPathway?.includes(expected);
      }).map(([name])=>name);
      return {
        count:clubs.length,
        uniqueCount:new Set(clubs.map(club=>club.name)).size,
        uniqueCities:new Set(clubs.map(club=>club.city)).size,
        missing:expectedNames.filter(name=>!clubs.some(club=>club.name===name)),
        unexpected:clubs.filter(club=>!expectedNames.includes(club.name)).map(club=>club.name),
        missingLocationEvidence:clubs.filter(club=>
          !club.city||!club.details.locationSource||!club.details.source||
          !club.details.officialName||!club.details.districtGroup
        ).map(club=>club.name),
        wrongCity:clubs.filter(club=>club.city!==expectedCityByName[club.name]).map(club=>club.name),
        missingCityDirectory,
        cityDirectoryAllierCount:allierDirectoryEntries.length,
        uniqueCityDirectoryAllier:new Set(allierDirectoryEntries.map(entry=>entry.city)).size,
        incorrectYouthPathways,
        untaggedLocations:locations.filter(location=>location.departmentNumber!=="03").map(location=>location.city),
        ageEvidenceDoesNotBlock:[
          isClubEligibleAtAge({minAge:6,maxAge:18},5),
          isClubEligibleAtAge({youthCompetition:""},12),
          isClubEligibleAtAge({competitionEvidence:{}},17)
        ]
      };
    });
    if (allierTwentyClubCoverage.count!==20||
        allierTwentyClubCoverage.uniqueCount!==20||
        allierTwentyClubCoverage.uniqueCities!==20||
        allierTwentyClubCoverage.missing.length||
        allierTwentyClubCoverage.unexpected.length||
        allierTwentyClubCoverage.missingLocationEvidence.length||
        allierTwentyClubCoverage.wrongCity.length||
        allierTwentyClubCoverage.missingCityDirectory.length||
        allierTwentyClubCoverage.cityDirectoryAllierCount!==20||
        allierTwentyClubCoverage.uniqueCityDirectoryAllier!==20||
        allierTwentyClubCoverage.incorrectYouthPathways.length||
        allierTwentyClubCoverage.untaggedLocations.length||
        allierTwentyClubCoverage.ageEvidenceDoesNotBlock.some(value=>value!==true)) {
      throw new Error("L'Allier doit proposer 20 clubs documentés dans 20 communes, avec rattachement départemental et sans verrouillage par preuves de catégories : "+JSON.stringify(allierTwentyClubCoverage));
    }

    const alpes04TwentyClubCoverage = await page.evaluate(() => {
      const expectedNames = [
        "CA Digne 04","EP Manosque","US Moyenne Durance","FC Sisteron","AS Forcalquier",
        "AFC Sainte-Tulle Pierrevert","US VIVO 04","Association SCR Riezois",
        "AS Saint-André Alpes Castellane","Barcelonnette FC","FC Volonnais","FC Malijai",
        "Oraison Sport","Alliance Sportive Valensole Gréoux","US Aiglun F.",
        "US La Blanche Seyne Les Alpes","FC Céreste Reillanne",
        "US Châteauneuf Aubignosc Peipin","CO St Martinois St Martin Brom","AS Dauphinoise"
      ];
      const expectedCities = [
        "Digne-les-Bains","Manosque","Château-Arnoux-Saint-Auban","Sisteron","Forcalquier",
        "Pierrevert","Villeneuve","Riez","Saint-André-les-Alpes","Barcelonnette","Volonne",
        "Malijai","Oraison","Gréoux-les-Bains","Aiglun","Seyne",
        "Saint-Michel-l'Observatoire","Peipin","Saint-Martin-de-Brômes","Saint-Maime"
      ];
      const expectedCityByName = Object.fromEntries(expectedNames.map((name, index) => [name, expectedCities[index]]));
      const cityDirectory = window.cityDirectory?.France || [];
      const missingCityDirectory = expectedCities.filter(city =>
        !cityDirectory.some(entry => entry.city === city && entry.region === "Alpes-de-Haute-Provence")
      );
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "04" &&
        location.region === "Provence-Alpes-Côte d'Azur" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name,
        city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      const legacyNames = [
        "Groupement Jeune Villeneuve Volx Oraison",
        "Groupement Jeunesse du Bassin du Largue",
        "Groupement Aiglun - Le Brusquet",
        "Entente Sportive Banonaise",
        "FC Misonnais"
      ];
      const pathwayChecks = [
        ["US VIVO 04","GJ VIVOR"],
        ["Association SCR Riezois","GJ Bassin du Largue"],
        ["US Aiglun F.","GJ Aiglun-Le Brusquet"]
      ];
      const ageLimitedClubs = [
        ["AS Saint-André Alpes Castellane","youth-and-futsal-only"],
        ["US La Blanche Seyne Les Alpes","youth-only"],
        ["Alliance Sportive Valensole Gréoux","youth-active-senior-team-no-matches-recorded"]
      ];
      const incorrectAgeLimits = ageLimitedClubs.filter(([name, type]) => {
        const club = clubs.find(item => item.name === name);
        return club?.details.verifiedMaxAge !== 18 || club?.details.clubType !== type;
      }).map(([name]) => name);
      const incorrectYouthPathways = pathwayChecks.filter(([name, expected]) => {
        const club = clubs.find(item => item.name === name);
        return !club?.details.youthPathway?.includes(expected);
      }).map(([name]) => name);
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        missingLocationEvidence: clubs.filter(club =>
          !club.city ||
          !club.details.locationSource ||
          !club.details.source ||
          !club.details.officialName ||
          !club.details.districtGroup
        ).map(club => club.name),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name]).map(club => club.name),
        missingCityDirectory,
        cityDirectoryCount: cityDirectory.filter(entry => entry.region === "Alpes-de-Haute-Provence").length,
        uniqueCityDirectoryCount: new Set(cityDirectory.filter(entry => entry.region === "Alpes-de-Haute-Provence").map(entry => entry.city)).size,
        unexpected: clubs.filter(club => !expectedNames.includes(club.name)).map(club => club.name),
        uniqueCities: new Set(clubs.map(club => club.city)).size,
        untaggedLocations: locations.filter(location => location.departmentNumber !== "04").map(location => location.city),
        legacyEntriesPresent: legacyNames.filter(name => locations.some(location => (location.clubs || []).includes(name))),
        incorrectYouthPathways,
        incorrectAgeLimits,
        ageEvidenceDoesNotBlock: [
          isClubEligibleAtAge({ minAge: 6, maxAge: 18 }, 5),
          isClubEligibleAtAge({ youthCompetition: "" }, 12),
          isClubEligibleAtAge({ competitionEvidence: {} }, 17)
        ]
      };
    });
    if (alpes04TwentyClubCoverage.count !== 20 ||
        alpes04TwentyClubCoverage.uniqueCount !== 20 ||
        alpes04TwentyClubCoverage.uniqueCities !== 20 ||
        alpes04TwentyClubCoverage.missing.length ||
        alpes04TwentyClubCoverage.unexpected.length ||
        alpes04TwentyClubCoverage.cityDirectoryCount !== 20 ||
        alpes04TwentyClubCoverage.uniqueCityDirectoryCount !== 20 ||
        alpes04TwentyClubCoverage.untaggedLocations.length ||
        alpes04TwentyClubCoverage.missingLocationEvidence.length ||
        alpes04TwentyClubCoverage.wrongCity.length ||
        alpes04TwentyClubCoverage.missingCityDirectory.length ||
        alpes04TwentyClubCoverage.legacyEntriesPresent.length ||
        alpes04TwentyClubCoverage.incorrectYouthPathways.length ||
        alpes04TwentyClubCoverage.incorrectAgeLimits.length ||
        alpes04TwentyClubCoverage.ageEvidenceDoesNotBlock.some(value => value !== true)) {
      throw new Error("Les Alpes-de-Haute-Provence doivent proposer 20 clubs actifs, documentés et correctement localisés : " + JSON.stringify(alpes04TwentyClubCoverage));
    }

    const hautesAlpes20ClubCoverage = await page.evaluate(() => {
      const expectedNames = [
        "AS de Football Tallard","Académie Futsal 05","Alliance F. Champsaur Valgaudemar",
        "AS Embrunaise","Chorges Olympique","L'Avance FC","FC la Saulce","Gap Foot 05",
        "Futsal Gap United","Association Foot Loisirs Gapençais","St Crepin Eygliers Sp.",
        "L'argentiere Sp.","La Roche Sports","Laragne Sp.","Laragne Futsal",
        "Amicale des Anciens du Laragne Sports","O. Briancon Serre Chevalier",
        "US Veynes Serres Football","Lazer FC","Association Sportive de la Faurie"
      ];
      const expectedCities = [
        "Tallard","Tallard","Chabottes","Embrun","Chorges","Chorges","La Saulce","Gap",
        "Gap","Gap","Eygliers","L'Argentière-la-Bessée","La Roche-des-Arnauds",
        "Laragne-Montéglin","Laragne-Montéglin","Laragne-Montéglin","Briançon",
        "Veynes","Lazer","La Faurie"
      ];
      const expectedCityByName = Object.fromEntries(expectedNames.map((name, index) => [name, expectedCities[index]]));
      const cityDirectory = window.cityDirectory?.France || [];
      const requiredCities = [...new Set(expectedCities)];
      const missingCityDirectory = requiredCities.filter(city =>
        !cityDirectory.some(entry => entry.city === city && entry.region === "Hautes-Alpes")
      );
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "05" &&
        location.region === "Provence-Alpes-Côte d'Azur" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name,
        city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      const adultNames = [
        "Futsal Gap United",
        "Association Foot Loisirs Gapençais",
        "Amicale des Anciens du Laragne Sports"
      ];
      const academy = clubs.find(item => item.name === "Académie Futsal 05");
      const academyAgeLimitOk = academy?.details.verifiedMaxAge === 18 &&
        window.getClubMaximumAge(academy.details, 35) === 18;
      const incorrectAdultMinimums = adultNames.filter(name => {
        const club = clubs.find(item => item.name === name);
        return club?.details.verifiedMinAge !== 18 ||
          isClubEligibleAtAge(club.details, 17) !== false ||
          isClubEligibleAtAge(club.details, 18) !== true;
      });
      const nonStandardTypes = [
        ["Académie Futsal 05","youth-futsal-academy"],
        ["Futsal Gap United","adult-futsal"],
        ["Association Foot Loisirs Gapençais","adult-leisure-football"],
        ["Laragne Futsal","futsal-association"],
        ["Amicale des Anciens du Laragne Sports","adult-veteran-football"],
        ["Lazer FC","local-amateur-football"],
        ["Association Sportive de la Faurie","local-amateur-11-a-side"]
      ];
      const incorrectTypes = nonStandardTypes.filter(([name,type]) =>
        clubs.find(item => item.name === name)?.details.clubType !== type
      ).map(([name]) => name);
      return {
        count: clubs.length,
        uniqueCities: new Set(clubs.map(club => club.city)).size,
        unexpected: clubs.filter(club => !expectedNames.includes(club.name)).map(club => club.name),
        taggedLocationCount: locations.length,
        untaggedLocations: locations.filter(location => location.departmentNumber !== "05").map(location => location.city),
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        missingLocationEvidence: clubs.filter(club =>
          !club.city ||
          !club.details.locationSource ||
          !club.details.source ||
          !club.details.officialName ||
          !club.details.districtGroup ||
          !club.details.clubType
        ).map(club => club.name),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name]).map(club => club.name),
        missingCityDirectory,
        elevenAsideCount: clubs.filter(club => club.details.clubType === "11-a-side").length,
        nonStandardCount: nonStandardTypes.length,
        incorrectAdultMinimums,
        academyAgeLimitOk,
        incorrectTypes,
        removedGirlsGroup: locations.some(location => (location.clubs || []).includes("Groupement Feminin des Alpes")),
        dissolvedPoetClubIncluded: locations.some(location => (location.clubs || []).includes("Association Sportive du Poët")),
        ageEvidenceDoesNotBlock: [
          isClubEligibleAtAge({ minAge: 18 }, 5),
          isClubEligibleAtAge({ youthCompetition: "non documentée" }, 12),
          isClubEligibleAtAge({ competitionEvidence: {} }, 17)
        ]
      };
    });
    if (hautesAlpes20ClubCoverage.count !== 20 ||
        hautesAlpes20ClubCoverage.uniqueCount !== 20 ||
        hautesAlpes20ClubCoverage.uniqueCities !== 14 ||
        hautesAlpes20ClubCoverage.unexpected.length ||
        hautesAlpes20ClubCoverage.taggedLocationCount !== 14 ||
        hautesAlpes20ClubCoverage.untaggedLocations.length ||
        hautesAlpes20ClubCoverage.missing.length ||
        hautesAlpes20ClubCoverage.missingLocationEvidence.length ||
        hautesAlpes20ClubCoverage.wrongCity.length ||
        hautesAlpes20ClubCoverage.missingCityDirectory.length ||
        hautesAlpes20ClubCoverage.elevenAsideCount !== 13 ||
        hautesAlpes20ClubCoverage.incorrectAdultMinimums.length ||
        !hautesAlpes20ClubCoverage.academyAgeLimitOk ||
        hautesAlpes20ClubCoverage.incorrectTypes.length ||
        hautesAlpes20ClubCoverage.removedGirlsGroup ||
        hautesAlpes20ClubCoverage.dissolvedPoetClubIncluded ||
        hautesAlpes20ClubCoverage.ageEvidenceDoesNotBlock.some(value => value !== true)) {
      throw new Error("Les Hautes-Alpes doivent proposer 20 structures football réelles, typées et correctement localisées : " + JSON.stringify(hautesAlpes20ClubCoverage));
    }

    const alpesMaritimesTwentyClubCoverage = await page.evaluate(() => {
      const expectedNames = [
        "Cavigal Nice Sports Football","ASPTT Nice","Gazelec Sports Nice",
        "Entente Saint-Sylvestre Nice Nord","USONAC St Roch Vieux Nice",
        "Cercle Artistique Sportif des Eaux","Montet Bornala Club de Nice","AS des Moulins",
        "AS Cannes","AS Cagnes le Cros Football","FC de Mougins Côte d'Azur",
        "AS Roquebrune Cap Martin","ENT.S du Cannet Rocheville","RC Grasse",
        "AS Fontonne Antibes","FC de Carros","US Mandelieu la Napoule","AS Roquefortoise",
        "US Pégomas","Rapid Omnisports Menton","US Valbonne Sophia Antipolis",
        "Entente Sportive des Baous"
      ];
      const expectedCities = [
        "Nice","Nice","Nice","Nice","Nice","Nice","Nice","Nice","Cannes","Cagnes-sur-Mer",
        "Mougins","Roquebrune-Cap-Martin","Le Cannet","Grasse","Antibes","Carros",
        "Mandelieu-la-Napoule","Roquefort-les-Pins","Pégomas","Menton","Valbonne","La Gaude"
      ];
      const expectedCityByName = Object.fromEntries(expectedNames.map((name, index) => [name, expectedCities[index]]));
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "06" &&
        location.region === "Provence-Alpes-Côte d'Azur" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name,
        city: location.clubDetails?.[name]?.city || location.city,
        location,
        details: location.clubDetails?.[name] || {}
      })));
      const requiredCities = [...new Set(expectedCities)];
      const cityDirectory = window.cityDirectory?.France || [];
      return {
        count: clubs.length,
        uniqueCities: new Set(clubs.map(club => club.city)).size,
        unexpected: clubs.filter(club => !expectedNames.includes(club.name)).map(club => club.name),
        locationCount: locations.length,
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name]).map(club => club.name),
        missingLocationEvidence: clubs.filter(club =>
          !club.details.officialName || !club.details.locationSource || !club.details.districtGroup ||
          !club.details.currentActivitySource || !club.details.source
        ).map(club => ({
          name: club.name, officialName: club.details.officialName,
          locationSource: club.details.locationSource, districtGroup: club.details.districtGroup,
          currentActivitySource: club.details.currentActivitySource, source: club.details.source
        })),
        missingCityDirectory: requiredCities.filter(city =>
          !cityDirectory.some(entry => entry.city === city && entry.region === "Alpes-Maritimes")
        ),
        untaggedLocations: clubs.filter(club => club.location.departmentNumber !== "06").map(club => club.name)
      };
    });
    if (alpesMaritimesTwentyClubCoverage.count !== 22 ||
        alpesMaritimesTwentyClubCoverage.uniqueCount !== 22 ||
        alpesMaritimesTwentyClubCoverage.uniqueCities !== 15 ||
        alpesMaritimesTwentyClubCoverage.unexpected.length ||
        alpesMaritimesTwentyClubCoverage.locationCount !== 15 ||
        alpesMaritimesTwentyClubCoverage.missing.length ||
        alpesMaritimesTwentyClubCoverage.wrongCity.length ||
        alpesMaritimesTwentyClubCoverage.missingLocationEvidence.length ||
        alpesMaritimesTwentyClubCoverage.missingCityDirectory.length ||
        alpesMaritimesTwentyClubCoverage.untaggedLocations.length) {
      throw new Error("Les Alpes-Maritimes doivent proposer les 20 clubs principaux et les deux clubs niçois supplémentaires documentés : " + JSON.stringify(alpesMaritimesTwentyClubCoverage));
    }

    const ardecheTwentyClubCoverage = await page.evaluate(() => {
      const expectedNames = [
        "Entente Sarras Sports Saint-Vallier","AV.S Sud Ardèche Football","O. Centre Ardèche",
        "FC Cheylarois","USPHC","US du Val d'Ay","Racing Club Malvinois","AS Vallée du Doux",
        "ES Boulieu les Annonay","FC Eyrieux Embroye","US Davézieux Vidalon","US Rochemaure",
        "Sporting Club Bourguésan","FC des Jeunes de Vinezac","FC Muzolais","FC Rhône Vallées",
        "FC du Plateau Ardéchois","AS Berg Helvie","AS Cornas","FC Annonay"
      ];
      const expectedCities = [
        "Sarras","Aubenas","Veyras","Le Cheylard","Lalevade-d'Ardèche","Satillieu","Mauves",
        "Lamastre","Boulieu-lès-Annonay","Charmes-sur-Rhône","Davézieux","Rochemaure",
        "Bourg-Saint-Andéol","Vinezac","Saint-Jean-de-Muzols","La Voulte-sur-Rhône","Étables",
        "Villeneuve-de-Berg","Cornas","Annonay"
      ];
      const expectedCityByName = Object.fromEntries(expectedNames.map((name, index) => [name, expectedCities[index]]));
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "07" &&
        location.region === "Auvergne-Rhône-Alpes" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name,
        city: location.clubDetails?.[name]?.city || location.city,
        location,
        details: location.clubDetails?.[name] || {}
      })));
      const requiredCities = [...new Set(expectedCities)];
      const cityDirectory = window.cityDirectory?.France || [];
      return {
        count: clubs.length,
        uniqueCities: new Set(clubs.map(club => club.city)).size,
        locationCount: locations.length,
        unexpected: clubs.filter(club => !expectedNames.includes(club.name)).map(club => club.name),
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name]).map(club => club.name),
        missingEvidence: clubs.filter(club =>
          !club.details.officialName ||
          !club.details.districtGroup ||
          !(club.details.districtDirectorySource?.startsWith("https://drome-ardeche.fff.fr/") || club.details.districtDirectorySource?.startsWith("https://www.footfcpa07.com/")) ||
          !club.details.locationSource?.startsWith("https://thefootdata.com/") ||
          !club.details.currentActivitySource
        ).map(club => club.name),
        missingCityDirectory: requiredCities.filter(city =>
          !cityDirectory.some(entry => entry.city === city && entry.region === "Ardèche")
        ),
        untaggedLocations: clubs.filter(club => club.location.departmentNumber !== "07").map(club => club.name)
      };
    });
    if (ardecheTwentyClubCoverage.count !== 20 ||
        ardecheTwentyClubCoverage.uniqueCount !== 20 ||
        ardecheTwentyClubCoverage.uniqueCities !== 20 ||
        ardecheTwentyClubCoverage.locationCount !== 20 ||
        ardecheTwentyClubCoverage.unexpected.length ||
        ardecheTwentyClubCoverage.missing.length ||
        ardecheTwentyClubCoverage.wrongCity.length ||
        ardecheTwentyClubCoverage.missingEvidence.length ||
        ardecheTwentyClubCoverage.missingCityDirectory.length ||
        ardecheTwentyClubCoverage.untaggedLocations.length) {
      throw new Error("L'Ardèche doit proposer exactement 20 clubs principaux distincts, correctement localisés et documentés : " + JSON.stringify(ardecheTwentyClubCoverage));
    }

    const coteDorTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        ["AS de Pouilly-en-Auxois","Pouilly-en-Auxois"],
        ["Cercle Football Talant","Talant"],
        ["Tilles FC","Varois-et-Chaignot"],
        ["FC Mirebellois Pontailler Lamarche","Pontailler-sur-Saône"],
        ["Dijon ULFE","Dijon"],
        ["US Cheminots Dijonnais","Dijon"],
        ["AS Fontaine d'Ouche","Dijon"],
        ["AS Quetigny","Quetigny"],
        ["Cercle Laïque Marsannay","Marsannay-la-Côte"],
        ["FC Neuilly-Crimolois-Sennecey","Neuilly-Crimolois"],
        ["AS Gevrey-Chambertin","Gevrey-Chambertin"],
        ["AS Beaunoise","Beaune"],
        ["AS Genlis","Genlis"],
        ["AS Seurre PB","Seurre"],
        ["AS Saint-Apollinaire","Saint-Apollinaire"],
        ["Chevigny Saint-Sauveur Football","Chevigny-Saint-Sauveur"],
        ["IS-Selongey Football","Selongey"],
        ["Fontaine-lès-Dijon FC","Fontaine-lès-Dijon"],
        ["ASFC Daix","Daix"],
        ["Montbard Venarey Football","Venarey-les-Laumes"]
      ];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "21" &&
        location.region === "Bourgogne-Franche-Comté" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name,
        city: location.clubDetails?.[name]?.city || location.city,
        location,
        details: location.clubDetails?.[name] || {}
      })));
      const directory = window.cityDirectory?.France || [];
      const requiredCities = [...new Set(expected.map(item => item[1]))];
      const coteDorDirectory = directory.filter(entry => entry.region === "Côte-d'Or");
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        uniqueCities: new Set(clubs.map(club => club.city)).size,
        locationCount: locations.length,
        missing: expected.filter(([name,city]) =>
          !clubs.some(club => club.name === name && club.city === city)
        ),
        unexpected: clubs.filter(club => !expected.some(([name]) => name === club.name)).map(club => club.name),
        wrongCity: clubs.filter(club => !expected.some(([name,city]) => name === club.name && city === club.city)).map(club => club.name),
        missingEvidence: clubs.filter(club =>
          !club.details.officialName ||
          club.details.city !== club.city ||
          club.details.districtGroup !== "District de Côte-d'Or" ||
          club.details.clubType !== "11-a-side" ||
          !club.details.activity2026_27 ||
          !club.details.locationSource ||
          club.details.locationSourceType !== "secondary" ||
          !club.details.currentActivitySource ||
          club.details.currentActivitySourceType !== "official" ||
          !club.details.officialCompetitionSource ||
          club.details.officialCompetitionSourceType !== "official" ||
          !club.details.clubProfileSource ||
          !club.details.source
        ).map(club => club.name),
        unsupportedAgeGates: clubs.filter(club =>
          club.details.minAge != null || club.details.maxAge != null ||
          club.details.verifiedMinAge != null || club.details.verifiedMaxAge != null
        ).map(club => club.name),
        missingCityDirectory: requiredCities.filter(city =>
          !coteDorDirectory.some(entry => entry.city === city)
        ),
        cityDirectoryCount: coteDorDirectory.length,
        uniqueCityDirectoryCount: new Set(coteDorDirectory.map(entry => entry.city)).size,
        untaggedLocations: locations.filter(location => location.departmentNumber !== "21").map(location => location.city),
        ageAccess: [5,8,11,13,16,18].map(age => isClubEligibleAtAge({},age)),
        noEvidenceDoesNotBlock: [
          isClubEligibleAtAge({youthCompetition:"U13"},5),
          isClubEligibleAtAge({competitionEvidence:{}},12),
          isClubEligibleAtAge({clubType:"11-a-side"},17)
        ]
      };
    });
    if (coteDorTwentyClubCoverage.count !== 20 ||
        coteDorTwentyClubCoverage.uniqueCount !== 20 ||
        coteDorTwentyClubCoverage.uniqueCities !== 18 ||
        coteDorTwentyClubCoverage.locationCount !== 18 ||
        coteDorTwentyClubCoverage.missing.length ||
        coteDorTwentyClubCoverage.unexpected.length ||
        coteDorTwentyClubCoverage.wrongCity.length ||
        coteDorTwentyClubCoverage.missingEvidence.length ||
        coteDorTwentyClubCoverage.unsupportedAgeGates.length ||
        coteDorTwentyClubCoverage.missingCityDirectory.length ||
        coteDorTwentyClubCoverage.cityDirectoryCount !== 18 ||
        coteDorTwentyClubCoverage.uniqueCityDirectoryCount !== 18 ||
        coteDorTwentyClubCoverage.untaggedLocations.length ||
        coteDorTwentyClubCoverage.ageAccess.some(value => value !== true) ||
        coteDorTwentyClubCoverage.noEvidenceDoesNotBlock.some(value => value !== true)) {
      throw new Error("La Côte-d'Or doit proposer exactement 20 clubs réels, autonomes et documentés dans 18 communes, sans verrouillage U13 artificiel : " + JSON.stringify(coteDorTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs en Côte-d'Or : OK");

    const creuseTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        ["US Auzances","Auzances"],
        ["Avenir Gouzon","Gouzon"],
        ["AS Bussière-Dunoise","Bussière-Dunoise"],
        ["CA Peyrat-la-Nonière","Peyrat-la-Nonière"],
        ["CO Chénérailles","Chénérailles"],
        ["CS Boussac","Boussac"],
        ["EF Aubussonnais","Aubusson"],
        ["ES Bénévent-Marsac","Bénévent-l'Abbaye"],
        ["ES Dun-Naillat","Dun-le-Palestel"],
        ["ES Évaux-Budelière","Évaux-les-Bains"],
        ["ESM La Souterraine","La Souterraine"],
        ["FC Guéret","Guéret"],
        ["FC Sainte-Feyre Rapid","Sainte-Feyre"],
        ["JS Chambonnaise","Chambon-sur-Voueize"],
        ["Mérinchal USS","Mérinchal"],
        ["SC Sardentais","Sardent"],
        ["ES Saint-Silvain-Montaigut","Saint-Silvain-Montaigut"],
        ["St-Sébastien-Azérables","Saint-Sébastien"],
        ["US Saint-Fiel","Saint-Fiel"],
        ["US Versillacoise","Saint-Agnant-de-Versillat"]
      ];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "23" &&
        location.region === "Nouvelle-Aquitaine" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name, city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      const directory = window.cityDirectory?.France || [];
      const creuseDirectory = directory.filter(entry=>entry.region==="Creuse");
      const requiredCities = [...new Set(expected.map(item=>item[1]))];
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club=>club.name)).size,
        uniqueCities: new Set(clubs.map(club=>club.city)).size,
        locationCount: locations.length,
        missing: expected.filter(([name,city])=>!clubs.some(club=>club.name===name&&club.city===city)),
        unexpected: clubs.filter(club=>!expected.some(([name])=>name===club.name)).map(club=>club.name),
        wrongCity: clubs.filter(club=>!expected.some(([name,city])=>name===club.name&&city===club.city)).map(club=>club.name),
        missingEvidence: clubs.filter(club=>
          !club.details.officialName || club.details.city!==club.city ||
          club.details.districtGroup!=="District de la Creuse" ||
          club.details.clubType!=="11-a-side" || !club.details.activity2026_27 ||
          !club.details.seniorCompetition ||
          !club.details.locationSource || club.details.locationSourceType!=="secondary" ||
          !club.details.currentActivitySource || club.details.currentActivitySourceType!=="official" ||
          !club.details.officialCompetitionSource || club.details.officialCompetitionSourceType!=="official" ||
          !club.details.clubProfileSource || !club.details.source
        ).map(club=>club.name),
        unsupportedAgeGates: clubs.filter(club=>
          club.details.minAge!=null || club.details.maxAge!=null ||
          club.details.verifiedMinAge!=null || club.details.verifiedMaxAge!=null
        ).map(club=>club.name),
        missingCityDirectory: requiredCities.filter(city=>!creuseDirectory.some(entry=>entry.city===city)),
        cityDirectoryCount: creuseDirectory.length,
        uniqueProfileSources: new Set(clubs.map(club=>club.details.clubProfileSource)).size,
        uniqueLocationSources: new Set(clubs.map(club=>club.details.locationSource)).size,
        uniqueCityDirectory: new Set(creuseDirectory.map(entry=>entry.city)).size,
        untaggedLocations: locations.filter(location=>location.departmentNumber!=="23").map(location=>location.city),
        ageAccess: [5,8,11,13,16,18].map(age=>isClubEligibleAtAge({},age)),
        noEvidenceDoesNotBlock: [
          isClubEligibleAtAge({youthCompetition:"U13"},5),
          isClubEligibleAtAge({competitionEvidence:{}},12),
          isClubEligibleAtAge({clubType:"11-a-side"},17)
        ]
      };
    });
    if (creuseTwentyClubCoverage.count!==20 ||
        creuseTwentyClubCoverage.uniqueCount!==20 ||
        creuseTwentyClubCoverage.uniqueCities!==20 ||
        creuseTwentyClubCoverage.locationCount!==20 ||
        creuseTwentyClubCoverage.missing.length ||
        creuseTwentyClubCoverage.unexpected.length ||
        creuseTwentyClubCoverage.wrongCity.length ||
        creuseTwentyClubCoverage.missingEvidence.length ||
        creuseTwentyClubCoverage.unsupportedAgeGates.length ||
        creuseTwentyClubCoverage.missingCityDirectory.length ||
        creuseTwentyClubCoverage.cityDirectoryCount!==25 ||
        creuseTwentyClubCoverage.uniqueProfileSources!==20 ||
        creuseTwentyClubCoverage.uniqueLocationSources!==20 ||
        creuseTwentyClubCoverage.uniqueCityDirectory!==25 ||
        creuseTwentyClubCoverage.untaggedLocations.length ||
        creuseTwentyClubCoverage.ageAccess.some(value=>value!==true) ||
        creuseTwentyClubCoverage.noEvidenceDoesNotBlock.some(value=>value!==true)) {
      throw new Error("La Creuse doit proposer exactement 20 clubs distincts dans 20 communes, avec 25 communes dans le répertoire et des sources fiables : "+JSON.stringify(creuseTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs dans la Creuse : OK");

    const doubsTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        ["US ARCEY","Arcey"],
        ["AS AUDINCOURT","Audincourt"],
        ["FC BART","Bart"],
        ["BESANÇON FOOTBALL","Besançon"],
        ["RACING BESANÇON","Besançon"],
        ["CS FRASNE","Frasne"],
        ["US LAVERON","La Rivière-Drugeon"],
        ["AS LEVIER","Levier"],
        ["US LES ECORCES","Les Écorces"],
        ["US LES FINS","Les Fins"],
        ["FC MORTEAU-MONTLEBON","Morteau"],
        ["FC SOCHAUX-MONTBÉLIARD","Montbéliard"],
        ["AS ORNANS","Ornans"],
        ["CA PONTARLIER","Pontarlier"],
        ["US PONT-DE-ROIDE-VERMONDANS","Pont-de-Roide-Vermondans"],
        ["FC SELONCOURT","Seloncourt"],
        ["FC GRAND BESANÇON","Serre-les-Sapins"],
        ["US SAINT-VIT","Saint-Vit"],
        ["FC VALDAHON-VERCEL","Valdahon"],
        ["FC VILLARS L'ISLE SAINT MAURICE BLUSSANS","Villars-sous-Écot"]
      ];
      const requiredCities = [...new Set(expected.map(item=>item[1]))];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "25" &&
        location.region === "Bourgogne-Franche-Comté" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name,
        city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      const directory = (window.cityDirectory?.France || []).filter(entry=>entry.region==="Doubs");
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club=>club.name)).size,
        uniqueCities: new Set(clubs.map(club=>club.city)).size,
        locationCount: locations.length,
        missing: expected.filter(([name,city])=>!clubs.some(club=>club.name===name&&club.city===city)),
        unexpected: clubs.filter(club=>!expected.some(([name])=>name===club.name)).map(club=>club.name),
        wrongCity: clubs.filter(club=>!expected.some(([name,city])=>name===club.name&&city===club.city)).map(club=>club.name),
        missingEvidence: clubs.filter(club=>
          !club.details.officialName ||
          club.details.city!==club.city ||
          club.details.districtGroup!=="District de Football Doubs-Territoire de Belfort" ||
          club.details.clubType!=="11-a-side" ||
          !club.details.activity2026_27 ||
          !club.details.seniorCompetition ||
          !club.details.locationSource ||
          club.details.locationSourceType!=="secondary" ||
          !club.details.currentActivitySource ||
          club.details.currentActivitySourceType!=="secondary" ||
          !club.details.officialCompetitionSource ||
          club.details.officialCompetitionSourceType!=="official" ||
          !club.details.officialSeniorCalendarSource ||
          club.details.officialSeniorCalendarSourceType!=="official" ||
          !club.details.clubProfileSource ||
          !club.details.source
        ).map(club=>club.name),
        unsupportedAgeGates: clubs.filter(club=>
          club.details.minAge!=null || club.details.maxAge!=null ||
          club.details.verifiedMinAge!=null || club.details.verifiedMaxAge!=null
        ).map(club=>club.name),
        missingCityDirectory: requiredCities.filter(city=>!directory.some(entry=>entry.city===city)),
        duplicateExpectedDirectoryCities: requiredCities.filter(city=>directory.filter(entry=>entry.city===city).length!==1),
        requiredCityCount: requiredCities.length,
        untaggedLocations: locations.filter(location=>location.departmentNumber!=="25").map(location=>location.city),
        ageAccess: [5,8,11,13,16,18].map(age=>isClubEligibleAtAge({},age)),
        noEvidenceDoesNotBlock: [
          isClubEligibleAtAge({youthCompetition:"U13"},5),
          isClubEligibleAtAge({competitionEvidence:{}},12),
          isClubEligibleAtAge({clubType:"11-a-side"},17)
        ]
      };
    });
    if (doubsTwentyClubCoverage.count!==20 ||
        doubsTwentyClubCoverage.uniqueCount!==20 ||
        doubsTwentyClubCoverage.uniqueCities!==19 ||
        doubsTwentyClubCoverage.locationCount!==19 ||
        doubsTwentyClubCoverage.missing.length ||
        doubsTwentyClubCoverage.unexpected.length ||
        doubsTwentyClubCoverage.wrongCity.length ||
        doubsTwentyClubCoverage.missingEvidence.length ||
        doubsTwentyClubCoverage.unsupportedAgeGates.length ||
        doubsTwentyClubCoverage.missingCityDirectory.length ||
        doubsTwentyClubCoverage.duplicateExpectedDirectoryCities.length ||
        doubsTwentyClubCoverage.requiredCityCount!==19 ||
        doubsTwentyClubCoverage.untaggedLocations.length ||
        doubsTwentyClubCoverage.ageAccess.some(value=>value!==true) ||
        doubsTwentyClubCoverage.noEvidenceDoesNotBlock.some(value=>value!==true)) {
      throw new Error("Le Doubs doit proposer 20 clubs autonomes documentés dans 19 communes, sans verrouillage U13 artificiel : "+JSON.stringify(doubsTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs dans le Doubs : OK");

    const eureTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        ["F.A. DU ROUMOIS","Saint-Ouen-du-Tilleul"],
        ["S.C. THIBERVILLE","Thiberville"],
        ["F.C. VAL DE RISLE","Montfort-sur-Risle"],
        ["LA CROIX VALLEE EURE F.","Clef Vallée d'Eure"],
        ["U.S. CONCHOISE","Conches-en-Ouche"],
        ["ST MARCEL F.","Saint-Marcel"],
        ["A.S. COURCELLOISE","Courcelles-sur-Seine"],
        ["U.S. RUGLES LYRE","Rugles"],
        ["F.C. VAL DE REUIL","Val-de-Reuil"],
        ["ENT. S. NORMANVILLE","Normanville"],
        ["FOOTBALL CLUB DU PAYS DU NEUBOURG","Le Neubourg"],
        ["SAINT SEBASTIEN F.","Saint-Sébastien-de-Morsent"],
        ["AM. S. HONDOUVILLE","Hondouville"],
        ["AM. S. ROUTOT","Éturqueraye"],
        ["C.S. BONNEVILLOIS","La Bonneville-sur-Iton"],
        ["F.C. DE PREY","Prey"],
        ["F.C. INTERCOMMUNAL LE BEL AIR","Trouville-la-Haule"],
        ["U.S. BARROISE","Mesnil-en-Ouche"],
        ["U.S. CORMEILLES - LIEUREY","Cormeilles"],
        ["U.S. DE ST-GERMAIN LA CAMPAGNE","Saint-Germain-la-Campagne"]
      ];
      const requiredCities = [...new Set(expected.map(item=>item[1]))];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "27" &&
        location.region === "Normandie" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name,
        city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      const directory = (window.cityDirectory?.France || []).filter(entry=>entry.region==="Eure");
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club=>club.name)).size,
        uniqueCities: new Set(clubs.map(club=>club.city)).size,
        locationCount: locations.length,
        missing: expected.filter(([name,city])=>!clubs.some(club=>club.name===name&&club.city===city)),
        unexpected: clubs.filter(club=>!expected.some(([name])=>name===club.name)).map(club=>club.name),
        wrongCity: clubs.filter(club=>!expected.some(([name,city])=>name===club.name&&city===club.city)).map(club=>club.name),
        missingEvidence: clubs.filter(club=>
          !club.details.officialName ||
          club.details.city!==club.city ||
          club.details.districtGroup!=="District de l'Eure" ||
          club.details.clubType!=="11-a-side" ||
          !club.details.activity2026_27 ||
          !club.details.seniorCompetition ||
          !club.details.locationSource ||
          club.details.locationSourceType!=="secondary" ||
          !club.details.currentActivitySource ||
          club.details.currentActivitySourceType!=="secondary" ||
          !club.details.officialCompetitionSource ||
          club.details.officialCompetitionSourceType!=="official" ||
          !club.details.officialSeniorCalendarSource ||
          club.details.officialSeniorCalendarSourceType!=="official" ||
          !club.details.clubProfileSource ||
          !club.details.source
        ).map(club=>club.name),
        unsupportedAgeGates: clubs.filter(club=>
          club.details.minAge!=null || club.details.maxAge!=null ||
          club.details.verifiedMinAge!=null || club.details.verifiedMaxAge!=null
        ).map(club=>club.name),
        missingCityDirectory: requiredCities.filter(city=>!directory.some(entry=>entry.city===city)),
        duplicateExpectedDirectoryCities: requiredCities.filter(city=>directory.filter(entry=>entry.city===city).length!==1),
        officialCommuneChecks: [
          clubs.some(club=>club.name==="LA CROIX VALLEE EURE F." && club.city==="Clef Vallée d'Eure" &&
            club.details.officialCommuneSource==="https://www.insee.fr/fr/metadonnees/geographie/commune/27191-clef-vallee-deure" &&
            club.details.officialCommuneSourceType==="official"),
          clubs.some(club=>club.name==="U.S. BARROISE" && club.city==="Mesnil-en-Ouche" &&
            club.details.officialCommuneSource==="https://www.insee.fr/fr/metadonnees/geographie/commune-deleguee/27041-la-barre-en-ouche" &&
            club.details.officialCommuneSourceType==="official")
        ],
        requiredCityCount: requiredCities.length,
        untaggedLocations: locations.filter(location=>location.departmentNumber!=="27").map(location=>location.city),
        ageAccess: [5,8,11,13,16,18].map(age=>isClubEligibleAtAge({},age)),
        noEvidenceDoesNotBlock: [
          isClubEligibleAtAge({youthCompetition:"U13"},5),
          isClubEligibleAtAge({competitionEvidence:{}},12),
          isClubEligibleAtAge({clubType:"11-a-side"},17)
        ]
      };
    });
    if (eureTwentyClubCoverage.count!==20 ||
        eureTwentyClubCoverage.uniqueCount!==20 ||
        eureTwentyClubCoverage.uniqueCities!==20 ||
        eureTwentyClubCoverage.locationCount!==20 ||
        eureTwentyClubCoverage.missing.length ||
        eureTwentyClubCoverage.unexpected.length ||
        eureTwentyClubCoverage.wrongCity.length ||
        eureTwentyClubCoverage.missingEvidence.length ||
        eureTwentyClubCoverage.unsupportedAgeGates.length ||
        eureTwentyClubCoverage.missingCityDirectory.length ||
        eureTwentyClubCoverage.duplicateExpectedDirectoryCities.length ||
        eureTwentyClubCoverage.officialCommuneChecks.some(value=>value!==true) ||
        eureTwentyClubCoverage.requiredCityCount!==20 ||
        eureTwentyClubCoverage.untaggedLocations.length ||
        eureTwentyClubCoverage.ageAccess.some(value=>value!==true) ||
        eureTwentyClubCoverage.noEvidenceDoesNotBlock.some(value=>value!==true)) {
      throw new Error("L'Eure doit proposer 20 clubs seniors documentés dans 20 communes, sans verrouillage U13 artificiel : "+JSON.stringify(eureTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs dans l'Eure : OK");


    const eureEtLoirTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        [
                "DAMMARIE FOOT BOIS GUESLIN",
                "Dammarie"
        ],
        [
                "AM.S. TREON",
                "Tréon"
        ],
        [
                "F.C. LEVES",
                "Lèves"
        ],
        [
                "C'CHARTRES FOOTBALL",
                "Chartres"
        ],
        [
                "AV. YMONVILLE",
                "Ymonville"
        ],
        [
                "A.S. TOUT HORIZON DREUX",
                "Dreux"
        ],
        [
                "AV.S. CHATEAUNEUF EN THYMERAIS",
                "Châteauneuf-en-Thymerais"
        ],
        [
                "AM.S. NOGENT LE ROTROU",
                "Nogent-le-Rotrou"
        ],
        [
                "U.S. BREZOLLES",
                "Brezolles"
        ],
        [
                "AM. GALLARDON",
                "Gallardon"
        ],
        [
                "AM. DE LUCE FOOTBALL",
                "Lucé"
        ],
        [
                "AMILLY FC",
                "Amilly"
        ],
        [
                "ENT.S. NOGENT LE ROI",
                "Nogent-le-Roi"
        ],
        [
                "F.C. REMOIS ST. REMY SUR AVRE",
                "Saint-Rémy-sur-Avre"
        ],
        [
                "FOOTBALL CLUB LES BORDS DE L'EURE",
                "Le Coudray"
        ],
        [
                "A.S. VILLEMEUX S/EURE",
                "Villemeux-sur-Eure"
        ],
        [
                "AM.S. ANET",
                "Anet"
        ],
        [
                "F.C. DU PERCHE SENONCHOIS",
                "Senonches"
        ],
        [
                "U.S. CLOYES DROUE",
                "Cloyes-les-Trois-Rivières"
        ],
        [
                "LA GAULOISE LE GAULT ST DENIS",
                "Gault-Saint-Denis"
        ]
];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "28" &&
        location.region === "Centre-Val de Loire" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name, city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      const directory = (window.cityDirectory?.France || []).filter(entry=>entry.region==="Eure-et-Loir");
      const requiredCities = [...new Set(expected.map(item=>item[1]))];
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club=>club.name)).size,
        uniqueCities: new Set(clubs.map(club=>club.city)).size,
        missing: expected.filter(([name,city])=>!clubs.some(club=>club.name===name&&club.city===city)),
        unexpected: clubs.filter(club=>!expected.some(([name])=>name===club.name)).map(club=>club.name),
        wrongCity: clubs.filter(club=>!expected.some(([name,city])=>name===club.name&&city===club.city)).map(club=>club.name),
        missingEvidence: clubs.filter(club=>
          !club.details.officialName || club.details.city!==club.city ||
          club.details.districtGroup!=="District Eure-et-Loir" ||
          club.details.clubType!=="11-a-side" || !club.details.activity2026_27 ||
          !club.details.seniorCompetition || !club.details.locationSource ||
          club.details.locationSourceType!=="secondary" ||
          !club.details.currentActivitySource ||
          club.details.currentActivitySourceType!=="secondary" ||
          !club.details.officialCompetitionSource ||
          club.details.officialCompetitionSourceType!=="official" ||
          !club.details.officialSeniorCalendarSource ||
          club.details.officialSeniorCalendarSourceType!=="official" ||
          !club.details.officialCommuneSource ||
          club.details.officialCommuneSourceType!=="official" ||
          !club.details.clubProfileSource || !club.details.source
        ).map(club=>club.name),
        unsupportedAgeGates: clubs.filter(club=>
          club.details.minAge!=null || club.details.maxAge!=null ||
          club.details.verifiedMinAge!=null || club.details.verifiedMaxAge!=null
        ).map(club=>club.name),
        missingCityDirectory: requiredCities.filter(city=>!directory.some(entry=>entry.city===city)),
        ageAccess: [5,8,11,13,16,18].map(age=>isClubEligibleAtAge({},age)),
        noEvidenceDoesNotBlock: [
          isClubEligibleAtAge({youthCompetition:"U13"},5),
          isClubEligibleAtAge({competitionEvidence:{}},12),
          isClubEligibleAtAge({clubType:"11-a-side"},17)
        ]
      };
    });
    if (eureEtLoirTwentyClubCoverage.count!==20 ||
        eureEtLoirTwentyClubCoverage.uniqueCount!==20 ||
        eureEtLoirTwentyClubCoverage.uniqueCities!==20 ||
        eureEtLoirTwentyClubCoverage.missing.length ||
        eureEtLoirTwentyClubCoverage.unexpected.length ||
        eureEtLoirTwentyClubCoverage.wrongCity.length ||
        eureEtLoirTwentyClubCoverage.missingEvidence.length ||
        eureEtLoirTwentyClubCoverage.unsupportedAgeGates.length ||
        eureEtLoirTwentyClubCoverage.missingCityDirectory.length ||
        eureEtLoirTwentyClubCoverage.ageAccess.some(value=>value!==true) ||
        eureEtLoirTwentyClubCoverage.noEvidenceDoesNotBlock.some(value=>value!==true)) {
      throw new Error("Eure-et-Loir coverage must contain 20 documented senior clubs across 20 communes, without unsupported U13 age gates: "+JSON.stringify(eureEtLoirTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs dans l'Eure-et-Loir : OK");


    const finistereTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        [
                "F.C. GOUESNOU",
                "Gouesnou"
        ],
        [
                "F.C. LAMPAULAIS",
                "Lampaul-Plouarzel"
        ],
        [
                "F. A. DE LA RADE LOGONNA DAOULAS",
                "Logonna-Daoulas"
        ],
        [
                "A.S. LANDEDA",
                "Landéda"
        ],
        [
                "ET. TREGOROISE DE PLOUGASNOU",
                "Plougasnou"
        ],
        [
                "U.S. PLOUIGNEAU",
                "Plouigneau"
        ],
        [
                "A.S. SANTEC",
                "Santec"
        ],
        [
                "PAPILLONS BLEUS DE SPEZET",
                "Spézet"
        ],
        [
                "U.S. LANDELEAUSIENNE",
                "Landeleau"
        ],
        [
                "ET.S. PLEYBER CHRIST",
                "Pleyber-Christ"
        ],
        [
                "ENT.S. CARANTEC HENVIC",
                "Carantec"
        ],
        [
                "CHEVALIERS NOTRE DAME LE FOLGOET",
                "Le Folgoët"
        ],
        [
                "ARZELLIZ PLOUDALMEZEAU",
                "Ploudalmézeau"
        ],
        [
                "LA ST PIERRE DE MILIZAC",
                "Milizac-Guipronvel"
        ],
        [
                "PLOUGASTEL F.C.",
                "Plougastel-Daoulas"
        ],
        [
                "U.S. PLOUGONVELIN",
                "Plougonvelin"
        ],
        [
                "J.S. PLOGASTEL",
                "Plogastel-Saint-Germain"
        ],
        [
                "C.A. FORESTOIS",
                "La Forêt-Fouesnant"
        ],
        [
                "F.C. ROSPORDEN",
                "Rosporden"
        ],
        [
                "ET.S. BEUZECOISE",
                "Beuzec-Cap-Sizun"
        ]
];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "29" &&
        location.region === "Bretagne" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name, city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      const directory = (window.cityDirectory?.France || []).filter(entry=>entry.region==="Finistère");
      const requiredCities = [...new Set(expected.map(item=>item[1]))];
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club=>club.name)).size,
        uniqueCities: new Set(clubs.map(club=>club.city)).size,
        missing: expected.filter(([name,city])=>!clubs.some(club=>club.name===name&&club.city===city)),
        unexpected: clubs.filter(club=>!expected.some(([name])=>name===club.name)).map(club=>club.name),
        wrongCity: clubs.filter(club=>!expected.some(([name,city])=>name===club.name&&club.city===city)).map(club=>club.name),
        missingEvidence: clubs.filter(club=>
          !club.details.officialName || club.details.city!==club.city ||
          club.details.districtGroup!=="District Finistère" ||
          club.details.clubType!=="11-a-side" || !club.details.activity2026_27 ||
          !club.details.seniorCompetition || !club.details.locationSource ||
          club.details.locationSourceType!=="secondary" ||
          !club.details.currentActivitySource ||
          club.details.currentActivitySourceType!=="secondary" ||
          !club.details.officialCompetitionSource ||
          club.details.officialCompetitionSourceType!=="official" ||
          !club.details.officialSeniorCalendarSource ||
          club.details.officialSeniorCalendarSourceType!=="official" ||
          !club.details.officialCommuneSource ||
          club.details.officialCommuneSourceType!=="official" ||
          !club.details.clubProfileSource || !club.details.source
        ).map(club=>club.name),
        unsupportedAgeGates: clubs.filter(club=>
          club.details.minAge!=null || club.details.maxAge!=null ||
          club.details.verifiedMinAge!=null || club.details.verifiedMaxAge!=null
        ).map(club=>club.name),
        missingCityDirectory: requiredCities.filter(city=>!directory.some(entry=>entry.city===city)),
        ageAccess: [5,8,11,13,16,18].map(age=>isClubEligibleAtAge({},age)),
        noEvidenceDoesNotBlock: [
          isClubEligibleAtAge({youthCompetition:"U13"},5),
          isClubEligibleAtAge({competitionEvidence:{}},12),
          isClubEligibleAtAge({clubType:"11-a-side"},17)
        ]
      };
    });
    if (finistereTwentyClubCoverage.count!==20 ||
        finistereTwentyClubCoverage.uniqueCount!==20 ||
        finistereTwentyClubCoverage.uniqueCities!==20 ||
        finistereTwentyClubCoverage.missing.length ||
        finistereTwentyClubCoverage.unexpected.length ||
        finistereTwentyClubCoverage.wrongCity.length ||
        finistereTwentyClubCoverage.missingEvidence.length ||
        finistereTwentyClubCoverage.unsupportedAgeGates.length ||
        finistereTwentyClubCoverage.missingCityDirectory.length ||
        finistereTwentyClubCoverage.ageAccess.some(value=>value!==true) ||
        finistereTwentyClubCoverage.noEvidenceDoesNotBlock.some(value=>value!==true)) {
      throw new Error("Finistère must contain 20 documented autonomous senior clubs across 20 communes, without unsupported U13 age gates: "+JSON.stringify(finistereTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs dans le Finistère : OK");






    const gardTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        [
                "EMULATION S. LE GRAU DU ROI",
                "Le Grau-du-Roi"
        ],
        [
                "ET.S. SUMENOISE",
                "Sumène"
        ],
        [
                "O.C. REDESSAN",
                "Redessan"
        ],
        [
                "F.C. PAYS VIGANAIS AIGOUAL",
                "Le Vigan"
        ],
        [
                "F.C. VAL DE CEZE",
                "Cornillon"
        ],
        [
                "A.C. PISSEVIN VALDEGOUR",
                "Nîmes"
        ],
        [
                "U.S. SALINIERES AIGUES MORTES",
                "Aigues-Mortes"
        ],
        [
                "F.C. CABASSUT",
                "Gallargues-le-Montueux"
        ],
        [
                "C. A. BESSEGEOIS",
                "Bessèges"
        ],
        [
                "A. ESP. ET CULTURE",
                "Saint-Gilles"
        ],
        [
                "U.S. MONOBLETOISE",
                "Monoblet"
        ],
        [
                "F.C. CHUSCLAN LAUDUN L'ARDOISE",
                "Laudun-l'Ardoise"
        ],
        [
                "AV.S. ROUSSONNAIS",
                "Rousson"
        ],
        [
                "ST.O. AIMARGUES",
                "Aimargues"
        ],
        [
                "F.C. VAUVERDOIS",
                "Vauvert"
        ],
        [
                "A.S. DE CAISSARGUES",
                "Caissargues"
        ],
        [
                "F.C. LANGLADE",
                "Langlade"
        ],
        [
                "A.S. ST CHRISTOL LEZ ALES",
                "Saint-Christol-lez-Alès"
        ],
        [
                "ENT FOOTBALL VEZENOBRES-CRUVIERS",
                "Vézénobres"
        ],
        [
                "O.C. BELLEGARDE",
                "Bellegarde"
        ]
];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "30" &&
        location.region === "Occitanie" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name, city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      const directory = (window.cityDirectory?.France || []).filter(entry=>entry.region==="Gard");
      const requiredCities = [...new Set(expected.map(item=>item[1]))];
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club=>club.name)).size,
        uniqueCities: new Set(clubs.map(club=>club.city)).size,
        missing: expected.filter(([name,city])=>!clubs.some(club=>club.name===name&&club.city===city)),
        unexpected: clubs.filter(club=>!expected.some(([name])=>name===club.name)).map(club=>club.name),
        wrongCity: clubs.filter(club=>!expected.some(([name,city])=>name===club.name&&city===club.city)).map(club=>club.name),
        missingEvidence: clubs.filter(club=>
          !club.details.officialName || club.details.city!==club.city ||
          club.details.districtGroup!=="District Gard-Lozère" ||
          club.details.clubType!=="11-a-side" || !club.details.activity2026_27 ||
          !club.details.seniorCompetition || !club.details.locationSource ||
          club.details.locationSourceType!=="secondary" ||
          !club.details.currentActivitySource ||
          club.details.currentActivitySourceType!=="secondary" ||
          !club.details.officialCompetitionSource ||
          club.details.officialCompetitionSourceType!=="official" ||
          !club.details.officialSeniorCalendarSource ||
          club.details.officialSeniorCalendarSourceType!=="official" ||
          !club.details.officialCommuneSource ||
          club.details.officialCommuneSourceType!=="official" ||
          !club.details.clubProfileSource || !club.details.source
        ).map(club=>({
          name: club.name,
          city: club.city,
          detailKeys: Object.keys(club.details),
          officialName: club.details.officialName,
          detailCity: club.details.city,
          districtGroup: club.details.districtGroup,
          clubType: club.details.clubType,
          locationSourceType: club.details.locationSourceType,
          currentActivitySourceType: club.details.currentActivitySourceType,
          officialCompetitionSourceType: club.details.officialCompetitionSourceType,
          officialSeniorCalendarSourceType: club.details.officialSeniorCalendarSourceType,
          officialCommuneSourceType: club.details.officialCommuneSourceType
        })),
        unsupportedAgeGates: clubs.filter(club=>
          club.details.minAge!=null || club.details.maxAge!=null ||
          club.details.verifiedMinAge!=null || club.details.verifiedMaxAge!=null
        ).map(club=>club.name),
        missingCityDirectory: requiredCities.filter(city=>!directory.some(entry=>entry.city===city)),
        ageAccess: [5,8,11,13,16,18].map(age=>isClubEligibleAtAge({},age)),
        noEvidenceDoesNotBlock: [
          isClubEligibleAtAge({youthCompetition:"U13"},5),
          isClubEligibleAtAge({competitionEvidence:{}},12),
          isClubEligibleAtAge({clubType:"11-a-side"},17)
        ]
      };
    });
    if (gardTwentyClubCoverage.count!==20 ||
        gardTwentyClubCoverage.uniqueCount!==20 ||
        gardTwentyClubCoverage.uniqueCities!==20 ||
        gardTwentyClubCoverage.missing.length ||
        gardTwentyClubCoverage.unexpected.length ||
        gardTwentyClubCoverage.wrongCity.length ||
        gardTwentyClubCoverage.missingEvidence.length ||
        gardTwentyClubCoverage.unsupportedAgeGates.length ||
        gardTwentyClubCoverage.missingCityDirectory.length ||
        gardTwentyClubCoverage.ageAccess.some(value=>value!==true) ||
        gardTwentyClubCoverage.noEvidenceDoesNotBlock.some(value=>value!==true)) {
      throw new Error("Gard must contain 20 documented autonomous senior clubs across 20 communes, without unsupported U13 age gates: "+JSON.stringify(gardTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs dans le Gard : OK");


    const hauteGaronneTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        [
                "J.S. CARBONNAISE",
                "Carbonne"
        ],
        [
                "AV. FONSORBAIS",
                "Fonsorbes"
        ],
        [
                "AM.S. MURETAINE",
                "Muret"
        ],
        [
                "U.S. SEYSSES FROUZINS",
                "Frouzins"
        ],
        [
                "U.S. DE CAZERES",
                "Cazères"
        ],
        [
                "J.S. CUGNAUX",
                "Cugnaux"
        ],
        [
                "A.S. PORTET CARREFOUR RECEBEDOU",
                "Portet-sur-Garonne"
        ],
        [
                "A.S. DE TOURNEFEUILLE",
                "Tournefeuille"
        ],
        [
                "U.S. COLOMIERS FOOTBALL",
                "Colomiers"
        ],
        [
                "U.S. PIBRACAISE",
                "Pibrac"
        ],
        [
                "U.S. PLAISANCE DU TOUCH",
                "Plaisance-du-Touch"
        ],
        [
                "BLAGNAC F.C.",
                "Blagnac"
        ],
        [
                "U.S. FRONTONNAISE",
                "Fronton"
        ],
        [
                "LABEGE FOOTBALL CLUB",
                "Labège"
        ],
        [
                "U.S. CASTANEENNE",
                "Castanet-Tolosan"
        ],
        [
                "A.S. VILLEMURIENNE",
                "Villemur-sur-Tarn"
        ],
        [
                "U.Av. FENOUILLET",
                "Fenouillet"
        ],
        [
                "U.S. REVEL",
                "Revel"
        ],
        [
                "L'UNION ST JEAN F.C.",
                "L'Union"
        ],
        [
                "BALMA S.C.",
                "Balma"
        ]
];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "31" &&
        location.region === "Occitanie" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name, city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      const directory = (window.cityDirectory?.France || []).filter(entry=>entry.region==="Haute-Garonne");
      const requiredCities = [...new Set(expected.map(item=>item[1]))];
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club=>club.name)).size,
        uniqueCities: new Set(clubs.map(club=>club.city)).size,
        missing: expected.filter(([name,city])=>!clubs.some(club=>club.name===name&&club.city===city)),
        unexpected: clubs.filter(club=>!expected.some(([name])=>name===club.name)).map(club=>club.name),
        wrongCity: clubs.filter(club=>!expected.some(([name,city])=>name===club.name&&club.city===city)).map(club=>club.name),
        missingEvidence: clubs.filter(club=>
          !club.details.officialName || club.details.city!==club.city ||
          club.details.districtGroup!=="District Haute-Garonne" ||
          club.details.clubType!=="11-a-side" || !club.details.activity2026_27 ||
          !club.details.seniorCompetition || !club.details.locationSource ||
          club.details.locationSourceType!=="secondary" ||
          !club.details.currentActivitySource ||
          club.details.currentActivitySourceType!=="secondary" ||
          !club.details.officialCompetitionSource ||
          club.details.officialCompetitionSourceType!=="official" ||
          !club.details.officialSeniorCalendarSource ||
          club.details.officialSeniorCalendarSourceType!=="official" ||
          !club.details.officialCommuneSource ||
          club.details.officialCommuneSourceType!=="official" ||
          !club.details.clubProfileSource || !club.details.source
        ).map(club=>club.name),
        unsupportedAgeGates: clubs.filter(club=>
          club.details.minAge!=null || club.details.maxAge!=null ||
          club.details.verifiedMinAge!=null || club.details.verifiedMaxAge!=null
        ).map(club=>club.name),
        missingCityDirectory: requiredCities.filter(city=>!directory.some(entry=>entry.city===city)),
        ageAccess: [5,8,11,13,16,18].map(age=>isClubEligibleAtAge({},age)),
        noEvidenceDoesNotBlock: [
          isClubEligibleAtAge({youthCompetition:"U13"},5),
          isClubEligibleAtAge({competitionEvidence:{}},12),
          isClubEligibleAtAge({clubType:"11-a-side"},17)
        ]
      };
    });
    if (hauteGaronneTwentyClubCoverage.count!==20 ||
        hauteGaronneTwentyClubCoverage.uniqueCount!==20 ||
        hauteGaronneTwentyClubCoverage.uniqueCities!==20 ||
        hauteGaronneTwentyClubCoverage.missing.length ||
        hauteGaronneTwentyClubCoverage.unexpected.length ||
        hauteGaronneTwentyClubCoverage.wrongCity.length ||
        hauteGaronneTwentyClubCoverage.missingEvidence.length ||
        hauteGaronneTwentyClubCoverage.unsupportedAgeGates.length ||
        hauteGaronneTwentyClubCoverage.missingCityDirectory.length ||
        hauteGaronneTwentyClubCoverage.ageAccess.some(value=>value!==true) ||
        hauteGaronneTwentyClubCoverage.noEvidenceDoesNotBlock.some(value=>value!==true)) {
      throw new Error("Haute-Garonne must contain 20 documented autonomous senior clubs across 20 communes, without unsupported U13 age gates: "+JSON.stringify(hauteGaronneTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs dans la Haute-Garonne : OK");


    const gersTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        [
                "AUCH FOOTBALL",
                "Auch"
        ],
        [
                "COLOGNE F.C.",
                "Cologne"
        ],
        [
                "ET.S. GIMONTOISE",
                "Gimont"
        ],
        [
                "LOMBEZ OLYMPIC F.C.",
                "Lombez"
        ],
        [
                "MAUVEZIN F.C.",
                "Mauvezin"
        ],
        [
                "A.S. MONFERRAN SAVES",
                "Monferran-Savès"
        ],
        [
                "F.C. PAVIEN",
                "Pavie"
        ],
        [
                "U.S. AIGNANAISE",
                "Aignan"
        ],
        [
                "U.S. AUBIETAINE-USA",
                "Aubiet"
        ],
        [
                "U.S. DURANNAISE",
                "Duran"
        ],
        [
                "U.S. PAUILHAC STE RADEGONDE",
                "Pauilhac"
        ],
        [
                "J. TOUGETOISE",
                "Touget"
        ],
        [
                "F.C. CASTERA VERDUZAN",
                "Castéra-Verduzan"
        ],
        [
                "S.C. SOLOMIACAIS",
                "Solomiac"
        ],
        [
                "S.C. ST CLARAIS",
                "Saint-Clar"
        ],
        [
                "F.C. MIRANDAIS",
                "Mirande"
        ],
        [
                "SPORTING CLUB SARAMONAIS",
                "Saramon"
        ],
        [
                "UNION SPORTIVE SIMORRAINE",
                "Simorre"
        ],
        [
                "F.C. RISCLOIS",
                "Riscle"
        ],
        [
                "U.S. LECTOUROISE",
                "Lectoure"
        ]
];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "32" &&
        location.region === "Occitanie" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name, city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      const directory = (window.cityDirectory?.France || []).filter(entry=>entry.region==="Gers");
      const requiredCities = [...new Set(expected.map(item=>item[1]))];
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club=>club.name)).size,
        uniqueCities: new Set(clubs.map(club=>club.city)).size,
        missing: expected.filter(([name,city])=>!clubs.some(club=>club.name===name&&club.city===city)),
        unexpected: clubs.filter(club=>!expected.some(([name])=>name===club.name)).map(club=>club.name),
        wrongCity: clubs.filter(club=>!expected.some(([name,city])=>name===club.name&&club.city===city)).map(club=>club.name),
        missingEvidence: clubs.filter(club=>
          !club.details.officialName || club.details.city!==club.city ||
          club.details.districtGroup!=="District Gers Football" ||
          club.details.clubType!=="11-a-side" || !club.details.activity2026_27 ||
          !club.details.seniorCompetition || !club.details.locationSource ||
          club.details.locationSourceType!=="secondary" ||
          !club.details.currentActivitySource ||
          club.details.currentActivitySourceType!=="secondary" ||
          !club.details.officialCompetitionSource ||
          club.details.officialCompetitionSourceType!=="official" ||
          !club.details.officialSeniorCalendarSource ||
          club.details.officialSeniorCalendarSourceType!=="official" ||
          !club.details.officialCommuneSource ||
          club.details.officialCommuneSourceType!=="official" ||
          !club.details.clubProfileSource || !club.details.source
        ).map(club=>club.name),
        unsupportedAgeGates: clubs.filter(club=>
          club.details.minAge!=null || club.details.maxAge!=null ||
          club.details.verifiedMinAge!=null || club.details.verifiedMaxAge!=null
        ).map(club=>club.name),
        missingCityDirectory: requiredCities.filter(city=>!directory.some(entry=>entry.city===city)),
        ageAccess: [5,8,11,13,16,18].map(age=>isClubEligibleAtAge({},age)),
        noEvidenceDoesNotBlock: [
          isClubEligibleAtAge({youthCompetition:"U13"},5),
          isClubEligibleAtAge({competitionEvidence:{}},12),
          isClubEligibleAtAge({clubType:"11-a-side"},17)
        ]
      };
    });
    if (gersTwentyClubCoverage.count!==20 ||
        gersTwentyClubCoverage.uniqueCount!==20 ||
        gersTwentyClubCoverage.uniqueCities!==20 ||
        gersTwentyClubCoverage.missing.length ||
        gersTwentyClubCoverage.unexpected.length ||
        gersTwentyClubCoverage.wrongCity.length ||
        gersTwentyClubCoverage.missingEvidence.length ||
        gersTwentyClubCoverage.unsupportedAgeGates.length ||
        gersTwentyClubCoverage.missingCityDirectory.length ||
        gersTwentyClubCoverage.ageAccess.some(value=>value!==true) ||
        gersTwentyClubCoverage.noEvidenceDoesNotBlock.some(value=>value!==true)) {
      throw new Error("Gers must contain 20 documented autonomous senior clubs across 20 communes, without unsupported U13 age gates: "+JSON.stringify(gersTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs dans le Gers : OK");


    const girondeTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        [
                "F.C. BASSIN D'ARCACHON",
                "Arcachon"
        ],
        [
                "F.C. ECUREUILS MERIGNAC ARLAC",
                "Mérignac"
        ],
        [
                "C. MUNICIPAL OM. BASSENS",
                "Bassens"
        ],
        [
                "S.A.G. CESTAS",
                "Cestas"
        ],
        [
                "FOOTBALL CLUB CUBNEZAIS",
                "Cubnezais"
        ],
        [
                "F.C. GRADIGNAN",
                "Gradignan"
        ],
        [
                "ENT.S. BRUGES",
                "Bruges"
        ],
        [
                "LA BREDE F.C.",
                "La Brède"
        ],
        [
                "F.C. ARSAC LEPIAN MEDOC",
                "Le Pian-Médoc"
        ],
        [
                "AM.S. TAILLANAISE",
                "Le Taillan-Médoc"
        ],
        [
                "J.S. TEICHOISE",
                "Le Teich"
        ],
        [
                "LIBOURNE FOOTBALL ASSOCIATION 2024",
                "Libourne"
        ],
        [
                "F.C. PESSAC ALOUETTE",
                "Pessac"
        ],
        [
                "F.C. ST ANDRE CUBZAC",
                "Saint-André-de-Cubzac"
        ],
        [
                "F.C. DE ST MEDARD EN JALLES",
                "Saint-Médard-en-Jalles"
        ],
        [
                "J. VILLENAVAISE",
                "Villenave-d'Ornon"
        ],
        [
                "U.S. COUTRAS",
                "Coutras"
        ],
        [
                "U.S. LEGE CAP FERRET",
                "Lège-Cap-Ferret"
        ],
        [
                "U.S. LORMONT",
                "Lormont"
        ],
        [
                "U.S. ST DENIS DE PILE",
                "Saint-Denis-de-Pile"
        ]
];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "33" &&
        location.region === "Nouvelle-Aquitaine" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name, city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      const directory = (window.cityDirectory?.France || []).filter(entry=>entry.region==="Gironde");
      const requiredCities = [...new Set(expected.map(item=>item[1]))];
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club=>club.name)).size,
        uniqueCities: new Set(clubs.map(club=>club.city)).size,
        missing: expected.filter(([name,city])=>!clubs.some(club=>club.name===name&&club.city===city)),
        unexpected: clubs.filter(club=>!expected.some(([name])=>name===club.name)).map(club=>club.name),
        wrongCity: clubs.filter(club=>!expected.some(([name,city])=>name===club.name&&club.city===city)).map(club=>club.name),
        missingEvidence: clubs.filter(club=>
          !club.details.officialName || club.details.city!==club.city ||
          club.details.districtGroup!=="District de la Gironde" ||
          club.details.clubType!=="11-a-side" || !club.details.activity2026_27 ||
          !club.details.seniorCompetition || !club.details.locationSource ||
          club.details.locationSourceType!=="secondary" ||
          !club.details.currentActivitySource ||
          club.details.currentActivitySourceType!=="secondary" ||
          !club.details.officialCompetitionSource ||
          club.details.officialCompetitionSourceType!=="official" ||
          !club.details.officialSeniorCalendarSource ||
          club.details.officialSeniorCalendarSourceType!=="official" ||
          !club.details.officialCommuneSource ||
          club.details.officialCommuneSourceType!=="official" ||
          !club.details.clubProfileSource || !club.details.source
        ).map(club=>club.name),
        unsupportedAgeGates: clubs.filter(club=>
          club.details.minAge!=null || club.details.maxAge!=null ||
          club.details.verifiedMinAge!=null || club.details.verifiedMaxAge!=null
        ).map(club=>club.name),
        missingCityDirectory: requiredCities.filter(city=>!directory.some(entry=>entry.city===city)),
        ageAccess: [5,8,11,13,16,18].map(age=>isClubEligibleAtAge({},age)),
        noEvidenceDoesNotBlock: [
          isClubEligibleAtAge({youthCompetition:"U13"},5),
          isClubEligibleAtAge({competitionEvidence:{}},12),
          isClubEligibleAtAge({clubType:"11-a-side"},17)
        ]
      };
    });
    if (girondeTwentyClubCoverage.count!==20 ||
        girondeTwentyClubCoverage.uniqueCount!==20 ||
        girondeTwentyClubCoverage.uniqueCities!==20 ||
        girondeTwentyClubCoverage.missing.length ||
        girondeTwentyClubCoverage.unexpected.length ||
        girondeTwentyClubCoverage.wrongCity.length ||
        girondeTwentyClubCoverage.missingEvidence.length ||
        girondeTwentyClubCoverage.unsupportedAgeGates.length ||
        girondeTwentyClubCoverage.missingCityDirectory.length ||
        girondeTwentyClubCoverage.ageAccess.some(value=>value!==true) ||
        girondeTwentyClubCoverage.noEvidenceDoesNotBlock.some(value=>value!==true)) {
      throw new Error("Gironde must contain 20 documented autonomous senior clubs across 20 communes, without unsupported U13 age gates: "+JSON.stringify(girondeTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs dans la Gironde : OK");






    const dordogneTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        ["BERGERAC PERIGORD FC","Bergerac"],
        ["BERGERAC LA CATTE","Bergerac"],
        ["BOULAZAC ES","Boulazac Isle Manoire"],
        ["CHAMPCEVINEL AS","Champcevinel"],
        ["COULOUNIEIX CHAMIERS","Coulounieix-Chamiers"],
        ["COURSAC FOOT AS","Coursac"],
        ["EXCIDEUIL ST MEDARD","Excideuil"],
        ["FAUX FC","Faux"],
        ["LIMEUIL FC","Limeuil"],
        ["PERIGUEUX FOOT","Marsac-sur-l'Isle"],
        ["MONTPON MENESPLET FC","Montpon-Ménestérol"],
        ["MUSSIDAN ST MEDARD","Mussidan"],
        ["NONTRON ST PARDOUX","Nontron"],
        ["SANILHACOIS SA","Sanilhac"],
        ["PRIGONRIEUX FC","Prigonrieux"],
        ["RIBERACOIS CA","Ribérac"],
        ["SARLAT MARCILLAC FC","Sarlat-la-Canéda"],
        ["TOCANE ST APRE US","Tocane-Saint-Apre"],
        ["TRELISSAC APFC","Trélissac"],
        ["FC SAINT GENIES","Saint-Geniès"]
      ];
      const requiredCities = [...new Set(expected.map(item=>item[1]))];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "24" &&
        location.region === "Nouvelle-Aquitaine" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name,
        city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      const directory = (window.cityDirectory?.France || []).filter(entry =>
        entry.region === "Nouvelle-Aquitaine"
      );
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club=>club.name)).size,
        uniqueCities: new Set(clubs.map(club=>club.city)).size,
        locationCount: locations.length,
        missing: expected.filter(([name,city])=>!clubs.some(club=>club.name===name&&club.city===city)),
        unexpected: clubs.filter(club=>!expected.some(([name])=>name===club.name)).map(club=>club.name),
        wrongCity: clubs.filter(club=>!expected.some(([name,city])=>name===club.name&&city===club.city)).map(club=>club.name),
        missingEvidence: clubs.filter(club=>
          !club.details.officialName ||
          club.details.city!==club.city ||
          club.details.districtGroup!=="District Foot Dordogne-Perigord" ||
          club.details.clubType!=="11-a-side" ||
          !club.details.activity2026_27 ||
          !club.details.seniorCompetition ||
          !club.details.locationSource ||
          !["secondary","official"].includes(club.details.locationSourceType) ||
          !club.details.currentActivitySource ||
          club.details.currentActivitySourceType!=="secondary" ||
          !club.details.officialCompetitionSource ||
          club.details.officialCompetitionSourceType!=="official" ||
          !club.details.officialClubDirectorySource ||
          club.details.officialClubDirectorySourceType!=="official" ||
          !club.details.clubProfileSource ||
          !club.details.source
        ).map(club=>club.name),
        unsupportedAgeGates: clubs.filter(club=>
          club.details.minAge!=null || club.details.maxAge!=null ||
          club.details.verifiedMinAge!=null || club.details.verifiedMaxAge!=null
        ).map(club=>club.name),
        missingCityDirectory: requiredCities.filter(city=>!directory.some(entry=>entry.city===city)),
        duplicateExpectedDirectoryCities: requiredCities.filter(city=>directory.filter(entry=>entry.city===city).length!==1),
        requiredCityCount: requiredCities.length,
        officialLocationChecks: [
          clubs.some(club=>club.name==="PERIGUEUX FOOT" && club.city==="Marsac-sur-l'Isle" &&
            club.details.locationSource==="https://perigueux.fr/perigueux-au-quotidien/lannuaire-des-associations/perigueux-foot.html" &&
            club.details.locationSourceType==="official"),
          clubs.some(club=>club.name==="SANILHACOIS SA" && club.city==="Sanilhac" &&
            club.details.officialCommuneSource==="https://www.insee.fr/fr/metadonnees/geographie/commune/24312-sanilhac" &&
            club.details.officialCommuneSourceType==="official")
        ],
        untaggedLocations: locations.filter(location=>location.departmentNumber!=="24").map(location=>location.city),
        ageAccess: [5,8,11,13,16,18].map(age=>isClubEligibleAtAge({},age)),
        noEvidenceDoesNotBlock: [
          isClubEligibleAtAge({youthCompetition:"U13"},5),
          isClubEligibleAtAge({competitionEvidence:{}},12),
          isClubEligibleAtAge({clubType:"11-a-side"},17)
        ]
      };
    });
    if (dordogneTwentyClubCoverage.count!==20 ||
        dordogneTwentyClubCoverage.uniqueCount!==20 ||
        dordogneTwentyClubCoverage.uniqueCities!==19 ||
        dordogneTwentyClubCoverage.locationCount!==19 ||
        dordogneTwentyClubCoverage.missing.length ||
        dordogneTwentyClubCoverage.unexpected.length ||
        dordogneTwentyClubCoverage.wrongCity.length ||
        dordogneTwentyClubCoverage.missingEvidence.length ||
        dordogneTwentyClubCoverage.unsupportedAgeGates.length ||
        dordogneTwentyClubCoverage.missingCityDirectory.length ||
        dordogneTwentyClubCoverage.duplicateExpectedDirectoryCities.length ||
        dordogneTwentyClubCoverage.requiredCityCount!==19 ||
        dordogneTwentyClubCoverage.officialLocationChecks.some(value=>value!==true) ||
        dordogneTwentyClubCoverage.untaggedLocations.length ||
        dordogneTwentyClubCoverage.ageAccess.some(value=>value!==true) ||
        dordogneTwentyClubCoverage.noEvidenceDoesNotBlock.some(value=>value!==true)) {
      throw new Error("La Dordogne doit proposer 20 clubs autonomes documentés dans 19 communes, sans groupement de jeunes ni verrouillage U13 artificiel : "+JSON.stringify(dordogneTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs en Dordogne : OK");

    const cotesArmorTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        ["LANNION FC","Lannion"],["CS ROSPEZ","Rospez"],["JA PENVENAN","Penvénan"],
        ["AS GRÂCES","Grâces"],["FC TREBEURDEN/PLEUMEUR-BODOU","Trébeurden"],
        ["CS BÉGARD","Bégard"],["EN AVANT GUINGAMP","Guingamp"],["AS PLESTIN","Plestin-les-Grèves"],
        ["ROSTRENEN FC","Rostrenen"],["LOUDEAC OSC","Loudéac"],["FC CENTRE BRETAGNE PLEMET","Plémet"],
        ["RACING CLUB DE DINAN","Taden"],["DINAN LÉHON FOOTBALL CLUB","Léhon"],
        ["STADE PLEUDIHENNAIS","Pleudihen-sur-Rance"],["AS TRELIVAN","Trélivan"],
        ["STADE PLOUERAIS","Plouër-sur-Rance"],["US ERQUY","Erquy"],
        ["LAMBALLE FC","Lamballe-Armor"],["AS TREGUEUX","Trégueux"],["US LANGUEUX","Langueux"]
      ];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "22" &&
        location.region === "Bretagne" &&
        location.country === "France"
      );
      const clubs = locations.flatMap(location => (location.clubs || []).map(name => ({
        name, city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      const directory = window.cityDirectory?.France || [];
      const requiredCities = [...new Set(expected.map(item=>item[1]))];
      const armorDirectory = directory.filter(entry=>entry.region==="Côtes-d'Armor");
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club=>club.name)).size,
        uniqueCities: new Set(clubs.map(club=>club.city)).size,
        locationCount: locations.length,
        missing: expected.filter(([name,city])=>!clubs.some(club=>club.name===name&&club.city===city)),
        unexpected: clubs.filter(club=>!expected.some(([name])=>name===club.name)).map(club=>club.name),
        wrongCity: clubs.filter(club=>!expected.some(([name,city])=>name===club.name&&city===club.city)).map(club=>club.name),
        missingEvidence: clubs.filter(club=>
          !club.details.officialName || club.details.city!==club.city ||
          club.details.districtGroup!=="District de Football des Côtes-d'Armor" ||
          club.details.clubType!=="11-a-side" || !club.details.activity2026_27 ||
          !club.details.locationSource || club.details.locationSourceType!=="secondary" ||
          !club.details.currentActivitySource || club.details.currentActivitySourceType!=="official" ||
          !club.details.officialCompetitionSource || club.details.officialCompetitionSourceType!=="official" ||
          !club.details.clubProfileSource || !club.details.source
        ).map(club=>club.name),
        unsupportedAgeGates: clubs.filter(club=>
          club.details.minAge!=null || club.details.maxAge!=null ||
          club.details.verifiedMinAge!=null || club.details.verifiedMaxAge!=null
        ).map(club=>club.name),
        missingCityDirectory: requiredCities.filter(city=>!armorDirectory.some(entry=>entry.city===city)),
        requiredCityCount: requiredCities.length,
        duplicateExpectedDirectoryCities: requiredCities.filter(city=>armorDirectory.filter(entry=>entry.city===city).length!==1),
        untaggedLocations: locations.filter(location=>location.departmentNumber!=="22").map(location=>location.city),
        ageAccess: [5,8,11,13,16,18].map(age=>isClubEligibleAtAge({},age)),
        noEvidenceDoesNotBlock: [
          isClubEligibleAtAge({youthCompetition:"U13"},5),
          isClubEligibleAtAge({competitionEvidence:{}},12),
          isClubEligibleAtAge({clubType:"11-a-side"},17)
        ]
      };
    });
    if (cotesArmorTwentyClubCoverage.count!==20 ||
        cotesArmorTwentyClubCoverage.uniqueCount!==20 ||
        cotesArmorTwentyClubCoverage.uniqueCities!==20 ||
        cotesArmorTwentyClubCoverage.locationCount!==20 ||
        cotesArmorTwentyClubCoverage.missing.length ||
        cotesArmorTwentyClubCoverage.unexpected.length ||
        cotesArmorTwentyClubCoverage.wrongCity.length ||
        cotesArmorTwentyClubCoverage.missingEvidence.length ||
        cotesArmorTwentyClubCoverage.unsupportedAgeGates.length ||
        cotesArmorTwentyClubCoverage.missingCityDirectory.length ||
        cotesArmorTwentyClubCoverage.requiredCityCount!==20 ||
        cotesArmorTwentyClubCoverage.duplicateExpectedDirectoryCities.length ||
        cotesArmorTwentyClubCoverage.untaggedLocations.length ||
        cotesArmorTwentyClubCoverage.ageAccess.some(value=>value!==true) ||
        cotesArmorTwentyClubCoverage.noEvidenceDoesNotBlock.some(value=>value!==true)) {
      throw new Error("Les Côtes-d'Armor doivent proposer exactement 20 clubs distincts dans 20 communes, correctement rattachés et documentés : "+JSON.stringify(cotesArmorTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs dans les Côtes-d'Armor : OK");

    const corseDuSudTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        ["AC Ajaccien","Ajaccio"],["Gazelec FC Ajaccio","Ajaccio"],["JS Ajaccio","Ajaccio"],
        ["AS et C. des Cannes","Ajaccio"],["Ent. Gallia Salines Ajaccio","Ajaccio"],
        ["Afa.","Afa"],["Olympique Alatais","Alata"],["SVARR","Propriano"],
        ["AS Rocca Taravu","Propriano"],["AS Porto-Vecchio","Porto-Vecchio"],
        ["JS Bonifacio","Bonifacio"],["FC Sud","Sainte-Lucie-de-Porto-Vecchio"],
        ["AS Pietrosella","Pietrosella"],["FC Bastelicaccia","Bastelicaccia"],
        ["FC Eccica Suarella","Eccica-Suarella"],["SC Bocognano Gravona","Bocognano"],
        ["AJO Sartene","Sartène"],["FC Saint Jean","Cauro"],["AS Cargesienne","Cargèse"],
        ["FC Sotta","Sotta"]
      ];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(l =>
        l.departmentNumber === "2A" && l.region === "Corse" && l.country === "France"
      );
      const clubs = locations.flatMap(l => (l.clubs || []).map(name => ({
        name, city: l.clubDetails?.[name]?.city || l.city, location: l,
        details: l.clubDetails?.[name] || {}
      })));
      const directory = window.cityDirectory?.France || [];
      const requiredCities = [...new Set(expected.map(x=>x[1]))];
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(c=>c.name)).size,
        uniqueCities: new Set(clubs.map(c=>c.city)).size,
        locationCount: locations.length,
        missing: expected.filter(([n,c])=>!clubs.some(x=>x.name===n&&x.city===c)),
        unexpected: clubs.filter(c=>!expected.some(([n])=>n===c.name)).map(c=>c.name),
        wrongCity: clubs.filter(c=>!expected.some(([n,city])=>n===c.name&&city===c.city)).map(c=>c.name),
        missingEvidence: clubs.filter(c=>!c.details.officialName||!c.details.districtGroup||
          !c.details.locationSource||!c.details.currentActivitySource||!c.details.officialCompetitionSource||
          !c.details.clubProfileSource||!c.details.source||!c.details.activity2026_27).map(c=>c.name),
        unsupportedAgeGates: clubs.filter(c=>c.details.minAge!=null||c.details.maxAge!=null).map(c=>c.name),
        missingCityDirectory: requiredCities.filter(city=>!directory.some(x=>x.city===city&&x.region==="Corse-du-Sud")),
        untaggedLocations: locations.filter(l=>l.departmentNumber!=="2A").map(l=>l.city),
        ageEvidenceDoesNotBlock: [isClubEligibleAtAge({},5),isClubEligibleAtAge({youthCompetition:""},12),isClubEligibleAtAge({competitionEvidence:{}},17)]
      };
    });
    if(corseDuSudTwentyClubCoverage.count!==20||corseDuSudTwentyClubCoverage.uniqueCount!==20||
      corseDuSudTwentyClubCoverage.uniqueCities!==15||corseDuSudTwentyClubCoverage.locationCount!==15||
      corseDuSudTwentyClubCoverage.missing.length||corseDuSudTwentyClubCoverage.unexpected.length||
      corseDuSudTwentyClubCoverage.wrongCity.length||corseDuSudTwentyClubCoverage.missingEvidence.length||
      corseDuSudTwentyClubCoverage.unsupportedAgeGates.length||corseDuSudTwentyClubCoverage.missingCityDirectory.length||
      corseDuSudTwentyClubCoverage.untaggedLocations.length||
      corseDuSudTwentyClubCoverage.ageEvidenceDoesNotBlock.some(v=>v!==true)){
      throw new Error("La Corse-du-Sud doit proposer 20 clubs autonomes documentés dans 15 communes : "+JSON.stringify(corseDuSudTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs autonomes en Corse-du-Sud : OK");

    const hauteCorseTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        ["SC Bastia","Bastia"],["TFCB","Bastia"],["ECBS","Bastia"],["FC Lupinu","Bastia"],
        ["FJE Biguglia","Biguglia"],["FC Borgo","Borgo"],["Gallia Club de Lucciana","Lucciana"],
        ["AS Casinca","Vescovato"],["FC Costa Verde","San-Nicolao"],["AS Furiani-Agliani","Furiani"],
        ["ASC Pieve di Lota","Santa Maria di Lota"],["USC Corte","Corte"],["JS Calvi","Calvi"],
        ["ASC Calenzana","Calenzana"],["AS Nebbiu Conca d'Oru","Oletta"],
        ["AS Ghiso Prunelli","Prunelli-di-Fiumorbo"],["FC Oriente","Aléria"],
        ["UMSR","Santa-Reparata-di-Balagna"],["FC Balagne","L'Île-Rousse"],["US Vezzani","Vezzani"]
      ];
      const locations = window.FOOTBALL_GAME_DATA.locations.filter(l =>
        l.departmentNumber === "2B" && l.region === "Corse" && l.country === "France"
      );
      const clubs = locations.flatMap(l => (l.clubs || []).map(name => ({
        name, city: l.clubDetails?.[name]?.city || l.city, location: l,
        details: l.clubDetails?.[name] || {}
      })));
      const directory = window.cityDirectory?.France || [];
      const requiredCities = [...new Set(expected.map(x=>x[1]))];
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(c=>c.name)).size,
        uniqueCities: new Set(clubs.map(c=>c.city)).size,
        locationCount: locations.length,
        missing: expected.filter(([n,c])=>!clubs.some(x=>x.name===n&&x.city===c)),
        unexpected: clubs.filter(c=>!expected.some(([n])=>n===c.name)).map(c=>c.name),
        wrongCity: clubs.filter(c=>!expected.some(([n,city])=>n===c.name&&city===c.city)).map(c=>c.name),
        missingEvidence: clubs.filter(c=>!c.details.officialName||!c.details.districtGroup||
          !c.details.locationSource||!c.details.currentActivitySource||!c.details.officialCompetitionSource||
          !c.details.clubProfileSource||!c.details.source||!c.details.activity2026_27).map(c=>c.name),
        unsupportedAgeGates: clubs.filter(c=>c.details.minAge!=null||c.details.maxAge!=null).map(c=>c.name),
        missingCityDirectory: requiredCities.filter(city=>!directory.some(x=>x.city===city&&x.region==="Haute-Corse")),
        untaggedLocations: locations.filter(l=>l.departmentNumber!=="2B").map(l=>l.city),
        duplicateSections: ["SCB Féminine","FJEB Borgo Féminine"].filter(name=>clubs.some(c=>c.name===name)),
        ageEvidenceDoesNotBlock: [isClubEligibleAtAge({},5),isClubEligibleAtAge({youthCompetition:""},12),isClubEligibleAtAge({competitionEvidence:{}},17)]
      };
    });
    if(hauteCorseTwentyClubCoverage.count!==20||hauteCorseTwentyClubCoverage.uniqueCount!==20||
      hauteCorseTwentyClubCoverage.uniqueCities!==17||hauteCorseTwentyClubCoverage.locationCount!==17||
      hauteCorseTwentyClubCoverage.missing.length||hauteCorseTwentyClubCoverage.unexpected.length||
      hauteCorseTwentyClubCoverage.wrongCity.length||hauteCorseTwentyClubCoverage.missingEvidence.length||
      hauteCorseTwentyClubCoverage.unsupportedAgeGates.length||hauteCorseTwentyClubCoverage.missingCityDirectory.length||
      hauteCorseTwentyClubCoverage.untaggedLocations.length||hauteCorseTwentyClubCoverage.duplicateSections.length||
      hauteCorseTwentyClubCoverage.ageEvidenceDoesNotBlock.some(v=>v!==true)){
      throw new Error("La Haute-Corse doit proposer 20 clubs autonomes documentés dans 17 communes : "+JSON.stringify(hauteCorseTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs autonomes en Haute-Corse : OK");

    const ardennesTwentyClubCoverage = await page.evaluate(() => {
      const expectedNames = [
        "AS Tournes Renwez Mazures Arreux Montcornet","Joyeuse de Warcq","CA Villers-Semeuse",
        "CS Sedan Ardennes","ENT.S Charleville","US Flize","FC Bogny-sur-Meuse","AS Bourg Rocroi",
        "FC de Haybes","Rethel Sportif Football","AS de Mouzon","US Bazeilles","US Les Ayvelles",
        "ES Juniville","RC Nouzonville","Liart/Signy L'Abbaye FC","Qui Vive Douzy","AM.S d'Asfeld",
        "AM.S Tagnon","OCPAM"
      ];
      const expectedCities = [
        "Renwez","Warcq","Villers-Semeuse","Sedan","Charleville-Mézières","Flize",
        "Bogny-sur-Meuse","Rocroi","Haybes","Rethel","Mouzon","Bazeilles","Les Ayvelles",
        "Juniville","Nouzonville","Signy-l'Abbaye","Pure","Asfeld","Tagnon","Prix-lès-Mézières"
      ];
      const expectedCityByName = Object.fromEntries(expectedNames.map((name, index) => [name, expectedCities[index]]));
      const cityDirectory = window.cityDirectory?.France || [];
      const missingCityDirectory = expectedCities.filter(city =>
        !cityDirectory.some(entry => entry.city === city && entry.region === "Ardennes")
      );
      const clubs = window.FOOTBALL_GAME_DATA.locations
        .filter(location => location.departmentNumber === "08" &&
          location.region === "Grand Est" && location.country === "France")
        .flatMap(location => (location.clubs || []).map(name => ({
          name,
          city: location.clubDetails?.[name]?.city || location.city,
          details: location.clubDetails?.[name] || {}
        })));
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        unexpected: clubs.filter(club => !expectedNames.includes(club.name)).map(club => club.name),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name]).map(club => club.name),
        missingEvidence: clubs.filter(club =>
          !club.details.source ||
          !club.details.locationSource ||
          !club.details.locationSourceType ||
          !club.details.districtGroup ||
          !club.details.currentActivitySource
        ).map(club => club.name),
        missingCityDirectory,
        unsupportedAgeGates: clubs.filter(club =>
          club.details.minAge != null && Number(club.details.verifiedMinAge) !== Number(club.details.minAge)
        ).map(club => club.name),
        unsupportedMaximumAge: clubs.filter(club =>
          club.details.maxAge != null && Number(club.details.verifiedMaxAge) !== Number(club.details.maxAge)
        ).map(club => club.name),
        verifiedAgeThresholds: {
          mouzon: clubs.find(club => club.name === "AS de Mouzon")?.details.minAge === 3 &&
            clubs.find(club => club.name === "AS de Mouzon")?.details.verifiedMinAge === 3,
          ocpam: clubs.find(club => club.name === "OCPAM")?.details.minAge === 6 &&
            clubs.find(club => club.name === "OCPAM")?.details.verifiedMinAge === 6
        },
        ageEvidenceDoesNotBlock: [
          isClubEligibleAtAge({}, 5),
          isClubEligibleAtAge({ youthCompetition: "" }, 12),
          isClubEligibleAtAge({ competitionEvidence: {} }, 17)
        ]
      };
    });
    if (ardennesTwentyClubCoverage.count !== 20 ||
        ardennesTwentyClubCoverage.uniqueCount !== 20 ||
        ardennesTwentyClubCoverage.missing.length ||
        ardennesTwentyClubCoverage.unexpected.length ||
        ardennesTwentyClubCoverage.wrongCity.length ||
        ardennesTwentyClubCoverage.missingEvidence.length ||
        ardennesTwentyClubCoverage.missingCityDirectory.length ||
        ardennesTwentyClubCoverage.unsupportedAgeGates.length ||
        ardennesTwentyClubCoverage.unsupportedMaximumAge.length ||
        Object.values(ardennesTwentyClubCoverage.verifiedAgeThresholds).some(value => value !== true) ||
        ardennesTwentyClubCoverage.ageEvidenceDoesNotBlock.some(value => value !== true)) {
      throw new Error("Les Ardennes doivent proposer 20 clubs réels, localisés et documentés : " + JSON.stringify(ardennesTwentyClubCoverage));
    }


    const ariegeTwentyClubCoverage = await page.evaluate(() => {
      const expectedNames = ["FC de Foix","FC Pamiers","FC Saint-Girons","ES Saint-Jean-du-Falga","FC Laroque-d'Olmes","FC Coussa-Hers","Emulation Nautique de Mazères","Entente Football SPAM","AS Foix-Vernajoul","FC de Saverdun","ASM Auzat","ES Le Fossat","US Mas-d'Azil","US Montaut","Entente La Varilhoise - Saint-Jean-de-Verges","AS Rieux-de-Pelleport","Luzenac Ariège Pyrénées","FC du Séronais","US Verniolle","FC Pays d'Olmes"];
      const expectedCities = ["Foix","Pamiers","Saint-Girons","Saint-Jean-du-Falga","Laroque-d'Olmes","Les Pujols","Mazères","Mercus-Garrabet","Vernajoul","Saverdun","Auzat","Le Fossat","Le Mas-d'Azil","Montaut","Varilhes","Rieux-de-Pelleport","Luzenac","La Bastide-de-Sérou","Verniolle","Lavelanet"];
      const expectedCityByName = Object.fromEntries(expectedNames.map((name, index) => [name, expectedCities[index]]));
      const cityDirectory = window.cityDirectory?.France || [];
      const missingCityDirectory = expectedCities.filter(city =>
        !cityDirectory.some(entry => entry.city === city && entry.region === "Ariège")
      );
      const clubs = window.FOOTBALL_GAME_DATA.locations
        .filter(location => location.departmentNumber === "09" &&
          location.region === "Occitanie" && location.country === "France")
        .flatMap(location => (location.clubs || []).map(name => ({
          name,
          city: location.city,
          details: location.clubDetails?.[name] || {}
        })));
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        uniqueCities: new Set(clubs.map(club => club.city)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        unexpected: clubs.filter(club => !expectedNames.includes(club.name)).map(club => club.name),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name]).map(club => club.name),
        missingEvidence: clubs.filter(club =>
          !club.details.officialName ||
          !club.details.districtGroup ||
          !club.details.locationSource ||
          !club.details.officialCompetitionSource ||
          !club.details.currentActivitySource ||
          !club.details.clubProfileSource ||
          !club.details.source
        ).map(club => club.name),
        missingCityDirectory,
        excludedGroupements: clubs.some(club =>
          club.name === "Groupement Pays Basse Ariège" ||
          club.name === "Basse Ariège Lauragais École Football Club"
        ),
        ageEvidenceDoesNotBlock: [
          isClubEligibleAtAge({}, 5),
          isClubEligibleAtAge({ youthCompetition: "" }, 12),
          isClubEligibleAtAge({ competitionEvidence: {} }, 17)
        ]
      };
    });
    if (ariegeTwentyClubCoverage.count !== 20 ||
        ariegeTwentyClubCoverage.uniqueCount !== 20 ||
        ariegeTwentyClubCoverage.uniqueCities !== 20 ||
        ariegeTwentyClubCoverage.missing.length ||
        ariegeTwentyClubCoverage.unexpected.length ||
        ariegeTwentyClubCoverage.wrongCity.length ||
        ariegeTwentyClubCoverage.missingEvidence.length ||
        ariegeTwentyClubCoverage.missingCityDirectory.length ||
        ariegeTwentyClubCoverage.excludedGroupements ||
        ariegeTwentyClubCoverage.ageEvidenceDoesNotBlock.some(value => value !== true)) {
      throw new Error("L'Ariège doit proposer 20 clubs distincts dans 20 communes, avec sources et département corrects : " + JSON.stringify(ariegeTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs dans l'Ariège : OK");


    const aubeTwentyClubCoverage = await page.evaluate(() => {
      const expectedNames = ["ESTAC","Sainte Savine Football","AS Payns","FC Nogentais","Bar-sur-Aube FC","Riviere de Corps FC","Rosières OM","JS Saint-Julien FC","FC Saint-Méziéry","Étoile de Lusigny","Académie Sportive de Pont Sainte Marie","Ervy FC","RCS Chapelaine","Saint-André Football","FC Bréviandes","FC Creney","Torvilliers Athletic Club","JS Vaudoise","Essor SC du Melda","FC Traînel"];
      const expectedCities = ["Troyes","Verrières","Payns","Nogent-sur-Seine","Bar-sur-Aube","La Rivière-de-Corps","Rosières-près-Troyes","Saint-Julien-les-Villas","Saint-Mesmin","Lusigny-sur-Barse","Pont-Sainte-Marie","Ervy-le-Châtel","La Chapelle-Saint-Luc","Saint-André-les-Vergers","Bréviandes","Creney-près-Troyes","Torvilliers","Saint-Parres-les-Vaudes","Saint-Lyé","Traînel"];
      const expectedCityByName = Object.fromEntries(expectedNames.map((name, index) => [name, expectedCities[index]]));
      const cityDirectory = window.cityDirectory?.France || [];
      const aubeDirectoryEntries = cityDirectory.filter(entry => entry.region === "Aube");
      const missingCityDirectory = expectedCities.filter(city =>
        !aubeDirectoryEntries.some(entry => entry.city === city)
      );
      const uniqueCityDirectoryAube = new Set(aubeDirectoryEntries.map(entry => entry.city)).size;
      const clubs = window.FOOTBALL_GAME_DATA.locations
        .filter(location => location.departmentNumber === "10" &&
          location.region === "Grand Est" && location.country === "France")
        .flatMap(location => (location.clubs || []).map(name => ({
          name,
          city: location.city,
          details: location.clubDetails?.[name] || {}
        })));
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        uniqueCities: new Set(clubs.map(club => club.city)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        unexpected: clubs.filter(club => !expectedNames.includes(club.name)).map(club => club.name),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name]).map(club => club.name),
        missingEvidence: clubs.filter(club =>
          !club.details.officialName ||
          !club.details.districtGroup ||
          !club.details.locationSource ||
          !club.details.officialCompetitionSource ||
          !club.details.currentActivitySource ||
          !club.details.clubProfileSource ||
          !club.details.source
        ).map(club => club.name),
        missingCityDirectory,
        unsupportedAgeGates: clubs.filter(club => club.details.minAge != null && Number(club.details.verifiedMinAge) !== Number(club.details.minAge)).map(club => club.name),
        unsupportedMaximumAge: clubs.filter(club => club.details.maxAge != null && Number(club.details.verifiedMaxAge) !== Number(club.details.maxAge)).map(club => club.name),
        verifiedMinimumsApply: [
          !isClubEligibleAtAge({ verifiedMinAge: 18 }, 5),
          !isClubEligibleAtAge({ verifiedMinAge: 13 }, 12),
          isClubEligibleAtAge({ verifiedMinAge: 13 }, 13),
          isClubEligibleAtAge({ verifiedMinAge: 5 }, 5)
        ],
        cityDirectoryAubeCount: aubeDirectoryEntries.length,
        uniqueCityDirectoryAube,
        excludedOutOfDepartmentClub: clubs.some(club => club.name === "Romilly Champagne FC"),
        excludedGroupements: clubs.some(club => club.name === "Barrissoyes Champagne" || club.name === "Vaudes Animation / JSV"),
        creneYPathwayVerified: Boolean(clubs.find(club => club.name === "FC Creney")?.details?.youthPathway?.includes("PSM/Creney")),
        ageEvidenceDoesNotBlock: [
          isClubEligibleAtAge({}, 5),
          isClubEligibleAtAge({ youthCompetition: "" }, 12),
          isClubEligibleAtAge({ competitionEvidence: {} }, 17)
        ]
      };
    });
    if (aubeTwentyClubCoverage.count !== 20 ||
        aubeTwentyClubCoverage.uniqueCount !== 20 ||
        aubeTwentyClubCoverage.uniqueCities !== 20 ||
        aubeTwentyClubCoverage.missing.length ||
        aubeTwentyClubCoverage.unexpected.length ||
        aubeTwentyClubCoverage.wrongCity.length ||
        aubeTwentyClubCoverage.missingEvidence.length ||
        aubeTwentyClubCoverage.missingCityDirectory.length ||
        aubeTwentyClubCoverage.unsupportedAgeGates.length ||
        aubeTwentyClubCoverage.unsupportedMaximumAge.length ||
        aubeTwentyClubCoverage.verifiedMinimumsApply.some(value => value !== true) ||
        aubeTwentyClubCoverage.cityDirectoryAubeCount !== 20 ||
        aubeTwentyClubCoverage.uniqueCityDirectoryAube !== 20 ||
        aubeTwentyClubCoverage.excludedOutOfDepartmentClub ||
        aubeTwentyClubCoverage.excludedGroupements ||
        !aubeTwentyClubCoverage.creneYPathwayVerified ||
        aubeTwentyClubCoverage.ageEvidenceDoesNotBlock.some(value => value !== true)) {
      throw new Error("L'Aube doit proposer 20 clubs distincts dans 20 communes du département 10, avec sources et implantations correctes : " + JSON.stringify(aubeTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs dans l'Aube : OK");

    const audeTwentyClubCoverage = await page.evaluate(() => {
      const expectedNames = [
        "Aquaviva FC","ES Arzenaise","AS Bramaise","FC Alaric","Carcassonne FAC",
        "CO Castelnaudary","FC Cazilhac","O. Cuxac d'Aude","FC Cougaing",
        "FC Corbières Méditerranée","Leucate FC","UF Lézignanais","Luc FC",
        "FU Narbonne","US du Minervois","FC Lauquet","FC Saint-Nazairois",
        "Ste Om.S. St Papoul","Trèbes FC","Trapel FC"
      ];
      const expectedCities = [
        "Aigues-Vives","Arzens","Bram","Capendu","Carcassonne","Castelnaudary",
        "Cazilhac","Cuxac-d'Aude","La Digne-d'Amont","La Palme","Leucate",
        "Lézignan-Corbières","Luc-sur-Orbieu","Narbonne","Pépieux","Saint-Hilaire",
        "Saint-Nazaire-d'Aude","Saint-Papoul","Trèbes","Villemoustaussou"
      ];
      const expectedCityByName = Object.fromEntries(expectedNames.map((name,index)=>[name,expectedCities[index]]));
      const cityDirectory = window.cityDirectory?.France || [];
      const audeCityDirectory = cityDirectory.filter(entry => entry.region === "Aude");
      const audeLocations = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.departmentNumber === "11" && location.region === "Occitanie"
      );
      const clubs = audeLocations.flatMap(location => (location.clubs || []).map(name => ({
        name,
        city: location.clubDetails?.[name]?.city || location.city,
        details: location.clubDetails?.[name] || {}
      })));
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        uniqueCityCount: new Set(clubs.map(club => club.city)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        missingCityDirectory: expectedCities.filter(city =>
          !audeCityDirectory.some(entry => entry.city === city)
        ),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name]).map(club => club.name),
        missingEvidence: clubs.filter(club =>
          !club.details.officialName || !club.details.locationSource ||
          !club.details.currentActivitySource || !club.details.activity2026_27 || !club.details.competitionRulesSource ||
          !club.details.source
        ).map(club => club.name),
        excludedGroupements: clubs.filter(club =>
          /groupement|grpt|entente/i.test(club.name)
        ).map(club => club.name),
        cityDirectoryAudeCount: audeCityDirectory.length,
        unsupportedAgeGates: clubs.filter(club => club.details.minAge != null && Number(club.details.verifiedMinAge) !== Number(club.details.minAge)).map(club => club.name),
        unsupportedMaximumAge: clubs.filter(club => club.details.maxAge != null && Number(club.details.verifiedMaxAge) !== Number(club.details.maxAge)).map(club => club.name),
        asBramaiseAdultOnly: (() => {
          const club = clubs.find(item => item.name === "AS Bramaise");
          return Boolean(club && club.details.minAge === 18 && club.details.verifiedMinAge === 18 &&
            !isClubEligibleAtAge(club.details, 17) && isClubEligibleAtAge(club.details, 18));
        })(),
        ageEvidenceDoesNotBlock: [
          isClubEligibleAtAge({}, 5),
          isClubEligibleAtAge({ youthCompetition: "" }, 12),
          isClubEligibleAtAge({ competitionEvidence: {} }, 17)
        ]
      };
    });
    if (audeTwentyClubCoverage.count !== 20 ||
        audeTwentyClubCoverage.uniqueCount !== 20 ||
        audeTwentyClubCoverage.uniqueCityCount !== 20 ||
        audeTwentyClubCoverage.missing.length ||
        audeTwentyClubCoverage.missingCityDirectory.length ||
        audeTwentyClubCoverage.wrongCity.length ||
        audeTwentyClubCoverage.missingEvidence.length ||
        audeTwentyClubCoverage.excludedGroupements.length ||
        audeTwentyClubCoverage.cityDirectoryAudeCount !== 20 ||
        audeTwentyClubCoverage.unsupportedAgeGates.length ||
        audeTwentyClubCoverage.unsupportedMaximumAge.length ||
        !audeTwentyClubCoverage.asBramaiseAdultOnly ||
        audeTwentyClubCoverage.ageEvidenceDoesNotBlock.some(value => value !== true)) {
      throw new Error("L'Aude doit proposer 20 clubs autonomes distincts dans 20 communes, avec sources et implantations correctes : " + JSON.stringify(audeTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs dans l'Aude : OK");


    const aveyronTwentyClubCoverage = await page.evaluate(() => {
      const expectedNames = ["St. Villefranchois","S.O. Millavois","Rodez Aveyron Football","Onet Le Château Football","Luc Primaube FC","FC Monastérien","Druelle FC","ES Combes","Ouest Aveyron Football","AS Olemps","AS Saint-Geniez-d'Olt","AS Aguessac","St. St Affricain","ASC Mahorais","US Bas Rouergue","FC Naucellois","JS Rance et Rougier","FC Sources de l'Aveyron","Foot Rouergue","US Rives du Lot"];
      const expectedCities = ["Villefranche-de-Rouergue","Millau","Onet-le-Château","Onet-le-Château","Luc-la-Primaube","Le Monastère","Druelle-Balsac","Aubin","Villeneuve","Olemps","Saint-Geniez-d'Olt-et-d'Aubrac","Aguessac","Saint-Affrique","Rodez","La Fouillade","Naucelle","Belmont-sur-Rance","Sévérac-d'Aveyron","Savignac","Saint-Parthem"];
      const expectedCityByName = Object.fromEntries(expectedNames.map((name, index) => [name, expectedCities[index]]));
      const cityDirectory = window.cityDirectory?.France || [];
      const aveyronU13Source = "https://aveyron.fff.fr/wp-content/uploads/sites/68/2026/09/U13-POULES-D1-D2-D3-D4-Phase-1-2026-27-4.pdf";
      const aveyronDirectoryEntries = cityDirectory.filter(entry => entry.region === "Aveyron");
      const staleLegacyRecords = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.region === "Occitanie" && location.country === "France" &&
        location.departmentNumber !== "12" &&
        (location.clubs || []).some(name => location.clubDetails?.[name]?.source === aveyronU13Source)
      ).map(location => location.city);
      const missingCityDirectory = [...new Set(expectedCities)].filter(city =>
        !aveyronDirectoryEntries.some(entry => entry.city === city)
      );
      const clubs = window.FOOTBALL_GAME_DATA.locations
        .filter(location => location.departmentNumber === "12" &&
          location.region === "Occitanie" && location.country === "France")
        .flatMap(location => (location.clubs || []).map(name => ({
          name,
          city: location.city,
          details: location.clubDetails?.[name] || {}
        })));
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        uniqueCities: new Set(clubs.map(club => club.city)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        unexpected: clubs.filter(club => !expectedNames.includes(club.name)).map(club => club.name),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name]).map(club => club.name),
        missingEvidence: clubs.filter(club =>
          !club.details.officialName ||
          !club.details.districtGroup ||
          !club.details.competitionRulesSource ||
          !club.details.activity2026_27 ||
          !club.details.youthCompetition ||
          !club.details.locationSource ||
          !club.details.districtDirectorySource ||
          !club.details.currentActivitySource ||
          !club.details.officialCompetitionSource ||
          !club.details.clubProfileSource ||
          !club.details.source
        ).map(club => club.name),
        missingCityDirectory,
        staleLegacyRecords,
        unsupportedAgeGates: clubs.filter(club =>
          club.details.minAge != null && Number(club.details.verifiedMinAge) !== Number(club.details.minAge)
        ).map(club => club.name),
        unsupportedMaximumAge: clubs.filter(club =>
          club.details.maxAge != null && Number(club.details.verifiedMaxAge) !== Number(club.details.maxAge)
        ).map(club => club.name),
        cityDirectoryAveyronCount: aveyronDirectoryEntries.length,
        uniqueCityDirectoryAveyron: new Set(aveyronDirectoryEntries.map(entry => entry.city)).size,
        excludedGroupements: clubs.some(club => [
          "Montbazens Rignac Grpt",
          "Rieupeyroux Salvetat",
          "Espoir Foot 88 Grpt",
          "Comtal Grpt",
          "Espalion/Bozouls",
          "Réquista(/Pareloup?)"
        ].includes(club.name)),
        ageEvidenceDoesNotBlock: [
          isClubEligibleAtAge({}, 5),
          isClubEligibleAtAge({ youthCompetition: "" }, 12),
          isClubEligibleAtAge({ competitionEvidence: {} }, 17)
        ]
      };
    });
    if (aveyronTwentyClubCoverage.count !== 20 ||
        aveyronTwentyClubCoverage.uniqueCount !== 20 ||
        aveyronTwentyClubCoverage.uniqueCities !== 19 ||
        aveyronTwentyClubCoverage.missing.length ||
        aveyronTwentyClubCoverage.unexpected.length ||
        aveyronTwentyClubCoverage.wrongCity.length ||
        aveyronTwentyClubCoverage.missingEvidence.length ||
        aveyronTwentyClubCoverage.missingCityDirectory.length ||
        aveyronTwentyClubCoverage.staleLegacyRecords.length ||
        aveyronTwentyClubCoverage.unsupportedAgeGates.length ||
        aveyronTwentyClubCoverage.unsupportedMaximumAge.length ||
        aveyronTwentyClubCoverage.cityDirectoryAveyronCount !== 19 ||
        aveyronTwentyClubCoverage.uniqueCityDirectoryAveyron !== 19 ||
        aveyronTwentyClubCoverage.excludedGroupements ||
        aveyronTwentyClubCoverage.ageEvidenceDoesNotBlock.some(value => value !== true)) {
      throw new Error("L'Aveyron doit proposer 20 clubs autonomes dans 19 communes, avec sources et implantations correctes : " + JSON.stringify(aveyronTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs autonomes en Aveyron : OK");




    const correzeTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        ["AS Saint-Pantaléon-de-Larche","Saint-Pantaléon-de-Larche"],
        ["US Donzenac","Donzenac"],
        ["FC Sud Corrèze","Cosnac"],
        ["FC Argentat","Argentat-sur-Dordogne"],
        ["ES Ussel","Ussel"],
        ["ESA Brive","Brive-la-Gaillarde"],
        ["ASV Malemort","Malemort"],
        ["AS Seilhacoise","Seilhac"],
        ["ASF Brive Chapélies","Brive-la-Gaillarde"],
        ["AS Marcillac Clergoux","Clergoux"],
        ["CA Meymacois","Meymac"],
        ["ES Portugais Brive","Brive-la-Gaillarde"],
        ["FC Neuvic","Neuvic"],
        ["SS Sainte-Féréole","Sainte-Féréole"],
        ["APCS Mahorais Brive","Brive-la-Gaillarde"],
        ["ASPO Brive","Brive-la-Gaillarde"],
        ["ES Soursac","Soursac"],
        ["FC Cublac","Cublac"],
        ["US Saint-Clémentoise","Saint-Clément"],
        ["Varetz AC","Varetz"]
      ];
      const locations=window.FOOTBALL_GAME_DATA.locations.filter(l=>l.departmentNumber==="19"&&l.region==="Nouvelle-Aquitaine"&&l.country==="France");
      const clubs=locations.flatMap(l=>(l.clubs||[]).map(name=>({name,city:l.city,details:l.clubDetails?.[name]||{}})));
      const directory=window.FOOTBALL_CITY_DIRECTORY?.France||window.cityDirectory?.France||[];
      const cities=[...new Set(expected.map(x=>x[1]))];
      return {
        count:clubs.length,uniqueCount:new Set(clubs.map(c=>c.name)).size,uniqueCities:new Set(clubs.map(c=>c.city)).size,
        missing:expected.filter(([n,c])=>!clubs.some(x=>x.name===n&&x.city===c)),
        unexpected:clubs.filter(c=>!expected.some(([n])=>n===c.name)).map(c=>c.name),
        missingEvidence:clubs.filter(c=>!c.details.officialName||c.details.city!==c.city||c.details.districtGroup!=="District de la Corrèze"||!c.details.activity2026_27||!c.details.locationSource||c.details.locationSourceType!=="secondary"||!c.details.currentActivitySource||c.details.currentActivitySourceType!=="secondary"||!c.details.currentLeagueTableSource||c.details.currentLeagueTableSourceType!=="secondary"||!c.details.districtDirectorySource||!c.details.clubProfileSource||!c.details.source||c.details.sourceType!=="secondary"||!c.details.officialCompetitionSource||c.details.officialCompetitionSourceType!=="official").map(c=>c.name),
        unsupportedAgeGates:clubs.filter(c=>c.details.minAge!=null||c.details.maxAge!=null).map(c=>c.name),
        missingCityDirectory:cities.filter(c=>!directory.some(x=>x.city===c&&x.region==="Corrèze")),
        missingOfficialCommuneSource:clubs.filter(c=>c.name==="FC Argentat"&&(!c.details.officialCommuneSource||c.details.officialCommuneSourceType!=="official")).map(c=>c.name),
        excludedGroupements:clubs.some(c=>/^(GJ |Groupement|Entente)/i.test(c.name)),
        ageEligibility:[isClubEligibleAtAge({},5),isClubEligibleAtAge({},12),isClubEligibleAtAge({},17)]
      };
    });
    if(correzeTwentyClubCoverage.count!==20||correzeTwentyClubCoverage.uniqueCount!==20||correzeTwentyClubCoverage.uniqueCities!==16||correzeTwentyClubCoverage.missing.length||correzeTwentyClubCoverage.unexpected.length||correzeTwentyClubCoverage.missingEvidence.length||correzeTwentyClubCoverage.unsupportedAgeGates.length||correzeTwentyClubCoverage.missingCityDirectory.length||correzeTwentyClubCoverage.missingOfficialCommuneSource.length||correzeTwentyClubCoverage.excludedGroupements||correzeTwentyClubCoverage.ageEligibility.some(v=>v!==true)){
      throw new Error("La Corrèze doit proposer 20 clubs autonomes documentés dans 16 communes : "+JSON.stringify(correzeTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs autonomes en Corrèze : OK");

    const cherTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        ["ES Aubigny-sur-Nère","Aubigny-sur-Nère"],
        ["FC Saint-Amand Orval","Saint-Amand-Montrond"],
        ["ES Bourges Moulon","Bourges"],
        ["AS Portugais Bourges","Bourges"],
        ["ES Trouy","Trouy"],
        ["C2L Foot","Châteauneuf-sur-Cher"],
        ["FC Vasselay St Eloy","Vasselay"],
        ["US Charenton-du-Cher","Charenton-du-Cher"],
        ["SL Chaillot Vierzon","Vierzon"],
        ["Vierzon FC","Vierzon"],
        ["ASL Allouis","Allouis"],
        ["CS Argent-sur-Sauldre","Argent-sur-Sauldre"],
        ["SC Massay","Massay"],
        ["Bourges FC","Bourges"],
        ["O. Mehunois","Mehun-sur-Yèvre"],
        ["FC Nérondes","Nérondes"],
        ["ES Sancoins","Sancoins"],
        ["US Saint-Florent","Saint-Florent-sur-Cher"],
        ["AS Saint-Germain-du-Puy","Saint-Germain-du-Puy"],
        ["US Sainte-Solange","Sainte-Solange"]
      ];
      const locations=window.FOOTBALL_GAME_DATA.locations.filter(l=>l.departmentNumber==="18"&&l.region==="Centre-Val de Loire"&&l.country==="France");
      const clubs=locations.flatMap(l=>(l.clubs||[]).map(name=>({name,city:l.city,details:l.clubDetails?.[name]||{}})));
      const directory=window.FOOTBALL_CITY_DIRECTORY?.France||window.cityDirectory?.France||[];
      const cities=[...new Set(expected.map(x=>x[1]))];
      return {
        count:clubs.length,uniqueCount:new Set(clubs.map(c=>c.name)).size,uniqueCities:new Set(clubs.map(c=>c.city)).size,
        missing:expected.filter(([n,c])=>!clubs.some(x=>x.name===n&&x.city===c)),
        unexpected:clubs.filter(c=>!expected.some(([n])=>n===c.name)).map(c=>c.name),
        missingEvidence:clubs.filter(c=>!c.details.officialName||c.details.city!==c.city||c.details.districtGroup!=="District du Cher"||!c.details.activity2026_27||!c.details.locationSource||c.details.locationSourceType!=="secondary"||!c.details.currentActivitySource||c.details.currentActivitySourceType!=="secondary"||!c.details.districtDirectorySource||!c.details.clubProfileSource||!c.details.source||c.details.sourceType!=="secondary"||!c.details.officialCompetitionSource||c.details.officialCompetitionSourceType!=="official").map(c=>c.name),
        unsupportedAgeGates:clubs.filter(c=>c.details.minAge!=null||c.details.maxAge!=null).map(c=>c.name),
        missingCityDirectory:cities.filter(c=>!directory.some(x=>x.city===c&&x.region==="Cher")),
        excludedGroupements:clubs.some(c=>/^(GJ |Groupement|Entente)/i.test(c.name)),
        ageEligibility:[isClubEligibleAtAge({},5),isClubEligibleAtAge({},12),isClubEligibleAtAge({},17)]
      };
    });
    if(cherTwentyClubCoverage.count!==20||cherTwentyClubCoverage.uniqueCount!==20||cherTwentyClubCoverage.uniqueCities!==17||cherTwentyClubCoverage.missing.length||cherTwentyClubCoverage.unexpected.length||cherTwentyClubCoverage.missingEvidence.length||cherTwentyClubCoverage.unsupportedAgeGates.length||cherTwentyClubCoverage.missingCityDirectory.length||cherTwentyClubCoverage.excludedGroupements||cherTwentyClubCoverage.ageEligibility.some(v=>v!==true)){
      throw new Error("Le Cher doit proposer 20 clubs autonomes documentés dans 17 communes : "+JSON.stringify(cherTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs autonomes dans le Cher : OK");

    const charenteMaritimeTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        ["AS Cabariotaise","Cabariot"],
        ["ES La Rochelle","La Rochelle"],
        ["Ile d'Oléron Football","Saint-Pierre-d'Oléron"],
        ["US Pons","Pons"],
        ["FC Fontcouverte","Fontcouverte"],
        ["US Aigrefeuille","Aigrefeuille-d'Aunis"],
        ["US Saujon","Saujon"],
        ["Etoile Maritime FC","La Rochelle"],
        ["FC Sud 17","Bussac-Forêt"],
        ["FC Canton de Courçon","Courçon"],
        ["US La Gemoze","Gémozac"],
        ["AS Portugais La Rochelle","La Rochelle"],
        ["Avenir de Matha","Matha"],
        ["FC Seudre Océan","Les Mathes"],
        ["CS Trizay","Trizay"],
        ["JS Angoulins","Angoulins"],
        ["Aviron Boutonnais","Tonnay-Boutonne"],
        ["Canton Aunis FC","Surgères"],
        ["Cap Aunis ASPTT FC","Lagord"],
        ["FC Nord 17","Saint-Jean-de-Liversay"]
      ];
      const locations=window.FOOTBALL_GAME_DATA.locations.filter(l=>l.departmentNumber==="17"&&l.region==="Nouvelle-Aquitaine"&&l.country==="France");
      const clubs=locations.flatMap(l=>(l.clubs||[]).map(name=>({name,city:l.city,details:l.clubDetails?.[name]||{}})));
      const directory=window.FOOTBALL_CITY_DIRECTORY?.France||window.cityDirectory?.France||[];
      const cities=[...new Set(expected.map(x=>x[1]))];
      return {
        count:clubs.length,uniqueCount:new Set(clubs.map(c=>c.name)).size,uniqueCities:new Set(clubs.map(c=>c.city)).size,
        missing:expected.filter(([n,c])=>!clubs.some(x=>x.name===n&&x.city===c)),
        unexpected:clubs.filter(c=>!expected.some(([n])=>n===c.name)).map(c=>c.name),
        missingEvidence:clubs.filter(c=>!c.details.officialName||c.details.city!==c.city||c.details.districtGroup!=="District de la Charente-Maritime"||!c.details.activity2026_27||!c.details.locationSource||c.details.locationSourceType!=="secondary"||!c.details.currentActivitySource||c.details.currentActivitySourceType!=="secondary"||!c.details.districtDirectorySource||!c.details.clubProfileSource||!c.details.source||c.details.sourceType!=="secondary"||!c.details.officialCompetitionSource||c.details.officialCompetitionSourceType!=="official").map(c=>c.name),
        unsupportedAgeGates:clubs.filter(c=>c.details.minAge!=null||c.details.maxAge!=null).map(c=>c.name),
        missingCityDirectory:cities.filter(c=>!directory.some(x=>x.city===c&&x.region==="Charente-Maritime")),
        excludedGroupements:clubs.some(c=>/^(GJ |Groupement|Entente)/i.test(c.name)),
        ageEligibility:[isClubEligibleAtAge({},5),isClubEligibleAtAge({},12),isClubEligibleAtAge({},17)]
      };
    });
    if(charenteMaritimeTwentyClubCoverage.count!==20||charenteMaritimeTwentyClubCoverage.uniqueCount!==20||charenteMaritimeTwentyClubCoverage.uniqueCities!==18||charenteMaritimeTwentyClubCoverage.missing.length||charenteMaritimeTwentyClubCoverage.unexpected.length||charenteMaritimeTwentyClubCoverage.missingEvidence.length||charenteMaritimeTwentyClubCoverage.unsupportedAgeGates.length||charenteMaritimeTwentyClubCoverage.missingCityDirectory.length||charenteMaritimeTwentyClubCoverage.excludedGroupements||charenteMaritimeTwentyClubCoverage.ageEligibility.some(v=>v!==true)){
      throw new Error("La Charente-Maritime doit proposer 20 clubs autonomes documentés dans 18 communes : "+JSON.stringify(charenteMaritimeTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs autonomes en Charente-Maritime : OK");

    const cantalTwentyClubCoverage = await page.evaluate(() => {
      const expectedNames = [
        "Aurillac Football Club","CS Arpajon","US Sanfloraine","Nord Cantal FC","US Murataise",
        "AS Espinat F.","US de la Cère","CS Vézac","FC Junhac-Montsalvy","AS Chaudes-Aigues Neuvéglise",
        "FC de la Planèze","FC de l'Artense","US Cère et Landes","St Georges Sp.L.","US Giou de Mamou",
        "US Vallée de l'Authre","US Bessoise","Aspre FC Fontanges","US Carlat Cros de Ronesque","Am.S. Sansacoise"
      ];
      const expectedCities = [
        "Aurillac","Arpajon-sur-Cère","Saint-Flour","Ydes","Murat","Ytrac","Thiézac","Vézac","Montsalvy",
        "Chaudes-Aigues","Valuéjols","Champs-sur-Tarentaine-Marchal","Lacapelle-Viescamp","Saint-Georges",
        "Giou-de-Mamou","Jussac","Besse","Fontanges","Carlat","Sansac-de-Marmiesse"
      ];
      const expectedCityByName = Object.fromEntries(expectedNames.map((name,index)=>[name,expectedCities[index]]));
      const cityDirectory = window.cityDirectory?.France || [];
      const cantalDirectoryEntries = cityDirectory.filter(entry => entry.region === "Cantal");
      const legacySource = "https://www.sportcorico.com/championnat/cantal-u13-foot-a-8-2";
      const staleLegacyRecords = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.region === "Auvergne-Rhône-Alpes" && location.country === "France" &&
        location.departmentNumber !== "15" &&
        (location.clubs || []).some(name => location.clubDetails?.[name]?.source === legacySource)
      ).map(location => location.city);
      const missingCityDirectory = expectedCities.filter(city =>
        !cantalDirectoryEntries.some(entry => entry.city === city)
      );
      const clubs = window.FOOTBALL_GAME_DATA.locations
        .filter(location => location.departmentNumber === "15" &&
          location.region === "Auvergne-Rhône-Alpes" && location.country === "France")
        .flatMap(location => (location.clubs || []).map(name => ({
          name,
          city: location.city,
          details: location.clubDetails?.[name] || {}
        })));
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        uniqueCities: new Set(clubs.map(club => club.city)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        unexpected: clubs.filter(club => !expectedNames.includes(club.name)).map(club => club.name),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name] ||
          club.details.city !== club.city).map(club => club.name),
        missingEvidence: clubs.filter(club =>
          !club.details.officialName ||
          !club.details.districtGroup ||
          !club.details.activity2026_27 ||
          !club.details.locationSource ||
          club.details.locationSourceType !== "secondary" ||
          !club.details.currentActivitySource ||
          club.details.currentActivitySourceType !== "secondary" ||
          !club.details.districtDirectorySource ||
          !club.details.clubProfileSource ||
          !club.details.source
        ).map(club => club.name),
        missingCityDirectory,
        staleLegacyRecords,
        unsupportedAgeGates: clubs.filter(club =>
          club.details.minAge != null && Number(club.details.verifiedMinAge) !== Number(club.details.minAge)
        ).map(club => club.name),
        unsupportedMaximumAge: clubs.filter(club =>
          club.details.maxAge != null && Number(club.details.verifiedMaxAge) !== Number(club.details.maxAge)
        ).map(club => club.name),
        officialCompetitionCount: clubs.filter(club => club.details.officialCompetitionSource).length,
        cityDirectoryCantalCount: cantalDirectoryEntries.length,
        uniqueCityDirectoryCantal: new Set(cantalDirectoryEntries.map(entry => entry.city)).size,
        excludedGroupements: clubs.some(club => [
          "Groupement Jeunes Ytrac-Sansac-Roannes",
          "Groupement Sumène Artense",
          "GJ Planèze Truyère Football",
          "Entente Anglards Salers Saint Bonnet",
          "Entente Football Chataigneraie Veinazes",
          "Entente Sportive Crandelles Naucelles",
          "Ent. Stade Riomois - Condat"
        ].includes(club.name)),
        ageEvidenceDoesNotBlock: [
          isClubEligibleAtAge({}, 5),
          isClubEligibleAtAge({ youthCompetition: "" }, 12),
          isClubEligibleAtAge({ competitionEvidence: {} }, 17)
        ]
      };
    });
    if (cantalTwentyClubCoverage.count !== 20 ||
        cantalTwentyClubCoverage.uniqueCount !== 20 ||
        cantalTwentyClubCoverage.uniqueCities !== 20 ||
        cantalTwentyClubCoverage.missing.length ||
        cantalTwentyClubCoverage.unexpected.length ||
        cantalTwentyClubCoverage.wrongCity.length ||
        cantalTwentyClubCoverage.missingEvidence.length ||
        cantalTwentyClubCoverage.missingCityDirectory.length ||
        cantalTwentyClubCoverage.staleLegacyRecords.length ||
        cantalTwentyClubCoverage.unsupportedAgeGates.length ||
        cantalTwentyClubCoverage.unsupportedMaximumAge.length ||
        cantalTwentyClubCoverage.officialCompetitionCount < 4 ||
        cantalTwentyClubCoverage.cityDirectoryCantalCount !== 20 ||
        cantalTwentyClubCoverage.uniqueCityDirectoryCantal !== 20 ||
        cantalTwentyClubCoverage.excludedGroupements ||
        cantalTwentyClubCoverage.ageEvidenceDoesNotBlock.some(value => value !== true)) {
      throw new Error("Le Cantal doit proposer 20 clubs autonomes dans 20 communes, avec sources et implantations correctes : " + JSON.stringify(cantalTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs autonomes en Cantal : OK");


    const charenteTwentyClubCoverage = await page.evaluate(() => {
      const expected = [
        ["AS St Yrieix 16","Saint-Yrieix-sur-Charente"],["FC La Roche-Rivières","La Rochefoucauld-en-Angoumois"],
        ["JS Angoulême Basseau","Angoulême"],["JA Bel-Air","Angoulême"],["CS Angoulême Leroy","Angoulême"],
        ["Angoulême Charente FC","Soyaux"],["AS Soyaux","Soyaux"],["Jarnac Sports","Jarnac"],
        ["OFC Ruelle","Ruelle-sur-Touvre"],["UA Cognac Football","Châteaubernard"],["ES Mornac","Mornac"],
        ["AS Aigre","Aigre"],["Stade Ruffécois","Ruffec"],["AJ Montmoreau","Montmoreau"],
        ["AL St-Brice 16","Saint-Brice"],["CS Saint-Michel","Saint-Michel"],["US Abzac","Abzac"],
        ["JS Exideuil","Exideuil-sur-Vienne"],["US Etagnac","Étagnac"],["SC Agris","Agris"]
      ];
      const locations=window.FOOTBALL_GAME_DATA.locations.filter(l=>l.departmentNumber==="16"&&l.region==="Nouvelle-Aquitaine"&&l.country==="France");
      const clubs=locations.flatMap(l=>(l.clubs||[]).map(name=>({name,city:l.city,details:l.clubDetails?.[name]||{}})));
      const directory=window.FOOTBALL_CITY_DIRECTORY?.France||window.cityDirectory?.France||[];
      const cities=[...new Set(expected.map(x=>x[1]))];
      return {
        count:clubs.length,uniqueCount:new Set(clubs.map(c=>c.name)).size,uniqueCities:new Set(clubs.map(c=>c.city)).size,
        missing:expected.filter(([n,c])=>!clubs.some(x=>x.name===n&&x.city===c)),
        unexpected:clubs.filter(c=>!expected.some(([n])=>n===c.name)).map(c=>c.name),
        missingEvidence:clubs.filter(c=>!c.details.officialName||c.details.city!==c.city||c.details.districtGroup!=="District de la Charente"||!c.details.activity2026_27||!c.details.locationSource||c.details.locationSourceType!=="secondary"||!c.details.currentActivitySource||!["official","secondary"].includes(c.details.currentActivitySourceType)||!c.details.districtDirectorySource||!c.details.source||!c.details.officialCompetitionSource).map(c=>c.name),
        missingOfficialCommuneSource:clubs.filter(c=>["FC La Roche-Rivières","JS Exideuil","US Etagnac"].includes(c.name)&&(!c.details.officialCommuneSource||c.details.officialCommuneSourceType!=="official")).map(c=>c.name),
        unsupportedAgeGates:clubs.filter(c=>c.details.minAge!=null||c.details.maxAge!=null).map(c=>c.name),
        missingCityDirectory:cities.filter(c=>!directory.some(x=>x.city===c&&x.region==="Charente")),
        excludedGroupements:clubs.some(c=>/^(GJ |Groupement|Entente)/i.test(c.name)),
        ageEligibility:[isClubEligibleAtAge({},5),isClubEligibleAtAge({},12),isClubEligibleAtAge({},17)]
      };
    });
    if(charenteTwentyClubCoverage.count!==20||charenteTwentyClubCoverage.uniqueCount!==20||charenteTwentyClubCoverage.uniqueCities!==17||charenteTwentyClubCoverage.missing.length||charenteTwentyClubCoverage.unexpected.length||charenteTwentyClubCoverage.missingEvidence.length||charenteTwentyClubCoverage.unsupportedAgeGates.length||charenteTwentyClubCoverage.missingOfficialCommuneSource.length||charenteTwentyClubCoverage.missingCityDirectory.length||charenteTwentyClubCoverage.excludedGroupements||charenteTwentyClubCoverage.ageEligibility.some(v=>v!==true)){
      throw new Error("La Charente doit proposer 20 clubs autonomes documentés dans 17 communes : "+JSON.stringify(charenteTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs autonomes en Charente : OK");

    const bouchesTwentyClubCoverage = await page.evaluate(() => {
      const expectedNames = [
        "FC Septèmes-Consolat","AS Grans","Gardanne-Biver FC","AS Gémenos","AS Rognac",
        "Olympique Cabriès-Calas","Berre SPC","CA Plan-de-Cuques","US Venelles","JS des Pennes Mirabeau",
        "MGCB FC","FC Étoile Huveaune","Carnoux FC","CA Croix-Sainte","FC Martigues",
        "US Eguilles","Olympique Rovenain","US Miramas","AC Port-de-Bouc","AC Arles"
      ];
      const expectedCityByName = {
        "FC Septèmes-Consolat":"Septèmes-les-Vallons",
        "AS Grans":"Grans",
        "Gardanne-Biver FC":"Gardanne",
        "AS Gémenos":"Gémenos",
        "AS Rognac":"Rognac",
        "Olympique Cabriès-Calas":"Cabriès",
        "Berre SPC":"Berre-l'Étang",
        "CA Plan-de-Cuques":"Plan-de-Cuques",
        "US Venelles":"Venelles",
        "JS des Pennes Mirabeau":"Les Pennes-Mirabeau",
        "MGCB FC":"Marignane",
        "FC Étoile Huveaune":"Auriol",
        "Carnoux FC":"Carnoux-en-Provence",
        "CA Croix-Sainte":"Martigues",
        "FC Martigues":"Martigues",
        "US Eguilles":"Éguilles",
        "Olympique Rovenain":"Le Rove",
        "US Miramas":"Miramas",
        "AC Port-de-Bouc":"Port-de-Bouc",
        "AC Arles":"Arles"
      };
      const expectedCities = [...new Set(Object.values(expectedCityByName))];
      const cityDirectory = window.cityDirectory?.France || [];
      const bouchesDirectoryEntries = cityDirectory.filter(entry => entry.region === "Bouches-du-Rhône");
      const officialSource = "https://provence.fff.fr/simple/tirage-des-poules-u13-criterium-et-u13-niveau-1/";
      const staleLegacyRecords = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.region === "Provence-Alpes-Côte d'Azur" && location.country === "France" &&
        location.departmentNumber !== "13" &&
        (location.clubs || []).some(name => location.clubDetails?.[name]?.source === officialSource)
      ).map(location => location.city);
      const missingCityDirectory = expectedCities.filter(city =>
        !bouchesDirectoryEntries.some(entry => entry.city === city)
      );
      const clubs = window.FOOTBALL_GAME_DATA.locations
        .filter(location => location.departmentNumber === "13" &&
          location.region === "Provence-Alpes-Côte d'Azur" && location.country === "France")
        .flatMap(location => (location.clubs || []).map(name => ({
          name,
          city: location.city,
          details: location.clubDetails?.[name] || {}
        })));
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        uniqueCities: new Set(clubs.map(club => club.city)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        unexpected: clubs.filter(club => !expectedNames.includes(club.name)).map(club => club.name),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name] ||
          club.details.city !== club.city).map(club => club.name),
        missingEvidence: clubs.filter(club =>
          !club.details.officialName ||
          !club.details.districtGroup ||
          !club.details.activity2026_27 ||
          !Array.isArray(club.details.seniorTeams2026_27) ||
          !club.details.youthCompetition ||
          !club.details.locationSource ||
          club.details.locationSourceType !== "secondary" ||
          !club.details.currentActivitySource ||
          club.details.currentActivitySourceType !== "secondary" ||
          !club.details.districtDirectorySource ||
          !club.details.clubProfileSource ||
          club.details.source !== officialSource ||
          club.details.officialCompetitionSource !== officialSource ||
          club.details.officialCompetitionSourceType !== "official"
        ).map(club => club.name),
        missingCityDirectory,
        staleLegacyRecords,
        unsupportedAgeGates: clubs.filter(club =>
          club.details.minAge != null && Number(club.details.verifiedMinAge) !== Number(club.details.minAge)
        ).map(club => club.name),
        unsupportedMaximumAge: clubs.filter(club =>
          club.details.maxAge != null && Number(club.details.verifiedMaxAge) !== Number(club.details.maxAge)
        ).map(club => club.name),
        officialCompetitionCount: clubs.filter(club => club.details.officialCompetitionSource).length,
        cityDirectoryBouchesCount: bouchesDirectoryEntries.length,
        uniqueCityDirectoryBouches: new Set(bouchesDirectoryEntries.map(entry => entry.city)).size,
        excludedGroupements: clubs.some(club =>
          /groupement|entente|groupe jeunes/i.test(club.name)
        ),
        ageEvidenceDoesNotBlock: [
          isClubEligibleAtAge({}, 5),
          isClubEligibleAtAge({ youthCompetition: "" }, 12),
          isClubEligibleAtAge({ competitionEvidence: {} }, 17)
        ]
      };
    });
    if (bouchesTwentyClubCoverage.count !== 20 ||
        bouchesTwentyClubCoverage.uniqueCount !== 20 ||
        bouchesTwentyClubCoverage.uniqueCities !== 19 ||
        bouchesTwentyClubCoverage.missing.length ||
        bouchesTwentyClubCoverage.unexpected.length ||
        bouchesTwentyClubCoverage.wrongCity.length ||
        bouchesTwentyClubCoverage.missingEvidence.length ||
        bouchesTwentyClubCoverage.missingCityDirectory.length ||
        bouchesTwentyClubCoverage.staleLegacyRecords.length ||
        bouchesTwentyClubCoverage.unsupportedAgeGates.length ||
        bouchesTwentyClubCoverage.unsupportedMaximumAge.length ||
        bouchesTwentyClubCoverage.officialCompetitionCount !== 20 ||
        bouchesTwentyClubCoverage.cityDirectoryBouchesCount !== 19 ||
        bouchesTwentyClubCoverage.uniqueCityDirectoryBouches !== 19 ||
        bouchesTwentyClubCoverage.excludedGroupements ||
        bouchesTwentyClubCoverage.ageEvidenceDoesNotBlock.some(value => value !== true)) {
      throw new Error("Les Bouches-du-Rhône doivent proposer 20 clubs autonomes dans 19 communes, avec sources et implantations correctes : " + JSON.stringify(bouchesTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs autonomes dans les Bouches-du-Rhône : OK");

    const calvadosTwentyClubCoverage = await page.evaluate(() => {
      const expectedCityByName = {
        "AF Virois":"Vire",
        "Bayeux FC":"Bayeux",
        "SU Dives Cabourg Football":"Dives-sur-Mer",
        "FC Troarn":"Troarn",
        "AS Coulonces Campagnoles":"Coulonces",
        "AS St Vigor Le Grand":"Saint-Vigor-le-Grand",
        "AS Verson":"Verson",
        "Sporting Club Herouville Football":"Hérouville-Saint-Clair",
        "Football Mixte Condé en Normandie":"Condé-en-Normandie",
        "FC Vital ACDC":"Démouville",
        "UA St Sever":"Noues-de-Sienne",
        "USON Mondeville":"Mondeville",
        "FC Moyaux":"Moyaux",
        "FC de Mouen":"Mouen",
        "Bourguebus Soliers FC":"Bourguébus",
        "ES du Tronquay":"Le Tronquay",
        "AS Potigny-Villers-Canivet-Ussy":"Potigny",
        "AS Ifs":"Ifs",
        "US Pont-l'Évêque":"Pont-l'Évêque",
        "Stade Malherbe Caen":"Caen"
      };
      const expectedNames = Object.keys(expectedCityByName);
      const expectedCities = Object.values(expectedCityByName);
      const cityDirectory = window.cityDirectory?.France || [];
      const calvadosDirectoryEntries = cityDirectory.filter(entry => entry.region === "Calvados");
      const legacySource = "https://foot14.fff.fr/wp-content/uploads/sites/88/bsk-pdf-manager/766388bb3223a2874e34222e19f3124b.pdf";
      const staleLegacyRecords = window.FOOTBALL_GAME_DATA.locations.filter(location =>
        location.region === "Normandie" && location.country === "France" &&
        location.departmentNumber !== "14" &&
        (location.clubs || []).some(name => location.clubDetails?.[name]?.source === legacySource)
      ).map(location => location.city);
      const missingCityDirectory = expectedCities.filter(city =>
        !calvadosDirectoryEntries.some(entry => entry.city === city)
      );
      const clubs = window.FOOTBALL_GAME_DATA.locations
        .filter(location => location.departmentNumber === "14" &&
          location.region === "Normandie" && location.country === "France")
        .flatMap(location => (location.clubs || []).map(name => ({
          name,
          city: location.city,
          details: location.clubDetails?.[name] || {}
        })));
      return {
        count: clubs.length,
        uniqueCount: new Set(clubs.map(club => club.name)).size,
        uniqueCities: new Set(clubs.map(club => club.city)).size,
        missing: expectedNames.filter(name => !clubs.some(club => club.name === name)),
        unexpected: clubs.filter(club => !expectedNames.includes(club.name)).map(club => club.name),
        wrongCity: clubs.filter(club => club.city !== expectedCityByName[club.name] ||
          club.details.city !== club.city).map(club => club.name),
        missingEvidence: clubs.filter(club =>
          !club.details.officialName ||
          !club.details.districtGroup ||
          !club.details.activity2026_27 ||
          !Array.isArray(club.details.seniorTeams2026_27) ||
          (club.details.seniorTeams2026_27.length === 0 &&
            !/aucune équipe senior masculine compétitive recensée/i.test(club.details.activity2026_27 || "")) ||
          !club.details.locationSource ||
          club.details.locationSourceType !== "secondary" ||
          !club.details.currentActivitySource ||
          club.details.currentActivitySourceType !== "secondary" ||
          !club.details.districtDirectorySource ||
          !club.details.clubProfileSource ||
          club.details.sourceType !== "secondary" ||
          !club.details.source
        ).map(club => club.name),
        missingCityDirectory,
        staleLegacyRecords,
        unsupportedAgeGates: clubs.filter(club =>
          club.details.minAge != null && Number(club.details.verifiedMinAge) !== Number(club.details.minAge)
        ).map(club => club.name),
        unsupportedMaximumAge: clubs.filter(club =>
          club.details.maxAge != null && Number(club.details.verifiedMaxAge) !== Number(club.details.maxAge)
        ).map(club => club.name),
        cityDirectoryCalvadosCount: calvadosDirectoryEntries.length,
        uniqueCityDirectoryCalvados: new Set(calvadosDirectoryEntries.map(entry => entry.city)).size,
        excludedGroupements: clubs.some(club =>
          /groupement|entente|groupe jeunes/i.test(club.name)
        ),
        ageEvidenceDoesNotBlock: [
          isClubEligibleAtAge({}, 5),
          isClubEligibleAtAge({ youthCompetition: "" }, 12),
          isClubEligibleAtAge({ competitionEvidence: {} }, 17)
        ]
      };
    });
    if (calvadosTwentyClubCoverage.count !== 20 ||
        calvadosTwentyClubCoverage.uniqueCount !== 20 ||
        calvadosTwentyClubCoverage.uniqueCities !== 20 ||
        calvadosTwentyClubCoverage.missing.length ||
        calvadosTwentyClubCoverage.unexpected.length ||
        calvadosTwentyClubCoverage.wrongCity.length ||
        calvadosTwentyClubCoverage.missingEvidence.length ||
        calvadosTwentyClubCoverage.missingCityDirectory.length ||
        calvadosTwentyClubCoverage.staleLegacyRecords.length ||
        calvadosTwentyClubCoverage.unsupportedAgeGates.length ||
        calvadosTwentyClubCoverage.unsupportedMaximumAge.length ||
        calvadosTwentyClubCoverage.cityDirectoryCalvadosCount !== 20 ||
        calvadosTwentyClubCoverage.uniqueCityDirectoryCalvados !== 20 ||
        calvadosTwentyClubCoverage.excludedGroupements ||
        calvadosTwentyClubCoverage.ageEvidenceDoesNotBlock.some(value => value !== true)) {
      throw new Error("Le Calvados doit proposer 20 clubs autonomes dans 20 communes, avec sources et implantations correctes : " + JSON.stringify(calvadosTwentyClubCoverage));
    }
    console.log("Couverture de 20 clubs autonomes en Calvados : OK");

    const trainingCentreLabels = await page.evaluate(() => ({
      invited: getClubOpportunityLabel({ contact:true, academy:true, recruitmentType:"training-center" }),
      amateur: getClubOpportunityLabel({ contact:true, academy:false, type:"amateur" }),
      loan: getClubOpportunityLabel({ loanOffer:true, contact:true })
    }));
    if (trainingCentreLabels.invited !== "Essai · centre de formation" ||
        trainingCentreLabels.amateur !== "Essai" || trainingCentreLabels.loan !== "Prêt") {
      throw new Error("Les invitations d'essai en centre de formation doivent être identifiables : " + JSON.stringify(trainingCentreLabels));
    }

    const recruitmentPerformanceImpact = await page.evaluate(() => {
      const excellent = getRecruitmentPerformanceIndex({
        rating: 82, appearances: 22, totalTeamMatches: 24, starts: 20, goals: 18, assists: 9
      }, "Attaquant");
      const difficult = getRecruitmentPerformanceIndex({
        rating: 34, appearances: 5, totalTeamMatches: 24, starts: 2, goals: 0, assists: 1
      }, "Attaquant");
      return { excellent, difficult };
    });
    if (recruitmentPerformanceImpact.excellent <= 0.5 ||
        recruitmentPerformanceImpact.difficult >= -0.2 ||
        recruitmentPerformanceImpact.excellent <= recruitmentPerformanceImpact.difficult) {
      throw new Error("Les notes, le temps de jeu et les statistiques doivent peser clairement sur l'intérêt des clubs : " + JSON.stringify(recruitmentPerformanceImpact));
    }

    const scoutingRecruitmentImpact = await page.evaluate(() => {
      const career = {
        age:17, coachTrust:60, currentClub:{reputation:30},
        player:{position:"Milieu",attributes:{passing:65,vision:66,control:64,technique:65}},
        seasons:[{seasonNumber:3, rating:68, appearances:18, totalTeamMatches:24, starts:13,
          goals:3, assists:6, scoutingAssessment:{score:82}}],
        seasonNumber:4
      };
      const club = {name:"Club test",reputation:42,distanceKm:12};
      const strong = scoreRecruitmentCandidate(career,club,68);
      career.seasons[0].scoutingAssessment.score = 35;
      const weak = scoreRecruitmentCandidate(career,club,68);
      career.seasons[0].scoutingAssessment = undefined;
      const legacy = scoreRecruitmentCandidate(career,club,68);
      return {strong,weak,legacy};
    });
    if (!(scoutingRecruitmentImpact.strong > scoutingRecruitmentImpact.legacy &&
          scoutingRecruitmentImpact.legacy > scoutingRecruitmentImpact.weak) ||
        Math.abs(scoutingRecruitmentImpact.legacy - scoutingRecruitmentImpact.strong) > 4) {
      throw new Error("Le rapport de détection doit peser modérément dans l'intérêt des clubs et rester neutre pour les anciennes sauvegardes : " + JSON.stringify(scoutingRecruitmentImpact));
    }

    const internationalScouting = await page.evaluate(() => {
      const strongCareer = { age:18, talent:50, coachTrust:65, player:{position:"Attaquant"} };
      const standoutSeason = { rating:86, appearances:20, totalTeamMatches:22, starts:16, goals:15, assists:8 };
      const lowTalentCareer = { ...strongCareer, talent:35 };
      const weakSeason = { rating:75, appearances:8, totalTeamMatches:24, starts:3, goals:1, assists:0 };
      return {
        strong: getInternationalRecruitmentChance(strongCareer, standoutSeason, 86, 18),
        lowerTalent: getInternationalRecruitmentChance(lowTalentCareer, standoutSeason, 86, 18),
        weak: getInternationalRecruitmentChance(strongCareer, weakSeason, 75, 18),
        tooYoung: getInternationalRecruitmentChance({ ...strongCareer, age:15 }, standoutSeason, 86, 15),
        capped: getInternationalRecruitmentChance(strongCareer,
          { rating:95, appearances:30, totalTeamMatches:30, starts:30, goals:28, assists:12 }, 95, 18)
      };
    });
    if (!(internationalScouting.strong > 0.01 && internationalScouting.strong <= 0.045) ||
        !(internationalScouting.lowerTalent > 0) ||
        !(internationalScouting.lowerTalent < internationalScouting.strong) ||
        internationalScouting.weak !== 0 || internationalScouting.tooYoung !== 0 ||
        internationalScouting.capped !== 0.045) {
      throw new Error("Les intérêts étrangers doivent dépendre des performances et du temps de jeu, sans exiger un potentiel exceptionnel : " + JSON.stringify(internationalScouting));
    }

    const academyAgeWindows = await page.evaluate(() => ({
      tooYoung: getAcademyRecruitmentAgeFactor(7),
      firstWatch: getAcademyRecruitmentAgeFactor(8),
      early: getAcademyRecruitmentAgeFactor(11),
      prime: getAcademyRecruitmentAgeFactor(14),
      late: getAcademyRecruitmentAgeFactor(16),
      tooOld: getAcademyRecruitmentAgeFactor(18)
    }));
    if (academyAgeWindows.tooYoung !== 0 || academyAgeWindows.firstWatch !== 0.18 ||
        academyAgeWindows.early !== 0.55 || academyAgeWindows.prime !== 1 ||
        academyAgeWindows.late !== 0.72 || academyAgeWindows.tooOld !== 0) {
      throw new Error("Les probabilités de contact des centres doivent respecter les fenêtres d'âge réalistes : " + JSON.stringify(academyAgeWindows));
    }

    const contextualStoryEvents = await page.evaluate(() => {
      const strong = {
        age: 15, seasonNumber: 4, storyEvents: [], currentClub: {},
        seasons: [{ seasonNumber: 3, rating: 64, appearances: 15, starts: 4, totalTeamMatches: 26 }]
      };
      const previous = strong.seasons[0];
      const scout = getCareerStoryEvent(strong, previous, 0);
      const cooldownCareer = { ...strong, storyEvents: [{ id: "scout-observation", seasonNumber: 3 }] };
      const cooldown = getCareerStoryEvent(cooldownCareer, previous, 0);
      const lowLevel = { age: 15, seasonNumber: 4, storyEvents: [], currentClub: {} };
      const noEvent = getCareerStoryEvent(lowLevel, { rating: 42, appearances: 3, starts: 1, totalTeamMatches: 26 }, 0);
      const rareGate = getCareerStoryEvent(strong, previous, 0.9);
      return {
        scoutId: scout?.id || null,
        scoutImpact: scout?.impact?.exposure || 0,
        cooldownId: cooldown?.id || null,
        lowLevelId: noEvent?.id || null,
        rareGateId: rareGate?.id || null
      };
    });
    if (contextualStoryEvents.scoutId !== "scout-observation" ||
        contextualStoryEvents.scoutImpact !== 3 ||
        contextualStoryEvents.cooldownId !== null ||
        contextualStoryEvents.lowLevelId !== null ||
        contextualStoryEvents.rareGateId !== null) {
      throw new Error("Les événements rares doivent dépendre du niveau, du contexte et d'un délai anti-répétition : " + JSON.stringify(contextualStoryEvents));
    }

    const storyChoiceOptions = await page.evaluate(() => {
      const ids = ["scout-observation", "competition-arrival", "first-team-training", "coach-review"];
      return ids.map(id => ({ id, choices: getCareerStoryChoices(id) }));
    });
    if (storyChoiceOptions.length !== 4 || storyChoiceOptions.some(item =>
      item.choices.length !== 2 || item.choices.some(choice => !choice.title || !choice.description || !Object.keys(choice.impact || {}).length)
    )) {
      throw new Error("Chaque événement de carrière doit proposer deux réactions avec des conséquences : " + JSON.stringify(storyChoiceOptions));
    }
    const scoutChoice = storyChoiceOptions.find(item => item.id === "scout-observation").choices[0];
    if (scoutChoice.impact.exposure !== 2 || scoutChoice.impact.confidence !== 1) {
      throw new Error("Le choix du joueur doit produire les effets attendus sur la visibilité et la confiance.");
    }

    const additionalStoryEvents = await page.evaluate(() => {
      const detectionCareer = { age: 15, seasonNumber: 5, storyEvents: [], currentClub: {}, clubHistory: [] };
      const strongSeason = { rating: 61, appearances: 16, starts: 11, totalTeamMatches: 24 };
      const transferCareer = { age: 16, seasonNumber: 5, storyEvents: [], currentClub: { name: "Nouveau club" },
        clubHistory: [{ age: 16, club: "Ancien club", nextClub: "Nouveau club" }] };
      const transferSeason = { rating: 52, appearances: 9, starts: 4, totalTeamMatches: 22 };
      const detection = getCareerStoryEventCandidates(detectionCareer, strongSeason).some(item => item.id === "territorial-detection");
      const adaptation = getCareerStoryEventCandidates(transferCareer, transferSeason).some(item => item.id === "new-club-adaptation");
      const tooYoung = getCareerStoryEventCandidates({ ...detectionCareer, age: 11 }, strongSeason).some(item => item.id === "territorial-detection");
      const noTransfer = getCareerStoryEventCandidates({ ...transferCareer, clubHistory: [] }, transferSeason).some(item => item.id === "new-club-adaptation");
      return { detection, adaptation, tooYoung, noTransfer,
        detectionChoices: getCareerStoryChoices("territorial-detection").length,
        adaptationChoices: getCareerStoryChoices("new-club-adaptation").length };
    });
    if (!additionalStoryEvents.detection || !additionalStoryEvents.adaptation || additionalStoryEvents.tooYoung ||
        additionalStoryEvents.noTransfer || additionalStoryEvents.detectionChoices !== 2 || additionalStoryEvents.adaptationChoices !== 2) {
      throw new Error("Les nouveaux événements doivent respecter l’âge, les performances et le contexte de transfert : " + JSON.stringify(additionalStoryEvents));
    }

    const injuryReturnEvent = await page.evaluate(() => {
      const career = { age: 18, seasonNumber: 4, storyEvents: [] };
      const injuredSeason = { rating: 56, appearances: 10, starts: 6, totalTeamMatches: 30, injury: { weeks: 5, severity: "modérée" } };
      const healthySeason = { ...injuredSeason, injury: null };
      return { eligible: getInjuryReturnStoryEvent(injuredSeason)?.id === "injury-return",
        healthyEligible: getInjuryReturnStoryEvent(healthySeason) !== null,
        choices: getCareerStoryChoices("injury-return").length };
    });
    if (!injuryReturnEvent.eligible || injuryReturnEvent.healthyEligible || injuryReturnEvent.choices !== 2) {
      throw new Error("La reprise après blessure doit dépendre d’une blessure récente et proposer deux choix : " + JSON.stringify(injuryReturnEvent));
    }

    const storyChoicePersistence = await page.evaluate(() => {
      const career = { pendingStoryChoiceEffects: { exposure: 1 } };
      const choice = { impact: { exposure: 2, confidence: 1, recovery: 1 } };
      const queued = queueStoryChoiceEffects(career, choice);
      const nextSeasonEffects = { ...(career.pendingStoryChoiceEffects || {}) };
      career.pendingStoryChoiceEffects = {};
      return { queued, nextSeasonEffects, cleared: Object.keys(career.pendingStoryChoiceEffects).length === 0 };
    });
    if (!storyChoicePersistence.queued || storyChoicePersistence.nextSeasonEffects.exposure !== 3 ||
        storyChoicePersistence.nextSeasonEffects.confidence !== 1 || storyChoicePersistence.nextSeasonEffects.recovery !== 1 ||
        !storyChoicePersistence.cleared) {
      throw new Error("Les conséquences d’un choix narratif doivent être conservées pour la saison suivante : " + JSON.stringify(storyChoicePersistence));
    }

    const seniorCompetitionLabels = await page.evaluate(() => ({
      frenchPro: getSeniorCompetitionLabel({ name:"OGC Nice", country:"France", leagueInfo:{ division:"Ligue 1" } }),
      psgAlias: getSeniorCompetitionLabel({ name:"PSG", country:"France" }),
      frenchAmateur: getSeniorCompetitionLabel({ name:"ASPTT Nice", seniorCompetition:"Seniors D4 District" }),
      localAmateur: getSeniorCompetitionLabel({ name:"Stade Laurentin Football", country:"France", seniorCompetition:"Seniors 1 : Départemental 4 (D4) · Seniors 2 : Départemental 5 (D5)", type:"amateur", professional:false }),
      unknown: getSeniorCompetitionLabel({ name:"Club non documenté", country:"France" }),
      playerLevel: getClubCompetitionDisplay({ name:"Paris Saint-Germain", country:"France" }, 16),
      unknownAmateurDoesNotInventLeague: getSeniorCompetitionLabel({ name:"Stade Laurentin Football", country:"France", type:"amateur", professional:false }) !== "Ligue 1" &&
        getSeniorCompetitionLabel({ name:"Stade Laurentin Football", country:"France", type:"amateur", professional:false }) !== "Ligue 3"
    }));
    if (seniorCompetitionLabels.frenchPro !== "Ligue 1" ||
        seniorCompetitionLabels.psgAlias !== "Ligue 1" ||
        seniorCompetitionLabels.frenchAmateur !== "Seniors D4 District" ||
        seniorCompetitionLabels.localAmateur !== "Seniors 1 : Départemental 4 (D4) · Seniors 2 : Départemental 5 (D5)" ||
        seniorCompetitionLabels.unknown !== "Niveau senior non référencé" ||
        !seniorCompetitionLabels.playerLevel.includes("Équipe première : Ligue 1") ||
        !seniorCompetitionLabels.playerLevel.includes("Ta catégorie : U17") || !seniorCompetitionLabels.unknownAmateurDoesNotInventLeague) {
      throw new Error("Le niveau senior doit correspondre au club réel, distinguer la catégorie du joueur et ne jamais inventer une division : " + JSON.stringify(seniorCompetitionLabels));
    }

    const stadiumBackgroundRules = await page.evaluate(() => ({
      cssLoaded: [...document.styleSheets].some(sheet => { try { return [...sheet.cssRules].some(rule => rule.cssText.includes("stadium-background-active") && rule.cssText.includes("background-image")); } catch { return false; } }),
      helperAvailable: typeof applyStadiumBackground === "function"
    }));
    if (!stadiumBackgroundRules.cssLoaded || !stadiumBackgroundRules.helperAvailable) {
      throw new Error("Le décor de stade doit être disponible pour les carrières seniors : " + JSON.stringify(stadiumBackgroundRules));
    }

    const lowerNationalTierCoverage = await page.evaluate(() => {
      const expected = {
        France: { "National 1": 48, "National 2": 111, "Régional 1 Méditerranée": 14, "Régional 1 Hauts-de-France": 28 },
        Allemagne: { "Regionalliga": 91 },
        Italie: { "Serie D": 162 },
        Espagne: { "Segunda Federación": 90 },
        Angleterre: {
          "Isthmian League Premier Division": 22,
          "Northern Premier League Premier Division": 22,
          "Southern League Premier Central": 22,
          "Southern League Premier South": 22,
          "Isthmian League Division One North": 22,
          "Isthmian League Division One South Central": 22,
          "Isthmian League Division One South East": 21,
          "Northern Premier League Division One East": 22,
          "Northern Premier League Division One West": 22,
          "Northern Premier League Division One Midlands": 22,
          "Southern League Division One Central": 22,
          "Southern League Division One South": 22
        }
      };
      const actual = {};
      for (const [country, divisions] of Object.entries(expected)) {
        actual[country] = {};
        for (const [division, count] of Object.entries(divisions)) {
          const league = (gameData.leagueDirectory?.[country] || []).find(item => item.division === division);
          const actualCount = league?.clubs?.length || 0;
          actual[country][division] = actualCount;
          if (actualCount !== count) throw new Error(country + " " + division + " : " + actualCount + " clubs au lieu de " + count);
          for (const name of league.clubs) {
            if (getSeniorCompetitionLabel({ name, country }) !== division) {
              throw new Error("Division erronée pour " + name + " (" + country + ") : " + getSeniorCompetitionLabel({ name, country }));
            }
          }
        }
      }
      return actual;
    });
    const mediterraneanReserveDistinction = await page.evaluate(() => ({
      cagnes: getSeniorCompetitionLabel({ name:"A.S. Cagnes Le Cros F.", country:"France" }),
      marignane: getSeniorCompetitionLabel({ name:"Marignane Gignac Côte Bleue F.C.", country:"France" }),
      asCannesFirst: getSeniorCompetitionLabel({ name:"AS Cannes", country:"France" }),
      asCannesReserve: getSeniorCompetitionLabel({ name:"AS Cannes 2", country:"France" }),
      monacoFirst: getSeniorCompetitionLabel({ name:"AS Monaco", country:"France" }),
      monacoReserve: getSeniorCompetitionLabel({ name:"AS Monaco F.C. 2", country:"France" }),
      paysGrasseReserve: getSeniorCompetitionLabel({ name:"R.C. Pays de Grasse 2", country:"France" })
    }));
    if (mediterraneanReserveDistinction.cagnes !== "Régional 1 Méditerranée" ||
        mediterraneanReserveDistinction.marignane !== "Régional 1 Méditerranée" ||
        mediterraneanReserveDistinction.asCannesFirst !== "Ligue 3" ||
        mediterraneanReserveDistinction.asCannesReserve !== "Régional 1 Méditerranée" ||
        mediterraneanReserveDistinction.monacoFirst !== "Ligue 1" ||
        mediterraneanReserveDistinction.monacoReserve !== "Régional 1 Méditerranée" ||
        mediterraneanReserveDistinction.paysGrasseReserve !== "Régional 1 Méditerranée") {
      throw new Error("Les équipes réserves de Méditerranée ne doivent jamais écraser le niveau de l'équipe première : " + JSON.stringify(mediterraneanReserveDistinction));
    }

    const hautsDeFranceReserveDistinction = await page.evaluate(() => ({
      amiensFirst: getSeniorCompetitionLabel({ name:"Amiens SC", country:"France" }),
      amiensReserve: getSeniorCompetitionLabel({ name:"Amiens SC 2", country:"France" }),
      chamblyFirst: getSeniorCompetitionLabel({ name:"FC Chambly Oise", country:"France" }),
      chamblyReserve: getSeniorCompetitionLabel({ name:"FC Chambly Oise 2", country:"France" }),
      dunkerqueFirst: getSeniorCompetitionLabel({ name:"USL Dunkerque", country:"France" }),
      dunkerqueReserve: getSeniorCompetitionLabel({ name:"USL Dunkerque 2", country:"France" }),
      valenciennesFirst: getSeniorCompetitionLabel({ name:"Valenciennes FC", country:"France" }),
      valenciennesReserve: getSeniorCompetitionLabel({ name:"Valenciennes FC 2", country:"France" })
    }));
    if (hautsDeFranceReserveDistinction.amiensFirst !== "Ligue 3" ||
        hautsDeFranceReserveDistinction.amiensReserve !== "Régional 1 Hauts-de-France" ||
        hautsDeFranceReserveDistinction.chamblyFirst !== "National 1" ||
        hautsDeFranceReserveDistinction.chamblyReserve !== "Régional 1 Hauts-de-France" ||
        hautsDeFranceReserveDistinction.dunkerqueFirst !== "Ligue 2" ||
        hautsDeFranceReserveDistinction.dunkerqueReserve !== "Régional 1 Hauts-de-France" ||
        hautsDeFranceReserveDistinction.valenciennesFirst !== "Ligue 3" ||
        hautsDeFranceReserveDistinction.valenciennesReserve !== "Régional 1 Hauts-de-France") {
      throw new Error("Les réserves des Hauts-de-France ne doivent pas écraser le niveau de l'équipe première : " + JSON.stringify(hautsDeFranceReserveDistinction));
    }

    const normandyReserveDistinction = await page.evaluate(() => ({
      havreFirst: getSeniorCompetitionLabel({ name:"Le Havre AC", country:"France" }),
      havreReserve: getSeniorCompetitionLabel({ name:"Le Havre AC 2", country:"France" }),
      rouenFirst: getSeniorCompetitionLabel({ name:"FC Rouen 1899", country:"France" }),
      rouenReserve: getSeniorCompetitionLabel({ name:"FC Rouen 2", country:"France" }),
      quevillyReserve: getSeniorCompetitionLabel({ name:"Quevilly Rouen Métropole 2", country:"France" }),
      avranchesReserve: getSeniorCompetitionLabel({ name:"US Avranches 2", country:"France" }),
      granvilleReserve: getSeniorCompetitionLabel({ name:"US Granville 2", country:"France" }),
      tourlaville: getSeniorCompetitionLabel({ name:"AS Tourlaville", country:"France" })
    }));
    if (normandyReserveDistinction.havreFirst !== "Ligue 1" ||
        normandyReserveDistinction.havreReserve !== "Régional 1 Normandie" ||
        normandyReserveDistinction.rouenFirst !== "Ligue 3" ||
        normandyReserveDistinction.rouenReserve !== "Régional 1 Normandie" ||
        normandyReserveDistinction.quevillyReserve !== "Régional 1 Normandie" ||
        normandyReserveDistinction.avranchesReserve !== "Régional 1 Normandie" ||
        normandyReserveDistinction.granvilleReserve !== "Régional 1 Normandie" ||
        normandyReserveDistinction.tourlaville !== "Régional 1 Normandie") {
      throw new Error("Les équipes réserves normandes doivent être distinguées des équipes premières : " + JSON.stringify(normandyReserveDistinction));
    }

    const completeLeagueDirectoryCoverage = await page.evaluate(() => {
      const countries = ["France", "Angleterre", "Italie", "Espagne", "Allemagne"];
      const coverage = {};
      const missing = [];
      for (const country of countries) {
        const leagues = gameData.leagueDirectory?.[country] || [];
        coverage[country] = { leagues: leagues.length, clubs: 0 };
        for (const league of leagues) {
          for (const name of league.clubs || []) {
            coverage[country].clubs += 1;
            const label = getSeniorCompetitionLabel({ name, country });
            if (label !== league.division) missing.push({ country, name, expected: league.division, actual: label });
          }
        }
      }
      return { coverage, missing };
    });
    if (completeLeagueDirectoryCoverage.missing.length ||
        Object.keys(completeLeagueDirectoryCoverage.coverage).length !== 5 ||
        Object.values(completeLeagueDirectoryCoverage.coverage).some(item => item.clubs === 0)) {
      throw new Error("Chaque club du référentiel national doit afficher sa division saisonnière exacte : " + JSON.stringify(completeLeagueDirectoryCoverage));
    }

    const clubAliasCoverage = await page.evaluate(() => ({
      psg: getSeniorCompetitionLabel({ name:"PSG", country:"France" }),
      manUtd: getSeniorCompetitionLabel({ name:"Man Utd", country:"Angleterre" }),
      bayern: getSeniorCompetitionLabel({ name:"Bayern Munich", country:"Allemagne" }),
      inter: getSeniorCompetitionLabel({ name:"Inter Milan", country:"Italie" }),
      barca: getSeniorCompetitionLabel({ name:"Barça", country:"Espagne" }),
      staleLeagueInfo: getSeniorCompetitionLabel({ name:"Paris Saint-Germain", country:"France", leagueInfo:{ division:"Ligue 3", tier:3 } })
    }));
    if (clubAliasCoverage.psg !== "Ligue 1" ||
        clubAliasCoverage.manUtd !== "Premier League" ||
        clubAliasCoverage.bayern !== "Bundesliga" ||
        clubAliasCoverage.inter !== "Serie A" ||
        clubAliasCoverage.barca !== "Primera División" ||
        clubAliasCoverage.staleLeagueInfo !== "Ligue 1") {
      throw new Error("Les alias de clubs et le référentiel courant doivent prévaloir sur les données périmées : " + JSON.stringify(clubAliasCoverage));
    }

    const fiveCountrySeniorDivisions = await page.evaluate(() => {
      const countries = ["France", "Italie", "Allemagne", "Angleterre", "Espagne"];
      return Object.fromEntries(countries.map(country => {
        const league = gameData.leagueDirectory?.[country]?.[0];
        const clubName = league?.clubs?.[0];
        return [country, clubName ? getSeniorCompetitionLabel({ name:clubName, country }) : null];
      }));
    });
    for (const [country, division] of Object.entries(fiveCountrySeniorDivisions)) {
      if (!division || division === "Niveau senior non référencé") {
        throw new Error("La division senior doit être identifiable pour les clubs répertoriés en " + country + " : " + JSON.stringify(fiveCountrySeniorDivisions));
      }
    }

    const allCityCoverage = await page.evaluate(() => {
      const counts = {};
      const missing = [];
      for (const country of ["France", "Angleterre", "Italie", "Espagne", "Allemagne"]) {
        const cities = cityDirectory[country] || [];
        counts[country] = cities.length;
        for (const city of cities) {
          const location = cityToLocation(city);
          const clubs = getStartClubOptions(location, 5);
          // Une ville internationale sans relais administratif documenté peut
          // légitimement ne proposer aucun bassin tant que ses clubs locaux
          // n'ont pas été vérifiés. La France conserve son contrôle de couverture.
          if (!clubs.length && (country === "France" || getCityClubHubName(city))) {
            missing.push({ country, city:city.city, region:city.region });
          }
        }
      }
      return { counts, total:Object.values(counts).reduce((sum, count) => sum + count, 0), missing };
    });
    if (allCityCoverage.total < 500 || allCityCoverage.missing.length) {
      throw new Error("Le tirage géographique doit proposer toutes les villes et leur associer un bassin de clubs : " + JSON.stringify(allCityCoverage));
    }
    const cityIdentityCoverage = await page.evaluate(() => {
      const wrongIdentity = [];
      const invalidClubOrigins = [];
      for (const country of ["France", "Angleterre", "Italie", "Espagne", "Allemagne"]) {
        for (const city of cityDirectory[country] || []) {
          const location = cityToLocation(city);
          if (location.city !== city.city || location.country !== country) {
            wrongIdentity.push({selected:city, mapped:{city:location.city,country:location.country}});
          }
          const options = getStartClubOptions(location, 5);
          for (const option of options) {
            if (!["city","nearby","regional"].includes(option.precision)) {
              invalidClubOrigins.push({country,city:city.city,club:option.name,precision:option.precision});
            }
            if (option.distanceKm != null && (!Number.isFinite(option.distanceKm) || option.distanceKm < 0)) {
              invalidClubOrigins.push({country,city:city.city,club:option.name,distanceKm:option.distanceKm});
            }
          }
        }
      }
      return {wrongIdentity:wrongIdentity.slice(0,20),identityCount:wrongIdentity.length,invalidClubOrigins:invalidClubOrigins.slice(0,20),invalidOriginCount:invalidClubOrigins.length};
    });
    if (cityIdentityCoverage.identityCount || cityIdentityCoverage.invalidOriginCount) {
      throw new Error("Le lieu tiré au sort doit rester exact et l'origine des clubs doit être identifiable : " + JSON.stringify(cityIdentityCoverage));
    }
    const countryRandomPools = await page.evaluate(() => {
      const scopes = {
        France:"random-france", Angleterre:"random-england", Italie:"random-italy",
        Espagne:"random-spain", Allemagne:"random-germany"
      };
      return Object.entries(scopes).map(([country,scope]) => {
        const pool = getRandomStartCities(scope);
        return {country,count:pool.length,allMatch:pool.every(city => city.country === country)};
      });
    });
    if (countryRandomPools.some(item => !item.count || !item.allMatch)) {
      throw new Error("Chaque pays doit proposer son propre tirage de villes, sans mélange : " + JSON.stringify(countryRandomPools));
    }
    const randomPoolCoverage = await page.evaluate(() => {
      const pool = getRandomStartCities("random-big-five");
      const expected = ["France", "Angleterre", "Italie", "Espagne", "Allemagne"]
        .reduce((sum, country) => sum + (cityDirectory[country] || []).length, 0);
      return {
        count: pool.length,
        expected,
        countries: [...new Set(pool.map(city => city.country))].sort()
      };
    });
    if (randomPoolCoverage.count !== randomPoolCoverage.expected ||
        randomPoolCoverage.countries.length !== 5) {
      throw new Error("Le tirage parmi les cinq pays doit inclure chaque ville une seule fois : " + JSON.stringify(randomPoolCoverage));
    }
    const ageClubCoverage = await page.evaluate(() => {
      const ages = [5, 8, 12, 16, 18];
      const missing = [];
      const totals = {};
      for (const country of ["France", "Angleterre", "Italie", "Espagne", "Allemagne"]) {
        for (const city of cityDirectory[country] || []) {
          const location = cityToLocation(city);
          for (const age of ages) {
            const options = getStartClubOptions(location, age);
            totals[age] = (totals[age] || 0) + options.length;
            // Les villes internationales sans bassin vérifié ne doivent pas
            // être artificiellement rattachées à un club éloigné. En revanche,
            // tout bassin documenté reste contrôlé pour chaque âge testé.
            if (!options.length && (country === "France" || getCityClubHubName(city))) {
              missing.push({country, city:city.city, region:city.region, age});
            }
          }
        }
      }
      return {totals, missing};
    });
    if (ageClubCoverage.missing.length) {
      throw new Error("Certaines villes ne proposent aucun club adapté à l'âge de départ : " + JSON.stringify(ageClubCoverage));
    }

    const idfClubAudit = await page.evaluate(() => {
      const idfCities = locations.filter(item =>
        item.country === "France" && item.amateurRegion === "Île-de-France" &&
        item.clubsPrecision === "city" && Array.isArray(item.clubs) && item.clubs.length
      );
      const clubs = idfCities.flatMap(city => city.clubs.map(name => ({
        name,
        city: city.city,
        profile: Boolean(gameData.clubProfiles?.[name]?.description),
        source: Boolean(gameData.clubProfiles?.[name]?.source || city.clubDetails?.[name]?.source)
      })));
      const directoryNames = new Set((cityDirectory.France || []).map(item => item.city));
      const missingCities = idfCities.filter(item => !directoryNames.has(item.city)).map(item => item.city);
      const cityCounts = idfCities.reduce((counts, item) => {
        counts[item.city] = (counts[item.city] || 0) + 1;
        return counts;
      }, {});
      const duplicateCities = Object.entries(cityCounts).filter(([, count]) => count > 1).map(([city]) => city);
      const missingProfiles = clubs.filter(item => !item.profile).map(item => item.name);
      const missingSources = clubs.filter(item => !item.source).map(item => item.name);
      return {
        cityCount: idfCities.length,
        clubCount: clubs.length,
        duplicateCities,
        missingCities,
        missingProfiles,
        missingSources,
        parisLocalClubs: getAmateurClubPool(locations.find(item => item.city === "Paris")).length,
        fiveYearOldLocalOptions: idfCities.filter(city =>
          city.clubs.some(name => (city.clubDetails?.[name]?.minAge ?? 5) <= 5)
        ).map(city => city.city),
        cityNames: [...directoryNames]
      };
    });
    const parisAgeFive = await page.evaluate(() => {
      const paris = locations.find(item => item.city === "Paris" && item.country === "France");
      return getAmateurClubPool(paris).filter(name => 5 >= (paris.clubDetails?.[name]?.minAge ?? 5));
    });
    if (parisAgeFive.length !== 1 || parisAgeFive[0] !== "Paris Université Club Football") {
      throw new Error("Les clubs parisiens proposés à 5 ans ne correspondent pas aux catégories documentées : " + JSON.stringify(parisAgeFive));
    }
    const marseilleClubAudit = await page.evaluate(() => {
      const city = locations.find(item => item.city === "Marseille" && item.country === "France");
      if (!city) return { count: 0, missing: ["Marseille location missing"], ageFive: [] };
      const missing = city.clubs.filter(name =>
        !city.clubDetails?.[name]?.source ||
        !gameData.clubProfiles?.[name]?.description ||
        !gameData.clubProfiles?.[name]?.source
      );
      return {
        count: city.clubs.length,
        uniqueCount: new Set(city.clubs).size,
        missing,
        ageFive: city.clubs.filter(name => (city.clubDetails?.[name]?.minAge ?? 5) <= 5),
        omSeparated: !city.clubs.includes("Olympique de Marseille") &&
          city.academies?.some(item => item.name === "Olympique de Marseille")
      };
    });
    if (marseilleClubAudit.count < 52 ||
        marseilleClubAudit.uniqueCount !== marseilleClubAudit.count ||
        marseilleClubAudit.missing.length ||
        marseilleClubAudit.ageFive.length !== 8 || !marseilleClubAudit.omSeparated) {
      throw new Error("La base des clubs amateurs marseillais est incomplète ou mal sourcée : " + JSON.stringify(marseilleClubAudit));
    }
    const majorFrenchCityAudit = await page.evaluate(() => {
      const expected = {
        Lyon: 7,
        Lille: 8,
        Bordeaux: 7,
        Rennes: 7,
        Toulouse: 6,
        Strasbourg: 8,
        Nice: 8,
        Nantes: 5,
        Montpellier: 3,
        Grenoble: 3,
        Reims: 4,
        "Saint-Étienne": 7
      };
      return Object.entries(expected).map(([name, minimum]) => {
        const city = locations.find(item => item.city === name && item.country === "France");
        if (!city) return { city: name, count: 0, missing: ["Ville absente"] };
        const names = city.clubs || [];
        const nearby = city.nearbyClubs || [];
        const missing = [
          ...names.filter(club => !city.clubDetails?.[club]?.source ||
            !gameData.clubProfiles?.[club]?.description || !gameData.clubProfiles?.[club]?.source),
          ...nearby.filter(club => !club.source ||
            !gameData.clubProfiles?.[club.name]?.description || !gameData.clubProfiles?.[club.name]?.source)
        ];
        return {
          city: name,
          count: names.length,
          nearby: nearby.length,
          uniqueCount: new Set(names).size,
          missing,
          ageFive: names.filter(club => (city.clubDetails?.[club]?.minAge ?? 5) <= 5),
          academySeparated: (city.academies || []).every(item => !names.includes(item.name))
        };
      });
    });
    const expectedMajorCounts = {
      Lyon: 7, Lille: 8, Bordeaux: 7, Rennes: 7, Toulouse: 6, Strasbourg: 8,
      Nice: 8, Nantes: 5, Montpellier: 3, Grenoble: 3, Reims: 4, "Saint-Étienne": 7
    };
    const failedMajorCities = majorFrenchCityAudit.filter(item =>
      !expectedMajorCounts[item.city] ||
      item.count < expectedMajorCounts[item.city] ||
      item.uniqueCount !== item.count ||
      item.missing.length > 0 ||
      item.academySeparated !== true
    );
    const invalidAgeFiveCities = majorFrenchCityAudit.filter(item =>
      (item.city === "Nice" && item.ageFive.length !== 2) ||
      (["Nantes","Montpellier","Grenoble","Reims","Saint-Étienne"].includes(item.city) && item.ageFive.length !== 0)
    );
    if (failedMajorCities.length || invalidAgeFiveCities.length) {
      throw new Error("La base des grands bassins français est incomplète ou mal sourcée : " +
        JSON.stringify({ failedMajorCities, invalidAgeFiveCities, audit: majorFrenchCityAudit }));
    }
    if (idfClubAudit.cityCount < 38 || idfClubAudit.clubCount < 45 ||
        idfClubAudit.duplicateCities.length || idfClubAudit.missingCities.length || idfClubAudit.missingProfiles.length ||
        idfClubAudit.missingSources.length || idfClubAudit.parisLocalClubs < 5 ||
        idfClubAudit.fiveYearOldLocalOptions.length < 5 ||
        !["Aubervilliers","Bondy","Montfermeil","Evry-Courcouronnes","Grigny","Massy","Linas","Ris-Orangis","Meaux","Melun","Fontainebleau","Moissy-Cramayel","Joinville-le-Pont","Créteil","Fontenay-sous-Bois","Versailles","Plaisir","Deuil-la-Barre","Saint-Ouen-l'Aumône","Moisselles"].every(city => idfClubAudit.cityNames.includes(city))) {
      throw new Error("La base amateur Île-de-France est incomplète ou insuffisamment sourcée : " + JSON.stringify(idfClubAudit));
    }


    const ileDeFranceClubChecks = await page.evaluate(() => {
      const expected = [
        ["Mantes-la-Ville", "FC Mantois 78"],
        ["Torcy", "US Torcy"],
        ["Sarcelles", "AAS Sarcelles"],
        ["Fleury-Mérogis", "FC Fleury 91"],
        ["Villejuif", "US Villejuif"],
        ["Montrouge", "Montrouge FC 92"],
        ["Issy-les-Moulineaux", "FC Issy"],
        ["Nanterre", "ES Nanterre"],
        ["Nanterre", "Nanterre AJSC"],
        ["Sannois", "Entente SSG"],
        ["Vitry-sur-Seine", "CA Vitry"],
        ["Vincennes", "CO Vincennes"],
        ["Le Raincy", "Raincy FA"],
        ["Pierrefitte-sur-Seine", "Pierrefitte Football Club"],
        ["Fontenay-en-Parisis", "Fontenay-en-Parisis FC"],
        ["Villepreux", "Villepreux FC"],
        ["Chessy", "Val d'Europe FC"],
        ["Aubervilliers", "FCM Aubervilliers"],
        ["Bondy", "AS Bondy Football"],
        ["Bondy", "JS Bondy"],
        ["Montfermeil", "FC Montfermeil"],
        ["Massy", "FC Massy 91"],
        ["Massy", "Maccabi Massy"]
      ];
      const cityNames = new Set((cityDirectory.France || []).map(city => city.city));
      const missing = [];
      const results = expected.map(([cityName, clubName]) => {
        const location = locations.find(item => item.city === cityName && item.country === "France");
        const profile = gameData.clubProfiles?.[clubName];
        const clubDetails = location?.clubDetails?.[clubName];
        const ok = cityNames.has(cityName) &&
          Boolean(location?.clubsPrecision === "city") &&
          Boolean(getAmateurClubPool(location).includes(clubName)) &&
          Boolean(profile?.description && profile?.source) &&
          Boolean(clubDetails?.source && clubDetails?.youthCompetition) &&
          typeof clubDetails?.minAge === "number";
        if (!ok) missing.push(cityName + " / " + clubName);
        return { cityName, clubName, minAge: clubDetails?.minAge, ok };
      });
      return { total: results.length, passed: results.filter(item => item.ok).length, missing };
    });
    if (ileDeFranceClubChecks.passed !== ileDeFranceClubChecks.total) {
      throw new Error("La base francilienne contient des villes ou fiches de clubs incomplètes : " + JSON.stringify(ileDeFranceClubChecks));
    }

    const idfAgeCoverage = await page.evaluate(() => {
      const expected = [
        ["Torcy", "US Torcy", 5],
        ["Sarcelles", "AAS Sarcelles", 6],
        ["Fleury-Mérogis", "FC Fleury 91", 6],
        ["Villejuif", "US Villejuif", 6],
        ["Montrouge", "Montrouge FC 92", 6],
        ["Villepreux", "Villepreux FC", 5],
        ["Chessy", "Val d'Europe FC", 5],
        ["Fontenay-en-Parisis", "Fontenay-en-Parisis FC", 5],
        ["Aubervilliers", "FCM Aubervilliers", 5],
        ["Bondy", "AS Bondy Football", 5],
        ["Bondy", "JS Bondy", 5],
        ["Montfermeil", "FC Montfermeil", 11],
        ["Massy", "FC Massy 91", 5],
        ["Massy", "Maccabi Massy", 7]
      ];
      return expected.map(([city, club, age]) => {
        const location = locations.find(item => item.city === city && item.country === "France");
        return { city, club, expectedAge: age, actualAge: location?.clubDetails?.[club]?.minAge };
      });
    });
    if (idfAgeCoverage.some(item => item.actualAge !== item.expectedAge)) {
      throw new Error("Les âges d'accueil des clubs franciliens ne correspondent pas aux catégories documentées : " + JSON.stringify(idfAgeCoverage));
    }
    const idfDistrictCoverage = await page.evaluate(() => {
      const departments = ["Paris", "Seine-et-Marne", "Yvelines", "Essonne", "Hauts-de-Seine", "Seine-Saint-Denis", "Val-de-Marne", "Val-d'Oise"];
      const represented = new Set(locations.filter(item => item.country === "France" && (item.amateurRegion === "Île-de-France" || (item.city === "Paris" && item.region === "Île-de-France"))).map(item => item.city === "Paris" ? "Paris" : item.region));
      return { departments, missing: departments.filter(name => !represented.has(name)) };
    });
    if (idfDistrictCoverage.missing.length) {
      throw new Error("La base ne couvre pas les huit districts franciliens : " + JSON.stringify(idfDistrictCoverage));
    }

    const environmentModel = await page.evaluate(() => ({
      local: getClubDevelopmentEnvironment({ type: "amateur", locationPrecision: "city" }),
      structured: getClubDevelopmentEnvironment({ type: "amateur", academy: true, locationPrecision: "city" }),
      competitive: getClubDevelopmentEnvironment({ type: "amateur", youthCompetition: "Régional U13", locationPrecision: "city" })
    }));
    const specialtyChecks = await page.evaluate(() => ({
      striker: getPositionSpecialty("Attaquant", {finishing:85,positioning:78,composure:70,aerial:68,power:60,control:58,pace:55,acceleration:54}).name,
      winger: getPositionSpecialty("Attaquant", {pace:85,acceleration:82,dribbling:80,technique:75,control:72,passing:65,vision:62,finishing:58}).name,
      playmaker: getPositionSpecialty("Milieu", {vision:86,passing:84,technique:78,control:76,composure:72,dribbling:65,positioning:58}).name,
      ballWinner: getPositionSpecialty("Milieu", {defending:85,stamina:82,positioning:80,power:76,agility:72,passing:62,composure:65,vision:55}).name,
      centreBack: getPositionSpecialty("Défenseur", {defending:86,positioning:84,aerial:82,power:80,composure:70,passing:62,stamina:65,control:58}).name,
      fullBack: getPositionSpecialty("Défenseur", {pace:85,stamina:82,defending:76,acceleration:84,agility:78,passing:72,control:70,vision:62,dribbling:68}).name
    }));
    if (specialtyChecks.striker !== "Buteur" || specialtyChecks.winger !== "Ailier" ||
        specialtyChecks.playmaker !== "Meneur de jeu" || specialtyChecks.ballWinner !== "Milieu récupérateur" ||
        specialtyChecks.centreBack !== "Défenseur central" || specialtyChecks.fullBack !== "Latéral") {
      throw new Error("Les profils spécialisés ne distinguent pas les qualités dominantes : " + JSON.stringify(specialtyChecks));
    }
    const recruitmentScores = await page.evaluate(() => {
      const career = { age: 15, currentClub: { reputation: 35 }, stats: { rating: 58 } };
      return {
        realistic: scoreRecruitmentCandidate(career, { reputation: 43, distanceKm: 8 }, 58),
        distantLeap: scoreRecruitmentCandidate(career, { reputation: 82, distanceKm: 180 }, 58),
        nearbyStep: scoreRecruitmentCandidate(career, { reputation: 43, distanceKm: 2 }, 58)
      };
    });
    const endOfSeasonMarketOptions = await page.evaluate(() => {
      const currentClub = { id:"current-club", name:"Club actuel", country:"France", reputation:30 };
      const trialClub = { id:"trial-club", name:"Club qui invite à un essai", country:"France", contact:true };
      const directClub = { id:"direct-club", name:"Club qui fait une offre directe", country:"France", directOffer:true };
      const loanClub = { id:"loan-club", name:"Club qui propose un prêt", country:"France", loanOffer:true };
      const base = {
        age:16, location:locations[0], currentClub, seasonNumber:2,
        interests:[trialClub,directClub], loanOffers:[loanClub]
      };
      const released = getNextClubOptions({
        ...base, seasons:[{seasonNumber:2,endOfSeasonMarket:{stayAvailable:false}}]
      }).map(club => club.id);
      const retained = getNextClubOptions({
        ...base, seasons:[{seasonNumber:2,endOfSeasonMarket:{stayAvailable:true}}]
      }).map(club => club.id);
      return {released,retained};
    });
    if (endOfSeasonMarketOptions.released.includes("current-club") ||
        !endOfSeasonMarketOptions.released.includes("trial-club") ||
        !endOfSeasonMarketOptions.released.includes("direct-club") ||
        !endOfSeasonMarketOptions.released.includes("loan-club") ||
        !endOfSeasonMarketOptions.retained.includes("current-club")) {
      throw new Error("Le mercato de fin de saison doit respecter la décision de conservation et distinguer essai, offre directe et prêt : " + JSON.stringify(endOfSeasonMarketOptions));
    }

    const englishPyramidChecks = await page.evaluate(() => {
      const currentLeague = gameData.leagueDirectory.Angleterre.find(item => item.tier === 6);
      const base = {
        age:24, location:{city:"Chester",country:"Angleterre",region:"North West"},
        currentClub:{id:"tier-six-club",name:"Chester",country:"Angleterre",city:"Chester",leagueInfo:currentLeague},
        seasonNumber:3, coachTrust:70, talent:70, stats:{rating:72},
        seasons:[{seasonNumber:3,appearances:24,totalTeamMatches:30,starts:20}]
      };
      const candidates = getEnglishPyramidMarketCandidates(base);
      const tiers = [...new Set(candidates.map(club => club.pyramidTargetTier))].sort((a,b)=>a-b);
      const lowLevel = getEnglishPyramidMarketCandidates({...base,stats:{rating:45}});
      const nonEngland = getEnglishPyramidMarketCandidates({...base,location:{city:"Lyon",country:"France"}});
      return {tiers,names:candidates.map(club=>club.name),lowLevelCount:lowLevel.length,nonEnglandCount:nonEngland.length};
    });
    if (!englishPyramidChecks.tiers.includes(5) || !englishPyramidChecks.tiers.includes(4) ||
        englishPyramidChecks.lowLevelCount !== 0 || englishPyramidChecks.nonEnglandCount !== 0) {
      throw new Error("La progression anglaise doit ouvrir les paliers accessibles selon le niveau réel : " + JSON.stringify(englishPyramidChecks));
    }

    const narrativeChecks = await page.evaluate(() => {
      const scene = career => buildSeasonChapterScene(career);
      const base = {
        age: 16, seasonNumber: 3, player: { firstName: "Test" },
        currentClub: { name: "Club actuel", type: "amateur" },
        seasons: [{ seasonNumber: 2, appearances: 3, totalTeamMatches: 24, starts: 1, rating: 48 }],
        clubHistory: []
      };
      const lowMinutes = scene(base);
      const injury = scene({ ...base, seasons: [{ seasonNumber: 2, appearances: 8, totalTeamMatches: 24, starts: 4, rating: 56, injury: { weeks: 7 } }] });
      const newClub = scene({ ...base, clubHistory: [{ age: 16, club: "Ancien club", nextClub: "Club actuel" }] });
      const steady = scene({ ...base, seasons: [{ seasonNumber: 2, appearances: 16, totalTeamMatches: 24, starts: 12, rating: 67 }] });
      const coachTrust = scene({ ...base, seasons: [{ seasonNumber: 2, appearances: 12, totalTeamMatches: 24, starts: 8, rating: 60, coachTrustChange: 7 }] });
      const teammateLink = scene({ ...base, seasons: [{ seasonNumber: 2, appearances: 12, totalTeamMatches: 24, starts: 8, rating: 60, assists: 4 }] });
      const previousChoice = scene({ ...base, seasons: [{ seasonNumber: 2, appearances: 10, totalTeamMatches: 24, starts: 5, rating: 55, decisions: ["Jouer plus juste avec mes partenaires"] }] });
      const thirdSeasonAtClub = scene({
        ...base, seasonNumber: 4,
        seasons: [
          { seasonNumber: 1, clubId: "club-1", clubName: "Club actuel", appearances: 10, totalTeamMatches: 24, starts: 5, rating: 55, clubTenure: 1 },
          { seasonNumber: 2, clubId: "club-1", clubName: "Club actuel", appearances: 12, totalTeamMatches: 24, starts: 6, rating: 58, clubTenure: 2 },
          { seasonNumber: 3, clubId: "club-1", clubName: "Club actuel", appearances: 15, totalTeamMatches: 24, starts: 9, rating: 62, clubTenure: 3 }
        ]
      });
      return {
        lowMinutes: lowMinutes.lines.some(line => line.line.includes("3 match(s) sur 24")),
        injury: injury.lines.some(line => line.line.includes("7 semaines")),
        newClub: newClub.lines.some(line => line.line.includes("Tu viens d'arriver à Club actuel")),
        steady: steady.lines.some(line => line.line.includes("16 des 24 matches")),
        coachTrust: coachTrust.lines.some(line => line.line.includes("gagné 7 points de confiance")),
        teammateLink: teammateLink.lines.some(line => line.line.includes("4 passes décisives")),
        previousChoice: previousChoice.lines.some(line => line.line.includes("Jouer plus juste avec mes partenaires")),
        thirdSeasonAtClub: thirdSeasonAtClub.lines.some(line => line.line.includes("Tu entames ta quatrième saison ici")),
        distinctIds: new Set([lowMinutes.id, injury.id, newClub.id, steady.id, coachTrust.id, teammateLink.id, previousChoice.id, thirdSeasonAtClub.id]).size
      };
    });
    if (!narrativeChecks.lowMinutes || !narrativeChecks.injury ||
        !narrativeChecks.newClub || !narrativeChecks.steady ||
        !narrativeChecks.coachTrust || !narrativeChecks.teammateLink ||
        !narrativeChecks.previousChoice || !narrativeChecks.thirdSeasonAtClub || narrativeChecks.distinctIds !== 8) {
      throw new Error("Les scènes narratives ne suivent pas correctement les faits de carrière : " + JSON.stringify(narrativeChecks));
    }
    const pathwayChecks = await page.evaluate(() => {
      const assess = (career, season) => getCareerPathAssessment(career, season).label;
      return {
        academyLowMinutes: assess(
          { age: 15, academy: true, currentClub: { academy: true } },
          { age: 15, appearances: 2, totalTeamMatches: 24, starts: 1, rating: 58 }
        ),
        professionalLowMinutes: assess(
          { age: 19, professional: true, currentClub: { type: "professional" } },
          { age: 19, appearances: 3, totalTeamMatches: 30, starts: 1, rating: 61 }
        ),
        amateurRegular: assess(
          { age: 12, currentClub: { type: "amateur" } },
          { age: 12, appearances: 19, totalTeamMatches: 24, starts: 15, rating: 68 }
        ),
        injuryRecovery: assess(
          { age: 16, currentClub: { type: "amateur" } },
          { age: 16, appearances: 8, totalTeamMatches: 24, starts: 5, rating: 60, injury: { weeks: 8 } }
        )
      };
    });
    if (pathwayChecks.academyLowMinutes !== "Place à consolider en formation" ||
        pathwayChecks.professionalLowMinutes !== "Temps de jeu à retrouver" ||
        pathwayChecks.amateurRegular !== "S'impose dans son équipe" ||
        pathwayChecks.injuryRecovery !== "Reprise à gérer après blessure") {
      throw new Error("Les trajectoires de formation ne distinguent pas correctement les situations sportives : " + JSON.stringify(pathwayChecks));
    }
    const squadRoleChecks = await page.evaluate(() => ({
      undisputed: getSquadRoleFromStats(23, 20, 24),
      regular: getSquadRoleFromStats(20, 14, 24),
      rotation: getSquadRoleFromStats(12, 5, 24),
      substitute: getSquadRoleFromStats(3, 0, 24),
      currentClubOnly: getCurrentSquadRole({
        currentClub: { id: "club-b", name: "Club B" },
        seasons: [
          { clubId: "club-a", clubName: "Club A", appearances: 22, starts: 20, totalTeamMatches: 24 },
          { clubId: "club-b", clubName: "Club B", appearances: 12, starts: 5, totalTeamMatches: 24 }
        ]
      })
    }));
    if (squadRoleChecks.undisputed !== "Titulaire indiscutable" ||
        squadRoleChecks.regular !== "Titulaire régulier" ||
        squadRoleChecks.rotation !== "Rotation" ||
        squadRoleChecks.substitute !== "Remplaçant" ||
        squadRoleChecks.currentClubOnly !== "Rotation") {
      throw new Error("Le rôle actuel doit refléter les titularisations et le temps de jeu du club actuel : " + JSON.stringify(squadRoleChecks));
    }

    const ageRelatedDeclineChecks = await page.evaluate(() => {
      const young = calculateAgeRelatedDecline({ age: 22, position: "Attaquant", appearances: 24, totalMatches: 24 });
      const veteran = calculateAgeRelatedDecline({ age: 34, position: "Attaquant", appearances: 24, totalMatches: 24 });
      const lowExposure = calculateAgeRelatedDecline({ age: 34, position: "Attaquant", appearances: 6, totalMatches: 24 });
      const older = calculateAgeRelatedDecline({ age: 37, position: "Attaquant", appearances: 24, totalMatches: 24 });
      const goalkeeper = calculateAgeRelatedDecline({ age: 35, position: "Gardien", appearances: 24, totalMatches: 24 });
      return { young, veteran, lowExposure, older, goalkeeper };
    });
    if (Object.keys(ageRelatedDeclineChecks.young).length !== 0 ||
        !(ageRelatedDeclineChecks.veteran.pace > 0) ||
        !(ageRelatedDeclineChecks.older.pace > ageRelatedDeclineChecks.veteran.pace) ||
        !(ageRelatedDeclineChecks.lowExposure.pace < ageRelatedDeclineChecks.veteran.pace) ||
        ageRelatedDeclineChecks.goalkeeper.reflexes <= 0 ||
        ageRelatedDeclineChecks.goalkeeper.pace !== undefined) {
      throw new Error("Le déclin physique doit être progressif, dépendre de l'exposition et respecter le poste : " + JSON.stringify(ageRelatedDeclineChecks));
    }

    const injuryRiskChecks = await page.evaluate(() => ({
      noExposure: calculateSeasonInjuryRisk({ age: 20, appearances: 0, totalMatches: 24 }),
      lowExposure: calculateSeasonInjuryRisk({ age: 20, appearances: 5, totalMatches: 24 }),
      highExposure: calculateSeasonInjuryRisk({ age: 20, appearances: 22, totalMatches: 24 }),
      fatigued: calculateSeasonInjuryRisk({ age: 20, appearances: 22, totalMatches: 24, fatigue: 8 }),
      recovered: calculateSeasonInjuryRisk({ age: 20, appearances: 22, totalMatches: 24, recovery: 8 }),
      recentInjury: calculateSeasonInjuryRisk({ age: 20, appearances: 22, totalMatches: 24, injuryHistory: [{ age: 19, weeks: 8 }] })
    }));
    if (injuryRiskChecks.noExposure !== 0 ||
        !(injuryRiskChecks.lowExposure > injuryRiskChecks.noExposure) ||
        !(injuryRiskChecks.highExposure > injuryRiskChecks.lowExposure) ||
        !(injuryRiskChecks.fatigued > injuryRiskChecks.highExposure) ||
        !(injuryRiskChecks.recovered < injuryRiskChecks.highExposure) ||
        !(injuryRiskChecks.recentInjury > injuryRiskChecks.highExposure) ||
        injuryRiskChecks.recentInjury > 0.10) {
      throw new Error("Le risque de blessure doit suivre l'exposition, la fatigue, la récupération et les antécédents : " + JSON.stringify(injuryRiskChecks));
    }

    if (!(recruitmentScores.realistic > recruitmentScores.distantLeap) ||
        !(recruitmentScores.nearbyStep > recruitmentScores.realistic)) {
      throw new Error("Le classement des sollicitations ne privilégie pas un palier sportif et géographique cohérent.");
    }
    if (!(environmentModel.structured.growth > environmentModel.local.growth) ||
        !(environmentModel.structured.selection < environmentModel.local.selection) ||
        !(environmentModel.structured.exposure > environmentModel.local.exposure) ||
        !(environmentModel.competitive.growth > environmentModel.local.growth)) {
      throw new Error("Les environnements de club ne produisent pas de conséquences sportives distinctes.");
    }

    // Recharge l'application après les audits pour repartir de son écran initial.
    await page.reload({ waitUntil: "networkidle" });
    await page.locator('[data-action="create"]').waitFor({ state: "visible" });
    await page.locator('[data-action="create"]').click();
    await page.locator('[data-location-kind="city"]').click();
    for (const country of ["France", "Angleterre", "Italie", "Espagne", "Allemagne"]) {
      await page.locator("#city-country").selectOption(country);
      if (await page.locator("#start-city option").count() < 1) {
        throw new Error("Aucune ville sélectionnable pour " + country);
      }
    }
    await page.locator('[data-location-kind="city"]').click();
    await page.locator("#city-country").selectOption("France");
    await page.locator("#start-city").selectOption("Nice");
    await page.locator("#firstName").fill("Test");
    await page.locator("#lastName").fill("Navigateur");
    await page.locator("#startAge").fill("5");
    await page.locator("[data-quality]").nth(0).click();
    await page.locator("[data-quality]").nth(1).click();
    await page.getByRole("button", { name: "Générer mon départ" }).click();
    await page.getByText("Test Navigateur", { exact: true }).waitFor();
    if (!(await page.getByText(/vit à Nice/).count())) throw new Error("La scène de départ ne cite pas la ville de résidence choisie.");
    await page.getByRole("button", { name: "Voir les clubs" }).click();

    const clubs = page.locator(".club-button");
    await clubs.first().waitFor();
    if (await clubs.count() !== 4) throw new Error("Le départ à Nice doit présenter quatre choix de clubs distincts ; reçus : " + await clubs.count());
    const firstClubSummary = (await clubs.first().locator(".first-club-summary").innerText()).trim();
    const firstClubContext = (await clubs.first().locator(".first-club-context").innerText()).trim();
    if (!firstClubSummary.includes(" : ") || firstClubSummary.length > 100 || !firstClubContext ||
        await clubs.first().locator(".club-meta, .club-profile:not(.first-club-summary), .level").count()) {
      throw new Error("Le premier choix doit garder un intitulé concis et afficher un contexte distinct. Reçu : " + firstClubSummary + " / " + firstClubContext);
    }
    await clubs.first().click();
    await page.locator(".career-details summary").click();
    const attributePanel = await page.locator(".attribute-panel").innerText();
    const displayedPosition = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem("football-career-v1"));
      return saved?.careers?.[0]?.player?.position || "Milieu";
    });
    const expectedAttributes = displayedPosition === "Gardien"
      ? ["Réflexes", "Prises de balle", "Détente et plongeons", "Placement", "Commandement", "Jeu au pied", "Agilité", "Sang-froid", "Relance", "Lecture du jeu", "Puissance", "Endurance"]
      : ["Vitesse", "Endurance", "Puissance", "Contrôle de balle", "Technique", "Qualité de passe", "Vision du jeu", "Finition", "Défense", "Accélération", "Agilité", "Dribble", "Jeu aérien", "Placement", "Sang-froid"];
    for (const label of expectedAttributes) {
      if (!attributePanel.includes(label) || !attributePanel.includes("/20")) {
        throw new Error("La fiche joueur ne présente pas correctement la compétence " + label + " pour le poste " + displayedPosition);
      }
    }
    if (!attributePanel.includes("Atouts de départ") ||
        (displayedPosition !== "Gardien" && !attributePanel.includes("Style de jeu")) ||
        !attributePanel.includes("Atout principal :") ||
        !attributePanel.includes("Rapide") ||
        !attributePanel.includes("Explosif")) {
      throw new Error("La fiche compétences doit identifier clairement les atouts choisis et leurs notes principales : " + attributePanel);
    }
    const scaleCheck = await page.evaluate(() => getAttributeRatings({
      player: { attributes: { pace: 15, stamina: 45, power: 99, control: 35, technique: 50, passing: 20, vision: 45, finishing: 10, defending: 75 } }
    }).map(item => ({ key: item.key, value: item.value })));
    if (scaleCheck.find(item => item.key === "pace")?.value !== 3 ||
        scaleCheck.find(item => item.key === "vision")?.value !== 9 ||
        Math.abs(Number(scaleCheck.find(item => item.key === "power")?.value) - 19.8) > 0.001) {
      throw new Error("La conversion des attributs sur 20 est incorrecte : " + JSON.stringify(scaleCheck));
    }
    const startingStrengths = await page.evaluate(() => {
      const primaryKeys = {
        "Rapide":"pace","Explosif":"acceleration","Endurant":"stamina","Puissant":"power",
        "Agile":"agility","Technique":"technique","Dribbleur":"dribbling",
        "Qualité de passe":"passing","Vision du jeu":"vision","Finition":"finishing",
        "Sens du placement":"positioning","Jeu de tête":"aerial","Ambidextre":"passing",
        "Sang-froid":"composure","Intelligent":"vision","Vif d'esprit":"agility",
        "Observateur":"positioning","Leadership":"command","Polyvalent":"control"
      };
      const baseline = buildInitialAttributes({ talent: 50, player: { position: "Milieu", qualities: [] } });
      const checks = Object.entries(primaryKeys).map(([quality, key]) => {
        const withQuality = buildInitialAttributes({ talent: 50, player: { position: "Milieu", qualities: [quality] } });
        const basePotential = getAttributePotential({ talent: 50, player: { qualities: [] } }, key);
        const chosenPotential = getAttributePotential({ talent: 50, player: { qualities: [quality] } }, key);
        return {
          quality, key,
          gainOn20: (withQuality[key] - baseline[key]) / 5,
          potentialGainOn20: (chosenPotential - basePotential) / 5
        };
      });
      const profile = {
        talent: 50,
        player: { position: "Milieu", qualities: ["Rapide", "Dribbleur"], attributes: null }
      };
      profile.player.attributes = buildInitialAttributes(profile);
      const ratings = getAttributeRatings(profile);
      const goalkeeperProfile = {
        talent: 50,
        player: { position: "Gardien", qualities: ["Rapide", "Explosif"], attributes: null }
      };
      goalkeeperProfile.player.attributes = buildInitialAttributes(goalkeeperProfile);
      const goalkeeperRatings = getAttributeRatings(goalkeeperProfile);
      const neutralAttacker = { pace: 40, acceleration: 40, dribbling: 40, agility: 40, finishing: 40, control: 40, technique: 40, passing: 40, vision: 40, positioning: 40, composure: 40, power: 40, aerial: 40, defending: 40 };
      const boostedAttacker = buildInitialAttributes({ talent: 50, player: { position: "Attaquant", qualities: ["Rapide", "Dribbleur"] } });
      return {
        checks,
        selectedRows: ratings.filter(item => item.chosenBy.length > 0).map(item => item.key),
        pace: ratings.find(item => item.key === "pace"),
        dribbling: ratings.find(item => item.key === "dribbling"),
        goalkeeperPace: goalkeeperRatings.find(item => item.key === "pace"),
        goalkeeperAcceleration: goalkeeperRatings.find(item => item.key === "acceleration"),
        neutralStyle: getPositionSpecialty("Attaquant", neutralAttacker)?.name,
        boostedStyle: getPositionSpecialty("Attaquant", boostedAttacker)?.name,
        styleDescription: getPositionStyleDescription(getPositionSpecialty("Attaquant", boostedAttacker)?.name),
        neutralFit: getPositionSkillFit("Attaquant", neutralAttacker),
        boostedFit: getPositionSkillFit("Attaquant", boostedAttacker),
        neutralPerformance: getAttributePerformanceFactors(neutralAttacker),
        boostedPerformance: getAttributePerformanceFactors(boostedAttacker)
      };
    });
    const weakStartingAtouts = startingStrengths.checks.filter(item => item.gainOn20 < 3.8 || item.potentialGainOn20 < 0.9);
    if (weakStartingAtouts.length ||
        !startingStrengths.selectedRows.includes("pace") ||
        !startingStrengths.selectedRows.includes("dribbling") ||
        !startingStrengths.pace.chosenBy.includes("Rapide") ||
        !startingStrengths.pace.primaryFor.includes("Rapide") ||
        !startingStrengths.dribbling.chosenBy.includes("Dribbleur") ||
        !startingStrengths.dribbling.primaryFor.includes("Dribbleur") ||
        !startingStrengths.goalkeeperPace?.primaryFor.includes("Rapide") ||
        !startingStrengths.goalkeeperAcceleration?.primaryFor.includes("Explosif") ||
        startingStrengths.boostedPerformance.pace <= startingStrengths.neutralPerformance.pace ||
        startingStrengths.boostedPerformance.dribbling <= startingStrengths.neutralPerformance.dribbling ||
        startingStrengths.boostedFit <= startingStrengths.neutralFit ||
        startingStrengths.boostedStyle !== "Ailier" ||
        !startingStrengths.styleDescription.includes("Provoque en un contre un")) {
      throw new Error("Chaque atout choisi doit créer une différence visible d'au moins 2,4/20 et être identifié dans la fiche compétences : " + JSON.stringify(startingStrengths));
    }
    const careerSimulationDepth = await page.evaluate(() => {
      const career = { age: 8, talent: 52, player: { position: 'Attaquant', attributes: { control: 42, technique: 40, dribbling: 38, vision: 44, passing: 41, positioning: 39, composure: 43 } } };
      const season = { age: 8, position: 'Attaquant', rating: 56, appearances: 14, totalTeamMatches: 18, goals: 17, assists: 7 };
      const rivals = simulateCareerRivals(career, season);
      const assessment = evaluateScoutingProfile(career, season);
      const scoutingPanel = renderScoutingReport({ scoutingAssessment: assessment, appearances: 18, totalTeamMatches: 22, starts: 11, goals: 17, assists: 7 });
      const statPanel = renderSeasonStatDetail({appearances:14,starts:9,totalTeamMatches:18,goals:17,assists:7,expectedGoals:13.4,expectedAssists:6.2,scoringInfluence:{goalFactor:1.08,assistFactor:1.06,goalFocus:{finishing:1,positioning:.5},assistFocus:{passing:1,vision:.5}}});
      const progressionPanel = renderSeasonProgressionDetail({attributesBefore:{control:40,technique:40,dribbling:40,vision:40,passing:40,positioning:40,composure:40},attributesAfter:{control:45,technique:40,dribbling:40,vision:40,passing:40,positioning:40,composure:40},playerReadiness:{technical:42,decisions:40,tactical:40}}, career);
      const comparisonCareer = {seasons:[{seasonNumber:1,appearances:10,starts:5,goals:4,assists:2,rating:6.5,attributesAfter:{control:40,technique:40,dribbling:40,vision:40,passing:40,positioning:40,composure:40}}]};
      const comparisonPanel = renderSeasonToSeasonComparison({seasonNumber:2,appearances:14,starts:9,goals:7,assists:4,rating:7.1,attributesAfter:{control:45,technique:40,dribbling:40,vision:40,passing:40,positioning:40,composure:40}}, comparisonCareer);
      const decisionImpactPanel = renderSeasonDecisionImpact({
        decisionChoices:[
          {index:0,title:"Travail technique",choice:"Améliorer mon contrôle",skills:{control:1,dribbling:.5}},
          {index:1,title:"Confiance",choice:"Mieux réagir après une erreur",skills:{composure:.4}}
        ],
        attributesBefore:{control:40,dribbling:40,composure:40},
        attributesAfter:{control:45,dribbling:40,composure:42}
      });
      const rendered = renderRivalComparison({ rivalSnapshots: rivals });
      const secondSeason = simulateCareerRivals(career, { ...season, age: 9, goals: 8, assists: 5 });
      const englishCareer = { age: 9, talent: 48, location: { country: 'Angleterre' }, player: { position: 'Milieu' } };
      const englishRivals = ensureCareerRivals(englishCareer);
      const olderCareer = { age: 16, talent: 48, player: { position: 'Milieu' } };
      const olderRivals = simulateCareerRivals(olderCareer, { age: 16, totalTeamMatches: 20 });
      const weakTechnicalCareer = { age: 15, coachTrust: 48, player: { position: 'Attaquant', attributes: { control: 30, technique: 32, dribbling: 28, vision: 31, passing: 30, positioning: 35, composure: 32, acceleration: 40 } } };
      const prolificSeason = { age: 15, position: 'Attaquant', rating: 54, appearances: 18, totalTeamMatches: 22, goals: 17, assists: 7 };
      const weakTechnicalAssessment = evaluateScoutingProfile(weakTechnicalCareer, prolificSeason);
      const strongTechnicalCareer = { age: 15, coachTrust: 75, player: { position: 'Attaquant', attributes: { control: 72, technique: 74, dribbling: 70, vision: 68, passing: 66, positioning: 70, composure: 72, acceleration: 70 } } };
      const strongAssessment = evaluateScoutingProfile(strongTechnicalCareer, prolificSeason);
      const rivalryCareer = { age: 12, talent: 55, stats: { rating: 35 }, player: { position: 'Milieu' } };
      const rivalryEffect = getRivalCompetitionEffect(rivalryCareer);
      const strongRivalryCareer = { age: 12, talent: 55, stats: { rating: 75 }, player: { position: 'Milieu' } };
      const strongRivalryEffect = getRivalCompetitionEffect(strongRivalryCareer);
      const weakReadiness = getPlayerReadinessProfile(weakTechnicalCareer);
      const readinessPanel = renderPlayerReadinessPanel(weakReadiness);
      const weakCoachFeedback = evaluateCoachFeedback(weakTechnicalCareer, { ...prolificSeason, starts: 5 });
      const strongCoachFeedback = evaluateCoachFeedback(strongTechnicalCareer, { ...prolificSeason, starts: 14 });
      const coachFeedbackPanel = renderCoachFeedbackPanel(weakCoachFeedback);
      const strongReadiness = getPlayerReadinessProfile(strongTechnicalCareer);
      return { rivals, assessment, rendered, decisionImpactPanel, persistentCount: career.rivals.length, historyLengths: career.rivals.map(r => r.seasons.length), secondSeason, englishNames: englishRivals.map(r => r.firstName + ' ' + r.lastName), olderGrowth: olderCareer.rivals[0].level - (48 + 5), weakTechnicalAssessment, strongAssessment, scoutingPanel, rivalryEffect, strongRivalryEffect, weakReadiness, strongReadiness, readinessPanel, weakCoachFeedback, strongCoachFeedback, coachFeedbackPanel, statPanel, progressionPanel, comparisonPanel };
    });
    if (!careerSimulationDepth.scoutingPanel.includes('Ton rapport de détection') || !careerSimulationDepth.scoutingPanel.includes('Compréhension tactique') || !careerSimulationDepth.scoutingPanel.includes('Attitude et fiabilité') || !careerSimulationDepth.scoutingPanel.includes('Ce que cela change concrètement') || !careerSimulationDepth.scoutingPanel.includes('17 buts') || !careerSimulationDepth.scoutingPanel.includes('ne compense pas automatiquement')) {
      throw new Error("Le rapport de détection visible doit détailler les cinq dimensions du joueur.");
    }
    if (careerSimulationDepth.rivals.length !== 5 || careerSimulationDepth.persistentCount !== 5 ||
        careerSimulationDepth.historyLengths.length !== 5 || careerSimulationDepth.historyLengths.some(length => length !== 2) ||
        !careerSimulationDepth.rendered.includes('Adam Nielsen') || !careerSimulationDepth.rendered.includes('Emil Larsen') ||
        !['Profil convaincant', 'À suivre', 'Encore irrégulier', 'Niveau insuffisant pour cette détection'].includes(careerSimulationDepth.assessment.verdict) ||
        careerSimulationDepth.secondSeason.length !== 5 ||
        !careerSimulationDepth.englishNames.includes('Ethan Walker') ||
        careerSimulationDepth.olderGrowth > 1.5 ||
        careerSimulationDepth.weakTechnicalAssessment.score >= careerSimulationDepth.strongAssessment.score ||
        !careerSimulationDepth.weakTechnicalAssessment.concerns.includes('maîtrise technique') ||
        careerSimulationDepth.rivalryEffect.selectionPenalty <= careerSimulationDepth.strongRivalryEffect.selectionPenalty ||
        careerSimulationDepth.weakReadiness.overall >= careerSimulationDepth.strongReadiness.overall ||
        careerSimulationDepth.weakReadiness.selectionAdjustment >= careerSimulationDepth.strongReadiness.selectionAdjustment ||
        careerSimulationDepth.weakReadiness.selectionAdjustment > -0.06 ||
        !careerSimulationDepth.readinessPanel.includes('Effet sur ta sélection') ||
        !careerSimulationDepth.readinessPanel.includes('convocations ou des titularisations') ||
        careerSimulationDepth.weakCoachFeedback.trustDelta >= careerSimulationDepth.strongCoachFeedback.trustDelta ||
        !careerSimulationDepth.coachFeedbackPanel.includes('Le regard de ton entraîneur') ||
        !careerSimulationDepth.coachFeedbackPanel.includes('Axe prioritaire') ||
        !careerSimulationDepth.coachFeedbackPanel.includes('influencera tes chances de sélection') ||
        !careerSimulationDepth.weakReadiness.concerns.includes('maîtrise technique') ||
        !careerSimulationDepth.statPanel.includes('Lecture des statistiques') ||
        !careerSimulationDepth.statPanel.includes('78%') ||
        !careerSimulationDepth.statPanel.includes('13.4 attendu(s)') ||
        !careerSimulationDepth.statPanel.includes('+8% sur les chances de but') ||
        !careerSimulationDepth.statPanel.includes('+6% sur les chances de passe décisive') ||
        !careerSimulationDepth.progressionPanel.includes('Progression du joueur') ||
        !careerSimulationDepth.progressionPanel.includes('+1/20') ||
        !careerSimulationDepth.comparisonPanel.includes('Comparaison avec la saison précédente') ||
        !careerSimulationDepth.comparisonPanel.includes('+3') ||
        !careerSimulationDepth.decisionImpactPanel.includes('Effet de tes choix') ||
        !careerSimulationDepth.decisionImpactPanel.includes('Améliorer mon contrôle') ||
        !careerSimulationDepth.decisionImpactPanel.includes('Mieux réagir après une erreur') ||
        careerSimulationDepth.decisionImpactPanel.includes('Axes :')) {
      throw new Error('La concurrence doit persister entre les saisons et les recruteurs doivent évaluer technique, décisions et régularité : ' + JSON.stringify(careerSimulationDepth));
    }
    const academyHistoryCheck = await page.evaluate(() => {
      const career = { age: 12, recruitmentHistory: [] };
      const academy = { id: 'academy-test', name: 'Centre de formation test', academy: true, recruitmentType: 'training-center', scoutingScore: 61 };
      recordRecruitmentHistory(career, academy, 'invited', { scoutingScore: 61 });
      const blockedAt13 = hasRecentAcademyContact(career, academy.name, 13);
      const availableAt14 = hasRecentAcademyContact(career, academy.name, 14);
      recordRecruitmentHistory(career, academy, 'refused', { scoutingScore: 61, reason: 'Essai non concluant' });
      return { length: career.recruitmentHistory.length, blockedAt13, availableAt14, storedResult: career.recruitmentHistory[1].result, storedReason: career.recruitmentHistory[1].reason };
    });
    if (academyHistoryCheck.length !== 2 || !academyHistoryCheck.blockedAt13 || academyHistoryCheck.availableAt14 ||
        academyHistoryCheck.storedResult !== 'refused' || academyHistoryCheck.storedReason !== 'Essai non concluant') {
      throw new Error('Les invitations et résultats de détection doivent être historisés avec un délai de recontact : ' + JSON.stringify(academyHistoryCheck));
    }
    const recruitmentHistoryRendering = await page.evaluate(() => {
      const career = { age: 14, recruitmentHistory: [
        { clubName: 'Centre A', age: 12, result: 'invited' },
        { clubName: 'Centre B', age: 13, result: 'refused', reason: 'Essai non concluant' }
      ] };
      return renderRecruitmentHistory(career);
    });
    if (!recruitmentHistoryRendering.includes('Centre B') || !recruitmentHistoryRendering.includes('Essai non concluant') ||
        !recruitmentHistoryRendering.includes('Centre A')) {
      throw new Error('L’historique des détections doit être visible dans le bilan : ' + recruitmentHistoryRendering);
    }
    const matchExperienceModel = await page.evaluate(() => {
      const base = { player: { position: "Attaquant" } };
      return {
        noMatches: getMatchExperienceLearning(base, 0, 0, 22, 65, 12),
        limited: getMatchExperienceLearning(base, 5, 1, 22, 65, 12),
        regular: getMatchExperienceLearning(base, 18, 12, 22, 65, 12),
        mostlyStarts: getMatchExperienceLearning(base, 12, 12, 22, 65, 12),
        mostlySubstitutions: getMatchExperienceLearning(base, 12, 2, 22, 65, 12),
        poorRating: getMatchExperienceLearning(base, 12, 8, 22, 35, 12),
        strongRating: getMatchExperienceLearning(base, 12, 8, 22, 78, 12),
        midfielder: getMatchExperienceLearning({ player: { position: "Milieu" } }, 18, 12, 22, 65, 12)
      };
    });
    if (Object.keys(matchExperienceModel.noMatches).length !== 0 ||
        !(matchExperienceModel.regular.finishing > matchExperienceModel.limited.finishing) ||
        !(matchExperienceModel.mostlyStarts.finishing > matchExperienceModel.mostlySubstitutions.finishing) ||
        !(matchExperienceModel.strongRating.finishing > matchExperienceModel.poorRating.finishing) ||
        !Object.prototype.hasOwnProperty.call(matchExperienceModel.midfielder, "passing") ||
        Object.prototype.hasOwnProperty.call(matchExperienceModel.midfielder, "finishing")) {
      throw new Error("L'apprentissage par le temps de jeu est incohérent : " + JSON.stringify(matchExperienceModel));
    }
    const progressionModel = await page.evaluate(() => {
      const lowTalent = { talent: 20, player: { attributes: { pace: 40 }, qualities: [] } };
      const highTalent = { talent: 80, player: { attributes: { pace: 40 }, qualities: [] } };
      const fastProfile = { talent: 50, player: { attributes: { pace: 40 }, qualities: ["Rapide", "Explosif"] } };
      const capped = { talent: 50, player: { attributes: { pace: 40 }, attributePotential: { pace: 41 }, qualities: [] } };
      const neutral = { player: { position: "Attaquant", attributes: { finishing: 50, pace: 50, control: 50, technique: 50, vision: 50, power: 50, passing: 50 } } };
      const strongerFinisher = { player: { position: "Attaquant", attributes: { finishing: 90, pace: 50, control: 50, technique: 50, vision: 50, power: 50, passing: 50 } } };
      return {
        lowCeiling: getAttributePotential(lowTalent, "pace"),
        highCeiling: getAttributePotential(highTalent, "pace"),
        fastCeiling: getAttributePotential(fastProfile, "pace"),
        baseCeiling: getAttributePotential({ talent: 50, player: { attributes: { pace: 40 }, qualities: [] } }, "pace"),
        migratedStrengthCeiling: getAttributePotential({ talent: 50, player: { attributes: { pace: 40 }, qualities: ["Rapide"], attributePotential: { pace: 69 } } }, "pace"),
        cappedGain: calculateAttributeProgression(capped, "pace", 10, 12).gain,
        remaining: calculateAttributeProgression(capped, "pace", 10, 12).remaining,
        nearCeilingGain: calculateAttributeProgression(capped, "pace", 10, 12).gain,
        farFromCeilingGain: calculateAttributeProgression({
          talent: 50, player: { attributes: { pace: 40 }, qualities: [], attributePotential: { pace: 80 } }
        }, "pace", 10, 12).gain,
        weakSkillPriority: getAttributeTrainingPriority({ player: { position: "Attaquant", attributes: { finishing: 30, pace: 70, control: 50, technique: 50, vision: 50, power: 50, passing: 50, acceleration: 50, dribbling: 50, composure: 50, aerial: 50, positioning: 50 } } }, "finishing"),
        strongSkillPriority: getAttributeTrainingPriority({ player: { position: "Attaquant", attributes: { finishing: 30, pace: 70, control: 50, technique: 50, vision: 50, power: 50, passing: 50, acceleration: 50, dribbling: 50, composure: 50, aerial: 50, positioning: 50 } } }, "pace"),
        neutralOverall: getPositionOverall(neutral),
        attackerOverall: getPositionOverall(strongerFinisher),
        goalkeeperOverall: getPositionOverall({ player: { position: "Gardien", attributes: { reflexes: 50, handling: 50, diving: 50, positioning: 50, command: 50, kicking: 50 } } })
      };
    });
    if (!(progressionModel.highCeiling > progressionModel.lowCeiling) ||
        !(progressionModel.fastCeiling > progressionModel.baseCeiling) ||
        progressionModel.migratedStrengthCeiling !== 72 ||
        !(progressionModel.cappedGain > 0 && progressionModel.cappedGain <= progressionModel.remaining) ||
        !(progressionModel.farFromCeilingGain > progressionModel.nearCeilingGain) ||
        !(progressionModel.weakSkillPriority > progressionModel.strongSkillPriority) ||
        progressionModel.weakSkillPriority > 1.10 || progressionModel.weakSkillPriority < 0.90 ||
        progressionModel.remaining !== 1 ||
        !(progressionModel.attackerOverall > progressionModel.neutralOverall) ||
        !(progressionModel.goalkeeperOverall > 0)) {
      throw new Error("Le modèle de potentiel, de plafond individuel ou de pondération par poste est incohérent : " + JSON.stringify(progressionModel));
    }
    const attributeReview = await page.locator(".attribute-panel").innerText();
    if (!attributeReview.includes("Marge de progression") ||
        !(attributeReview.includes("Indice lié au poste") || attributeReview.includes("Évaluation spécifique du gardien"))) {
      throw new Error("La fiche joueur ne présente pas les marges de progression et l'indice lié au poste.");
    }
    const startingProfileCheck = await page.evaluate(() => {
      const profile = buildInitialAttributes({
        talent: 50,
        player: { position: "Milieu", qualities: ["Rapide", "Explosif"] }
      });
      return profile;
    });
    if (!(startingProfileCheck.pace >= startingProfileCheck.passing + 8)) {
      throw new Error("Les atouts initiaux ne créent pas un profil de compétences différencié : " + JSON.stringify(startingProfileCheck));
    }
    const expandedAttributes = await page.evaluate(() => {
      const keys = ["control", "technique", "passing", "pace", "power", "stamina", "finishing", "defending", "vision", "acceleration", "agility", "dribbling", "aerial", "positioning", "composure", "reflexes", "handling", "diving", "kicking", "command"];
      const player = {
        talent: 55,
        player: { position: "Attaquant", qualities: ["Rapide", "Explosif", "Dribbleur", "Sang-froid"] }
      };
      const initial = buildInitialAttributes(player);
      player.player.attributes = { ...initial };
      const ratings = getAttributeRatings(player);
      return {
        keysPresent: keys.every(key => typeof initial[key] === "number" && typeof getAttributePotential(player, key) === "number"),
        count: ratings.length,
        dribble: ratings.find(item => item.key === "dribbling")?.value,
        acceleration: ratings.find(item => item.key === "acceleration")?.value,
        attackerOverall: getPositionOverall(player)
      };
    });
    if (!expandedAttributes.keysPresent || expandedAttributes.count !== 15 ||
        !(expandedAttributes.dribble > 0) || !(expandedAttributes.acceleration > 0) ||
        !(expandedAttributes.attackerOverall > 0)) {
      throw new Error("Les 15 compétences ne sont pas initialisées, évaluées et pondérées correctement : " + JSON.stringify(expandedAttributes));
    }
    const legacyMigration = await page.evaluate(() => {
      const legacy = ensureCareerShape({
        talent: 52,
        age: 14,
        player: { position: "Attaquant", qualities: ["Rapide"], attributes: { pace: 61, finishing: 48 } },
        seasons: [],
        decisions: []
      });
      const trainingOne = decisionTemplates(14, { seasonNumber: 1, player: { position: "Attaquant" } });
      const trainingThree = decisionTemplates(14, { seasonNumber: 3, player: { position: "Attaquant" } });
      const trainingFour = decisionTemplates(14, { seasonNumber: 4, player: { position: "Attaquant" } });
      const findSkill = (sets, id, key) => sets[0].choices.find(choice => choice.id === id)?.skills?.[key] || 0;
      return {
        preservedPace: legacy.player.attributes.pace,
        preservedFinishing: legacy.player.attributes.finishing,
        migratedDribbling: typeof legacy.player.attributes.dribbling === "number",
        migratedPotential: typeof legacy.player.attributePotential.dribbling === "number",
        dribblingTraining: findSkill(trainingOne, "train-dribble", "dribbling"),
        accelerationTraining: findSkill(trainingThree, "train-pace", "acceleration"),
        positioningTraining: findSkill(trainingFour, "train-role", "positioning")
      };
    });
    if (legacyMigration.preservedPace !== 61 || legacyMigration.preservedFinishing !== 48 ||
        !legacyMigration.migratedDribbling || !legacyMigration.migratedPotential ||
        legacyMigration.dribblingTraining <= 0 || legacyMigration.accelerationTraining <= 0 ||
        legacyMigration.positioningTraining <= 0) {
      throw new Error("La migration des anciennes sauvegardes ou les entraînements des nouvelles qualités sont incomplets : " + JSON.stringify(legacyMigration));
    }
    const personalizedDecisions = await page.evaluate(() => {
      const attributes = Object.fromEntries(ATTRIBUTE_KEYS.map(key => [key, 78]));
      attributes.control = 24;
      attributes.technique = 26;
      attributes.dribbling = 22;
      const career = {
        age: 15,
        seasonNumber: 1,
        player: {position:"Attaquant",attributes},
        seasons: [],
        decisions: []
      };
      const decisions = decisionTemplates(15, career)[1];
      const profile = getPlayerReadinessProfile(career);
      return {
        count: decisions.choices.length,
        weakest: profile.technical < profile.decisions && profile.technical < profile.tactical,
        choices: decisions.choices.map(choice => ({id:choice.id,skills:Object.keys(choice.skills||{})}))
      };
    });
    if (personalizedDecisions.count !== 3 || !personalizedDecisions.weakest ||
        !personalizedDecisions.choices.some(choice => choice.skills.some(skill => ["control","technique","dribbling"].includes(skill)))) {
      throw new Error("Les trois choix de saison doivent tenir compte des faiblesses réelles du joueur : " + JSON.stringify(personalizedDecisions));
    }
    const youthOffence = await page.evaluate(() => ({
      age7: getYouthOpenGameFactor(7),
      age10: getYouthOpenGameFactor(10),
      age14: getYouthOpenGameFactor(14),
      age17: getYouthOpenGameFactor(17),
      age18: getYouthOpenGameFactor(18)
    }));
    if (!(youthOffence.age7 > youthOffence.age10 &&
          youthOffence.age10 > youthOffence.age14 &&
          youthOffence.age14 > youthOffence.age17 &&
          youthOffence.age17 > youthOffence.age18)) {
      throw new Error("Le bonus offensif des jeunes doit diminuer progressivement avec l'âge : " + JSON.stringify(youthOffence));
    }
    const ageCategoryRules = await page.evaluate(() => ({
      age5: ageLevel(5, false, "France"),
      age6: ageLevel(6, false, "France"),
      age8: ageLevel(8, false, "France"),
      age9: ageLevel(9, false, "France"),
      age18AtProClub: ageLevel(18, true, "France"),
      age19Pro: ageLevel(19, true, "France"),
      age19Amateur: ageLevel(19, false, "France")
    }));
    if (!ageCategoryRules.age5.includes("U6") ||
        !ageCategoryRules.age6.includes("U7") ||
        !ageCategoryRules.age8.includes("U9") ||
        !ageCategoryRules.age9.includes("U10") ||
        !ageCategoryRules.age18AtProClub.includes("U19") ||
        ageCategoryRules.age19Pro !== "Équipe professionnelle" ||
        !ageCategoryRules.age19Amateur.includes("Seniors amateurs")) {
      throw new Error("La catégorie doit suivre l'âge réel du joueur, y compris dans un club professionnel : " + JSON.stringify(ageCategoryRules));
    }
    const syncedCareer = await page.evaluate(() => {
      const career = {
        age: 9,
        location: { country: "France" },
        currentClub: { name: "Club test", country: "France", level: "École de foot · U6", professional: false },
        interests: [{ name: "Club contact", country: "France", level: "École de foot · U6" }],
        loanOffers: [],
        seasons: [{ age: 8, level: "École de foot · U6" }]
      };
      syncCareerAgeCategory(career);
      return {
        current: career.currentClub.level,
        contact: career.interests[0].level,
        history: career.seasons[0].level
      };
    });
    if (!syncedCareer.current.includes("U10") ||
        !syncedCareer.contact.includes("U10") ||
        !syncedCareer.history.includes("U9")) {
      throw new Error("Les catégories erronées des sauvegardes et des propositions doivent être corrigées : " + JSON.stringify(syncedCareer));
    }
    const youthProduction = await page.evaluate(() => ({
      age5: getYouthProductionFactors(5),
      age8: getYouthProductionFactors(8),
      age12: getYouthProductionFactors(12),
      age16: getYouthProductionFactors(16),
      senior: getYouthProductionFactors(22)
    }));
    if (!(youthProduction.age5.goals > 2 && youthProduction.age5.assists > 4 &&
          youthProduction.age8.goals > 2 && youthProduction.age8.assists > 4 &&
          youthProduction.age5.goals > youthProduction.age8.goals &&
          youthProduction.age8.goals > youthProduction.age12.goals &&
          youthProduction.age12.goals > youthProduction.age16.goals &&
          youthProduction.age16.goals > youthProduction.senior.goals &&
          youthProduction.age5.assists > youthProduction.age8.assists &&
          youthProduction.age8.assists > youthProduction.age12.assists &&
          youthProduction.age12.assists > youthProduction.age16.assists &&
          youthProduction.age16.assists > youthProduction.senior.assists)) {
      throw new Error("Les productions offensives doivent être très ouvertes à 5-8 ans puis diminuer jusqu'aux seniors : " + JSON.stringify(youthProduction));
    }
    const scoringDifficulty = await page.evaluate(() => ({
      young: getScoringDifficultyFactor(8, 15),
      teenager: getScoringDifficultyFactor(16, 15),
      senior: getScoringDifficultyFactor(25, 15),
      eliteSenior: getScoringDifficultyFactor(25, 85)
    }));
    if (!(scoringDifficulty.young > scoringDifficulty.teenager &&
          scoringDifficulty.teenager > scoringDifficulty.senior &&
          scoringDifficulty.senior > scoringDifficulty.eliteSenior)) {
      throw new Error("La difficulté offensive doit augmenter avec l'âge et le niveau adverse : " + JSON.stringify(scoringDifficulty));
    }
    const decisionChoiceCount = await page.evaluate(() => {
      const samples = [
        {seasonNumber:2,player:{position:"Attaquant"},seasons:[{appearances:8,totalTeamMatches:24,starts:3,rating:48}]},
        {seasonNumber:6,player:{position:"Milieu"},seasons:[{appearances:24,totalTeamMatches:30,starts:21,rating:72}]},
        {seasonNumber:9,player:{position:"Défenseur"},seasons:[{appearances:10,totalTeamMatches:28,starts:5,rating:55,injury:{weeks:4}}]}
      ];
      return samples.map((career,index)=>{
        const set=decisionTemplates(index===0?11:index===1?17:15,career);
        return {training:set[0].choices.length,second:set[1].choices.length,
          unique:new Set(set[1].choices.map(choice=>choice.id)).size,
          concise:set[1].choices.every(choice=>getConciseChoiceDetail(choice).length<=66)};
      });
    });
    if (decisionChoiceCount.some(item=>item.training!==3||item.second!==3||
        item.unique!==3||!item.concise)) {
      throw new Error("Chaque décision doit proposer exactement trois choix distincts et concis : "+JSON.stringify(decisionChoiceCount));
    }
    const goalkeeperProfile = await page.evaluate(() => {
      const keeper = {
        talent: 58,
        player: { position: "Gardien", qualities: ["Agile", "Leadership", "Technique"] }
      };
      keeper.player.attributes = buildInitialAttributes(keeper);
      const ratings = getAttributeRatings(keeper);
      const training = decisionTemplates(13, { seasonNumber: 1, player: { position: "Gardien" } });
      return {
        overall: getPositionOverall(keeper),
        reflexes: keeper.player.attributes.reflexes,
        handling: keeper.player.attributes.handling,
        count: ratings.length,
        hasReflexes: ratings.some(item => item.key === "reflexes"),
        hasSelectedTechnique: ratings.some(item => item.key === "technique"),
        hasOutfieldFinishing: ratings.some(item => item.key === "finishing"),
        reflexTraining: training[0].choices.find(item => item.id === "keeper-reflexes")?.skills?.reflexes || 0,
        handlingTraining: training[0].choices.find(item => item.id === "keeper-handling")?.skills?.handling || 0
      };
    });
    if (!(goalkeeperProfile.overall > 0) || !(goalkeeperProfile.reflexes > 0) ||
        !(goalkeeperProfile.handling > 0) || goalkeeperProfile.count !== 13 ||
        !goalkeeperProfile.hasReflexes || !goalkeeperProfile.hasSelectedTechnique || goalkeeperProfile.hasOutfieldFinishing ||
        goalkeeperProfile.reflexTraining <= 0 || goalkeeperProfile.handlingTraining <= 0) {
      throw new Error("Le profil ou les entraînements spécifiques au gardien sont incomplets : " + JSON.stringify(goalkeeperProfile));
    }
    const baselineProfile = await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem("football-career-v1"));
      const career = state?.careers?.[0];
      // Le scénario comparatif ci-dessous teste des choix de joueur de champ.
      // Le premier parcours peut être gardien : on normalise donc explicitement
      // le profil de référence pour éviter de demander un entraînement de dribble
      // à un gardien, dont les choix sont volontairement spécifiques.
      const outfield = {
        ...career,
        player: {
          ...career.player,
          position: "Attaquant",
          qualities: [...career.player.qualities]
        }
      };
      return {
        talent: career.talent,
        attributes: buildInitialAttributes(outfield),
        rating: career.stats.rating,
        coachTrust: career.coachTrust,
        position: "Attaquant",
        qualities: [...career.player.qualities],
        currentClub: { ...career.currentClub },
        professional: career.professional,
        contract: career.contract,
        academy: career.academy,
        location: { ...career.location }
      };
    });
    if (baselineProfile.professional || baselineProfile.contract) {
      throw new Error("Une simple inscription dans le premier club ne doit jamais créer un contrat professionnel.");
    }
    // Aligne aussi le premier parcours sur le profil de champ utilisé par le
    // comparatif, afin que le hasard du poste initial (notamment gardien) ne
    // fausse pas la comparaison des gains de contrôle et de défense.
    await page.evaluate(baseline => {
      const state = JSON.parse(localStorage.getItem("football-career-v1"));
      const career = state?.careers?.[0];
      career.player.position = baseline.position;
      career.player.attributes = { ...baseline.attributes };
      // Le scénario remplace le profil initial : recalculer les plafonds
      // évite de conserver les potentiels d'un poste/profil antérieur.
      career.player.attributePotential = {};
      localStorage.setItem("football-career-v1", JSON.stringify(state));
    }, baselineProfile);
    await page.reload();
    await page.getByRole("button", { name: "Continuer une carrière" }).click();

    await page.getByRole("button", { name: "Commencer la saison" }).click();
    await page.getByRole("button", { name: "Faire mon premier choix" }).click();
    const firstDecisionCard = page.locator('[data-choice="train-control"]');
    const firstDecisionText = await firstDecisionCard.innerText();
    if (firstDecisionText.includes("Conséquence possible") ||
        firstDecisionText.includes("effet durable sur tes qualités") ||
        firstDecisionText.split("\n").some(line => line.length > 180)) {
      throw new Error("Les décisions doivent rester courtes et lisibles : " + firstDecisionText);
    }
    const firstDecisionChoices = page.locator(".choice-button");
    if (await firstDecisionChoices.count() !== 3) throw new Error("Le choix d'entraînement doit proposer exactement trois orientations.");
    await firstDecisionCard.click();
    await page.getByRole("button", { name: "Continuer" }).click();
    await page.getByRole("button", { name: "Faire mon deuxième choix" }).click();
    const secondDecisionChoices = page.locator(".choice-button");
    if (await secondDecisionChoices.count() !== 3) throw new Error("Le comportement en compétition doit proposer exactement trois choix.");
    const firstSecondChoiceId = await secondDecisionChoices.first().getAttribute("data-choice");
    await page.evaluate(id => {
      const career = state.careers[0];
      const choice = career.decisionSets?.[String(career.seasonNumber)]?.[1]?.choices?.find(item => item.id === id);
      if (choice) choice.skills = {};
      saveState();
    }, firstSecondChoiceId);
    await secondDecisionChoices.first().click();
    await page.getByRole("button", { name: "Simuler la saison" }).click();

    try {
      await page.locator(".season-review").waitFor({ timeout: 10000 });
    } catch (error) {
      const diagnostic = await page.evaluate(() => ({
        heading: document.querySelector("h1,h2")?.innerText || "",
        body: document.body.innerText.slice(0, 1800)
      }));
      throw new Error("Le bilan de saison ne s'affiche pas après simulation : " +
        JSON.stringify({ diagnostic, pageErrors }) + " | " + error.message);
    }
    const reviewText = await page.locator(".season-review").innerText();
    const savedState = await page.evaluate(() => JSON.parse(localStorage.getItem("football-career-v1")));
    const savedCareer = savedState?.careers?.[0];
    if (!savedCareer || savedCareer.decisions.length !== 2) throw new Error("Les deux décisions ne sont pas sauvegardées.");
    if (!Object.keys(savedCareer.decisions[0].skills || {}).length) throw new Error("Le choix d entraînement n enregistre pas ses compétences ciblées.");
    if (!savedCareer.developmentProfile?.choicesTaken) throw new Error("Le profil de développement ne conserve pas les choix.");
    if (!savedCareer.seasons[0]?.skillGains?.length) throw new Error("Les compétences choisies ne produisent aucun gain enregistré.");
    if (!Number.isFinite(savedCareer.seasons[0]?.expectedGoals) || !Number.isFinite(savedCareer.seasons[0]?.expectedAssists) || savedCareer.seasons[0].expectedGoals < 0 || savedCareer.seasons[0].expectedAssists < 0) throw new Error("Les projections statistiques du modèle ne sont pas sauvegardées correctement.");
    if (!savedCareer.seasons[0]?.clubEnvironmentType || !savedCareer.seasons[0]?.clubEnvironment) {
      throw new Error("Le contexte de formation du club n'est pas conservé dans le bilan.");
    }
    if (!savedCareer.seasons[0]?.decisionChoices?.[1]?.choiceId) throw new Error("Le deuxième choix n’est pas conservé dans le bilan.");
    if (savedCareer.seasons[0]?.seasonTarget && typeof savedCareer.seasons[0].seasonTarget.achieved !== "boolean") throw new Error("Le résultat de l’objectif n’est pas conservé.");
    if (typeof savedCareer.coachTrust !== "number" || typeof savedCareer.seasons[0].coachTrust !== "number") throw new Error("La confiance du staff n est pas intégrée au bilan.");
    if (!reviewText.includes("Bilan de saison")) throw new Error("Le bilan de saison ne s'affiche pas.");
    if (!reviewText.includes("Matchs") || !reviewText.includes("Buts") ||
        (!reviewText.includes("Passes décisives") && !reviewText.includes("Passes D."))) {
      throw new Error("Le bilan compact doit afficher les trois statistiques essentielles.");
    }
    const matchIndex = reviewText.indexOf("Matchs");
    const goalsIndex = reviewText.indexOf("Buts", matchIndex);
    const assistsIndex = Math.max(reviewText.indexOf("Passes décisives", goalsIndex), reviewText.indexOf("Passes D.", goalsIndex));
    if (matchIndex < 0 || goalsIndex < 0 || assistsIndex < goalsIndex) {
      throw new Error("Les statistiques doivent apparaître dans l'ordre matchs, buts, passes décisives.");
    }
    if (reviewText.includes("Dans les coulisses") || reviewText.includes("Identité de jeu en construction") ||
        reviewText.includes("Marge de progression")) {
      throw new Error("Le bilan compact affiche encore des blocs secondaires qui surchargent l'écran.");
    }
    if (!savedCareer.seasons[0]?.attributesBefore || !savedCareer.seasons[0]?.attributesAfter) {
      throw new Error("Les niveaux de compétences avant et après la saison ne sont pas sauvegardés.");
    }
    for (const key of ["pace", "vision", "control", "technique", "passing", "power", "stamina", "finishing", "defending"]) {
      if (typeof savedCareer.seasons[0].attributesBefore[key] !== "number" ||
          typeof savedCareer.seasons[0].attributesAfter[key] !== "number") {
        throw new Error("Historique incomplet pour la compétence " + key);
      }
    }
    if (!reviewText.includes("Bilan de saison") ||
        !reviewText.includes("Matchs") || !reviewText.includes("Buts") ||
        (!reviewText.includes("Passes décisives") && !reviewText.includes("Passes D.")) ||
        !savedCareer.seasons[0]?.developmentPath) {
      throw new Error("Le bilan compact doit conserver les statistiques essentielles et le profil de progression.");
    }
    if (!savedCareer.seasons[0]?.developmentPath) throw new Error("Development profile missing.");
    if (pageErrors.length) throw new Error("Erreurs JavaScript navigateur : " + pageErrors.join(" | "));

    // Enchaîne trois saisons dans le même club pour vérifier la continuité réelle
    // de la sauvegarde, des choix, de l'âge et du développement individuel.
    for (let seasonIndex = 1; seasonIndex < 3; seasonIndex += 1) {
      await page.getByRole("button", { name: "Choisir la suite de ma carrière" }).click();
      await page.locator(".club-button").first().click();
      await page.getByRole("button", { name: "Commencer la saison" }).click();
      await page.getByRole("button", { name: "Faire mon premier choix" }).click();
      const trainingChoiceId = seasonIndex === 1 ? "train-finish" : "train-recovery";
      const trainingChoice = page.locator('[data-choice="' + trainingChoiceId + '"]');
      // Les chapitres narratifs de début de saison peuvent précéder l'affichage
      // des entraînements : le test les traverse au lieu de supposer un écran fixe.
      for (let sceneStep = 0; sceneStep < 5; sceneStep += 1) {
        if (await trainingChoice.isVisible().catch(() => false)) break;
        const continueButton = page.getByRole("button", { name: "Continuer" });
        if (!(await continueButton.isVisible().catch(() => false))) break;
        await continueButton.click();
      }
      await trainingChoice.waitFor({ state: "visible", timeout: 5000 });
      await trainingChoice.click();
      await page.getByRole("button", { name: "Continuer" }).click();
      await page.getByRole("button", { name: "Faire mon deuxième choix" }).click();
      await page.locator('[data-choice]').first().click();
      await page.getByRole("button", { name: "Simuler la saison" }).click();
      await page.locator(".season-review").waitFor();
      const multiSeasonState = await page.evaluate(() => JSON.parse(localStorage.getItem("football-career-v1")));
      const multiSeasonCareer = multiSeasonState?.careers?.[0];
      if (!multiSeasonCareer || multiSeasonCareer.seasons.length !== seasonIndex + 1) {
        throw new Error("La saison " + (seasonIndex + 1) + " n'a pas été correctement enregistrée.");
      }
      if (multiSeasonCareer.age !== 5 + seasonIndex + 1) {
        throw new Error("L'âge du joueur ne progresse pas correctement après la saison " + (seasonIndex + 1) + ".");
      }
      if (multiSeasonCareer.decisions.length !== (seasonIndex + 1) * 2) {
        throw new Error("Les décisions des saisons précédentes ne sont pas conservées.");
      }
      if (!multiSeasonCareer.developmentProfile?.choicesTaken ||
          Object.values(multiSeasonCareer.developmentProfile.focusCounts || {}).reduce((sum, value) => sum + value, 0) <= 0) {
        throw new Error("Le développement individuel n'est pas conservé entre les saisons.");
      }
    }

    const finalState = await page.evaluate(() => JSON.parse(localStorage.getItem("football-career-v1")));
    const finalCareer = finalState?.careers?.[0];
    if (finalCareer.seasons.length !== 3 || finalCareer.decisions.length !== 6) {
      throw new Error("Le parcours multi-saisons n'a pas conservé les trois saisons et les six décisions.");
    }
    if (finalCareer.seasons.some((season, index) => season.seasonNumber !== index + 1)) {
      throw new Error("Les numéros de saison ne sont pas continus.");
    }
    if (finalCareer.seasons.some((season, index) => season.age !== 5 + index)) {
      throw new Error("La chronologie des âges est incohérente.");
    }
    if (pageErrors.length) throw new Error("Erreurs JavaScript navigateur : " + pageErrors.join(" | "));

    const youthRatingCurve = await page.evaluate(() => {
      const profile = age => buildInitialAttributes({
        age, talent: 65,
        player: { startAge: age, position: "Attaquant", qualities: ["Rapide", "Finition"] }
      });
      const u10 = profile(10);
      const u14 = profile(14);
      const u17 = profile(17);
      const senior = profile(18);
      return {
        bonus10: getYouthDreamBonus(10), bonus14: getYouthDreamBonus(14),
        bonus17: getYouthDreamBonus(17), bonus18: getYouthDreamBonus(18),
        pace10: u10.pace, pace18: senior.pace,
        finishing10: u10.finishing, finishing18: senior.finishing,
        nonSignature10: u10.defending, nonSignature18: senior.defending
      };
    });
    if (youthRatingCurve.bonus10 !== 12 || youthRatingCurve.bonus14 !== 8 ||
        youthRatingCurve.bonus17 !== 4 || youthRatingCurve.bonus18 !== 0 ||
        !(youthRatingCurve.pace10 > youthRatingCurve.pace18) ||
        !(youthRatingCurve.finishing10 > youthRatingCurve.finishing18) ||
        !(youthRatingCurve.nonSignature10 > youthRatingCurve.nonSignature18)) {
      throw new Error("Les notes de départ doivent valoriser le rêve chez les jeunes puis revenir progressivement à une base senior : " + JSON.stringify(youthRatingCurve));
    }
    console.log("Courbe de notes jeunesse et atouts de départ : OK");
    const trajectoryStoryCheck = await page.evaluate(() => {
      const previous = { rating:70, appearances:20, starts:16, totalTeamMatches:24 };
      const makeCareer = id => ({ age:10, seasonNumber:5, trajectory:{id}, storyEvents:[], currentClub:{name:"Club test"} });
      const ambitious = getCareerStoryEventCandidates(makeCareer("ambitious"), previous);
      const classic = getCareerStoryEventCandidates(makeCareer("classic"), previous);
      const atypicalCareer = makeCareer("atypical");
      atypicalCareer.age = 13;
      const atypical = getCareerStoryEventCandidates(atypicalCareer,
        {rating:52,appearances:12,starts:5,totalTeamMatches:24});
      const event = getCareerStoryEvent(makeCareer("ambitious"), previous, 0.2);
      return {
        ambitious:ambitious.some(item=>item.id==="trajectory-early-attention"),
        classic:classic.some(item=>item.id==="trajectory-steady-trust"),
        atypical:atypical.some(item=>item.id==="trajectory-late-progress"),
        event:event?.id,
        choices:event ? getCareerStoryChoices(event.id).length : 0
      };
    });
    if (!trajectoryStoryCheck.ambitious || !trajectoryStoryCheck.classic ||
        !trajectoryStoryCheck.atypical || trajectoryStoryCheck.event !== "trajectory-early-attention" ||
        trajectoryStoryCheck.choices !== 2) {
      throw new Error("Les trois trajectoires doivent produire des événements et choix distincts dès les premières années : " + JSON.stringify(trajectoryStoryCheck));
    }
    console.log("Événements narratifs distincts des trois trajectoires : OK");
    console.log("SMOKE TEST OK");
    console.log("Menu des cinq pays : OK");
    console.log("Création du joueur et choix d'un club : OK");
    console.log("Trois saisons successives et six décisions : OK");
    console.log("Sauvegarde, âge, progression et chronologie : OK");

    // Deuxième parcours de contrôle : mêmes règles du jeu, décisions de
    // développement opposées. On démarre dans la même ville et le même club
    // pour isoler autant que possible l'effet des choix.
    const firstCareerSnapshot = finalCareer;
    await page.locator('[data-action="home"]').click();
    await page.getByRole("button", { name: "Nouvelle carrière" }).click();
    await page.locator('[data-location-kind="city"]').click();
    await page.locator("#city-country").selectOption(firstCareerSnapshot.location.country);
    await page.locator("#start-city").selectOption(firstCareerSnapshot.location.city);
    await page.locator("#firstName").fill("Test");
    await page.locator("#lastName").fill("ProfilOppose");
    await page.locator("#startAge").fill("10");
    await page.locator("[data-quality]").nth(0).click();
    await page.locator("[data-quality]").nth(1).click();
    await page.getByRole("button", { name: "Générer mon départ" }).click();
    await page.getByRole("button", { name: "Voir les clubs" }).click();
    await page.locator(".club-button").first().waitFor();
    await page.locator(".club-button").first().click();
    await page.evaluate(baseline => {
      const state = JSON.parse(localStorage.getItem("football-career-v1"));
      const career = state.careers.find(item => item.player?.lastName === "ProfilOppose");
      career.talent = baseline.talent;
      career.player.attributes = { ...baseline.attributes };
      // Même profil de départ contrôlé pour les deux parcours comparés.
      career.player.attributePotential = {};
      career.stats.rating = baseline.rating;
      career.coachTrust = baseline.coachTrust;
      career.player.position = baseline.position;
      career.player.qualities = [...baseline.qualities];
      career.currentClub = { ...baseline.currentClub };
      career.location = { ...baseline.location };
      career.developmentProfile = { focusCounts: {}, choicesTaken: 0 };
      localStorage.setItem("football-career-v1", JSON.stringify(state));
    }, baselineProfile);
    // Recharge l'état depuis localStorage : le moteur garde sa copie en mémoire
    // et doit repartir du profil de départ normalisé pour ce test contrôlé.
    await page.reload();
    await page.getByRole("button", { name: "Continuer une carrière" }).click();

    for (let seasonIndex = 0; seasonIndex < 3; seasonIndex += 1) {
      if (seasonIndex > 0) {
        // Certains bilans imposent une réaction à un événement narratif avant
        // d'autoriser le choix du prochain club.
        const storyChoice = page.locator(".story-choice-button").first();
        if (await storyChoice.count()) await storyChoice.click();
        await page.getByRole("button", { name: "Choisir la suite de ma carrière" }).click();
        await page.locator(".club-button").first().click();
      }
      await page.getByRole("button", { name: "Commencer la saison" }).click();
      await page.getByRole("button", { name: "Faire mon premier choix" }).click();
      const trainingChoice = ["train-dribble", "train-defend", "train-recovery"][seasonIndex];
      await page.locator('[data-choice="' + trainingChoice + '"]').click();
      await page.getByRole("button", { name: "Continuer" }).click();
      await page.getByRole("button", { name: "Faire mon deuxième choix" }).click();
      if (seasonIndex === 0) {
        // Fixture déterministe : cette décision dépend normalement des minutes
        // précédentes et peut être absente du tirage aléatoire des cinq choix.
        await page.evaluate(() => {
          const career = state.careers.find(item => item.player?.lastName === "ProfilOppose");
          const set = career.decisionSets?.[String(career.seasonNumber)]?.[1];
          if (!set) throw new Error("Deuxième décision introuvable dans le scénario de test.");
          let minutesChoice = set.choices.find(choice => choice.id === "second-role-minutes");
          if (!minutesChoice) {
            minutesChoice = {id:"second-role-minutes"};
            set.choices.push(minutesChoice);
          }
          Object.assign(minutesChoice, {
            title:"Gagner une place dans la rotation",
            detail:"Objectif de temps de jeu pour le test.",
            target:{type:"starts",value:0.5,label:"être titulaire dans au moins la moitié de tes apparitions"},
            impact:{playingTime:1.5,training:.5,confidence:.25}
          });
          // L’interface ne présente que trois choix : placer le choix testé dans ces trois options.
          set.choices = [minutesChoice,...set.choices.filter(choice=>choice.id!=="second-role-minutes")].slice(0,3);
          saveState();
          seasonDecisionScreen(career.id, 1);
        });
        await page.locator('[data-choice="second-role-minutes"]').click();
      } else {
        const neutralChoice = page.locator(".choice-button").first();
        const neutralChoiceId = await neutralChoice.getAttribute("data-choice");
        await page.evaluate(id => {
          const career = state.careers.find(item => item.player?.lastName === "ProfilOppose");
          const choice = career?.decisionSets?.[String(career.seasonNumber)]?.[1]?.choices?.find(item => item.id === id);
          if (choice) choice.skills = {};
          saveState();
        }, neutralChoiceId);
        await neutralChoice.click();
      }
      await page.getByRole("button", { name: "Simuler la saison" }).click();
      await page.locator(".season-review").waitFor();
    }

    const contrastState = await page.evaluate(() => JSON.parse(localStorage.getItem("football-career-v1")));
    const contrastCareer = contrastState?.careers?.find(item => item.player?.lastName === "ProfilOppose");
    if (!contrastCareer || contrastCareer.seasons.length !== 3 || contrastCareer.decisions.length !== 6) {
      throw new Error("Le second parcours de comparaison n'a pas terminé trois saisons.");
    }
    const firstFocus = finalCareer.developmentProfile.focusCounts || {};
    const secondFocus = contrastCareer.developmentProfile.focusCounts || {};
    if (!(Number(firstFocus.control || 0) > Number(secondFocus.control || 0))) {
      throw new Error("Les choix opposés n'ont pas produit de différence durable sur le contrôle.");
    }
    const defensiveTraining = contrastCareer.decisions.find(item =>
      item.seasonNumber === 2 && item.index === 0
    );
    if (!(Number(secondFocus.defending || 0) > 0) ||
        !(Number(defensiveTraining?.skills?.defending || 0) > 0)) {
      throw new Error("Le choix défensif doit être enregistré et contribuer au focus de carrière : " + JSON.stringify({second:secondFocus,decision:defensiveTraining}));
    }
    if (!(Number(secondFocus.technique || 0) > Number(firstFocus.technique || 0))) {
      throw new Error("Le parcours technique n'a pas conservé son orientation.");
    }
    const firstAttributes = finalCareer.player.attributes;
    const secondAttributes = contrastCareer.player.attributes;
    // Le second parcours repart du profil initial normalisé. On compare donc
    // son gain défensif à cette base, pas à la note finale du premier parcours,
    // qui peut avoir un poste ou une spécialité de départ différents.
    if (!(Number(secondAttributes.defending) > Number(baselineProfile.attributes.defending))) {
      throw new Error("Le parcours défensif n'améliore pas la défense depuis son profil initial : " + JSON.stringify({initial:baselineProfile.attributes.defending,final:secondAttributes.defending,gains:contrastCareer.seasons.map(x=>x.skillGains)}));
    }
    if (contrastCareer.decisions[0].choice !== "Oser provoquer en un contre un" ||
        contrastCareer.decisions[1].choice !== "Gagner une place dans la rotation") {
      throw new Error("Les décisions du second parcours ne correspondent pas au scénario de test.");
    }
    const playingTimeDecision = contrastCareer.decisions[1];
    const targetSeason = contrastCareer.seasons[0];
    if (playingTimeDecision.target?.type !== "starts" ||
        playingTimeDecision.impact?.playingTime !== 1.5 ||
        !targetSeason.event.includes("Objectif")) {
      throw new Error("L'objectif de temps de jeu n'est pas transmis puis évalué en fin de saison : " + JSON.stringify({decision:playingTimeDecision,target:targetSeason.seasonTarget,event:targetSeason.event}));
    }
    if (typeof targetSeason.coachTrustChange !== "number") {
      throw new Error("Les conséquences de la saison ne sont pas répercutées sur la confiance du staff.");
    }
    const recordedSecondImpact = finalCareer.decisions[1].impact || {};
    const reviewedSecondImpact = finalCareer.seasons[0].decisionChoices?.[1]?.impact || {};
    if (JSON.stringify(recordedSecondImpact) !== JSON.stringify(reviewedSecondImpact)) {
      throw new Error("Les effets du deuxième choix ne sont pas conservés à l'identique dans le bilan.");
    }
    if (pageErrors.length) throw new Error("Erreurs JavaScript navigateur : " + pageErrors.join(" | "));
    const potentialKeys = ["pace", "stamina", "power", "control", "technique", "passing", "vision", "finishing", "defending"];
    if (!potentialKeys.every(key => typeof contrastCareer.player.attributePotential?.[key] === "number" &&
      contrastCareer.player.attributePotential[key] >= contrastCareer.player.attributes[key])) {
      throw new Error("Le potentiel individuel n'est pas conservé ou dépasse mal le niveau actuel.");
    }
    await page.evaluate(id => careerOverviewScreen(id), contrastCareer.id);
    const shareCardCheck = await page.evaluate(() => {
      const data = window.getCareerShareCardData({
        player:{firstName:"Robin",lastName:"Test",position:"Milieu"},
        age:19, currentClub:{name:"Club Exemple"}, professional:true,
        stats:{appearances:42,rating:76},
        seasons:[{clubName:"Club Formateur",appearances:20,starts:14,goals:4,assists:6,rating:72,year:"2024"},{clubName:"Club Exemple",appearances:22,starts:18,goals:3,assists:5,rating:76,year:"2025"}]
      });
      return {data,button:!!document.querySelector('[data-action="share-career"]')};
    });
    if (!shareCardCheck.button || shareCardCheck.data.playerName !== "Robin Test" ||
        shareCardCheck.data.appearances !== 42 || shareCardCheck.data.starts !== 32 || shareCardCheck.data.goals !== 7 ||
        shareCardCheck.data.assists !== 11 || shareCardCheck.data.clubs.length !== 2 ||
        shareCardCheck.data.bestSeasonText !== "Meilleure saison : Club Exemple · 76/100" ||
        shareCardCheck.data.journey.length !== 2) {
      throw new Error("La carte partageable ne reprend pas correctement le parcours du joueur : " + JSON.stringify(shareCardCheck));
    }
    const legendaryMomentCheck = await page.evaluate(() => {
      const firstCareer = { age:16, professional:false, currentClub:{name:"AS Test"}, seasons:[], legendaryMoments:[] };
      const firstSeason = { age:16, year:"2026-2027", clubName:"AS Test", appearances:20, starts:15,
        goals:2, assists:1, totalTeamMatches:24, rating:76 };
      const ordinary = getNewLegendaryMoments(firstCareer, firstSeason);
      const milestoneCareer = { age:20, professional:false, seasons:[
        {age:19,appearances:49,starts:30,goals:9,assists:3,totalTeamMatches:30,rating:68}
      ], legendaryMoments:[] };
      const milestoneSeason = {age:20,year:"2026-2027",clubName:"FC Test",appearances:12,starts:8,
        goals:1,assists:2,totalTeamMatches:30,rating:70};
      const ordinaryMilestones = getNewLegendaryMoments(milestoneCareer,milestoneSeason);
      const longCareer = { age:24, professional:false, seasons:[
        {age:23,clubName:"FC Test",appearances:238,starts:150,goals:48,assists:23,totalTeamMatches:30,rating:69}
      ], legendaryMoments:[] };
      const longSeason = {age:24,year:"2026-2027",clubName:"FC Test",appearances:12,starts:8,
        goals:2,assists:27,totalTeamMatches:30,rating:70};
      const longMoments = getNewLegendaryMoments(longCareer,longSeason);
      longCareer.legendaryMoments.push(...longMoments);
      longCareer.seasons.push(longSeason);
      const deferredOne = getNewLegendaryMoments(longCareer,{age:25,year:"2027-2028",clubName:"FC Test",appearances:10,starts:6,goals:0,assists:0,totalTeamMatches:30,rating:65});
      longCareer.legendaryMoments.push(...deferredOne);
      longCareer.seasons.push({age:25,appearances:10,starts:6,goals:0,assists:0,totalTeamMatches:30,rating:65});
      const deferredTwo = getNewLegendaryMoments(longCareer,{age:26,year:"2028-2029",clubName:"FC Test",appearances:10,starts:6,goals:0,assists:0,totalTeamMatches:30,rating:65});
      const seniorCareer = { age:19, professional:true, seasons:[{age:18,appearances:20,starts:12,goals:0,assists:1,professionalAppearance:true}], legendaryMoments:[] };
      const seniorSeason = {age:19,year:"2026-2027",clubName:"FC Senior",appearances:20,starts:18,goals:2,assists:0,totalTeamMatches:30,rating:70,professionalAppearance:true};
      const seniorMoments = getNewLegendaryMoments(seniorCareer,seniorSeason);
      const duplicateCareer = {...longCareer,pendingLegendaryMoments:[],legendaryMoments:longMoments.map(item=>({id:item.id}))};
      const duplicate = getNewLegendaryMoments(duplicateCareer,longSeason);
      return {ordinary:ordinary.length,milestones:ordinaryMilestones.length,long:longMoments.map(item=>item.id),
        deferredOne:deferredOne.map(item=>item.id),deferredTwo:deferredTwo.map(item=>item.id),
        senior:seniorMoments.map(item=>item.id),duplicate:duplicate.length,
        rendered:renderLegendaryMoments(longMoments).includes("Le cap des 250 matchs"),
        shareButton:renderLegendaryMoments(longMoments).includes("share-legendary-moment"),
        maxPerSeason:longMoments.length};
    });
    if (legendaryMomentCheck.ordinary !== 0 || legendaryMomentCheck.milestones !== 0 ||
        !legendaryMomentCheck.long.includes("250-appearances") ||
        legendaryMomentCheck.long.length !== 1 ||
        !legendaryMomentCheck.deferredOne.includes("50-goals") ||
        !legendaryMomentCheck.deferredTwo.includes("50-assists") ||
        !legendaryMomentCheck.senior.includes("first-pro-goal") ||
        legendaryMomentCheck.duplicate !== 0 || !legendaryMomentCheck.rendered ||
        !legendaryMomentCheck.shareButton || legendaryMomentCheck.maxPerSeason !== 1) {
      throw new Error("Les moments légendaires doivent rester rares, uniques et fondés sur des jalons élevés : " + JSON.stringify(legendaryMomentCheck));
    }
    const challengeCheck = await page.evaluate(() => window.getCareerChallenges({
      age:19, professional:true, academy:false, currentClub:{name:"Club Exemple"},
      seasons:[{clubName:"Club Exemple",age:19,appearances:12,goals:2,assists:5}]
    }));
    if (challengeCheck.length !== 8 || !challengeCheck.find(item => item.id === "debut")?.completed ||
        !challengeCheck.find(item => item.id === "creator")?.completed ||
        !challengeCheck.find(item => item.id === "pro")?.completed ||
        challengeCheck.find(item => item.id === "journeyman")?.completed) {
      throw new Error("Les défis de carrière ne suivent pas correctement la progression : " + JSON.stringify(challengeCheck));
    }
    const viralFeaturesCheck = await page.evaluate(() => {
      const career = {
        id:"viral-test",age:22,professional:true,academy:false,freeAgent:false,
        player:{firstName:"Robin",lastName:"Test",position:"Attaquant",startAge:8},
        currentClub:{name:"FC Exemple"},clubHistory:[{age:20,year:"2024-2025",club:"AS Départ",nextClub:"FC Exemple"}],
        seasons:[
          {age:20,year:"2024-2025",clubName:"FC Exemple",appearances:12,goals:2,assists:1,rating:72,professionalAppearance:false},
          {age:21,year:"2025-2026",clubName:"FC Exemple",appearances:28,goals:8,assists:4,rating:78,professionalAppearance:true}
        ],
        legendaryMoments:[{id:"first-pro-goal",title:"Premier but professionnel",description:"Un premier but qui compte."}]
      };
      const journey=getZeroToProJourneyChallenge(career);
      const ranking=getCareerRankingSnapshot(career);
      const transfer=getCareerTransferStories(career);
      const doc=buildCareerDocumentary(career);
      const code=buildFriendChallengeCode(career);
      const decoded=decodeFriendChallengeCode(code);
      return {journey:journey.length,firstStep:journey[0].completed,professionalStep:journey.find(x=>x.id==="professional")?.completed,
        proAppearances:journey.find(x=>x.id==="pro-minutes")?.value,rankingScore:ranking.score,
        transfer:transfer.length,transferDestination:transfer[0]?.to,
        documentary:doc.includes("Robin Test")&&doc.includes("FC Exemple")&&doc.includes("Premier but professionnel")&&doc.includes("40 matchs"),
        friendCode:code.startsWith("ZAP1-")&&decoded?.player?.name==="Robin Test"&&decoded.player.appearances===40};
    });
    if (viralFeaturesCheck.journey !== 5 || !viralFeaturesCheck.firstStep ||
        !viralFeaturesCheck.professionalStep || viralFeaturesCheck.proAppearances !== 25 ||
        viralFeaturesCheck.rankingScore <= 0 || viralFeaturesCheck.transfer !== 1 ||
        viralFeaturesCheck.transferDestination !== "FC Exemple" || !viralFeaturesCheck.documentary ||
        !viralFeaturesCheck.friendCode) {
      throw new Error("Les fonctionnalités virales doivent reprendre des données exactes et permettre le défi entre amis : " + JSON.stringify(viralFeaturesCheck));
    }
    await page.locator(".career-profile-screen .career-details summary").click();
    const overviewProfile = await page.locator(".attribute-panel").innerText();
    if (!overviewProfile.includes("compétences sur 20") ||
        !(overviewProfile.includes("Indice lié au poste") || overviewProfile.includes("Évaluation spécifique du gardien")) ||
        !overviewProfile.includes("Marge de progression") ||
        !overviewProfile.includes("Vision du jeu")) {
      throw new Error("La page Ma carrière ne présente pas le profil complet sur 20.");
    }


    const seasonalPresentation = await page.evaluate(() => {
      const season = {seasonNumber:2,year:"2028-2029",clubName:"South Cerney Youth FC",attributesBefore:{vision:50,composure:50,passing:50,control:50,technique:45,agility:40,pace:35},attributesAfter:{vision:65,composure:55,passing:60,control:55,technique:50,agility:45,pace:40},endOfSeasonMarket:{stayAvailable:true}};
      const career = {seasonNumber:2,currentClub:{name:"South Cerney Youth FC"},interests:[{name:"Cirencester Town FC",city:"Cirencester",country:"Angleterre",directOffer:false}],recruitmentHistory:[{seasonNumber:2,age:8,clubName:"Cirencester Town FC",stage:"trial-invitation",recordedAt:"2028-05-01"}],scoutingObservations:[{seasonNumber:2,age:8,clubName:"Gloucestershire youth observer",stage:"observation",recordedAt:"2028-04-01"}]};
      const localCareer={age:9,seasonNumber:3,location:{city:"Cirencester",region:"Gloucestershire"},currentClub:{name:"South Cerney Youth FC"},storyEvents:[],trajectory:{id:"classic"}};
      const localCandidates=getCareerStoryEventCandidates(localCareer,{rating:52,appearances:12,totalTeamMatches:22,starts:8});
      const localChoices=getCareerStoryChoices("local-youth-football-day");
      const standoutYoungCareer={...localCareer,age:9};
      const standoutLocalCandidates=getCareerStoryEventCandidates(standoutYoungCareer,{rating:64,appearances:16,totalTeamMatches:20,starts:13});
      const localFollowUpChoices=getCareerStoryChoices("local-club-follow-up");
      const localFollowUpRequest=localFollowUpChoices[0]?.request||null;
      const followUpReport=renderCareerOpportunityPanel(career,{...season,storyEvent:{id:"local-club-follow-up"}});
      const earlyLocalEvent=getCareerStoryEvent(standoutYoungCareer,{rating:64,appearances:16,totalTeamMatches:20,starts:13},0.35);
      const localMarketEligibility={
        age11SameCity:isDomesticMarketLocationEligible({...localCareer,age:11,location:{city:"Cirencester",region:"Gloucestershire",country:"Angleterre"}},{city:"Cirencester",region:"Gloucestershire",country:"Angleterre"}),
        age11OtherCity:isDomesticMarketLocationEligible({...localCareer,age:11,location:{city:"Cirencester",region:"Gloucestershire",country:"Angleterre"}},{city:"Stroud",region:"Gloucestershire",country:"Angleterre"}),
        age12SameRegion:isDomesticMarketLocationEligible({...localCareer,age:12,location:{city:"Cirencester",region:"Gloucestershire",country:"Angleterre"}},{city:"Stroud",region:"Gloucestershire",country:"Angleterre"})
      };
      const storyPanel=renderStoryEventPanel({storyEvent:{id:"local-youth-football-day",title:"Une journée de football dans ton secteur",text:"Une opposition différente."}});
      const report=renderIndividualAttributeComparison(season);
      const opportunities=renderCareerOpportunityPanel(career,season);
      return {report,opportunities,localEvent:localCandidates.some(item=>item.id==="local-youth-football-day"),localChoices:localChoices.length,standoutFollowUp:standoutLocalCandidates.some(item=>item.id==="local-club-follow-up"),localFollowUpChoices:localFollowUpChoices.length,localFollowUpRequest,followUpReport,followUpChoiceText:localFollowUpChoices[0]?.description||"",earlyLocalEvent:earlyLocalEvent?.id||null,localMarketEligibility,storyPanel};
    });
    if (!seasonalPresentation.report.includes("Bilan sportif individuel") ||
        !seasonalPresentation.report.includes("Juin 2028") ||
        !seasonalPresentation.report.includes("Juin 2029") ||
        !seasonalPresentation.report.includes("Vision du jeu") ||
        !seasonalPresentation.opportunities.includes("Les premières opportunités") ||
        !seasonalPresentation.opportunities.includes("Observation sans invitation") ||
        !seasonalPresentation.opportunities.includes("Invitation à un essai à étudier") ||
        !seasonalPresentation.opportunities.includes("aucune invitation n’en découle automatiquement") ||
        !seasonalPresentation.localEvent || seasonalPresentation.localChoices !== 2 || !seasonalPresentation.standoutFollowUp || seasonalPresentation.localFollowUpChoices !== 2 || seasonalPresentation.localFollowUpRequest !== "higher-level" || !seasonalPresentation.followUpChoiceText.includes("aucun essai ni transfert n’est garanti") || !seasonalPresentation.followUpReport.includes("aucun club contacté") || seasonalPresentation.earlyLocalEvent !== "local-club-follow-up" || !seasonalPresentation.localMarketEligibility.age11SameCity || seasonalPresentation.localMarketEligibility.age11OtherCity || !seasonalPresentation.localMarketEligibility.age12SameRegion || (seasonalPresentation.storyPanel.match(/data-action="story-event-choice"/g)||[]).length !== 2) {
      throw new Error("Le bilan individuel et les premières opportunités ne sont pas présentés avec des statuts distincts : "+JSON.stringify({report:seasonalPresentation.report,opportunities:seasonalPresentation.opportunities,localEvent:seasonalPresentation.localEvent,localChoices:seasonalPresentation.localChoices,storyButtons:(seasonalPresentation.storyPanel.match(/data-action="story-event-choice"/g)||[]).length,standoutFollowUp:seasonalPresentation.standoutFollowUp,localFollowUpChoices:seasonalPresentation.localFollowUpChoices,followUpChoiceText:seasonalPresentation.followUpChoiceText,followUpReport:seasonalPresentation.followUpReport,earlyLocalEvent:seasonalPresentation.earlyLocalEvent,localMarketEligibility:seasonalPresentation.localMarketEligibility}));
    }
    console.log("Deux parcours opposés sur trois saisons : OK");
    console.log("Différences durables de focus et d'attributs : OK");

  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
