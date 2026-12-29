import { Brew, Journal, checkBrew, validId } from "../domain/coffee";
export type BrewDTO = {
  id: string;
  bean: string;
  grams: number;
  ratio: number;
  durationSec: number;
  grind: string;
  brewedAt: string;
  rating: number;
  notes: string;
};
export function toDTO(input: Brew): BrewDTO {
  const b = checkBrew(input);
  return {
    id: b.id,
    bean: b.coffee,
    grams: b.dose,
    ratio: b.ratio,
    durationSec: b.seconds,
    grind: b.grind,
    brewedAt: b.date,
    rating: b.stars,
    notes: b.note,
  };
}
export function fromDTO(raw: unknown): Brew {
  if (raw && typeof raw === "object") {
    const d = raw as Partial<BrewDTO>;
    if (
      typeof d.id === "string" &&
      typeof d.bean === "string" &&
      typeof d.grams === "number" &&
      typeof d.ratio === "number" &&
      typeof d.durationSec === "number" &&
      typeof d.grind === "string" &&
      typeof d.brewedAt === "string" &&
      typeof d.rating === "number" &&
      typeof d.notes === "string"
    ) {
      return checkBrew({
        id: d.id,
        coffee: d.bean,
        dose: d.grams,
        ratio: d.ratio,
        seconds: d.durationSec,
        grind: d.grind,
        date: d.brewedAt,
        stars: d.rating,
        note: d.notes,
      });
    }
  }
  throw new Error("Ficha incompatible con el diario.");
}
export type Client = (url: string, init: RequestInit) => Promise<Response>;
class LabError extends Error {}
export class LabJournal implements Journal {
  private readonly url: string;
  constructor(
    base: string,
    private readonly client: Client = (url, init) => fetch(url, init),
    private readonly timeout = 5500,
  ) {
    this.url = base.trim().replace(/\/+$/, "") + "/api/brews";
  }
  private async send(
    method: "GET" | "PUT" | "DELETE",
    id?: string,
    data?: BrewDTO,
  ): Promise<unknown> {
    if (!/^https?:\/\/[^\s@/?#]+\/api\/brews$/.test(this.url))
      throw new LabError("Revisa EXPO_PUBLIC_MOBILELAB_URL.");
    const path = this.url + (id === undefined ? "" : "/" + validId(id));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);
    try {
      const response = await this.client(path, {
        method,
        signal: controller.signal,
        ...(data
          ? {
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(data),
            }
          : {}),
      });
      if (!response.ok)
        throw new LabError("MobileLab respondió HTTP " + response.status + ".");
      if (method === "DELETE") return;
      return JSON.parse(await response.text()) as unknown;
    } catch (e) {
      if (e instanceof LabError) throw e;
      if (controller.signal.aborted)
        throw new LabError("Se agotó el tiempo de espera.");
      if (e instanceof SyntaxError)
        throw new LabError("JSON inválido en MobileLab.");
      throw new LabError("No hay conexión. Revisa MobileLab y la URL.");
    } finally {
      clearTimeout(timer);
    }
  }
  async list() {
    const raw = await this.send("GET");
    if (!Array.isArray(raw))
      throw new LabError("Se esperaba una lista de preparaciones.");
    return raw.map(fromDTO);
  }
  async put(b: Brew) {
    const saved = fromDTO(await this.send("PUT", b.id, toDTO(b)));
    if (saved.id !== b.id)
      throw new LabError("El servicio devolvió otro identificador.");
    return saved;
  }
  async remove(id: string) {
    await this.send("DELETE", id);
  }
}
