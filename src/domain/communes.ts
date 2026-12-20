import type { GeoPoint, Place } from './types';

/** Les 17 communes de Mayotte, leurs villages et un point central approché. */
export const COMMUNES: Record<string, { villages: string[]; center: [number, number] }> = {
  Acoua: { villages: ['Acoua', 'Mtsangadoua'], center: [-12.7247, 45.0561] },
  Bandraboua: {
    villages: ['Bandraboua', 'Bouyouni', 'Dzoumogné', 'Handréma', 'Mtsangamboua'],
    center: [-12.7033, 45.1222],
  },
  Bandrélé: {
    villages: [
      'Bandrélé',
      'Bambo-Est',
      'Dapani',
      'Hamouro',
      "M'nynambani",
      'Mtsamoudou',
      'Nyambadao',
    ],
    center: [-12.9078, 45.1922],
  },
  Bouéni: {
    villages: [
      'Bouéni',
      'Bambo-Ouest',
      'Hagnoundrou',
      'Majiméouni',
      'Mbouanatsa',
      'Moinatrindri',
      'Mzouazia',
    ],
    center: [-12.9025, 45.0778],
  },
  Chiconi: { villages: ['Chiconi', 'Sohoa'], center: [-12.8317, 45.1139] },
  Chirongui: {
    villages: ['Chirongui', 'Malamani', 'Mramadoudou', 'Mréréni', 'Poroani', 'Tsimkoura'],
    center: [-12.9314, 45.1494],
  },
  Dembéni: {
    villages: ['Dembéni', 'Hajangoua', 'Iloni', 'Ongojou', 'Tsararano'],
    center: [-12.8444, 45.1869],
  },
  Dzaoudzi: { villages: ['Dzaoudzi', 'Labattoir'], center: [-12.7872, 45.2756] },
  'Kani-Kéli': {
    villages: ['Kani-Kéli', 'Choungui', 'Kani-Bé', 'Mbouini', 'Mronabéja', 'Passi-Kéli'],
    center: [-12.9564, 45.1036],
  },
  Koungou: {
    villages: ['Koungou', 'Kangani', 'Longoni', 'Majicavo Koropa', 'Majicavo Lamir', 'Trévani'],
    center: [-12.7336, 45.2042],
  },
  Mamoudzou: {
    villages: [
      'Mamoudzou',
      'Cavani',
      'Kawéni',
      'Mtsapéré',
      'Passamaïnty',
      'Tsoundzou 1',
      'Tsoundzou 2',
      'Vahibé',
    ],
    center: [-12.7806, 45.2279],
  },
  "M'Tsangamouji": {
    villages: ["M'Tsangamouji", 'Chembényoumba', "M'liha"],
    center: [-12.7594, 45.0839],
  },
  Mtsamboro: { villages: ['Mtsamboro', 'Hamjago', 'Mtsahara'], center: [-12.6989, 45.0694] },
  Ouangani: {
    villages: ['Ouangani', 'Barakani', 'Coconi', 'Hapanzo', 'Kahani'],
    center: [-12.8464, 45.135],
  },
  Pamandzi: { villages: ['Pamandzi'], center: [-12.7978, 45.2794] },
  Sada: { villages: ['Sada', 'Doujani', 'Jimawéni', 'Mangajou'], center: [-12.85, 45.1042] },
  Tsingoni: {
    villages: ['Tsingoni', 'Combani', 'Miréréni', 'Mroalé'],
    center: [-12.7894, 45.1072],
  },
};

export const COMMUNE_NAMES = Object.keys(COMMUNES);

/** Compare sans accent, sans apostrophe et sans majuscule. */
export const normalize = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’-]/g, '')
    .toLowerCase()
    .trim();

/** Cherche dans les communes, par leur nom ou par celui d'un village. */
export function searchCommunes(query: string): string[] {
  const q = normalize(query);
  if (!q) return COMMUNE_NAMES;
  const byName = COMMUNE_NAMES.filter((name) => normalize(name).startsWith(q));
  const byVillage = COMMUNE_NAMES.filter(
    (name) =>
      !byName.includes(name) &&
      COMMUNES[name].villages.some((village) => normalize(village).startsWith(q)),
  );
  return [...byName, ...byVillage];
}

export function communeCenter(commune: string): GeoPoint {
  const [latitude, longitude] = (COMMUNES[commune] ?? COMMUNES.Mamoudzou).center;
  return { latitude, longitude };
}

/** Distance approchée en kilomètres entre deux communes. Suffisant à l'échelle de l'île. */
export function communeDistanceKm(a: string, b: string): number {
  const from = communeCenter(a);
  const to = communeCenter(b);
  const dy = (from.latitude - to.latitude) * 111;
  const dx = (from.longitude - to.longitude) * 111 * Math.cos((from.latitude * Math.PI) / 180);
  return Math.hypot(dx, dy);
}

/** « Cavani, Mamoudzou », ou « Sada village, Sada » quand les deux noms sont identiques. */
export const placeLabel = ({ commune, village }: Place): string =>
  village === commune ? `${commune} village` : `${village}, ${commune}`;
