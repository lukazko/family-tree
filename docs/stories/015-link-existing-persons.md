# Story 015 – Propojení už existujících osob

**Stav:** plánováno (čeká na rozhodnutí B1 a B2)
**Větev:** `story/015-link-existing-persons`
**Implementátor / recenzent:** developer-b / developer-a

## Příběh
Jako uživatel chci propojit dvě osoby, které už ve stromu jsou, jako rodiče a dítě nebo jako partnery, abych mohl obnovit omylem odebranou vazbu a doplnit vztahy bez mazání a nového zadávání osob.

## Rozsah
V přískoku:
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

**Formulář (B2)**
- Tlačítka „Přidat rodiče“, „Přidat partnera“ a „Přidat dítě“ zůstávají. Ve formuláři je nahoře volba „Nová osoba“ (předvolená, chová se jako dosud) nebo „Osoba ze stromu“.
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
- Po připojení zůstane otevřený detail původní osoby, její karta je celá vidět mimo panel, ručně nastavené měřítko zůstane a fokus je na tlačítku, které formulář otevřelo (jako po přidání ve 006).
- Změna nastaví `Neuložené změny`; u ukázky se ukáže `Upravená ukázková data` (nepřibyla žádná osoba).
- Výsledek musí projít stejnou kontrolou jako otevíraný soubor a vejít se do 5 MB.
- Zrušení, Esc, dotaz na zahození a zámek „strom se připravuje“ platí jako ve 006. Za vyplněný se formulář považuje s vybranou osobou nebo datem sňatku.

## Akceptační kritéria

**Formulář**
- AC1: Formuláře „Přidat rodiče“, „Přidat partnera“ a „Přidat dítě“ nabízejí „Nová osoba“ (předvolená, chování beze změny) a „Osoba ze stromu“; ta ukáže místo údajů osoby seznam všech ostatních osob popsaných a seřazených podle pravidel, ovladatelný klávesnicí. *(mění se při B2b)*
- AC2: Po připojení nepřibude žádná karta, zůstane detail původní osoby s novou vazbou (a vazba je i v detailu připojené osoby), její karta je celá vidět, měřítko se nezmění, ukáže se `Neuložené změny` (u ukázky `Upravená ukázková data`) a ostatní vazby se nezmění (kromě přesunů popsaných v AC6–AC8).

**Propojení**
- AC3: Připojený partner vytvoří partnerství bez dětí, s datem sňatku i bez něj; děti bez druhého rodiče se nikomu nepřiřadí a formulář to předem řekne.
- AC4: Dítě bez rodičů zvoleného typu lze z detailu rodiče připojit s partnerem i bez druhého rodiče, jako biologické i adoptované (čárkovaná čára).
- AC5: Rodič připojený dítěti bez rodičů zvoleného typu je jediným rodičem toho typu a dítě je plným sourozencem jeho ostatních dětí bez druhého rodiče.
- AC6: Dítěti s jedním rodičem zvoleného typu lze připojit druhého z detailu dítěte i z detailu druhého rodiče se stejným výsledkem; formulář předem jmenuje prvního rodiče, a pokud ti dva nejsou partneři, řekne, že se jimi stanou, a nabídne datum sňatku.
- AC7: Druhého rodiče dostane jen vybrané dítě; ostatní děti prvního rodiče bez druhého rodiče ho nedostanou. *(mění se při B1b)*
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

**Změny AC při jiné volbě**
- B1b: AC7 zní „druhého rodiče dostanou všechny děti prvního rodiče bez druhého rodiče a formulář je předem vyjmenuje“; v AC9 přibude výjimka, že obnovení může dát rodiče i sourozencům, kteří ho dřív neměli; scénář 2 se upraví.
- B2b: AC1 zní „detail má vedle tlačítek ‚Přidat …‘ tlačítka ‚Připojit rodiče‘, ‚Připojit partnera‘ a ‚Připojit dítě‘, která otevřou formulář se seznamem osob“; v AC13 jsou nedostupná jen tlačítka, pro která propojení není možné.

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

Otevřete `http://localhost:4173/`, pak „Otevřít soubor“ → `examples\004\ok-mala-rodina.json`. Všechny osoby jsou smyšlené. Kroky 1–8 na sebe navazují.

