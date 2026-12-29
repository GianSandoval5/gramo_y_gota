export const ratios = [14, 15, 16, 17, 18];
export const times = [150, 180, 210];
export const grinds = ["Media fina", "Media", "Media gruesa"];
export type Recipe = {
  coffee: string;
  dose: number;
  ratio: number;
  seconds: number;
  grind: string;
};
export type Brew = Recipe & {
  id: string;
  date: string;
  stars: number;
  note: string;
};
export type Stage = {
  title: string;
  start: number;
  add: number;
  target: number;
};
export interface Journal {
  list(): Promise<Brew[]>;
  put(brew: Brew): Promise<Brew>;
  remove(id: string): Promise<void>;
}
export function doseOf(raw: string) {
  const value = raw.trim().replace(",", ".");
  if (!/^\d{1,2}(\.\d)?$/.test(value)) return NaN;
  return Number(value);
}
export function checkRecipe(r: Recipe): Recipe {
  if (r.coffee.trim().length < 2 || r.coffee.length > 44)
    throw new Error("Pon un nombre de 2 a 44 caracteres.");
  if (!Number.isInteger(r.dose * 10) || r.dose < 8 || r.dose > 40)
    throw new Error("Usa de 8 a 40 g, con un decimal como máximo.");
  if (
    !ratios.includes(r.ratio) ||
    !times.includes(r.seconds) ||
    !grinds.includes(r.grind)
  )
    throw new Error("Revisa la proporción, el tiempo y la molienda.");
  return { ...r, coffee: r.coffee.trim() };
}
export function validId(id: string) {
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id))
    throw new Error("Identificador inválido.");
  return id;
}
export function checkBrew(b: Brew): Brew {
  validId(b.id);
  if (
    !Number.isFinite(Date.parse(b.date)) ||
    new Date(b.date).toISOString() !== b.date
  )
    throw new Error("Fecha inválida.");
  if (!Number.isInteger(b.stars) || b.stars < 1 || b.stars > 5)
    throw new Error("Elige una valoración de 1 a 5.");
  if (b.note.length > 240)
    throw new Error("La nota admite hasta 240 caracteres.");
  return { ...b, ...checkRecipe(b), note: b.note.trim() };
}
export const water = (r: Recipe) =>
  Math.round((Math.round(r.dose * 10) * r.ratio) / 10);
export function plan(recipe: Recipe): Stage[] {
  const r = checkRecipe(recipe);
  const total = water(r);
  // Round scale readings, then take differences to avoid cumulative drift.
  const first = Math.round(Math.round(r.dose * 10) / 4);
  const second = Math.round(total * 0.6);
  return [
    { title: "Preinfusión", start: 0, add: first, target: first },
    {
      title: "Segundo vertido",
      start: 35,
      add: second - first,
      target: second,
    },
    {
      title: "Último vertido",
      start: Math.round(r.seconds * 0.47),
      add: total - second,
      target: total,
    },
    {
      title: "Drenaje",
      start: Math.round(r.seconds * 0.75),
      add: 0,
      target: total,
    },
  ];
}
export const mmss = (seconds: number) =>
  [Math.floor(seconds / 60), seconds % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
export type Clock = { accumulated: number; anchor: number | null };
export const idle: Clock = { accumulated: 0, anchor: null };
export function elapsed(c: Clock, now: number) {
  return c.accumulated + (c.anchor === null ? 0 : Math.max(0, now - c.anchor));
}
export function toggle(c: Clock, now: number): Clock {
  return {
    accumulated: elapsed(c, now),
    anchor: c.anchor === null ? now : null,
  };
}
export function position(r: Recipe, ms: number) {
  const seconds = Math.min(r.seconds, Math.max(0, Math.floor(ms / 1000)));
  const steps = plan(r);
  const index = steps.filter((step) => step.start <= seconds).length - 1;
  return {
    steps,
    index,
    seconds,
    step: steps[index]!,
    done: seconds === r.seconds,
    next: (steps[index + 1]?.start ?? r.seconds) - seconds,
  };
}
export function changes(a: Brew, b: Brew) {
  const rows = [
    ["Café", a.coffee, b.coffee],
    ["Dosis", a.dose + " g", b.dose + " g"],
    ["Proporción", "1:" + a.ratio, "1:" + b.ratio],
    ["Molienda", a.grind, b.grind],
    ["Tiempo", mmss(a.seconds), mmss(b.seconds)],
  ] as const;
  return rows.filter(([, left, right]) => left !== right);
}
