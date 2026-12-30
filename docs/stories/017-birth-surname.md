# Story 017 – Rodné příjmení

**Stav:** hotovo
**Větev:** `story/017-birth-surname`
**Implementátor / recenzent:** developer-b / developer-a

## Příběh
Jako uživatel chci u kterékoli osoby zapsat její rodné příjmení, abych poznal, z jaké rodiny pochází, i když dnes nebo při úmrtí měla příjmení jiné.

## Rozsah
V přískoku:
- nepovinné pole „Rodné příjmení“ u všech osob (bez ohledu na pohlaví) v přidání i úpravě,
- zobrazení v detailu osoby,
- uložení do souboru (šifrovaného i nešifrovaného) a jeho načtení,
- hledání podle rodného příjmení a jeho uvedení v seznamech osob (podle B2),
- několik smyšlených rodných příjmení v ukázkových datech.

**Není v přískoku:**
- rodné příjmení na kartě ve stromu (podle B1),
- automatické doplňování (z příjmení rodiče, partnera, při sňatku) a kontrola shody s nimi,
- přechylování a tvary podle pohlaví, více dřívějších příjmení, tituly, rodné křestní jméno,
- řazení osob podle rodného příjmení,
- rodné příjmení v dotazech, hlášeních a poznámkách, které osobu jmenují (mazání, rušení vazeb, důvody nedostupnosti), a v nadpisech detailu a formulářů: zůstává jméno a příjmení,
- nové délkové limity polí.

## Pravidla chování
Uživatel 2026-12-30 rozhodl všechny body B1–B5 podle doporučení (varianty a).

**Formulář**
- Pole „Rodné příjmení“ je hned pod polem „Příjmení“, stejné pro všechna pohlaví, i když pohlaví není uvedené. Je i u první osoby nového rodokmenu a u nového rodiče, partnera a dítěte. V režimu „Osoba ze stromu“ není (jako ostatní údaje osoby).
- Text se ořízne od mezer na krajích; prázdný se neuloží. Jinak se uloží tak, jak je napsaný, i když je shodný s příjmením.
- Samotné rodné příjmení nestačí: pojmenovaná osoba musí mít jméno nebo příjmení (B5). Hlášení a nápověda „Vyplňte jméno nebo příjmení.“ se nemění.
- Vyplněné pole se počítá jako rozepsaný formulář (dotaz před zahozením).
- Při úpravě jiných údajů zůstane uložené rodné příjmení beze změny, bajt po bajtu.

**Detail** (B3)
- Řádek „Rodné příjmení“ je první v seznamu údajů, nad „Pohlaví“. Bez hodnoty se neukazuje.
- Popisek se smí zalomit, nebo se rozšíří sloupec popisků; nesmí se překrývat s hodnotou.

**Hledání a seznamy osob** (B2)
- Hledá se ve jméně, příjmení a rodném příjmení dohromady, stejně jako dosud (bez velikosti písmen a diakritiky, slova v libovolném pořadí).
- Položka v seznamu hledání i ve výběru „Osoba ze stromu“ má za jménem „(roz. Zkušební)“. Dlouhé rodné příjmení se v položce zkrátí (na 40 znaků). Řazení a číslování shodných položek se nemění.

**Soubor** (B4)
- Nová nepovinná textová položka osoby `birthSurname`, v uloženém souboru hned za `lastName`. `version` zůstává `1`.
- Soubor bez této položky se otevře jako dosud; prázdný text je totéž co chybějící položka. Jiný typ než text (i `null`) odmítne celý soubor.
- Vlastní limit délky není, stejně jako u ostatních textů; platí stávající limit 5 MB na celý soubor.
- Starší sestavení aplikace soubor s touto položkou odmítne hlášením o neznámé položce „birthSurname“ (u zašifrovaného až po zadání hesla). Nic se neztratí ani nepřepíše. Soubor, v němž rodné příjmení nikdo nemá, otevře i starší sestavení.

**Ukázková data**
- Smyšlená rodná příjmení alespoň u tří žen a jednoho muže, jedno vypadající jako HTML. Nesmí obsahovat žádné z dosavadních ukázkových příjmení, aby se neměnily výsledky hledání podle nich. Návrh: Marie Vzorná „Modelová“, Anna Vzorná „Zkušební“, Jarmila Vzorná „Náhradní“, Radim Vymyšlený „Pomyslný“, Ota „<u>Pokus</u>“.

