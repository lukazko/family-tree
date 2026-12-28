# Story 015 – Propojení už existujících osob

**Stav:** hotovo
**Větev:** `story/015-link-existing-persons`
**Implementátor / recenzent:** developer-b / developer-a

## Příběh
Jako uživatel chci propojit dvě osoby, které už ve stromu jsou, jako rodiče a dítě nebo jako partnery, abych mohl obnovit omylem odebranou vazbu a doplnit vztahy bez mazání a nového zadávání osob.

## Rozsah
V přískoku:
- přidávání a odebírání vazeb přímo v sekcích detailu (tlačítko „Přidat …“ v sekci, křížek u osoby),
- z detailu osoby připojit už existující osobu jako rodiče, partnera nebo dítě (po jedné),
- typ biologický / adoptivní, datum sňatku u nově vzniklé dvojice,
- obnovení vazeb odebraných ve 014,
- zákaz všech vztahů, které aplikace neumí zobrazit, se srozumitelným důvodem,
- odstranění věty „Vazbu mezi stávajícími osobami zatím nelze znovu vytvořit.“ z dotazů ze 014.

**Není v přískoku:**
- hledání v seznamu osob psaním části jména (vyhledávání je story 008; seznam umí jen to, co běžný výběr v prohlížeči),
- propojení tažením myší ve stromu,
- připojení více osob najednou, obou rodičů jedním krokem, ruční sourozenecká vazba,
- sloučení dvou záznamů téže osoby, vrácení poslední změny (zpět),
- kontrola, zda data narození dávají smysl (rodič mladší než dítě),
- typ „nevlastní“, různý typ vazby ke každému z rodičů, složité partnerské vztahy (011), zrychlení rozvržení (012), šifrování (007).

## Pravidla chování
Značky „(B…)“ odkazují na body k rozhodnutí; pravidla jsou sepsaná podle doporučených možností.

**Detail osoby (B2)**
- Nahoře zůstávají jen „Upravit“ a „Smazat“.
- Sekce „Rodiče“, „Partneři“ a „Děti“ se zobrazují vždy, i prázdné. „Přidat rodiče“ je v sekci „Rodiče“, „Přidat partnera“ v sekci „Partneři“ a „Přidat dítě“ v sekci „Děti“. Nedostupné tlačítko dál ukazuje důvod vedle sebe.
- „Partneři“: partneři, datum sňatku s jeho úpravou a křížek pro zrušení partnerství. Partnerství bez druhého rodiče tu je jen tehdy, má-li datum sňatku.
- „Děti“: děti seskupené podle druhého rodiče (`Druhý rodič: …` nebo `Druhý rodič neuveden`) s křížkem. Skupina odpovídá partnerství v souboru, takže dvě partnerství bez druhého rodiče jsou dvě skupiny (jejich děti jsou polorodí sourozenci).
- Sekce „Sourozenci“ zůstává jen pro čtení a ukazuje se jen se sourozenci (sourozenecká vazba se ručně nezadává).
- Tlačítka „Odebrat vazbu“ (rodič, dítě) a „Zrušit partnerství“ nahradí křížek „×“ u jména té osoby. Popisek pro čtečku a bublina nad křížkem říkají, co udělá a koho se týká. Potvrzovací dotaz zůstává. U partnerství se společnými dětmi je křížek nedostupný s dosavadním důvodem.
- „Upravit datum sňatku“ a změna typu dítěte zůstávají, kde jsou.

**Formulář**
- Ve formuláři je nahoře volba „Nová osoba“ (předvolená, chová se jako dosud) nebo „Osoba ze stromu“.
- U volby „Osoba ze stromu“ místo údajů o osobě je jeden výběr „Osoba“ se všemi ostatními osobami ve stromu. Položka obsahuje jméno, roky života a místo narození, je-li známé; zcela shodné položky se rozliší pořadovým číslem. Řadí se česky podle příjmení a jména, bezejmenné na konci. Předvolená není žádná.
- Volby vztahu (typ, „S kým“, datum sňatku) a tlačítka „Přidat“ a „Zrušit“ jsou jako u nové osoby.
- Ve stromu s jedinou osobou je volba „Osoba ze stromu“ nedostupná s důvodem.
- Vybrat lze i osobu, kterou připojit nejde. Důvod se ukáže hned po výběru a potvrzení nic neudělá.
- Formulář před potvrzením říká, co dalšího se stane: kdo bude druhým rodičem vedle koho a že se ti dva tím stanou partnery.

