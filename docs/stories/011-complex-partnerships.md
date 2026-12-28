# Story 011 – Rozvržení zvládne složité partnerské vztahy

**Stav:** plánováno po story 017 (rozhodnutí uživatele, 2026-12-28; dříve odloženo mimo MVP); body k rozhodnutí nerozhodnuty. Analýza vznikla před story 004 a před vývojem se musí přepracovat.

**Zúžený rozsah (rozhodnutí uživatele, 2026-12-28; má přednost před textem níže):** jen tři a více partnerů jedné osoby. Kruh partnerů, stejná dvojice zapsaná dvakrát a vztah s rodičem i s jeho dítětem se neřeší a zůstávají nepodporované. Body R2 a R3 tím odpadají.
**Větev:** `story/011-complex-partnerships`
**Implementátor / recenzent:** developer-b / developer-a

## Příběh
Jako uživatel chci, aby se strom zobrazil i tehdy, když měl někdo tři a více partnerů, partneři tvoří kruh, stejná dvojice je zapsána dvakrát nebo jeden měl vztah s rodičem i s jeho dítětem, abych mohl zapsat skutečnou rodinu a neskončil s hláškou „Strom se nepodařilo zobrazit.“

## Rozsah
V přískoku:
- zobrazení všech platných kombinací partnerství (platná = nikdo není svým vlastním předkem),
- označení osoby, která je ve stromu vícekrát, a chování detailu pro takovou osobu,
- druhá zabudovaná smyšlená ukázka „Složité vztahy“ a přepínač mezi ukázkami,
- oprava v detailu: děti téže dvojice ze dvou zápisů partnerství nejsou polorodí sourozenci,
- drobnost z recenze 002: začátky čar zůstanou na kartě i při deseti a více partnerstvích s jedním rodičem.

**Není v přískoku:** otevírání a ukládání souborů (004), kontrola platnosti dat a srozumitelné chyby pro neplatná data (004: odkaz na neexistující id, partner sám se sebou, dítě dvakrát v jednom partnerství, osoba svým vlastním předkem), úpravy (005, 006), tlačítko pro přeskok mezi kartami téže osoby (viz R5), zvýraznění rodové linie (008), mobilní zobrazení a tisk (010), ruční přesouvání karet.

Kritéria a pravidla níže jsou napsána pro **doporučené varianty**. Zvolí-li uživatel jinak, upraví se před vývojem.

## Pravidla zobrazení
**Kdy je osoba ve stromu vícekrát** (jen když partneři nemohou stát vedle sebe):

| Případ | Karty navíc |
|---|---|
| dva partneři | žádná (jako dnes) |
| tři a více partnerů | partneři podle data sňatku (bez data na konci v pořadí z dat): první stojí vlevo a druhý vpravo od osoby, každý další vedle další karty téže osoby |
| kruh partnerů | jedna z osob kruhu je dvakrát |
| stejná dvojice dvakrát | žádná: jedna spojnice partnerů, pod ní děti z obou zápisů (R3) |
| jeden partner je potomkem druhého | starší z nich (předek) má druhou kartu vedle mladšího, v jeho řadě |
| jiné vztahy napříč generacemi, které nejdou srovnat do řad | jedna z osob má druhou kartu |

- Karta navíc nemá čáru k rodičům; ta vede jen k jedné, hlavní kartě osoby.
- Děti partnerství vedou od té dvojice karet, která toto partnerství zobrazuje.
- Všechny karty téže osoby mají stejné údaje a značku s počtem karet (`2×`, `3×`); legenda ji vysvětluje. Značka nepřekrývá jméno ani roky.
- Karet navíc je co nejméně: jen ty, bez nichž partneři nemohou stát vedle sebe v jedné řadě.

**Detail a ovládání**
- Klik na kteroukoli kartu osoby otevře její detail; rámeček mají všechny její karty.
- Klik na kartu, která není celá v nezakryté části plochy, posune strom na **tuto** kartu.
- Přechod na osobu z panelu: je-li aspoň jedna její karta celá vidět, strom se nehýbe; jinak se posune na hlavní kartu.
- Enter v ploše stromu bere v úvahu všechny karty.

**Přepínač ukázek** (R4)
- Dvě tlačítka „Běžná rodina“ a „Složité vztahy“; zvolené je rozeznatelné i bez barev. Po načtení stránky je zvolena „Běžná rodina“.
- Přepnutí zavře detail a zobrazí celý strom. Volba se neukládá ani nezapisuje do adresy.

## Ukázka „Složité vztahy“
Vše smyšlené. Pět oddělených skupin, dohromady do 50 osob. Uvedená jména a vztahy jsou závazné (odkazují na ně scénáře), ostatní údaje doplní implementátor.

