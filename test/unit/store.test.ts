import { DiaryStore } from "../../src/features/brew/presentation/store";
import { Memory, sample } from "../sample";
test("ordena, actualiza sin duplicar, evita segunda operación y notifica", async () => {
  const repo = new Memory([
    sample,
    { ...sample, id: "two", date: "2026-12-11T00:00:00.000Z" },
  ]);
  const store = new DiaryStore(repo);
  const states: boolean[] = [];
  const stop = store.subscribe(() => states.push(store.read().busy));
  const loading = store.load();
  expect(await store.remove("one")).toBe(false);
  await loading;
  expect(store.read().items[0]?.id).toBe("two");
  stop();
  expect(states).toEqual([true, false]);
  await store.save({ ...sample, stars: 5 });
  expect(store.read().items).toHaveLength(2);
  expect(store.read().items[1]?.stars).toBe(5);
});
test("no pierde registros al fallar, permite reintentar", async () => {
  const repo = new Memory([sample]);
  const store = new DiaryStore(repo);
  await store.load();
  repo.failure = true;
  expect(await store.remove("one")).toBe(false);
  expect(store.read()).toMatchObject({
    busy: false,
    error: "Sin conexión",
    items: [sample],
  });
  repo.failure = false;
  expect(await store.remove("one")).toBe(true);
  expect(store.read()).toMatchObject({ error: "", items: [] });
});