**Partner**
- Vznikne nové partnerství obou osob bez dětí, s nepovinným datem sňatku.
- Děti bez druhého rodiče se partnerovi nepřiřadí (jako ve 006); formulář je u obou osob jmenuje.

**Rodič a dítě** (platí stejně z detailu dítěte i z detailu rodiče)
- Dítě zatím nemá rodiče zvoleného typu:
  - z detailu rodiče se volí „S kým“ (partner, nebo „druhý rodič neuveden“) jako u „Přidat dítě“ ve 006,
  - z detailu dítěte se připojí jen vybraný rodič; druhého lze připojit dalším krokem.
  - Bez druhého rodiče se dítě zařadí k ostatním dětem rodiče bez druhého rodiče (jsou to plní sourozenci).
- Dítě už má jednoho rodiče zvoleného typu: připojovaný se stane druhým rodičem vedle něj.
  - V detailu rodiče je pak „S kým“ dané: jedině první rodič; ostatní volby jsou nedostupné s vysvětlením.
  - Druhého rodiče dostane **jen toto dítě** (B1). Ostatní děti prvního rodiče zůstanou, jak byly.
  - Už-li ti dva partnery jsou, dítě se zařadí mezi jejich společné děti a datum sňatku zůstane. Datum se v tom případě nenabízí.
  - Nejsou-li, stanou se partnery; lze zadat datum sňatku. Datum ze souboru u prvního rodiče, který měl v této skupině jen toto dítě, zůstane (a nové se nenabízí).
- Datum sňatku se nabízí jen tehdy, když vzniká nová dvojice.
- Typ se volí jako dosud (předvolený biologický). Při obnově adoptivní vazby je potřeba zvolit adoptivní.

**Odmítnutí**
Důvod je text u výběru osoby a jmenuje dotčené osoby. Platí-li důvodů víc, stačí jeden.

| Situace | Vysvětlení (vzor) |
|---|---|
| už jsou partneři | `Osoby Bedřich a Květa už partnery jsou.` |
| jedna z dvojice už má dva jiné partnery (i při připojení druhého rodiče) | `Květa už má dva partnery. Aplikace neumí zobrazit tři a více partnerů jedné osoby.` |
| dvojice by uzavřela kruh partnerů | `Aplikace neumí zobrazit partnery spojené do kruhu.` |
| partner je potomkem druhého, i přes další partnerství | `Aplikace neumí zobrazit vztah, ve kterém je jeden z partnerů potomkem druhého, i přes další partnerství.` |
| dítě už je dítětem tohoto rodiče | `Radka už je dítětem osoby Květa.` |
| dítě už má dva rodiče zvoleného typu | `Radka už má dva biologické rodiče.` |
| rodič by byl potomkem vlastního dítěte | `Matyáš je potomkem osoby Radka. Nikdo nemůže být svým vlastním předkem.` |
| zvolený partner v „S kým“ už je rodičem dítěte jiným typem | `Květa už je rodičem osoby Nela.` |

**Společné**
- Po připojení zůstane otevřený detail původní osoby, její karta je celá vidět mimo panel, ručně nastavené měřítko zůstane a fokus je na tlačítku v sekci, které formulář otevřelo (jako po přidání ve 006).
- Změna nastaví `Neuložené změny`; u ukázky se ukáže `Upravená ukázková data` (nepřibyla žádná osoba).
- Výsledek musí projít stejnou kontrolou jako otevíraný soubor a vejít se do 5 MB.
- Zrušení, Esc, dotaz na zahození a zámek „strom se připravuje“ platí jako ve 006. Za vyplněný se formulář považuje s vybranou osobou nebo datem sňatku.

