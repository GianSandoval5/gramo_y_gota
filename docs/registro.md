# Registro de la entrega del 18 de diciembre de 2026

**Gramo y Gota** · React Native con Expo · 18 de diciembre de 2026, Lima. Repositorio [GianSandoval5/gramo_y_gota](https://github.com/GianSandoval5/gramo_y_gota).

## Selección

Se revisaron los repositorios de GianSandoval5 y las solicitudes anteriores de la serie, entre ellas Tinta Clara, Casa en Capas, Mesa Compartida, Mudanza en Orden, Compra con Pausa, Sin Luz con Plan y Garantía a Mano. Se evitó repetir un inventario doméstico o un organizador de gastos. En esta entrega la tarea central es guiar un proceso físico con metas de balanza y descubrir qué cambió al repetir una receta.

- La [guía de filtrado de la Specialty Coffee Association](https://sca.coffee/s/best-practices-two-cup-pour-over-brewer.pdf) sirvió para estudiar el problema de medidas y tiempos. La pauta del proyecto es una decisión de diseño propia, sin certificación ni garantía sensorial.
- [CoffeeShotTimer](https://github.com/jodli/CoffeeShotTimer) ilustra el interés en medir extracciones de espresso. El enfoque elegido es un filtrado manual en tres vertidos, con comparación explícita de variables. No se importaron código ni diseños.
- Se contrastaron el [CLI de Expo](https://docs.expo.dev/more/expo-cli/), las dependencias resueltas del SDK y el [contrato de MobileLab](https://github.com/GianSandoval5/MobileLab/blob/master/docs/data-api.md). La repetibilidad del diario se comprobó sobre SQLite.

## Verificaciones de la entrega original

| Comprobación | Resultado |
| --- | --- |
| Instalación limpia | Node 24.24.0, npm 11.21.3 y `npm ci --ignore-scripts` |
| Prettier, TypeScript estricto, ESLint y `expo install --check` | Correctos |
| Jest | 22 de 22 en 4 suites. 219 de 229 líneas de src, 95,63 % según lcov. Ramas 90 % |
| Regla de agua | 321 dosis × 5 proporciones × 3 tiempos. Se corrigieron 9 casos de redondeo y se repitió la matriz completa |
| MobileLab 1.1.0 | Adaptador TypeScript, alta, lectura, edición, reinicio, verificación, baja y segundo reinicio correctos en un directorio aislado |
| Expo Android | Exportación Hermes completada. No se generó APK ni se probó un dispositivo nativo |
| Expo Web | Carga, guía, descarte, diario, comparación, edición y eliminación en Chromium con servicio real. Navegación adicional a 320 y 820 px |
| Auditoría de producción | 0 altas, 0 críticas y 3 entradas moderadas en minimatch, @expo/fingerprint y expo. Licencias de producción revisadas por el publicador local |

## Actualización para GitHub

Se mantuvo Expo SDK 58 y se actualizaron Expo, jest-expo y node-forge. El proyecto fija minimatch 11.0.19 para @expo/fingerprint. El [flujo de CI](../.github/workflows/ci.yml) comprueba la compatibilidad de Expo, genera la huella de Android y audita las dependencias de producción. Para revisar también las dependencias de desarrollo ejecuta `npm audit` desde la raíz del proyecto.