## Akceptační kritéria
- AC1: Formulář přidání (i první osoby a nového rodiče, partnera, dítěte) a formulář úpravy mají pod „Příjmení“ nepovinné pole „Rodné příjmení“ u muže, ženy i osoby bez uvedeného pohlaví; v režimu „Osoba ze stromu“ pole není.
- AC2: Zapsané rodné příjmení se uloží bez mezer na krajích; prázdné nebo jen mezery se neuloží vůbec.
- AC3: Úprava pole předvyplní, umožní ho změnit i vymazat; samotná jeho změna označí strom jako neuložený a stromem nepohne.
- AC4: Úprava jiných údajů osoby uložené rodné příjmení nezmění ani neztratí; totéž platí pro přidání, propojení, rušení vazeb a smazání jiné osoby.
- AC5: Jen rodné příjmení bez jména a příjmení nestačí k přidání ani k uložení úpravy pojmenované osoby; zrušení formuláře s vyplněným pouze rodným příjmením se zeptá na zahození. (B5)
- AC6: Detail ukazuje řádek „Rodné příjmení“ s hodnotou, je-li vyplněné (bez ohledu na pohlaví a i když je shodné s příjmením), jinak řádek chybí. (B3)
- AC7: Karty ve stromu (text, velikost, bublina s celým jménem) a rozvržení vypadají stejně jako bez rodného příjmení. (B1)
- AC8: Hledání najde osobu podle rodného příjmení bez ohledu na velikost písmen a diakritiku, i v kombinaci se jménem nebo příjmením. (B2)
- AC9: Položka osoby s rodným příjmením v seznamu hledání i ve výběru „Osoba ze stromu“ obsahuje „(roz. …)“; ostatní položky se nemění. (B2)
- AC10: Po uložení (šifrovaném i nešifrovaném) a otevření je rodné příjmení u stejných osob; osoby bez něj položku v souboru nemají a `version` je `1`. (B4)
- AC11: Dříve uložený soubor bez rodných příjmení se otevře a po uložení beze změn žádné nepřibude; soubor, kde `birthSurname` není text, se odmítne hlášením, které jmenuje osobu a položku, a zobrazený strom zůstane.
- AC12: Rodné příjmení se všude ukazuje jen jako text (i se značkami HTML), velmi dlouhé nerozbije detail ani seznamy, pole nemá doplňování ani kontrolu pravopisu a nic se nikam neodesílá.
- AC13: Ukázkový strom obsahuje smyšlená rodná příjmení podle pravidla výše.

## Testovací scénáře
Výchozí stav: aplikace s ukázkovým stromem.

1. Otevřít detail Marie Vzorné → první údaj je „Rodné příjmení: Modelová“. Detail Karla Vzorného řádek nemá. Karta Marie vypadá jako dřív.
2. „Upravit“ Karla (muž), vyplnit „  Zkouškový  “ a uložit → v detailu „Zkouškový“ bez mezer, „Neuložené změny“, strom se nehne. Znovu „Upravit“, pole vymazat a uložit → řádek zmizí.
3. U Marie upravit jen povolání → rodné příjmení zůstane „Modelová“.
4. „Přidat osobu“ a vyplnit jen rodné příjmení → „Přidat“ ohlásí chybějící jméno nebo příjmení, osoba nevznikne. „Zrušit“ se zeptá na zahození.
5. Přidat partnera, dítě a rodiče s rodným příjmením (i bez uvedeného pohlaví) → je v jejich detailu. V režimu „Osoba ze stromu“ pole není.
6. Do „Hledat osobu“ napsat `modelova`, pak `marie model` → Marie Vzorná (roz. Modelová); Enter ji ukáže. Napsat `vzorn` → stejný počet nalezených jako před přískokem.
7. Ve formuláři vazby v režimu „Osoba ze stromu“ je u těchto osob v seznamu „(roz. …)“.
8. Detail Oty → rodné příjmení `<u>Pokus</u>` doslova, nepodtržené.
9. Zapsat rodné příjmení o několika stech znacích bez mezer → detail ani seznam hledání se nerozšíří, stránka nemá vodorovný posuvník.
10. „Uložit bez šifrování“, v souboru zkontrolovat `"birthSurname"` za `"lastName"`, `"version": 1` a že Karel položku nemá; soubor otevřít → údaje sedí. Totéž se „Uložit soubor“ a heslem.
11. Otevřít `examples/004/ok-mala-rodina.json` (starý soubor) → otevře se, nikde není řádek „Rodné příjmení“; po uložení bez šifrování v souboru `birthSurname` není.
12. V uložené kopii změnit u jedné osoby hodnotu na `5`, pak na `null` a otevřít → odmítnuto s názvem osoby a položkou `birthSurname`, strom beze změny. Hodnota `""` → otevře se, řádek chybí.
13. (Nepovinně, informativně) Soubor s rodným příjmením otevřít v sestavení z `main` → hlášení o neznámé položce „birthSurname“, nic se nezmění.