## Akceptační kritéria

**Formulář**
- AC1: Formuláře „Přidat rodiče“, „Přidat partnera“ a „Přidat dítě“ nabízejí „Nová osoba“ (předvolená, chování beze změny) a „Osoba ze stromu“; ta ukáže místo údajů osoby seznam všech ostatních osob popsaných a seřazených podle pravidel, ovladatelný klávesnicí. Tlačítka jsou ve svých sekcích („Rodiče“, „Partneři“, „Děti“; děti seskupené podle druhého rodiče), které jsou vidět i u osoby bez vazeb; nahoře zůstávají jen „Upravit“ a „Smazat“.
- AC2: Po připojení nepřibude žádná karta, zůstane detail původní osoby s novou vazbou (a vazba je i v detailu připojené osoby), její karta je celá vidět, měřítko se nezmění, ukáže se `Neuložené změny` (u ukázky `Upravená ukázková data`) a ostatní vazby se nezmění (kromě přesunů popsaných v AC6–AC8).
- AC16: Vazbu s rodičem a s dítětem a partnerství lze odebrat křížkem u jména; křížek je ovladatelný klávesnicí, má srozumitelný popisek se jménem, ptá se na potvrzení a chová se jako dosavadní tlačítka (i nedostupnost s důvodem u partnerství se společnými dětmi).

**Propojení**
- AC3: Připojený partner vytvoří partnerství bez dětí, s datem sňatku i bez něj; děti bez druhého rodiče se nikomu nepřiřadí a formulář to předem řekne.
- AC4: Dítě bez rodičů zvoleného typu lze z detailu rodiče připojit s partnerem i bez druhého rodiče, jako biologické i adoptované (čárkovaná čára).
- AC5: Rodič připojený dítěti bez rodičů zvoleného typu je jediným rodičem toho typu a dítě je plným sourozencem jeho ostatních dětí bez druhého rodiče.
- AC6: Dítěti s jedním rodičem zvoleného typu lze připojit druhého z detailu dítěte i z detailu druhého rodiče se stejným výsledkem; formulář předem jmenuje prvního rodiče, a pokud ti dva nejsou partneři, řekne, že se jimi stanou, a nabídne datum sňatku.
- AC7: Druhého rodiče dostane jen vybrané dítě; ostatní děti prvního rodiče bez druhého rodiče ho nedostanou.
- AC8: Jsou-li rodiče už partnery, dítě přibude mezi jejich společné děti, datum sňatku zůstane a nevznikne druhé partnerství téže dvojice.

**Obnovení vazby**
- AC9: Po odebrání vazby rodič–dítě (biologické i adoptivní, jednoho z dvojice i jediného rodiče) nebo zrušení partnerství ve 014 lze vazbu znovu vytvořit tak, že detail ukazuje stejné rodiče, typy, partnery, děti a plné či polorodé sourozence jako před odebráním. Výjimka: datum sňatku, které zaniklo spolu s partnerstvím, se musí zadat znovu.
- AC10: Dotazy před odebráním a zrušením vazby už netvrdí, že vazbu nelze znovu vytvořit.

**Odmítnutí**
- AC11: Partnera nelze připojit, pokud osoby partnery už jsou, některá má dva partnery, vznikl by kruh nebo je jeden potomkem druhého (i přes další partnerství); ukáže se odpovídající důvod z tabulky, potvrzení nic nezmění a `Neuložené změny` se neukáže.
- AC12: Rodiče ani dítě nelze připojit, pokud už vazba existuje, dítě by mělo víc než dva rodiče jednoho typu, někdo by byl svým předkem, nebo by dvojice rodičů porušila pravidlo z AC11; ukáže se důvod z tabulky a nic se nezmění.
- AC13: Důvod, který platí jen pro novou osobu, neznemožní propojení: rodiči, jehož partner už má dva partnery, lze jako druhého rodiče připojit jednoho z nich, ačkoli „Nová osoba“ je pro tento typ nedostupná s důvodem. Osoba se dvěma partnery má „Přidat partnera“ dál nedostupné.

