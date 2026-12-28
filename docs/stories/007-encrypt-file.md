# Story 007 – Šifrování souboru heslem

**Stav:** hotovo
**Větev:** `story/007-encrypt-file`
**Implementátor / recenzent:** developer-a / developer-b

## Příběh
Jako uživatel chci, aby se rodokmen ukládal zašifrovaný mým heslem, abych mohl zadat skutečné rodinné údaje a nikdo je bez hesla ze souboru nepřečetl.

## Rozsah
Kritéria odpovídají rozhodnutím uživatele k bodům B1–B5 (2026-12-28).

V přískoku:
- uložení do zašifrovaného souboru `*.rodokmen` s nastavením hesla,
- otevření zašifrovaného souboru po zadání hesla,
- otevření dosavadních nešifrovaných `*.json` souborů (kvůli převodu),
- zapamatování hesla po dobu práce a jeho změna,
- „Uložit bez šifrování“: zvláštní tlačítko s varováním,
- nové texty místo dnešních upozornění „soubor není šifrovaný“.

**Není v přískoku:** obnova zapomenutého hesla (záchranný kód, druhé heslo), pravidla a varování pro sílu hesla, přepsání původního souboru na místě a smazání starých kopií, automatické ukládání, zamčení po nečinnosti, ukazatel síly hesla a generátor hesel, klíčový soubor nebo hardwarový klíč, hromadný převod souborů, zrychlení rozvržení (012), nasazení na Pages (009), nové závislosti.

## Pravidla chování
- „Uložit soubor“ bez zapamatovaného hesla otevře dialog **Nastavit heslo**: heslo a heslo znovu, volba „Zobrazit heslo“, upozornění, že zapomenuté heslo nejde obnovit. Po potvrzení se stáhne soubor.
- Se zapamatovaným heslem „Uložit soubor“ soubor rovnou stáhne.
- „Změnit heslo“ (dostupné jen se zapamatovaným heslem) otevře dialog pro nové heslo a po potvrzení hned stáhne soubor zašifrovaný novým heslem. Starší soubory si ponechají staré heslo a dialog to říká.
- „Uložit bez šifrování“ je zvláštní tlačítko: po potvrzení varování, že soubor přečte kdokoli, stáhne čitelný `*.json` (dnešní formát). Na zapamatované heslo nemá vliv; stav neuložených změn se chová jako u dnešního uložení.
- Otevření zašifrovaného souboru se zeptá na heslo. Po rozšifrování následují stejné kontroly jako u dnešního souboru; dotaz na zahození neuložených změn přijde až po nich.
- Šifrovaný soubor se pozná podle obsahu, ne podle přípony.
- Název uloženého souboru: název otevřeného bez přípony `.json` / `.rodokmen` a s příponou `.rodokmen` (bez šifrování `.json`); bez otevřeného souboru `rodokmen.rodokmen` / `rodokmen.json`. Jiné přípony zůstávají součástí názvu.
- Heslo nemá žádná pravidla ani varování o síle, jen nesmí být prázdné. Smí obsahovat jakékoli znaky včetně diakritiky a mezer; neořezává se.
- Heslo se pamatuje jen v paměti otevřené stránky. Patří k zobrazenému stromu: po obnovení stránky, „Novém rodokmenu“ nebo otevření jiného souboru se zapomene (a nahradí heslem nově otevřeného souboru, má-li nějaké).

## Akceptační kritéria

**Uložení**
- AC1: „Uložit soubor“ bez zapamatovaného hesla zobrazí dialog „Nastavit heslo“; po dvojím zadání stejného neprázdného hesla se stáhne soubor `*.rodokmen`, ve kterém nelze najít žádné jméno, místo ani poznámku z rodokmenu. „Uložit bez šifrování“ po potvrzení varování stáhne čitelný `*.json`, který jde znovu otevřít; po zrušení varování se nestáhne nic.
- AC2: Prázdné heslo nebo dvě různá zadání se odmítnou českým hlášením v dialogu; nic se nestáhne a „Neuložené změny“ zůstanou. Jiné heslo (i jednoznakové) projde bez varování.
- AC3: Zavření dialogu hesla tlačítkem „Zrušit“ nebo klávesou Esc nic nestáhne, nic nezapamatuje a nezmění stav neuložených změn.

