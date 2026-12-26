# Story 014 – Zrušení jednotlivé vazby, úprava data sňatku a typu dítěte

**Stav:** hotovo
**Větev:** `story/014-edit-relations`
**Implementátor / recenzent:** developer-a / developer-b

## Příběh
Jako uživatel chci zrušit chybnou vazbu a opravit datum sňatku nebo to, zda je dítě biologické či adoptivní, abych nemusel kvůli omylu smazat osobu a zadávat ji znovu.

## Rozsah
Backlogová položka 014 se nevejde do jedné malé story, proto je rozdělená (K1):

- **014 (tato story):** úprava a rušení **existujících** vazeb.
- **015 (návrh, nová story):** propojení dvou už existujících osob (rodič, partner, dítě), se všemi omezeními MVP. Rozepíše se po 014.

V přískoku (vše v detailu osoby):
- odebrání vazby rodič–dítě,
- zrušení partnerství bez společných dětí,
- přidání, změna a smazání data sňatku,
- změna vazby dítěte z biologické na adoptivní a zpět.

**Není v přískoku:**
- propojení existujících osob (015); odebranou vazbu mezi stávajícími osobami do té doby **nejde obnovit**, jedině znovu otevřít dříve uložený soubor,
- vrácení poslední změny (zpět),
- rozvod, konec partnerství a jiné nové údaje o partnerství,
- různý typ vazby dítěte ke každému z rodičů téhož partnerství, typ „nevlastní“,
- ruční zrušení sourozenecké vazby (sourozenci vyplývají z rodičů),
- zrychlení rozvržení (012), šifrování (007), složité partnerské vztahy (011).

## Pravidla chování
Značky „(K…)“ odkazují na body k rozhodnutí na konci; pravidla jsou sepsaná podle doporučených možností.

**Odebrání vazby rodič–dítě**
- Ovládací prvek je u každého rodiče (v detailu dítěte) i u každého dítěte (v detailu rodiče). Obojí dělá totéž.
- Ruší se vždy vazba **jednoho** rodiče a jednoho dítěte (K2). Druhý rodič zůstává.
- Má-li dítě po odebrání ještě druhého rodiče z téže dvojice, je vedené jen u něj (`Druhý rodič neuveden`) a typ vazby si ponechá. Zařadí se k jeho ostatním dětem bez druhého rodiče, stejně jako při „Přidat dítě“.
- Bývalá dvojice zůstává partnery i se svým datem sňatku, i když už společné dítě nemá. Partnerství lze potom zrušit zvlášť.
- Byl-li to jediný rodič dané skupiny, dítě tyto rodiče ztratí. Partnerství jednoho rodiče bez dětí zanikne (jako po smazání osoby).

**Zrušení partnerství**
- Ovládací prvek je u partnera v detailu kterékoli z obou osob.
- Má-li dvojice společné dítě, je nedostupný a u něj je důvod s vysvětlením postupu, např. `Partnerství nelze zrušit, dokud mají společné děti (Radka, Nela). Nejdřív u nich odeberte jednoho z rodičů.` (K3)
- Jinak partnerství zanikne i s datem sňatku. Obě osoby a jejich ostatní vazby zůstanou.

**Potvrzení**
- Každé odebrání a zrušení se potvrzuje standardním oknem prohlížeče. Dotaz jmenuje obě osoby, říká, co se stane (u dítěte s druhým rodičem, že zůstane jen u něj; u partnerství se sňatkem, že se smaže datum), a že vazbu mezi stávajícími osobami zatím nelze znovu vytvořit.

**Datum sňatku**
- U partnerství s partnerem (a u partnerství, které už datum má) je akce „Upravit sňatek“. Otevře malý formulář s jediným polem, předvyplněným česky jako ve 006.
- Převod, zachování nezměněné hodnoty, prázdné pole (datum se odstraní), „Zrušit“, Esc a dotaz na zahození fungují jako u úpravy osoby ve 006.

**Typ dítěte**
- V detailu dítěte je u skupiny rodičů akce „Změnit na adoptivní“, resp. „Změnit na biologickou“. Platí vůči oběma rodičům skupiny.
- Má-li dítě už rodiče cílového typu, je akce nedostupná a u ní je důvod (např. `Osoba už má adoptivní rodiče.`).

