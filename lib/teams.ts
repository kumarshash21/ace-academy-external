/**
 * Single source of truth for personas/teams.
 * Add or rename a team here and every dropdown, filter and policy picks it up.
 */
export const LEARNER_TEAMS = ["Dematic Learner", "GO Learner"] as const;

export const ADMIN_TEAM = "Admin";

/** Teams selectable when creating/editing users (admin included). */
export const USER_TEAM_OPTIONS: string[] = [ADMIN_TEAM, ...LEARNER_TEAMS];

/** Teams selectable on signup, in rankings, filters and functional training. */
export const LEARNER_TEAM_OPTIONS: string[] = [...LEARNER_TEAMS];

export const DEFAULT_TEAM = LEARNER_TEAMS[0];

const ALL_CERTS = ["pathfinder", "navigator", "grandmaster", "toolscert"];

/** Certifications each team can earn. Unknown teams fall back to `default`. */
export const PERSONA_CERTS: Record<string, string[]> = {
  "Dematic Learner": ALL_CERTS,
  "GO Learner": ALL_CERTS,
  default: ALL_CERTS,
};
