// Klok en datum
const klok = document.getElementById("klok");
const datum = document.getElementById("datum");
const tijdzone = "Europe/Amsterdam";
const tijdOpmaak = new Intl.DateTimeFormat("nl-NL", {
  timeZone: tijdzone,
  timeStyle: "medium"
});
const datumOpmaak = new Intl.DateTimeFormat("nl-NL", {
  timeZone: tijdzone,
  dateStyle: "full"
});

function werkKlokBij() {
  const nu = new Date();
  klok.textContent = tijdOpmaak.format(nu);
  datum.textContent = datumOpmaak.format(nu);
}

werkKlokBij();
setInterval(werkKlokBij, 1000);

// Weer voor Zoetermeer
const weer = document.getElementById("weer");
const weerUrl = "https://api.open-meteo.com/v1/forecast" +
  "?latitude=52.06&longitude=4.49" +
  "&current=temperature_2m,weather_code,is_day" +
  "&timezone=Europe%2FAmsterdam";

function kiesWeer(code, isDag) {
  if (code === 0) return ["zon", isDag ? "☀️ Zonnig" : "🌙 Helder"];
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return ["sneeuw", "❄️ Sneeuw"];
  }
  if ([95, 96, 99].includes(code)) return ["regen", "⛈️ Onweer"];
  if (code >= 51) return ["regen", "🌧️ Regen"];
  if (code === 45 || code === 48) return ["bewolkt", "🌫️ Mist"];
  return ["bewolkt", "☁️ Bewolkt"];
}

async function haalWeerOp() {
  try {
    const reactie = await fetch(weerUrl);
    if (!reactie.ok) throw new Error("Weer niet beschikbaar");

    const gegevens = await reactie.json();
    const { temperature_2m, weather_code, is_day } = gegevens.current;
    const isDag = is_day === 1;
    const [achtergrond, beschrijving] = kiesWeer(weather_code, isDag);

    document.body.dataset.weer = achtergrond;
    document.body.classList.toggle("nacht", !isDag);
    weer.textContent = beschrijving + " · " + Math.round(temperature_2m) + " °C";
  } catch {
    weer.textContent = "Weer tijdelijk niet beschikbaar";
  }
}

haalWeerOp();
setInterval(haalWeerOp, 15 * 60 * 1000);

// Van de kalender
const feestAfteller = document.getElementById("feest-afteller");
const feestdagenLijst = document.getElementById("feestdagen-lijst");
const dagMs = 24 * 60 * 60 * 1000;
const amsterdamDatum = new Intl.DateTimeFormat("nl-NL", {
  timeZone: "Europe/Amsterdam", year: "numeric", month: "numeric", day: "numeric"
});
const krantDatum = new Intl.DateTimeFormat("nl-NL", {
  timeZone: "UTC", day: "numeric", month: "short"
});

// Berekent eerste paasdag volgens de gregoriaanse kalender.
function eerstePaasdag(jaar) {
  const a = jaar % 19;
  const b = Math.floor(jaar / 100);
  const c = jaar % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return Date.UTC(jaar, Math.floor(n / 31) - 1, n % 31 + 1);
}

function feestdagenVan(jaar) {
  const pasen = eerstePaasdag(jaar);
  const april27 = Date.UTC(jaar, 3, 27);
  const koningsdag = new Date(april27).getUTCDay() === 0
    ? april27 - dagMs : april27;

  return [
    ["Nieuwjaarsdag", Date.UTC(jaar, 0, 1)],
    ["Goede Vrijdag", pasen - 2 * dagMs],
    ["Eerste paasdag", pasen],
    ["Tweede paasdag", pasen + dagMs],
    ["Koningsdag", koningsdag],
    ["Bevrijdingsdag", Date.UTC(jaar, 4, 5)],
    ["Hemelvaartsdag", pasen + 39 * dagMs],
    ["Eerste pinksterdag", pasen + 49 * dagMs],
    ["Tweede pinksterdag", pasen + 50 * dagMs],
    ["Eerste kerstdag", Date.UTC(jaar, 11, 25)],
    ["Tweede kerstdag", Date.UTC(jaar, 11, 26)]
  ];
}

let laatstGetoondeDag;

