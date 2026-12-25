# Story 003 – Detail osoby s odkazy na příbuzné

**Stav:** čeká na uživatele
**Větev:** `story/003-person-detail`
**Implementátor / recenzent:** developer-a / developer-b

## Příběh
Jako uživatel chci kliknutím na osobu ve stromu otevřít její údaje a příbuzné a přecházet mezi nimi, abych si o komkoli přečetl podrobnosti a zorientoval se ve vztazích, aniž bych sledoval čáry.

## Rozsah
V přískoku:
- panel s detailem osoby (jen ke čtení), otevíraný myší i klávesnicí,
- příbuzní v panelu jako tlačítka, která přepnou detail na danou osobu,
- zvýraznění vybrané karty ve stromu a její zobrazení, pokud by nebyla vidět,
- doplnění několika údajů (místa, povolání, poznámky) do ukázkových dat, aby bylo co zobrazit.

**Není v přískoku:** úpravy, přidávání a mazání (005, 006), soubory (004), vyhledávání a zvýraznění celé rodové linie (008), mobilní a dotykové zobrazení a tisk (010), fotky, tlačítko „zpět“ v panelu a historie prohlížeče, adresa s vybranou osobou, prarodiče a vzdálenější příbuzní, výpočet věku, klikací webové odkazy v poznámkách, rozvržení vztahů z dluhu po story 002.

## Pravidla chování
Body označené „(R1)“ až „(R5)“ odpovídají rozhodnutím uživatele níže.

**Otevření a zavření**
- Klik je stisk a puštění levého tlačítka na téže kartě s pohybem nejvýše 5 px. Větší pohyb je tažení: strom se posouvá a detail se neotevře ani nezmění, i když se ukazatel vrátí na výchozí místo.
- Panel překrývá pravou část plochy stromu (R1). Jeho otevření ani zavření samo nemění měřítko ani polohu stromu.
- Panel se zavírá tlačítkem „Zavřít detail“, klávesou Esc (fokus v panelu nebo v ploše stromu) a klikem do prázdného místa plochy (R5).
- Po otevření a po každém přepnutí osoby má fokus nadpis panelu (jméno). Po zavření se fokus vrátí do plochy stromu.

**Obsah panelu** (v tomto pořadí; prázdný údaj ani prázdný oddíl se nezobrazuje)
- Jméno a příjmení celé, bez zkracování; chybí-li obojí, `Neznámé jméno`.
- Pohlaví (`muž`, `žena`), narození (datum, místo), úmrtí (datum, místo), povolání, poznámky (zachovají řádkování).
- Datum: `1915-04-02` → `2. 4. 1915`, `1921-05` → `květen 1921`, `1921` → `1921`, `about 1890` → `asi 1890`; jiný text beze změny.
- **Rodiče:** jména, u každé skupiny `biologičtí` nebo `adoptivní`. Je-li znám jediný rodič, je uveden jen on.
- **Sourozenci** (R2): všichni s aspoň jedním společným rodičem; kdo pochází z jiného partnerství, má označení `polorodý sourozenec`.
- **Partneři a děti:** podle partnerství. U každého partner (a rok či datum sňatku, je-li znám) a pod ním společné děti. Partnerství jen s jedním rodičem má nadpis `Druhý rodič neuveden`. Adoptované dítě má označení `adopce`. Partnerství bez sňatku se nijak zvlášť neoznačuje.
- Každý příbuzný je tlačítko se jménem a roky života (stejně jako na kartě).
- Řazení: sourozenci a děti podle data narození, partnerství podle data sňatku; bez data na konci v pořadí z dat.

**Strom**
- Vybraná karta má výrazný rámeček rozeznatelný i bez barev a viditelný i při zobrazení celého stromu. Po zavření zmizí.
- Není-li vybraná karta celá v nezakryté části plochy, strom se posune tak, aby byla uprostřed této části; měřítko se nemění (R3).
- Je-li panel otevřený, „Zobrazit celý strom“ (i klávesa `0`) zobrazí celý strom v nezakryté části.
- S fokusem v ploše stromu otevře Enter detail osoby, jejíž karta je nejblíž středu nezakryté části plochy (R4). Dál se přechází tlačítky v panelu.

