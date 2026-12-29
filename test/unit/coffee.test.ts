import {
  doseOf,
  checkRecipe,
  checkBrew,
  mmss,
  position,
  idle,
  toggle,
  elapsed,
  plan,
  water,
  ratios,
  times,
  changes,
} from "../../src/features/brew/domain/coffee";
import { sample as b } from "../sample";
test("acepta coma decimal y rechaza formatos ambiguos", () => {
  expect(doseOf(" 15,5 ")).toBe(15.5);
  for (const bad of ["", "1e1", "15.99", "15g", "1,2,3", "-9"])
    expect(doseOf(bad)).toBeNaN();
});
test("límites de receta, fecha y cata", () => {
  for (const dose of [7.9, 40.1, 15.02, Infinity, NaN])
    expect(() => checkRecipe({ ...b, dose })).toThrow("40");
  for (const patch of [
    { coffee: " " },
    { ratio: 11 },
    { grind: "Fina" },
    { seconds: 10 },
    { date: "ayer" },
    { id: "../" },
    { stars: 6 },
    { stars: 0 },
    { note: "a".repeat(241) },
  ])
    expect(() => checkBrew({ ...b, ...patch })).toThrow();
  expect(checkBrew({ ...b, note: "  Miel " }).note).toBe("Miel");
});
test("todos los planes conservan el agua y ordenan sus etapas", () => {
  let violations = 0;
  for (let n = 80; n <= 400; n++)
    for (const ratio of ratios)
      for (const seconds of times) {
        const r = { ...b, dose: n / 10, ratio, seconds };
        const steps = plan(r);
        let sum = 0,
          previous = -1;
        for (const step of steps) {
          sum += step.add;
          if (sum !== step.target || step.add < 0 || step.start <= previous)
            violations++;
          previous = step.start;
        }
        if (
          sum !== water(r) ||
          sum !== Math.round((n * ratio) / 10) ||
          previous >= seconds
        )
          violations++;
      }
  expect(violations).toBe(0);
});
test("incluye límites exactos, salto al regresar y drenaje", () => {
  expect(plan(b).map((x) => x.target)).toEqual([38, 144, 240, 240]);
  expect(position(b, 34999).index).toBe(0);
  expect(position(b, 35000).index).toBe(1);
  expect(position(b, 92000).index).toBe(2);
  expect(position(b, 135000).step.add).toBe(0);
  expect(position(b, 200000)).toMatchObject({
    seconds: 180,
    done: true,
    next: 0,
  });
  expect(mmss(180)).toBe("03:00");
});
test("pausa conserva milisegundos sin acumular el tiempo detenido", () => {
  const running = toggle(idle, 100);
  expect(elapsed(running, 0)).toBe(0);
  const paused = toggle(running, 511);
  expect(elapsed(paused, 5000)).toBe(411);
  expect(elapsed(toggle(paused, 5000), 5589)).toBe(1000);
});
test("no duplica el agua derivada ni confunde una opinión con una variable", () => {
  expect(changes(b, { ...b, stars: 5, note: "Otro" })).toEqual([]);
  expect(changes(b, { ...b, ratio: 17 })).toEqual([
    ["Proporción", "1:16", "1:17"],
  ]);
});