**Otevření**
- AC4: Uložený soubor se po zadání správného hesla (i s diakritikou a mezerami) otevře se stejným stromem a stejnými údaji v detailech; nahoře je název souboru.
- AC5: Špatné heslo ukáže v dialogu „Špatné heslo, nebo je soubor poškozený.“, heslo lze zadat znovu; do úspěchu i po zrušení zůstane strom, pohled, detail, název a zapamatované heslo beze změny.
- AC6: Soubor se změněným obsahem se neotevře (hlášení jako v AC5). Soubor uříznutý pod nejmenší možnou délku (58 bajtů; delší uříznutý se bez hesla od poškozeného nepozná), neznámá verze šifrovaného formátu a nesmyslné parametry v hlavičce se odmítnou srozumitelným hlášením bez dotazu na heslo.
- AC7: Obsah po rozšifrování projde stejnými kontrolami jako dnešní soubor (story 004); neplatný rodokmen se odmítne stejným hlášením a nic nezmění.
- AC8: Dosavadní nešifrovaný `*.json` se otevře bez dotazu na heslo a první uložení vyžádá nastavení hesla. Výsledkem je nový soubor `*.rodokmen`.

**Heslo během práce**
- AC9: Po prvním uložení nebo po otevření zašifrovaného souboru se další „Uložit soubor“ na heslo neptá (ani po mezitímním „Uložit bez šifrování“). Po F5, po „Novém rodokmenu“ a po otevření nešifrovaného souboru se uložení znovu ptá; po otevření jiného zašifrovaného souboru se použije jeho heslo.
- AC10: „Změnit heslo“ po dvojím zadání nového hesla stáhne soubor, který jde otevřít novým heslem a ne starým; další uložení používá nové. Po zrušení platí dál staré.
- AC11: Dialog nastavení hesla vždy říká, že zapomenuté heslo nejde obnovit. Text, že soubor není šifrovaný, se objevuje jen u „Uložit bez šifrování“.
- AC12: Každý rodokmen, který aplikace dovolí uložit, jde také otevřít, i těsně u limitu 5 MB (hlavička šifrování se do limitu dat nepočítá).

**Bezpečnost a kvalita**
- AC13: Dvě zašifrovaná uložení téhož rodokmenu se stejným heslem dají různé soubory, oba otevřitelné. Heslo se nikdy neposílá po síti a neobjeví se v konzoli, úložištích prohlížeče, adrese ani v žádném uloženém souboru; neodejde žádný požadavek mimo `localhost:4173`, CSP i závislosti jsou beze změny. Pole hesla nejsou součástí formuláře, který by šlo odeslat.
- AC14: Dialogy hesla jdou ovládat klávesnicí, pole mají popisky, chyby oznámí čtečka (`role="alert"`), během zpracování je vidět, že aplikace pracuje, a druhé potvrzení nic nespustí.
- AC15: `npm run lint`, `typecheck`, `test` a `build` projdou; `architecture.md`, `data-model.md`, `decisions.md` a `backlog.md` odpovídají stavu.

## Testovací scénáře
V PowerShellu (pokud odmítne `npm`, pište `npm.cmd`):

```powershell
cd c:\Users\lukas\github-local\family-tree
npm ci
npm run build
npm run preview
```

V anonymním okně otevřete `http://localhost:4173/`, stiskněte F12 a obnovte stránku. Zkoušejte jen se smyšlenými daty a zkušebním heslem, ne tím, které budete používat naostro. Zkušební heslo ani zašifrované soubory do repozitáře nepatří.

