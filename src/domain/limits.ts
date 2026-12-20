import type { Cents, ProStatus } from './types';

// TODO(décision): valeurs fictives. Les vrais plafonds du jobber particulier restent à fixer.
export const PARTICULIER_MAX_12M_CENTS: Cents = 300_000;
export const PARTICULIER_MAX_JOBS_PER_MONTH = 6;
export const LIMIT_WARNING_RATIO = 0.8;

export interface Activity {
  /** Encaissé sur 12 mois glissants. */
  earned12m: Cents;
  jobsThisMonth: number;
}

export type LimitState = 'ok' | 'warning' | 'reached' | 'none';

/** Part du plafond utilisée, entre 0 et 1 : la plus avancée des deux limites. */
export const limitRatio = ({ earned12m, jobsThisMonth }: Activity): number =>
  Math.min(
    1,
    Math.max(earned12m / PARTICULIER_MAX_12M_CENTS, jobsThisMonth / PARTICULIER_MAX_JOBS_PER_MONTH),
  );

/** Un jobber pro n'a plus de plafond. Un dossier en cours reste soumis au plafond. */
export function limitState(activity: Activity, pro: ProStatus): LimitState {
  if (pro === 'approved') return 'none';
  const ratio = limitRatio(activity);
  if (ratio >= 1) return 'reached';
  return ratio >= LIMIT_WARNING_RATIO ? 'warning' : 'ok';
}

/** Plafond atteint : ni candidature, ni publication de service. */
export const canApplyOrPublish = (activity: Activity, pro: ProStatus): boolean =>
  limitState(activity, pro) !== 'reached';