**Společné**
- AC14: „Zrušit“ i Esc po výběru osoby se zeptají; dvojí potvrzení připojí jen jednou; propojení, po němž by soubor přesáhl 5 MB, se neprovede s vysvětlením; po zavření formuláře je fokus na tlačítku, které ho otevřelo.
- AC15: Uložený soubor po propojení jde otevřít se stejnými vazbami (`version` 1); jména se v seznamu, formuláři a důvodech zobrazují jen jako text; na buildu z `preview` není porušení CSP ani požadavek mimo `localhost`; `lint`, `typecheck`, `test` a `build` projdou a nepřibyla závislost.

## Testovací scénáře

### Pro testera
1. **Model:** každý řádek tabulky odmítnutí z obou stran (rodič i dítě); druhý rodič u dvojice, která partnery je i není; rodič s jedním i více dětmi bez druhého rodiče, s datem sňatku ze souboru, s více takovými skupinami. Odmítnutí nemění data; každý povolený výsledek projde `parseFamily` a `layoutTree`.
2. **Model, obnova:** pro každou variantu odebrání ze 014 odebrat a připojit zpět, porovnat `relativesOf` všech osob.
3. **Prohlížeč:** scénáře níže, klávesnice a fokus, dvojklik, seznam ve velkém stromu (ukázka), konzole a síť.

### Pro uživatele
Spuštění (PowerShell):

```powershell
cd c:\Users\lukas\github-local\family-tree
npm ci
npm run build
npm run preview
```

Otevřete `http://localhost:4173/`, pak „Otevřít soubor“ → `examples\004\ok-mala-rodina.json`. Všechny osoby jsou smyšlené. Kroky 1–8 na sebe navazují. Detail osoby otevřete kliknutím na její kartu. Kde krok říká připojit nebo vybrat osobu, přepněte ve formuláři nejdřív na „Osoba ze stromu“; po odmítnutí formulář zavřete tlačítkem „Zrušit“ (a potvrďte zahození).

1. **Obnova rodiče** (AC1, AC2, AC9, AC10, AC16): u Radky klikněte v sekci „Rodiče“ na křížek u Bedřicha (dotaz už netvrdí, že to nejde vrátit zpět). Potom „Přidat rodiče“ → „Osoba ze stromu“ → Bedřich, biologický → Radka má oba rodiče a `<b>Zkouška</b>` je zase její plný sourozenec; Bedřich a Květa mají dál sňatek 1974.
2. **Jen jedno dítě** (AC6–AC8): odeberte Bedřicha jako rodiče u Radky i u `<b>Zkouška</b>`. Z **Bedřichova** detailu „Přidat dítě“ → „Osoba ze stromu“ → Radka, „S kým“ je dané: Květa → Radka má oba rodiče, `<b>Zkouška</b>` zůstává jen u Květy. Pak ho připojte také.
3. **Adoptivní vazba** (AC4, AC9): u Nely odeberte rodiče Bedřicha, pak ho připojte zpět jako **adoptivního** → obě vazby Nely jsou zase v jedné adoptivní skupině, čára je čárkovaná.
4. **Obnova partnerství** (AC3, AC9): u `<b>Zkouška</b>` zrušte partnerství s `Neznámé jméno` a znovu ho připojte přes „Přidat partnera“.
5. **Jediný rodič** (AC5, AC9): u Matyáše odeberte rodiče Radku a připojte ji zpět.
6. **Zakázaní partneři** (AC11): u Bedřicha „Přidat partnera“ a postupně „Osoba ze stromu“ a vyberte Květu (už partneři), pak Radku a Matyáše (potomek) → pokaždé důvod, „Přidat“ nic neudělá. Zrušte formulář (dotaz na zahození).
7. **Zakázaný rodič a dítě** (AC12): u Bedřicha „Přidat rodiče“ → „Osoba ze stromu“ → Matyáš (vlastní potomek); formulář zrušte. U Radky „Přidat rodiče“ → typ „biologický“ je nedostupný (má dva) a předvolený je „adoptivní“; „Osoba ze stromu“ → Květa (už je jejím rodičem). Formulář zrušte.
8. **Plno partnerů a kruh** (AC9, AC11, AC13): u Radky odeberte vazbu s Bedřichem. U Květy „Přidat partnera“ → „Osoba ze stromu“ → `Samota`. U Květy je teď „Přidat partnera“ nedostupné. U `Samota` zkuste „Přidat partnera“ → „Osoba ze stromu“ → Bedřich → kruh; formulář zrušte. U Radky „Přidat rodiče“: formulář začne u „Nová osoba“ s předvoleným adoptivním typem, biologický je tu nedostupný. Přepněte na „Osoba ze stromu“ → předvolí se biologický; `Neznámé jméno` se odmítne (Květa má dva partnery), Bedřich projde.
9. **Potomek přes partnerství** (AC11): otevřete soubor znovu (změny zahoďte). U Matyáše „Přidat partnera“ → `Samota`. Potom u Bedřicha „Přidat partnera“ → `Samota` → odmítnuto.
10. **Druhý rodič, noví partneři** (AC6): otevřete soubor znovu. U `Samota` „Přidat dítě“ → Matyáš → „S kým“ je dané: Radka; formulář říká, že se stanou partnery. Zadejte sňatek `2000`.
11. **Uložení** (AC15): „Uložit soubor“ a stažený soubor otevřete → stejný stav.