1. **První uložení** (AC1, AC11) – „Uložit soubor“ u ukázky → dialog s upozorněním na zapomenuté heslo; zadejte dvakrát `žluťoučký kůň 2026` → stáhne se `rodokmen.rodokmen`. V Poznámkovém bloku je nečitelný; `Select-String -Path "$HOME\Downloads\rodokmen.rodokmen" -Pattern 'Karel','birth' -Encoding UTF8` nic nenajde.
2. **Chyby v heslu** (AC2, AC3) – po F5 potvrďte prázdné heslo, potom dvě různá, potom Esc a „Zrušit“ → pokaždé se nic nestáhne. Jednoznakové heslo projde bez varování.
3. **Otevření** (AC4, AC5) – po F5 otevřete soubor ze scénáře 1; nejdřív zadejte špatné heslo (strom se nezmění), potom správné → stejný strom, zkontrolujte detail Karla (poznámky na dvou řádcích).
4. **Zapamatované heslo** (AC9, AC13) – dvakrát „Uložit soubor“ → bez dotazu; `fc.exe /b` obou souborů hlásí rozdíly, oba jdou otevřít.
5. **Změna hesla** (AC10) – „Změnit heslo“, nejdřív zrušit, potom zadat nové → nový soubor otevře jen nové heslo, starý jen staré.
6. **Zapomenutí hesla aplikací** (AC9) – po „Novém rodokmenu“, po F5 a po otevření `examples\004\ok-mala-rodina.json` se uložení ptá na heslo; po otevření jiného `*.rodokmen` se použije jeho heslo.
7. **Převod starého souboru** (AC8) – otevřete `ok-mala-rodina.json` → bez dotazu; uložte → dialog, stáhne se `ok-mala-rodina.rodokmen`, původní `.json` zůstal beze změny.
8. **Poškozený soubor** (AC6) – po každé úpravě zkuste soubor otevřít:
   ```powershell
   cd "$HOME\Downloads"
   $b = [IO.File]::ReadAllBytes("$PWD\rodokmen.rodokmen")
   $c = $b.Clone(); $c[$c.Length-1] = $c[$c.Length-1] -bxor 1; [IO.File]::WriteAllBytes("$PWD\zmeneny.rodokmen", $c)
   [IO.File]::WriteAllBytes("$PWD\urizly.rodokmen", [byte[]]$b[0..19])
   $c = $b.Clone(); $c[8] = 2; [IO.File]::WriteAllBytes("$PWD\verze.rodokmen", $c)
   $c = $b.Clone(); $c[10] = 255; [IO.File]::WriteAllBytes("$PWD\iterace.rodokmen", $c)
   ```
   `zmeneny` → heslo a pak „Špatné heslo, nebo je soubor poškozený.“; ostatní tři → hlášení hned, bez dotazu.
9. **Neuložené změny** (AC5, AC7) – upravte osobu, otevřete zašifrovaný soubor se správným heslem → teprve pak dotaz na zahození; po odmítnutí zůstanou úpravy i původní heslo.
10. **Klávesnice a soukromí** (AC13, AC14) – projděte scénáře 1 a 3 jen klávesnicí; v konzoli nejsou chyby, v Network jen `localhost:4173`, v Application jsou úložiště prázdná.
11. **Bez šifrování** (AC1, AC9) – „Uložit bez šifrování“, nejdřív varování zrušit (nic se nestáhne), potom potvrdit → `rodokmen.json` je čitelný a jde otevřít; další „Uložit soubor“ se na zapamatované heslo neptá.

Automatickými testy (ne ručně): AC7 se zašifrovaným neplatným obsahem, AC12, změna každé části hlavičky, prázdné a jednoznakové heslo, heslo zapsané dvěma různými způsoby v Unicode, neúspěšné šifrování (nic se nestáhne, změny zůstanou neuložené).

## Technický návrh (stručně)

**Kryptografie** (jen Web Crypto, žádná nová závislost)

