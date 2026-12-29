<!-- mobile-factory:hero -->
<div align="center">
  <img src="docs/media/portada.jpg" width="900" alt="Gramo y Gota. Ilustración de la receta junto a un filtro de café">
  <h1>Gramo y Gota</h1>
  <p><strong>Prepara, compara y repite tu mejor filtrado.</strong></p>
  <a href="https://github.com/GianSandoval5/gramo_y_gota/actions/workflows/ci.yml"><img alt="Estado del workflow React Native CI" src="https://github.com/GianSandoval5/gramo_y_gota/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-154f43?style=flat-square"></a>
  <a href="https://reactnative.dev/"><img alt="React Native 0.88.2" src="https://img.shields.io/badge/React_Native-0.88.2-154f43?style=flat-square"></a>
  <a href="https://docs.expo.dev/"><img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK_58-fcc582?style=flat-square"></a>
  <p><a href="#uso">Recorrido</a> · <a href="#instalacion">Instalación</a> · <a href="#datos">MobileLab</a> · <a href="#calidad">Pruebas</a> · <a href="#codigo">Arquitectura</a> · <a href="#futuro">Hoja de ruta</a></p>
</div>

¿Ayer te salió un café más dulce con los mismos granos? Si cambiaste la molienda y la cantidad de agua a la vez, es fácil perder la pista. Gramo y Gota guarda la receta junto a tu valoración y destaca qué variables cambiaron entre dos tazas.

<a id="uso"></a>
## Una receta en seis pantallas

1. **Receta.** Escribe el nombre, introduce entre 8 y 40 g con un decimal y elige proporción de 1:14 a 1:18, molienda y tiempo.
2. **Guía.** Pon la balanza a cero una sola vez. Sigue los tres objetivos acumulados y espera el drenaje. Puedes pausar, continuar, reiniciar o confirmar la salida.
3. **Cata.** Puntúa del 1 al 5 y anota hasta 240 caracteres. Si falla el envío, conserva el formulario abierto y reintenta.
4. **Diario.** Consulta las últimas preparaciones, actualiza o filtra las de cuatro y cinco estrellas.
5. **Ficha.** Repite la receta, corrige la nota y las estrellas o elimina la taza con confirmación.
6. **Comparación.** Elige una segunda taza. Revisa diferencias, valoraciones y notas. El agua derivada se muestra aparte para evitar contar dos veces un cambio de dosis.

| Receta | Guía | Diario | Comparación |
|:--:|:--:|:--:|:--:|
| ![Receta con 15 g y 240 g de agua](docs/media/receta.png) | ![Cronómetro durante la preinfusión](docs/media/guia.png) | ![Tres catas sintéticas](docs/media/diario.png) | ![Dos moliendas con la misma proporción](docs/media/comparacion.png) |

Capturas reales de la exportación **Expo Web** en Chromium a 412 × 915 píxeles CSS, con el servicio local y datos de demostración. La portada es una pieza gráfica generada a partir de la interfaz.

### Una prueba rápida

Abre **Mi diario** y elige la primera «Nube de Piura». Al compararla con la segunda verás una diferencia de molienda. Repite la receta de 15 g a 1:16 durante tres minutos. La balanza debe leer 38 g al inicio, 144 g a los 35 segundos y 240 g al minuto y 25 segundos. Desde 02:15 solo queda drenar.

La guía usa una regla del proyecto. Calcula el total en décimas antes de redondear al gramo, fija el primer objetivo en 2,5 veces la dosis y el segundo en el 60 % del total. Las cantidades por vertido salen de restar objetivos consecutivos. Ajusta la receta a tu equipo y a tus preferencias.

<a id="instalacion"></a>
## Instalación desde cero

Necesitas Node 22.13+ de la serie 22 o 24.3+ de la serie 24, npm, Python 3.10 o posterior y el CLI MobileLab 1.1.0. Para la app usa un cliente de desarrollo compatible con SDK 58 o Expo Go compatible, Android Studio con emulador o Xcode en macOS para iOS.