## Technický návrh (stručně)
- `src/model/`: nová čistá funkce pro propojení (např. `linkRelative.ts`), která vrátí buď nová data, nebo kód důvodu s dotčenou osobou; výsledek ověří `checkRelations` a `fitsInFile`. Stejná funkce poslouží pro okamžité zobrazení důvodu. Přesun dítěte uklidí prázdné partnerství stejně jako `removeParent` (partnerství s datem zůstane).
- `relationOptions` musí rozlišit, co nejde pro novou osobu a co ani pro existující (AC13).
- `src/ui/PersonPanel.tsx`: přesun tlačítek do sekcí a křížky.
- `src/ui/`: přepínač a výběr osoby v `PersonForm` a `RelationFields`, přechod v `shown.ts`, texty v `strings.ts`, úprava `relationTexts.ts`. Datový model ani `version` se nemění.
- **Rizika:** dlouhý nepřehledný seznam u velkého stromu (do 008 jen běžný výběr); po propojení se karty mohou výrazně přeskládat; propojením vzniknou tvary, které se rozvržením zkoušely málo.

## Bezpečnostní poznámky
Údaje zůstávají jen v paměti, nic se neloguje ani neodesílá. Jména ze souboru jsou v seznamu, formuláři i důvodech jen prostý text a dlouhá jména se zkracují.

## Body k rozhodnutí
Rozhodnuto, viz „Rozhodnutí uživatele“.

