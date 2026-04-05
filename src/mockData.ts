import type { Athlete, Competition } from "@/types";

export const athlete: Athlete = {
  id: "leo-ironside",
  name: "Leonardo Rodrigues",
  nickname: "Ironside",
  weight: 95,
  category: 100,
  rawMax: 190,
  rawGoal: 210,
  equippedMax: 280,
  equippedGoal: 300,
  achievements: [
    { label: "Campeão Mundial GPC Brasil", icon: "trophy" },
    { label: "Recordista Brasileiro F8 — 280kg", icon: "crown" },
    { label: "Múltiplas Medalhas Internacionais", icon: "medal" },
  ],
};

export const competitions: Competition[] = [
  {
    id: 1,
    name: "Arnold Classic Brasil",
    date: "2025-04-26",
    modality: "RAW",
    goal: 210,
    location: "São Paulo, Brasil",
    status: "upcoming",
    currentEstimate: 205,
  },
  {
    id: 2,
    name: "Olympia Brasil 2026",
    date: "2026-10-15",
    modality: "EQUIPADO F8",
    goal: 300,
    location: "Rio de Janeiro, Brasil",
    status: "upcoming",
    currentEstimate: 285,
  },
];

export const evolutionData = [
  { week: "S1", raw: 180, equipped: 265 },
  { week: "S2", raw: 182, equipped: 268 },
  { week: "S3", raw: 183, equipped: 270 },
  { week: "S4", raw: 185, equipped: 272 },
  { week: "S5", raw: 186, equipped: 274 },
  { week: "S6", raw: 187, equipped: 276 },
  { week: "S7", raw: 188, equipped: 278 },
  { week: "S8", raw: 190, equipped: 280 },
];

export const biomechHistory = [
  { date: "04/04", score: 82, exercise: "Supino RAW" },
  { date: "01/04", score: 78, exercise: "Supino F8" },
  { date: "28/03", score: 85, exercise: "Supino RAW" },
  { date: "25/03", score: 76, exercise: "Supino F8" },
  { date: "22/03", score: 88, exercise: "Supino RAW" },
  { date: "19/03", score: 72, exercise: "Supino F8" },
];
