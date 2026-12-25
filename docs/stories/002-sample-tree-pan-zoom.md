# Story 002 – Ukázkový strom s posunem a přiblížením

**Stav:** rozpracováno
**Větev:** `story/002-sample-tree-pan-zoom`
**Implementátor / recenzent:** developer-b / developer-a

## Příběh
Jako uživatel chci po otevření aplikace vidět celý ukázkový rodokmen se zhruba 100 smyšlenými osobami a pohybovat se v něm posunem a přiblížením, abych posoudil, jestli je takové zobrazení přehledné a vyhovuje i pro složitější rodinné vztahy.

## Rozsah
V přískoku:
- typy datového modelu podle `data-model.md` a ukázková data zabudovaná v aplikaci,
- rozvržení a vykreslení celého stromu najednou (karty osob, spojnice partnerů a dětí),
- posun a přiblížení myší, tlačítky a klávesnicí, tlačítko „Zobrazit celý strom“,
- ověření knihovny pro rozvržení (jen té, kterou uživatel schválí).

**Není v přískoku:** detail osoby a jakákoli reakce na kliknutí na osobu (003), otevírání a ukládání souborů a validace schématem (004), úpravy a přidávání osob (005, 006), šifrování (007), vyhledávání, zvýraznění a centrování na osobu (008), nasazení na Pages (009), tisk, export, dotykové ovládání a mobilní zobrazení (010). Také žádné sbalování větví, volba „hlavní osoby“, fotky, animace a minimapa.

## Ukázková data
Formát podle `data-model.md`, `version: 1`. Všechna jména, místa a data jsou smyšlená.
- 95 až 110 osob, 5 generací, jeden souvislý strom.
- Upřesnění formátu (implementátor je doplní do `data-model.md`): povinné je jen `id`; ostatní pole smějí chybět nebo být prázdná; `sex` je `M`, `F` nebo chybí; `unions[].partners` má 1 nebo 2 id (1 = druhý rodič není znám); tatáž osoba smí být dítětem ve dvou partnerstvích (biologickém a adoptivním).

Povinné případy (jména se musí shodovat, odkazují na ně scénáře; ostatní osoby doplní implementátor):

| Kód | Případ | Osoby |
|---|---|---|
| P1 | Dva sňatky jedné osoby, polorodí sourozenci | Karel Vzorný: partnerky Marie a Anna, s každou alespoň 2 děti |
| P2 | Nevlastní sourozenci bez společného rodiče | Anna má z předchozího partnerství syna Petra |
| P3 | Adopce, biologičtí rodiče neuvedeni | Eva Vzorná, adoptovaná párem |
| P4 | Adopce se známou biologickou matkou | David: biologické partnerství s jediným rodičem a adoptivní partnerství s jiným párem |
| P5 | Neznámý druhý rodič | Božena Vzorná s dítětem Aloisem |
| P6 | Neúplná data | osoba bez jména (jen příjmení), osoba bez jakéhokoli data, datum `about 1890` (Josef Vzorný, nejstarší generace), datum `1921-05`, úmrtí bez narození |
| P7 | Dlouhé jméno | jméno a příjmení dohromady alespoň 40 znaků |
| P8 | Text vypadající jako HTML | Ota s příjmením `<b>Zkouška</b>` |
| P9 | Pár bez dětí, partnerství bez sňatku | libovolné osoby |

Typ `step` se v datech nepoužívá (nevlastní vztahy vyplývají z partnerství); jeho význam se upřesní ve story 006.

## Pravidla zobrazení
- Karta osoby: jméno, příjmení, roky života. Rok je z data narození a úmrtí; `about 1890` se zobrazí jako `asi 1890`.
  - obě data: `1921 – 1990`, jen narození: `* 1921`, jen úmrtí: `† 1990`, žádné: řádek zůstane prázdný.
- Chybí-li jméno i příjmení: `Neznámé jméno`; chybí-li jedno z nich, zobrazí se to druhé.
- Příliš dlouhé jméno se zkrátí třemi tečkami; celé je v bublině po najetí myší.
- Muž, žena a neuvedené pohlaví se liší vzhledem karty (rozlišení nesmí stát jen na barvě, nebo musí být barvy odlišitelné i ve stupních šedi).
- Adopce: přerušovaná spojnice. Legenda na stránce vysvětluje plnou a přerušovanou čáru.

## Akceptační kritéria

**Zobrazení**
- AC1: Po otevření adresy z `preview` se do 3 sekund zobrazí pod nadpisem „Rodokmen“ strom, celý se vejde do plochy pro strom a je vycentrovaný. Věta o prázdné aplikaci zmizela a je vidět text, že jde o smyšlená ukázková data.
- AC2: Každá osoba z ukázkových dat je ve stromu právě jednou; dat je 95 až 110 osob v 5 generacích.
- AC3: Ukázková data obsahují všechny případy P1–P9 a neobsahují odkaz na neexistující id ani duplicitní id.
- AC4: Žádné dvě karty se nepřekrývají a žádná spojnice nevede přes kartu.
- AC5: Partneři jsou ve stejné řadě vedle sebe (u osoby se dvěma partnery je tato osoba mezi nimi) a děti jsou níže než oba rodiče.
- AC6: Z každého partnerství vedou spojnice jen k jeho dětem, takže u P1 lze poznat, které dítě je s Marií a které s Annou, a u P2, že Petr není Karlův biologický syn.
- AC7: Adoptivní vztah (P3, P4) má přerušovanou spojnici, biologický plnou; David má obě. Legenda to vysvětluje.
- AC8: Karty zobrazují jméno a roky podle „Pravidel zobrazení“ (ověřitelné na P6 a P7); nikde se neobjeví `undefined`, `null` ani `about`.
- AC9: U P8 je vidět doslova text `<b>Zkouška</b>`, nic není tučné.