## Ukázková data
Doplnit jen tato pole, ostatní data a vztahy se nemění (všechna místa jsou smyšlená):

| Osoba | Doplněné údaje |
|---|---|
| Karel Vzorný | místo narození `Vzorov`, místo úmrtí `Příkladov`, povolání `kovář`, poznámky na dvou řádcích: `Vyučil se kovářem.` a `Podruhé se oženil v roce 1948.` |
| Anna Vzorná | místo narození `Ukázkov`, povolání `učitelka` |
| Ota `<b>Zkouška</b>` | povolání `<i>tesař</i>`, poznámka `<img src=x onerror=alert(1)> www.example.com` |
| Alžběta Kristýna Magdaléna | poznámka delší, než se vejde do panelu (aspoň 40 řádků), se slovem o 100 znacích bez mezer, končící `Konec poznámky.` |

Adresa s `http://` se do dat nedává, zakazuje ji test `config/indexHtml.test.ts`.

## Akceptační kritéria

**Otevření a zavření**
- AC1: Klik na kartu otevře panel s údaji právě této osoby; klik na jinou kartu panel přepne; opakovaný klik na tutéž ho nechá otevřený.
- AC2: Tažení začaté na kartě i na pozadí posune strom a panel neotevře, nezavře ani nepřepne. Totéž platí pro tažení, které skončí zpět ve výchozím bodě. Pravé a prostřední tlačítko detail neotevře.
- AC3: Panel zavře tlačítko „Zavřít detail“, Esc i klik do prázdného místa plochy. Tlačítka lišty ho nezavřou.
- AC4: Otevření ani zavření panelu nezmění měřítko a nepohne stromem, je-li klikaná karta celá v nezakryté části plochy (jinak platí AC15).

**Obsah**
- AC5: U Karla panel ukazuje: muž; narození `21. 7. 1913`, `Vzorov`; úmrtí `15. 1. 1988`, `Příkladov`; povolání `kovář`; poznámky na dvou řádcích.
- AC6: U Karla: rodiče Josef a Anežka; sourozenci v pořadí Božena, Františka, Václav; partnerství s Marií (sňatek 1936) s dětmi Jan, Eliška, Vojtěch a s Annou (sňatek 1948) s dětmi Tomáš, Hana. Nikdo jiný.
- AC7: David má rodiče biologické (jen Hana) a adoptivní (Vojtěch, Zdenka), sourozence Michala a partnerku Moniku s dětmi Samuel, Ema, Kamil. Eva má jen adoptivní rodiče Jana a Jarmilu.
- AC8: Petr má sourozence Tomáše a Hanu, oba s označením `polorodý sourozenec`; Jan, Eliška ani Vojtěch mezi nimi nejsou.
- AC9: Božena má partnerství `Druhý rodič neuveden` s dítětem Aloisem; Alois má jako rodiče jen Boženu.
- AC10: U Sama Vymyšleného jsou jen jméno a partnerství s Viktorem (sňatek 2006), žádné prázdné popisky. Nikde se neobjeví `undefined`, `null`, `about` ani datum ve tvaru `1915-04-02`.
- AC11: U Oty jsou povolání, poznámka i příjmení vidět doslova se špičatými závorkami; neobjeví se obrázek ani dialog a `www.example.com` není odkaz.
- AC12: Dlouhé jméno a poznámka u Alžběty jsou v panelu celé (zalomené, bez vodorovného posuvníku). Panel se svisle posouvá kolečkem i klávesami a strom se přitom nehýbe.

**Přecházení a strom**
- AC13: Klik (nebo Enter či mezerník) na příbuzného zobrazí jeho detail od začátku panelu.
- AC14: Vybraná je vždy právě karta osoby z panelu, se zřetelným rámečkem i v zobrazení celého stromu; po zavření žádný rámeček nezůstane.
- AC15: Není-li karta vybrané osoby celá vidět (mimo plochu nebo pod panelem), strom se posune tak, že je celá vidět, a měřítko se nezmění. Je-li vidět, strom se nepohne.
- AC16: S otevřeným panelem zobrazí „Zobrazit celý strom“ i `0` celý strom tak, že ho panel nezakrývá.