| Kód | Případ | Obsah |
|---|---|---|
| S1 | čtyři partnerky | Bořek Trojan: Alena (sňatek 1970, děti Adam a Aneta), Běla (1978, syn Bohdan), Cecílie (1985, syn Cyril), Dana (bez data sňatku, bez dětí). Běla má ještě partnera Dušana Bočního (syn Eliáš). |
| S2 | kruh | Kamil a Lada (2000, dcera Nora), Lada a Miloš (2005, syn Ondra), Miloš a Kamil (2010, dcera Pavla). |
| S3 | stejná dvojice dvakrát | Ivo a Jitka Návratovi: sňatek 1990 (syn Jonáš), znovu sňatek 2000 (dcera Julka). |
| S4 | matka a dcera | Radek Starý (syn Zdeňka Starého); Simona a Hugo mají dceru Terezu; Radek a Simona mají dceru Ulu; Radek a Tereza mají syna Viléma. |
| S5 | mnoho dětí s neznámým druhým rodičem | Xenie Sama: 12 partnerství s jediným rodičem; v jedenácti po jednom dítěti, ve dvanáctém jedno biologické a jedno adoptované. |

Vztahy, které se vysvětlují obtížně (dva páry s prohozenými rodiči, otec a syn se stejnou ženou), v ukázce nejsou; ověřují se testy.

## Akceptační kritéria

**Přepínač a ukázky**
- AC1: Na stránce jsou tlačítka „Běžná rodina“ (po načtení zvolené) a „Složité vztahy“, ovladatelná myší i klávesnicí. Přepnutí oběma směry zobrazí do 3 sekund celý příslušný strom bez otevřeného detailu a bez hlášky o chybě.
- AC2: „Běžná rodina“ vypadá jako před přískokem: polohy karet a čar jsou stejné, žádná značka `2×` na kartách.
- AC3: „Složité vztahy“ obsahují všechny osoby a vztahy S1–S5; každá osoba má aspoň jednu kartu.

**Zobrazení**
- AC4: Každé partnerství dvou osob je vidět jako dvojice karet vedle sebe v jedné řadě spojená čarou; děti vedou jen od své dvojice (u osamělého rodiče od jeho karty) a jsou níž než ona.
- AC5: Bořek má právě 3 karty se značkou `3×`; vedle první stojí Alena vlevo a Běla vpravo, vedle dalších Cecílie a Dana. Dušan stojí vedle Běly a Běla je ve stromu jednou.
- AC6: V kruhu S2 jsou vidět všechna tři partnerství a právě jedna z osob Kamil, Lada, Miloš má 2 karty se značkou `2×`.
- AC7: Ivo a Jitka jsou ve stromu jednou, spojeni jednou čarou, a od ní vedou čáry k Jonášovi i Julce.
- AC8: V S4 stojí Simona mezi Hugem a Radkem, Tereza je o řadu níž vedle druhé Radkovy karty a Vilém vede od této dvojice. Čára od Zdeňka vede jen k první Radkově kartě. Radek má 2 karty, ostatní v S4 jednu.
- AC9: U Xenie začíná všech 13 čar (dvanácté partnerství má dvě) na její kartě, lze je od sebe odlišit a přerušovaná čára adopce není překryta plnou.
- AC10: V obou ukázkách se žádné dvě karty ani značky nepřekrývají, žádná čára nevede přes kartu a čáry různých dvojic nesplývají.
- AC11: Legenda vysvětluje značku `2×`/`3×`; značka je čitelná i bez barev.

**Detail**
- AC12: Klik na kteroukoli Bořkovu kartu otevře tentýž detail se čtyřmi partnerstvími v pořadí 1970, 1978, 1985, bez data; rámeček mají všechny tři karty.
- AC13: Klik na kartu, která není celá v nezakryté části, posune strom na ni (ne na jinou kartu téže osoby), měřítko se nezmění. Volba osoby v panelu strom nepohne, je-li aspoň jedna její karta celá vidět; jinak posune na hlavní kartu.
- AC14: V detailu Jonáše je Julka mezi sourozenci **bez** označení `polorodý sourozenec`; v detailu Iva jsou dvě partnerství s Jitkou (1990 a 2000), každé se svým dítětem.
- AC15: V detailu Terezy jsou rodiče Simona a Hugo a partner Radek se synem Vilémem; Ula je její polorodá sestra.