## Implementační poznámky
**Co a proč**
- `src/model/linkRelative.ts`: propojení jako čistá funkce; vrací nová data, nebo kód důvodu s dotčenými osobami. Formulář ji volá už při výběru osoby (bez data sňatku), takže zobrazený důvod a provedení se nemohou rozejít. Obecná pravidla (třetí partner, kruh, potomek) rozhoduje `checkRelations`.
- `src/ui/linking.ts`, `LinkFields.tsx`, `personChoices.ts`: přepínač „Nová osoba / Osoba ze stromu“, seznam osob a věty, co se stane. `RelationFields` v režimu existující osoby nabízí datum jen u nové dvojice a u druhého rodiče má „S kým“ dané.
- `PersonPanel`: přidání je v sekcích „Rodiče“, „Partneři“ a „Děti“ (zobrazují se vždy), odebrání a zrušení je „×“ s `aria-label` a bublinou. „Partneři“ ukazuje i partnerství bez druhého rodiče, má-li datum sňatku, aby šlo dál upravit; „Děti“ má skupinu pro každé partnerství s dětmi.
- AC13: „Přidat rodiče“ je nedostupné, jen když má osoba dva rodiče obou typů. Kde nejde přidat novou osobu žádného typu, je „Nová osoba“ nedostupná a formulář začne u „Osoba ze stromu“.
- Upravené stávající testy (jen kvůli zadaným změnám): rozdělené sekce, sekce „Rodiče“ i u osoby bez rodičů a tlačítka v sekcích (`PersonPanel.test`), jedno předvolené tlačítko volby navíc (`addRelative.test`), dotazy bez věty o nevratnosti (`editRelations.test`).

**Oprava po recenzi (kolo 1)**
- Typ rodiče se odvozuje od režimu (`parentType` v `ui/linking.ts`), dokud ho uživatel nezvolí; zvolený typ platí, kdykoli ho režim dovoluje. Dřív po přepnutí na „Osoba ze stromu“ zůstal předvolený „adoptivní“.
- Pravidla o partnerstvích (nové id, prázdné partnerství, dítě bez druhého rodiče) sdílí `model/unions.ts`; odstraněn nepoužitý selektor v CSS a sloučen zdvojený komentář.

**Jak ručně vyzkoušet:** scénáře v části „Pro uživatele“. V prohlížeči jsem je sám neprocházel; přepínání režimu, výběr ze seznamu, fokus a vzhled „×“ automatické testy nepokrývají.

## Recenze
### Kolo 1 (developer-a): PŘEPRACOVAT
Lint, typecheck, testy (582) a build prošly. Duplicitní ani nedopsané části po souběžné práci dvou běhů v diffu nejsou. Dokumentace v `docs/ai/` a implementační poznámky odpovídají kódu.

**Závažné**
1. `src/ui/PersonForm.tsx:40-48` a `:205-209` – po přepnutí na „Osoba ze stromu“ může zůstat předvolený typ „adoptivní“, ačkoli pro osobu ze stromu jde „biologický“. Nastane, když je biologický rodič pro novou osobu nedostupný (jediný rodič už má dva partnery) a adoptivní dostupný: formulář začne na „Nová osoba“ s typem adoptivní, `biologický` v tomto režimu vybrat nejde a přepnutí typ nevrátí (`typeForNew` funguje jen opačným směrem). Uživatel tak snadno vytvoří adoptivní vazbu místo obnovení biologické, proti pravidlu „předvolený biologický“. Ve scénáři 8 by se `Neznámé jméno` místo odmítnutí připojilo jako adoptivní rodič.
   Návrh: dokud uživatel typ sám nezvolí, odvozovat předvolený typ od režimu (u „Osoba ze stromu“ první, který nebrání `twoParents`); doplnit test a zpřesnit znění scénáře 8 („Nová osoba“ tam není nedostupná, nedostupný je v ní typ `biologický`).

**Drobnosti**
2. `src/model/addRelative.ts:15-16` – dva dokumentační komentáře za sebou; platí jen druhý. Sloučit.
3. `src/model/linkRelative.ts:101-106` opakuje úklid prázdného partnerství z `src/model/editRelations.ts:20` (`meaningless`); `linkRelative.ts:71-75` a `:138-144` opakují `freshId` a zařazení k dětem bez druhého rodiče z `addRelative.ts`. Sdílet, ať se pravidla nerozejdou.
4. `src/ui/styles.css:256` – pravidlo `.person-actions p` už nemá co stylovat (důvody se přesunuly do `.section-actions`).