**Klávesnice**
- AC17: Bez myši lze z plochy stromu otevřít detail (Enter), projít Tabem na příbuzné, přepnout na ně a zavřít (Esc); fokus je vždy viditelný a po zavření je v ploše stromu. Popis plochy stromu zmiňuje Enter.
- AC18: Šipky, `+`, `-` a `0` v ploše stromu fungují jako ve story 002.

**Bezpečnost a kvalita**
- AC19: Na adrese z `preview` není v konzoli chyba ani porušení CSP, neodejde požadavek mimo `localhost:4173`, adresa stránky se nemění, `localStorage` a `sessionStorage` zůstanou prázdné a CSP je beze změny.
- AC20: V `src/` není vkládání HTML; `npm run lint`, `typecheck`, `test` a `build` projdou; nepřibyla závislost.
- AC21: `architecture.md` a `backlog.md` odpovídají stavu.

## Testovací scénáře
V PowerShellu (pokud odmítne `npm`, pište `npm.cmd`):

```powershell
cd c:\Users\lukas\github-local\family-tree
npm ci
npm run build
npm run preview
```

V anonymním okně o šířce aspoň 1000 px otevřete `http://localhost:4173/`, stiskněte F12 a obnovte stránku.

1. **Karel** (AC1, AC5, AC6, AC14): přibližte na 2. řadu a klikněte na Karla → vpravo panel s údaji a příbuznými podle AC5 a AC6, karta má rámeček, strom neuskočil. Stiskněte „Zobrazit celý strom“ → rámeček je stále rozeznatelný.
2. **Tažení není klik** (AC2): se zavřeným i otevřeným panelem táhněte za kartu a za pozadí, jednou i tam a zpět → strom se posouvá, panel se nezmění. Zkuste i pravé tlačítko.
3. **Zavření** (AC3, AC4): otevřete panel a zavřete ho postupně tlačítkem, Esc a klikem do prázdna → pokaždé zmizí a strom zůstane, kde byl.
4. **Přecházení** (AC13, AC15): v detailu Karla klikněte na Annu → dále na Petra → zkontrolujte polorodé sourozence (AC8). Pak si strom odsuňte mimo obrazovku a klikněte v panelu na příbuzného → jeho karta se objeví, velikost se nezmění.
5. **Adopce** (AC7): Hana → David → zkontrolujte dvě skupiny rodičů; u Evy (dítě Jana a Jarmily) jen adoptivní.
6. **Neúplné údaje** (AC9, AC10): Božena a Alois; Sam Vymyšlený (partner Viktora); Josef (`asi 1890`); karta jen `Příkladný`; Anna (`květen 1921`).
7. **HTML jako text** (AC11): otevřete Otu (partner Simony) → vše doslova, žádné vyskakovací okno.
8. **Dlouhý obsah a pravý okraj** (AC12, AC15, AC16): v zobrazení celého stromu klikněte na Alžbětu (4. řada úplně vpravo) → strom se posune tak, aby nebyla pod panelem. Posuňte panel kolečkem až ke `Konec poznámky.` → strom se nehýbe. Stiskněte `0` po kliknutí do plochy → celý strom vedle panelu.
9. **Jen klávesnice** (AC17, AC18): obnovte stránku, Tabem na plochu stromu, šipkami a `+` si najeďte na osobu, Enter, Tabem na příbuzného, Enter, Esc → fokus zpět v ploše, šipky znovu posouvají. Enter vyzkoušejte i po odsunutí stromu mimo obrazovku → otevře se nejbližší osoba a strom se k ní posune.
10. **Malé okno** (okrajový případ): zmenšete okno na šířku asi 800 px s otevřeným panelem → panel i tlačítko zavření jsou dostupné a vedle panelu zůstává část stromu.
11. **Konzole, síť, úložiště** (AC19): po scénářích 1–10 je konzole bez chyb, v záložce Síť jen `localhost:4173`, úložiště prázdné, adresa beze změny.

Ověřuje tester testy a čtením souborů: hranici 5 px (AC2), sestavení příbuzných pro všechny osoby (AC6–AC10), formát dat, AC20, AC21.