| Volba | Hodnota | Proč |
|---|---|---|
| Šifra | AES-256-GCM, značka 128 bitů | utají obsah a zároveň pozná jakoukoli změnu |
| Klíč z hesla | PBKDF2-HMAC-SHA256, 600 000 iterací | jediná vhodná funkce ve Web Crypto; hodnota odpovídá doporučení OWASP. Argon2id by odolával hádání lépe, ale vyžaduje závislost a WebAssembly, tedy i uvolnění CSP |
| Sůl | 16 náhodných bajtů, nová při každém uložení | stejné heslo nedá stejný klíč |
| IV | 12 náhodných bajtů, nový při každém uložení | podmínka bezpečnosti GCM |
| Heslo na bajty | Unicode NFC, potom UTF-8 | stejná diakritika z různých klávesnic a systémů dá stejné heslo |

**Formát souboru** (binární, čísla big-endian):

| Posun | Délka | Obsah |
|---|---|---|
| 0 | 8 | ASCII `RODOKMEN` |
| 8 | 1 | verze šifrovaného formátu, `1` |
| 9 | 1 | funkce odvození klíče, `1` = PBKDF2-SHA256 |
| 10 | 4 | počet iterací |
| 14 | 16 | sůl |
| 30 | 12 | IV |
| 42 | zbytek | šifrovaný text včetně 16bajtové značky |

- Celá hlavička (42 bajtů) je AAD. Verze `1` určuje šifru a délky; jiná šifra nebo funkce dostane nové číslo.
- Binární hlavička místo JSON s base64: AAD jsou přesně bajty ze souboru (odpadá kanonický zápis) a soubor není o třetinu větší.
- Při čtení se přijímá 600 000 až 10 000 000 iterací, aby podvržený soubor nezablokoval prohlížeč. Jiná hodnota, neznámé číslo funkce nebo soubor kratší než 58 bajtů se odmítne před dotazem na heslo.
- Otevřený text je přesně výstup `serializeFamily`; `version` dat zůstává 1. Limit souboru pro šifrovaný je `MAX_BYTES + 58`, rozšifrovaný obsah nejvýše `MAX_BYTES`.

**Dotčené moduly**
- `src/io/crypto.ts` (nový): zašifrování a rozšifrování, hlavička, chybové kódy bez textů.
- `src/io/readFile.ts`: rozpoznání podle `RODOKMEN`, rozšifrování, potom stávající řetěz (UTF-8, JSON, dvojí položka, `parseFamily`). `src/ui/treeState.ts`: `openFamily` s mezikrokem „potřebuje heslo“.
- `src/io/saveFile.ts`: asynchronní zápis bajtů a nový název. Před stažením se výsledek zkusí rozšifrovat stejným klíčem; selže-li cokoli, nic se nestáhne.
- `src/ui/`: dialog hesla nad `FormDialog`, `FileBar` (tlačítko, přípony `.rodokmen,.json`), texty, `errorMessage.ts`.
- `src/ui/shown.ts`: klíč je součástí `Shown`, takže s výměnou stromu sám zanikne.

**Zapamatování hesla:** neuchovává se text hesla, ale neexportovatelný `CryptoKey` (PBKDF2 `importKey`), ze kterého se při každém uložení odvodí klíč s novou solí.

**Rizika**
- Chyba v zápisu formátu by znamenala ztrátu dat. Proto kontrola před stažením, testy zpětného čtení a jeden test s pevným vzorkem formátu (smyšlená data, heslo vytvořené jen pro test v kódu testu), aby pozdější verze staré soubory pořád otevřela.
- Aplikace nepozná, zda se stažení opravdu uložilo (platí od story 004). Staré kopie mazat až po zkušebním otevření nového souboru.
- Uložení a otevření trvá déle (odvození klíče, řádově do 1 s); musí běžet pod stávajícím zámkem, aby se mezitím data nezměnila.
- Prohlížeč může sám nabídnout uložení hesla; aplikace tomu spolehlivě nezabrání.
- `crypto.subtle` funguje jen na HTTPS a `localhost` (stejně jako dnešní `randomUUID`).
- Stávající testy ukládání (004 až 015) čekají JSON a upraví se.