**Obecné chování a kvalita**
- AC16: Rozvržení neskončí chybou pro žádná data, v nichž nikdo není vlastním předkem: ověřuje test s aspoň 200 náhodně sestavenými rodinami (až 100 osob, libovolná partnerství) a cílenými případy (dva páry s prohozenými rodiči, otec a syn se stejnou ženou, deset partnerů). V každém výsledku jsou všechny osoby a všechna partnerství, karty se nepřekrývají a čáry nevedou přes karty.
- AC17: Skutečný cyklus předků se stále odmítne a zobrazí „Strom se nepodařilo zobrazit.“ (test).
- AC18: Rozvrhovací knihovna nedostává nic z dat (test projde i na nové ukázce); v konzoli na adrese z `preview` není chyba ani porušení CSP, neodejde požadavek mimo `localhost:4173`, adresa se nemění, úložiště jsou prázdná.
- AC19: `npm run lint`, `typecheck`, `test` a `build` projdou; nepřibyla závislost.
- AC20: `architecture.md`, `data-model.md`, `decisions.md` a `backlog.md` odpovídají stavu (dluh ze 002 je odstraněn).

## Testovací scénáře
V PowerShellu (pokud odmítne `npm`, pište `npm.cmd`):

```powershell
cd c:\Users\lukas\github-local\family-tree
npm ci
npm run build
npm run preview
```

V anonymním okně o šířce aspoň 1000 px otevřete `http://localhost:4173/`, stiskněte F12 a obnovte stránku.

1. **Nic se nerozbilo** (AC1, AC2): po načtení vidíte dosavadní strom, zvoleno „Běžná rodina“, žádné značky na kartách.
2. **Přepnutí** (AC1, AC3): „Složité vztahy“ → pět skupin, žádná chyba. Zpět a znovu.
3. **Čtyři partnerky** (AC4, AC5, AC11): najděte Bořka → tři karty `3×`, čtyři partnerky vedle něj, děti pod správnou dvojicí.
4. **Detail vícenásobné osoby** (AC12, AC13): klikněte na jednu Bořkovu kartu → rámeček na všech třech, detail se čtyřmi partnerstvími. Klikněte v panelu na Cecílii a zpět na Bořka → je-li některá jeho karta vidět, strom se nehne. Odsuňte strom pryč a v panelu zvolte příbuzného → strom se na něj posune.
5. **Kruh** (AC6): tři spojnice partnerů, jedna osoba dvakrát, děti Nora, Ondra, Pavla každé od své dvojice.
6. **Stejná dvojice** (AC7, AC14): Ivo a Jitka jednou, dvě děti; v detailu Iva dvě partnerství, v detailu Jonáše Julka bez „polorodý“.
7. **Matka a dcera** (AC8, AC15): Radek dvakrát, čára od Zdeňka jen k jedné kartě, Vilém pod Radkem a Terezou; zkontrolujte detail Terezy.
8. **Mnoho čar** (AC9): přibližte na Xenii → čáry začínají na kartě, adopce je přerušovaná a celá viditelná.
9. **Okrajové** (AC1): s otevřeným detailem přepněte ukázku → detail se zavře, celý strom. Přepněte několikrát rychle za sebou → zobrazí se poslední zvolená.
10. **Klávesnice** (AC1, AC12): Tabem na přepínač, Enter; Tabem na plochu, šipkami najet na kartu navíc, Enter → detail té osoby.
11. **Konzole a síť** (AC18): bez chyb, jen `localhost:4173`, úložiště prázdné, adresa beze změny.

Ověřuje tester testy a čtením souborů: AC2 (porovnání s rozvržením z `main`), AC10, AC16–AC20.

## Technický návrh (stručně)
- `src/model/layout.ts`: místo odmítnutí rozdělit partnerství do řetězů; co nejde (třetí partner, uzavření kruhu, cyklus bloků napříč řadami), dostane kartu navíc. Zápisy téže dvojice sloučit (pozor na dva začátky čar u biologických a adoptovaných dětí napříč zápisy). `Card` dostane příznak hlavní karty.
- Cyklus bloků se musí odlišit od cyklu předků: cyklus předků se kontroluje nad osobami, ne nad bloky.
- `relatives.ts`: plný sourozenec = stejná dvojice rodičů, ne stejný zápis. Dvě samostatná partnerství s jediným rodičem zůstávají polorodá jako dnes.
- `viewport.ts`, `TreeView.tsx`, `TreeDrawing.tsx`: více karet na osobu (klíče v Reactu, rámečky, posun, Enter).
- Nové: `src/model/sampleComplex.ts`, přepínač v `App.tsx`, texty v `strings.ts`.
- Datový model se nemění, `version` 1; do `data-model.md` doplnit, že tatáž dvojice smí mít více partnerství.
- Mění se pravidlo z 002 (AC2: „každá osoba právě jednou“) a z 003 (AC14: „vybraná je právě karta“).

