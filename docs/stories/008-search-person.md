# Story 008 – Vyhledávání osoby a vycentrování stromu

**Stav:** čeká na uživatele
**Větev:** `story/008-search-person`
**Implementátor / recenzent:** developer-b / developer-a

## Příběh
Jako uživatel chci najít osobu napsáním části jejího jména a nechat si ji ukázat uprostřed stromu, abych ji ve velkém rodokmenu nemusel hledat posouváním a přibližováním.

## Rozsah
V přískoku:
- pole „Hledat osobu“ nad stromem se seznamem nalezených osob,
- hledání podle jména a příjmení bez ohledu na velikost písmen a diakritiku,
- po výběru osoby otevření jejího detailu a vycentrování stromu na její kartu,
- ovládání myší i klávesnicí.

**Není v přískoku:**
- hledání podle data, místa, povolání nebo poznámek a filtry,
- tolerance překlepů, zdrobnělin a variant jmen,
- klávesová zkratka pro skok do pole (Ctrl+F zůstává prohlížeči),
- zvýraznění všech nalezených karet ve stromu,
- hledání ve výběru „Osoba ze stromu“ ve formuláři vazby (story 015),
- animace posunu,
- redesign vzhledu (016), mobilní zobrazení (010).

## Pravidla chování
Body B1 a B2 rozhodl uživatel 2026-12-28 podle doporučených možností.

**Pole a seznam**
- Pole s viditelným popiskem „Hledat osobu“ je v liště s tlačítky „Přiblížit“, „Oddálit“ a „Zobrazit celý strom“. Vzhled odpovídá současnému.
- Seznam se ukazuje a mění rovnou při psaní. Leží nad stránkou, takže nezmění velikost plochy stromu a nepohne stromem.
- Prázdné pole nebo jen mezery: žádný seznam.
- Text se rozdělí na slova; osoba vyhovuje, když její jméno a příjmení obsahuje každé z nich (kdekoli, v libovolném pořadí).
- Osoby bez jména i příjmení hledáním najít nejdou (text „Neznámé jméno“ se neprohledává).
- Položka má stejný tvar jako ve výběru „Osoba ze stromu“: jméno, roky života, místo narození, je-li známé; zcela shodné položky se rozliší pořadovým číslem. Řazení česky podle příjmení a jména.
- Ukáže se nejvýše 20 položek. Je-li jich víc, pod nimi je text „Nalezeno N osob, zobrazeno prvních 20. Upřesněte hledání.“
- Nevyhovuje-li nikdo, je místo seznamu text „Žádná osoba neodpovídá.“

**Výběr**
- Klik na položku, nebo šipky nahoru a dolů a Enter. Po napsání textu je zvýrazněná první položka, takže stačí Enter.
- Výběr zavře seznam, otevře detail osoby (fokus na jeho nadpis, rámeček kolem karty jako dosud) a posune strom tak, aby karta byla uprostřed části plochy, kterou nezakrývá panel. Posune se i tehdy, když už karta vidět byla.
- Měřítko (B1): je-li menší než základní (1 : 1), zvětší se na základní; je-li větší, zůstane.
- Napsaný text v poli zůstane; po návratu do pole (nebo dalším psaní) se seznam znovu ukáže.

**Zavření**
- Esc v poli zavře seznam, druhý Esc pole vyprázdní. Otevřený detail při tom zůstane.
- Seznam se zavře i při přechodu fokusu nebo kliknutí jinam.

**Změny dat**
- Výsledky vždy odpovídají aktuálním datům (po úpravě, přidání a smazání osoby).
- Po otevření jiného souboru nebo založení nového rodokmenu je pole prázdné.