## Bezpečnostní poznámky
- **Chrání:** obsah uloženého souboru, když se k němu dostane někdo cizí (ztracený disk, cloud, e-mail), a pozná jeho pozměnění.
- **Nechrání:** před škodlivým programem nebo rozšířením v počítači, před někým u otevřené stránky, před slabým heslem. Název a velikost souboru zůstávají vidět. Kdo má soubor, může zkoušet hesla bez omezení, proto záleží na jejich délce.
- Dřívější nešifrované `*.json` (i v koši a zálohách cloudu) zůstávají čitelné; aplikace je nesmaže.
- Heslo ani rozšifrovaná data se nelogují a neukládají; chyby z Web Crypto a `JSON.parse` se nezobrazují doslova. Pole hesla se po zavření dialogu zahodí. JavaScript neumí paměť spolehlivě vymazat.
- Rozšifrovaný obsah je stejně nedůvěryhodný jako dnešní soubor a zobrazuje se jen jako text.
- CSP se nemění, ověřuje se na buildu.

## Body k rozhodnutí

**B1 – Má jít rodokmen uložit i bez hesla?**
- a) Ne. Ukládá se jen zašifrovaně; staré nešifrované soubory jdou dál otevřít.
- b) Ano, zvláštním tlačítkem „Uložit bez šifrování“ s varováním. Dá se číst v Poznámkovém bloku a použít jinde, ale snadno po něm zůstane čitelná kopie.
- c) Ano, dotazem při každém uložení. Nejvíc klikání a největší riziko omylu.
- Doporučení: **a** – omylem pak nevznikne čitelná kopie rodinných údajů. Export lze přidat později.
- Rozhodnutí uživatele: **b** – ano, zvláštním tlačítkem „Uložit bez šifrování“ s varováním (2026-12-28).

**B2 – Jak silné heslo aplikace vyžaduje?**
- a) Aspoň 12 znaků, jinak žádná pravidla o číslicích a znacích; dialog poradí použít několik slov.
- b) Aspoň 8 znaků. Pohodlnější, ale kdo získá soubor, takové heslo uhodne mnohem snáz.
- c) Cokoli neprázdného, u krátkého jen varování.
- Doporučení: **a** – věta ze tří čtyř slov se dobře pamatuje a těžko hádá.
- Rozhodnutí uživatele: **c bez varování** – „bez pravidel i bez varování“ (2026-12-28). Jen prázdné heslo se odmítá.

**B3 – Má si aplikace heslo pamatovat, dokud je stránka otevřená?**
- a) Ano: zadá se jednou a další uložení se neptají. Kdo sedne k otevřené stránce, může uložit kopii pod stejným heslem (data tam ale stejně vidí).
- b) Ne: při každém uložení dvakrát zadat (jinak by překlep znepřístupnil soubor).
- c) Jen na určitou dobu (např. 15 minut). Víc práce a méně předvídatelné.
- Doporučení: **a** – časté ukládání zůstane snadné a heslo zmizí se zavřením stránky.
- Rozhodnutí uživatele: **a** – „ať si ho pamatuje, ale nikdy nesmí jít po síti, aby ho bylo možné odchytit“ (2026-12-28).

**B4 – Co když heslo zapomenete?**
- a) Soubor nejde otevřít nijak. Aplikace to řekne při každém nastavení hesla.
- b) Totéž a navíc je nutné zaškrtnout „Rozumím“.
- c) Záchranný kód k vytištění, kterým jde soubor otevřít. Pojistka proti zapomenutí, ale kód je druhý klíč, který se dá ztratit nebo najít, a byla by to samostatná další story.
- Doporučení: **a**, heslo si zapsat do správce hesel nebo na papír uložený v bezpečí.
- Rozhodnutí uživatele: **a** – heslo nejde obnovit (2026-12-28).

**B5 – Potřebujete už teď měnit heslo?**
- a) Ano, tlačítkem „Změnit heslo“, které stáhne nový soubor. Staré soubory zůstanou pod starým heslem.
- b) Ne, později. Přískok bude o něco menší, ale u otevřeného souboru pak heslo změnit nepůjde.
- Doporučení: **a** – je to malá věc a jinak nelze reagovat na prozrazené heslo.
- Rozhodnutí uživatele: **a** – ano, „Změnit heslo“ (2026-12-28).

