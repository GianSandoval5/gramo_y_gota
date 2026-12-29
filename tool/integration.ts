import { strict as assert } from "node:assert";
import { LabJournal } from "../src/features/brew/data/lab";
import { Brew } from "../src/features/brew/domain/coffee";

async function main() {
  const [base, phase] = process.argv.slice(2);
  if (!base || !phase) throw Error("Faltan argumentos");
  const journal = new LabJournal(base);
  const brew: Brew = {
    id: "probe",
    coffee: "Café de prueba",
    dose: 15.5,
    ratio: 16,
    grind: "Media",
    seconds: 180,
    date: "2026-12-17T12:00:00.000Z",
    stars: 3,
    note: "Borrador",
  };
  const final = { ...brew, note: "¡Ámbar y limón!", stars: 5 };
  const rows = await journal.list();
  assert.ok(rows.some((r) => r.id === "demo-1"));
  const matches = rows.filter((r) => r.id === brew.id);
  switch (phase) {
    case "write":
      assert.deepEqual(matches, []);
      assert.deepEqual(await journal.put(brew), brew);
      assert.deepEqual(
        (await journal.list()).find((r) => r.id === brew.id),
        brew,
      );
      assert.deepEqual(await journal.put(final), final);
      break;
    case "read":
      assert.deepEqual(matches, [final]);
      await journal.remove(brew.id);
      assert.ok(!(await journal.list()).some((x) => x.id === brew.id));
      break;
    case "deleted":
      assert.deepEqual(matches, []);
      break;
    default:
      throw Error("Fase desconocida");
  }
  console.log("OK", phase);
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