const feestIconen = {
  "Nieuwjaarsdag": "🎆",
  "Goede Vrijdag": "🕯️",
  "Eerste paasdag": "🐣",
  "Tweede paasdag": "🐰",
  "Koningsdag": "👑",
  "Bevrijdingsdag": "🇳🇱",
  "Hemelvaartsdag": "☀️",
  "Eerste pinksterdag": "🕊️",
  "Tweede pinksterdag": "🌿",
  "Eerste kerstdag": "🎄",
  "Tweede kerstdag": "🎁"
};

function werkFeestdagenBij() {
  const delen = amsterdamDatum.formatToParts(new Date());
  const getal = (type) => Number(delen.find((deel) => deel.type === type).value);
  const jaar = getal("year");
  const vandaag = Date.UTC(jaar, getal("month") - 1, getal("day"));

  if (vandaag === laatstGetoondeDag) return;
  laatstGetoondeDag = vandaag;

  const volgende = [...feestdagenVan(jaar), ...feestdagenVan(jaar + 1)]
    .filter(([, datum]) => datum >= vandaag)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3);

  const [naam, datum] = volgende[0];
  const dagen = (datum - vandaag) / dagMs;
  feestAfteller.textContent = dagen === 0 ? "Vandaag: " + naam
    : dagen === 1 ? "Morgen: " + naam
    : "Nog " + dagen + " dagen tot " + naam;

  feestdagenLijst.replaceChildren(...volgende.map(([naam, datum]) => {
    const regel = document.createElement("li");
    regel.textContent = feestIconen[naam] + " " + krantDatum.format(datum) + " · " + naam;
    return regel;
  }));
}

werkFeestdagenBij();
setInterval(werkFeestdagenBij, 1000);

// Analoge klok: de digitale klok hierboven blijft leesbaar voor iedereen.
const uurwijzer = document.getElementById("uurwijzer");
const minuutwijzer = document.getElementById("minuutwijzer");
const secondewijzer = document.getElementById("secondewijzer");
const wijzerTijd = new Intl.DateTimeFormat("nl-NL", {
  timeZone: tijdzone, hour: "2-digit", minute: "2-digit", hourCycle: "h23"
});
const minderBeweging = window.matchMedia("(prefers-reduced-motion: reduce)");
let laatstGezieneMinuut = -1;
let lokaalUur = 0;
let lokaleMinuut = 0;

function draaiWijzers() {
  const nu = new Date();
  const minuutId = Math.floor(nu.getTime() / 60000);

  if (minuutId !== laatstGezieneMinuut) {
    laatstGezieneMinuut = minuutId;
    const delen = wijzerTijd.formatToParts(nu);
    lokaalUur = Number(delen.find((deel) => deel.type === "hour").value);
    lokaleMinuut = Number(delen.find((deel) => deel.type === "minute").value);
  }

  const seconden = nu.getSeconds() +
    (minderBeweging.matches ? 0 : nu.getMilliseconds() / 1000);
  uurwijzer.style.setProperty("--hoek", (lokaalUur % 12) * 30 + lokaleMinuut / 2 + seconden / 120 + "deg");
  minuutwijzer.style.setProperty("--hoek", lokaleMinuut * 6 + seconden / 10 + "deg");
  secondewijzer.style.setProperty("--hoek", seconden * 6 + "deg");
}

function tekenKlok() {
  draaiWijzers();
  requestAnimationFrame(tekenKlok);
}

if (minderBeweging.matches) {
  draaiWijzers();
  setInterval(draaiWijzers, 1000);
} else {
  tekenKlok();
}


