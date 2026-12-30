# Datový model

> Stav: typy jsou v `src/model/types.ts`; soubor se ukládá zašifrovaný (`*.rodokmen`), volitelně jako čitelný JSON (`*.json`); otevřít jdou oba. `version` se zvyšuje při změně, kterou starší sestavení nepozná z položek samotných (mění význam nebo tvar toho, co už v souboru je); pak popiš migraci. Nová nepovinná položka verzi nezvyšuje: starší sestavení soubor, v němž je, odmítne jako neznámou položku a nic nepřepíše. Novou položku doplň i do `src/model/fields.ts` (jinak se nepřeloží).

```json
{
  "version": 1,
  "persons": [
    { "id": "p1", "firstName": "Jan", "lastName": "Novák", "birthSurname": "Zkušební", "sex": "M",
      "birth": { "date": "1921", "place": "Brno" },
      "death": { "date": "1990-05-02", "place": "Praha" },
      "occupation": "", "notes": "" }
  ],
  "unions": [
    { "id": "u1", "partners": ["p1", "p2"], "married": "1946",
      "children": [{ "id": "p3", "type": "biological" }] }
  ]
}
```

- Osoby a partnerství jsou oddělené (více sňatků, nevlastní sourozenci, adopce – `type`: `biological` | `adopted` | `step`).
- U osoby je povinné jen `id`; ostatní pole smějí chybět nebo být prázdná.
- `sex` je `M`, `F`, nebo chybí.
- `birthSurname` (rodné příjmení, story 017) je nepovinný text u kterékoli osoby, v souboru hned za `lastName`; smí být shodné s `lastName`. Jméno osoby netvoří: nestačí k pojmenování (viz „Zápis z formuláře“).
- `unions[].partners` má 1 nebo 2 id; 1 znamená, že druhý rodič není znám.
- Tatáž osoba smí být dítětem ve dvou partnerstvích (biologickém a adoptivním).
- Typ dítěte `step` se zatím nepoužívá (nevlastní vztahy vyplývají z partnerství) a soubor s ním se odmítne; aplikace ho nenabízí: nevlastní vztah vzniká tak, že dítě patří jen jednomu z partnerů (rozhodnutí ve story 006).
- Datum je text a smí být neúplné (`1921`, `1921-05`, `1921-05-02`, `about 1890`). Nepoužívat `Date`.
- Id jsou neprůhledné řetězce, generují se v aplikaci, nikdy se nepřepoužívají.

## Zápis z formuláře
Texty se oříznou, prázdné položky se vynechají; povinné je `firstName` nebo `lastName` (soubor to nevyžaduje; samotné `birthSurname` nestačí). Datum (`normalizeDate`) se převede, jinak se uloží doslova (jen oříznuté):

| Zapsáno | Uloženo |
|---|---|
| `2. 4. 1915`, `2.4.1915` | `1915-04-02` |
| `5/1921` | `1921-05` |
| `1921`, `1921-05`, `1915-04-02` | beze změny |
| `asi` nebo `about` před kterýmkoli tvarem výše | `about …` |
| `jaro 1920`, `13/1921`, `32. 1. 1920` | beze změny |

Kontroluje se jen měsíc 1–12 a den 1–31, ne zda den existuje.

Při úpravě se uložené datum ukáže obráceně (`inputDate`: `1915-04-02` → `2. 4. 1915`, `1921-05` → `5/1921`, `about 1890` → `asi 1890`; jiný text doslova) a nezměněné pole se neukládá znovu. Datum sňatku (`married`) se převádí stejně.