**Rizika**
- Nalezení cyklů napříč řadami a co nejméně kopií je hlavní algoritmická práce; bez náhodných testů (AC16) se chyby snadno přehlédnou.
- ELK může kartu navíc umístit daleko od ostatních karet téže osoby nebo vést dlouhé čáry; přehlednost posoudí uživatel.
- Náhodné testy mohou odhalit splývající čáry i ve složitých grafech; AC16 je proto nevyžaduje, požaduje je jen AC10 pro ukázky.
- Pravidlo výběru karty navíc nesmí změnit rozvržení běžné rodiny (AC2).
- Náhodné testy nesmí výrazně zpomalit `npm test` (rozvržení 100 osob trvá řádově stovky ms).

**Velikost a rozdělení:** s doporučenými variantami jde o jeden přískok. Zvolí-li uživatel v R1 nebo R2 dlouhé čáry místo karet navíc, je potřeba vlastní vedení čar a doporučuji rozdělit: **011a** tři a více partnerů, kruh, opakovaná dvojice, přepínač (S1–S3, S5) a **011b** vztahy napříč generacemi (S4). Obě před 004.

## Bezpečnostní poznámky
- Nová ukázka obsahuje jen smyšlené osoby.
- Volba ukázky a vybraná osoba žijí jen v paměti (ne URL, úložiště, log).
- Data jdou do stránky jen jako text; knihovna dostává jen pořadová id a rozměry. CSP se nemění.

## Body k rozhodnutí

**R1 – Jak ukázat třetího a dalšího partnera (a uzavřít kruh partnerů)?**
Na jedné řadě může mít karta souseda jen vlevo a vpravo.
- a) Osoba se zobrazí znovu vedle dalšího partnera, obě karty se značkou `2×`: čáry zůstávají krátké a přehledné, stejné pravidlo pro všechny složité případy. Může to na první pohled vypadat jako dva různí lidé.
- b) Osoba jen jednou, ke vzdálenějšímu partnerovi vede delší čára pod řadou: nikdo se neopakuje, ale čáry se při třech a více partnerech kříží a hůř se pozná, čí je které dítě. Víc práce, asi rozdělení na dva přískoky.
- Doporučení: **a**.
- Rozhodnutí uživatele:

**R2 – A když jeden partner je potomkem druhého (muž se ženou i s její dcerou)?**
Partneři nemohou být ve stejné řadě, protože matka a dcera jsou v různých řadách.
- a) Muž se zobrazí dvakrát: vedle matky a znovu v řadě vedle dcery: stejné jako R1a, řady dál znamenají generace.
- b) Jen jednou, s dlouhou šikmou nebo zalomenou čárou mezi řadami: je vidět, že jde o jednu osobu, ale čára vede napříč stromem a partneři nestojí vedle sebe.
- Doporučení: **a**.
- Rozhodnutí uživatele:

**R3 – Stejná dvojice zapsaná dvakrát (sňatek, rozvod, nový sňatek): jak ji ve stromu ukázat?**
- a) Jedna spojnice a pod ní všechny děti; oba sňatky jsou vidět v detailu osoby: klidný strom, ale ze stromu nepoznáte, ze kterého sňatku dítě je.
- b) Dvě čáry nad sebou mezi partnery, každá se svými dětmi: rozlišení je ve stromu vidět, čáry jsou hustší.
- c) Dvojice se zobrazí dvakrát vedle sebe: nejzřetelnější, ale působí to jako čtyři lidé.
- Doporučení: **a**; rodiče jsou tíž a strom ukazuje hlavně příbuzenství.
- Rozhodnutí uživatele:

**R4 – Jak si tyto případy vyzkoušíte, dokud nejde otevřít soubor?**
- a) Druhá smyšlená ukázka „Složité vztahy“ a přepínač nad stromem: dnešní strom zůstane, jak jste ho schválil, případy jsou malé a přehledné. Ve story 004 se rozhodne, zda přepínač zůstane.
- b) Doplnit případy do dnešní ukázky: žádný nový ovládací prvek, ale strom se změní, zvětší a případy se budou hledat mezi asi 135 osobami.
- c) Skrytá adresa (např. `?ukazka=slozite`): stránka vypadá stejně, ale adresu musíte znát a přepsat.
- Doporučení: **a**.
- Rozhodnutí uživatele:

**R5 – Potřebujete se v detailu přepnout na druhou kartu téže osoby?** (jen při R1a nebo R2a)
- a) Zatím ne: všechny karty mají rámeček a najdete je po „Zobrazit celý strom“. Menší přískok.
- b) Tlačítko „Ukázat další kartu“ v detailu: strom se posune na další kartu; pohodlnější u velkého stromu, o něco víc práce.
- Doporučení: **a**; přidat lze s vyhledáváním (008).
- Rozhodnutí uživatele:

## Implementační poznámky
(vyplní vývojář)

## Recenze
(vyplní recenzent)

## Výsledek testování
| AC | Verdikt | Důkaz |
|---|---|---|

## Návod pro uživatelský test
(doplní se po testování)

## Rozhodnutí uživatele
(schváleno / vráceno + připomínky, datum)