// Quiz van de week. 'goed' telt vanaf 0: 0 = eerste optie.
const quizVragen = [
  {
    vraag: "Waar staat TR voor in MAX620H250TR?",
    opties: ["Transportrek", "Trolley", "Transparant"],
    goed: 1,
    uitleg: "TR staat voor trolley."
  },
  {
    vraag: "Een apparaat moet precies in een koffer passen. Welke maat check je eerst?",
    opties: ["De buitenmaat", "De afmeting van de verzenddoos", "De bruikbare binnenmaat"],
    goed: 2,
    uitleg: "Check de bruikbare binnenmaat, ook op de hoogte waar het apparaat komt te liggen. Houd ruimte voor schuim."
  },
  {
    vraag: "Op een inkooporder staat een ander afleveradres dan in het briefhoofd. Wat check je?",
    opties: ["Het afleveradres op de order en eventuele latere correcties", "Alleen het briefhoofd", "Alleen het factuuradres"],
    goed: 0,
    uitleg: "Het briefhoofd hoeft niet het losadres te zijn. Controleer het afleveradres en een eventuele bevestigde wijziging."
  },
  {
    vraag: "Een pickkaart staat op ‘afgerond’. Wat bewijst dat niet?",
    opties: ["Dat de kaart is afgevinkt", "Dat de vervoerder het pakket heeft meegenomen", "Dat er een pickkaart was"],
    goed: 1,
    uitleg: "Een afgeronde pickkaart is geen verzendbewijs. Check daarvoor de vervoerdersscan."
  },
  {
    vraag: "Twee zwarte koffers lijken op elkaar. Wat check je vóór je inpakt?",
    opties: ["Alleen de kleur", "Alleen de naam op de plank", "De exacte artikelcode of barcode én de uitvoering"],
    goed: 2,
    uitleg: "Controleer de code en uitvoering: leeg, met schuim of met een andere indeling."
  },
  {
    vraag: "Een product staat fysiek in het magazijn. Kun je het dan altijd beloven?",
    opties: ["Nee, check reserveringen en blokkades", "Ja, zolang het in het rek staat", "Ja, als de doos ongeopend is"],
    goed: 0,
    uitleg: "Fysieke voorraad is niet altijd vrije voorraad. De koffer kan bijvoorbeeld voor een andere klant zijn gereserveerd."
  }
];

const quizWeekLabel = document.getElementById("quiz-week");
const quizVraag = document.getElementById("quiz-vraag");
const quizKeuzes = document.getElementById("quiz-keuzes");
const quizAntwoord = document.getElementById("quiz-antwoord");
const eersteQuizMaandag = Date.UTC(2026, 11, 21);
let getoondeQuizMaandag;

function quizMaandagVan(jjjj, mm, dd) {
  const dag = Date.UTC(jjjj, mm - 1, dd);
  const dagenSindsMaandag = (new Date(dag).getUTCDay() + 6) % 7;
  return dag - dagenSindsMaandag * dagMs;
}

function werkWeekquizBij() {
  const delen = amsterdamDatum.formatToParts(new Date());
  const getal = (type) => Number(delen.find((deel) => deel.type === type).value);
  const maandag = quizMaandagVan(getal("year"), getal("month"), getal("day"));

  if (maandag === getoondeQuizMaandag) return;
  getoondeQuizMaandag = maandag;

  const weken = Math.floor((maandag - eersteQuizMaandag) / (7 * dagMs));
  const index = ((weken % quizVragen.length) + quizVragen.length) % quizVragen.length;
  const item = quizVragen[index];

  quizWeekLabel.textContent = "Week van " + krantDatum.format(maandag);
  quizVraag.textContent = item.vraag;
  quizAntwoord.textContent = "";

  const knoppen = item.opties.map((optie, optieIndex) => {
    const knop = document.createElement("button");
    knop.type = "button";
    knop.textContent = optie;
    knop.addEventListener("click", () => {
      const feedback = optieIndex === item.goed ? "Goed! " : "Niet helemaal. ";
      quizAntwoord.textContent = feedback + item.uitleg;
    });
    return knop;
  });

  quizKeuzes.replaceChildren(...knoppen);
}

werkWeekquizBij();
setInterval(werkWeekquizBij, 1000);

// Beursbrief: HTML kiest het symbool, JavaScript laadt het koersblokje.
document.querySelectorAll("[data-beurssymbool]").forEach((blok) => {
  const script = document.createElement("script");
  script.src = "https://s3.tradingview.com/external-embedding/embed-widget-single-quote.js";
  script.async = true;
  script.textContent = JSON.stringify({
    symbol: blok.dataset.beurssymbool,
    width: "100%",
    locale: "nl",
    colorTheme: "light",
    isTransparent: true
  });

  blok.appendChild(script);
});