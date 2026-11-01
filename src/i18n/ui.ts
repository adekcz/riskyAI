// UI strings — interface chrome only, never entry content.
// EN metric scales follow docs/03 §5; CS scale wording follows the Ideathon template's original Czech.
// CS strings marked `// review` are engineering drafts awaiting a human CS editor (docs/03 §6 also
// leaves the Czech level labels open — the first candidate is used until decided).
// Strings marked `// copy` are engineering placeholders paraphrasing the project brief; the
// editorial team should replace them with their own wording.
import type { Lang } from '../lib/schema.ts';

const en = {
  'site.name': 'RiskyAI',
  'site.tagline': 'A fair map of the risks of artificial intelligence — societal, legal, ecological and existential.', // copy
  'site.beta': 'beta',
  'site.demo': 'Demo build: everything on this site is placeholder content, not real entries.',
  'nav.risks': 'Risks',
  'nav.landscape': 'Landscape',
  'nav.about': 'About & methodology',
  'nav.search': 'Search',
  'nav.skip': 'Skip to content',
  'nav.lang': 'Language',
  'footer.code': 'Code under MIT',
  'footer.content': 'Content under CC BY 4.0',
  'footer.data': 'Open data (JSON)',

  'home.intro':
    'Different communities worry about different AI risks — and often treat the others as distractions. This catalogue puts them side by side, with the same structure, the same metrics and the same standards of evidence. We inform; we do not rank risks for you.', // copy
  'home.catalog': 'Catalogue',
  'home.planned': 'In preparation',
  'home.planned.note': 'These risks are on our list; their entries are still being written.',
  'home.filter.all': 'All',
  'home.filter.group': 'Filter by group',
  'home.empty': 'No risks match this filter.',

  'level.1': 'Basic',
  'level.2': 'Informed',
  'level.3': 'Deep dive',
  'level.1.hint': '≈ 5 min, for everyone',
  'level.2.hint': '≈ 15 min, facts and figures',
  'level.3.hint': 'long-form, academic sources',
  'level.missing': 'Not written yet',
  'level.choose': 'Choose depth',
  'level.minutes': 'min read',

  'risk.pitch': 'In one paragraph',
  'risk.story': 'What it looks like for one person',
  'risk.metrics': 'Metrics',
  'risk.metrics.note': 'Every value is a judgment with a stated rationale. Decimal values are allowed; 1–5 scales except attention.',
  'risk.rationale': 'Why this value',
  'risk.sources': 'Sources',
  'risk.organizations': 'Who works on this',
  'risk.actions': 'What you can do',
  'risk.related': 'Related risks',
  'risk.reading': 'Further reading',
  'risk.authors': 'Written by',
  'risk.reviewers': 'Reviewed by',
  'risk.maintainer': 'Entry maintained by',
  'risk.lastReviewed': 'Last reviewed',
  'risk.category': 'Category',
  'risk.notTranslated': 'This text is not yet available in Czech — showing the English original.',
  'risk.stale': 'This translation may lag behind the English original, which was revised more recently.',
  'risk.status.draft': 'Draft — not published',
  'risk.status.review': 'In review — not published',
  'risk.status.planned': 'In preparation',
  'risk.notRated': 'not rated yet',

  'action.learn': 'Learn',
  'action.donate': 'Donate',
  'action.join': 'Join',
  'action.act': 'Act',

  'metric.scope': 'Scope',
  'metric.scope.q': 'How many people, for how long — regardless of how badly.',
  'metric.scope.1': 'Units to thousands of people; isolated cases',
  'metric.scope.2': 'Tens to hundreds of thousands; specific communities, small cities',
  'metric.scope.3': 'Millions to hundreds of millions; countries, large demographics',
  'metric.scope.4': 'Billions to the whole population',
  'metric.scope.5': 'More than the current population',
  'metric.severity': 'Severity',
  'metric.severity.q': 'How badly it manifests, regardless of how many are affected.',
  'metric.severity.1': 'Marginal',
  'metric.severity.2': 'Between marginal and serious',
  'metric.severity.3': 'Serious loss of capability or welfare',
  'metric.severity.4': 'Between serious and catastrophic',
  'metric.severity.5': 'Death and worse',
  'metric.speculativeness': 'Speculativeness',
  'metric.speculativeness.q': 'How far from today’s reality the risk is.',
  'metric.speculativeness.1': 'Already happening',
  'metric.speculativeness.2': 'Imaginable with current technology, not yet (fully) occurring',
  'metric.speculativeness.3': 'Mildly speculative: requires uncertain progress or nontrivial integration',
  'metric.speculativeness.4': 'Requires several major breakthroughs',
  'metric.speculativeness.5': 'Sci-fi horizon: superintelligence / singularity',
  'metric.attention': 'Attention',
  'metric.attention.q': 'Roughly how many people work on the problem seriously (order of magnitude).',
  'metric.attention.value': '~10^{n} people',
  'metric.tractability': 'Tractability',
  'metric.tractability.q': 'How solvable the problem looks given known interventions.',
  'metric.tractability.1': 'No known interventions',
  'metric.tractability.2': 'Ideas only, untested',
  'metric.tractability.3': 'Plausible levers, weak evidence',
  'metric.tractability.4': 'Working interventions exist, scaling unclear',
  'metric.tractability.5': 'Proven, scalable interventions exist',

  'landscape.title': 'The risk landscape',
  'landscape.subtitle':
    'Every catalogued risk on two of our metrics. Nothing here says which risk matters most — near-term and speculative, narrow and vast, all sit on one map.', // copy
  'landscape.x': 'Speculativeness →',
  'landscape.x.low': 'happening now',
  'landscape.x.high': 'sci-fi horizon',
  'landscape.y': 'Scope →',
  'landscape.y.low': 'isolated cases',
  'landscape.y.high': 'beyond today’s population',
  'landscape.size': 'Bubble size = attention (people working on it, log scale)',
  'landscape.table': 'Show as table',
  'landscape.missing': 'Not shown (missing scope or speculativeness)',
  'landscape.open': 'Open entry',

  'about.title': 'About & methodology',
  'about.pending': 'The methodology text is being written. Meanwhile, here is how the metrics are defined.',
  'about.scales': 'How we rate risks',
  'about.levels': 'Three depths per risk',

  'search.title': 'Search',
  'search.nojs': 'Search needs JavaScript. You can also browse the catalogue on the home page.',

  'category.risks': 'Risks in this category',
  'category.none': 'No published risks in this category yet.',

  '404.title': 'Page not found',
  '404.body': 'This page does not exist (or not any more).',
  '404.home': 'Back to the catalogue',
} as const;

