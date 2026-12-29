import { Brew, Journal } from "../domain/coffee";
type Snapshot = { items: Brew[]; busy: boolean; error: string };
export class DiaryStore {
  private state: Snapshot = { items: [], busy: false, error: "" };
  private listeners = new Set<() => void>();
  constructor(private repository: Journal) {}
  read = () => this.state;
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  private set(patch: Partial<Snapshot>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((f) => f());
  }
  private async run(action: () => Promise<Brew[]>) {
    if (this.state.busy) return false;
    this.set({ busy: true, error: "" });
    try {
      const items = await action();
      this.set({
        items: [...items].sort((a, b) => b.date.localeCompare(a.date)),
        busy: false,
      });
      return true;
    } catch (e) {
      this.set({
        busy: false,
        error:
          e instanceof Error ? e.message : "Error al actualizar el diario.",
      });
      return false;
    }
  }
  load = () => this.run(() => this.repository.list());
  save = (b: Brew) =>
    this.run(async () => [
      await this.repository.put(b),
      ...this.state.items.filter((x) => x.id !== b.id),
    ]);
  remove = (id: string) =>
    this.run(async () => {
      await this.repository.remove(id);
      return this.state.items.filter((x) => x.id !== id);
    });
}