## Akceptační kritéria
- AC1: Nad stromem je pole s popiskem „Hledat osobu“, dosažitelné klávesou Tab; při psaní se rovnou ukazuje seznam nalezených osob a ani pole, ani seznam nepohnou stromem.
- AC2: Hledání nerozlišuje velikost písmen ani diakritiku a slova berou v libovolném pořadí („SARKA“, „smyslena sar“ najdou Šárku Smyšlenou).
- AC3: Prohledává se jen jméno a příjmení; místo, povolání, poznámky ani text „Neznámé jméno“ nic nenajdou.
- AC4: Položka obsahuje jméno, roky života a místo narození, jsou-li známé, shodné položky mají pořadové číslo a seznam je seřazený podle příjmení a jména.
- AC5: Při více než 20 shodách je vidět 20 položek a celkový počet s výzvou k upřesnění; bez shody je vidět „Žádná osoba neodpovídá.“; u prázdného pole není nic.
- AC6: Osobu lze vybrat klikem i jen klávesnicí (šipky a Enter, samotný Enter vybere první); výběr zavře seznam, otevře detail této osoby s fokusem na nadpisu a text v poli ponechá.
- AC7: Po výběru je karta osoby s rámečkem uprostřed nezakryté části plochy, i když byla předtím mimo plochu, pod místem panelu nebo už vidět jinde.
- AC8: Po výběru je měřítko aspoň 1 : 1 (z „celého stromu“ se přiblíží); větší měřítko nastavené uživatelem se nezmění.
- AC9: Esc v poli nejdřív zavře seznam, podruhé vyprázdní pole, otevřený detail přitom nezavře; kliknutí nebo Tab jinam seznam zavře.
- AC10: Po úpravě, přidání a smazání osoby hledání odpovídá novým datům; po otevření souboru nebo „Nový rodokmen“ je pole prázdné a osoby z předchozího stromu nenajde.
- AC11: Jména se značkami HTML se v seznamu ukazují jako text a dlouhé jméno nerozbije rozložení stránky.
- AC12: Hledaný text se nikam neodesílá ani neukládá a prohlížeč ho nenabízí k automatickému doplnění; hledání neoznačí strom jako neuložený.

## Testovací scénáře
Výchozí stav: aplikace s ukázkovým stromem.

1. Zvolit „Zobrazit celý strom“, do „Hledat osobu“ napsat `vzorny karel` → v seznamu je Karel Vzorný s roky a místem Vzorov; strom se zatím nehnul. Enter → otevře se detail Karla, jeho karta s rámečkem je uprostřed volné části a jméno je čitelné.
2. Napsat `SARKA` a kliknout na Šárku Smyšlenou → totéž pro ni; v poli zůstane `SARKA`.
3. Přiblížit několikrát (víc než základní velikost), posunout strom pryč a vyhledat `karel` → karta je uprostřed, přiblížení se nezměnilo.
4. Napsat `vzorn` → 20 položek a text s celkovým počtem. Šipkami dolů dojít na další položku a potvrdit Enter → otevře se právě ona.
5. Napsat `xyz` → „Žádná osoba neodpovídá.“ Smazat text → seznam i hlášení zmizí.
6. Napsat `vzorov` (místo) a `kovar` (povolání) → nic se nenajde. Napsat `neznam` → nic se nenajde.
7. Napsat `zkouska` → Ota a Aneta s příjmením `<b>Zkouška</b>` zobrazeným doslova.
8. Napsat `alzbeta` → dlouhé jméno se v seznamu zalomí nebo zkrátí, stránka se nerozšíří.
9. S otevřeným detailem napsat `eva`, stisknout Esc (seznam zmizí), znovu Esc (pole je prázdné) → detail je stále otevřený.
10. Dvakrát přidat osobu „Test Dvojník“ a vyhledat `dvojnik` → dvě položky s čísly (1) a (2), každá otevře svou kartu. Jednu smazat a vyhledat znovu → zůstane jedna.
11. Upravit jméno vyhledané osoby → staré jméno ji už nenajde, nové ano.
12. Založit „Nový rodokmen“ → pole je prázdné; `karel` nic nenajde. Po zavření nebo obnovení stránky pole nenabízí dřívější hledání.
13. Projít hledání jen klávesnicí: Tab do pole, psaní, šipky, Enter, Esc v detailu → fokus skončí na ploše stromu jako dosud.
14. Zúžit okno (např. na polovinu) a vyhledat osobu → lišta se zalomí, seznam je celý v okně a karta je ve volné části vedle panelu co nejvíc uprostřed.

