# Visual reference screenshots

The desktop (1440×900) and mobile (390×844) PNGs were captured from the original `index.html` before the Node application migration. They show the initial viewport and are kept as fixed references. The tablet (768×1024) reference is captured from the same original source and browser version for Stage 3.

The references use Google Chrome 151.0.7922.169 and the repository's local fonts. Playwright screenshot checks require that exact browser version, wait for local fonts, and disable animation and transitions. Point `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` at a matching Chrome binary when the system default differs. Do not update a reference simply to make a failing comparison pass; inspect the page and the image diff first, and record any intentional, owner-approved baseline change.