**Společné**
- Po změně zůstane otevřený detail téže osoby, její karta je celá vidět mimo panel a ručně nastavené měřítko zůstane. Fokus je na nadpisu detailu; po formuláři data sňatku na tlačítku „Upravit sňatek“.
- Změna nastaví `Neuložené změny` (u ukázky `Upravená ukázková data`), platí ochrana z 005 a zámek „strom se připravuje“ z 006.
- Nedostupné ovládací prvky se chovají jako ve 006 (dosažitelné klávesnicí, nic nespustí, důvod jako text).
- Výsledek každé změny musí projít stejnou kontrolou jako otevíraný soubor a vejít se do 5 MB; jinak se nezmění nic a aplikace řekne proč.

## Akceptační kritéria

**Vazba rodič–dítě**
- AC1: Detail nabízí odebrání u každého uvedeného rodiče a dítěte; u sourozenců ne. Ovládací prvek pojmenuje dotčenou osobu (i pro čtečku obrazovky).
- AC2: Každé odebrání i zrušení partnerství se nejdřív zeptá, jmenuje obě osoby a uvede důsledek; po odmítnutí se nic nezmění a neukáže se `Neuložené změny`.
- AC3: Po odebrání jednoho rodiče z dvojice zůstane dítě jen u druhého se stejným typem vazby; dvojice zůstane partnery se stejným datem sňatku; ostatní děti a vazby se nezmění (mění se jen to, kdo je čí plný a polorodý sourozenec). (K2)
- AC4: Po odebrání jediného rodiče skupiny dítě tyto rodiče nemá; obě osoby zůstanou ve stromu, čára mezi nimi zmizí.
- AC5: Odebrání z detailu dítěte a z detailu rodiče dá stejný výsledek.

**Partnerství**
- AC6: Partnerství bez společných dětí lze zrušit; obě osoby zůstanou a partnerství ani datum sňatku nejsou v detailu jedné z nich ani v uloženém souboru.
- AC7: Partnerství se společným dítětem zrušit nejde; u nedostupného prvku je důvod se jmény dětí a kliknutí ani klávesa nic neudělá. (K3)

**Datum sňatku**
- AC8: Datum sňatku lze přidat, změnit i smazat; po uložení formuláře je v detailu obou partnerů ve správném tvaru (smazané nikde) a strom se nepohne.
- AC9: Potvrzení beze změny nemění uložený soubor a neukáže `Neuložené změny`; „Zrušit“ i Esc po změně se zeptají.

**Typ dítěte**
- AC10: Po změně na adoptivní je čára čárkovaná a v detailu dítěte i rodičů je označení adopce; změna zpět obojí odstraní.
- AC11: Má-li dítě už rodiče cílového typu, změnu nelze provést a je u ní důvod.

**Společné**
- AC12: Po každé změně zůstane otevřený detail téže osoby s aktuálními vazbami, její karta je celá vidět a ručně nastavené měřítko se nezmění; akce lze ovládat jen klávesnicí.
- AC13: Po změně se ukáže `Neuložené změny`; uložený soubor jde otevřít a ukáže stejné osoby, vazby, typy a data sňatků (`version` zůstává 1).
- AC14: Jména a data se všude (tlačítka, důvody, dotazy) zobrazují jen jako text; na buildu z `preview` není porušení CSP ani síťový požadavek mimo `localhost`; `lint`, `typecheck`, `test` a `build` projdou a nepřibyla závislost.

## Testovací scénáře

### Pro testera
1. **Model, odebrání:** dvojice s jedním i více dětmi; rodič s existujícím partnerstvím bez druhého rodiče i bez něj; dítě zároveň biologické i adoptivní (v cílovém partnerství už jednou je: nesmí tam být dvakrát, vznikne nové); samoživitel s jedním a více dětmi. Každý výsledek projde `parseFamily` a `layoutTree`; vstupní data se nemění.
2. **Model, partnerství a typ:** krajní a prostřední článek řetězu partnerů; zakázané zrušení nezmění data; změna typu tam a zpět; zakázaná změna typu.
3. **Model, sňatek:** všechny tvary data, prázdné pole, nezměněný text ze souboru zůstane bajt po bajtu; limit 5 MB.
4. **Prohlížeč:** scénáře níže, fokus, klávesnice, dvojklik na potvrzovací akce, konzole a síť.

### Pro uživatele
Spuštění (PowerShell):

```powershell
cd c:\Users\lukas\github-local\family-tree
npm ci
npm run build
npm run preview
```