## Technický návrh (stručně)
- `src/model/search.ts` (nový): čistá funkce `findPersons(data, query)`; normalizace `normalize('NFD')`, odstranění `\p{M}`, malá písmena.
- `src/ui/personChoices.ts`: sdílet popis položky, řazení a číslování shodných (číslování přes všechny osoby, ať se číslo při psaní nemění).
- `src/ui/PersonSearch.tsx` (nový): pole a seznam (vzor combobox/listbox), bez nové závislosti.
- `src/model/viewport.ts`: čistá funkce pro vycentrování karty s nejmenším měřítkem 1.
- `src/ui/TreeView.tsx`: umístění do lišty; výběr = `flushSync` výběru jako v `open`, pak vycentrování do šířky bez panelu. Klik na příbuzného v panelu a klik na kartu se chovají jako dosud.
- `src/ui/strings.ts`, `styles.css`: texty a vzhled.
- Datový model a formát souboru beze změny. Po implementaci doplnit `architecture.md`, `backlog.md`, `decisions.md`.
- Rizika: seznam nesmí být v toku stránky (změnil by plochu stromu); klávesy v poli nesmí ovládat strom; jméno ze souboru může mít megabajty (zkracovat zobrazení, normalizaci nepočítat znovu při každém stisku).

## Bezpečnostní poznámky
- Jména a místa se vykreslují jen jako text.
- Hledaný text žije jen v paměti: nepatří do URL, `localStorage` ani logu. Pole není ve `<form>`, nemá `name`, má `autoComplete="off"` a vypnutou kontrolu pravopisu.
- Testy a příklady jen se smyšlenými daty.

## Body k rozhodnutí
- **B1 – Měřítko po výběru osoby.** Na „celém stromu“ jsou karty velkého rodokmenu tak malé, že se jméno nedá přečíst.
  - a) Přiblížit na základní velikost, jen když je strom menší; větší přiblížení ponechat. **Doporučeno:** nalezená osoba je vždy čitelná a nastavení uživatele se nepřepíše bez důvodu.
  - b) Měřítko neměnit, jen posunout. Žádné nečekané přiblížení, ale po nalezení je často nutné ještě přiblížit.
  - c) Vždy nastavit základní velikost. Předvídatelné, ale zruší vlastní přiblížení.
  - Rozhodnutí uživatele: **a)** (2026-12-28)
- **B2 – Co se prohledává.**
  - a) Jen jméno a příjmení. **Doporučeno:** odpovídá názvu „vyhledávání osoby“, u každého výsledku je zřejmé, proč se našel.
  - b) Také místo narození a úmrtí, povolání a poznámky. Najde víc, ale výsledky bez ukázky shody matou a položka by ji musela zobrazovat (větší story).
  - Rozhodnutí uživatele: **a)** (2026-12-28)

## Implementační poznámky
**Co a proč**
- `src/model/search.ts`: `createSearch(persons)` místo navrženého `findPersons(data, query)`; jména se tak normalizují jednou pro data, ne při každém stisku.
- `src/ui/PersonSearch.tsx` (pole, `SearchPopup`) a `src/ui/searchState.ts` (psaní, fokus, klávesy jako čisté funkce). Položky dává `personChoices`, nyní s nepovinným vyloučeným id.
- `src/model/viewport.ts`: `centerOn` (střed karty doprostřed, měřítko aspoň 1); v `TreeView` ho volá `goTo`.
- Pole je v liště první, aby seznam pod ním ani v úzkém okně nepřečníval vpravo.
- Šipky se na koncích seznamu zastaví (nepřetáčejí). Klávesy s Ctrl, Alt, Meta a Shift patří prohlížeči.
- Po Esc se seznam vrátí dalším psaním nebo návratem do pole (šipky ho samy neotevřou).

**Automatické testy:** `src/model/search.test.ts` (AC2, AC3, AC5), `src/ui/PersonSearch.test.tsx` (AC1, AC4–AC6, AC9–AC12), `src/model/viewport.test.ts` (AC7, AC8), `src/ui/App.test.tsx` (pole v liště).

**Jen ručně (testy nemají DOM):** nehybnost stromu při psaní, klik v seznamu a rolování jeho posuvníkem (fokus zůstane v poli), zavření Tabem a klikem jinam, fokus na nadpisu detailu, poloha karty vedle panelu, rolování na zvýrazněnou položku, zalomení v úzkém okně, nenabízení dřívějšího textu prohlížečem.

