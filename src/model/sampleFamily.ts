// Entirely fictional family. Never replace it with data about real people.
import type { Child, FamilyData, Person, Sex, Union } from './types'

// An empty string means "not known" and is left out of the data.
function person(id: string, firstName: string, lastName: string, sex: Sex | '', born = '', died = ''): Person {
  return {
    id,
    ...(firstName && { firstName }),
    ...(lastName && { lastName }),
    ...(sex && { sex }),
    ...(born && { birth: { date: born } }),
    ...(died && { death: { date: died } }),
  }
}

function union(id: string, partners: Union['partners'], children: (string | Child)[] = [], married = ''): Union {
  return {
    id,
    partners,
    ...(married && { married }),
    children: children.map((child) => (typeof child === 'string' ? { id: child, type: 'biological' } : child)),
  }
}

const adopted = (id: string): Child => ({ id, type: 'adopted' })

// Long enough to make the detail panel scroll, with a word too long for one line.
const longNotes = [
  ...Array.from({ length: 40 }, (_, i) => `${i + 1}. řádek smyšlené poznámky.`),
  'velmidlouhé'.repeat(10).slice(0, 100),
  'Konec poznámky.',
].join('\n')

const persons: Person[] = [
  // Generation 1
  person('josef', 'Josef', 'Vzorný', 'M', 'about 1890', '1961-03-12'),
  person('anezka', 'Anežka', 'Vzorná', 'F', '1894', '1970'),

  // Generation 2
  { ...person('marie', 'Marie', 'Vzorná', 'F', '1915-04-02', '1946'), birthSurname: 'Modelová' },
  {
    ...person('karel', 'Karel', 'Vzorný', 'M'),
    birth: { date: '1913-07-21', place: 'Vzorov' },
    death: { date: '1988-01-15', place: 'Příkladov' },
    occupation: 'kovář',
    notes: 'Vyučil se kovářem.\nPodruhé se oženil v roce 1948.',
  },
  {
    ...person('anna', 'Anna', 'Vzorná', 'F', '', '2003'),
    birthSurname: 'Zkušební',
    birth: { date: '1921-05', place: 'Ukázkov' },
    occupation: 'učitelka',
  },
  person('jindrich', 'Jindřich', 'Smyšlený', 'M', '1918', '1944'),
  person('bozena', 'Božena', 'Vzorná', 'F', '1917', '1999'),
  person('frantiska', 'Františka', 'Příkladná', 'F', '1920', '2007'),
  person('rudolf', 'Rudolf', 'Příkladný', 'M', '', '1981'),
  person('vaclav', 'Václav', 'Vzorný', 'M', '1924', '1995'),
  person('ludmila', 'Ludmila', 'Vzorná', 'F', '1926', '2011'),

  // Generation 3: children of generation 2 and their partners
  person('jan', 'Jan', 'Vzorný', 'M', '1937', '2012'),
  { ...person('jarmila', 'Jarmila', 'Vzorná', 'F', '1939', '2019'), birthSurname: 'Náhradní' },
  person('eliska', 'Eliška', 'Ukázková', 'F', '1940'),
  person('oldrich', 'Oldřich', 'Ukázka', 'M', '1936', '2008'),
  person('vojtech', 'Vojtěch', 'Vzorný', 'M', '1943', '2020'),
  person('zdenka', 'Zdenka', 'Vzorná', 'F', '1945'),
  person('tomas', 'Tomáš', 'Vzorný', 'M', '1949'),
  person('ivana', 'Ivana', 'Vzorná', 'F', '1951'),
  person('hana', 'Hana', 'Vzorná', 'F', '1952'),
  person('petr', 'Petr', 'Smyšlený', 'M', '1942', '2015'),
  person('dagmar', 'Dagmar', 'Smyšlená', 'F', '1944'),
  person('alois', 'Alois', 'Vzorný', 'M', '1938', '2001'),
  person('vlasta', 'Vlasta', 'Vzorná', 'F', '1941'),
  person('milada', 'Milada', 'Testovací', 'F', '1942'),
  person('bohumil', 'Bohumil', 'Testovací', 'M', '1940', '2016'),
  person('stanislav', 'Stanislav', 'Příkladný', 'M', '1945'),
  person('ruzena', 'Růžena', 'Příkladná', 'F', '1948'),
  person('libuse', 'Libuše', 'Příkladná', 'F', '1950'),
  person('jaroslav', 'Jaroslav', 'Vzorný', 'M', '1950'),
  person('olga', 'Olga', 'Vzorná', 'F', '1953'),
  person('marta', 'Marta', 'Vymyšlená', 'F', '1955'),
  { ...person('radim', 'Radim', 'Vymyšlený', 'M', '1952'), birthSurname: 'Pomyslný' },
  person('jiri', 'Jiří', 'Vzorný', 'M', '1958'),

  // Generation 4
  person('martin', 'Martin', 'Vzorný', 'M', '1962'),
  person('lenka', 'Lenka', 'Vzorná', 'F', '1964'),
  person('eva', 'Eva', 'Vzorná', 'F', '1968'),
  person('pavel', 'Pavel', 'Ukázka', 'M', '1963'),
  person('simona', 'Simona', 'Ukázková', 'F', '1965'),
  person('katerina', 'Kateřina', 'Smyšlená', 'F', '1966'),
  {
    ...person('ota', 'Ota', '<b>Zkouška</b>', 'M', '1961'),
    birthSurname: '<u>Pokus</u>',
    occupation: '<i>tesař</i>',
    notes: '<img src=x onerror=alert(1)> www.example.com',
  },
  person('michal', 'Michal', 'Vzorný', 'M', '1970'),
  person('david', 'David', 'Vzorný', 'M', '1974'),
  person('nikola', 'Nikola', 'Vzorná', 'F', '1976'),
  person('lucie', 'Lucie', 'Vzorná', 'F', '1975'),
  person('adam', 'Adam', 'Vzorný', 'M', '1973'),
  person('monika', 'Monika', 'Vzorná', 'F', '1975'),
  person('zuzana', 'Zuzana', 'Smyšlená', 'F', '1968'),
  person('roman', 'Roman', 'Smyšlený', 'M', '1972'),
  person('tereza', 'Tereza', 'Smyšlená', 'F', '1973'),
  person('ales', 'Aleš', 'Vzorný', 'M', '1965'),
  person('sona', 'Soňa', 'Vzorná', 'F', '1967'),
  person('filip', 'Filip', 'Testovací', 'M', '1969'),
  person('gabriela', 'Gabriela', 'Testovací', 'F', '1971'),
  person('ondrej', 'Ondřej', 'Příkladný', 'M', '1976'),
  person('barbora', 'Barbora', 'Příkladná', 'F', '1978'),
  person('noname', '', 'Příkladný', 'M', '1979'),
  { ...person('alzbeta', 'Alžběta Kristýna Magdaléna', 'Vzorná-Dlouhojmenná', 'F', '1980'), notes: longNotes },
  person('viktor', 'Viktor', 'Vzorný', 'M', '1978'),
  person('nodates', 'Sam', 'Vymyšlený', ''),
  person('daniel', 'Daniel', 'Vymyšlený', 'M', '1981'),
  person('veronika', 'Veronika', 'Vymyšlená', 'F', '1983'),
  person('robert', 'Robert', 'Vzorný', 'M', '1984'),
  person('sarka', 'Šárka', 'Smyšlená', 'F', '1974'),
  person('iveta', 'Iveta', 'Vymyšlená', 'F', '1982'),

  // Generation 5
  person('jakub', 'Jakub', 'Vzorný', 'M', '1989'),
  person('natalie', 'Natálie', 'Vzorná', 'F', '1992'),
  person('matej', 'Matěj', 'Vzorný', 'M', '1995'),
  person('klara', 'Klára', 'Ukázková', 'F', '1990'),
  person('vit', 'Vít', 'Ukázka', 'M', '1993'),
  person('anetaz', 'Aneta', '<b>Zkouška</b>', 'F', '1991'),
  person('sofie', 'Sofie', 'Vzorná', 'F', '1999'),
  person('samuel', 'Samuel', 'Vzorný', 'M', '2002'),
  person('ema', 'Ema', 'Vzorná', 'F', '2004'),
  person('tobias', 'Tobiáš', 'Vzorný', 'M', '2000'),
  person('julie', 'Julie', 'Vzorná', 'F', '2003'),
  person('stepan', 'Štěpán', 'Smyšlený', 'M', '1997'),
  person('rozalie', 'Rozálie', 'Smyšlená', 'F', '2001'),
  person('patrik', 'Patrik', 'Vzorný', 'M', '1994'),
  person('laura', 'Laura', 'Testovací', 'F', '1998'),
  person('marek', 'Marek', 'Testovací', 'M', '2001'),
  person('nela', 'Nela', 'Příkladná', 'F', '2005'),
  person('hynek', 'Hynek', 'Příkladný', 'M', '2008'),
  person('dominik', 'Dominik', 'Vzorný', 'M', '2009'),
  person('viktorie', 'Viktorie', 'Vzorná', 'F', '2012'),
  person('kryspin', 'Kryšpín', 'Vymyšlený', 'M', '2010'),
  person('amalie', 'Amálie', 'Vymyšlená', 'F', '2013'),
  person('lukas', 'Lukáš', 'Vzorný', 'M', '2014'),
  person('oliver', 'Oliver', 'Vzorný', 'M', '1998'),
  person('beata', 'Beáta', 'Ukázková', 'F', '1996'),
  person('karolina', 'Karolína', 'Vzorná', 'F', '2002'),
  person('kamil', 'Kamil', 'Vzorný', 'M', '2007'),
  person('anicka', 'Anička', 'Vzorná', 'F', '2006'),
  person('ester', 'Ester', 'Smyšlená', 'F', '2004'),
  person('richard', 'Richard', 'Vzorný', 'M', '1997'),
  person('denisa', 'Denisa', 'Vzorná', 'F', '2000'),
  person('sebastian', 'Sebastián', 'Testovací', 'M', '2004'),
  person('mikulas', 'Mikuláš', 'Vymyšlený', 'M', '2016'),
]