## Technický návrh (stručně)
- `src/model/relatives.ts` (nové) – z `FamilyData` a id osoby sestaví rodiče, sourozence a partnerství s dětmi (čistá funkce s testy).
- `src/model/format.ts` – formát celého data; `src/model/viewport.ts` – „je karta vidět“ a posun na kartu; čistá funkce na rozlišení kliku od tažení a na výběr karty nejblíž středu.
- `src/ui/PersonPanel.tsx` (nové), `TreeView.tsx`, `TreeDrawing.tsx`, `strings.ts`, `styles.css`; `App`/`TreeContent` předají i partnerství.
- Datový model se nemění, `version` zůstává 1; mění se jen ukázková data.

**Rizika**
- `TreeView` dnes při stisku zachytí ukazatel (`setPointerCapture`), takže `click` na kartě nemusí vzniknout. Kartu je třeba určit už při `pointerdown` a o kliku rozhodnout při `pointerup`. Posun začne až po překročení 5 px (o celý uražený kus), aby klik strom nepohnul.
- Panel musí být sourozenec plochy stromu, ne její potomek, jinak by kolečko, tažení a klávesy v panelu ovládaly strom.
- „Celý strom“ se dnes přizpůsobuje velikosti plochy (`view === null`). Při otevření a zavření panelu se nesmí sám přepočítat (AC4), s otevřeným panelem musí tlačítko počítat s nezakrytou částí (AC16). Po zavření bez dalšího posunu má dál fungovat přizpůsobování oknu.
- Meze měřítka ze story 002 (AC14) se otevřením panelu nesmí projevit skokem.
- `TreeDrawing` je `memo`; zvýraznění nemá vynutit nové rozvržení.

## Bezpečnostní poznámky
- Všechny údaje jdou do panelu jen jako text přes JSX. Poznámky zachovají řádky pomocí CSS (`white-space: pre-wrap`), ne převodem na HTML; adresy v textu se nemění na odkazy.
- Vybraná osoba žije jen v paměti: ne v URL, titulku stránky, `localStorage` ani logu.
- Nic se neodesílá, CSP se nemění; styly panelu jen v CSS souboru.
- V ukázkových datech jsou pouze smyšlené údaje.

## Body k rozhodnutí

**R1 – Kde se má detail osoby zobrazit?**
- a) Panel vpravo přes část stromu: strom zůstává ovladatelný a lze procházet osoby; část stromu je zakrytá.
- b) Okno uprostřed přes celou stránku: přehledné na čtení, ale strom a zvýraznění nejsou vidět.
- c) Bublina u karty: blízko osoby, ale s mnoha příbuznými se nevejde a při posunu překáží.
- Doporučení: **a**.
- Rozhodnutí uživatele: doporučená varianta (2026-12-25).

**R2 – Chcete v detailu i sourozence?**
- a) Jen rodiče, partneři a děti: nejjednodušší; k sourozencům přes rodiče.
- b) Navíc sourozenci, polorodí označení: víc informací na jeden pohled, o něco víc práce. Nevlastní sourozenci bez společného rodiče se neuvádějí.
- c) Sourozenci bez rozlišení polorodých: kratší, ale u dvou sňatků matoucí.
- Doporučení: **b**.
- Rozhodnutí uživatele: doporučená varianta (2026-12-25).

**R3 – Má se strom sám posunout na osobu, kterou zobrazíte?**
- a) Jen když její karta není vidět; velikost se nemění: strom zbytečně neskáče.
- b) Vždy vycentrovat: osoba je stále na stejném místě, ale strom se hýbe při každém kliknutí.
- c) Nikdy: po kliknutí na příbuzného nemusíte vidět, kde ve stromu je.
- Doporučení: **a**. Při zobrazení celého stromu zůstane karta malá; rámeček ukáže, kde je. Automatické přiblížení lze řešit s vyhledáváním (008).
- Rozhodnutí uživatele: doporučená varianta (2026-12-25).

**R4 – Jak vybrat osobu klávesnicí?**
- a) Enter v ploše stromu otevře osobu nejblíž středu, dál přes příbuzné: jednoduché, ale přesný výběr první osoby vyžaduje najet šipkami.
- b) Každá karta dostupná Tabem: přesný výběr, ale až 98 stisků a k panelu dlouhá cesta.
- c) Šipky přeskakují mezi kartami: pohodlné, ale mění dnešní posun šipkami a je to výrazně víc práce (spíš samostatná story).
- Doporučení: **a**; pohodlný výběr přinese vyhledávání (008).
- Rozhodnutí uživatele: doporučená varianta (2026-12-25).