**Jak ručně vyzkoušet:** `npm run dev`, otevřít http://localhost:5173 a projít testovací scénáře 1–14 výše.

## Recenze
### Kolo 1 (developer-a) – PŘEPRACOVAT

Lint, typecheck, testy (49 souborů, 652 testů) i build prošly. Recenze je ze čtení diffu, v prohlížeči nic ověřeno nebylo.

**K opravě**
1. `src/ui/styles.css:102-108` (`.search-popup ul`): seznamu zůstává výchozí svislý okraj `ul` (1em). Obal je `position: absolute`, takže se okraj nesloučí s okolím: seznam je 16 px pod polem a nad i pod ním vznikne průhledný pruh obalu. Klik do něj (přes plochu stromu) zachytí `onMouseDown` s `preventDefault`, seznam se nezavře a klik na strom nedojde (AC9 „kliknutí jinam seznam zavře“, vzhled). Návrh: `margin: 0`.
2. `src/ui/PersonSearch.tsx:63-65`: rolování na zvýrazněnou položku závisí jen na `activeId`. Když uživatel odroluje seznam kolečkem nebo posuvníkem (zvýrazněná zůstane první) a píše dál, `activeId` se nezmění, seznam zůstane odrolovaný a Enter vybere položku, která není vidět (AC6). Návrh: přidat `state.query` do závislostí efektu (`[activeId, state.query]`).

**Drobnosti**
3. `docs/ai/architecture.md`, „Vyhledávání osoby“: „Chování polí a kláves“ má být „Chování pole a kláves“.
4. `src/ui/PersonSearch.test.tsx:127-134`: test „the text of the field“ ověřuje jen `id` z `openedShown`; „Nový rodokmen“ z AC10 nepokrývá (`addedShown` s `fresh`). Návrh: doplnit jedno očekávání.

**V pořádku:** shoda s AC2–AC5, AC12; klávesy a Esc (detail zůstává, strom se neovládá); fokus po výběru na nadpisu; výpočet vycentrování vedle panelu (`beside(size, covered())` po `flushSync`), i v úzkém okně; texty jen jako textové uzly, hledaný text jen ve stavu komponenty; jména se normalizují jednou na data a popisky se zkracují; bez nové závislosti a bez rozšíření nad rámec story.

**Opraveno po kole 1 (developer-b):**
1. `.search-popup ul` má `margin: 0`.
2. Rolování na zvýrazněnou položku závisí i na napsaném textu (ověřit ručně: odrolovat seznam a psát dál).
3. Překlep v `architecture.md` opraven.
4. Test textu pole pokrývá i „Nový rodokmen“ (`addedShown` s `fresh`).

**Pro testera (jen v prohlížeči):** tažení posuvníku seznamu bez ztráty fokusu, klik na položku, nehybnost stromu, poloha karty v úzkém okně.

### Kolo 2 (developer-a) – SCHVÁLENO

Zkontrolovány jen opravy po kole 1 (`git diff e150209..HEAD`): všechny čtyři výhrady jsou vyřešené a nové žádné nejsou. Lint, typecheck, testy (49 souborů, 652 testů) i build prošly (build jen hlásí velikost balíku nad 500 kB). V prohlížeči nic ověřeno nebylo; okraj seznamu a rolování na zvýrazněnou položku ověří tester.

### Kolo 3 (developer-a) – SCHVÁLENO

Zkontrolována jen oprava výšky seznamu po testování, AC1 (`git diff e30f315~1..9a52221`). Lint, typecheck, testy (49 souborů, 653 testů) i build prošly (build jen hlásí velikost balíku nad 500 kB). V prohlížeči nic ověřeno nebylo.

**Drobnost (neblokuje)**
1. `src/ui/PersonSearch.tsx:29-39`: výška se přepočítá po vykreslení a po změně velikosti okna, ne po posunutí stránky. Jen v nízkém okně, kde má stránka posuvník už bez hledání, může být seznam po posunutí do dalšího přepočtu nižší, než je potřeba. Případně přepočítat i při `scroll`.

