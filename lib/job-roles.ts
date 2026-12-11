/**
 * Single source of truth for job roles (not to be confused with `role`, which
 * is admin | learner). Mirrored by JOB_ROLES in the backend users module and
 * by the JOB_ROLES list in index.html.
 */
export const JOB_ROLES = [
  "Project Management",
  "Hardware (I&C)",
  "Software Integration",
  "Software Support",
  "Solution Architect",
  "Enterprise Architect",
] as const;

export type JobRole = (typeof JOB_ROLES)[number];

export function isJobRole(value: unknown): value is JobRole {
  return typeof value === "string" && (JOB_ROLES as readonly string[]).includes(value);
}
