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
      const recruitmentCareer = { recruitmentHistory: [], age: 15 };
      const club = { id: "club-test", name: "Club test", type: "amateur" };
      recordRecruitmentHistory(recruitmentCareer, club, "invited");
      recordRecruitmentHistory(recruitmentCareer, club, "offered");
      recordRecruitmentHistory(recruitmentCareer, club, "refused");
      recordRecruitmentHistory(recruitmentCareer, club, "accepted");
      recruitmentCareer.scoutingObservations = [{
        age: 14, clubName: "Club actuel", stage: "observation",
        outcome: "observed", reason: "Suivi sans invitation", recordedAt: new Date().toISOString()
      }];
      const recruitmentStages = recruitmentCareer.recruitmentHistory.map(item => item.stage);
      const recruitmentLabels = renderRecruitmentHistory(recruitmentCareer);
      const weakSeason = { rating: 42, appearances: 5, starts: 1, totalTeamMatches: 24, goals: 0, assists: 0 };
      const strongSeason = { rating: 78, appearances: 24, starts: 20, totalTeamMatches: 24, goals: 14, assists: 6 };
      const weakRecruitmentIndex = getRecruitmentPerformanceIndex(weakSeason, "Attaquant");
      const strongRecruitmentIndex = getRecruitmentPerformanceIndex(strongSeason, "Attaquant");
      const rivalCareer = {
        age: 12, talent: 45, stats: { rating: 38 },
        currentClub: { name: "Club test" },
        rivals: []
      };
      const noMatchLearning = getMatchExperienceLearning({ player: { position: "Milieu" } }, 0, 0, 20, 70, 12);
      const youthMatchLearning = getMatchExperienceLearning({ player: { position: "Milieu" } }, 18, 14, 20, 70, 12);
      const seniorMatchLearning = getMatchExperienceLearning({ player: { position: "Milieu" } }, 18, 14, 20, 70, 25);
      const noEarlyDecline = Object.keys(calculateAgeRelatedDecline({ age: 29, position: "Milieu", appearances: 30, totalMatches: 30 })).length === 0;
      const midfielderDeclineStartsAt30 = Object.keys(calculateAgeRelatedDecline({ age: 30, position: "Milieu", appearances: 30, totalMatches: 30 })).length > 0;
      const goalkeeperDeclineWaitsUntil34 = Object.keys(calculateAgeRelatedDecline({ age: 33, position: "Gardien", appearances: 30, totalMatches: 30 })).length === 0 && Object.keys(calculateAgeRelatedDecline({ age: 34, position: "Gardien", appearances: 30, totalMatches: 30 })).length > 0;
      const noExposureNoDecline = Object.keys(calculateAgeRelatedDecline({ age: 36, position: "Milieu", appearances: 0, totalMatches: 30 })).length === 0;
      const localClubOptions = getStartClubOptions({
        country: "France", city: "Ville test", clubsPrecision: "city", clubs: ["Club local U12", "Club trop jeune"],
        clubDetails: {
          "Club local U12": { minAge: 10, maxAge: 12, youthCompetition: "U12 district" },
          "Club trop jeune": { verifiedMinAge: 12, youthCompetition: "adultes uniquement" }
        },
        nearbyClubs: [
          { name: "Club voisin U12", city: "Commune voisine", distanceKm: 8, minAge: 10, maxAge: 14, youthCompetition: "U12 district" },
          { name: "Club voisin U12", city: "Commune voisine", distanceKm: 8, minAge: 10, maxAge: 14, youthCompetition: "U12 district" }
        ]
      }, 11);
      const localClubEligibilityContract = {
        includesEligibleLocal: localClubOptions.some(item => item.name === "Club local U12"),
        includesEligibleNearby: localClubOptions.some(item => item.name === "Club voisin U12" && item.precision === "nearby" && item.distanceKm === 8),
        excludesWrongAge: !localClubOptions.some(item => item.name === "Club trop jeune"),
        noDuplicateClubs: new Set(localClubOptions.map(item => item.name)).size === localClubOptions.length
      };
      const unknownClubLocation = getStartClubOptions({
        country: "Allemagne", city: "Small town", region: "Bavaria",
        clubsPrecision: "regional", referenceCity: "Munich",
        clubs: ["Unverified regional club"]
      }, 11)[0];
      const unknownClubDoesNotInheritReferenceCity = unknownClubLocation?.city == null;
      const marketCareer = {
        age: 11, seasonNumber: 2,
        currentClub: { id: "club-actuel", name: "Club actuel", city: "Ville test", country: "France", type: "amateur" },
        location: { city: "Ville test", country: "France" },
        seasons: [{ seasonNumber: 2, endOfSeasonMarket: { stayAvailable: true } }],
        interests: [], loanOffers: []
      };
      const firstClubPriorityCareer = {
        clubs: [
          { id: "regional-academy", name: "Académie régionale", city: "Ville éloignée", country: "France", locationPrecision: "regional", reputation: 95, academy: true },
          { id: "nearby-club", name: "Club voisin", city: "Commune voisine", country: "France", locationPrecision: "nearby", distanceKm: 12, reputation: 30 },
          { id: "local-club", name: "Club local", city: "Ville test", country: "France", locationPrecision: "city", reputation: 10 },
          { id: "nearby-club-2", name: "Deuxième club voisin", city: "Autre commune", country: "France", locationPrecision: "nearby", distanceKm: 7, reputation: 25 },
          { id: "regional-club", name: "Club régional", city: "Secteur", country: "France", locationPrecision: "regional", reputation: 60 },
          { id: "nearby-club-3", name: "Troisième club voisin", city: "Troisième commune", country: "France", locationPrecision: "nearby", distanceKm: 18, reputation: 20 }
        ]
      };
      const firstClubSourceOrderBefore = firstClubPriorityCareer.clubs.map(item => item.id).join(",");
      const firstClubPriorityOptions = getFirstClubOptions(firstClubPriorityCareer);
      const firstClubSourceOrderAfter = firstClubPriorityCareer.clubs.map(item => item.id).join(",");
      const firstClubPrioritizesKnownProximity = firstClubPriorityOptions[0]?.id === "local-club" &&
        firstClubPriorityOptions[1]?.id === "nearby-club-2" &&
        firstClubPriorityOptions[2]?.id === "nearby-club";
      const firstClubOptionsStayLimited = firstClubPriorityOptions.length === 4 &&
        !firstClubPriorityOptions.some(item => item.id === "regional-academy");
      const firstClubOptionsDoNotMutateSource = firstClubSourceOrderBefore === firstClubSourceOrderAfter;
      const englandYouthCareer = { age: 17, location: { country: "Angleterre", city: "Cirencester", region: "Gloucestershire" } };
      const englandNearbyMarketLocation = { country: "Angleterre", city: "Gloucester", region: "Gloucestershire" };
      const englandDistantMarketLocation = { country: "Angleterre", city: "London", region: "Greater London" };
      const englandYouthMarketStaysRegional = isEnglishPyramidMarketLocationEligible(englandYouthCareer, englandNearbyMarketLocation) &&
        !isEnglishPyramidMarketLocationEligible(englandYouthCareer, englandDistantMarketLocation);
      const englandSeniorCareerCanSearchNationally = isEnglishPyramidMarketLocationEligible({ age: 18, location: englandYouthCareer.location }, englandDistantMarketLocation);
      const englandUnknownRegionStaysInHomeCity = isEnglishPyramidMarketLocationEligible({ age: 17, location: { country: "Angleterre", city: "Cirencester" } },
        { country: "Angleterre", city: "Cirencester", region: "Gloucestershire" }) &&
        !isEnglishPyramidMarketLocationEligible({ age: 17, location: { country: "Angleterre", city: "Cirencester" } }, englandDistantMarketLocation);
      const standoutYouthPlayerCanAttractDistantClub = isEnglishPyramidMarketLocationEligible(englandYouthCareer, englandDistantMarketLocation, {
        tier: 5, rating: 62, appearances: 12, participation: 0.75, positionNeed: 82
      });
      const ordinaryYouthPlayerCannotAttractDistantClub = !isEnglishPyramidMarketLocationEligible(englandYouthCareer, englandDistantMarketLocation, {
        tier: 5, rating: 55, appearances: 12, participation: 0.75, positionNeed: 82
      });
      const distantClubWithoutPositionNeedCannotRecruitYouth = !isEnglishPyramidMarketLocationEligible(englandYouthCareer, englandDistantMarketLocation, {
        tier: 5, rating: 62, appearances: 12, participation: 0.75, positionNeed: 55
      });
      const domesticStandoutCareer = { age: 15, location: { country: "France", city: "Cirencester", region: "Gloucestershire" }, stats: { rating: 70 } };
      const domesticDistantLocation = { country: "France", city: "London", region: "Greater London" };
      const domesticStandoutCanAttractDistantClub = isDomesticMarketLocationEligible(domesticStandoutCareer, domesticDistantLocation,
        { reputation: 55 }, { rating: 70, appearances: 12, participation: 0.75, positionNeed: 82 });
      const domesticOrdinaryPlayerCannotAttractDistantClub = !isDomesticMarketLocationEligible(domesticStandoutCareer, domesticDistantLocation,
        { reputation: 55 }, { rating: 60, appearances: 12, participation: 0.75, positionNeed: 82 });
      const domesticDistantClubWithoutNeedCannotRecruit = !isDomesticMarketLocationEligible(domesticStandoutCareer, domesticDistantLocation,
        { reputation: 55 }, { rating: 70, appearances: 12, participation: 0.75, positionNeed: 55 });
      const domesticSameRegionRemainsAccessible = isDomesticMarketLocationEligible(domesticStandoutCareer,
        { country: "France", city: "Gloucester", region: "Gloucestershire" }, {}, { rating: 30 });
      const domesticUnderFourteenStaysLocal = !isDomesticMarketLocationEligible({ age: 13, location: { country: "France", city: "Cirencester", region: "Gloucestershire" } },
        domesticDistantLocation, { reputation: 55 }, { rating: 90, appearances: 20, participation: 1, positionNeed: 100 });
      const domesticSeniorCanSearchNationally = isDomesticMarketLocationEligible({ age: 18, location: { country: "Italie", city: "Turin", region: "Piedmont" } },
        { country: "Italie", city: "Rome", region: "Lazio" });
      const domesticExceptionalRuleAppliesAcrossFiveCountries = ["France","Angleterre","Italie","Espagne","Allemagne"].every(country =>
        isDomesticMarketLocationEligible({ age: 16, location: { country, city: "Home", region: "Home Region" }, stats: { rating: 72 } },
          { country, city: "Away", region: "Away Region" }, { reputation: 55 },
          { rating: 72, appearances: 14, participation: 0.8, positionNeed: 75 }));
      const domesticApproachAvailable = getMarketApproachAvailability(marketCareer, "country");
      const abroadApproachUnavailableForYouth = !getMarketApproachAvailability(marketCareer, "abroad");
      const eligibleAbroadCareer = {
        age: 17, seasonNumber: 3, currentClub: { id: "club-17" },
        stats: { rating: 65 }, coachTrust: 60,
        seasons: [{ seasonNumber: 3, appearances: 12, totalTeamMatches: 20 }], marketApproaches: {}
      };
      const abroadApproachAvailableForEligiblePlayer = getMarketApproachAvailability(eligibleAbroadCareer, "abroad");
      eligibleAbroadCareer.marketApproaches["17:3:abroad"] = true;
      const marketApproachCannotBeRepeated = !getMarketApproachAvailability(eligibleAbroadCareer, "abroad");
      const currentClubBeforeMarket = JSON.stringify(marketCareer.currentClub);
      const stayOnlyOptions = getNextClubOptions(marketCareer);
      const stayIsAvailableWithoutExternalOffer = stayOnlyOptions.length === 1 && stayOnlyOptions[0].stayOffer === true && stayOnlyOptions[0].id === "club-actuel";
      marketCareer.interests = [{ id: "club-voisin", name: "Club voisin", city: "Commune voisine", country: "France", distanceKm: 8, locationPrecision: "nearby", contact: true }];
      const stayAndInterestOptions = getNextClubOptions(marketCareer);
      const stayAndExternalInterestAreBothSelectable = stayAndInterestOptions.length === 2 && stayAndInterestOptions.some(item => item.stayOffer) && stayAndInterestOptions.some(item => item.id === "club-voisin");
      marketCareer.seasons[0].endOfSeasonMarket.stayAvailable = false;
      const notRetainedOptions = getNextClubOptions(marketCareer);
      const stayIsRemovedWhenNotRetained = !notRetainedOptions.some(item => item.stayOffer);
      const marketDoesNotTransferAutomatically = JSON.stringify(marketCareer.currentClub) === currentClubBeforeMarket;
      const knownDistanceIsDisplayed = getClubMarketLocationLabel({ city: "Commune voisine", distanceKm: 8 }) === "Commune voisine · 8 km";
      const unknownDistanceIsNotInvented = getClubMarketLocationLabel({ city: "Ville régionale", locationPrecision: "regional" }) === "Ville régionale · secteur régional";

      const legacySave = {
        id: "legacy-mathis1-fixture", age: 11, year: 2033, startYear: 2027,
        seasonNumber: 7, status: "saison-terminee", talent: 48,
        currentClub: { id: "south-cerney", name: "South Cerney Youth FC", type: "amateur", country: "Angleterre", city: "South Cerney" },
        professional: true, academy: false,
        player: { position: "Milieu", qualities: ["Vif d'esprit", "Observateur"], attributes: { vision: 48, technique: 46 } },
        stats: { appearances: 21, goals: 7, assists: 5, rating: 57 },
        seasons: [{ seasonNumber: 6, age: 10, clubName: "South Cerney Youth FC", appearances: 21, goals: 7, assists: 5 }],
        decisions: [{ id: "old-choice", title: "Ancien choix" }],
        clubHistory: [{ age: 8, club: "Cirencester Town FC", nextClub: "South Cerney Youth FC" }]
      };
      const legacyClubBefore = legacySave.currentClub.id;
      const legacyHistoryBefore = JSON.stringify(legacySave.clubHistory);
      const migratedLegacySave = ensureCareerShape(legacySave);
      const migratedClubAfterFirstPass = migratedLegacySave.currentClub.id;
      const migratedLegacySaveAgain = ensureCareerShape(migratedLegacySave);
      const migrationPreservesChosenClub = migratedLegacySaveAgain.currentClub.id === legacyClubBefore && migratedClubAfterFirstPass === legacyClubBefore && JSON.stringify(migratedLegacySaveAgain.clubHistory) === legacyHistoryBefore;
      const migrationPreservesCareerRecord = migratedLegacySaveAgain.stats.appearances === 21 && migratedLegacySaveAgain.stats.goals === 7 && migratedLegacySaveAgain.stats.assists === 5 && migratedLegacySaveAgain.seasons.length === 1 && migratedLegacySaveAgain.seasons[0].clubName === "South Cerney Youth FC";
      const migrationDoesNotInventProfessionalStatus = migratedLegacySaveAgain.professional === false && migratedLegacySaveAgain.currentClub.type === "amateur";
      const playerRatingBeforeRivals = rivalCareer.stats.rating;
      const rivalSnapshots = simulateCareerRivals(rivalCareer, { age: 12, totalTeamMatches: 22 });
      const rivalSeed = (id, level, potential, consistency) => ({
        id: "youth-rival-" + id, firstName: "Rival", lastName: String(id),
        position: id === 1 ? "Attaquant" : "Milieu", age: 12, level,
        potential, consistency, developmentFactor: 1, seasons: [], injuryHistory: []
      });
      const youngTrajectory = {
        age: 12, currentClub: { name: "Club test" }, stats: { rating: 40 },
        rivals: [
          rivalSeed(1, 40, 90, .9), rivalSeed(2, 40, 40, .9),
          rivalSeed(3, 42, 90, .7), rivalSeed(4, 38, 75, .6), rivalSeed(5, 45, 80, .8)
        ]
      };
      const youngBefore = youngTrajectory.rivals.map(rival => rival.level);
      const youngAfter = simulateCareerRivals(youngTrajectory, { age: 12, totalTeamMatches: 20 }, () => .5);
      const olderTrajectory = {
        age: 32, currentClub: { name: "Club test" }, stats: { rating: 40 },
        rivals: [
          rivalSeed(1, 65, 90, .9), rivalSeed(2, 64, 88, .8),
          rivalSeed(3, 62, 86, .7), rivalSeed(4, 60, 84, .6), rivalSeed(5, 58, 82, .8)
        ]
      };
      const representativeStartLocations = [
        { city: "Nice", region: "Alpes-Maritimes", country: "France" },
        { city: "London", region: "Westminster", country: "Angleterre" },
        { city: "Milan", region: "Milan", country: "Italie" },
        { city: "Barcelona", region: "Barcelona", country: "Espagne" },
        { city: "Munich", region: "Bavaria", country: "Allemagne" }
      ].map(place => {
        const location = cityToLocation(place);
        const clubs = getStartClubOptions(location, 11);
        return {
          country: place.country,
          resolvedCountry: location.country,
          clubCount: clubs.length,
          clubs: clubs.map(club => club.name),
          hasClubPool: clubs.length > 0
        };
      });
      const allFiveCountriesHaveStartClubPools = representativeStartLocations.every(item =>
        item.resolvedCountry === item.country && item.hasClubPool);
      const unverifiedInternationalFallbackDiagnostics = ["Angleterre", "Italie", "Espagne", "Allemagne"].map(country => {
        const unknownCity = { city: "__UNMAPPED_TEST_CITY_948271__", region: "__UNMAPPED_TEST_REGION_948271__", country };
        const location = cityToLocation(unknownCity);
        return { country, hub: getCityClubHubName(unknownCity), unverifiedLocation: location.unverifiedLocation,
          clubCount: getStartClubOptions(location, 11).length };
      });
      const unverifiedInternationalFallbacksAreBlocked = unverifiedInternationalFallbackDiagnostics.every(item =>
        item.hub === null && item.unverifiedLocation === true && item.clubCount === 0);
      const fiveCountryFootballSystems = ["France", "Angleterre", "Italie", "Espagne", "Allemagne"].every(country =>
        getCareerFootballCountry({ footballCountry: country, location: { country: "France" } }) === country);
      const birthplaceCountryOverridesCurrentFallback = getCareerFootballCountry({
        player: { birthCountry: "Italie" }, location: { country: "France" }
      }) === "Italie";
      const legacyCareerUsesKnownLocationCountry = getCareerFootballCountry({ location: { country: "Espagne" } }) === "Espagne";
      const olderBefore = olderTrajectory.rivals.map(rival => rival.level);
      const olderAfter = simulateCareerRivals(olderTrajectory, { age: 32, totalTeamMatches: 20 }, () => .5);
      const trainingBase = [{id:"base-a",title:"Base A"},{id:"base-b",title:"Base B"},{id:"base-c",title:"Base C"},{id:"base-d",title:"Base D"}];
      const adaptiveTrainingByAge = [6, 10, 14, 17].map(age => getAdaptiveTrainingChoices({
        age, developmentObjective:"progress",
        player:{position:"Milieu",attributes:Object.fromEntries(ATTRIBUTE_KEYS.map(key => [key,40]))}
      }, trainingBase));
      const adaptiveTrainingHasThreeDistinctChoices = adaptiveTrainingByAge.every(choices =>
        choices.length === 3 && new Set(choices.map(choice => choice.id)).size === 3);
      const ageTrainingOptionsAreDistinct = new Set(adaptiveTrainingByAge.map(choices => choices[0].detail)).size === 4;
       const trainingNarrativeCoverage = [
 'train-scan-before-receive','train-first-touch-space','train-switch-play','train-defensive-transition',
 'train-timing-runs','train-finishing-variety','train-press-resistance','train-support-angle',
 'train-aerial-timing','train-combination-play','train-change-of-rhythm','train-set-piece-delivery',
 'keeper-cross-claim','keeper-rebound-control','keeper-angle-reduction','keeper-one-on-one',
 'keeper-communication','keeper-short-build','keeper-set-position','keeper-high-ball'
].every(id=>{const narrative=getTrainingNarrative(id,id);return narrative.coach.length>35&&narrative.teammate.length>25;});
const trainingNarrativesAreDistinct = new Set(['train-scan-before-receive','train-first-touch-space','train-switch-play','keeper-cross-claim'].map(id=>getTrainingNarrative(id,id).coach)).size===4;
      const chapterBase = { age: 15, seasonNumber: 2, player: { firstName: "Mathis" }, currentClub: { name: "Club actuel" }, seasons: [] };
      const firstChapter = buildSeasonChapterScene({ ...chapterBase, seasonNumber: 1 });
      const newClubChapter = buildSeasonChapterScene({ ...chapterBase, clubHistory: [{ age: 15, nextClub: "Club actuel" }] });
      const injuryChapter = buildSeasonChapterScene({ ...chapterBase, seasons: [{ seasonNumber: 1, injury: { weeks: 8 } }] });
      const limitedMinutesChapter = buildSeasonChapterScene({ ...chapterBase, seasons: [{ seasonNumber: 1, appearances: 2, totalTeamMatches: 20 }] });
      const lowMinutesWithAssistsChapter = buildSeasonChapterScene({ ...chapterBase, seasons: [{ seasonNumber: 1, appearances: 2, totalTeamMatches: 20, assists: 5 }] });
      const positionChangeChapter = buildSeasonChapterScene({ ...chapterBase, seasons: [{ seasonNumber: 1, appearances: 18, starts: 16, totalTeamMatches: 20, rating: 76, positionChange: { from: "Milieu", to: "Attaquant" } }] });
      const decisiveNarrativeContextHasPriority = lowMinutesWithAssistsChapter.id.includes("limited-minutes") &&
        positionChangeChapter.id.includes("position-change");
      const seasonNarrativeRespondsToRealContext = firstChapter.id.includes("first-season") &&
        newClubChapter.id.includes("new-club") && injuryChapter.id.includes("injury") &&
        limitedMinutesChapter.id.includes("limited-minutes");
      const seasonNarrativeDoesNotInventRecruitment = !firstChapter.lines.some(line =>
        /recruteur|offre|essai|recrut/i.test(line.line));
       const seasonalAnchorGroups = [
         [{id:'control',skills:{control:1}},{id:'train-dribble',skills:{dribbling:1}},{id:'passing',skills:{passing:1}},{id:'games',skills:{technique:1}}],
         [{id:'finish',skills:{finishing:1}},{id:'vision',skills:{vision:1}},{id:'defend',skills:{defending:1}},{id:'weak-foot',skills:{control:1}}],
         [{id:'train-pace',skills:{acceleration:1}},{id:'stamina',skills:{stamina:1}},{id:'balance',skills:{power:1}},{id:'recovery',skills:{stamina:.5}}],
         [{id:'train-role',skills:{positioning:1}},{id:'versatile',skills:{vision:1}},{id:'composure',skills:{composure:1}},{id:'coordination',skills:{technique:1}}]
       ];
       const seasonalAnchorIds = [1,3,4].map(seasonNumber => getNonRepeatingTrainingChoices({seasonNumber,player:{position:'Attaquant',attributes:Object.fromEntries(ATTRIBUTE_KEYS.map(key=>[key,40]))}},seasonalAnchorGroups).map(choice=>choice.id));
       const trainingRotationPreservesCoreDevelopment = seasonalAnchorIds[0].includes('train-dribble') && seasonalAnchorIds[1].includes('train-pace') && seasonalAnchorIds[2].includes('train-role');
       const rotationPool = [[
  {id:'rotate-a',title:'A',skills:{passing:.5,vision:.3}},{id:'rotate-b',title:'B',skills:{finishing:.5,control:.3}},
  {id:'rotate-c',title:'C',skills:{defending:.5,positioning:.3}},{id:'rotate-d',title:'D',skills:{stamina:.5,agility:.3}}
],[
  {id:'rotate-e',title:'E',skills:{dribbling:.5,pace:.3}},{id:'rotate-f',title:'F',skills:{aerial:.5,power:.3}},
  {id:'rotate-g',title:'G',skills:{composure:.5,technique:.3}},{id:'rotate-h',title:'H',skills:{reflexes:.5,handling:.3}}
]];
const rotationCareer={seasonNumber:1,decisions:[],player:{position:'Milieu',attributes:Object.fromEntries(ATTRIBUTE_KEYS.map(key=>[key,40]))}};
const rotationFirst=getNonRepeatingTrainingChoices(rotationCareer,rotationPool);
rotationCareer.decisions.push({seasonNumber:1,index:0,choiceId:rotationFirst[0].id});rotationCareer.seasonNumber=2;
const rotationSecond=getNonRepeatingTrainingChoices(rotationCareer,rotationPool);
const trainingRotationAvoidsRecentChoice=rotationFirst.length===4&&rotationSecond.length===4&&!rotationSecond.some(choice=>choice.id===rotationFirst[0].id);
const trainingRotationOffersVariedSkills=rotationSecond.every((choice,index)=>rotationSecond.slice(index+1).every(other=>Object.keys(choice.skills||{}).filter(key=>Object.prototype.hasOwnProperty.call(other.skills||{},key)).length<2));
      const objectiveTrainingOptions = ["progress","playing-time","competition"].map(objective =>
        getAdaptiveTrainingChoices({age:14,developmentObjective:objective,player:{position:"Milieu",attributes:Object.fromEntries(ATTRIBUTE_KEYS.map(key => [key,40]))}}, trainingBase)[2]);
      const developmentObjectivesHaveDistinctTrainingEffects = new Set(objectiveTrainingOptions.map(choice => choice.title)).size === 3 &&
        objectiveTrainingOptions.some(choice => Number(choice.impact?.playingTime || 0) > 0) &&
        objectiveTrainingOptions.some(choice => Number(choice.impact?.exposure || 0) > 0);
      const goalkeeperPressureChoice = getAdaptiveTrainingChoices({age:16,developmentObjective:"competition",player:{position:"Gardien",attributes:Object.fromEntries(ATTRIBUTE_KEYS.map(key => [key,40]))}},trainingBase)[2];
      const attackerPressureChoice = getAdaptiveTrainingChoices({age:16,developmentObjective:"competition",player:{position:"Attaquant",attributes:Object.fromEntries(ATTRIBUTE_KEYS.map(key => [key,40]))}},trainingBase)[2];
      const trainingRespectsPosition = goalkeeperPressureChoice.skills.reflexes > 0 && attackerPressureChoice.skills.finishing > 0;
       const seasonDevelopmentFixture = {
 decisions:['Ancien choix 1','Ancien choix 2'],
 decisionChoices:[{index:1,title:'Travail tactique'},{index:0,title:'Conduite de balle'}],
 trainingSkillGains:['+0.2 dribble'],competitionSkillGains:['+0.1 sang-froid'],experienceLearning:['+0.1 vision du jeu'],skillGains:['+0.2 dribble','+0.1 sang-froid','+0.1 vision du jeu']
};
const seasonDevelopmentSummary = getSeasonDevelopmentSummary(seasonDevelopmentFixture);
const seasonReportSeparatesTrainingAndCompetitionAndMatchLearning = seasonDevelopmentSummary.decisions.length===2 && seasonDevelopmentSummary.decisions[0].title==='Conduite de balle' && seasonDevelopmentSummary.trainingGains.length===1 && seasonDevelopmentSummary.competitionGains.length===1 && seasonDevelopmentSummary.matchExperience.length===1 && seasonDevelopmentSummary.totalGains.length===3;
const legacySeasonFixture = getSeasonDevelopmentSummary({decisions:['Ancien choix 1','Ancien choix 2'],skillGains:['+0.1 contrôle']});
const legacySeasonReportRemainsSafe = legacySeasonFixture.decisions.length===2 && legacySeasonFixture.decisions[0].title==='Ancien choix 1' && legacySeasonFixture.trainingGains.length===0 && legacySeasonFixture.totalGains.length===1;

      const previousSeasonFixture={seasonNumber:1,position:'Milieu',appearances:10,totalTeamMatches:20,starts:4,goals:2,assists:3,rating:52};
      const currentSeasonFixture={seasonNumber:2,position:'Attaquant',appearances:15,totalTeamMatches:25,starts:9,goals:6,assists:4,rating:61};
      const seasonComparison=getSeasonComparison(currentSeasonFixture,previousSeasonFixture);
      const seasonComparisonTracksContext = seasonComparison.available && seasonComparison.appearances.delta===5 && seasonComparison.participation.delta===10 && seasonComparison.starts.delta===5 && seasonComparison.goals.delta===4 && seasonComparison.assists.delta===1 && seasonComparison.positionChanged;
      const firstSeasonComparisonIsHonest = !getSeasonComparison(currentSeasonFixture,null).available;
      const missingMatchTotalsDoNotInventParticipation = getSeasonComparison({appearances:8},{appearances:10}).participation.current===null && getSeasonComparison({appearances:8},{appearances:10}).participation.delta===null;
      const attributeTrendFixture={attributesBefore:{control:40,technique:50,passing:60},attributesAfter:{control:45,technique:50,passing:55}};
      const attributeTrend=getSeasonAttributeChanges(attributeTrendFixture);
      const attributeProgressionClassifiesAllTrends=attributeTrend.available&&attributeTrend.improved.length===1&&attributeTrend.improved[0].key==='control'&&attributeTrend.improved[0].delta===1&&attributeTrend.stable.length===1&&attributeTrend.stable[0].key==='technique'&&attributeTrend.regressed.length===1&&attributeTrend.regressed[0].key==='passing'&&attributeTrend.regressed[0].delta===-1;
      const legacyAttributeSnapshotDoesNotInventProgress=!getSeasonAttributeChanges({attributesAfter:{control:55}}).available&&!getSeasonAttributeChanges({attributesBefore:{control:40}}).available;
      const partialAttributeSnapshotOnlyComparesKnownValues=getSeasonAttributeChanges({attributesBefore:{control:40,technique:50},attributesAfter:{control:45}}).compared===1;
      const careerChaptersProgressWithAge = [6,10,14,17,22,27,32,36].map(age =>
        getCareerChapter({age}).title);
      const careerChaptersAreAgeSpecific = new Set(careerChaptersProgressWithAge).size === careerChaptersProgressWithAge.length;
      return {
        cases,
        fiveCountryFootballSystems,
        representativeStartLocations,
        allFiveCountriesHaveStartClubPools,
        unverifiedInternationalFallbacksAreBlocked,
        unverifiedInternationalFallbackDiagnostics,
        birthplaceCountryOverridesCurrentFallback,
        legacyCareerUsesKnownLocationCountry,
        injuryRiskNoMatches: calculateSeasonInjuryRisk({ age: 12, appearances: 0, totalMatches: 20 }),
        ageFactors: [5, 8, 10, 13, 16, 18].map(age => [age, getAcademyRecruitmentAgeFactor(age)]),
        recruitmentStages,
        recruitmentLabels,
        weakRecruitmentIndex,
        strongRecruitmentIndex,
        rivalCount: rivalSnapshots.length,
        rivalsHaveIndependentSeasonHistory: rivalCareer.rivals.every(rival => rival.seasons.length === 1),
        playerRatingBeforeRivals,
        playerRatingAfterRivals: rivalCareer.stats.rating,
        youngRivalImproved: youngAfter[0].level > youngBefore[0],
        cappedRivalStagnated: youngAfter[1].level === youngBefore[1],
        olderRivalsDeclined: olderTrajectory.rivals.every((rival, index) => rival.level < olderBefore[index]),
        rivalPotentialsPersisted: youngTrajectory.rivals.every(rival => typeof rival.potential === "number"),
        migrationPreservesChosenClub,
        migrationPreservesCareerRecord,
        migrationDoesNotInventProfessionalStatus,
        noMatchLearningIsZero: Object.keys(noMatchLearning).length === 0,
        youthLearnsMoreThanOlderPlayer: youthMatchLearning.vision > seniorMatchLearning.vision,
        midfielderDeclineStartsAt30,
        goalkeeperDeclineWaitsUntil34,
        noExposureNoDecline,
        localClubEligibilityContract,
        unknownClubDoesNotInheritReferenceCity,
        stayIsAvailableWithoutExternalOffer,
        stayAndExternalInterestAreBothSelectable,
        stayIsRemovedWhenNotRetained,
        marketDoesNotTransferAutomatically,
        knownDistanceIsDisplayed,
        unknownDistanceIsNotInvented,
        firstClubPrioritizesKnownProximity,
        firstClubOptionsStayLimited,
        firstClubOptionsDoNotMutateSource,
        englandYouthMarketStaysRegional,
        englandSeniorCareerCanSearchNationally,
        englandUnknownRegionStaysInHomeCity,
        standoutYouthPlayerCanAttractDistantClub,
        ordinaryYouthPlayerCannotAttractDistantClub,
        distantClubWithoutPositionNeedCannotRecruitYouth,
        domesticStandoutCanAttractDistantClub,
        domesticOrdinaryPlayerCannotAttractDistantClub,
        domesticDistantClubWithoutNeedCannotRecruit,
        domesticSameRegionRemainsAccessible,
        domesticUnderFourteenStaysLocal,
        domesticSeniorCanSearchNationally,
        domesticExceptionalRuleAppliesAcrossFiveCountries,
        domesticApproachAvailable,
        abroadApproachUnavailableForYouth,
        abroadApproachAvailableForEligiblePlayer,
        marketApproachCannotBeRepeated,
        adaptiveTrainingHasThreeDistinctChoices,
        ageTrainingOptionsAreDistinct,
        trainingNarrativeCoverage,
        trainingNarrativesAreDistinct,
        seasonNarrativeRespondsToRealContext,
        decisiveNarrativeContextHasPriority,
        seasonNarrativeDoesNotInventRecruitment,
        trainingRotationAvoidsRecentChoice,
        trainingRotationOffersVariedSkills,
        developmentObjectivesHaveDistinctTrainingEffects,
        trainingRespectsPosition,
        seasonReportSeparatesTrainingAndCompetitionAndMatchLearning,
        legacySeasonReportRemainsSafe,
        seasonComparisonTracksContext,
        firstSeasonComparisonIsHonest,
        missingMatchTotalsDoNotInventParticipation,
        attributeProgressionClassifiesAllTrends,
        legacyAttributeSnapshotDoesNotInventProgress,
        partialAttributeSnapshotOnlyComparesKnownValues,
        careerChaptersAreAgeSpecific
      };
    });
    const invalid = contract.cases.filter(item =>
      item.decisionCount !== 2 ||
      item.choiceCounts.length !== 2 ||
      item.choiceCounts.some(count => count !== 3) ||
      item.duplicateIds || item.emptyChoices
    );
    if (invalid.length) throw new Error("Contrat Mathis1 non respecté : chaque saison doit présenter deux décisions de trois choix distincts. " + JSON.stringify(invalid));
    if (!contract.adaptiveTrainingHasThreeDistinctChoices ||
        !contract.ageTrainingOptionsAreDistinct ||
        !contract.trainingNarrativeCoverage ||
        !contract.trainingNarrativesAreDistinct ||
        !contract.seasonNarrativeRespondsToRealContext ||
        !contract.decisiveNarrativeContextHasPriority ||
        !contract.seasonNarrativeDoesNotInventRecruitment ||
        !contract.trainingRotationAvoidsRecentChoice ||
        !contract.trainingRotationOffersVariedSkills ||
        !contract.developmentObjectivesHaveDistinctTrainingEffects ||
        !contract.trainingRespectsPosition ||
        !contract.careerChaptersAreAgeSpecific ||
        !contract.seasonReportSeparatesTrainingAndCompetitionAndMatchLearning ||
        !contract.legacySeasonReportRemainsSafe ||
        !contract.seasonComparisonTracksContext ||
        !contract.firstSeasonComparisonIsHonest ||
        !contract.missingMatchTotalsDoNotInventParticipation ||
        !contract.attributeProgressionClassifiesAllTrends ||
        !contract.legacyAttributeSnapshotDoesNotInventProgress ||
        !contract.partialAttributeSnapshotOnlyComparesKnownValues) {
      throw new Error("Les choix de développement doivent varier selon l'âge, l'objectif et le poste, et les chapitres de carrière doivent évoluer avec l'âge : " + JSON.stringify({
        adaptiveTrainingHasThreeDistinctChoices: contract.adaptiveTrainingHasThreeDistinctChoices,
        ageTrainingOptionsAreDistinct: contract.ageTrainingOptionsAreDistinct,
        trainingNarrativeCoverage: contract.trainingNarrativeCoverage,
        trainingNarrativesAreDistinct: contract.trainingNarrativesAreDistinct,
        seasonNarrativeRespondsToRealContext: contract.seasonNarrativeRespondsToRealContext,
        decisiveNarrativeContextHasPriority: contract.decisiveNarrativeContextHasPriority,
        seasonNarrativeDoesNotInventRecruitment: contract.seasonNarrativeDoesNotInventRecruitment,
        trainingRotationAvoidsRecentChoice: contract.trainingRotationAvoidsRecentChoice,
        trainingRotationOffersVariedSkills: contract.trainingRotationOffersVariedSkills,
        developmentObjectivesHaveDistinctTrainingEffects: contract.developmentObjectivesHaveDistinctTrainingEffects,
        trainingRespectsPosition: contract.trainingRespectsPosition,
        careerChaptersAreAgeSpecific: contract.careerChaptersAreAgeSpecific
      }));
    }
    if (!contract.allFiveCountriesHaveStartClubPools) {
      throw new Error("Chaque pays de naissance doit pouvoir proposer au moins un bassin de clubs de départ dans le bon pays : " + JSON.stringify(contract.representativeStartLocations));
    }
    if (!contract.unverifiedInternationalFallbacksAreBlocked) {
      throw new Error("Une ville internationale sans bassin local documenté ne doit pas hériter artificiellement d'un relais national : " + JSON.stringify(contract.unverifiedInternationalFallbackDiagnostics));
    }
    if (!contract.fiveCountryFootballSystems || !contract.birthplaceCountryOverridesCurrentFallback || !contract.legacyCareerUsesKnownLocationCountry) {
      throw new Error("Le modèle Mathis1 doit identifier correctement le pays footballistique parmi les cinq pays et préserver la compatibilité des anciennes sauvegardes.");
    }
    if (contract.injuryRiskNoMatches !== 0) throw new Error("Une saison sans match ne doit pas générer de risque d'exposition aux blessures.");
    if (contract.ageFactors.some(([age, factor]) => age < 8 && factor !== 0)) {
      throw new Error("Un suivi de centre ne peut pas être déclenché avant l'âge prévu par le modèle.");
    }
    if (contract.recruitmentStages.join(",") !== "trial-invitation,offer,trial-failed,signed" ||
        !contract.recruitmentLabels.includes("Observation sans invitation") ||
        !contract.recruitmentLabels.includes("Invitation à un essai") ||
        !contract.recruitmentLabels.includes("Offre reçue") ||
        !contract.recruitmentLabels.includes("Essai non concluant") ||
        !contract.recruitmentLabels.includes("Proposition acceptée")) {
      throw new Error("Les observations, invitations, offres, échecs d'essai et signatures doivent rester des étapes distinctes : " + JSON.stringify({stages:contract.recruitmentStages,labels:contract.recruitmentLabels}));
    }
    if (!(contract.strongRecruitmentIndex > contract.weakRecruitmentIndex)) {
      throw new Error("Les performances de saison doivent influencer l'indice de recrutement.");
    }
    if (contract.rivalCount !== 5 || !contract.rivalsHaveIndependentSeasonHistory ||
        contract.playerRatingBeforeRivals !== contract.playerRatingAfterRivals ||
        !contract.youngRivalImproved || !contract.cappedRivalStagnated ||
        !contract.olderRivalsDeclined || !contract.rivalPotentialsPersisted) {
      throw new Error("Les concurrents doivent avoir des trajectoires individuelles : progression, stagnation au potentiel et déclin avec l'âge. " + JSON.stringify({
        youngRivalImproved: contract.youngRivalImproved,
        cappedRivalStagnated: contract.cappedRivalStagnated,
        olderRivalsDeclined: contract.olderRivalsDeclined,
        rivalPotentialsPersisted: contract.rivalPotentialsPersisted
      }));
    }
    if (!Object.values(contract.localClubEligibilityContract).every(Boolean)) {
      throw new Error("Les clubs proposés doivent respecter l’âge, conserver la proximité connue et éviter les doublons : " + JSON.stringify(contract.localClubEligibilityContract));
    }
    if (!contract.unknownClubDoesNotInheritReferenceCity) {
      throw new Error("Un club régional sans localisation vérifiée ne doit pas hériter de la ville-relais comme s'il y était situé.");
    }
    if (!contract.firstClubPrioritizesKnownProximity ||
        !contract.firstClubOptionsStayLimited ||
        !contract.firstClubOptionsDoNotMutateSource) {
      throw new Error("Le premier choix doit privilégier la proximité connue, limiter les options et ne pas modifier la base des clubs : " + JSON.stringify({
        firstClubPrioritizesKnownProximity: contract.firstClubPrioritizesKnownProximity,
        firstClubOptionsStayLimited: contract.firstClubOptionsStayLimited,
        firstClubOptionsDoNotMutateSource: contract.firstClubOptionsDoNotMutateSource
      }));
    }
    if (!contract.englandYouthMarketStaysRegional ||
        !contract.englandSeniorCareerCanSearchNationally ||
        !contract.englandUnknownRegionStaysInHomeCity ||
        !contract.standoutYouthPlayerCanAttractDistantClub ||
        !contract.ordinaryYouthPlayerCannotAttractDistantClub ||
        !contract.distantClubWithoutPositionNeedCannotRecruitYouth) {
      throw new Error("Le marché anglais doit rester régional sauf exception sportive crédible : " + JSON.stringify({
        englandYouthMarketStaysRegional: contract.englandYouthMarketStaysRegional,
        englandSeniorCareerCanSearchNationally: contract.englandSeniorCareerCanSearchNationally,
        englandUnknownRegionStaysInHomeCity: contract.englandUnknownRegionStaysInHomeCity,
        standoutYouthPlayerCanAttractDistantClub: contract.standoutYouthPlayerCanAttractDistantClub,
        ordinaryYouthPlayerCannotAttractDistantClub: contract.ordinaryYouthPlayerCannotAttractDistantClub,
        distantClubWithoutPositionNeedCannotRecruitYouth: contract.distantClubWithoutPositionNeedCannotRecruitYouth
      }));
    }
    if (!contract.domesticStandoutCanAttractDistantClub ||
        !contract.domesticOrdinaryPlayerCannotAttractDistantClub ||
        !contract.domesticDistantClubWithoutNeedCannotRecruit ||
        !contract.domesticSameRegionRemainsAccessible ||
        !contract.domesticUnderFourteenStaysLocal ||
        !contract.domesticSeniorCanSearchNationally ||
        !contract.domesticExceptionalRuleAppliesAcrossFiveCountries) {
      throw new Error("Le marché national doit autoriser les exceptions sportives crédibles dans les cinq pays sans supprimer les garde-fous d'âge et de besoin du club.");
    }
    if (!contract.domesticApproachAvailable ||
        !contract.abroadApproachUnavailableForYouth ||
        !contract.abroadApproachAvailableForEligiblePlayer ||
        !contract.marketApproachCannotBeRepeated) {
      throw new Error("Les démarches de mercato doivent respecter les seuils d’âge et de niveau, et rester limitées à une tentative par mercato : " + JSON.stringify({
        domesticApproachAvailable: contract.domesticApproachAvailable,
        abroadApproachUnavailableForYouth: contract.abroadApproachUnavailableForYouth,
        abroadApproachAvailableForEligiblePlayer: contract.abroadApproachAvailableForEligiblePlayer,
        marketApproachCannotBeRepeated: contract.marketApproachCannotBeRepeated
      }));
    }
    if (!contract.stayIsAvailableWithoutExternalOffer ||
        !contract.stayAndExternalInterestAreBothSelectable ||
        !contract.stayIsRemovedWhenNotRetained ||
        !contract.marketDoesNotTransferAutomatically ||
        !contract.knownDistanceIsDisplayed ||
        !contract.unknownDistanceIsNotInvented) {
      throw new Error("Le marché de l'intersaison doit préserver le club actuel, afficher uniquement les distances connues et ne jamais transférer automatiquement : " + JSON.stringify({
        stayIsAvailableWithoutExternalOffer: contract.stayIsAvailableWithoutExternalOffer,
        stayAndExternalInterestAreBothSelectable: contract.stayAndExternalInterestAreBothSelectable,
        stayIsRemovedWhenNotRetained: contract.stayIsRemovedWhenNotRetained,
        marketDoesNotTransferAutomatically: contract.marketDoesNotTransferAutomatically,
        knownDistanceIsDisplayed: contract.knownDistanceIsDisplayed,
        unknownDistanceIsNotInvented: contract.unknownDistanceIsNotInvented
      }));
    }
    if (!contract.migrationPreservesChosenClub || !contract.migrationPreservesCareerRecord || !contract.migrationDoesNotInventProfessionalStatus) {
      throw new Error("La migration doit conserver le club choisi et l'historique sans inventer de statut professionnel : " + JSON.stringify({
        migrationPreservesChosenClub: contract.migrationPreservesChosenClub,
        migrationPreservesCareerRecord: contract.migrationPreservesCareerRecord,
        migrationDoesNotInventProfessionalStatus: contract.migrationDoesNotInventProfessionalStatus
      }));
    }
    if (!contract.noMatchLearningIsZero || !contract.youthLearnsMoreThanOlderPlayer ||
        !contract.midfielderDeclineStartsAt30 || !contract.goalkeeperDeclineWaitsUntil34 || !contract.noExposureNoDecline) {
      throw new Error("L'expérience de match et le déclin lié à l'âge doivent respecter l'exposition et les seuils par poste : " + JSON.stringify({
        noMatchLearningIsZero: contract.noMatchLearningIsZero,
        youthLearnsMoreThanOlderPlayer: contract.youthLearnsMoreThanOlderPlayer,
        midfielderDeclineStartsAt30: contract.midfielderDeclineStartsAt30,
        goalkeeperDeclineWaitsUntil34: contract.goalkeeperDeclineWaitsUntil34,
        noExposureNoDecline: contract.noExposureNoDecline
      }));
    }
    if (pageErrors.length) throw new Error("Erreurs JavaScript : " + pageErrors.join(" | "));
    console.log("Contrat Mathis1 : 24 profils âge/poste, deux décisions et trois choix distincts : OK");
    console.log("Contrôles de base âge/recrutement et blessures : OK");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
