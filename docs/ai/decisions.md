# Rozhodnutí

Nejnovější nahoře. Formát: datum – téma – kontext – rozhodnutí – důsledky.

## 2026-12-25 – Způsob práce
- **Kontext:** vývoj má být po malých přískocích, s nezávislou kontrolou a s testem uživatelem před zařazením do `main`.
- **Rozhodnutí:** multiagentní postup analytik → vývojář A/B (vzájemná recenze) → tester, zastavení po každé story, merge do `main` jen po výslovném souhlasu. Podrobnosti v `workflow.md`.
- **Důsledky:** pomalejší, ale kontrolované; `main` je vždy uživatelem ověřený stav.

## 2026-12-25 – Čistě klientská aplikace
- **Kontext:** hosting na GitHub Pages, požadavek na zabezpečení dat při přenosu.
- **Rozhodnutí:** žádný backend, data jen v lokálním souboru, šifrovaném heslem; CSP blokuje síťová spojení.
- **Důsledky:** žádný přenos dat po síti; žádná společná úprava více lidmi; zapomenuté heslo = ztráta dat.
