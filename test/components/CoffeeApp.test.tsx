import React from "react";
import {
  act,
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";
import { CoffeeApp } from "../../src/features/brew/presentation/CoffeeApp";
import { DiaryStore } from "../../src/features/brew/presentation/store";
import { sample, Memory } from "../sample";
const tap = (text: string) => fireEvent.press(screen.getByText(text));
const back = () => fireEvent.press(screen.getByLabelText("Volver"));
const change = (field: string, value: string) =>
  fireEvent.changeText(screen.getByLabelText(field), value);
let instant = Date.parse("2026-12-18T12:00:00.000Z");
async function open(repo = new Memory()) {
  const store = new DiaryStore(repo);
  render(<CoffeeApp store={store} now={() => instant} />);
  await waitFor(() => expect(store.read().busy).toBe(false));
  return repo;
}
afterEach(() => jest.useRealTimers());
test("valida gramos y adapta agua, proporción y duración", async () => {
  await open();
  change("Dosis (g)", "3");
  tap("Ver guía de vertidos");
  expect(screen.getByText(/Usa de 8 a 40/)).toBeTruthy();
  change("Dosis (g)", "12,5");
  tap("1:18");
  tap("02:30");
  expect(screen.getByText("225 g")).toBeTruthy();
  tap("Ver guía de vertidos");
  expect(screen.getByText("de 02:30")).toBeTruthy();
  back();
  tap("Seguir");
  back();
  tap("Descartar");
  expect(screen.getByDisplayValue("12.5")).toBeTruthy();
});
test("cronometra, pausa, reanuda, valora y recupera un guardado fallido", async () => {
  jest.useFakeTimers();
  const repo = await open();
  const advance = (ms: number) =>
    act(() => {
      instant += ms;
      jest.advanceTimersByTime(250);
    });
  tap("Ver guía de vertidos");
  tap("Iniciar cronómetro");
  advance(35000);
  expect(screen.getByText("Balanza: 144 g")).toBeTruthy();
  tap("Pausar");
  advance(200000);
  expect(
    screen.getByLabelText("Tiempo transcurrido").props.accessibilityValue.now,
  ).toBe(35);
  tap("Continuar");
  advance(145000);
  tap("Valorar taza");
  tap("Guardar taza");
  expect(screen.getByText(/Elige una valoración/)).toBeTruthy();
  fireEvent.press(screen.getByLabelText("Valoración sobre 5, 5"));
  change("Notas de cata", "  Cacao  ");
  repo.failure = true;
  tap("Guardar taza");
  await screen.findByText("Sin conexión");
  expect(screen.getByDisplayValue("  Cacao  ")).toBeTruthy();
  repo.failure = false;
  tap("Guardar taza");
  await screen.findByText("Diario de catas");
  expect(repo.items).toMatchObject([{ note: "Cacao", stars: 5, dose: 15 }]);
});
test("maneja reintento de carga y diario vacío", async () => {
  const repo = new Memory();
  repo.failure = true;
  await open(repo);
  tap("Mi diario");
  repo.failure = false;
  tap("Reintentar");
  await screen.findByText("Aquí irá tu primera taza");
  tap("Preparar café");
  expect(screen.getByText("Tu próximo filtrado")).toBeTruthy();
});
test("filtra, compara cambios y repite la receta seleccionada", async () => {
  await open(
    new Memory([
      sample,
      { ...sample, id: "two", ratio: 17, stars: 3, note: "Fruta" },
    ]),
  );
  tap("Mi diario");
  tap("4 o 5 estrellas");
  expect(screen.queryByText("Fruta")).toBeNull();
  tap("Todas");
  tap("Fruta");
  tap("Comparar tazas");
  expect(screen.getByText("UN CAMBIO")).toBeTruthy();
  expect(screen.getByText("Agua: 255 g → 240 g")).toBeTruthy();
  back();
  tap("Repetir receta");
  expect(screen.getByDisplayValue("Café ámbar")).toBeTruthy();
  expect(screen.getByText("255 g")).toBeTruthy();
});
test("edita sin duplicar, cancela y confirma la eliminación", async () => {
  const repo = await open(new Memory([sample]));
  tap("Mi diario");
  tap("Café ámbar");
  tap("Editar cata");
  change("Notas de cata", "Manzana");
  tap("Guardar cambios");
  await screen.findByText("Manzana");
  expect(repo.items).toHaveLength(1);
  tap("Manzana");
  tap("Eliminar taza");
  tap("Cancelar");
  expect(repo.items).toHaveLength(1);
  tap("Eliminar taza");
  tap("Confirmar eliminación");
  await screen.findByText("Aquí irá tu primera taza");
  expect(repo.items).toHaveLength(0);
});