## Výsledek testování
Testováno 2026-12-28 na buildu (`npm run build`, `vite preview`) v Microsoft Edge bez okna (headless), ovládaném přes DevTools protokol, s ukázkovými daty.

Lint, typecheck, testy (49 souborů, 652 testů) i build prošly (build jen hlásí velikost balíku nad 500 kB). Konzole bez chyb a varování. V síťovém provozu jen načtení stránky, skriptu, stylu a ikony. Testy jsem nedoplňoval: co jde ověřit bez DOM, už pokrývají.

| AC | Verdikt | Důkaz |
|---|---|---|
| AC1 | SPLNĚNO | Opakovaný test po opravě, viz níže: pole s popiskem, Tab (6. zastávka), při psaní po písmenech se plocha, strom ani rozměry stránky nezmění, a to ani v nízkém okně. |
| AC2 | SPLNĚNO | `search.test.ts`; v prohlížeči `SARKA`, `vzorny karel`. |
| AC3 | SPLNĚNO | `search.test.ts`; scénář 6 (`vzorov`, `kovar`, `neznam` nic nenajdou). |
| AC4 | SPLNĚNO | `PersonSearch.test.tsx`; scénáře 1 a 10. |
| AC5 | SPLNĚNO | `PersonSearch.test.tsx`; `vzorn` 20 z 52, `xyz` hlášení, prázdné pole a mezery nic. |
| AC6 | SPLNĚNO | Testy kláves; klik i Enter otevřou správnou osobu, fokus na nadpisu, text zůstává. Posuvník seznamu jde táhnout bez ztráty fokusu; po odrolování a dalším psaní je zvýrazněná položka zase vidět; šipka dolů ji drží v pohledu. |
| AC7 | SPLNĚNO | `viewport.test.ts`; odchylka středu rámečku od středu volné části 0 px (z celého stromu, po odtažení stromu, v oknech 640 a 480 px; 400 px 0,2 px). V okně 400 px je volná část užší než karta, ta zasahuje pár px pod panel. |
| AC8 | SPLNĚNO | `viewport.test.ts`; z 0,19 na 1; přiblížení 1,95 a 2 zůstalo. |
| AC9 | SPLNĚNO | Testy kláves; 1. Esc zavře seznam, 2. vyprázdní, detail zůstává; Tab, klik vedle seznamu i do záhlaví seznam zavřou; návrat do pole ho ukáže. |
| AC10 | SPLNĚNO | Testy; přidání, smazání, přejmenování, otevření souboru a „Nový rodokmen“ (prázdné pole, staré osoby nenajde). |
| AC11 | SPLNĚNO | `<b>Zkouška</b>` doslova, bez prvku `b`; jméno o 400 znacích bez mezer je zkrácené, stránka se nerozšířila. |
| AC12 | SPLNĚNO | `localStorage` i `sessionStorage` prázdné, adresa beze změny, `autocomplete="off"`, bez `name`, žádný požadavek po hledání, samotné hledání neoznačí strom jako neuložený. |

Scénáře 1–14 prošly, s výhradou závady 1 (opravena, viz opakovaný test). Krátký regresní průchod (klik na kartu a na příbuzného, přiblížení, tažení, klávesy stromu, Esc, přidání, úprava, smazání, otevření souboru, nový rodokmen) bez chyb.

**Neověřeno:** že prohlížeč po obnovení stránky opravdu nenabízí dřívější text (ověřen jen atribut a prázdné pole), jiný prohlížeč než Edge, okno s obrazovkou a skutečná myš, čtečka obrazovky.

**Verdikt prvního testu: VRÁTIT VÝVOJÁŘI** (jedna menší závada)

1. **Seznam v malém okně pohne stromem (AC1, pravidlo „Seznam nezmění velikost plochy stromu“).**
   1. Zmenšit okno (plocha stránky) na 400×700, nebo na 1280×400, a obnovit stránku.
   2. Do „Hledat osobu“ napsat `vzorn`.
   - Skutečnost: seznam přečnívá pod okno (spodek 759 px při výšce 700), stránka dostane svislý posuvník, plocha stromu se zúží (366 → 351 px) a celý strom se přepočítá (měřítko 0,0512 → 0,0489; u 1280×400 0,186 → 0,184). Hlášení o počtu je částečně pod okrajem okna.
   - Očekáváno: plocha stromu i strom beze změny.