Otevřete `http://localhost:4173/`, pak „Otevřít soubor“ → `examples\004\ok-mala-rodina.json`. Scénáře na sebe navazují.

1. **Datum sňatku** (AC8, AC9): u Bedřicha „Upravit sňatek“ u Květy → je tam `1974`. Zadejte `12. 6. 1974` → ukáže se u obou, strom se nepohne. Smažte pole a uložte → datum zmizí. Znovu otevřete, něco napište, Esc → dotaz.
2. **Typ dítěte** (AC10): u Radky „Změnit na adoptivní“ → čára je čárkovaná. Vraťte zpět.
3. **Zakázaná změna typu** (AC11): u Nely (má adoptivní rodiče) „Přidat rodiče“ biologický `Alois` → u obou skupin rodičů je změna typu nedostupná s důvodem.
4. **Zakázané zrušení partnerství** (AC7): u Bedřicha je zrušení partnerství s Květou nedostupné a jmenuje společné děti.
5. **Zrušení partnerství** (AC2, AC6): u `<b>Zkouška</b>` zrušte partnerství s `Neznámé jméno` → nejdřív odmítněte, pak potvrďte. Obě karty zůstanou.
6. **Jeden rodič z dvojice** (AC3, AC5): u Radky odeberte rodiče Bedřicha → Radka je jen u Květy, u `<b>Zkouška</b>` je polorodá sestra. Bedřich a Květa jsou dál partneři. Totéž zkuste u `<b>Zkouška</b>` z Bedřichova detailu.
7. **Jediný rodič** (AC4): u Matyáše odeberte rodiče Radku → Matyáš je bez rodičů, obě karty zůstanou.
8. **Uvolnění dvojice** (AC7): odeberte Bedřicha i jako rodiče Nely → nemá-li s Květou společné děti, partnerství už zrušit jde.
9. **Uložení** (AC13): „Uložit soubor“ a stažený soubor otevřete → stejný stav.

## Technický návrh (stručně)
- `src/model/`: čisté funkce pro odebrání dítěte jednoho rodiče, zrušení partnerství, datum sňatku a typ dítěte, včetně „proč nelze“; výsledek přes `checkRelations` a `fitsInFile`.
- `relativesOf` už vrací `unionId`, které akce potřebují.
- `src/ui/`: ovládací prvky v `PersonPanel` (rozšíření `PersonActions`), malý formulář sňatku, texty v `strings.ts`.
- Datový model ani `version` se nemění. Datum sňatku nemá vliv na rozvržení; ostatní změny ho přepočítají.
- **Rizika:** v detailu přibude hodně tlačítek (musí zůstat přehledný); po odebrání vazeb se karty mohou výrazně přeskládat; u 200 osob trvá přepočet několik sekund (012).

## Bezpečnostní poznámky
Údaje zůstávají jen v paměti, nic se neloguje ani neodesílá. Jména v dotazech a důvodech jsou prostý text. Zrušené vazby zůstávají v dříve stažených souborech.

## Body k rozhodnutí

**K1 – Jak story rozdělit?**
Celé zadání (propojení, rušení, sňatek, typ dítěte) by mělo zhruba 25 kritérií.
- **a) Nejdřív opravy stávajících vazeb (014), potom propojení existujících osob (015).** Menší a bezpečnější krok. Do 015 ale nejde odebranou vazbu obnovit.
- b) Nejdřív propojení (014), potom opravy. Propojit půjde dřív, ale chybné propojení půjde napravit jen smazáním osoby.
- Doporučení: **a**.

**K2 – Dítě má dva rodiče a vy u jednoho vazbu odeberete. Co s druhým?**
- **a) Druhý rodič zůstane.** Hodí se, když je špatně jen otec nebo jen matka. Odpojení od obou jsou dva kroky.
- b) Dítě se odpojí od obou najednou. Jednodušší, ale jednoho špatného rodiče nejde opravit samostatně (ani po 015 bez zásahu do ostatního).
- Doporučení: **a**.

**K3 – Lze zrušit partnerství dvou lidí, kteří mají společné dítě?**
- **a) Ne.** Aplikace řekne, že nejdřív je třeba u společných dětí odebrat jednoho z rodičů. Nic nezmizí nečekaně.
- b) Ano, a děti zůstanou u osoby, jejíž detail je otevřený; druhý o ně přijde. Rychlejší, ale snadno se přehlédne.
- Doporučení: **a**. (Partnerství zde neznamená manželství; rozvod aplikace neeviduje.)

