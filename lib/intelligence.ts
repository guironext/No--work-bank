import "server-only";

import { connection } from "next/server";
import type { Prisma } from "./generated/prisma/client";
import { SECTORS } from "./constants";
import { db } from "./db";
import { one } from "./http";
import { NEED_LABELS, STAGE_LABELS, INVESTOR_KIND_LABELS } from "./invest-constants";
import {
  MIN_GROUP,
  MONTHS_SHORT,
  RANGE_LABELS,
  RANGES,
  capitalize,
  change,
  maskCount,
  maskGroups,
  norm,
  pct,
  resolvePeriod,
  type Period,
  type RangeKey,
  type TensionLevel,
} from "./intelligence-constants";

/* ------------------------------------------------------------------ */
/* Filtres                                                             */
/* ------------------------------------------------------------------ */

export type Filters = { country: string; sector: string; range: RangeKey; demo: boolean };

export function parseFilters(sp: Record<string, string | string[] | undefined>): Filters {
  const country = one(sp.pays).toUpperCase();
  const sector = one(sp.secteur).slice(0, 60);
  const range = one(sp.periode) as RangeKey;
  return {
    country: /^[A-Z]{2}$/.test(country) ? country : "",
    sector,
    range: RANGES.includes(range) ? range : "12m",
    demo: one(sp.demo) === "1",
  };
}

type Window = { from: Date | null; prevFrom: Date | null; to: Date };

function windowOf(range: RangeKey, now = new Date()): Window {
  if (range === "tout") return { from: null, prevFrom: null, to: now };
  const days = range === "3m" ? 90 : 365;
  const from = new Date(now.getTime() - days * 86_400_000);
  return { from, prevFrom: new Date(from.getTime() - days * 86_400_000), to: now };
}

function within(date: Date, from: Date | null, to: Date) {
  return (from === null || date >= from) && date < to;
}

/* ------------------------------------------------------------------ */
/* Jeu de données brut (aucune donnée nominative n'est chargée)         */
/* ------------------------------------------------------------------ */

type JobRow = {
  title: string;
  sector: string | null;
  city: string | null;
  countryCode: string;
  contractType: string;
  requiredSkills: string | null;
  educationLevel: string | null;
  openings: number;
  status: string;
  createdAt: Date;
};
type AppRow = {
  memberId: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  jobCountry: string;
  jobSector: string | null;
  educationLevel: string | null;
};
type MemberRow = {
  id: string;
  role: string;
  countryCode: string;
  domain: string | null;
  educationLevel: string | null;
  availability: string | null;
  jobType: string | null;
  cvValidatedAt: Date | null;
  createdAt: Date;
};
type MarketRow = {
  sector: string | null;
  city: string | null;
  countryCode: string;
  status: string;
  createdAt: Date;
  awardedAt: Date | null;
  bids: number;
};
type ProjectRow = {
  sector: string | null;
  city: string | null;
  countryCode: string;
  stage: string;
  needType: string;
  needAmount: number | null;
  currency: string;
  status: string;
  createdAt: Date;
};
type IntroRow = { status: string; createdAt: Date };
type PlaceRow = { location: string | null; validUntil: Date };

export type Dataset = {
  jobs: JobRow[];
  applications: AppRow[];
  members: MemberRow[];
  skills: Array<{ memberId: string; name: string; countryCode: string }>;
  alerts: Array<{ memberId: string; keyword: string; countryCode: string }>;
  markets: MarketRow[];
  projects: ProjectRow[];
  investors: Array<{ kind: string; countryCode: string }>;
  intros: IntroRow[];
  opportunities: PlaceRow[];
  trainings: PlaceRow[];
  cities: Array<{ name: string; countryCode: string }>;
  countries: Array<{ code: string; name: string }>;
};

const SEEKER_ROLES = ["candidat"] as const;
const POSITIVE_STATUSES = ["retenue", "recrutement_confirme"];
const INTERVIEW_STATUSES = ["entretien", "retenue", "recrutement_confirme"];