| Capa | Versiones de la entrega |
| --- | --- |
| Interfaz | React Native 0.88.2 · React 19.3.0 · Expo 58.1.5 |
| Desarrollo | TypeScript 6.0.3 · ESLint 10.17.0 · Prettier 3.10.3 |
| Pruebas | Jest 30.5.2 · jest-expo 58.0.18 · Testing Library 13.3.3 |
| Datos | HTTP con fetch · [MobileLab 1.1.0](https://github.com/GianSandoval5/MobileLab/releases/tag/v1.1.0) · SQLite en el equipo anfitrión |

Abre una terminal en la carpeta donde guardas tus proyectos y clona el repositorio. Ejecuta el resto de los comandos en la raíz de `gramo_y_gota`, donde está [package.json](package.json). El [archivo de bloqueo](package-lock.json) fija las dependencias.

```sh
git clone https://github.com/GianSandoval5/gramo_y_gota.git
cd gramo_y_gota
npm ci --ignore-scripts
npx expo install --check
```

### Terminal 1 · Servicio

Continúa en la misma terminal, en la raíz de `gramo_y_gota`.

Descarga el ejecutable de tu plataforma desde la [versión oficial](https://github.com/GianSandoval5/MobileLab/releases/tag/v1.1.0). Comprueba el SHA-256 del archivo contra la suma publicada para esa plataforma antes de ejecutarlo. En macOS usa `shasum -a 256` y en Windows `Get-FileHash -Algorithm SHA256`. Coloca el binario como `mobilelab` o `mobilelab.exe` en el PATH. Este ejemplo completo corresponde a **Linux x86-64**.

```sh
set -e
mkdir -p "$HOME/.local/bin"
tmp="$(mktemp -d)"
curl -fLsS https://github.com/GianSandoval5/MobileLab/releases/download/v1.1.0/mobilelab-linux-amd64 -o "$tmp/mobilelab"
echo "263305e2a0168d01af3334b5a62029e85bf0b319c20d343b35f4b3573459f953  $tmp/mobilelab" | sha256sum -c -
install -m 755 "$tmp/mobilelab" "$HOME/.local/bin/mobilelab"
export PATH="$HOME/.local/bin:$PATH"
mobilelab version
mobilelab start
```

Arranca desde la raíz del proyecto y deja el proceso abierto. Para una terminal sin interfaz usa `mobilelab start --headless`. No necesitas ejecutar `db init`, las configuraciones ya están incluidas.

### Terminal 2 · Aplicación

Abre otra terminal en la raíz de `gramo_y_gota` y deja MobileLab en ejecución en la primera.

```sh
curl -fsS http://127.0.0.1:4566/api/brews
npx expo start
```

Pulsa `a` para Android o `i` para el simulador iOS. En dispositivo físico usa el código QR de Expo. Metro sirve la app y MobileLab atiende el diario. El túnel de Metro por sí solo no expone la Data API.

| Destino | EXPO_PUBLIC_MOBILELAB_URL | Conexión |
| --- | --- | --- |
| Android Emulator | `http://10.0.2.2:4566` | Valor predeterminado para Android |
| iOS Simulator | `http://127.0.0.1:4566` | Valor predeterminado para iOS |
| Android por USB | `http://127.0.0.1:4566` | Ejecuta `adb reverse tcp:4566 tcp:4566` |
| Teléfono por wifi | `http://IP_LAN_DEL_EQUIPO:4566` | Usa la IP privada del ordenador en una red de confianza |

Para wifi, cambia temporalmente `server.host` en [mobilelab.yaml](mobilelab.yaml) a la IP LAN de tu equipo, reinicia MobileLab y limita el puerto al teléfono en el firewall. Restaura `127.0.0.1` al terminar. Si el sistema bloquea HTTP local, utiliza una configuración de desarrollo restringida a esa red o un proxy HTTPS de confianza. No desactives las protecciones globales.

```sh
# Ejemplo para Android por USB
adb reverse tcp:4566 tcp:4566
EXPO_PUBLIC_MOBILELAB_URL=http://127.0.0.1:4566 npx expo start --clear
```

También puedes definir esa variable en `.env.local` y reiniciar Metro. Es pública y nunca debe incluir tokens. En caso de error, prueba el GET desde el host, verifica dirección y puerto, y pulsa **Reintentar** en el diario.

### Vista previa opcional en ordenador

Con MobileLab en 127.0.0.1:4566, ejecuta los siguientes comandos desde la raíz y abre [la vista previa](http://127.0.0.1:8088). [El servidor local](scripts/preview.py) reenvía únicamente el recurso de catas para evitar peticiones entre orígenes distintos. Repite la exportación si cambias el código.

```sh
EXPO_PUBLIC_MOBILELAB_URL=http://127.0.0.1:8088 npx expo export --platform web --output-dir web-preview
python3 scripts/preview.py
```

<a id="datos"></a>
## Datos locales y persistencia

[MobileLab](https://github.com/GianSandoval5/MobileLab) es un sandbox de desarrollo y CI. No requiere cuenta, Docker ni SDK para CRUD. La app intercambia JSON por HTTP. El servicio debe estar en ejecución para consultar o modificar el diario. La guía de vertidos puede calcularse sin red.

[El contrato local](mobilelab/data.yaml) declara `brews` y su [semilla sintética](mobilelab/seeds/brews.json). La [Data API](https://github.com/GianSandoval5/MobileLab/blob/master/docs/data-api.md) inicializa SQLite en `mobilelab/data.db` y aplica semillas a colecciones vacías al arrancar. Los cambios persisten al reiniciar. Si eliminas todos los documentos, pueden reaparecer las muestras al siguiente inicio.

| Acción de la app | Ruta usada |
| --- | --- |
| Cargar y actualizar el diario | `GET /api/brews` |
| Crear una taza o reemplazar su cata con el mismo ID | `PUT /api/brews/{id}` |
| Eliminar con confirmación | `DELETE /api/brews/{id}` y respuesta 204 |

El recurso también admite POST sobre la colección y GET y PATCH por ID. La ficha local se abre con la taza ya cargada. No hay autenticación en este contrato. El SDK de eventos de MobileLab es opcional y aquí no se utiliza.

Usa `mobilelab db status` para consultar los recuentos. Evita `db reset` en una base que quieras conservar porque borra los documentos. El historial interno vive en `mobilelab/mobilelab.db`. No compartas bases, archivos auxiliares, `.state.json`, información real ni credenciales. El [archivo de exclusiones](.gitignore) los mantiene fuera de Git.

<a id="calidad"></a>
## Verificación reproducible

```sh
npx prettier --check App.tsx index.ts src test tool
npx tsc --noEmit
npx eslint --config tool/eslint.config.mjs App.tsx src test tool/integration.ts
npx expo install --check
npx jest --ci --coverage --runInBand
npx expo export --platform android
npm audit --omit=dev --audit-level=high
MOBILELAB_BIN="$(command -v mobilelab)" python3 scripts/verify_mobilelab.py
```

- [Test unitarios](test/unit) y [pruebas de componentes](test/components) usan un reloj controlado, HTTP simulado y memoria solo en pruebas. Incluyen errores 401/403, validación de JSON, desconexión, tiempo de espera, pausa y reintentos. La cobertura se genera en `coverage/`.
- [La integración](scripts/verify_mobilelab.py) copia configuración y semillas en un directorio temporal, elige un puerto libre de loopback y ejecuta [el adaptador real en Node](tool/integration.ts). Inserta, lee y modifica, reinicia para verificar la edición, borra y reinicia otra vez para confirmar la ausencia. No toca la base del usuario.
- [GitHub Actions](.github/workflows/ci.yml) repite los controles. Puedes descargar `android-expo-bundle` de una [ejecución satisfactoria](https://github.com/GianSandoval5/gramo_y_gota/actions/workflows/ci.yml). En Linux x86-64, `python3 scripts/run_mobilelab_checks.py .` descarga el CLI con SHA-256 fijado y ejecuta la misma integración.
- [Resultados de la entrega](docs/registro.md). El [comando de Expo](https://docs.expo.dev/more/expo-cli/) genera recursos y bytecode Hermes en `dist/`. Un APK instalable requiere compilación nativa por separado.

<a id="codigo"></a>
## Arquitectura y estructura

[App.tsx](App.tsx) elige la URL, construye `LabJournal` con un cliente inyectable y entrega `DiaryStore` a `CoffeeApp`. Las vistas se suscriben al estado con `useSyncExternalStore`. La navegación usa una unión de pantallas tipada y admite el botón atrás de Android.

| Ruta | Responsabilidad |
| --- | --- |
| [src/features/brew/domain](src/features/brew/domain/coffee.ts) | Receta, taza, contrato Journal, plan de vertidos, reloj y comparación |
| [src/features/brew/data](src/features/brew/data/lab.ts) | DTO, serialización, validación de respuestas, HTTP y cancelación |
| [src/features/brew/presentation](src/features/brew/presentation) | Estado y operaciones, pantallas, etiquetas accesibles y componentes adaptables |
| [mobilelab](mobilelab) · [tool](tool) · [scripts](scripts) | Datos sintéticos, integración y vista previa |
| [test](test) · [docs](docs) | Pruebas, decisiones, límites y capturas |

### Sustituir el sandbox en producción

1. Acordar un contrato HTTPS para listar, guardar y eliminar. Definir propietario, paginación, identificadores no predecibles e idempotencia. Decidir cómo resolver ediciones concurrentes.
2. Crear un adaptador que implemente `Journal.list()`, `put(brew)` y `remove(id)`. Mapear el DTO remoto, normalizar tiempos a ISO UTC y validar en el servidor tanto los campos como la propiedad de cada registro.
3. Inyectar transporte con sesión y renovación acotada. Guardar credenciales de sesión en almacenamiento seguro. Probar expiración, 403, conflictos de edición, 429 y pérdida de red. No incluir secretos administrativos en el cliente.
4. Seleccionar el nuevo repositorio en `App.tsx`, ejecutar las mismas pruebas de contrato contra un entorno de pruebas y retirar semillas, acceso HTTP local y mensajes de demostración antes de distribuir.

<a id="futuro"></a>
## Límites y hoja de ruta

Solo hay un perfil de demostración y una pauta de filtrado. La comparación es descriptiva y no establece causalidad. Usa una balanza externa y mantén abierta la guía. Cerrar la app descarta el cronómetro y los borradores. No hay sincronización en la nube, cola sin conexión, alertas en segundo plano ni backend de producción conectado.

Próximos pasos propuestos, sin fecha comprometida, son guardar borradores recuperables, permitir recetas de vertido personalizadas y verificar la experiencia con TalkBack y VoiceOver en dispositivos reales.

## Comunidad y licencia

[Contribuir](CONTRIBUTING.md) · [Conducta](CODE_OF_CONDUCT.md) · [Seguridad](SECURITY.md) · [Cambios](CHANGELOG.md) · [Plantillas de incidencias](.github/ISSUE_TEMPLATE) · [Plantilla de PR](.github/PULL_REQUEST_TEMPLATE.md)

Código original bajo [licencia MIT](LICENSE). Cada dependencia conserva su licencia. Consulta los [avisos de terceros](THIRD_PARTY_NOTICES.md).

## Conecta con Gian Sandoval

**Gian Sandoval — Arquitecto Mobile**

Si la guía te ayudó a repetir una buena taza, te invito a dejar una ⭐ en el repositorio.

[GitHub](https://github.com/GianSandoval5) · [LinkedIn](https://www.linkedin.com/in/giansandoval/) · [Web](https://giansandoval.com)