## Implementační poznámky
**Co a proč**
- `io/crypto.ts`: formát a kryptografie podle technického návrhu (jen Web Crypto, žádná závislost, CSP beze změny).
- `io/readFile.ts`: šifrovaný soubor se pozná podle obsahu; bez klíče vrací `passwordNeeded`, potom `wrongPassword`. Po rozšifrování stejné kontroly jako dřív.
- `io/saveFile.ts`: `saveEncryptedFile` stahuje až po zkušebním rozšifrování a porovnání, jinak vrátí `false` a nestáhne nic. `saveFamilyFile` zůstal pro „Uložit bez šifrování“.
- Heslo: pamatuje se neexportovatelný `CryptoKey` v `Shown.passwordKey`; po síti nic neodchází.
- `FormDialog` má volbu `noForm` (AC13: pole hesla nejsou ve formuláři) a vlastní text při čekání.

**Upřesnění nad rámec návrhu**
- Varování „Soubor není šifrovaný“ ve formuláři osoby je odstraněno bez náhrady (AC11); pod tlačítky je místo dřívějšího varování věta, že „Uložit soubor“ šifruje.
- Přípony `.json` / `.rodokmen` se z názvu odstraňují bez ohledu na velikost písmen.
- Neúspěšné šifrování se zapamatovaným heslem hlásí `alert`, v dialogu text pod poli.
- Dialog hesla nemá dotaz na zahození rozepsaného hesla ani varování o síle (rozhodnutí B2).
- `decisions.md` a `backlog.md` (AC15) vývojář neměnil, doplní řídící agent.

**Ruční vyzkoušení:** scénáře 1–11 výše. Chování dialogů v prohlížeči (fokus, Enter, Esc) kryjí jen tyto scénáře, automatické testy nemají DOM.

**Kontroly:** `lint`, `typecheck`, `test` (47 souborů, 629 testů) a `build` prošly; build hlásí jen dřívější upozornění na velikost balíčku.

## Recenze
### Kolo 1 (developer-b, 2026-12-28): SCHVÁLENO
`lint`, `typecheck` a `test` (47 souborů, 629 testů) prošly i při recenzi; `build` jsem neopakoval.

**Ověřeno bez výhrad**
- Formát a kryptografie: nová sůl i IV při každém uložení, celá hlavička jako AAD, meze iterací se kontrolují před odvozením klíče, limit 5 MB + 58 bajtů odpovídá zápisu.
- Ztráta dat: stahuje se až po zkušebním rozšifrování; klíč zaniká s výměnou stromu a mění se jen po úspěšném stažení nebo otevření; během šifrování drží zámek a modální dialog; při chybě zůstanou změny neuložené.
- Únik hesla: nikde se neloguje, neukládá ani neposílá; text žije jen v dialogu.
- Dialog bez `<form>`: Enter (i držený), Esc, dvojí potvrzení a návrat fokusu jsou podle kódu v pořádku.
- Propojení v `App` (`open` → `unlock` → `show`, `save`, `savePlain`) nekryjí automatické testy; čtením kódu jsem chybu nenašel, v prohlížeči je třeba projít scénáře 1–7, 9 a 11.
- Odstranění upozornění ve formuláři osoby bez náhrady je správné: text by už nebyl pravdivý a AC11 ho dovoluje jen u „Uložit bez šifrování“.

**Blokující výhrady:** žádné.

