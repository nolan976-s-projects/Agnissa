import { jobsOn, nextJob } from '../agenda';
import type { BookingStatus } from '../types';

const job = (status: BookingStatus, startsAt: string) => ({ status, listing: { startsAt } });

describe('agenda', () => {
  const jobs = [
    job('paid', '2026-12-28T06:00:00Z'),
    job('paid', '2026-12-26T11:00:00Z'),
    job('released', '2026-12-12T06:00:00Z'),
    job('cancelled', '2026-12-24T06:00:00Z'),
    // 23 h en temps universel, donc déjà le lendemain à Mayotte.
    job('done', '2026-12-18T23:00:00Z'),
  ];

  it('range les travaux au jour de Mayotte', () => {
    expect(jobsOn(jobs, '2026-12-12')).toHaveLength(1);
    expect(jobsOn(jobs, '2026-12-18')).toHaveLength(0);
    expect(jobsOn(jobs, '2026-12-19')).toHaveLength(1);
    expect(jobsOn(jobs, '2026-12-24')).toHaveLength(0);
  });

  it('trouve le prochain travail prévu', () => {
    expect(nextJob(jobs, '2026-12-20')).toBe(jobs[1]);
    expect(nextJob(jobs, '2026-12-27')).toBe(jobs[0]);
    expect(nextJob(jobs, '2027-01-01')).toBeUndefined();
  });
});