export async function loadDataset(f: { country: string; sector: string; demo: boolean }): Promise<Dataset> {
  await connection();
  const sector = f.sector ? { contains: f.sector, mode: "insensitive" as const } : undefined;
  const country = f.country ? { countryCode: f.country } : {};
  const jobWhere: Prisma.JobWhereInput = {
    status: { in: ["publiee", "cloturee"] },
    ...country,
    ...(sector ? { sector } : {}),
    ...(f.demo ? {} : { isDemo: false }),
  };
  const memberWhere: Prisma.MemberWhereInput = {
    approvalStatus: "approved",
    deletionRequestedAt: null,
    ...country,
    ...(sector ? { domain: sector } : {}),
  };
  const seekerWhere: Prisma.MemberWhereInput = { ...memberWhere, role: { in: [...SEEKER_ROLES] } };

  const [jobs, applications, members, skills, alerts, markets, projects, investors, intros, opportunities, trainings, cities, countries] =
    await Promise.all([
      db.job.findMany({
        where: jobWhere,
        take: 5000,
        select: {
          title: true,
          sector: true,
          city: true,
          countryCode: true,
          contractType: true,
          requiredSkills: true,
          educationLevel: true,
          openings: true,
          status: true,
          createdAt: true,
        },
      }),
      db.application.findMany({
        where: { jobs: { is: jobWhere }, members: { is: { deletionRequestedAt: null } } },
        take: 20_000,
        select: {
          memberId: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          jobs: { select: { countryCode: true, sector: true } },
          members: { select: { educationLevel: true } },
        },
      }),
      db.member.findMany({
        where: memberWhere,
        take: 20_000,
        select: {
          id: true,
          role: true,
          countryCode: true,
          domain: true,
          educationLevel: true,
          availability: true,
          jobType: true,
          cvValidatedAt: true,
          createdAt: true,
        },
      }),
      db.skill.findMany({
        where: { members: { is: seekerWhere } },
        take: 50_000,
        select: { memberId: true, name: true, members: { select: { countryCode: true } } },
      }),
      db.jobAlert.findMany({
        where: { keyword: { not: "" }, member: { is: seekerWhere } },
        take: 20_000,
        select: { memberId: true, keyword: true, member: { select: { countryCode: true } } },
      }),
      db.market.findMany({
        where: { hiddenAt: null, ...country, ...(sector ? { sector } : {}) },
        take: 5000,
        select: {
          sector: true,
          city: true,
          countryCode: true,
          status: true,
          createdAt: true,
          awardedAt: true,
          _count: { select: { bids: true } },
        },
      }),
      db.investProject.findMany({
        where: { validatedAt: { not: null }, ...country, ...(sector ? { sector } : {}) },
        take: 5000,
        select: {
          sector: true,
          city: true,
          countryCode: true,
          stage: true,
          needType: true,
          needAmount: true,
          currency: true,
          status: true,
          createdAt: true,
        },
      }),
      db.investorProfile.findMany({
        where: { validatedAt: { not: null }, ...country },
        take: 5000,
        select: { kind: true, countryCode: true },
      }),
      db.investIntro.findMany({
        where: { project: { is: { validatedAt: { not: null }, ...country } } },
        take: 10_000,
        select: { status: true, createdAt: true },
      }),
      db.opportunity.findMany({ where: { validatedAt: { not: null } }, take: 500, select: { location: true, validUntil: true } }),
      db.managerTraining.findMany({ where: { validatedAt: { not: null } }, take: 500, select: { location: true, validUntil: true } }),
      db.city.findMany({ where: country, select: { name: true, countryCode: true } }),
      db.country.findMany({ orderBy: { name: "asc" }, select: { code: true, name: true } }),
    ]);

  return {
    jobs,
    applications: applications.map((row) => ({
      memberId: row.memberId,
      status: row.status,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      jobCountry: row.jobs.countryCode,
      jobSector: row.jobs.sector,
      educationLevel: row.members.educationLevel,
    })),
    members,
    skills: skills.map((row) => ({ memberId: row.memberId, name: row.name, countryCode: row.members.countryCode })),
    alerts: alerts.map((row) => ({ memberId: row.memberId, keyword: row.keyword, countryCode: row.member.countryCode })),
    markets: markets.map((row) => ({
      sector: row.sector,
      city: row.city,
      countryCode: row.countryCode,
      status: row.status,
      createdAt: row.createdAt,
      awardedAt: row.awardedAt,
      bids: row._count.bids,
    })),
    projects,
    investors,
    intros,
    opportunities,
    trainings,
    cities,
    countries,
  };
}

/** Restreint un jeu de données à un pays (utilisé par les rapports, qui chargent tous les pays d'un coup). */
function subset(ds: Dataset, country: string): Dataset {
  if (!country) return ds;
  const keep = <T extends { countryCode: string }>(rows: T[]) => rows.filter((row) => row.countryCode === country);
  return {
    ...ds,
    jobs: keep(ds.jobs),
    applications: ds.applications.filter((row) => row.jobCountry === country),
    members: keep(ds.members),
    skills: keep(ds.skills),
    alerts: keep(ds.alerts),
    markets: keep(ds.markets),
    projects: keep(ds.projects),
    investors: keep(ds.investors),
    cities: keep(ds.cities),
  };
}

/* ------------------------------------------------------------------ */
/* Outils de regroupement                                              */
/* ------------------------------------------------------------------ */

type Bucket<T> = { key: string; label: string; items: T[] };

/** Regroupe par clé normalisée ; le libellé affiché est la variante la plus fréquente. */
function bucketize<T>(items: T[], keyLabel: (item: T) => [string, string] | null): Bucket<T>[] {
  const map = new Map<string, { items: T[]; variants: Map<string, number> }>();
  for (const item of items) {
    const pair = keyLabel(item);
    if (!pair || !pair[0]) continue;
    const [key, label] = pair;
    const entry = map.get(key) ?? { items: [] as T[], variants: new Map<string, number>() };
    entry.items.push(item);
    entry.variants.set(label, (entry.variants.get(label) ?? 0) + 1);
    map.set(key, entry);
  }
  return [...map].map(([key, entry]) => ({
    key,
    label: [...entry.variants].sort((a, b) => b[1] - a[1])[0][0],
    items: entry.items,
  }));
}

function distinct<T>(values: T[]) {
  return new Set(values).size;
}

function canonicalSector(raw: string | null | undefined): string | null {
  const key = norm(raw ?? "");
  if (!key) return null;
  const hit = SECTORS.find((sector) => {
    const candidate = norm(sector);
    return candidate === key || (key.length >= 3 && (candidate.includes(key) || key.includes(candidate)));
  });
  return hit ?? capitalize(raw!.trim());
}

function placeKey(value: string | null | undefined): [string, string] | null {
  const first = (value ?? "").split(",")[0].trim();
  // Les lieux sont saisis librement : on écarte les URL, e-mails et textes trop longs pour être une ville.
  if (!first || first.length > 40 || /https?:|www\.|@|\.(?:com|ci|org|net)\b/i.test(first)) return null;
  const key = norm(first);
  return key ? [key, capitalize(first)] : null;
}