**Posouzeno bez výhrad**
- Druhý rodič v `linkRelative`: přesun jen vybraného dítěte, úklid, zachování data i AC13 odpovídají pravidlům.
- `PersonPanel`: tlačítka sekcí se po propojení nepřipojují znovu, takže se na ně fokus může vrátit (v prohlížeči neověřeno).
- Dvě skupiny „Druhý rodič neuveden“ v „Dětech“ jsou v pořádku: story to výslovně stanoví a jde o dvě partnerství v souboru.
- `styles.css`: skrývání prázdného `.form-error` v `main` není, v diffu proti `main` tedy nic neubylo.

### Kolo 2 (developer-a): SCHVÁLENO
Posouzena jen oprava `fb687f5`. Lint, typecheck, testy (586) a build prošly.

- Výhrada 1 je vyřešena: typ se odvozuje od režimu a podmínka v `parentType` odpovídá tomu, které volby `RelationFields` nabízí jako dostupné. Scénář 8 odpovídá kódu i datům ukázkového souboru.
- Výhrady 2–4 jsou vyřešeny; `model/unions.ts` chování `addRelative`, `linkRelative` ani `editRelations` nemění.
- Drobnost (neblokuje): `docs/ai/architecture.md` nový modul `model/unions.ts` nezmiňuje.
- Přepnutí režimu a výběr typu ve formuláři pokrývá test jen přes `parentType`; v prohlížeči neověřeno (scénář 8).

## Výsledek testování
Tester, 2026-12-28, větev `story/015-link-existing-persons` (kód `af75202`). Verdikt: **PROŠLO**.

**Příkazy:** `npm run lint` bez nálezů; `npm run typecheck` bez chyb; `npm test` 45 souborů, 586/586; `npm run build` prošel (jen upozornění na velikost balíku nad 500 kB). `package.json` a `package-lock.json` se proti `main` neliší. Nové testy jsem nepřidával: AC pokrývají stávající testy a průchod v prohlížeči.

**Prohlížeč:** Edge (headless) na buildu z `preview`, ovládaný skriptem přes skutečné události myši a klávesnice; soubor `examples/004/ok-mala-rodina.json` a ukázka (98 osob). Zkratky: T = `linkRelative.test.ts`, U = `story015.test.tsx`, S = uživatelský scénář.

