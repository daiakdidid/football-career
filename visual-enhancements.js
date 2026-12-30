/* Logos Wikimedia Commons + écusson typographique de secours.
   Seuls les fichiers dont le titre correspond au club sont affichés. */
(() => {
  const logoCache = new Map();
  const normalize = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const initials = name => {
    const words = String(name || "").replace(/\b(football|club|fc|afc|sc|ac|the)\b/gi," ").trim().split(/\s+/).filter(Boolean);
    return (words.length > 1 ? words.slice(0,2).map(word=>word[0]).join("") : (words[0] || "FC").slice(0,2)).toUpperCase();
  };
  async function findClubLogo(name) {
    if (logoCache.has(name)) return logoCache.get(name);
    const task = (async () => {
      try {
        const url = new URL("https://commons.wikimedia.org/w/api.php");
        url.search = new URLSearchParams({
          action:"query",generator:"search",gsrsearch:name+" football club crest logo",
          gsrnamespace:"6",gsrlimit:"8",prop:"imageinfo",iiprop:"url|extmetadata",
          iiurlwidth:"180",format:"json",origin:"*"
        });
        const response = await fetch(url);
        if (!response.ok) return null;
        const data = await response.json();
        const tokens = normalize(name).split(/[^a-z0-9]+/).filter(t=>t.length>2 && !["football","club","association"].includes(t));
        const candidates = Object.values(data.query?.pages || {}).map(page => {
          const title = normalize(page.title);
          const info = page.imageinfo?.[0];
          const matchCount = tokens.filter(token=>title.includes(token)).length;
          const logoWord = /logo|crest|badge|emblem|escudo|wappen/.test(title);
          return {info,matchCount,logoWord,title:page.title};
        }).filter(item=>item.info && item.matchCount >= Math.max(1,Math.ceil(tokens.length * 0.6)) && item.logoWord);
        candidates.sort((a,b)=>(b.matchCount*3+Number(b.logoWord))-(a.matchCount*3+Number(a.logoWord)));
        const chosen = candidates[0];
        if (!chosen) return null;
        return {url:chosen.info.thumburl || chosen.info.url,source:"https://commons.wikimedia.org/wiki/"+encodeURIComponent(chosen.title.replace(/ /g,"_")),title:chosen.title};
      } catch { return null; }
    })();
    logoCache.set(name,task);
    return task;
  }
  function decorateClubButton(button) {
    if (button.dataset.visualCrestReady === "1") return;
    const label = button.querySelector(".first-club-summary strong") || button.querySelector("span strong");
    if (!label) return;
    const fullName = label.textContent.split(":")[0].trim();
    if (!fullName) return;
    button.dataset.visualCrestReady = "1";
    const crest = document.createElement("span");
    crest.className = "club-crest is-loading";
    crest.setAttribute("aria-label","Écusson de "+fullName);
    crest.textContent = initials(fullName);
    button.insertBefore(crest,button.firstChild);
    findClubLogo(fullName).then(logo => {
      crest.classList.remove("is-loading");
      if (!logo || !crest.isConnected) return;
      const image = document.createElement("img");
      image.src = logo.url;
      image.alt = "Logo de "+fullName;
      image.loading = "lazy";
      image.referrerPolicy = "no-referrer";
      image.onerror = () => { image.remove(); };
      image.title = "Source Wikimedia Commons : "+logo.title+" (voir la page du fichier pour les crédits et la licence)";
      crest.replaceChildren(image);
      crest.dataset.source = logo.source;
    });
  }
  function enhance(root=document) {
    root.querySelectorAll?.(".club-button").forEach(decorateClubButton);
  }
  const start = () => {
    enhance();
    const observer = new MutationObserver(records => records.forEach(record => {
      record.addedNodes.forEach(node => {
        if (node.nodeType === 1) {
          if (node.matches?.(".club-button")) decorateClubButton(node);
          enhance(node);
        }
      });
    }));
    observer.observe(document.querySelector("#app") || document.body,{childList:true,subtree:true});
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();