**Nepovinné**
1. `src/ui/PasswordDialog.tsx:50`: při „Zobrazit heslo“ je pole `type="text"`; mobilní Safari v něm může slova automaticky opravovat. Doplnit `autoCorrect="off"`.
2. `src/ui/App.tsx:286-293`: uložení se zapamatovaným heslem trvá kvůli odvození klíče a nic neukazuje, že se pracuje (tlačítka jen dostanou `aria-disabled`). AC14 mluví o dialozích, proto jen drobnost; šlo by ukázat „Soubor se šifruje…“ v `role="status"`.
3. AC6, „uříznutý soubor … bez dotazu na heslo“: platí jen pro soubor kratší než 58 bajtů (jako ve scénáři 8). Delší uříznutý soubor se od poškozeného bez hesla poznat nedá, zeptá se a ohlásí „Špatné heslo, nebo je soubor poškozený.“. Upřesnit znění AC, ať to tester nebere jako závadu.
4. `docs/ai/architecture.md:21-24`: číslování zásad je 5, 8, 6, 7; nová zásada patří na konec.
5. `docs/ai/decisions.md`: záznam má jen rozhodnutí uživatele. Doplnit stručně i technická (PBKDF2 místo Argon2id kvůli závislosti a CSP, binární hlavička, neexportovatelný klíč v paměti).

## Výsledek testování
**Verdikt: PROŠLO** (tester, 2026-12-28). Závady nenalezeny.

`lint`, `typecheck`, `test` (47 souborů, 629 testů) a `build` prošly. Prohlížeč: build na `npm run preview` (port 4173), Microsoft Edge 159 bez okna, ovládaný skriptem (skutečné stisky kláves a kliknutí, soubory vložené do pole pro výběr). Jen smyšlená data a zkušební hesla, soubory mimo repozitář. Nové testy jsem nepřidával: propojení v `App` nejde bez DOM a nové závislosti testovat, ověřeno v prohlížeči.

| AC | Verdikt | Důkaz |
|---|---|---|
| AC1 | SPLNĚNO | `saveFile.test.ts`; dvojí heslo stáhlo `rodokmen.rodokmen` (hlavička `RODOKMEN`, 600 000 iterací), jméno, místo, povolání v něm nejsou a `Select-String` nic nenašel. „Uložit bez šifrování“: po zrušení nic, po potvrzení `rodokmen.json`, znovu otevřen |
| AC2 | SPLNĚNO | `story007.test.tsx`; „Zadejte heslo.“ a „Hesla se neshodují.“, nic se nestáhlo, „Neuložené změny“ zůstaly; jednoznakové heslo prošlo bez varování |
| AC3 | SPLNĚNO | Esc i „Zrušit“: nic se nestáhlo, „Změnit heslo“ se neobjevilo, fokus zpět na „Uložit soubor“ |
| AC4 | SPLNĚNO | `story007.test.tsx`; po F5 otevřen heslem s diakritikou a mezerami, text detailu Karla shodný s ukázkou (poznámky na dvou řádcích), nahoře název souboru |
| AC5 | SPLNĚNO | špatné heslo při otevřeném detailu a přiblížení: hlášení v dialogu, pohled, detail i název beze změny, i po „Zrušit“. S neuloženými změnami žádný dotaz na zahození; ten přišel až po správném hesle. Po odmítnutí zůstaly úpravy i původní heslo (ověřeno uložením a otevřením) |
| AC6 | SPLNĚNO | `crypto.test.ts`, `story007.test.tsx`; soubory z příkazů scénáře 8: `urizly`, `verze`, `iterace` odmítnuty bez dotazu, `zmeneny` po hesle „Špatné heslo, nebo je soubor poškozený.“, strom beze změny |
| AC7 | SPLNĚNO | `story007.test.tsx`; v aplikaci zašifrovaný `chyba-kruh-partneru.json` dal stejné hlášení jako nešifrovaný, bez dotazu na zahození, strom zůstal |
| AC8 | SPLNĚNO | `ok-mala-rodina.json` otevřen bez dotazu, uložení vyžádalo heslo, stáhl se `ok-mala-rodina.rodokmen` (jde otevřít), původní soubor beze změny |
| AC9 | SPLNĚNO | další uložení bez dotazu, i po „Uložit bez šifrování“; po F5, „Novém rodokmenu“ a otevření JSON se znovu ptá; po otevření jiného šifrovaného souboru platí jeho heslo; zrušený „Nový rodokmen“ heslo zachová |
| AC10 | SPLNĚNO | po Esc i „Zrušit“ platí staré heslo; po změně nový a další soubor otevře jen nové heslo (ani bez mezer na krajích ne), starý jen staré |
| AC11 | SPLNĚNO | `story007.test.tsx`; texty dialogů „Nastavit heslo“ a „Změnit heslo“ v prohlížeči; věta o nešifrovaném souboru je jen v potvrzení „Uložit bez šifrování“ |
| AC12 | SPLNĚNO | `story007.test.tsx` „opens a family right at the size limit“ |
| AC13 | SPLNĚNO | dvě uložení se liší (`fc.exe /b`), obě jdou otevřít; v žádném staženém souboru ani v konzoli heslo není; `localStorage`, `sessionStorage`, IndexedDB, cache a cookies aplikace prázdné, adresa beze změny; požadavky jen `localhost:4173` (a obrázek `data:` samotného Edge), bez těla; `index.html`, CSP a `package.json` beze změny; dialog hesla bez `<form>` |
| AC14 | SPLNĚNO | jen klávesnicí uložení i otevření; Tab prochází pole, volbu a tlačítka, Enter na „Zrušit“ ruší, na zaškrtávátku nic; popisky a `role="alert"`; „Soubor se šifruje…“ / „Soubor se otevírá…“; opakovaný Enter a trojklik daly jedno stažení, držený Enter nic, Esc během šifrování dialog nezavře. Uložení se zapamatovaným heslem: tlačítka zešednou asi na 0,4 s bez textu; kritérium mluví o dialozích a prodleva je krátká, proto vyhovuje |
| AC15 | SPLNĚNO | příkazy výše; `architecture.md`, `data-model.md`, `decisions.md`, `backlog.md` odpovídají kódu |

