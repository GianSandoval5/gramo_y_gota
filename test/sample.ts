import { Brew, Journal } from "../src/features/brew/domain/coffee";
export const sample: Brew = {
  id: "one",
  coffee: "Café ámbar",
  dose: 15,
  ratio: 16,
  seconds: 180,
  grind: "Media",
  date: "2026-12-10T13:00:00.000Z",
  stars: 4,
  note: "Suave",
};
export class Memory implements Journal {
  failure = false;
  constructor(public items: Brew[] = []) {}
  private check() {
    if (this.failure) throw Error("Sin conexión");
  }
  async list() {
    this.check();
    return [...this.items];
  }
  async put(b: Brew) {
    this.check();
    this.items = [b, ...this.items.filter((item) => item.id !== b.id)];
    return b;
  }
  async remove(id: string) {
    this.check();
    this.items = this.items.filter((item) => item.id !== id);
  }
}