## Implementační poznámky
**Co a proč**
- `src/model/editRelations.ts`: čtyři čisté operace nad existujícími vazbami. Každý výsledek projde stejnou kontrolou jako otevíraný soubor (`checkRelations`) a limitem 5 MB.
- Po odebrání jednoho rodiče z dvojice se dítě zařadí k prvnímu partnerství druhého rodiče bez partnera, které ho ještě neobsahuje; jinak vznikne nové.
- V detailu jsou krátká tlačítka „Odebrat vazbu“, „Upravit sňatek“, „Zrušit partnerství“, „Změnit na adoptivní/biologickou“; koho se týkají, říká umístění a `aria-label`. Důvod nedostupnosti je text pod tlačítkem.
- Formulář sňatku sdílí s formulářem osoby rámec `FormDialog`. Návrat fokusu na otevírací tlačítko se tím přesunul za překreslení stránky (platí i pro formuláře z 005 a 006; stojí za ruční kontrolu).

**Okrajové chování nad rámec pravidel** (možné jen u dat ze souboru)
- Partnerství jednoho rodiče se sňatkem: odebrání jeho posledního dítěte smaže i datum a dotaz to říká; smazání data u takového partnerství bez dětí ho odstraní a fokus jde na nadpis.

**Jak ručně vyzkoušet:** scénáře v části „Pro uživatele“. Navíc zkontrolovat v prohlížeči: fokus po „Upravit sňatek“, když se změnou data přehodí pořadí partnerů; strom se po uložení data nepohne; fokus na nadpisu po odebrání vazby.

**Automatické testy:** `src/model/editRelations.test.ts` (operace), `src/ui/editRelations.test.tsx` (rozvržení, stav, tlačítka a důvody, dotazy, formulář). Potvrzovací okno, fokus, klávesnici a polohu karty testy bez DOM nepokrývají.

## Recenze

### Kolo 1 – developer-b (2026-12-26): SCHVÁLENO
Blokující výhrady nejsou. `lint`, `typecheck`, `test` (540/540, 17 s) a `build` prošly.

Ověřeno čtením diffu: operace nemění vstup a zachovávají ostatní data i omezení MVP; potvrzení a zámek „strom se připravuje“ jsou u všech akcí; jména se zobrazují jen jako text. U `FormDialog` je DOM formuláře osoby stejný a návrat fokusu v pasivním efektu proběhne dřív než fokus nadpisu detailu (fokus po formulářích z 005/006 ještě ověří tester v prohlížeči).

**Drobnosti (nebrání dalšímu kroku):**
1. `src/ui/PersonPanel.tsx:70-71` – druhý klik dvojkliku na „Změnit na adoptivní/biologickou“ může po rychlém přepočtu změnu vrátit (přepínač na stejném místě, bez potvrzení). Data se neztratí a stav je vidět, ale zůstane `Neuložené změny`. Návrh: v `onClick` ignorovat `event.detail > 1` (klávesnice má `detail` 0).
2. `src/ui/PersonPanel.tsx:86`, `src/ui/relationTexts.ts:9-12`, `src/ui/App.tsx:153` – zkrácení jména na 80 znaků je na třech místech. Návrh: jedna funkce pro `Person`.
3. `src/ui/MarriageForm.tsx:47` – popisek `datum sňatku (nepovinné)` je převzatý z formuláře příbuzného; jako popisek jediného pole začíná malým písmenem.
4. `src/ui/App.tsx:181` – větev, kdy smazání data odstraní partnerství (`gone`), pokrývá jen test operace; výpočet v `App` testovaný není.

**K bodům implementátora:**
- Dvojklik: drobnost č. 1.
- Krátký popisek + jméno v `aria-label`: AC1 vyhovuje. Tlačítko stojí přímo u jména, `aria-label` začíná viditelným popiskem.
- Běh `npm test` 1497 s se 2 pády: v nových testech není čekání na čas ani náhoda; nejnáročnější je rozvržení malých rodin a jeden test s 5 MB textem ve výchozím limitu 5 s. Celá sada teď doběhla za 17 s, takže příčina byla nejspíš v prostředí.
- Datum sňatku u partnerství jednoho rodiče: v pořádku. Zánik s posledním dítětem odpovídá pravidlům i smazání osoby a dotaz na datum upozorní; smazání data ve formuláři je výslovná volba uživatele.

## Výsledek testování