**Regrese:** automatické testy a průchod (ukázka, detail, přiblížení, přidání osoby, nový rodokmen, otevření JSON); konzole bez chyb a varování (jen informativní poznámka prohlížeče, že pole hesla není ve formuláři, což požaduje AC13). Neúspěšné šifrování vyvolané v prohlížeči: nic se nestáhlo a objevilo se hlášení. Šířka 360 px bez vodorovného posuvníku, dialog se vejde.

**Scénáře:** chování scénářů 1–11 odpovídá; příkazy scénáře 8, `Select-String` a `fc.exe /b` spuštěny ve Windows PowerShell (nad kopiemi v dočasné složce) a fungují.

**Neověřeno:** skutečná čtečka obrazovky, nabídka prohlížeče na uložení hesla, jiné prohlížeče a mobilní zařízení, `npm ci`.

**Postřeh (ne závada):** Edge v poli hesla ukazuje vlastní ikonu oka vedle volby „Zobrazit heslo“.

## Návod pro uživatelský test
```powershell
cd c:\Users\lukas\github-local\family-tree
npm run build
npm run preview
```
Otevřete `http://localhost:4173/` v anonymním okně. Jen smyšlená data a zkušební heslo. Pokud ve Stažených souborech už je `rodokmen.rodokmen`, nejdřív ho smažte, jinak prohlížeč nový soubor přejmenuje a příkazy ve scénářích budou číst ten starý.

1. „Uložit soubor“, zadejte dvakrát zkušební heslo s diakritikou a mezerou. Stažený soubor je v Poznámkovém bloku nečitelný.
2. Po F5 ho otevřete: nejdřív špatné heslo, potom správné.
3. „Uložit soubor“ znovu (neptá se), „Změnit heslo“ (nový soubor otevře jen nové heslo).
4. „Uložit bez šifrování“: varování zrušte, potom potvrďte.
5. Otevřete `examples\004\ok-mala-rodina.json` a uložte: zeptá se na nové heslo.

Podrobně včetně poškozených souborů v „Testovacích scénářích“ výše.

## Rozhodnutí uživatele
Schváleno a zařazeno do `main` (2026-12-28): „dej do main“.
