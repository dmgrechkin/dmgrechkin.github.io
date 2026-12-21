import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const profile = JSON.parse(readFileSync(new URL('data/profile.json', root), 'utf8'));
const routes = { en: '/', ru: '/ru/' };
const alternates = { ...routes, 'x-default': routes.en };
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const absolute = (path) => new URL(path, profile.site).href;
const paperUrl = (paper) => paper.doi ? `https://doi.org/${paper.doi}` : paper.url;
const arrow = '<span aria-hidden="true">↗</span>';

function schemaFor(lang, url, description) {
  const personId = absolute('/#person');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        url,
        name: profile.name[lang],
        description,
        inLanguage: lang,
        mainEntity: { '@id': personId },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: profile.name[lang],
        alternateName: profile.name[lang === 'en' ? 'ru' : 'en'],
        url: absolute('/'),
        image: absolute(profile.avatar),
        affiliation: { '@type': 'CollegeOrUniversity', name: profile.affiliation[lang] },
        sameAs: profile.profiles.map(([, , link]) => link),
        knowsAbout: profile.topics.map((topic) => topic[lang === 'en' ? 0 : 1]),
      },
      ...profile.publications.map((paper) => ({
        '@type': 'ScholarlyArticle',
        name: paper.ru,
        alternateName: paper.en,
        inLanguage: 'ru',
        datePublished: String(paper.year),
        author: [{ '@type': 'Person', name: 'E. V. Sokolov' }, { '@id': personId }],
        isPartOf: { '@type': 'Periodical', name: profile.journal.ru },
        ...(paper.doi && { identifier: paper.doi }),
        url: paperUrl(paper),
      })),
    ],
  };
}