**R5 – Má klik do prázdného místa stromu zavřít detail?**
- a) Ano (vedle tlačítka a Esc): rychlé a obvyklé; panel lze zavřít nechtěně.
- b) Ne, jen tlačítkem a Esc: panel zůstane, dokud ho výslovně nezavřete.
- Doporučení: **a**; tažení panel nezavírá, takže riziko je malé.
- Rozhodnutí uživatele: doporučená varianta (2026-12-25).

## Implementační poznámky
**Co a proč**
- `src/model/relatives.ts`: z osob a partnerství sestaví rodiče (biologičtí před adoptivními), sourozence a partnerství s dětmi. Polorodý je ten, kdo má společného rodiče, ale není dítětem žádného stejného partnerství.
- `src/model/format.ts` (`formatDate`), `src/model/viewport.ts` (`reveal`, `nearestToCentre`), `src/ui/input.ts` (`startPress`, `movePress`, `clickTarget`, Enter): čisté funkce s testy.
- `src/ui/PersonPanel.tsx`: panel. `TreeView`: klik, Enter, Esc, fokus, posun na kartu, rámeček, „celý strom“ vedle panelu. `TreeContent` dostává celá data místo seznamu osob.
- `src/model/sampleFamily.ts`: doplněny jen údaje z tabulky; datový model se nemění.

**Upřesnění a odchylky**
- Karta viditelná jen zčásti se po kliknutí posune doprostřed, i když není pod panelem (AC15 a pravidla chování; AC4 mluví jen o kartách mimo panel).
- Po zavření panelu, v němž se zvolilo „Zobrazit celý strom“, strom zůstane na místě; na celou plochu se roztáhne až při změně velikosti okna nebo novým „Zobrazit celý strom“.
- S otevřeným panelem je nejmenší měřítko „celý strom v nezakryté části“. Přiblížení tlačítky a klávesami dál míří na střed celé plochy.
- Nad rámec AC: nad kartou je kurzor ruky.
- `backlog.md` (AC21) implementátor neupravoval, patří orchestrátorovi.

**Jak ručně vyzkoušet:** podle „Testovacích scénářů“ výše. Běží-li už jiný `preview` tohoto projektu, Vite další nespustí; nejdřív ho ukončete.

## Recenze
### Kolo 1 (developer-b, 2026-12-25): SCHVÁLENO

Lint, typecheck, testy (124/124) a build prošly; závislosti ani CSP se nezměnily, vkládání HTML, logování ani úložiště v `src/` nejsou. Namátkou ověřeno v Edge (headless) na buildu: otevření klikem, přepnutí přes Tab a Enter, Esc s návratem fokusu, „celý strom“ vedle panelu i při šířce 800 px, posun na zakrytou kartu, posouvání dlouhé poznámky; konzole čistá, požadavky jen na vlastní adresu, úložiště prázdná. Neověřovalo se všech AC, to je úkol testera.

**Hlášené odchylky**
1. Částečně viditelná karta se po kliknutí vycentruje: **v souladu** (AC15, pravidla chování, R3). Formulace AC4 „je-li klikaná karta mimo panel“ je širší, než má být; správně „je-li klikaná karta celá v nezakryté části“. Kód neměnit, AC4 případně upřesnit.
2. Po „celý strom“ s panelem a zavření zůstane strom zmenšený vlevo: **v souladu** (AC4: zavření nezmění měřítko ani nepohne stromem).
3. Přiblížení tlačítky a klávesami míří na střed celé plochy: **v souladu**, story cíl přiblížení s panelem neurčuje a AC18 chce chování ze story 002 (viz drobnost 1).
4. Esc s fokusem v liště panel nezavře: **v souladu** (pravidla chování: „fokus v panelu nebo v ploše stromu“).

**Blokující výhrady:** žádné.