## Technický návrh (stručně)
- `model/types.ts`, `model/fields.ts`: `birthSurname?: string` v `Person`, ve `FIELDS.person` hned za `lastName` (tím i pořadí v souboru).
- `model/parse.ts` (`readPerson`), `model/addPerson.ts` (`PersonInput`, `emptyInput`, `toPerson`), `model/updatePerson.ts` (`toInput`, `changedPerson`).
- `ui/PersonForm.tsx` (pole), `ui/PersonPanel.tsx` (řádek v údajích), `ui/strings.ts` (popisek, „roz.“), `ui/styles.css` (šířka sloupce popisků, dnes 5.5rem).
- `model/search.ts` (připojit k prohledávanému textu), `ui/personChoices.ts` (popis položky).
- `model/sampleFamily.ts`.
- Beze změny: `ui/TreeDrawing.tsx`, `ui/cardText.ts`, `model/format.ts` (`fullName`, `nameLines`), rozvržení, `io/`.
- Dokumentace: `data-model.md` (položka a pravidlo, kdy se zvyšuje `version`), `architecture.md`, `backlog.md`, `decisions.md`.

**Rizika**
- Tichá ztráta dat: `FIELDS` vynutí jen seznam známých položek. Chybí-li pole v `readPerson`, `toPerson` nebo `changedPerson`, překlad projde a hodnota se zahodí. Každé z těchto míst musí mít test (načtení, přidání, úprava jiného pole, zpětné čtení uloženého souboru).
- Ukázková data: testy, které porovnávají celé popisky osob nebo výsledky hledání, mohou potřebovat úpravu.

## Bezpečnostní poznámky
- Jde o osobní údaj jako ostatní jména: jen do souboru uživatele, v repozitáři jen smyšlené hodnoty.
- Vykreslení jen jako textový uzel; hodnota ze souboru může mít megabajty, v seznamech se zkracuje.
- Pole formuláře má stejná nastavení jako ostatní (`autoComplete="off"`, `spellCheck={false}`, nic se neodesílá).
- Šifrování a jeho formát se nemění.

## Body k rozhodnutí
- **B1 – Ukazovat rodné příjmení na kartě ve stromu?**
  - a) Ne, jen v detailu (a v seznamech podle B2). Strom beze změny. **Doporučeno:** karta má dvě řádky jména a roky, na další řádek v ní není místo.
  - b) Jen v bublině po najetí myší („Marie Vzorná (roz. Modelová)“). Malá změna, ale bez myši ji nikdo neuvidí. Mění AC7.
  - c) Přímo na kartě „roz. …“. Je vidět hned, ale znamená vyšší karty, nové rozvržení celého stromu a nové měření; podstatně větší story. Mění AC7 a rozsah.
  - Rozhodnutí uživatele: a) (2026-12-30)
- **B2 – Má ho vyhledávání najít a mají ho ukazovat seznamy osob?**
  - a) Ano, obojí: hledá se i podle něj a položka má „(roz. …)“, a to ve výsledcích hledání i ve výběru „Osoba ze stromu“ (sdílejí podobu). **Doporučeno:** ženu známou pod dívčím jménem jinak nenajdete a „(roz. …)“ vysvětluje, proč se našla. Doplňuje rozhodnutí ze story 008 (hledá se jen ve jméně a příjmení).
  - b) Ne. Menší rozsah; AC8 a AC9 odpadnou.
  - Rozhodnutí uživatele: a) (2026-12-30)