function render(lang) {
  const ru = lang === 'ru';
  const l = (english, russian) => ru ? russian : english;
  const other = l('ru', 'en');
  const url = absolute(routes[lang]);
  const name = profile.name[lang];
  const featuredProfiles = profile.profiles.filter(([label]) => profile.featuredProfiles.includes(label));
  const title = `${name} — ${l('Academic website', 'Академический сайт')}`;
  const description = l(
    'Research interests, publications and essays by Dmitry Grechkin on healthcare financing, expenditure forecasting and digital health.',
    'Научные интересы, публикации и эссе Дмитрия Гречкина о финансировании здравоохранения, прогнозировании расходов и цифровом здравоохранении.',
  );
  const nav = [
    ['research', l('Research', 'Исследования')],
    ['publications', l('Publications', 'Публикации')],
    ['essays', l('Articles & Essays', 'Статьи и эссе')],
    ['profiles', l('Profiles', 'Профили')],
  ];

  const publications = profile.publications.map((paper) => {
    const citation = [
      paper.volume && `${l('vol.', 'т.')} ${paper.volume}`,
      paper.issue && `${l('no.', '№')} ${paper.issue}`,
      paper.pages && `${l('pp.', 'с.')} ${paper.pages}`,
    ].filter(Boolean).map(escape).join(', ');
    const links = [
      paper.doi && ['DOI', paperUrl(paper)],
      paper.url && [l('Full text', 'Полный текст') + ` (${paper.format})`, paper.url],
    ].filter(Boolean);
    const heading = escape(paper[lang]);
    return `
    <li class="entry">
      <time datetime="${paper.year}">${paper.year}</time>
      <div>
        <h3>${heading}</h3>
        <p class="meta">${escape(profile.authors[lang])}</p>
        <p class="meta"><cite>${escape(profile.journal[lang])}</cite>${citation ? `, ${citation}` : ''}</p>
        <div class="sources">
          ${links.map(([label, link]) => `<a class="source" href="${escape(link)}" aria-label="${escape(`${label} — ${paper[lang]}`)}">${label} ${arrow}</a>`).join('\n          ')}
        </div>
      </div>
    </li>`;
  }).join('');

  const essays = profile.essays.map((essay) => `
    <li class="entry">
      <time datetime="${essay.year}">${essay.year}</time>
      <div>
        <h3><a href="${escape(essay.url)}" hreflang="ru">${escape(essay[lang])} ${arrow}</a></h3>
        <p class="meta">${escape(essay.topic[ru ? 1 : 0])} · ${l('Habr', 'Хабр')}</p>
      </div>
    </li>`).join('');

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${url}">
${Object.entries(alternates).map(([code, path]) => `  <link rel="alternate" hreflang="${code}" href="${absolute(path)}">`).join('\n')}
  <meta property="og:type" content="profile">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${absolute(profile.avatar)}">
  <meta property="og:image:alt" content="${escape(name)}">
  <meta property="og:locale" content="${l('en_US', 'ru_RU')}">
  <meta property="og:locale:alternate" content="${l('ru_RU', 'en_US')}">
  <meta name="twitter:card" content="summary">
  <link rel="stylesheet" href="/assets/style.css">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <script type="application/ld+json">${JSON.stringify(schemaFor(lang, url, description)).replaceAll('<', '\\u003c')}</script>
  <script src="/assets/theme.js"></script>
</head>
<body>
  <a class="skip" href="#main">${l('Skip to content', 'К содержанию')}</a>
  <header class="header">
    <div class="wrap bar">
      <nav class="nav" aria-label="${l('Main navigation', 'Основная навигация')}">
        ${nav.map(([id, label]) => `<a href="#${id}">${escape(label)}</a>`).join('\n        ')}
      </nav>
      <nav class="controls" aria-label="${l('Language and appearance', 'Язык и оформление')}">
        ${Object.entries(routes).map(([code, path]) => `<a href="${path}" lang="${code}" hreflang="${code}" aria-label="${code === 'en' ? 'English' : 'Русский'}"${code === lang ? ' aria-current="page"' : ''}>${code.toUpperCase()}</a>`).join('\n        ')}
        <button type="button" class="theme" id="theme" aria-label="${l('Dark mode', 'Тёмная тема')}" aria-pressed="false" hidden><span aria-hidden="true">◐</span></button>
      </nav>
    </div>
  </header>
  <main id="main" class="wrap" tabindex="-1">
    <section class="intro" aria-labelledby="name">
      <div class="intro-heading">
        <h1 id="name">${escape(name)}</h1>
        <p class="other-name" lang="${other}">${escape(profile.name[other])}</p>
      </div>
      <img class="portrait" src="${escape(profile.avatar)}" alt="${l('Portrait of Dmitry Grechkin', 'Портрет Дмитрия Гречкина')}" width="400" height="400" decoding="async">
      <div class="intro-body">
        <p class="role">${escape(profile.role[lang])}</p>
        <p class="affiliation">${escape(profile.affiliation[lang])}</p>
        <p class="bio">${escape(profile.bio[lang])}</p>
        <ul class="intro-profiles" role="list">
          ${featuredProfiles.map(([label, , link]) => `<li><a href="${escape(link)}" rel="me">${escape(label)} ${arrow}</a></li>`).join('\n          ')}
        </ul>
      </div>
    </section>
    <section class="section" id="research">
      <h2>${l('Research interests', 'Научные интересы')}</h2>
      <ul class="topics" role="list">
        ${profile.topics.map((topic) => `<li>${escape(topic[ru ? 1 : 0])}</li>`).join('\n        ')}
      </ul>
    </section>
    <section class="section" id="publications">
      <h2>${l('Selected publications', 'Избранные публикации')}</h2>
      <ol class="entries" role="list">${publications}
      </ol>
    </section>
    <section class="section" id="essays">
      <h2>${l('Articles &amp; Essays', 'Статьи и эссе')}</h2>
      <p class="subnote">${l('Published on Habr in Russian.', 'Опубликованы на Хабре.')}</p>
      <ol class="entries" role="list">${essays}
      </ol>
    </section>
    <section class="section" id="profiles">
      <h2>${l('Profiles &amp; identifiers', 'Профили и идентификаторы')}</h2>
      <ul class="profile-list" role="list">
        ${profile.profiles.map(([label, identifier, link]) => `<li><a href="${escape(link)}" rel="me"><span>${escape(label)}${identifier ? `<small>${escape(identifier)}</small>` : ''}</span>${arrow}</a></li>`).join('\n        ')}
      </ul>
    </section>
  </main>
  <footer class="wrap">© ${escape(name)}</footer>
</body>
</html>
`;
}

for (const [lang, path] of Object.entries(routes)) {
  const folder = new URL(`.${path}`, root);
  mkdirSync(folder, { recursive: true });
  writeFileSync(new URL('index.html', folder), render(lang));
}

const sitemap = Object.values(routes).map((path) => `  <url>
    <loc>${absolute(path)}</loc>
${Object.entries(alternates).map(([code, alternate]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${absolute(alternate)}"/>`).join('\n')}
  </url>`).join('\n');
writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemap}
</urlset>
`);
writeFileSync(new URL('robots.txt', root), `User-agent: *
Allow: /
Sitemap: ${absolute('/sitemap.xml')}
`);