### Oprava po testování (developer-b)
Seznam s hlášením dostal nejvýš tolik výšky, kolik je v okně pod polem (`popupHeight`, přepočet po každém vykreslení a po změně velikosti okna); seznam uvnitř roluje, ve velmi malé výšce roluje celý blok.

Lint, typecheck, testy (49 souborů, 653 testů) i build prošly. V Edge bez okna po napsání `vzorn` blok končí nad spodkem okna a stránka ani plocha se nezmění: 400×700, 1280×400, 1920×960, 480×500, 800×300, 400×450, 1280×200 a při změně velikosti s otevřeným seznamem. V posledních čtyřech má stránka posuvník už před hledáním (nízké okno), ten se nemění.

### Opakovaný test po opravě (tester, 2026-12-28)
Lint, typecheck, testy (49 souborů, 653 testů) i build prošly (build jen hlásí velikost balíku nad 500 kB). Build přes `vite preview` v Edge bez okna (DevTools protokol). Testy jsem nedoplňoval: výpočet výšky kryje `popupHeight` v `PersonSearch.test.tsx`, zbytek bez DOM ověřit nejde.

- **AC1: SPLNĚNO.** Okna 400×700, 1280×400, 1920×960, 480×500, 800×300, 400×450 a 1280×200: po každém písmeni `vzorn` se nezměnily rozměry a posun stránky, plocha stromu ani transformace stromu; blok seznamu končí u spodního okraje okna. Totéž při změně velikosti s otevřeným seznamem (porovnáno se stejnou velikostí bez seznamu). Tam, kde má stránka posuvník už před hledáním, se nemění.
- **Rolování:** šipky dojdou na 20. a zpět na 1. položku a zvýrazněná je vždy vidět; kolečko a tažení posuvníku rolují seznam, fokus zůstane v poli a stránka se nehne.
- **Klik na položku** po odrolování otevře právě tuto osobu (fokus na nadpisu, text v poli zůstane).
- **Zavření:** první Esc zavře, druhý vyprázdní; Tab a klik mimo seznam ho zavřou.
- Konzole bez chyb a varování, v síťovém provozu jen stránka, skript, styl a ikona.
- **Poznámka (nebrání přijetí):** ve velmi nízkém okně (1280×200) je hlášení o počtu pod okrajem bloku a je k němu potřeba odrolovat celý blok.
- **Neověřeno:** skutečná myš, dotyk a okno s obrazovkou, jiný prohlížeč než Edge, přiblížení stránky v prohlížeči, posunutí stránky s otevřeným seznamem (drobnost z 3. kola recenze), čtečka obrazovky, nenabízení dřívějšího textu po obnovení stránky (z prvního testu).

**Verdikt: PROŠLO** (AC1–AC12 splněna).

## Návod pro uživatelský test
Spusťte `npm run dev` a otevřete http://localhost:5173.

1. Dejte „Zobrazit celý strom“ a do „Hledat osobu“ napište `vzorny karel`. Strom se nemá hnout. Stiskněte Enter: otevře se detail a karta je uprostřed volné části, čitelná.
2. Napište `SARKA` a klikněte na nalezenou osobu.
3. Přibližte strom, odtáhněte ho jinam a vyhledejte `karel`: přiblížení se nezmění.
4. Napište `vzorn`: 20 položek a celkový počet. Zkuste šipky, posuvník seznamu a klik vedle seznamu (zavře ho).
5. Zkuste `xyz`, `zkouska`, `alzbeta` a klávesu Esc (poprvé zavře seznam, podruhé smaže text).
6. Založte „Nový rodokmen“: pole je prázdné a `karel` nic nenajde.
7. Zužte okno na polovinu a vyhledejte osobu.
8. Okno hodně snižte a napište `vzorn`: seznam končí u spodního okraje, roluje se uvnitř a strom se nehne.

## Rozhodnutí uživatele
(schváleno / vráceno + připomínky, datum)
