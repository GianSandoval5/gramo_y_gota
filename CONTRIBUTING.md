# Contribuir a Gramo y Gota

Gracias por probar la guía con tu balanza. Para reportar un fallo, usa una receta sintética y explica qué apareció al pausar, guardar o reabrir. Las vulnerabilidades siguen [otro canal](SECURITY.md).

1. Crea una rama desde main. Instala Node 24 y Python 3, sigue el [arranque local](README.md#instalacion) y trabaja en un cambio por PR.
2. Añade una prueba que reproduzca el caso. Verifica que las diferencias sumen el agua total, que cancelar no borre una taza y que los mensajes se entiendan con lector de pantalla.
3. Ejecuta la secuencia siguiente. El último paso usa el CLI 1.1.0 en PATH y un directorio temporal.

```sh
npm ci --ignore-scripts
npx prettier --check App.tsx index.ts src test tool
npx tsc --noEmit
npx eslint --config tool/eslint.config.mjs App.tsx src test tool/integration.ts
npx expo install --check
npx jest --ci --coverage --runInBand
npx expo export --platform android
npm audit --omit=dev --audit-level=high
python3 scripts/verify_mobilelab.py
```

Incluye los resultados y las limitaciones del cambio. No subas bases, capturas con datos reales ni secretos. El código original se distribuye bajo [MIT](LICENSE). Respeta el [código de conducta](CODE_OF_CONDUCT.md).
