import type { Answer, CategoryId } from './types';

export interface Question {
  name: string;
  options: string[];
  multiple?: boolean;
}

export interface Category {
  id: CategoryId;
  name: string;
  questions: Question[];
}

const onSite = ['Sur place', 'À apporter'];

/** Les catégories et les précisions demandées à la publication d'une annonce. */
export const CATEGORIES: Category[] = [
  {
    id: 'cleaning',
    name: 'Ménage',
    questions: [
      { name: 'Logement', options: ['Studio', 'T2', 'T3', 'T4 et plus'] },
      {
        name: 'À faire',
        options: ['Sols', 'Cuisine', 'Salle de bain', 'Vitres', 'Linge'],
        multiple: true,
      },
      { name: 'Matériel', options: onSite },
    ],
  },
  {
    id: 'garden',
    name: 'Jardinage',
    questions: [
      { name: 'Surface', options: ['Petite', 'Moyenne', 'Grande'] },
      {
        name: 'À faire',
        options: ['Tondre', 'Débroussailler', 'Tailler', 'Ramasser'],
        multiple: true,
      },
      { name: 'Matériel', options: onSite },
    ],
  },
  {
    id: 'hair',
    name: 'Coiffure',
    questions: [
      { name: 'Pour', options: ['Une personne', 'Deux', 'Trois et plus'] },
      { name: 'Longueur des cheveux', options: ['Courts', 'Mi-longs', 'Longs'] },
      { name: 'Mèches', options: onSite },
    ],
  },
  {
    id: 'handywork',
    name: 'Petits travaux',
    questions: [
      { name: 'À faire', options: ['Monter', 'Fixer', 'Réparer', 'Peindre'], multiple: true },
      { name: 'Outils', options: onSite },
    ],
  },
  {
    id: 'moving',
    name: 'Déménagement',
    questions: [
      { name: 'Étage', options: ['Rez-de-chaussée', '1er', '2e et plus'] },
      { name: 'À porter', options: ['Cartons', 'Meubles', 'Électroménager'], multiple: true },
      { name: 'Véhicule', options: onSite },
    ],
  },
  { id: 'other', name: 'Autre', questions: [{ name: 'Matériel', options: onSite }] },
];

export const categoryById = (id: CategoryId): Category =>
  CATEGORIES.find((category) => category.id === id)!;

/** « T3, Sols, Cuisine, Matériel sur place » */
export function answersSummary(answers: Answer[]): string {
  const parts = answers.flatMap(({ name, values }) =>
    values.map((value) => (onSite.includes(value) ? `${name} ${value.toLowerCase()}` : value)),
  );
  return parts.join(', ') || 'Aucune';
}
