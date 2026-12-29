import React, { useEffect, useState, useSyncExternalStore } from "react";
import {
  ActivityIndicator,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Brew,
  Recipe,
  changes,
  checkBrew,
  mmss,
  water,
} from "../domain/coffee";
import { DiaryStore } from "./store";
import { Button, Field, Options, Message, css as s, palette as c } from "./ui";
import { RecipeForm, Timer } from "./prepare";

const standard: Recipe = {
  coffee: "Nube de Piura",
  dose: 15,
  ratio: 16,
  seconds: 180,
  grind: "Media",
};
type Page =
  | { name: "recipe"; recipe: Recipe }
  | { name: "timer"; recipe: Recipe }
  | { name: "log" }
  | { name: "review"; brew: Brew; editing: boolean }
  | { name: "detail"; brew: Brew }
  | { name: "compare"; brew: Brew };
function date(b: Brew) {
  const d = new Date(b.date);
  return d.toLocaleString("es-PE", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}
function Card({ b, action }: { b: Brew; action?: () => void }) {
  const inner = (
    <>
      <View style={s.space}>
        <Text style={s.tag}>{date(b)}</Text>
        <Text style={s.label}>★ {b.stars}/5</Text>
      </View>
      <Text style={s.subtitle}>{b.coffee}</Text>
      <Text style={s.small}>
        {b.dose} g · 1:{b.ratio} · {water(b)} g de agua
      </Text>
      <Text style={s.small}>
        {b.grind} · {mmss(b.seconds)}
      </Text>
      {b.note ? <Text style={s.label}>{b.note}</Text> : null}
    </>
  );
  return action ? (
    <Pressable
      accessibilityRole="button"
      onPress={action}
      style={({ pressed }) => [s.card, pressed && { backgroundColor: c.mint }]}
    >
      {inner}
    </Pressable>
  ) : (
    <View style={s.card}>{inner}</View>
  );
}
function Review({
  brew,
  editing,
  save,
  busy,
}: {
  brew: Brew;
  editing: boolean;
  save: (b: Brew) => void;
  busy: boolean;
}) {
  const [stars, setStars] = useState(brew.stars);
  const [note, setNote] = useState(brew.note);
  const [error, setError] = useState("");
  function submit() {
    try {
      save(checkBrew({ ...brew, stars, note }));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <>
      <Text style={s.title}>{editing ? "Editar cata" : "¿Cómo quedó?"}</Text>
      <View style={s.hero}>
        <Text style={[s.subtitle, s.light]}>{brew.coffee}</Text>
        <Text style={[s.label, s.gold]}>
          {brew.dose} g · 1:{brew.ratio} · {mmss(brew.seconds)}
        </Text>
      </View>
      <Options
        title="Valoración sobre 5"
        values={[1, 2, 3, 4, 5]}
        value={stars}
        select={(v) => {
          setStars(v);
          setError("");
        }}
      />
      <Field title="Notas de cata" value={note} onChange={setNote} long />
      <Message text={error} />
      <Button
        title={editing ? "Guardar cambios" : "Guardar taza"}
        action={submit}
        disabled={busy}
      />
    </>
  );
}
function Compare({ base, others }: { base: Brew; others: Brew[] }) {
  const [chosen, pick] = useState(others[0]);
  if (!chosen)
    return <Text style={s.small}>Prepara otra taza para comparar.</Text>;
  const rows = changes(base, chosen);
  return (
    <>
      <Text style={s.title}>Dos tazas</Text>
      <Text style={s.label}>
        A · {base.coffee} · {date(base)}
      </Text>
      <Text style={s.label}>Elige la taza B</Text>
      <View style={s.row}>
        {others.map((b) => (
          <Pressable
            key={b.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: b.id === chosen.id }}
            onPress={() => pick(b)}
            style={[s.pill, b.id === chosen.id && { backgroundColor: c.mint }]}
          >
            <Text style={s.label}>{b.coffee}</Text>
            <Text style={s.small}>{date(b)}</Text>
          </Pressable>
        ))}
      </View>
      <View style={s.hero}>
        <Text style={[s.tag, s.gold]}>
          {rows.length === 0
            ? "MISMA RECETA"
            : rows.length === 1
              ? "UN CAMBIO"
              : rows.length + " CAMBIOS"}
        </Text>
        <Text style={[s.subtitle, s.light]}>
          A · {base.stars}/5 → B · {chosen.stars}/5
        </Text>
        {rows.map(([key, a, b]) => (
          <Text key={key} style={[s.label, s.light]}>
            {key}: {a} → {b}
          </Text>
        ))}
        <Text style={[s.small, s.light]}>
          Agua: {water(base)} g → {water(chosen)} g
        </Text>
      </View>
      <View style={s.card}>
        <Text style={s.label}>A · {base.note || "Sin notas"}</Text>
        <View style={s.line} />
        <Text style={s.label}>B · {chosen.note || "Sin notas"}</Text>
      </View>
      <Text style={s.small}>
        Para la próxima prueba cambia una sola variable. Dos valoraciones no
        demuestran qué causó la diferencia.
      </Text>
    </>
  );
}
function Log({
  store,
  open,
  create,
}: {
  store: DiaryStore;
  open: (b: Brew) => void;
  create: () => void;
}) {
  const { items, busy, error } = store.read();
  const [favorites, filter] = useState(false);
  const visible = items.filter((x) => !favorites || x.stars >= 4);
  return (
    <>
      <Text style={s.title}>Diario de catas</Text>
      <View style={s.row}>
        {["Todas", "4 o 5 estrellas"].map((title, i) => (
          <Pressable
            key={title}
            accessibilityRole="radio"
            accessibilityState={{ checked: favorites === !!i }}
            onPress={() => filter(!!i)}
            style={[s.pill, favorites === !!i && { backgroundColor: c.mint }]}
          >
            <Text style={s.label}>{title}</Text>
          </Pressable>
        ))}
      </View>
      {visible.map((b) => (
        <Card key={b.id} b={b} action={() => open(b)} />
      ))}
      {!busy && !error && !visible.length && (
        <View style={s.card}>
          <Text style={s.subtitle}>
            {favorites ? "Sin favoritas todavía" : "Aquí irá tu primera taza"}
          </Text>
          <Button title="Preparar café" action={create} />
        </View>
      )}
      <Button
        kind="soft"
        disabled={busy}
        action={store.load}
        title={error ? "Reintentar" : "Actualizar diario"}
      />
    </>
  );
}
export function CoffeeApp({
  store,
  now = Date.now,
}: {
  store: DiaryStore;
  now?: () => number;
}) {
  const { items, error, busy } = useSyncExternalStore(
    store.subscribe,
    store.read,
    store.read,
  );
  const [page, go] = useState<Page>({ name: "recipe", recipe: standard });
  const [confirm, setConfirm] = useState(false);
  const [warning, setWarning] = useState(false);
  const [recipe, setRecipe] = useState(standard);
  useEffect(() => {
    void store.load();
  }, [store]);
  const home = (r: Recipe) => {
    setRecipe(r);
    go({ name: "recipe", recipe: r });
  };
  const log = () => go({ name: "log" });
  const detail = (brew: Brew) => {
    setConfirm(false);
    go({ name: "detail", brew });
  };
  const back = React.useCallback(() => {
    if (busy) return true;
    if (page.name === "recipe") return false;
    if (page.name === "timer" || (page.name === "review" && !page.editing)) {
      setWarning(true);
      return true;
    }
    if (page.name === "compare" || page.name === "review") detail(page.brew);
    else if (page.name === "log") go({ name: "recipe", recipe });
    else go({ name: "log" });
    return true;
  }, [page, recipe, busy]);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", back);
    return () => sub.remove();
  }, [back]);
  const main = page.name === "recipe" || page.name === "log";
  const finish = (r: Recipe) => {
    const stamp = now();
    go({
      name: "review",
      editing: false,
      brew: {
        ...r,
        id: "cup-" + stamp,
        date: new Date(stamp).toISOString(),
        stars: 0,
        note: "",
      },
    });
  };
  return (
    <SafeAreaView style={s.root}>
      <KeyboardAvoidingView
        style={s.shell}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View
          style={[
            s.space,
            {
              paddingHorizontal: 20,
              paddingVertical: 9,
              borderBottomWidth: 1,
              borderColor: c.line,
            },
          ]}
        >
          {main ? (
            <Text style={[s.subtitle, { letterSpacing: -0.7 }]}>
              Gramo y Gota
            </Text>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Volver"
              onPress={back}
              style={{ minHeight: 48, justifyContent: "center" }}
            >
              <Text style={s.label}>‹ Volver</Text>
            </Pressable>
          )}
          {main ? (
            <Pressable
              accessibilityRole="button"
              onPress={page.name === "log" ? () => home(recipe) : log}
              style={[s.pill, { backgroundColor: c.mint }]}
            >
              <Text style={s.label}>
                {page.name === "log" ? "Preparar" : "Mi diario"}
              </Text>
            </Pressable>
          ) : (
            <Text style={s.tag}>GRAMO Y GOTA</Text>
          )}
        </View>
        {busy && (
          <ActivityIndicator
            accessibilityLabel="Sincronizando diario"
            color={c.green}
          />
        )}
        {error ? (
          <View style={{ paddingHorizontal: 20, paddingTop: 8 }}>
            <Message text={error} />
          </View>
        ) : null}
        {warning && (
          <View style={[s.card, { margin: 14 }]}>
            <Text style={s.label}>¿Descartar esta preparación?</Text>
            <Button title="Seguir" action={() => setWarning(false)} />
            <Button
              title="Descartar"
              kind="danger"
              action={() => {
                setWarning(false);
                home(recipe);
              }}
            />
          </View>
        )}
        <ScrollView
          key={page.name}
          pointerEvents={warning ? "none" : "auto"}
          accessibilityElementsHidden={warning}
          importantForAccessibility={warning ? "no-hide-descendants" : "auto"}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.body}
        >
          {page.name === "recipe" && (
            <RecipeForm
              initial={page.recipe}
              next={(r) => {
                setRecipe(r);
                go({ name: "timer", recipe: r });
              }}
            />
          )}
          {page.name === "timer" && (
            <Timer
              recipe={page.recipe}
              now={now}
              finish={() => finish(page.recipe)}
            />
          )}
          {page.name === "review" && (
            <Review
              brew={page.brew}
              editing={page.editing}
              busy={busy}
              save={async (b) => {
                if (await store.save(b)) {
                  setWarning(false);
                  log();
                }
              }}
            />
          )}
          {page.name === "log" && (
            <Log store={store} open={detail} create={() => home(recipe)} />
          )}
          {page.name === "detail" && (
            <>
              <Text style={s.title}>Ficha de taza</Text>
              <Card b={page.brew} />
              <Button title="Repetir receta" action={() => home(page.brew)} />
              <Button
                title="Comparar tazas"
                kind="soft"
                disabled={items.length < 2}
                action={() => go({ name: "compare", brew: page.brew })}
              />
              {items.length < 2 && (
                <Text style={s.small}>Guarda otra taza para comparar.</Text>
              )}
              <Button
                title="Editar cata"
                kind="soft"
                action={() =>
                  go({ name: "review", editing: true, brew: page.brew })
                }
              />
              {confirm ? (
                <View style={s.card}>
                  <Text style={s.label}>¿Eliminar esta taza del diario?</Text>
                  <Button
                    title="Cancelar"
                    kind="soft"
                    action={() => setConfirm(false)}
                  />
                  <Button
                    title="Confirmar eliminación"
                    disabled={busy}
                    kind="danger"
                    action={async () => {
                      if (await store.remove(page.brew.id)) log();
                    }}
                  />
                </View>
              ) : (
                <Button
                  title="Eliminar taza"
                  kind="danger"
                  action={() => setConfirm(true)}
                />
              )}
            </>
          )}
          {page.name === "compare" && (
            <Compare
              base={page.brew}
              others={items.filter((x) => x.id !== page.brew.id)}
            />
          )}
          <Text style={[s.small, { textAlign: "center" }]}>
            Demo sintética · MobileLab local
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
