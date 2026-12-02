/**
 * NOÉ INTELLIGENCE — constantes et règles d'anonymisation (utilisables côté client et serveur).
 *
 * Règle de base : toute statistique issue de données personnelles (profils, compétences, candidatures,
 * recherches d'emploi) est agrégée et n'est jamais publiée pour un groupe de moins de MIN_GROUP personnes.
 */

export const MIN_GROUP = 5;

export const PRIVACY_NOTICE = `Les données présentées sont agrégées et anonymisées. Aucun nom ni donnée individuelle n’est affiché, et tout groupe de moins de ${MIN_GROUP} personnes est masqué pour empêcher la ré-identification.`;

export const RANGE_LABELS = {
  "3m": "3 derniers mois",
  "12m": "12 derniers mois",
  tout: "Depuis le lancement",
} as const;
export type RangeKey = keyof typeof RANGE_LABELS;
export const RANGES = Object.keys(RANGE_LABELS) as RangeKey[];

export const MONTHS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export const MONTHS_SHORT = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

export const REPORT_PERIODS: Array<[string, string]> = [
  ["annee", "Année complète"],
  ["t1", "1er trimestre"],
  ["t2", "2e trimestre"],
  ["t3", "3e trimestre"],
  ["t4", "4e trimestre"],
  ...MONTHS_FR.map((name, index) => [`m${index + 1}`, name.charAt(0).toUpperCase() + name.slice(1)] as [string, string]),
];

/** Texte sans accents, en minuscules, sans ponctuation : sert de clé de regroupement. */
export function norm(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s+#.]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function capitalize(value: string) {
  const text = value.trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Effectif de personnes : renvoie null (affiché « < 5 ») sous le seuil. */
export function maskCount(count: number, min = MIN_GROUP) {
  return count >= min ? count : null;
}

export type Counted = { count: number };

/**
 * Masque les petits groupes. Les groupes sous le seuil sont fusionnés dans « Autres » ; si ce total reste
 * sous le seuil, le plus petit groupe visible y est aussi fondu (sinon une soustraction le révélerait).
 */
export function maskGroups<T extends Counted>(entries: T[], min = MIN_GROUP): { rows: T[]; other: number; hidden: boolean } {
  const sorted = [...entries].sort((a, b) => b.count - a.count);
  const rows = sorted.filter((entry) => entry.count >= min);
  const small = sorted.filter((entry) => entry.count < min);
  if (small.length === 0) return { rows, other: 0, hidden: false };
  let other = small.reduce((sum, entry) => sum + entry.count, 0);
  if (other < min) {
    const last = rows.pop();
    if (last) other += last.count;
    else return { rows, other: 0, hidden: true };
  }
  return { rows, other, hidden: true };
}

export function pct(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

/** Variation en % entre deux périodes ; null si la comparaison n'a pas de sens. */
export function change(current: number, previous: number) {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export function formatInt(value: number) {
  return new Intl.NumberFormat("fr-FR").format(value);
}

export function formatShare(value: number | null, suffix = "") {
  return value === null ? `< ${MIN_GROUP}` : `${formatInt(value)}${suffix}`;
}

export type Period = {
  key: string;
  label: string;
  from: Date;
  to: Date;
  prevFrom: Date;
  prevTo: Date;
  prevLabel: string;
};

export function resolvePeriod(year: number, key: string): Period {
  const safeKey = REPORT_PERIODS.some(([id]) => id === key) ? key : "annee";
  let startMonth = 0;
  let length = 12;
  if (/^t[1-4]$/.test(safeKey)) {
    startMonth = (Number(safeKey.slice(1)) - 1) * 3;
    length = 3;
  } else if (/^m(?:[1-9]|1[0-2])$/.test(safeKey)) {
    startMonth = Number(safeKey.slice(1)) - 1;
    length = 1;
  }
  const from = new Date(Date.UTC(year, startMonth, 1));
  const to = new Date(Date.UTC(year, startMonth + length, 1));
  const prevFrom = new Date(Date.UTC(year, startMonth - length, 1));
  const describe = (start: Date) => {
    const y = start.getUTCFullYear();
    const m = start.getUTCMonth();
    if (length === 12) return `${y}`;
    if (length === 3) return `T${m / 3 + 1} ${y}`;
    return `${MONTHS_FR[m]} ${y}`;
  };
  return { key: safeKey, label: describe(from), from, to, prevFrom, prevTo: from, prevLabel: describe(prevFrom) };
}

export const TENSION_LABELS = { forte: "Forte tension", moyenne: "Tension modérée", faible: "Équilibre" } as const;
export type TensionLevel = keyof typeof TENSION_LABELS;