**Ovládání**
- AC10: Tažením levým tlačítkem v ploše stromu (i nad kartou) se strom posouvá a neoznačuje se text.
- AC11: Kolečko myši přibližuje a oddaluje kolem místa pod ukazatelem; stránka se přitom neposouvá ani nemění měřítko prohlížeče.
- AC12: Tlačítka „Přiblížit“, „Oddálit“ a „Zobrazit celý strom“ fungují a jsou ovladatelná klávesnicí (Tab, Enter, mezerník).
- AC13: Když má plocha stromu fokus (viditelně zvýrazněný), šipky posouvají, `+` a `-` mění měřítko a `0` zobrazí celý strom.
- AC14: Přiblížení má meze: největší měřítko je 2× (100 % = základní velikost karty), nejmenší je takové, aby byl vždy vidět celý strom. Po dosažení meze se pohled dál nemění ani neujíždí.
- AC15: Při 100 % jsou jména čitelná (písmo alespoň 14 px).

**Bezpečnost a kvalita**
- AC16: V konzoli na adrese z `preview` není po načtení ani během ovládání žádná chyba ani porušení CSP. CSP v `dist/index.html` je beze změny oproti story 001.
- AC17: Po načtení ani během ovládání neodejde žádný požadavek mimo `localhost:4173`.
- AC18: V `src/` není `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `dangerouslySetInnerHTML` ani d3 `.html(`, a nová knihovna nedostává data jako HTML ani nevytváří z nich obsah stránky.
- AC19: Selže-li výpočet rozvržení, místo prázdné plochy se zobrazí „Strom se nepodařilo zobrazit.“ (ověřuje se testem).
- AC20: `npm run lint`, `typecheck`, `test` a `build` projdou; nové závislosti jsou jen schválené, v přesné verzi, a `engines` stále odpovídá lockfile.
- AC21: `decisions.md` zdůvodňuje volbu knihovny (včetně výsledku ověření a licence); `architecture.md`, `data-model.md`, `conventions.md` a `backlog.md` odpovídají stavu.

## Testovací scénáře
V PowerShellu (pokud odmítne `npm`, pište `npm.cmd`):

```powershell
cd c:\Users\lukas\github-local\family-tree
npm ci
npm run build
npm run preview
```

V anonymním okně otevřete `http://localhost:4173/`, stiskněte F12 (Konzole) a obnovte stránku.

1. **Celý strom** (AC1, AC2, AC4, AC5) – po načtení → vidíte celý strom v 5 řadách s nadpisem a upozorněním na smyšlená data. Po přiblížení a projití stromu se nikde nepřekrývají karty, čáry nevedou přes karty a partneři jsou vedle sebe.
2. **Posun** (AC10) – táhněte za pozadí i za kartu → strom se posouvá, text se neoznačuje, kliknutí na kartu nic neotevře.
3. **Kolečko** (AC11, AC15) – najeďte na jednu kartu a přibližujte → karta zůstává pod ukazatelem, stránka se neposouvá, jména jsou čitelná.
4. **Meze** (AC14) – točte kolečkem dlouho oběma směry → přiblížení i oddálení se zastaví, strom neodskočí.
5. **Tlačítka** (AC12) – posuňte strom mimo obrazovku a stiskněte „Zobrazit celý strom“ → vrátí se. Totéž vyzkoušejte jen klávesnicí.
6. **Klávesy** (AC13) – Tabem přejděte na plochu stromu; šipky, `+`, `-`, `0` → posun, přiblížení, celý strom.
7. **Vztahy** (AC6, AC7) – najděte Karla Vzorného: děti s Marií a s Annou jdou z různých spojnic; Petr je jen Annin. U Evy je přerušovaná čára, u Davida přerušovaná od adoptivních rodičů a plná od biologické matky.
8. **Neúplná data** (AC8) – najděte Josefa (`asi 1890`), Boženu s Aloisem (jen jeden rodič), osobu bez dat, osobu jen s příjmením a dlouhé jméno (bublina ukáže celé).
9. **HTML jako text** (AC9) – u Oty je vidět `<b>Zkouška</b>` i se špičatými závorkami.
10. **Zmenšené okno** (okrajový případ) – zmenšete okno a stiskněte „Zobrazit celý strom“ → strom se přizpůsobí, tlačítka zůstávají dostupná.
11. **Konzole a síť** (AC16, AC17) – po scénářích 1–10 je konzole bez chyb a v záložce Síť jsou jen požadavky na `localhost:4173`.

Ověřuje tester testy a čtením souborů: úplnost dat (AC2, AC3), překryvy a geometrie (AC4, AC5), zdrojové soubory (AC18), chyba rozvržení (AC19), příkazy a závislosti (AC20), dokumentace (AC21).

## Technický návrh (stručně)

### Volba knihovny
Ověřeno v npm registru (projektový manažer, `npm view`, 2026-12-25): `elkjs` 0.12.2, `EPL-2.0 OR GPL-3.0-or-later`, bez závislostí, rozbalený balík 8,2 MB, poslední změna 2026-11; `family-chart` 0.9.0, ISC, závisí na `d3 ^7.9.0`, poslední změna 2025-10; `d3` 7.9.2, ISC, 30 přímých závislostí `d3-*`, `engines >=12`. **Ostatní údaje o knihovnách (chování, CSP, práce s HTML, údržba) jsou z paměti a neověřené**; tabulka níže platí s těmito opravami.

| | A: `family-chart` + D3 (původní plán) | B: `elkjs` + vlastní vykreslení v Reactu (doporučeno) | C: vlastní rozvržení bez závislosti |
|---|---|---|---|
| Co dělá knihovna | rozvržení, karty, posun a zoom | jen výpočet souřadnic a tras čar | nic |
| Licence (neověřeno) | `family-chart` MIT, D3 ISC | EPL-2.0 (slabý copyleft) | – |
| Tranzitivní závislosti (neověřeno) | přes `d3` asi 30 balíčků `d3-*` a `internmap`, `delaunator`, `robust-predicates`, `commander`, `iconv-lite`, `safer-buffer`, `rw` | žádné | žádné |
| Údržba (neověřeno) | malý projekt, v zásadě jeden autor | projekt navázaný na Eclipse ELK, udržovaný | jen my |
| Data jen jako text | **riziko:** karty se podle paměti skládají jako HTML řetězce (`innerHTML`, d3 `.html()`) | vyhovuje: knihovna dostane jen id a rozměry, texty vykreslí React | vyhovuje |
| CSP | **riziko:** atributy `style` v HTML řetězcích politika zablokuje | očekává se bez problémů; ověřit, že balík nepoužívá `eval` / `new Function` | vyhovuje |
| Celý strom najednou | **riziko:** zobrazuje předky a potomky jedné „hlavní osoby“, ne celý příbuzenský graf | ano, obecný graf | ano |
| Další | adopci asi nerozlišuje; vlastní formát dat (nutný převod) | velký balík (řádově 1,5 MB před kompresí); řazení partnerů je potřeba ošetřit | více práce a vyšší riziko nepřehledných čar; nemusí se vejít do přískoku |
| Node `engines` (neověřeno) | D3 `>=12`, slučitelné | bez omezení nebo slučitelné | – |

**Doporučení: B.** Plně splňuje pravidlo o datech jako textu, přidává jeden balíček a umí zobrazit celý graf. `architecture.md` uvádí `family-chart` jako plán „ověřit prototypem“; u A ale hrozí rozpor s neporušitelným pravidlem 5. Jiné knihovny (`@dagrejs/dagre`, `relatives-tree`) nedoporučuji: první hůře řídí umístění partnerů, druhá má podle paměti užší model vztahů.

Posun a přiblížení: vlastní (ukazatelové události a atribut `transform` na SVG skupině), bez `d3-zoom`.

### Ověření na začátku vývoje (před instalací do projektu)
1. `npm view <balíček> version license dependencies engines time repository` – licence, závislosti, datum posledního vydání.
2. `npm pack <balíček>` do dočasné složky mimo repozitář, rozbalit a v distribučních souborech hledat `eval(`, `new Function`, `innerHTML`, `.html(`, `insertAdjacentHTML`, `setAttribute('style'`, `fetch(`, `XMLHttpRequest`, `importScripts`, `new Worker`. Každý nález posoudit, zda se při našem použití spustí.
3. Po instalaci: build a `preview` s malým grafem – konzole bez porušení CSP; `engines` celého lockfile.
4. Spike rozvržení na P1, P2 a P4 (orientačně do 2 hodin): splnitelnost AC4–AC6.

**Když knihovna nevyhoví:** neoslabovat CSP ani pravidla a neobcházet je úpravou cizího kódu. Balíček odinstalovat, výsledek zapsat do `decisions.md` a vrátit projektovému manažerovi. Bez dalšího schválení je možná jen varianta C; každá jiná knihovna vyžaduje nový souhlas uživatele. Pokud se C nevejde do rozumného rozsahu, navrhnout rozdělení (viz níže).

### Návrh pro variantu B
- `src/model/types.ts` – typy `Person`, `Union`, `FamilyData`.
- `src/model/sampleFamily.ts` – ukázková data.
- `src/model/format.ts` – jméno a roky na kartě (čisté funkce s testy).
- `src/model/layout.ts` – převod dat na graf a volání ELK, výstup jsou jen souřadnice. Doporučení: partnery (i více partnerů jedné osoby) sloučit do jednoho bloku s pevným pořadím, ELK rozvrhne bloky ve vrstvách s pravoúhlými čarami; tím se splní AC5. Import `elkjs/lib/elk.bundled.js`, bez samostatného workeru.
- `src/model/viewport.ts` – výpočet posunu, měřítka a mezí (čisté funkce s testy).
- `src/ui/` – `TreeView` (SVG v JSX), ovládací tlačítka, legenda, texty v `strings.ts`, styly v CSS. `App.test.tsx` upravit (zmizí text o prázdné aplikaci).
- Datový model: struktura se nemění, `version` zůstává 1; doplnit upřesnění ze sekce „Ukázková data“.

**Rizika**
- `config/indexHtml.test.ts` zakazuje v `src/` jakoukoli adresu `http(s)://`, i jmenný prostor SVG. SVG v JSX atribut `xmlns` nepotřebuje, takže test má zůstat beze změny. Je-li přesto nutný `createElementNS`, doplnit do testu úzkou výjimku jen pro přesný řetězec `http://www.w3.org/2000/svg`, neoslabovat ho plošně.
- Inline `style` v HTML politika zablokuje; polohu nastavovat atributy SVG (`transform`, `x`, `y`), vzhled v CSS souborech.
- Posluchač kolečka musí být registrován s `passive: false`, jinak nelze zabránit posunu stránky (AC11).
- SVG neumí zalamovat ani zkracovat text samo; zkracování řešit funkcí v `format.ts`.
- Celý strom o 100 osobách bude v úvodním pohledu drobný a jména nečitelná; je to očekávané, čitelnost se požaduje při 100 % (AC15).
- EPL-2.0: distribuovaná aplikace má uvést licenci knihovny (soubor s licencemi třetích stran); dořešit nejpozději ve story 009.

**Velikost:** story je na horní hranici jednoho přískoku. Ukáže-li spike, že se nevejde, rozdělit na **002a** (celý strom, P1–P9, posun tažením, kolečko a „Zobrazit celý strom“: AC1–AC11, AC14–AC21) a **002b** (tlačítka přiblížení a ovládání klávesami: AC12 v plném rozsahu, AC13). Rozdělení schvaluje uživatel.

## Bezpečnostní poznámky
- Pouze smyšlená data v repozitáři; nepřebírat jména ani údaje skutečných příbuzných.
- Texty z dat jdou do stránky jen přes JSX (text a `<title>` v SVG), nikdy jako HTML. P8 to hlídá i do budoucna, kdy data přijdou ze souboru (004).
- Nová běhová závislost uvidí rodinná data jen v rozsahu, který jí aplikace předá; u varianty B dostane pouze id a rozměry.
- CSP se nemění. Síťové chování ověřovat na buildu, ne na vývojovém serveru.

## Rozhodnutí k otevřeným otázkám (uživatel, 2026-12-25)
1. Schválena varianta B: nová běhová závislost `elkjs`.
2. Zobrazuje se celý strom (všechny osoby najednou).
4. (po 3. kole recenze) Kompromis mezi AC11 a AC14: při oddalování zůstává místo pod ukazatelem na místě; poloha se upraví jen tehdy, když by strom vyjížděl z plochy, takže na nejmenším měřítku je celý vidět. U okrajů tedy místo pod ukazatelem může ujet. Volný posun tažením a šipkami se neomezuje.

## Implementační poznámky
**Co vzniklo**
- `src/model/`: `types.ts`, `sampleFamily.ts` (98 smyšlených osob, 5 generací, P1–P9), `format.ts`, `layout.ts`, `viewport.ts`.
- `src/ui/`: `TreeView` (posun, přiblížení, klávesy, tlačítka, legenda), `TreeDrawing` (karty a čáry v SVG), `TreeContent` a `treeState.ts` (načítání a chyba rozvržení).
- Nová závislost jen `elkjs` 0.12.2; výsledek ověření je v `decisions.md`. Varianta C nebyla potřeba, story se vešla do jednoho přískoku.

**Proč takto**
- Partneři tvoří jeden blok, který ELK rozvrhne jako jediný uzel; tím stojí vedle sebe. Řada (generace) se počítá u nás a předává se ELK jako „partition“.
- Muž má ostré rohy, žena silně zaoblené, neuvedené pohlaví seříznuté (rozlišení nestojí jen na barvě). Legenda vysvětluje jen čáry, jak žádá story.
- Šipky posouvají pohled stejně jako posouvání stránky (šipka vpravo ukáže, co je vpravo).
- Po změně velikosti okna se celý strom přizpůsobí sám, dokud uživatel pohled neposune nebo nezmění měřítko.
- Má-li partnerství biologické i adoptované děti, vycházejí z něj dvě čáry vedle sebe: plná k biologickým a celá přerušovaná k adoptovaným.

**Známá omezení** (ukázková data je neobsahují; rozvržení je odmítne a zobrazí se „Strom se nepodařilo zobrazit.“)
- osoba se třemi a více partnery, partneři do kruhu, stejná dvojice dvakrát,
- osoba, která je svým vlastním předkem (i přes partnerství),
- řetěz partnerů, v němž je jeden potomkem druhého (např. vztah s matkou i s její dcerou).

Případy z první a poslední odrážky je potřeba vyřešit dřív, než půjde data zadávat nebo otevírat ze souboru (004–006).

**Ověřeno vývojářem na buildu (headless Edge, 1400×900):** první zobrazení do 0,4 s; kolečko drží místo pod ukazatelem a zastaví se na mezích; tažení neoznačí text; klávesy a tlačítka (Enter, mezerník) fungují; konzole bez hlášení; požadavky jen na `localhost:4173`. Neověřeno: jiné prohlížeče, skutečná myš a česká klávesnice.

**Jak ručně vyzkoušet:** `npm ci`, `npm run build`, `npm run preview`, otevřít `http://localhost:4173/` a projít testovací scénáře výše. Celý strom je v úvodním pohledu drobný (měřítko asi 0,2 na šířce 1400 px); ke čtení je potřeba přiblížit. Build hlásí varování o velikosti balíku (kvůli `elkjs`), není to chyba.

### Oprava po testování (závada 1, AC14) a po recenzi kola 3
**Jak se pohled chová** (`zoomAt` ve `viewport.ts`, rozhodnutí uživatele v bodě 4 výše)
- Přibližování drží místo pod ukazatelem, jako dřív.
- Oddalování ho drží také. Po osách se poloha upraví jen tehdy, když by strom vyjížděl z plochy (menší strom zůstává uvnitř s okrajem 16 px, větší ji pokrývá bez mezery).
- Na nejmenším měřítku je vidět celý strom a další oddalování nic nemění. Vodorovně je uprostřed, svisle může zůstat výš nebo níž, podle toho, kde byl ukazatel.
- Strom předem odtažený za okraj se vrací postupně během oddalování, úměrně tomu, jak se blíží nejmenší měřítko.
- Oddálení na stejném místě, kde se přiblížilo, vede přesně stejnou cestou zpět.
- Po oddálení na mez (s celým stromem v ploše) se pohled při změně velikosti okna znovu přizpůsobí. Tolerance zaokrouhlení zajistí, že krok tam a zpět skončí přesně na „celý strom“.

**Co nejde splnit najednou**
- U okraje stromu místo pod ukazatelem ujede. Platí to i pro reprodukci recenzenta (přiblížit u samého kraje stromu, oddálit u opačného kraje plochy), protože jinak by u kraje vznikla mezera.
- Strom odtažený daleko se při malém zbývajícím rozsahu měřítka (těsně nad mezí) vrátí velkým skokem, v krajním případě celý v jednom kroku; na mezi musí být vidět.
- Byl-li strom odtažen až na nejmenším měřítku, oddalování už nic nedělá (měřítko se nemění). Vrátí ho „Zobrazit celý strom“ nebo `0`.
- Přibližování se neomezuje: přiblížením nad prázdným místem lze strom dostat mimo plochu.
- Zvětší-li se okno, když je pohled přiblížený nebo odtažený, měřítko může být pod novou mezí: oddalování nedělá nic (nikdy nepřibližuje).

**Ověřeno:** lint, typecheck, testy (105/105) a build prošly (jen známé varování o velikosti balíku). Na buildu (headless Edge, 1400×900, simulovaná myš): obě reprodukce testera končí s celým stromem v ploše (okraje vlevo/vpravo 19/19 px); po přesunu ukazatele uprostřed stromu jeden krok oddálení ujel o 0,2 px; krok tam a zpět vrátil „celý strom“; po zmenšení okna se strom přizpůsobil; konzole bez hlášení.

**Jak ručně vyzkoušet:** přibližte kolečkem doprostřed stromu, přejeďte jinam nad strom a oddalujte: místo pod ukazatelem má držet, dokud nenarazí na okraj. Na mezi má být vidět celý strom, i po přiblížení v rohu nebo po odtažení tažením.

## Recenze

### Kolo 1 (developer-a, 2026-12-25): PŘEPRACOVAT

Jádro je v pořádku: lint, typecheck, testy (70/70) i build prošly; CSP v `dist/index.html` je beze změny; v `src/` není žádné vkládání HTML ani logování; ELK dostává jen pořadová id a rozměry; posluchač kolečka je `passive: false` a spolu s `ResizeObserver` se uvolňuje. Zbývají dvě malé povinné opravy.

**Povinné**
1. `src/ui/TreeView.tsx:106` (AC13) – `'0'` se pozná jen podle `event.key`. Na české klávesnici dá klávesa s nulou bez Shiftu `é`, takže se nestane nic (funguje jen Shift nebo numerická klávesnice). Návrh: přijmout také `event.code === 'Digit0'`; vhodné je i `=` jako `+` (anglické rozložení).
2. `src/ui/TreeView.tsx:61-69, 95-112` (konvence: každá logika má unit test, logiku z komponent do čistých funkcí) – mapování kláves, výjimka pro Ctrl/Meta/Alt a převod kolečka na měřítko nemají žádný test: po odstranění výjimky pro zkratky i kláves `ArrowLeft` a `0` všechny testy v `src/` prošly (46/46). Návrh: čisté funkce (např. `keyAction(event)` a `wheelFactor(deltaY, deltaMode)`) s testy, včetně bodu 1.

**Doporučené**
3. `src/model/layout.ts:99-102` – pravidlo „kořen těsně nad svými dětmi“ netestuje nic (po jeho vypnutí testy prošly, ukázková data ho nejspíš nepotřebují). Doplnit malý test, nebo pravidlo odstranit. Stejně tak nehlídá žádný test řazení čar v `src/ui/TreeDrawing.tsx:42` (plná přes přerušovanou).
4. AC7, Eva (`u-jan`) – čára má 84 jednotek, ale jen posledních 24 není překryto plným kmenem od Martina. Od zhruba 100 % je přerušování vidět (AC splněno), v úvodním pohledu (měřítko 0,2) je to asi 5 px a vypadá to jako plná nebo nedotažená čára. Návrh: vést větvení výš, nebo adoptovanému dát vlastní začátek či značku.
5. `src/model/layout.ts:48, 120-121` – pět a více partnerství s jediným rodičem u téže osoby vyvede začátek čáry mimo kartu (změřeno -5 až 155 při šířce 150), tedy se kreslí špatně místo odmítnutí. Návrh: rozestup `min(40, šířka / počet)`.
6. `docs/ai/backlog.md` (poznámka o dluhu) a `src/model/layout.ts:96-98` – chybí případ, který v datech nastat může: partneři v jednom bloku, kde jeden je potomkem druhého (např. muž měl vztah s matkou i s její dcerou). Nikdo není svým předkem, přesto se strom nezobrazí s chybou „own ancestor“. Zapsat do dluhu; seznam mají story i `architecture.md` jen jako „vlastní předek“.
7. `src/ui/TreeView.tsx:43-47` (AC14) – na nejmenším měřítku nemusí být strom celý v ploše (po přiblížení jinde nebo po posunu) a po oddálení na mez se přestane přizpůsobovat oknu. Návrh: při dosažení meze oddálením `setView(null)`; pozor na „neodskočí“ ve scénáři 4, proto jen doporučení.

**Posouzení otevřených bodů**
- Nepodporované kombinace (3+ partneři, kruh, dvojice dvakrát, cyklus): pro tuto story přijatelné, data jsou zabudovaná, AC5 žádá jen dva partnery a chyba je lepší než špatná kresba. Dluh je zapsán (story, `architecture.md`, `decisions.md`, `backlog.md`), viz bod 6. Tři partneři jsou v reálné rodině běžní, proto vyřešit před 004.
- Balík 1,68 MB (525 kB gzip) a hlavní vlákno: přijatelné; rozvržení ukázkových dat trvalo v Node asi 250 ms a počítá se jen jednou. Znovu posoudit při úpravách dat (005, 006).
- Licence EPL-2.0: odloženo do 009, zapsáno v `decisions.md`.

### Opravy po recenzi kola 1
1. Celý strom zobrazí i klávesa s nulou bez Shiftu na české klávesnici (`code` `Digit0`); `=` přibližuje stejně jako `+`.
2. Mapování kláves (včetně výjimky pro Ctrl/Meta/Alt) a převod kolečka na měřítko jsou čisté funkce v `src/ui/input.ts` s testy.
3. Doplněn test pravidla „kořen těsně nad svými dětmi“. Řazení čar v `TreeDrawing` je díky bodu 4 zbytečné a je odstraněno; místo něj test hlídá, že plná čára nikde nepřekrývá přerušovanou.
4. Adoptované děti mají vlastní začátek čáry, takže u Evy je přerušovaná celá (dřív jen posledních 24 jednotek). V úvodním pohledu (1400×900) jsou čárky vidět, ale drobné.
5. Rozestup čar na jedné kartě je `min(40, šířka / počet)`, začátky zůstávají na kartě i při mnoha partnerstvích s jedním rodičem.
6. Řetěz partnerů s potomkem je zapsán do dluhu (`backlog.md`, `architecture.md`) a hlídá ho test, že se odmítne.
7. **Neprovedeno.** Návrat na „celý strom“ při dosažení meze oddálením by pohled z místa pod ukazatelem skočil do středu plochy, což je proti AC14 („pohled neujíždí“) a scénáři 4 („strom neodskočí“). Celý strom vždy vrátí tlačítko „Zobrazit celý strom“ nebo klávesa `0`, které obnoví i přizpůsobování oknu.

Ověřeno znovu na buildu (headless Edge, 1400×900): `=` přiblíží, `é`/`Digit0` vrátí celý strom, konzole bez hlášení, požadavky jen na `localhost:4173`. Fyzická česká klávesnice vyzkoušena nebyla (stisk byl simulován).

### Kolo 2 (developer-a, 2026-12-25): SCHVÁLENO

Posouzen `git diff 4c2899b...HEAD`. Lint, typecheck, testy (83/83) a build prošly (jen známé varování o velikosti balíku).

- Body 1 a 2 jsou vyřešené: `Digit0` i `=` fungují, mapování kláves a kolečka je v `src/ui/input.ts` s testy včetně výjimky pro Ctrl/Meta/Alt.
- Body 3–6 jsou správně. Dva začátky čar (AC4–AC7) ověřeny testy a vykreslením souřadnic z `layoutTree` u obou smíšených partnerství (`u-jan`, `u-vojtech`): obě čáry vycházejí z téže partnerské spojnice v mezeře mezi kartami, přerušovaná je vidět celá, k cizím partnerstvím se nepřibližují a je jasné, které dítě kam patří.
- Bod 7: neprovedení je přijatelné. Skok na „celý strom“ by odporoval větě AC14 „pohled dál nemění ani neujíždí“. Po posunu nebo přiblížení mimo střed nemusí být na nejmenším měřítku strom celý v ploše; vrátí ho tlačítko nebo `0`.

**Drobnost (neblokuje, dořešit s dluhem před 004–006):** `src/model/layout.ts:126-129` – pevný odskok 8 se sčítá s rozestupem `150 / počet`; asi od deseti partnerství s jediným rodičem u jedné osoby by smíšené partnerství mohlo mít začátek mimo kartu nebo u sousední čáry. V ukázkových datech nenastává.

Neověřeno: ruční průchod v prohlížeči (úkol testera).

### Kolo 3 (oprava po testu, developer-a, 2026-12-25): PŘEPRACOVAT

Posouzen `git show 7875b82`. Lint, typecheck, testy (90/90) a build prošly (jen známé varování o velikosti balíku). Vychází se z výkladu projektového manažera, že volný posun na nejmenším měřítku AC14 neporušuje.

AC14 je při oddalování splněno: na mezi je pohled „celý strom“ a dál se nemění. Dělení nulou nehrozí (do výpočtu `part` se dojde jen při `view.scale > fitted.scale`), měřítko pod mezí po zvětšení okna vrací pohled beze změny a plocha nulové velikosti dává kladné měřítko.

**Blokující**
1. `src/model/viewport.ts:44-48` (AC11: „přibližuje a oddaluje kolem místa pod ukazatelem“) – oddalování na žádném měřítku bod pod ukazatelem nedrží, pokud se po přiblížení pohnul ukazatel nebo se strom posunul. Změřeno (1368×780): přiblížit u levého okraje, ukazatel přesunout k pravému a udělat jeden krok oddálení na měřítku 0,9: místo pod ukazatelem ujede o 162 px. Dřív AC11 v obou směrech platilo; výklad k AC14 tuto změnu nekryje a přiznaná poznámka v implementačních poznámkách kritérium nemění. Návrh: oddalovat kolem ukazatele jako dřív a výsledek jen omezit mezemi, po osách `clamp(x, min(a, b), max(a, b))`, kde `a = PADDING` a `b = šířka plochy - PADDING - šířka stromu * měřítko` (svisle obdobně). Na nejmenším měřítku je pak strom vždy celý v ploše a bod pod ukazatelem drží všude kromě okrajů stromu. Pozor na skok, když byl strom před oddálením odsunutý za okraj. Pokud projektový manažer s uživatelem raději přijmou nynější chování, je potřeba upravit znění AC11; pak tento bod odpadá a zbývají jen drobnosti.

**Drobnosti**
2. `src/model/viewport.ts:44` a `src/ui/TreeView.tsx:43` – porovnání čísel na přesnou shodu: jeden krok přiblížení a jeden oddálení (`×1,25`, `×0,8`) skončí u 486 z 1601 šířek okna (400–2000 px) o zaokrouhlovací chybu nad mezí. Vypadá to jako „celý strom“, ale `view` nezůstane `null` a pohled se nepřizpůsobuje oknu, dokud uživatel neoddálí ještě jednou. Návrh: `scale <= fitted.scale * (1 + 1e-9)` brát jako mez; doplnit test.
3. `src/model/viewport.ts:45` – „bez skoku“ neplatí vždy: poblíž meze (přiblížení o 1 %, posun o 3000 px, oddálení o 1 %) se pohled v jednom kroku vrátí o celých 3000 px. Může nastat s touchpadem. Buď omezit posun na krok, nebo upřesnit dokumentaci (`docs/ai/architecture.md`, implementační poznámky).
4. `src/model/viewport.test.ts` – testy „shows the whole tree…“ pokrývají obě reprodukce testera. Chybí test, že oddálení po pohybu ukazatele drží místo pod ním (podle řešení bodu 1) a že jeden krok tam a zpět skončí přesně na „celý strom“. Test „gets there in steps…“ jen opakuje vzorec implementace a jeho `while` se při chybě nezastaví; návrh: omezit počet kroků. Návrat na `null` (`TreeView.tsx:35-37`) nemá žádný test.

### Kolo 4 (po rozhodnutí uživatele, developer-a, 2026-12-25): SCHVÁLENO

Posouzen `git show 58ce762` proti bodu 4 v „Rozhodnutí k otevřeným otázkám“. Lint, typecheck, testy (105/105) a build prošly (jen známé varování o velikosti balíku).

- Rozhodnutí je splněno: oddalování drží místo pod ukazatelem, polohu po osách upraví jen u okraje nebo u stromu už odtaženého z plochy, na nejmenším měřítku je strom celý v ploše a volný posun se neomezuje.
- Výhrady 1–4 z kola 3 jsou vyřešené (ukotvení, tolerance zaokrouhlení, postupný návrat, testy včetně `storedView` a `viewAfterResize`).
- Známé meze (ujetí u okraje, velký skok těsně nad mezí, strom odtažený na nejmenším měřítku) odpovídají kódu, jsou popsané v implementačních poznámkách a nelze je jednoduše odstranit bez porušení jiného požadavku.

**Drobnosti (neblokují)**
1. `docs/stories/002-sample-tree-pan-zoom.md`, „Návod pro uživatelský test“ (úvodní věta a bod 3) – stále mluví o závadě 1 jako o neopravené. Upravit po přetestování, než půjde k uživateli, a zmínit ujetí u okraje.
2. Tamtéž, „Co nejde splnit najednou“, poslední odrážka, a `src/model/viewport.ts:54-58` – platí jen pro jednorázovou změnu velikosti okna. Při postupném roztahování další událost zjistí, že měřítko je pod mezí a strom je v ploše, a přepne na „celý strom“. Chování je v pořádku, jen popis je neúplný.

## Výsledek testování
**Verdikt: VRÁTIT VÝVOJÁŘI** (tester, 2026-12-25, kód na `b05d79e`). 20 kritérií splněno, **AC14 nesplněno**.

Prostředí: Windows 11, Node 26.15.1, headless Edge přes DevTools protokol (1400×900, není-li uvedeno jinak), build z `npm run preview`. Pomocné skripty a snímky jsou mimo repozitář.

**Příkazy:** `npm run lint` bez chyb; `npm run typecheck` bez chyb; `npm test` 83/83, po doplnění testů 85/85; `npm run build` prošel (jen varování o velikosti balíku 1,68 MB / 525 kB gzip). V čisté kopii (`git archive`) prošlo `npm ci` (0 zranitelností) i build se stejnými soubory.

**Doplněné testy:** `config/htmlSinks.test.ts` (AC18: v `src/` žádné vkládání HTML), `src/model/layoutInput.test.ts` (graf předaný ELK neobsahuje žádné id, jméno ani datum z dat).

| AC | Verdikt | Důkaz |
|---|---|---|
| AC1 | SPLNĚNO | Strom se zobrazil za 0,54 s; okraje vlevo/vpravo 19,45/19,45 px, nahoře/dole 332,13/332,13 px; nadpis „Rodokmen“ a text o smyšlených datech; věta o prázdné aplikaci není. |
| AC2 | SPLNĚNO | 98 karet v DOM, 5 řad; testy `layout` a `sampleFamily` (každá osoba právě jednou, 5 generací, souvislý strom). |
| AC3 | SPLNĚNO | Testy `sampleFamily` (P1–P9, neexistující a duplicitní id) a kontrola `sampleFamily.ts` čtením. |
| AC4 | SPLNĚNO | Geometrie z DOM: 0 překryvů karet, 0 úseků čar přes kartu, navíc 0 křížení čar; prohlédnuto na 5 snímcích celého stromu v měřítku 1. |
| AC5 | SPLNĚNO | Testy „partners side by side“ a „children lower than the parents“; snímky (Marie – Karel – Anna – Jindřich v jedné řadě). |
| AC6 | SPLNĚNO | Snímky: z dvojice Marie–Karel jde čára k Janovi, Elišce a Vojtěchovi, z dvojice Karel–Anna k Haně a Tomášovi, z dvojice Anna–Jindřich k Petrovi. |
| AC7 | SPLNĚNO | U Evy celá čára přerušovaná; David má přerušovanou od Vojtěcha a Zdenky a plnou od Hany; přerušované jsou právě 2 čáry; legenda je na stránce a čárky jsou vidět i v úvodním pohledu (drobné). |
| AC8 | SPLNĚNO | Texty karet: `asi 1890 – 1961`, `† 1981`, `* 1945`, prázdný řádek (Sam Vymyšlený), jen `Příkladný`; v textu stránky není `undefined`, `null`, `about`, `NaN`. Dlouhé jméno se zkrátí třemi tečkami a `<title>` karty ho obsahuje celé. |
| AC9 | SPLNĚNO | Na kartě Oty a Anety je doslova `<b>Zkouška</b>`; v DOM není žádný prvek `<b>`. |
| AC10 | SPLNĚNO | Tažení za pozadí posunulo o přesně +200/+100 px, za kartu funguje stejně i při vyjetí z okna; `getSelection()` prázdný; pravé tlačítko neposouvá; kliknutí na kartu nezměnilo DOM ani adresu. |
| AC11 | SPLNĚNO | 6 kroků kolečka nad Karlem: karta se zvětšila z 31 na 90 px, střed se posunul o 1,3 px (souřadnice ukazatele je celé číslo); `scrollX/Y` 0, měřítko prohlížeče 1; u Ctrl+kolečko je `defaultPrevented`. |
| AC12 | SPLNĚNO | Myší i jen klávesnicí: Tab na „Přiblížit“, „Oddálit“, „Zobrazit celý strom“, Enter i mezerník u všech tří mění pohled. |
| AC13 | SPLNĚNO | Plocha po Tabu má rámeček 3 px; šipky ±60 px; `+` (i numerické, i `=`) a `-`; `0`, numerická nula i `é` s `code=Digit0` zobrazí celý strom; Ctrl+`-` a Ctrl+`0` zůstávají prohlížeči; po kliknutí do plochy klávesy fungují. |
| AC14 | **NESPLNĚNO** | Meze měřítka fungují (2× a 0,2045; na mezi se pohled nemění). Na nejmenším měřítku ale **strom nemusí být vidět**, viz závada 1. |
| AC15 | SPLNĚNO | Jména 15 px, roky 14 px; snímky při měřítku 1 jsou čitelné. |
| AC16 | SPLNĚNO | 0 hlášení v konzoli (Runtime, Log, Audits) během všech průchodů; kontrolní zakázaný `fetch` se zachytil, takže sběr funguje. `dist/index.html` má stejné CSP, `config/` se proti `main` nezměnil (jen nově přidaný test). |
| AC17 | SPLNĚNO | Jen 4 požadavky, všechny na `localhost:4173` (stránka, JS, CSS, ikona). |
| AC18 | SPLNĚNO | Hledání v `src/` bez nálezu; v `elk.bundled.js` není `eval(`, `new Function`, `innerHTML`, `.html(`, `fetch(`; nové testy výše. Výskyty `innerHTML` v `dist/` neobsahuje ani `src/`, ani ELK. |
| AC19 | SPLNĚNO | Test `TreeContent`; navíc v dočasné kopii se třetím partnerem (build, port 4174) se zobrazilo „Strom se nepodařilo zobrazit.“, bez plochy a bez hlášení v konzoli. |
| AC20 | SPLNĚNO | Příkazy výše; jediná nová závislost `elkjs` `0.12.2` (přesná verze, bez závislostí a `engines`), `engines` projektu vyhovuje lockfile. |
| AC21 | SPLNĚNO | `decisions.md` zdůvodňuje volbu, ověření i licenci (`npm view`: 0.12.2, `EPL-2.0 OR GPL-3.0-or-later`, 2026-11-25); `architecture.md`, `data-model.md`, `conventions.md`, `backlog.md` odpovídají kódu. |

**Scénáře 1–11:** 1, 2, 3, 5, 6, 7, 8, 9, 11 prošly. 4 prošel s ukazatelem na jednom místě, neprošel při změně místa mezi přiblížením a oddálením (závada 1). 10 prošel pro okna 800×600, 500×400 a 360×300: strom je po „Zobrazit celý strom“ celý v ploše, tlačítka dostupná (u malých oken se stránka svisle posouvá).

### Závady
1. **Na nejmenším měřítku je strom částečně nebo úplně mimo plochu** (AC14, „aby byl vždy vidět celý strom“; scénář 4). `src/model/viewport.ts`, `zoomAt` drží bod pod ukazatelem i při dosažení nejmenšího měřítka a pozici nijak neomezuje. Na mezi pak další oddalování nic nedělá.
   - Úplně prázdná plocha: 1) otevřít v okně 1400×900; 2) ukazatel dát vpravo dolů do plochy (asi 1340, 850) a kolečkem přiblížit na maximum; 3) ukazatel přesunout vlevo nahoru (asi 30, 120) a kolečkem oddálit na maximum. Plocha je prázdná (strom je nad ní, svisle −219 až −103 px, plocha začíná na 104 px).
   - Běžné použití: 1) přiblížit kolečkem; 2) čtyřikrát táhnout zprava doleva; 3) mačkat „Oddálit“ až na mez. Asi třetina stromu je vlevo mimo plochu (levý okraj −455 px, plocha od 16 px).
   - Očekávání: na nejmenším měřítku je vidět celý strom. Recenze (bod 7) to navrhovala a oprava byla odmítnuta kvůli skoku pohledu; skok nutný není, polohu lze během oddalování přibližovat k poloze „celý strom“ plynule a na mezi už neměnit.
   - Pokud projektový manažer s uživatelem rozhodnou, že AC14 omezuje jen měřítko (celý strom se na něj vejde, ale může být odsunutý), je potřeba upravit znění AC14; ostatní kritéria jsou splněná.