function jobKey(title: string): [string, string] | null {
  const key = norm(title)
    .replace(/\b(h f|f h|junior|senior|confirme|confirmee|debutant|debutante)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!key) return null;
  const label = title
    .replace(/\(?\b[hf]\s*\/\s*[hf]\b\)?/gi, "")
    .replace(/\b(junior|senior|confirmé|confirmée|débutant|débutante)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  return [key, capitalize(label || title)];
}

function skillTokens(text: string | null): Array<[string, string]> {
  if (!text) return [];
  const seen = new Map<string, string>();
  for (const part of text.split(/[,;\n/•|]+/)) {
    const label = part.trim().replace(/\s+/g, " ");
    const key = norm(label);
    if (key.length >= 2 && key.length <= 40 && !seen.has(key)) seen.set(key, label);
  }
  return [...seen];
}

function median(values: number[]) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

/* ------------------------------------------------------------------ */
/* Briques d'analyse                                                   */
/* ------------------------------------------------------------------ */

export type RankRow = { label: string; count: number; extra?: string };

function rankJobs(jobs: JobRow[], limit: number) {
  return bucketize(jobs, (job) => jobKey(job.title))
    .map((bucket) => ({
      label: bucket.label,
      offers: bucket.items.length,
      openings: bucket.items.reduce((sum, job) => sum + job.openings, 0),
    }))
    .sort((a, b) => b.openings - a.openings || b.offers - a.offers)
    .slice(0, limit);
}

function demandedSkills(jobs: JobRow[]) {
  const flat = jobs.flatMap((job) => skillTokens(job.requiredSkills).map(([key, label]) => ({ key, label })));
  return bucketize(flat, (item) => [item.key, item.label]);
}

export type TensionRow = {
  label: string;
  offers: number;
  /** null = effectif inférieur au seuil d'anonymat */
  profiles: number | null;
  level: TensionLevel;
};

function tensionLevel(offers: number, profiles: number): TensionLevel {
  if (profiles < MIN_GROUP) return "forte";
  const ratio = offers / profiles;
  if (ratio >= 0.5) return "forte";
  if (ratio >= 0.2) return "moyenne";
  return "faible";
}

function skillTension(jobs: JobRow[], skills: Dataset["skills"], limit: number): TensionRow[] {
  const supply = new Map<string, Set<string>>();
  for (const skill of skills) {
    const key = norm(skill.name);
    if (!key) continue;
    const set = supply.get(key) ?? new Set<string>();
    set.add(skill.memberId);
    supply.set(key, set);
  }
  const rank = { forte: 0, moyenne: 1, faible: 2 } as const;
  return demandedSkills(jobs)
    .map((bucket) => {
      const offers = bucket.items.length;
      const profiles = supply.get(bucket.key)?.size ?? 0;
      return { label: capitalize(bucket.label), offers, profiles, level: tensionLevel(offers, profiles) };
    })
    .sort((a, b) => rank[a.level] - rank[b.level] || b.offers - a.offers || a.profiles - b.profiles)
    .slice(0, limit)
    .map((row) => ({ ...row, profiles: maskCount(row.profiles) }));
}

type GroupedRow = { label: string; count: number };

function countByLabel<T>(items: T[], pick: (item: T) => string | null | undefined): GroupedRow[] {
  return bucketize(items, (item) => {
    const raw = pick(item)?.trim();
    return raw ? [norm(raw), raw] : null;
  }).map((bucket) => ({ label: bucket.label, count: bucket.items.length }));
}

function personGroups<T extends { memberId?: string; id?: string }>(items: T[], pick: (item: T) => string | null | undefined) {
  const rows = bucketize(items, (item) => {
    const raw = pick(item)?.trim();
    return raw ? [norm(raw), raw] : null;
  }).map((bucket) => ({
    label: capitalize(bucket.label),
    count: distinct(bucket.items.map((item) => item.memberId ?? item.id)),
  }));
  return maskGroups(rows);
}

/* ------------------------------------------------------------------ */
/* Vue d'ensemble                                                      */
/* ------------------------------------------------------------------ */

export type Kpi = { id: string; label: string; value: number | null; previous: number | null; delta: number | null; hint: string };

export type SectorRow = {
  label: string;
  score: number;
  jobs: number;
  openings: number;
  markets: number;
  projects: number;
  delta: number | null;
  rising: boolean;
};

export type GeoRow = {
  label: string;
  jobs: number;
  markets: number;
  projects: number;
  opportunities: number;
  trainings: number;
  total: number;
};

export type Overview = {
  filters: Filters;
  rangeLabel: string;
  countries: Array<{ code: string; name: string }>;
  kpis: Kpi[];
  jobs: {
    top: Array<{ label: string; offers: number; openings: number }>;
    totalOffers: number;
    totalOpenings: number;
    distinctTitles: number;
    seekerSearches: { rows: GroupedRow[]; other: number; hidden: boolean };
  };
  tension: TensionRow[];
  market: {
    offersTotal: number;
    openingsTotal: number;
    byContract: GroupedRow[];
    byEducation: GroupedRow[];
    seekers: number | null;
    seekerAvailability: { rows: GroupedRow[]; other: number; hidden: boolean };
    seekerEducation: { rows: GroupedRow[]; other: number; hidden: boolean };
    seekersPerOpening: number | null;
    applicationsPerOffer: number | null;
    months: Array<{ label: string; offers: number; applications: number | null }>;
  };
  geo: { rows: GeoRow[]; max: number };
  sectors: SectorRow[];
  insertion: {
    applications: number | null;
    applicants: number | null;
    interviewRate: number | null;
    retainedRate: number | null;
    hires: number | null;
    delayDays: number | null;
    verifiedProfiles: number | null;
    byEducation: Array<{ label: string; applicants: number; rate: number }>;
    hiddenEducation: boolean;
  };
  entrepreneurship: {
    projects: number;
    open: number;
    partnerships: number;
    byStage: GroupedRow[];
    byNeed: GroupedRow[];
    bySector: GroupedRow[];
    medianNeed: number | null;
    investors: { rows: GroupedRow[]; other: number; hidden: boolean };
    funnel: Array<{ label: string; count: number | null }>;
    marketsPublished: number;
    marketsAwarded: number;
    awardRate: number | null;
    bidsPerMarket: number | null;
    entrepreneurs: number | null;
  };
};

export async function getOverview(filters: Filters): Promise<Overview> {
  const ds = await loadDataset(filters);
  return buildOverview(ds, filters);
}

function buildOverview(ds: Dataset, filters: Filters): Overview {
  const now = new Date();
  const win = windowOf(filters.range, now);
  const inWin = (date: Date) => within(date, win.from, win.to);
  const inPrev = (date: Date) => (win.prevFrom && win.from ? within(date, win.prevFrom, win.from) : false);
  const hasPrev = win.from !== null;

  const jobsNow = ds.jobs.filter((job) => inWin(job.createdAt));
  const jobsPrev = ds.jobs.filter((job) => inPrev(job.createdAt));
  const appsNow = ds.applications.filter((app) => inWin(app.createdAt));
  const appsPrev = ds.applications.filter((app) => inPrev(app.createdAt));
  const hiresOf = (apps: AppRow[]) => apps.filter((app) => app.status === "recrutement_confirme").length;
  const openingsOf = (jobs: JobRow[]) => jobs.reduce((sum, job) => sum + job.openings, 0);
  const marketsNow = ds.markets.filter((market) => inWin(market.createdAt));
  const marketsPrev = ds.markets.filter((market) => inPrev(market.createdAt));
  const projectsNow = ds.projects.filter((project) => inWin(project.createdAt));
  const projectsPrev = ds.projects.filter((project) => inPrev(project.createdAt));

  /* Indicateurs clés */
  const kpi = (id: string, label: string, hint: string, value: number | null, previous: number | null): Kpi => ({
    id,
    label,
    hint,
    value,
    previous: hasPrev ? previous : null,
    delta: hasPrev && value !== null && previous !== null ? change(value, previous) : null,
  });
  const kpis: Kpi[] = [
    kpi("offres", "Offres d’emploi publiées", "Sur la période", jobsNow.length, jobsPrev.length),
    kpi("postes", "Postes à pourvoir", "Somme des postes ouverts", openingsOf(jobsNow), openingsOf(jobsPrev)),
    kpi("marches", "Marchés publiés", "Appels d’offres, cotations, commandes", marketsNow.length, marketsPrev.length),
    kpi("projets", "Projets à financer", "Projets validés présentés", projectsNow.length, projectsPrev.length),
    kpi("candidatures", "Candidatures", "Masqué sous 5", maskCount(appsNow.length), maskCount(appsPrev.length)),
    kpi("recrutements", "Recrutements confirmés", "Masqué sous 5", maskCount(hiresOf(appsNow)), maskCount(hiresOf(appsPrev))),
  ];

  /* 1. Métiers recherchés */
  const top = rankJobs(jobsNow, 10);
  const searches = personGroups(
    ds.alerts.map((alert) => ({ memberId: alert.memberId, keyword: alert.keyword })),
    (alert) => alert.keyword,
  );

  /* 3. Offres et demandes */
  const seekers = ds.members.filter((member) => (SEEKER_ROLES as readonly string[]).includes(member.role));
  const seekerCount = maskCount(seekers.length);
  const openingsNow = openingsOf(jobsNow);
  const openJobs = ds.jobs.filter((job) => job.status === "publiee");
  const stockOpenings = openingsOf(openJobs);
  const monthsList = Array.from({ length: 6 }, (_, index) => {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - index), 1));
    const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
    return { start, end, label: MONTHS_SHORT[start.getUTCMonth()] };
  });
  const months = monthsList.map((month) => {
    const offers = ds.jobs.filter((job) => job.createdAt >= month.start && job.createdAt < month.end).length;
    const apps = ds.applications.filter((app) => app.createdAt >= month.start && app.createdAt < month.end).length;
    return { label: month.label, offers, applications: maskCount(apps) };
  });
  const market = {
    offersTotal: jobsNow.length,
    openingsTotal: openingsNow,
    byContract: countByLabel(jobsNow, (job) => job.contractType).sort((a, b) => b.count - a.count),
    byEducation: countByLabel(jobsNow, (job) => job.educationLevel)
      .sort((a, b) => b.count - a.count)
      .slice(0, 8),
    seekers: seekerCount,
    seekerAvailability: personGroups(seekers, (member) => member.availability),
    seekerEducation: personGroups(seekers, (member) => member.educationLevel),
    seekersPerOpening: seekerCount !== null && stockOpenings > 0 ? Math.round((seekers.length / stockOpenings) * 10) / 10 : null,
    applicationsPerOffer:
      maskCount(appsNow.length) !== null && jobsNow.length > 0 ? Math.round((appsNow.length / jobsNow.length) * 10) / 10 : null,
    months,
  };

  /* 4. Cartographie des opportunités économiques (stock actuel) */
  const known = new Set<string>();
  const addKnown = (value: string | null) => {
    const pair = placeKey(value);
    if (pair) known.add(pair[0]);
  };
  ds.cities.forEach((city) => addKnown(city.name));
  openJobs.forEach((job) => addKnown(job.city));
  ds.markets.forEach((row) => addKnown(row.city));
  ds.projects.forEach((row) => addKnown(row.city));
  // Opportunités et formations n'ont qu'un lieu en texte libre : on ne les rattache qu'à une ville connue.
  const placeInScope = (location: string | null) => {
    const pair = placeKey(location);
    return pair !== null && known.has(pair[0]);
  };
  type GeoItem = { kind: keyof Omit<GeoRow, "label" | "total">; place: [string, string] | null };
  const geoItems: GeoItem[] = [
    ...openJobs.map((job) => ({ kind: "jobs" as const, place: placeKey(job.city) })),
    ...ds.markets.filter((row) => row.status === "ouvert").map((row) => ({ kind: "markets" as const, place: placeKey(row.city) })),
    ...ds.projects.filter((row) => row.status === "ouvert").map((row) => ({ kind: "projects" as const, place: placeKey(row.city) })),
    ...ds.opportunities
      .filter((row) => row.validUntil >= now && placeInScope(row.location))
      .map((row) => ({ kind: "opportunities" as const, place: placeKey(row.location) })),
    ...ds.trainings
      .filter((row) => row.validUntil >= now && placeInScope(row.location))
      .map((row) => ({ kind: "trainings" as const, place: placeKey(row.location) })),
  ];
  const geoRows: GeoRow[] = bucketize(geoItems, (item) => item.place)
    .map((bucket) => {
      const row: GeoRow = { label: bucket.label, jobs: 0, markets: 0, projects: 0, opportunities: 0, trainings: 0, total: bucket.items.length };
      for (const item of bucket.items) row[item.kind] += 1;
      return row;
    })
    .sort((a, b) => b.total - a.total)
    .slice(0, 12);
  const geoMax = Math.max(1, ...geoRows.flatMap((row) => [row.jobs, row.markets, row.projects, row.opportunities, row.trainings]));

  /* 5. Secteurs porteurs */
  const sectorScore = (jobs: JobRow[], markets: MarketRow[], projects: ProjectRow[]) => jobs.length + 2 * markets.length + 2 * projects.length;
  const sectorItems = [
    ...ds.jobs.map((row) => ({ type: "job" as const, row, sector: canonicalSector(row.sector) })),
    ...ds.markets.map((row) => ({ type: "market" as const, row, sector: canonicalSector(row.sector) })),
    ...ds.projects.map((row) => ({ type: "project" as const, row, sector: canonicalSector(row.sector) })),
  ];
  const sectorRows: SectorRow[] = bucketize(sectorItems, (item) => (item.sector ? [norm(item.sector), item.sector] : null))
    .map((bucket) => {
      const pick = <K extends "job" | "market" | "project">(type: K, test: (date: Date) => boolean) =>
        bucket.items.filter((item) => item.type === type && test(item.row.createdAt)).map((item) => item.row);
      const jobs = pick("job", inWin) as JobRow[];
      const markets = pick("market", inWin) as MarketRow[];
      const projects = pick("project", inWin) as ProjectRow[];
      const score = sectorScore(jobs, markets, projects);
      const prevScore = sectorScore(pick("job", inPrev) as JobRow[], pick("market", inPrev) as MarketRow[], pick("project", inPrev) as ProjectRow[]);
      const delta = hasPrev ? change(score, prevScore) : null;
      return { label: bucket.label, score, jobs: jobs.length, openings: openingsOf(jobs), markets: markets.length, projects: projects.length, delta, rising: false };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
  const sectorTotal = sectorRows.reduce((sum, row) => sum + row.score, 0);
  sectorRows.forEach((row, index) => {
    row.rising = index < 3 && sectorTotal > 0 && row.score >= 2 && (row.delta === null || row.delta >= 0);
  });

  /* 6. Insertion professionnelle */
  const applicants = distinct(appsNow.map((app) => app.memberId));
  const showRates = applicants >= MIN_GROUP;
  const hires = appsNow.filter((app) => app.status === "recrutement_confirme");
  const delays = hires.map((app) => (app.updatedAt.getTime() - app.createdAt.getTime()) / 86_400_000);
  const eduBuckets = bucketize(appsNow, (app) => (app.educationLevel?.trim() ? [norm(app.educationLevel), app.educationLevel.trim()] : null));
  const eduRows = eduBuckets
    .map((bucket) => ({
      label: bucket.label,
      applicants: distinct(bucket.items.map((item) => item.memberId)),
      rate: pct(bucket.items.filter((item) => POSITIVE_STATUSES.includes(item.status)).length, bucket.items.length),
    }))
    .sort((a, b) => b.applicants - a.applicants);
  const insertion = {
    applications: maskCount(appsNow.length),
    applicants: maskCount(applicants),
    interviewRate: showRates ? pct(appsNow.filter((app) => INTERVIEW_STATUSES.includes(app.status)).length, appsNow.length) : null,
    retainedRate: showRates ? pct(appsNow.filter((app) => POSITIVE_STATUSES.includes(app.status)).length, appsNow.length) : null,
    hires: maskCount(hires.length),
    delayDays: hires.length >= MIN_GROUP ? Math.round(delays.reduce((sum, value) => sum + value, 0) / delays.length) : null,
    verifiedProfiles: seekerCount !== null ? pct(seekers.filter((member) => member.cvValidatedAt).length, seekers.length) : null,
    byEducation: eduRows.filter((row) => row.applicants >= MIN_GROUP).slice(0, 6),
    hiddenEducation: eduRows.some((row) => row.applicants < MIN_GROUP),
  };

  /* 7. Projets entrepreneuriaux */
  const labelOf = <T extends Record<string, string>>(map: T, key: string) => (map as Record<string, string>)[key] ?? key;
  const introsNow = ds.intros.filter((intro) => inWin(intro.createdAt));
  const funnelKeys: Array<[string, string]> = [
    ["demandee", "Demandes de mise en relation"],
    ["en_discussion", "Discussions en cours"],
    ["conclu", "Partenariats conclus"],
  ];
  const xof = projectsNow.filter((project) => project.currency === "XOF" && project.needAmount).map((project) => project.needAmount as number);
  const awarded = marketsNow.filter((row) => row.status === "attribue" || row.awardedAt).length;
  const entrepreneurs = ds.members.filter((member) => member.role === "entreprise").length;
  const entrepreneurship = {
    projects: projectsNow.length,
    open: ds.projects.filter((project) => project.status === "ouvert").length,
    partnerships: ds.projects.filter((project) => project.status === "partenariat").length,
    byStage: countByLabel(projectsNow, (project) => labelOf(STAGE_LABELS, project.stage)).sort((a, b) => b.count - a.count),
    byNeed: countByLabel(projectsNow, (project) => labelOf(NEED_LABELS, project.needType)).sort((a, b) => b.count - a.count),
    bySector: countByLabel(projectsNow, (project) => canonicalSector(project.sector))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    medianNeed: xof.length >= 3 ? median(xof) : null,
    investors: maskGroups(countByLabel(ds.investors, (investor) => labelOf(INVESTOR_KIND_LABELS, investor.kind))),
    funnel: funnelKeys.map(([status, label]) => ({
      label,
      count: maskCount(introsNow.filter((intro) => intro.status === status).length),
    })),
    marketsPublished: marketsNow.length,
    marketsAwarded: awarded,
    awardRate: marketsNow.length >= MIN_GROUP ? pct(awarded, marketsNow.length) : null,
    bidsPerMarket:
      marketsNow.length >= MIN_GROUP ? Math.round((marketsNow.reduce((sum, row) => sum + row.bids, 0) / marketsNow.length) * 10) / 10 : null,
    entrepreneurs: maskCount(entrepreneurs),
  };

  return {
    filters,
    rangeLabel: RANGE_LABELS[filters.range],
    countries: ds.countries,
    kpis,
    jobs: {
      top,
      totalOffers: jobsNow.length,
      totalOpenings: openingsNow,
      distinctTitles: bucketize(jobsNow, (job) => jobKey(job.title)).length,
      seekerSearches: searches,
    },
    tension: skillTension(jobsNow, ds.skills, 12),
    market,
    geo: { rows: geoRows, max: geoMax },
    sectors: sectorRows,
    insertion,
    entrepreneurship,
  };
}

/* ------------------------------------------------------------------ */
/* Rapports périodiques par pays et par secteur                        */
/* ------------------------------------------------------------------ */

export type Indicators = {
  offers: number;
  openings: number;
  applications: number | null;
  hires: number | null;
  markets: number;
  projects: number;
  newMembers: number | null;
};

function indicators(ds: Dataset, from: Date, to: Date): Indicators {
  const jobs = ds.jobs.filter((job) => within(job.createdAt, from, to));
  const apps = ds.applications.filter((app) => within(app.createdAt, from, to));
  return {
    offers: jobs.length,
    openings: jobs.reduce((sum, job) => sum + job.openings, 0),
    applications: maskCount(apps.length),
    hires: maskCount(apps.filter((app) => app.status === "recrutement_confirme").length),
    markets: ds.markets.filter((market) => within(market.createdAt, from, to)).length,
    projects: ds.projects.filter((project) => within(project.createdAt, from, to)).length,
    newMembers: maskCount(ds.members.filter((member) => within(member.createdAt, from, to)).length),
  };
}

export type Report = {
  period: Period;
  year: number;
  country: string;
  countryName: string;
  sector: string;
  generatedAt: Date;
  countries: Array<{ code: string; name: string }>;
  current: Indicators;
  previous: Indicators;
  topJobs: Array<{ label: string; offers: number; openings: number }>;
  tension: TensionRow[];
  byCountry: Array<{ code: string; name: string } & Indicators>;
  bySector: Array<{ label: string } & Indicators>;
};

export const REPORT_FIELDS: Array<[keyof Indicators, string]> = [
  ["offers", "Offres d’emploi publiées"],
  ["openings", "Postes à pourvoir"],
  ["applications", "Candidatures"],
  ["hires", "Recrutements confirmés"],
  ["markets", "Marchés publiés"],
  ["projects", "Projets à financer"],
  ["newMembers", "Nouveaux membres"],
];

export function parseReportParams(sp: Record<string, string | string[] | undefined>) {
  const thisYear = new Date().getUTCFullYear();
  const year = Number(one(sp.annee));
  return {
    year: Number.isInteger(year) && year >= 2024 && year <= thisYear + 1 ? year : thisYear,
    periodKey: one(sp.periode) || "annee",
    country: /^[A-Za-z]{2}$/.test(one(sp.pays)) ? one(sp.pays).toUpperCase() : "",
    sector: one(sp.secteur).slice(0, 60),
    demo: one(sp.demo) === "1",
  };
}

export async function buildReport(params: ReturnType<typeof parseReportParams>): Promise<Report> {
  const period = resolvePeriod(params.year, params.periodKey);
  const all = await loadDataset({ country: "", sector: params.sector, demo: params.demo });
  const scoped = subset(all, params.country);

  const jobsInPeriod = scoped.jobs.filter((job) => within(job.createdAt, period.from, period.to));

  const byCountry = all.countries
    .map((country) => ({ code: country.code, name: country.name, ...indicators(subset(all, country.code), period.from, period.to) }))
    .filter((row) => row.offers + row.markets + row.projects + (row.applications ?? 0) > 0);

  const sectorBuckets = bucketize(
    [
      ...scoped.jobs.map((row) => ({ type: "job" as const, row, sector: canonicalSector(row.sector) })),
      ...scoped.markets.map((row) => ({ type: "market" as const, row, sector: canonicalSector(row.sector) })),
      ...scoped.projects.map((row) => ({ type: "project" as const, row, sector: canonicalSector(row.sector) })),
    ],
    (item) => (item.sector ? [norm(item.sector), item.sector] : null),
  );
  const bySector = sectorBuckets
    .map((bucket) => {
      const jobs = bucket.items.filter((item) => item.type === "job" && within(item.row.createdAt, period.from, period.to)).map((item) => item.row as JobRow);
      const markets = bucket.items.filter((item) => item.type === "market" && within(item.row.createdAt, period.from, period.to)).length;
      const projects = bucket.items.filter((item) => item.type === "project" && within(item.row.createdAt, period.from, period.to)).length;
      const apps = scoped.applications.filter(
        (app) => canonicalSector(app.jobSector) === bucket.label && within(app.createdAt, period.from, period.to),
      );
      return {
        label: bucket.label,
        offers: jobs.length,
        openings: jobs.reduce((sum, job) => sum + job.openings, 0),
        applications: maskCount(apps.length),
        hires: maskCount(apps.filter((app) => app.status === "recrutement_confirme").length),
        markets,
        projects,
        newMembers: null,
      } satisfies { label: string } & Indicators;
    })
    .filter((row) => row.offers + row.markets + row.projects > 0)
    .sort((a, b) => b.offers + b.markets + b.projects - (a.offers + a.markets + a.projects));

  return {
    period,
    year: params.year,
    country: params.country,
    countryName: all.countries.find((country) => country.code === params.country)?.name ?? "Tous les pays",
    sector: params.sector,
    generatedAt: new Date(),
    countries: all.countries,
    current: indicators(scoped, period.from, period.to),
    previous: indicators(scoped, period.prevFrom, period.prevTo),
    topJobs: rankJobs(jobsInPeriod, 5),
    tension: skillTension(jobsInPeriod, scoped.skills, 6),
    byCountry,
    bySector,
  };
}

export function reportToCsv(report: Report) {
  const cell = (value: string | number | null) => (value === null ? `< ${MIN_GROUP}` : String(value));
  const quote = (raw: string) => {
    // Neutralise les formules de tableur (=, +, @, - suivi de texte) issues de libellés saisis par les membres.
    const text = /^[=+@]|^-(?!\d+$)/.test(raw) ? `'${raw}` : raw;
    return /[",;\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const lines: string[][] = [
    ["Rapport NOÉ INTELLIGENCE", report.period.label],
    ["Pays", report.countryName],
    ["Secteur", report.sector || "Tous"],
    ["Note", `Données agrégées et anonymisées ; valeurs inférieures à ${MIN_GROUP} masquées`],
    [],
    ["Indicateur", report.period.label, report.period.prevLabel, "Variation %"],
    ...REPORT_FIELDS.map(([key, label]) => {
      const now = report.current[key];
      const before = report.previous[key];
      const delta = now !== null && before !== null ? change(now, before) : null;
      return [label, cell(now), cell(before), delta === null ? "" : String(delta)];
    }),
    [],
    ["Par pays", ...REPORT_FIELDS.map(([, label]) => label)],
    ...report.byCountry.map((row) => [row.name, ...REPORT_FIELDS.map(([key]) => cell(row[key]))]),
    [],
    ["Par secteur", ...REPORT_FIELDS.map(([, label]) => label)],
    ...report.bySector.map((row) => [row.label, ...REPORT_FIELDS.map(([key]) => cell(row[key]))]),
  ];
  return `\uFEFF${lines.map((line) => line.map(quote).join(";")).join("\r\n")}\r\n`;
}

/* ------------------------------------------------------------------ */
/* Tableau de bord décisionnel (managers)                              */
/* ------------------------------------------------------------------ */

export type Alert = { tone: "red" | "gold" | "green"; text: string; href: string };

export type BoardExtras = {
  queues: Array<{ label: string; count: number; href: string }>;
  roles: { rows: GroupedRow[]; other: number; hidden: boolean };
  quality: Array<{ label: string; value: number | null }>;
};

export async function getBoardExtras(): Promise<BoardExtras> {
  await connection();
  const base: Prisma.MemberWhereInput = { approvalStatus: "approved", deletionRequestedAt: null };
  const [opportunities, trainings, exams, posts, online, listings, projects, investors, pendingMembers, pendingCompanies, roles, members, withDomain, withCity, withSkills, jobs, jobsWithSector, jobsWithSkills] =
    await Promise.all([
      db.opportunity.count({ where: { validatedAt: null } }),
      db.managerTraining.count({ where: { validatedAt: null } }),
      db.managerExamConcours.count({ where: { validatedAt: null } }),
      db.managerEmploymentPost.count({ where: { validatedAt: null } }),
      db.managerOnlineEmploymentPost.count({ where: { validatedAt: null } }),
      db.managerCompanyListing.count({ where: { validatedAt: null } }),
      db.investProject.count({ where: { validatedAt: null } }),
      db.investorProfile.count({ where: { validatedAt: null } }),
      db.member.count({ where: { approvalStatus: "pending" } }),
      db.company.count({ where: { verification: "en_attente" } }),
      db.member.groupBy({ by: ["role"], where: base, _count: { _all: true } }),
      db.member.count({ where: base }),
      db.member.count({ where: { ...base, domain: { not: null } } }),
      db.member.count({ where: { ...base, city: { not: null } } }),
      db.member.count({ where: { ...base, skills: { some: {} } } }),
      db.job.count({ where: { status: "publiee", isDemo: false } }),
      db.job.count({ where: { status: "publiee", isDemo: false, sector: { not: null } } }),
      db.job.count({ where: { status: "publiee", isDemo: false, requiredSkills: { not: null } } }),
    ]);
  const queues = [
    { label: "Comptes à valider", count: pendingMembers, href: "/manager/talent" },
    { label: "Entreprises à vérifier", count: pendingCompanies, href: "/manager/entreprises" },
    { label: "Opportunités à valider", count: opportunities, href: "/manager/opportunites" },
    { label: "Formations à valider", count: trainings, href: "/manager/formation" },
    { label: "Examens et concours à valider", count: exams, href: "/manager/examen-concours" },
    { label: "Emplois et stages à valider", count: posts, href: "/manager/emplois-stages" },
    { label: "Emplois en ligne à valider", count: online, href: "/manager/emploi-ligne" },
    { label: "Entreprises listées à valider", count: listings, href: "/manager/entreprises" },
    { label: "Projets Invest à valider", count: projects, href: "/manager/invest" },
    { label: "Fiches investisseur à valider", count: investors, href: "/manager/invest" },
  ];
  return {
    queues,
    roles: maskGroups(roles.map((row) => ({ label: row.role, count: row._count._all }))),
    quality: [
      { label: "Profils avec domaine renseigné", value: members >= MIN_GROUP ? pct(withDomain, members) : null },
      { label: "Profils avec ville renseignée", value: members >= MIN_GROUP ? pct(withCity, members) : null },
      { label: "Profils avec compétences", value: members >= MIN_GROUP ? pct(withSkills, members) : null },
      { label: "Offres avec secteur", value: jobs > 0 ? pct(jobsWithSector, jobs) : null },
      { label: "Offres avec compétences requises", value: jobs > 0 ? pct(jobsWithSkills, jobs) : null },
    ],
  };
}

export function buildAlerts(overview: Overview, extras: BoardExtras): Alert[] {
  const alerts: Alert[] = [];
  // Une tension n'est signalée que si l'effectif de profils est connu (≥ seuil) : sinon on manque surtout de données.
  const strong = overview.tension.filter((row) => row.level === "forte" && row.profiles !== null);
  if (strong.length > 0) {
    alerts.push({
      tone: "red",
      text: `${strong.length} compétence${strong.length > 1 ? "s" : ""} en forte tension, dont ${strong
        .slice(0, 3)
        .map((row) => row.label)
        .join(", ")}.`,
      href: "/intelligence#tensions",
    });
  }
  const falling = overview.sectors.filter((row) => row.delta !== null && row.delta <= -30);
  for (const row of falling.slice(0, 2)) {
    alerts.push({ tone: "gold", text: `Le secteur ${row.label} recule de ${Math.abs(row.delta as number)} % sur la période.`, href: "/intelligence#secteurs" });
  }
  const rising = overview.sectors.find((row) => row.rising && row.delta !== null && row.delta >= 30);
  if (rising) {
    alerts.push({ tone: "green", text: `Le secteur ${rising.label} progresse de ${rising.delta} % sur la période.`, href: "/intelligence#secteurs" });
  }
  const backlog = extras.queues.reduce((sum, queue) => sum + queue.count, 0);
  if (backlog >= 10) {
    alerts.push({ tone: "gold", text: `${backlog} éléments attendent une validation manager.`, href: "#validations" });
  }
  const { interviewRate, retainedRate } = overview.insertion;
  if (retainedRate !== null && retainedRate < 10) {
    alerts.push({ tone: "red", text: `Seules ${retainedRate} % des candidatures sont retenues : l’insertion est à surveiller.`, href: "/intelligence#insertion" });
  } else if (interviewRate !== null && interviewRate >= 30) {
    alerts.push({ tone: "green", text: `${interviewRate} % des candidatures aboutissent à un entretien.`, href: "/intelligence#insertion" });
  }
  const weakQuality = extras.quality.filter((row) => row.value !== null && row.value < 50);
  if (weakQuality.length > 0) {
    alerts.push({
      tone: "gold",
      text: `Qualité des données à améliorer : ${weakQuality.map((row) => row.label.toLowerCase()).join(", ")}.`,
      href: "#qualite",
    });
  }
  return alerts;
}

/* ------------------------------------------------------------------ */
/* Aperçu pour la page d'accueil (aucune donnée personnelle)            */
/* ------------------------------------------------------------------ */

export type Highlights = {
  offers: number;
  openings: number;
  sectors: number;
  topJobs: string[];
  topSectors: string[];
};

export async function intelligenceHighlights(): Promise<Highlights[]> {
  await connection();
  const jobs = await db.job.findMany({
    where: { status: "publiee", isDemo: false },
    take: 3000,
    select: { title: true, sector: true, openings: true, createdAt: true },
  });
  if (jobs.length === 0) return [];
  const rows: JobRow[] = jobs.map((job) => ({
    ...job,
    city: null,
    countryCode: "",
    contractType: "",
    requiredSkills: null,
    educationLevel: null,
    status: "publiee",
  }));
  const sectors = bucketize(rows, (job) => {
    const sector = canonicalSector(job.sector);
    return sector ? [norm(sector), sector] : null;
  }).sort((a, b) => b.items.length - a.items.length);
  return [
    {
      offers: rows.length,
      openings: rows.reduce((sum, job) => sum + job.openings, 0),
      sectors: sectors.length,
      topJobs: rankJobs(rows, 3).map((row) => row.label),
      topSectors: sectors.slice(0, 3).map((bucket) => bucket.label),
    },
  ];
}