## Změny vztahů
- Druhý rodič se doplní do partnerství prvního, a tím ho dostanou všechny jeho děti.
- Dítě „bez druhého rodiče“ patří do prvního partnerství, v němž je osoba sama; není-li, vznikne nové.
- Po smazání osoby: zmizí z partnerů i dětí; partnerství s druhým partnerem a dětmi zůstane bez `married`; partnerství bez partnera, nebo s jedním partnerem a bez dětí, zanikne. Ostatní partnerství se nemění. Jedna osoba tak může mít víc partnerství bez druhého rodiče.
- Odebrání vazby jednoho rodiče z dvojice: dítě se z partnerství přesune (se stejným typem) do prvního partnerství, v němž je druhý rodič sám a dítě v něm ještě není; není-li takové, vznikne nové. Dvojice zůstane i s `married` a bez dětí.
- Odebrání vazby jediného rodiče: dítě z partnerství zmizí; bez dalších dětí partnerství zanikne i s `married`.
- Propojení existujících osob jako rodiče a dítěte: dítě, které rodiče zvoleného typu nemá, se zařadí do partnerství zvoleného v „S kým“, jinak k ostatním dětem rodiče bez druhého rodiče (z detailu dítěte vždy tak). Má-li jednoho, přesune se jen toto dítě do partnerství obou rodičů; není-li, stane se jím partnerství prvního rodiče (bylo-li dítě jeho jediné, i s `married`), nebo vznikne nové. Vyprázdněné partnerství s `married` zůstane, bez něj zanikne.
- Propojení partnerů vytvoří nové partnerství bez dětí.
- Zrušit lze jen partnerství bez dětí. Změna typu dítěte platí vůči celému partnerství. Smazání data u partnerství jednoho rodiče bez dětí partnerství odstraní.

## Platný soubor
Kontroluje `model/parse.ts` a `model/rules.ts`; první chyba odmítne celý soubor, nic se neopravuje.

- Nejvýše 5 MB (5 × 1024 × 1024 bajtů) a 1000 osob, aspoň jedna osoba; UTF-8 (s BOM i bez); `version` je číslo `1`.
- `persons`, `unions`, `partners` a `children` jsou povinné seznamy. Id jsou neprázdný text, u osob i u partnerství jedinečný. Ostatní pole jsou text; `null` se nepřijímá.
- Neznámá položka kdekoli (kořen, osoba, událost, partnerství, dítě) soubor odmítne.
- Partneři a děti odkazují na existující osoby; táž osoba není v partnerství dvakrát; `type` je `biological` nebo `adopted`.
- Každý je nejvýše jednou biologickým a nejvýše jednou adoptovaným dítětem a není svým vlastním předkem.
- V jednom objektu nesmí být tatáž položka dvakrát.
- Počet partnerů jedné osoby není omezen.
- Aplikace neumí (a odmítne): kruh partnerů, stejnou dvojici dvakrát, partnery v neslučitelných generacích (jeden potomkem druhého, i přes další partnerství).

## Uložený soubor
UTF-8 bez BOM, odsazení dvěma mezerami, konce řádků LF, pevné pořadí polí; prázdná pole a prázdné `birth`/`death` se vypouštějí. Pořadí osob, partnerství, partnerů a dětí se zachovává. Kdyby tak soubor přesáhl 5 MB, uloží se bez odsazení, mezer a koncového řádku.

## Šifrovaný soubor
Binární (`src/io/crypto.ts`), čísla big-endian. Pozná se podle prvních 8 bajtů, ne podle přípony.

| Posun | Délka | Obsah |
|---|---|---|
| 0 | 8 | ASCII `RODOKMEN` |
| 8 | 1 | verze šifrovaného formátu, `1` |
| 9 | 1 | funkce odvození klíče, `1` = PBKDF2-HMAC-SHA256 |
| 10 | 4 | počet iterací (zapisuje se 600 000, přijímá 600 000 až 10 000 000) |
| 14 | 16 | sůl |
| 30 | 12 | IV |
| 42 | zbytek | AES-256-GCM šifrovaný text se značkou 16 bajtů |

- AAD je celá hlavička (42 bajtů). Heslo: Unicode NFC, potom UTF-8, bez ořezávání.
- Obsah po rozšifrování je přesně výstup `serializeFamily` (nejvýše 5 MB) a projde stejnými kontrolami jako nešifrovaný soubor.
- Soubor kratší než 58 bajtů, jiná verze nebo funkce a iterace mimo rozsah se odmítnou bez dotazu na heslo.
- Jiná šifra, funkce nebo délky dostanou nové číslo verze; verze 1 se musí dát číst dál (test s pevným vzorkem v `io/crypto.test.ts`).