### Neověřeno
- Skutečná myš, touchpad a fyzická česká klávesnice (vstupy byly simulované).
- Jiné prohlížeče než Edge.
- Vzhled nativní bubliny s dlouhým jménem (headless ji nevykreslí; ověřen jen obsah `<title>` a že ukazatel nad kartou ji trefí).
- Subjektivní přehlednost stromu posoudí uživatel. V úvodním pohledu je strom jen úzký pruh s nečitelnými jmény (očekávané podle technického návrhu).

## Návod pro uživatelský test
Testování zatím vrátilo story vývojáři (závada 1); po opravě platí tento postup.

V PowerShellu (pokud odmítne `npm`, pište `npm.cmd`):

```powershell
cd c:\Users\lukas\github-local\family-tree
npm ci
npm run build
npm run preview
```

V anonymním okně otevřete `http://localhost:4173/`, stiskněte F12 a obnovte stránku. Server ukončíte Ctrl+C.

1. Po načtení vidíte celý strom v 5 řadách a upozornění na smyšlená data.
2. Najeďte na kartu a točte kolečkem; karta zůstane pod ukazatelem. Táhněte za pozadí i za kartu.
3. Přibližte na maximum v jednom rohu, přejeďte jinam a oddalte na maximum: **celý strom má být vidět** (nyní závada 1). „Zobrazit celý strom“ nebo klávesa `0` ho vrátí.
4. Klikněte do plochy (nebo na ni přejděte Tabem) a zkuste šipky, `+`, `-` a `0` na své klávesnici, i bez Shiftu.
5. Karel Vzorný (2. řada uprostřed): jiné čáry k dětem s Marií a s Annou, Petr jen od Anny a Jindřicha.
6. Eva (dítě Jana a Jarmily) má přerušovanou čáru; David má přerušovanou od Vojtěcha a Zdenky a plnou od Hany.
7. Josef (`asi 1890`, nahoře vlevo), Božena s Aloisem, karta jen „Příkladný“, Sam Vymyšlený bez let, Ota `<b>Zkouška</b>`.
8. Alžběta (4. řada úplně vpravo): podržte ukazatel nad kartou, bublina ukáže celé jméno.
9. Zmenšete okno a stiskněte „Zobrazit celý strom“.
10. Konzole je bez chyb a v záložce Síť jsou jen požadavky na `localhost:4173`.

Posuďte hlavně, zda je strom po přiblížení přehledný a vztahy srozumitelné.

## Rozhodnutí uživatele
(schváleno / vráceno + připomínky, datum)