const unions: Union[] = [
  union('u-josef', ['josef', 'anezka'], ['karel', 'bozena', 'frantiska', 'vaclav'], '1912'),

  // Generation 2
  union('u-marie', ['marie', 'karel'], ['jan', 'eliska', 'vojtech'], '1936'),
  union('u-anna', ['karel', 'anna'], ['tomas', 'hana'], '1948'),
  union('u-jindrich', ['anna', 'jindrich'], ['petr'], '1941'),
  union('u-bozena', ['bozena'], ['alois']),
  union('u-frantiska', ['rudolf', 'frantiska'], ['milada', 'stanislav', 'libuse'], '1941'),
  union('u-vaclav', ['vaclav', 'ludmila'], ['jaroslav', 'marta', 'jiri'], '1949'),

  // Generation 3
  union('u-jan', ['jan', 'jarmila'], ['martin', adopted('eva')], '1961'),
  union('u-eliska', ['oldrich', 'eliska'], ['pavel', 'simona'], '1962'),
  union('u-vojtech', ['vojtech', 'zdenka'], ['michal', adopted('david')], '1968'),
  union('u-hana', ['hana'], ['david']),
  union('u-tomas', ['tomas', 'ivana'], ['lucie', 'adam'], '1972'),
  union('u-petr', ['petr', 'dagmar'], ['zuzana', 'roman'], '1965'),
  union('u-alois', ['alois', 'vlasta'], ['ales'], '1963'),
  union('u-milada', ['bohumil', 'milada'], ['filip'], '1967'),
  union('u-stanislav', ['stanislav', 'ruzena'], ['ondrej', 'noname'], '1975'),
  union('u-jaroslav', ['jaroslav', 'olga'], ['alzbeta', 'viktor'], '1977'),
  union('u-marta', ['radim', 'marta'], ['daniel', 'veronika'], '1980'),

  // Generation 4
  union('u-martin', ['martin', 'lenka'], ['jakub', 'natalie', 'matej', 'oliver'], '1988'),
  union('u-pavel', ['pavel', 'katerina'], ['klara', 'vit', 'beata'], '1989'),
  union('u-simona', ['ota', 'simona'], ['anetaz'], '1990'),
  union('u-michal', ['michal', 'nikola'], ['sofie', 'karolina'], '1998'),
  union('u-david', ['david', 'monika'], ['samuel', 'ema', 'kamil'], '2001'),
  // Partners who never married
  union('u-adam', ['adam', 'tereza'], ['tobias', 'julie', 'anicka']),
  union('u-zuzana', ['zuzana'], ['stepan']),
  union('u-roman', ['roman', 'sarka'], ['rozalie', 'ester'], '1999'),
  union('u-ales', ['ales', 'sona'], ['patrik', 'richard', 'denisa'], '1993'),
  union('u-filip', ['filip', 'gabriela'], ['laura', 'marek', 'sebastian'], '1997'),
  union('u-ondrej', ['ondrej', 'barbora'], ['nela', 'hynek'], '2004'),
  union('u-viktor', ['viktor', 'nodates'], [], '2006'),
  union('u-daniel', ['daniel', 'iveta'], ['kryspin', 'amalie', 'mikulas'], '2008'),
  union('u-robert', ['robert', 'veronika'], ['dominik', 'viktorie', 'lukas'], '2008'),
]

export const sampleFamily: FamilyData = { version: 1, persons, unions }