export type UiKey = keyof typeof en;

const cs: Partial<Record<UiKey, string>> = {
  'site.tagline': 'Férová mapa rizik umělé inteligence — společenských, právních, ekologických i existenčních.', // review
  'site.demo': 'Ukázková verze: veškerý obsah webu je zástupný, nejde o skutečná hesla.', // review
  'nav.risks': 'Rizika',
  'nav.landscape': 'Mapa',
  'nav.about': 'O projektu a metodika',
  'nav.search': 'Hledat',
  'nav.skip': 'Přeskočit na obsah',
  'nav.lang': 'Jazyk',
  'footer.code': 'Kód pod licencí MIT',
  'footer.content': 'Obsah pod licencí CC BY 4.0',
  'footer.data': 'Otevřená data (JSON)',

  'home.intro':
    'Různé komunity se obávají různých rizik AI — a ta ostatní často berou jako odvádění pozornosti. Tento katalog je staví vedle sebe, se stejnou strukturou, stejnými metrikami a stejnými nároky na doložení. Informujeme; rizika za vás neřadíme.', // review
  'home.catalog': 'Katalog',
  'home.planned': 'Připravujeme',
  'home.planned.note': 'Tato rizika máme na seznamu; jejich hesla se teprve píší.', // review
  'home.filter.all': 'Vše',
  'home.filter.group': 'Filtrovat podle skupiny',
  'home.empty': 'Filtru neodpovídá žádné riziko.',

  // Czech level labels are an open decision (docs/03 §6); first candidate used.
  'level.1': 'Základ',
  'level.2': 'Pro zasvěcené',
  'level.3': 'Do hloubky',
  'level.1.hint': '≈ 5 min, pro každého',
  'level.2.hint': '≈ 15 min, fakta a čísla',
  'level.3.hint': 'delší text, odborné zdroje',
  'level.missing': 'Zatím nenapsáno',
  'level.choose': 'Zvolte hloubku',
  'level.minutes': 'min čtení',

  'risk.pitch': 'V jednom odstavci',
  'risk.story': 'Jak to vypadá pro jednoho člověka', // review
  'risk.metrics': 'Metriky',
  'risk.metrics.note': 'Každá hodnota je úsudek s uvedeným zdůvodněním. Lze i desetinná čísla; škály 1–5 kromě pozornosti.', // review
  'risk.rationale': 'Proč tato hodnota',
  'risk.sources': 'Zdroje',
  'risk.organizations': 'Organizace a hnutí',
  'risk.actions': 'Co lze dělat',
  'risk.related': 'Související rizika',
  'risk.reading': 'Další zdroje',
  'risk.authors': 'Autoři',
  'risk.reviewers': 'Recenzenti',
  'risk.maintainer': 'Správce hesla',
  'risk.lastReviewed': 'Naposledy revidováno',
  'risk.category': 'Kategorie',
  'risk.notTranslated': 'Tento text zatím není dostupný v češtině — zobrazujeme anglický originál.',
  'risk.stale': 'Překlad může zaostávat za anglickým originálem, který byl upraven později.',
  'risk.status.draft': 'Koncept — nepublikováno',
  'risk.status.review': 'V recenzi — nepublikováno',
  'risk.status.planned': 'Připravujeme',
  'risk.notRated': 'zatím nehodnoceno',

  'action.learn': 'Vzdělat se',
  'action.donate': 'Přispět',
  'action.join': 'Zapojit se',
  'action.act': 'Jednat',

  'metric.scope': 'Rozsah',
  'metric.scope.q': 'Kolik lidí a jak dlouho — bez ohledu na to, jak závažně.',
  'metric.scope.1': 'Jednotky až tisíce lidí; ojedinělé případy',
  'metric.scope.2': 'Desetitisíce až statisíce; specifické komunity, malá města',
  'metric.scope.3': 'Miliony až stovky milionů; státy, větší demografické skupiny',
  'metric.scope.4': 'Miliardy až celá populace',
  'metric.scope.5': 'Více než současná populace',
  'metric.severity': 'Závažnost',
  'metric.severity.q': 'Jak závažně se problém projevuje, bez ohledu na počet zasažených.',
  'metric.severity.1': 'Marginální',
  'metric.severity.2': 'Mezi marginální a závažnou',
  'metric.severity.3': 'Závažnější ztráta schopností či blahobytu',
  'metric.severity.4': 'Mezi závažnou a katastrofickou',
  'metric.severity.5': 'Smrt a hůře',
  'metric.speculativeness': 'Míra spekulativnosti',
  'metric.speculativeness.q': 'Jak daleko je riziko od dnešní reality.',
  'metric.speculativeness.1': 'Už teď se děje',
  'metric.speculativeness.2': 'Lze si představit se současnými technologiemi, ale úplně se neděje',
  'metric.speculativeness.3': 'Mírně spekulativní: je potřeba nejistý pokrok nebo netriviální integrace',
  'metric.speculativeness.4': 'Několik velkých pokroků',
  'metric.speculativeness.5': 'Sci-fi: superinteligence / singularita',
  'metric.attention': 'Pozornost',
  'metric.attention.q': 'Kolik lidí se problémem vážně zabývá (řádově).',
  'metric.attention.value': '~10^{n} lidí',
  'metric.tractability': 'Řešitelnost',
  'metric.tractability.q': 'Jak řešitelný problém je vzhledem ke známým intervencím.',
  'metric.tractability.1': 'Žádné známé intervence', // review
  'metric.tractability.2': 'Jen nápady, neověřené', // review
  'metric.tractability.3': 'Věrohodné páky, slabé důkazy', // review
  'metric.tractability.4': 'Fungující intervence existují, škálování nejisté', // review
  'metric.tractability.5': 'Ověřené, škálovatelné intervence', // review

  'landscape.title': 'Mapa rizik',
  'landscape.subtitle':
    'Všechna katalogizovaná rizika podle dvou našich metrik. Nic zde neříká, které riziko je nejdůležitější — blízká i spekulativní, úzká i obrovská, všechna na jedné mapě.', // review
  'landscape.x': 'Spekulativnost →',
  'landscape.x.low': 'děje se teď',
  'landscape.x.high': 'sci-fi',
  'landscape.y': 'Rozsah →',
  'landscape.y.low': 'ojedinělé případy',
  'landscape.y.high': 'víc než dnešní populace',
  'landscape.size': 'Velikost bubliny = pozornost (kolik lidí na tom pracuje, log. škála)',
  'landscape.table': 'Zobrazit jako tabulku',
  'landscape.missing': 'Nezobrazeno (chybí rozsah nebo spekulativnost)',
  'landscape.open': 'Otevřít heslo',

  'about.title': 'O projektu a metodika',
  'about.pending': 'Text o metodice se připravuje. Zatím zde je, jak jsou metriky definovány.', // review
  'about.scales': 'Jak rizika hodnotíme',
  'about.levels': 'Tři hloubky každého rizika',

  'search.title': 'Hledat',
  'search.nojs': 'Vyhledávání vyžaduje JavaScript. Katalog můžete procházet na úvodní stránce.',

  'category.risks': 'Rizika v této kategorii',
  'category.none': 'V této kategorii zatím nejsou publikovaná rizika.',

  '404.title': 'Stránka nenalezena',
  '404.body': 'Tato stránka neexistuje (nebo už ne).',
  '404.home': 'Zpět na katalog',
};

const dict: Record<Lang, Partial<Record<UiKey, string>>> = { en, cs };

export function useT(lang: Lang) {
  return (key: UiKey, vars: Record<string, string | number> = {}) => {
    let s = dict[lang][key] ?? en[key];
    for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    return s;
  };
}

export const htmlLang: Record<Lang, string> = { en: 'en', cs: 'cs' };
export const langName: Record<Lang, string> = { en: 'English', cs: 'Čeština' };
