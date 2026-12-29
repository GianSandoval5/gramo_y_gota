import { fromDTO, toDTO, LabJournal } from "../../src/features/brew/data/lab";
import { sample } from "../sample";
const base = "http://local:4566/";
const dto = toDTO(sample);
const ok = (body: unknown) =>
  new Response(JSON.stringify(body), { status: 200 });
test("DTO serializa y deserializa sin perder acentos", () => {
  expect(fromDTO(JSON.parse(JSON.stringify(dto)))).toEqual(sample);
  for (const invalid of [
    null,
    false,
    {},
    { ...dto, rating: "5" },
    { ...dto, grams: 0 },
  ])
    expect(() => fromDTO(invalid)).toThrow();
});
test("GET, PUT y DELETE siguen el contrato declarado", async () => {
  const client = jest.fn(async (url: string, init: RequestInit) => {
    if (init.method === "DELETE") return new Response(null, { status: 204 });
    if (init.method === "PUT") {
      expect(JSON.parse(String(init.body))).toEqual(dto);
      return ok(dto);
    }
    return ok([dto]);
  });
  const lab = new LabJournal(base, client);
  expect(await lab.list()).toEqual([sample]);
  expect(await lab.put(sample)).toEqual(sample);
  await lab.remove(sample.id);
  expect(client.mock.calls.map(([url, init]) => [url, init.method])).toEqual([
    [base + "api/brews", "GET"],
    [base + "api/brews/one", "PUT"],
    [base + "api/brews/one", "DELETE"],
  ]);
  await expect(lab.remove("../")).rejects.toThrow("Identificador");
});
test.each([401, 403, 404, 409, 503])("explica HTTP %i", async (status) => {
  await expect(
    new LabJournal(base, async () => new Response("", { status })).list(),
  ).rejects.toThrow("HTTP " + status);
});
test("rechaza forma no válida, id ajeno, JSON roto, red y URL", async () => {
  await expect(new LabJournal(base, async () => ok({})).list()).rejects.toThrow(
    "lista",
  );
  await expect(
    new LabJournal(base, async () => ok({ ...dto, id: "otro" })).put(sample),
  ).rejects.toThrow("identificador");
  await expect(
    new LabJournal(base, async () => new Response("!")).list(),
  ).rejects.toThrow("JSON");
  await expect(
    new LabJournal(base, async () => {
      throw Error();
    }).list(),
  ).rejects.toThrow("conexión");
  await expect(
    new LabJournal("invalido", async () => ok([])).list(),
  ).rejects.toThrow("URL");
});
test("interrumpe una lectura bloqueada", async () => {
  const lab = new LabJournal(
    base,
    (_, init) =>
      new Promise<Response>((_, reject) =>
        init.signal?.addEventListener("abort", () => reject(new Error())),
      ),
    10,
  );
  await expect(lab.list()).rejects.toThrow("tiempo");
});
