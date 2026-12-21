# Dmitry Grechkin · Academic website

[English](https://dmgrechkin.github.io/) · [Русский](https://dmgrechkin.github.io/ru/)

Content for both languages lives in `data/profile.json`. To regenerate the
two static pages, sitemap and robots.txt, run `node scripts/build.mjs` from
the repository root. Commit the generated files along with their sources.
GitHub Pages serves the root of `main` directly. No package install is needed.

For a local preview, run `python3 -m http.server 8000` from the repository root,
then open `http://localhost:8000/` and `http://localhost:8000/ru/`.

## Bibliographic sources

- The comparative Singapore–Russia paper uses the [registered DOI](https://api.crossref.org/works/10.36871/ek.up.p.r.2020.10.01.015).
- The Germany and United States citations are listed in the [BMSTU library catalogue](https://library.bmstu.ru/Publications/home/AuthorPublications/530f81d3-7d94-41cf-8635-5aab1c418ad6). The catalogue DOI for Germany does not resolve, so the public link points to the co-author's copy.
- The [co-author's publication list](https://sokolov.expert/courses) provides copies of the Germany, US, China and 2017 Singapore papers. The China entry groups both volume and page ranges listed in the [BMSTU library catalogue](https://library.bmstu.ru/Publications/home/AuthorPublications/530f81d3-7d94-41cf-8635-5aab1c418ad6) under one title. The 2017 Singapore entry uses the volume and issue shown in eLIBRARY.RU and Google Scholar. The co-author’s list gives different issue details. The English titles for the US and China entries follow the English headings in the co-author’s copies.
- The 2017 medical savings accounts paper links to the [department PDF](https://ibm5.ru/uploads/s/x/p/d/xpdbpwymfmfu/file/HNU6vTyI.pdf). The 2018 breakthrough technologies paper links to the [publisher’s issue](https://s-lib.com/issues/eiu_2018_05_t8/). Volume and page details for both follow the BMSTU library catalogue.
- The portrait was taken from the public GitHub avatar URL recorded in `data/profile.json`.