**Drobnosti** (nebrání předání testerovi)
1. `src/ui/TreeView.tsx`, `zoom`: střed pro tlačítka a klávesy je `size.width / 2`. Je-li plocha užší než dvojnásobek panelu, leží u jeho okraje, u velmi úzké až pod ním, a přibližované místo mizí za panelem. Návrh: brát střed nezakryté části `beside(size, covered())`, stejně jako u Enteru.
2. `src/ui/TreeView.tsx`, `ResizeObserver`: `previous && …` obnoví odsazení jen tehdy, když už nějaké bylo. Když je zobrazen celý strom (bez ručního posunu), panel se otevře a pak se změní velikost okna, strom se přizpůsobí celé šířce a část zůstane pod panelem. Komentář „the area that is free now“ tomu neodpovídá. Návrh: nastavit vždy `panel.current?.offsetWidth ?? 0`.
3. `src/ui/TreeView.tsx`, `fitInset` a `beside`: pravidlo, kdy se odsazení mění, je jen v komponentě a nemá test (viz konvence o čistých funkcích). Stačí ho krýt ručním scénářem, případně vytáhnout.
4. Kosmetika: `src/ui/TreeView.tsx` zbytečně rozlámaný import z `react`; `src/ui/styles.css` dvojitý prázdný řádek před `.card`.

Dokumentace odpovídá stavu; stav 003 v `backlog.md` přepne orchestrátor před předáním uživateli.

## Výsledek testování
**Tester, 2026-12-25: PROŠLO** (AC1–AC21 splněna, blokující závady nejsou).

**Jak se ověřovalo**
- `npm run lint`, `typecheck`, `test` (124/124 před doplněním, 225/225 po něm) a `build` prošly.
- Doplněné testy: `src/model/relatives.everyone.test.ts` (příbuzní všech 98 osob proti definicím ze story) a hranice přesně 5 px v `src/ui/input.test.ts`.
- Prohlížeč: Edge (headless, čistý profil, InPrivate) nad buildem z `preview` na `http://localhost:4173/`, myš, kolečko a klávesy posílané přes DevTools protokol, okno 1280 × 800 a jiné šířky. Dále označeno „S1“–„S11“ = testovací scénář.

| AC | Verdikt | Důkaz |
|---|---|---|
| AC1 | SPLNĚNO | S1: klik na Karla otevře jeho panel, klik na Marii přepne, opakovaný klik ponechá otevřený. |
| AC2 | SPLNĚNO | S2 s otevřeným i zavřeným panelem: tažení za kartu i pozadí, i tam a zpět, posouvá strom a panel nemění; pravé a prostřední tlačítko nic. Posun o 5 px je klik, o 6 px nebo (4, 4) tažení. |
| AC3 | SPLNĚNO | S3: tlačítko, Esc (fokus v ploše, na textu panelu, na příbuzném) i klik do prázdna zavřou; tři tlačítka lišty nezavřou. |
| AC4 | SPLNĚNO | S3: otevření a zavření nezměnilo `transform` stromu, v přiblížení ani v zobrazení celého stromu. |
| AC5 | SPLNĚNO | S1: text panelu Karla odpovídá doslova, poznámky na dvou řádcích. |
| AC6 | SPLNĚNO | S1: rodiče, sourozenci a obě partnerství v požadovaném pořadí, nikdo jiný. |
| AC7 | SPLNĚNO | S5: David biologičtí (Hana) a adoptivní (Vojtěch, Zdenka), Michal, Monika se třemi dětmi; Eva jen adoptivní. |
| AC8 | SPLNĚNO | S4: Petr má Tomáše a Hanu jako polorodé, jiné sourozence ne. |
| AC9 | SPLNĚNO | S6: Božena `Druhý rodič neuveden` s Aloisem; Alois má jen Boženu. |
| AC10 | SPLNĚNO | S6: Sam má jen jméno a partnerství. Panely všech 98 osob prošlé přes tlačítka příbuzných se shodují s nezávisle sestaveným očekávaným textem, bez `undefined`, `null`, `about` a ISO data. |
| AC11 | SPLNĚNO | S7: špičaté závorky doslova, v panelu žádný `img`, `a`, `b`, `i`, žádný dialog. |
| AC12 | SPLNĚNO | S8: bez vodorovného posuvníku; kolečko, šipky, PageUp/PageDown, Home, End a mezerník posouvají panel až ke `Konec poznámky.`, strom se nehýbe. |
| AC13 | SPLNĚNO | S4: klik, Enter i mezerník na příbuzném přepnou; po posunutém panelu začíná nový detail nahoře. |
| AC14 | SPLNĚNO | U všech 98 osob rámeček na kartě osoby z panelu; snímek celého stromu: rámeček zřetelný; po zavření žádný. |
| AC15 | SPLNĚNO | S4, S8: karta mimo plochu, zčásti pod panelem i Alžběta v celém stromu se ukážou celé při stejném měřítku; viditelný příbuzný stromem nepohne. |
| AC16 | SPLNĚNO | S8: s otevřeným panelem tlačítko i `0` (fokus v ploše) zobrazí všech 98 karet vlevo od panelu. K tomu poznámky 1 a 2 níže. |
| AC17 | SPLNĚNO | S9: Tab na plochu, Enter, Tab přes příbuzné (fokus viditelný), Enter, Esc → fokus v ploše; Enter se stromem mimo obrazovku otevře nejbližší osobu a přisune ji; popis plochy zmiňuje Enter. |
| AC18 | SPLNĚNO | S9: čtyři šipky posouvají o 60 px, `+`, `-`, `0` fungují; unit testy kláves prošly. |
| AC19 | SPLNĚNO | S11: konzole prázdná, žádné porušení CSP, požadavky jen na `localhost:4173` (stránka, JS, CSS, ikona), adresa beze změny, obě úložiště i cookies prázdné, CSP shodná se zásadami. |
| AC20 | SPLNĚNO | Hledání `innerHTML`, `dangerouslySet`, `insertAdjacentHTML`, `console.`, úložišť v `src/` nic nenašlo; `package.json`, lockfile, `config/`, `index.html` a `vite.config.ts` se oproti `main` nezměnily. |
| AC21 | SPLNĚNO | `architecture.md` popisuje nové moduly a chování; `backlog.md` má 003 „rozpracováno“, na „čeká na uživatele“ ho přepne orchestrátor před předáním. |