- **B3 – Jak ho zapsat v detailu?**
  - a) Samostatný řádek „Rodné příjmení“ nahoře mezi údaji. **Doporučeno:** stejný název jako ve formuláři a nezávisí na pohlaví.
  - b) V nadpisu „Marie Vzorná (roz. Modelová)“. Čte se přirozeně, ale dlouhý nadpis se láme. Mění AC6.
  - c) Obojí. Údaj je dvakrát.
  - Rozhodnutí uživatele: a) (2026-12-30)
- **B4 – Co má s novým souborem udělat starší verze aplikace?** (Dokumentace datového modelu dnes říká „Při změně zvyš `version`“.)
  - a) Číslo verze nechat `1`. Starší sestavení odmítne jen soubor, kde rodné příjmení opravdu je, a hlášením jmenuje neznámou položku „birthSurname“; ostatní soubory otevře. **Doporučeno:** položka je nepovinná, data se neztratí; pravidlo v dokumentaci se upřesní (verze se zvyšuje při změně, kterou nelze poznat z položek, nebo mění význam).
  - b) Zvýšit na `2` u všech nově uložených souborů. Starší sestavení hlásí srozumitelněji „verzi, kterou aplikace neumí“, ale neotevře ani soubory bez rodných příjmení. Aplikace musí číst verze 1 i 2. Mění AC10.
  - c) Verzi `2` psát jen do souborů, kde rodné příjmení je. Spojuje výhody a) se srozumitelnějším hlášením, ale přidává dvě varianty formátu k udržování. Mění AC10.
  - Rozhodnutí uživatele: a) (2026-12-30)
- **B5 – Stačí k pojmenování osoby samotné rodné příjmení?** (Například prababička, u níž znáte jen to, jak se jmenovala za svobodna.)
  - a) Ne, dál je potřeba jméno nebo příjmení; jediné známé příjmení se zapíše do „Příjmení“. **Doporučeno:** karta, detail i dotazy tak mají vždy co ukázat.
  - b) Ano. Taková osoba by se na kartě a v nadpisech ukázala jako „Neznámé jméno“, nebo by se všude muselo doplnit náhradní zobrazení (větší story). Mění AC5.
  - Rozhodnutí uživatele: a) (2026-12-30)

## Implementační poznámky
**Co a proč**
- `birthSurname` je v `Person` a `FIELDS.person` hned za `lastName` (tím i pořadí v souboru). Čtení, přidání a úprava ho přebírají v `readPerson`, `toPerson`, `toInput` a `changedPerson`; každé místo má vlastní test. Ostatní operace osoby nepřestavují, jen je předávají dál (test v `ui/story017.test.tsx`).
- Hledání přidává rodné příjmení k prohledávanému textu; položka seznamů je „Jméno Příjmení (roz. X), roky, místo“ (jméno nejvýš 80 znaků, rodné příjmení 40).
- `fullName`, karty, rozvržení, nadpisy, dotazy a `io/` se neměnily.
- Sloupec popisků v detailu (`styles.css`) se neměnil: „Rodné příjmení“ se zalomí na dva řádky, což pravidlo dovoluje.
- Ukázková data: Marie „Modelová“, Anna „Zkušební“, Jarmila „Náhradní“, Radim „Pomyslný“, Ota „<u>Pokus</u>“.
- Upravené starší testy: počet polí formuláře 9 → 10 (`addPerson.test.tsx`), úplný vstup formuláře ve `story007.test.tsx`.

**Jak ručně vyzkoušet:** `npm run build`, `npm run preview` a testovací scénáře výše.

**Ověřeno:** `npm run lint`, `npm run typecheck`, `npm test` (748 testů v 57 souborech), `npm run build` (jen dřívější varování o velikosti balíku).

**Neověřeno (bez prohlížeče):** vzhled zalomeného popisku v detailu, velmi dlouhé hodnoty v detailu, seznamu hledání a výběru osoby (AC12, scénář 9), dotaz na zahození po kliknutí na „Zrušit“, že se strom po úpravě nehne, a scénář 13 (starší sestavení).

## Recenze
**Verdikt: SCHVÁLENO** (developer-a, 2026-12-30). Blokující výhrady žádné.