1. **Obnova rodiče** (AC1, AC2, AC9, AC10): u Radky odeberte vazbu s rodičem Bedřichem (dotaz už netvrdí, že to nejde vrátit zpět). Potom „Přidat rodiče“ → „Osoba ze stromu“ → Bedřich, biologický → Radka má oba rodiče a `<b>Zkouška</b>` je zase její plný sourozenec; Bedřich a Květa mají dál sňatek 1974.
2. **Jen jedno dítě** (AC6–AC8): odeberte Bedřicha jako rodiče u Radky i u `<b>Zkouška</b>`. Z **Bedřichova** detailu „Přidat dítě“ → „Osoba ze stromu“ → Radka, „S kým“ je dané: Květa → Radka má oba rodiče, `<b>Zkouška</b>` zůstává jen u Květy. Pak ho připojte také.
3. **Adoptivní vazba** (AC4, AC9): u Nely odeberte rodiče Bedřicha, pak ho připojte zpět jako **adoptivního** → obě vazby Nely jsou zase v jedné adoptivní skupině, čára je čárkovaná.
4. **Obnova partnerství** (AC3, AC9): u `<b>Zkouška</b>` zrušte partnerství s `Neznámé jméno` a znovu ho připojte přes „Přidat partnera“.
5. **Jediný rodič** (AC5, AC9): u Matyáše odeberte rodiče Radku a připojte ji zpět.
6. **Zakázaní partneři** (AC11): u Bedřicha „Přidat partnera“ a postupně vyberte Květu (už partneři), Radku a Matyáše (potomek) → pokaždé důvod, „Přidat“ nic neudělá. Zrušte formulář (dotaz na zahození).
7. **Zakázaný rodič a dítě** (AC12): u Bedřicha „Přidat rodiče“ → Matyáš (vlastní potomek). U Radky „Přidat rodiče“ → biologický je nedostupný (má dva); jako adoptivního vyberte Květu (už je jejím rodičem).
8. **Plno partnerů a kruh** (AC9, AC11, AC13): u Radky odeberte vazbu s Bedřichem. U Květy „Přidat partnera“ → `Samota`. U Květy je teď „Přidat partnera“ nedostupné. U `Samota` zkuste partnera Bedřicha → kruh. U Radky „Přidat rodiče“ → biologický: „Nová osoba“ nejde, „Osoba ze stromu“ → `Neznámé jméno` se odmítne (Květa má dva partnery), Bedřich projde.
9. **Potomek přes partnerství** (AC11): otevřete soubor znovu (změny zahoďte). U Matyáše „Přidat partnera“ → `Samota`. Potom u Bedřicha „Přidat partnera“ → `Samota` → odmítnuto.
10. **Druhý rodič, noví partneři** (AC6): otevřete soubor znovu. U `Samota` „Přidat dítě“ → Matyáš → „S kým“ je dané: Radka; formulář říká, že se stanou partnery. Zadejte sňatek `2000`.
11. **Uložení** (AC15): „Uložit soubor“ a stažený soubor otevřete → stejný stav.

## Technický návrh (stručně)
- `src/model/`: nová čistá funkce pro propojení (např. `linkRelative.ts`), která vrátí buď nová data, nebo kód důvodu s dotčenou osobou; výsledek ověří `checkRelations` a `fitsInFile`. Stejná funkce poslouží pro okamžité zobrazení důvodu. Přesun dítěte uklidí prázdné partnerství stejně jako `removeParent` (partnerství s datem zůstane).
- `relationOptions` musí rozlišit, co nejde pro novou osobu a co ani pro existující (AC13).
- `src/ui/`: přepínač a výběr osoby v `PersonForm` a `RelationFields`, přechod v `shown.ts`, texty v `strings.ts`, úprava `relationTexts.ts`. Datový model ani `version` se nemění.
- **Rizika:** dlouhý nepřehledný seznam u velkého stromu (do 008 jen běžný výběr); po propojení se karty mohou výrazně přeskládat; propojením vzniknou tvary, které se rozvržením zkoušely málo.

## Bezpečnostní poznámky
Údaje zůstávají jen v paměti, nic se neloguje ani neodesílá. Jména ze souboru jsou v seznamu, formuláři i důvodech jen prostý text a dlouhá jména se zkracují.

## Body k rozhodnutí

**B1 – Připojíte dítěti druhého rodiče. Mají ho dostat i jeho sourozenci?**
Příklad: Radka i její bratr jsou vedeni jen u Květy. U Radky připojíte Bedřicha.
- **a) Jen Radka.** Nic se nestane nikomu dalšímu; omylem odebranou vazbu lze obnovit přesně. Bratra připojíte dalším krokem.
- b) Radka i bratr. Méně klikání a chová se to stejně jako přidání **nového** druhého rodiče ze 006; bratr ale může dostat otce, který mu nepatří, a pak je třeba vazbu zase odebrat.
- Doporučení: **a**. Přidání nové osoby zůstane beze změny (všechny děti), protože tak bylo rozhodnuto ve 006.

**B2 – Kde se má propojení spouštět?**
- **a) Ve stávajících formulářích** „Přidat rodiče / partnera / dítě“ přepínačem „Nová osoba / Osoba ze stromu“. Detail osoby zůstane stejně přehledný; propojení je o jeden klik hlouběji a méně na očích.
- b) Třemi novými tlačítky „Připojit rodiče / partnera / dítě“. Lépe viditelné, ale v detailu přibudou tři tlačítka k už mnoha stávajícím.
- Doporučení: **a**.

## Implementační poznámky
(vyplní vývojář)

## Recenze
(vyplní recenzent)

## Výsledek testování
| AC | Verdikt | Důkaz |
|---|---|---|

## Návod pro uživatelský test
Spuštění a scénáře jsou v části „Pro uživatele“.

## Rozhodnutí uživatele
(čeká na B1 a B2)
