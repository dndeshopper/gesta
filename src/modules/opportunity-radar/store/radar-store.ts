"use client";

import type {
  Opportunity,
  OpportunityStatus,
  RadarLearningEvent,
  RadarProfile,
} from "@/modules/opportunity-radar/types";

const PROFILE_KEY = "gesta-radar-profile";
const OPPS_KEY = "gesta-radar-opportunities";
const LEARNING_KEY = "gesta-radar-learning";

const DEFAULT_PROFILE: RadarProfile = {
  profession: null,
  specializations: [],
  idealClientDescription: "",
  bestClients: [],
  onboardingCompleted: false,
  idealProfileSummary: "",
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadRadarProfile(userId: string): RadarProfile {
  return readJson(`${PROFILE_KEY}:${userId}`, DEFAULT_PROFILE);
}

export function saveRadarProfile(userId: string, profile: RadarProfile): void {
  writeJson(`${PROFILE_KEY}:${userId}`, profile);
}

export function loadOpportunities(userId: string): Opportunity[] | null {
  return readJson<Opportunity[] | null>(`${OPPS_KEY}:${userId}`, null);
}

export function saveOpportunities(userId: string, opps: Opportunity[]): void {
  writeJson(`${OPPS_KEY}:${userId}`, opps);
}

export function loadLearningEvents(userId: string): RadarLearningEvent[] {
  return readJson(`${LEARNING_KEY}:${userId}`, []);
}

export function trackLearningEvent(
  userId: string,
  opportunityId: string,
  action: RadarLearningEvent["action"]
): void {
  const events = loadLearningEvents(userId);
  events.push({ opportunityId, action, at: new Date().toISOString() });
  writeJson(`${LEARNING_KEY}:${userId}`, events);
}

export function updateOpportunityStatus(
  userId: string,
  opportunityId: string,
  stato: OpportunityStatus
): Opportunity[] {
  const opps = loadOpportunities(userId) ?? [];
  const next = opps.map((o) =>
    o.id === opportunityId ? { ...o, stato } : o
  );
  saveOpportunities(userId, next);
  return next;
}