**Ověřeno**
- `npm run lint`, `npm run typecheck`, `npm test` (748 testů v 57 souborech) a `npm run build` prošly (jen dřívější varování o velikosti balíku).
- Diff odpovídá AC a pravidlům. Osoba se skládá jen v `readPerson`, `toPerson` (i pro příbuzného) a `changedPerson`; všechny tři hodnotu přebírají a mají test, ostatní operace osobu předávají celou. Pořadí v souboru plyne z `FIELDS`.
- Bezpečnost: hodnota se vykresluje jen jako text, v seznamech se zkracuje, pole nemá doplňování ani kontrolu pravopisu; `io/`, šifrování ani CSP se neměnily.
- Dlouhá hodnota v detailu i v seznamu hledání dědí `overflow-wrap: anywhere`. Skutečný vzhled (i výběr osoby a zalomený popisek) musí ověřit tester v prohlížeči.

**Drobnosti** (neblokují)
1. `src/ui/personChoices.ts:21` – rozklad `({ birthSurname, ...person })` je zbytečný, `fullName` rodné příjmení nečte; stačí `(person: Person)` a `person.birthSurname`.
2. `docs/ai/decisions.md:109` – záhlaví říká „Nejnovější nahoře“, nový záznam je ale téměř na konci (pořadí v souboru bylo porušené už dřív). Přesunout nahoru.
3. `src/ui/PersonForm.tsx:243` – nápověda „Vyplňte jméno nebo příjmení.“ je teď až pod polem „Rodné příjmení“ a může působit, že se ho týká. Ke zvážení při ručním testu; pravidla story tím porušena nejsou.

**Úprava po uživatelském testu (commit 27e7f93): SCHVÁLENO** (developer-a, 2026-12-30). Bez výhrad. Věta je jen v dialogu „Nastavit heslo“; `.file-bar button:last-child` míří na „Uložit bez šifrování“ (poslední tlačítko s heslem i bez) a testy to hlídají. Lint, typecheck, testy (749 v 57 souborech) a build prošly; vzhled v prohlížeči se neověřoval.

## Výsledek testování
**Verdikt: PROŠLO** (tester, 2026-12-30). Závady žádné.

`npm run lint` (bez varování), `npm run typecheck`, `npm test` (748 testů v 57 souborech) a `npm run build` prošly (jen dřívější varování o velikosti balíku). Další automatické testy nebyly potřeba. V prohlížeči: Microsoft Edge 159 (bez okna, ovládaný skriptem) nad `npm run preview`.

| AC | Verdikt | Důkaz |
|---|---|---|
| AC1 | SPLNĚNO | `ui/story017.test.tsx` „form“ (úprava, přidání, první osoba, rodič, partner, dítě; v „Osoba ze stromu“ pole není). V prohlížeči scénáře 5 a 7. |
| AC2 | SPLNĚNO | `addPerson.test.ts`, `updatePerson.test.ts`; „  Zkouškový  “ se uložilo jako „Zkouškový“. |
| AC3 | SPLNĚNO | `updatePerson.test.ts`; předvyplnění, změna i vymazání v prohlížeči, „Neuložené změny“, posunutí a měřítko stromu po obou uloženích beze změny. |
| AC4 | SPLNĚNO | `updatePerson.test.ts` (bajt po bajtu), `story017.test.tsx` „changes of other persons and relations“; scénář 3 (Marii po změně povolání zůstala „Modelová“). |
| AC5 | SPLNĚNO | `addPerson.test.ts`, `updatePerson.test.ts`; přidání i úprava jen s rodným příjmením odmítnuty, „Zrušit“ se zeptalo „Zahodit rozepsanou osobu?“, po zahození stejný počet karet (98). |
| AC6 | SPLNĚNO | `story017.test.tsx` „detail“; scénář 1: první řádek u Marie, u Karla řádek chybí. Popisek se s hodnotou nepřekrývá (šířky 1280 i 360 px). |
| AC7 | SPLNĚNO | `story017.test.tsx` „tree“ (stejné rozvržení i vykreslení s rodnými příjmeními a bez nich). |
| AC8 | SPLNĚNO | `search.test.ts`; `modelova` i `marie model` najdou jen Marii, Enter ji ukáže. |
| AC9 | SPLNĚNO | `story017.test.tsx` „lists of persons“; „(roz. …)“ v hledání i ve výběru „Osoba ze stromu“, u ostatních osob nic. |
| AC10 | SPLNĚNO | `story017.test.tsx` „saved file“; stažený soubor: `version` 1, `birthSurname` za `lastName`, Karel položku nemá; otevření nešifrovaného i šifrovaného souboru dalo stejné údaje, v šifrovaném není čitelný text. |
| AC11 | SPLNĚNO | `parse.test.ts`; `ok-mala-rodina.json` se otevřel (8 osob, žádný řádek) a po uložení položku nemá; `5`, `null`, `{}` odmítnuty hlášením „chybná položka „birthSurname“ (osoba „Marie Vzorná“)“, strom zůstal; `""` se otevře bez řádku. |
| AC12 | SPLNĚNO | `story017.test.tsx` (text, `autoComplete`, `spellCheck`, zkrácení na 40 znaků); `<u>Pokus</u>` doslova; 600 znaků bez mezer: detail, hledání ani výběr se nerozšíří a stránka nemá vodorovný posuvník (1280 i 360 px). Síť: jen soubory aplikace z `localhost` a vložená `data:` ikona, žádný odchozí požadavek. |
| AC13 | SPLNĚNO | `sampleFamily.test.ts`; v uloženém ukázkovém stromu Marie, Anna, Jarmila, Radim a Ota (`<u>Pokus</u>`). |