| AC | Verdikt | Důkaz |
|---|---|---|
| AC1 | SPLNĚNO | U (tlačítka v sekcích, skupiny dětí, řazení, popisky, přepínač); prohlížeč: „Nová osoba“ předvolená a přidání nového dítěte jako dřív, šipkami přepnutí režimu i výběr ze seznamu, Tab na „Přidat“ a Enter; v ukázce 97 položek bez shodných popisků; nahoře jen „Upravit“ a „Smazat“; strom s jedinou osobou má volbu nedostupnou s důvodem |
| AC2 | SPLNĚNO | U (`linkRelativeInTree`); S1–S5, S10: počet karet stejný (8, v ukázce 98), detail zůstal, vazba je i u připojené osoby, `Neuložené změny` / `Upravená ukázková data`; při ručním měřítku (2,0 i v ukázce) se měřítko nezměnilo a karta je celá vidět mimo panel |
| AC3 | SPLNĚNO | T, U; S4 a S8: partnerství bez dětí, datum nabídnuté, věta o dětech bez druhého rodiče |
| AC4 | SPLNĚNO | T (s partnerem i bez, biologické i adoptované); S3: čárkované čáry po adoptivním připojení |
| AC5 | SPLNĚNO | T; S5 |
| AC6 | SPLNĚNO | T (stejný výsledek z obou stran); U; S2, S10: první rodič jmenovaný, „S kým“ dané, ostatní volby nedostupné s vysvětlením, věta o partnerech a datum `2000` uloženo |
| AC7 | SPLNĚNO | T; S2: po připojení u Radky zůstal `<b>Zkouška</b>` jen u Květy |
| AC8 | SPLNĚNO | T; S2: datum 1974 zůstalo, datum se nenabídlo, jedno partnerství |
| AC9 | SPLNĚNO | T (porovnání příbuzných všech osob pro všechny varianty odebrání); S1, S3, S4, S5, S8 |
| AC10 | SPLNĚNO | zachycené texty dotazů v prohlížeči neobsahují větu o nevratnosti vazby |
| AC11 | SPLNĚNO | T; U; S6, S8, S9: důvody podle tabulky hned po výběru, „Přidat“ nic neudělá, data beze změny |
| AC12 | SPLNĚNO | T (každý řádek z obou stran); U; S7: vlastní potomek, už je dítětem, biologický nedostupný při dvou rodičích |
| AC13 | SPLNĚNO | T; U; S8: „Nová osoba“ má biologického nedostupného, po přepnutí se předvolí „biologický“, `Neznámé jméno` odmítnuto, Bedřich připojen; Květa se dvěma partnery má „Přidat partnera“ nedostupné a formulář se neotevře |
| AC14 | SPLNĚNO | prohlížeč: „Zrušit“ i dvakrát Esc po výběru osoby se zeptají a po odmítnutí formulář i výběr zůstanou; samotné datum sňatku se počítá jako vyplnění; dvojklik na „Přidat“ vytvořil jedno partnerství; soubor těsně pod 5 MB: důvod, nic se neprovedlo (i T); po přidání i zrušení fokus na tlačítku sekce, které formulář otevřelo |
| AC15 | SPLNĚNO | S11: stažený soubor `version` 1, po otevření stejné vazby; jména jako `<b>Zkouška</b>` všude jako text (i U); konzole bez chyb, meta CSP s `connect-src 'none'`, žádný požadavek mimo `localhost` (pokusný `fetch` ven zablokován a zachycen, takže by se porušení ukázalo); příkazy výše, závislosti beze změny |
| AC16 | SPLNĚNO | U; prohlížeč: „×“ dosažitelné Tabem s viditelným fokusem, Enter i mezerník vyvolají dotaz, po odmítnutí fokus zůstane, po potvrzení jde na jméno v detailu; přístupný název i bublina se jménem; nedostupné „×“ u partnerství s dětmi dotaz nevyvolá a ukazuje důvod |

**Scénáře 1–11** prošly. V krocích 6–9 chyběla zmínka o přepnutí na „Osoba ze stromu“ a o zavření formuláře po odmítnutí; text jsem doplnil, očekávané výsledky se neměnily.

**Regrese:** přidání nového dítěte, úprava osoby, úprava data sňatku, změna typu dítěte, smazání osoby, nový rodokmen, uložení a otevření – bez závad.

**Drobnosti vzhledu (neblokují):**
- V sekci „Rodiče“ na sebe „Změnit na adoptivní“ a „Přidat rodiče“ těsně navazují bez mezery.
- U dlouhého jména v „Dětech“ se „×“ zalomí na samostatný řádek pod jméno.

**Neověřeno:** skutečná čtečka obrazovky (jen přístupné názvy ve stromu přístupnosti), jiné prohlížeče než Edge a skutečné dotykové zařízení (jen emulovaná šířka 390 px). Špatné heslo a upravený šifrovaný soubor se netýkají, šifrování zatím není (007).

## Návod pro uživatelský test
Spuštění a scénáře jsou v části „Pro uživatele“.

## Rozhodnutí uživatele
2026-12-26:
- B1: **a** – druhého rodiče dostane jen vybrané dítě.
- B2: upravovat přímo v sekcích detailu: přidání tlačítkem v příslušné sekci, odebrání vazby křížkem u osoby. Volba „Nová osoba / Osoba ze stromu“ zůstává ve formuláři.
- Doplnění (má přednost před zmínkami o sekci „Partneři a děti“ výše i v AC1): sekce se rozdělí na dvě. „Partneři“: partneři, datum sňatku a jeho úprava, křížek pro zrušení partnerství, „Přidat partnera“. „Děti“: děti seskupené podle druhého rodiče (i „druhý rodič neuveden“), křížek, „Přidat dítě“. Obě sekce se zobrazují vždy.
- 2026-12-28: uživatel story vyzkoušel a schválil zařazení do `main`.
