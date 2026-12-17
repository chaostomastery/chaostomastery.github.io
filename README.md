# website/ — chaostomastery.github.io

Master copy of the site. Plain HTML/CSS/JS, no build step. Live address: https://chaostomastery.github.io

## Publish these (and only these) to the GitHub repo
index.html, the folders step-0/, rebuild/ and bonuses/ (each has an index.html), style.css, script.js, guides.json, .nojekyll,
and the folders fonts/, guides/, images/ (skip the three big originals: syk-cutout.png, syk-dark.jpg, syk-ivory.jpg).

Never publish: website-plan.md, my-details.md, build-prompts.md, README.md, .gitignore (private notes; .gitignore lists them).

## How things work
- style.css + script.js are shared by every page. _template.html is the starting point for a new page (not published).
- "Where I am now" and the current phase/month on the Rebuild page update by themselves from the date.
  The dates live at the top of script.js (REBUILD settings). Edit them only if the plan changes or a week is skipped.
- Rebuild page: one section per month. To open a month, copy the Month 2 section in rebuild.html,
  put that month's photos in a carousel (copy from Month 1), add its PDFs to guides/ and guides.json.
- Placeholders: anything not written yet has class "todo". Visitors see "coming soon";
  open any page with ?draft at the end (e.g. rebuild.html?draft) to see them as pink "TO WRITE" boxes.
- Images: keep each under 300 KB. Guides: PDF + PNG pages (Instagram DMs don't take PDFs).


## Page addresses (clean URLs)
Every page is a folder with an index.html inside: step-0/index.html opens at chaostomastery.github.io/step-0/.
New step pages: copy _template.html to step-N/index.html (paths in it already start with ../).
The old step-0.html, rebuild.html and bonuses.html are tiny redirect files so old links still work; delete them once nobody uses the old links.