### Kolo 1 – tester (2026-12-26): PROŠLO

`lint`, `typecheck`, `test` (544/544) a `build` prošly, závislosti se nezměnily. Doplněny testy `src/ui/story014.acceptance.test.tsx` (AC3, AC4, AC10, AC13). Prohlížeč: Edge (headless) na buildu z `preview`, soubor `examples/004/ok-mala-rodina.json`, ovládaný skriptem (myš a klávesnice).

| AC | Verdikt | Důkaz |
|---|---|---|
| AC1 | SPLNĚNO | `editRelations.test.tsx` „names whom every removal concerns“ (u sourozenců nic, `aria-label` se jménem) |
| AC2 | SPLNĚNO | test „the questions before a removal“; prohlížeč: pět odmítnutých dotazů (dítě, rodič, klávesnicí, partnerství z obou stran) nic nezměnilo a `Neuložené změny` se neukázalo |
| AC3 | SPLNĚNO | `editRelations.test.ts` „removeParent“; nový test polorodých sourozenců; scénář 6 |
| AC4 | SPLNĚNO | testy operace a nový test čar; scénář 7: obě karty zůstaly, čára zmizela |
| AC5 | SPLNĚNO | prohlížeč: odebrání od dítěte a od rodiče dalo shodné uložené soubory (až na nové id) |
| AC6 | SPLNĚNO | testy `dissolvePartnership` a „shows neither the partnership nor the date“; scénáře 5, 8 a uložený soubor |
| AC7 | SPLNĚNO | test důvodu se jmény; scénář 4: klik, Enter ani mezerník neotevřely dotaz a nic nezměnily |
| AC8 | SPLNĚNO | testy `setMarriageDate` a detailu; scénář 1: datum u obou, po uložení stejné měřítko, posun i kresba stromu |
| AC9 | SPLNĚNO | test „keeps an unchanged text byte for byte“; prohlížeč: potvrzení beze změny bez `Neuložené změny`, „Zrušit“ i Esc po změně se zeptaly |
| AC10 | SPLNĚNO | testy označení a nový test čárkovaných čar; scénář 2 |
| AC11 | SPLNĚNO | testy operace a detailu; scénář 3: obě akce nedostupné s důvodem, klik ani klávesy nic neudělaly |
| AC12 | SPLNĚNO | prohlížeč: po změně typu, odebrání, zrušení i datu sňatku zůstal detail, karta byla celá vidět (i po odtažení stromu mimo obraz), ruční měřítko se nezměnilo; fokus na nadpisu, po formuláři na „Upravit sňatek“ (i po přehození pořadí partnerství); akce šly klávesnicí |
| AC13 | SPLNĚNO | testy „relateInTree“ a „survives saving and opening“; scénář 9: uložený soubor (`version` 1) po otevření ukázal u všech osob stejný detail; u ukázky `Upravená ukázková data` a dotaz při obnovení stránky |
| AC14 | SPLNĚNO | `<b>Zkouška</b>` v detailu, důvodech i dotazech jako text; konzole a CSP bez hlášení, požadavky jen na `localhost:4173`; CSP obsahuje `connect-src 'none'` |

**Fokus po formulářích z 005/006** (kvůli `FormDialog`): úprava osoby (Esc, beze změny, zahození, uložení), přidání partnera, dítěte a rodiče (i zrušení), „Přidat osobu“ a „Nový rodokmen“ vrací fokus správně.

**Scénáře „Pro uživatele“:** kroky 1–9 odpovídají aplikaci i souboru, text se neměnil.

**Pozorování, ne závady:** drobnost č. 1 z recenze se potvrdila (dvojklik na změnu typu s odstupem 40–200 ms ji hned vrátí, data jsou v pořádku, zůstane `Neuložené změny`). Neověřeno: čtečka obrazovky, jiné prohlížeče než Edge, skutečný dvojklik přes nativní potvrzovací okno.

## Návod pro uživatelský test
Spuštění a scénáře jsou v části „Pro uživatele“.

## Rozhodnutí uživatele
2026-12-26:
- K1: **a** – 014 řeší úpravu a rušení existujících vazeb, propojení existujících osob je story 015.
- K2: **a** – druhý rodič zůstává.
- K3: **a** – partnerství se společným dítětem zrušit nejde.

Kritéria už jsou podle těchto možností sepsaná, beze změn.

2026-12-26: uživatel story vyzkoušel, schválil a dal pokyn k zařazení do `main`.
