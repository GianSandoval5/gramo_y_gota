import React, { useEffect, useState } from "react";
import { View, Text } from "react-native";
import {
  Recipe,
  ratios,
  times,
  grinds,
  doseOf,
  checkRecipe,
  water,
  mmss,
  position,
  idle,
  toggle,
  elapsed,
} from "../domain/coffee";
import {
  Button,
  Field,
  Options,
  Message,
  Cup,
  css as s,
  palette as c,
} from "./ui";

export function RecipeForm({
  initial,
  next,
}: {
  initial: Recipe;
  next: (r: Recipe) => void;
}) {
  const [coffee, setCoffee] = useState(initial.coffee);
  const [grams, setGrams] = useState(String(initial.dose));
  const [ratio, setRatio] = useState(initial.ratio);
  const [seconds, setSeconds] = useState(initial.seconds);
  const [grind, setGrind] = useState(initial.grind);
  const [error, setError] = useState("");
  const r = { coffee, dose: doseOf(grams), ratio, seconds, grind };
  const valid = r.dose >= 8 && r.dose <= 40;
  const start = () => {
    try {
      next(checkRecipe(r));
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <>
      <Text style={s.title} accessibilityRole="header">
        Tu próximo filtrado
      </Text>
      <View style={[s.hero, s.space]}>
        <View style={{ flex: 1, minWidth: 145 }}>
          <Text style={[s.tag, s.gold]}>AGUA TOTAL</Text>
          <Text style={s.big}>{valid ? water(r) + " g" : "—"}</Text>
          <Text style={[s.small, s.light]}>3 vertidos · {mmss(seconds)}</Text>
        </View>
        <Cup />
      </View>
      <View style={[s.row, { alignItems: "flex-start" }]}>
        <View style={{ flex: 2, minWidth: 175 }}>
          <Field
            title="Café"
            value={coffee}
            onChange={(t) => {
              setCoffee(t);
              setError("");
            }}
          />
        </View>
        <View style={{ flex: 1, minWidth: 96 }}>
          <Field
            title="Dosis (g)"
            value={grams}
            onChange={(t) => {
              setGrams(t);
              setError("");
            }}
            decimal
          />
        </View>
      </View>

      <Options
        title="Proporción café / agua"
        values={ratios}
        value={ratio}
        select={setRatio}
        display={(n) => "1:" + n}
      />
      <Options
        title="Molienda"
        value={grind}
        values={grinds}
        select={setGrind}
      />
      <Options
        title="Tiempo objetivo"
        values={times}
        value={seconds}
        select={setSeconds}
        display={mmss}
      />
      <Message text={error} />
      <Button title="Ver guía de vertidos" action={start} />
      <Text style={s.small}>
        De 8 a 40 g de café. Usa una balanza y un filtro con capacidad
        suficiente para tu receta.
      </Text>
    </>
  );
}

export function Timer({
  recipe: r,
  finish,
  now,
}: {
  recipe: Recipe;
  finish: () => void;
  now: () => number;
}) {
  const [clock, setClock] = useState(idle);
  const [instant, setInstant] = useState(now);
  const p = position(r, elapsed(clock, instant));
  const running = clock.anchor !== null && !p.done;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setInstant(now()), 200);
    return () => clearInterval(timer);
  }, [running, now]);
  function change() {
    const at = now();
    setInstant(at);
    setClock(toggle(clock, at));
  }
  return (
    <>
      <View style={s.space}>
        <Text style={s.subtitle}>{r.coffee}</Text>
        <Text style={s.small}>
          {r.dose} g · 1:{r.ratio}
        </Text>
      </View>
      <View style={s.hero}>
        <Text accessibilityLiveRegion="polite" style={[s.tag, s.gold]}>
          {p.done ? "FILTRADO LISTO" : p.step.title.toUpperCase()}
        </Text>
        <View style={s.space}>
          <Text style={s.big}>{mmss(p.seconds)}</Text>
          <Text style={[s.label, s.light]}>de {mmss(r.seconds)}</Text>
        </View>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Tiempo transcurrido"
          accessibilityValue={{ min: 0, max: r.seconds, now: p.seconds }}
          style={s.bar}
        >
          <View
            style={{
              backgroundColor: c.gold,
              height: 8,
              width: `${(100 * p.seconds) / r.seconds}%`,
            }}
          />
        </View>
        <Text style={[s.subtitle, s.light]}>
          {p.done
            ? "Prueba tu café"
            : p.step.add
              ? `Balanza: ${p.step.target} g`
              : "Deja drenar sin añadir agua"}
        </Text>
        {!p.done && (
          <Text style={[s.small, s.light]}>
            {p.step.add ? `Añade ${p.step.add} g · ` : ""}
            {p.index === 3 ? "Fin" : "Cambio"} en {mmss(p.next)}
          </Text>
        )}
      </View>
      {p.done ? (
        <Button title="Valorar taza" action={finish} />
      ) : (
        <Button
          title={
            running
              ? "Pausar"
              : clock.accumulated > 0
                ? "Continuar"
                : "Iniciar cronómetro"
          }
          action={change}
        />
      )}
      {!running && p.seconds > 0 && (
        <Button
          title="Reiniciar tiempo"
          kind="soft"
          action={() => {
            setClock(idle);
            setInstant(now());
          }}
        />
      )}
      <Text style={s.subtitle}>Lecturas de la balanza</Text>
      <View style={s.card}>
        {p.steps.map((step, i) => (
          <View
            key={step.start}
            style={[
              s.space,
              { padding: 9, borderRadius: 12 },
              i === p.index && !p.done && { backgroundColor: c.mint },
            ]}
          >
            <Text style={s.small}>{mmss(step.start)}</Text>
            <Text style={[s.label, { flex: 1, minWidth: 100 }]}>
              {step.title}
            </Text>
            <Text style={s.label}>{step.target} g</Text>
          </View>
        ))}
      </View>
      <Text style={s.small}>
        Pon la balanza a cero solo al inicio. Los pesos son acumulados. Mantén
        esta pantalla abierta. Si sales de la guía, el cronómetro se descarta.
      </Text>
    </>
  );
}