S10 (okno 800 a 600 px): panel i „Zavřít detail“ dostupné, vedle panelu zůstává plocha stromu.

**Poznámky, které nevracejí story**
1. Změna velikosti okna po otevření panelu (potvrzené podezření z recenze): obnovit stránku, v celém stromu kliknout na Karla, změnit velikost okna (i jen výšku). Strom se přizpůsobí celé šířce a 23–40 karet zůstane pod panelem. Nové „Zobrazit celý strom“ to napraví a po něm už změny velikosti drží strom vedle panelu. Neporušuje AC16 ani pravidla chování (ta mluví o tlačítku a `0`; panel strom překrývá i před změnou velikosti). Komentář v `TreeView.tsx` u `ResizeObserver` ale slibuje víc, než kód dělá.
2. Scénář 8 „stiskněte `0` po kliknutí do plochy“ nejde provést doslova: klik do prázdna panel zavře a klik na kartu dá fokus nadpisu panelu, kde `0` neplatí. Do návodu pro uživatele psát „krátce táhněte za plochu a stiskněte `0`“.

**Neověřeno:** jiné prohlížeče než Edge; ruční ovládání skutečnou myší a klávesnicí; `npm ci` (běžel cizí `preview` z téže složky). Server na portu 4173 tester nespouštěl (běžel už od 12:09) a nechal ho běžet.

## Návod pro uživatelský test
Otevřete `http://localhost:4173/` (když neběží: `npm run build` a `npm run preview`) v okně širokém aspoň 1000 px.

1. Přibližte na 2. řadu a klikněte na Karla: vpravo se otevře panel, karta má rámeček.
2. V panelu klikněte na Annu, pak na Petra: u Petra jsou Tomáš a Hana jako polorodí sourozenci.
3. Táhněte za kartu i za pozadí: strom se posouvá, panel se nemění. Zavřete ho tlačítkem, Esc a klikem do prázdna.
4. Zobrazte celý strom a klikněte na Alžbětu (4. řada vpravo): strom se posune, aby nebyla pod panelem. Dlouhá poznámka se v panelu posouvá.
5. Bez myši: Tab na plochu stromu, Enter, Tab na příbuzného, Enter, Esc.

Známá drobnost: otevřete-li panel při zobrazení celého stromu a pak změníte velikost okna, část stromu zůstane pod panelem. „Zobrazit celý strom“ to napraví.

## Rozhodnutí uživatele
(schváleno / vráceno + připomínky, datum)