**Další ověření**
- Špatné heslo i upravený šifrovaný soubor odmítnuty („Špatné heslo, nebo je soubor poškozený.“), strom se nezměnil.
- Regrese: nový rodokmen, smazání osoby, přiblížení, oddálení a celý strom fungují. Konzole bez chyb a varování (jen dřívější informativní hláška prohlížeče o poli hesla mimo formulář).

**Poznámky (nejsou závady)**
- Popisek „Rodné příjmení“ se v Edge na Windows vešel na jeden řádek, nezalomil se.
- Nápověda „Vyplňte jméno nebo příjmení.“ je těsně pod polem „Rodné příjmení“ a vypadá, jako by patřila k němu (drobnost 3 z recenze); je vidět i u pojmenované osoby s prázdným rodným příjmením. Pravidla story to neporušuje, stojí za posouzení uživatelem.

**Neověřeno:** scénář 13 (nepovinný, starší sestavení z `main`), jiné prohlížeče než Edge.

## Návod pro uživatelský test
Spuštění: `npm run build`, `npm run preview`, otevřít http://localhost:4173/.

1. Detail Marie Vzorné: první údaj „Rodné příjmení: Modelová“. Karel Vzorný řádek nemá, karty vypadají jako dřív.
2. „Upravit“ Karla, vyplnit rodné příjmení, uložit, pak ho zase vymazat. Posuďte, zda vám nevadí umístění nápovědy „Vyplňte jméno nebo příjmení.“ pod novým polem.
3. „Přidat osobu“ jen s rodným příjmením: přidání se odmítne, „Zrušit“ se zeptá na zahození.
4. Hledat `modelova`: najde Marii Vzornou (roz. Modelová). Totéž „(roz. …)“ je ve výběru „Osoba ze stromu“.
5. Uložit (s heslem i bez), soubor znovu otevřít a zkontrolovat, že rodná příjmení zůstala.
6. Otevřít svůj dříve uložený soubor: otevře se jako dosud. Pozor, soubor s vyplněným rodným příjmením starší verze aplikace neotevře.

## Úprava po uživatelském testu (2026-12-30)
Na pokyn uživatele zmizela z lišty souboru věta „„Uložit soubor“ zašifruje rodokmen vaším heslem.“. Místo ní dialog „Nastavit heslo“ říká „Rodokmen se uloží zašifrovaný tímto heslem.“; dialogy pro otevření a změnu hesla se nemění.

Vyzkoušení: v liště pod tlačítky žádná věta není a „Uložit bez šifrování“ vypadá dál nenápadně; „Uložit soubor“ bez zapamatovaného hesla ukáže novou větu v dialogu.

## Rozhodnutí uživatele
2026-12-30: uživatel story po vyzkoušení schválil a nechal zařadit do `main` (včetně přesunu věty o šifrování do dialogu „Nastavit heslo“).
