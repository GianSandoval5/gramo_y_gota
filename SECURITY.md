# Seguridad de Gramo y Gota

El mantenimiento se centra en la rama principal. El proyecto usa muestras sintéticas y MobileLab 1.1.0 en una red de desarrollo. No envíes información personal. La configuración local usa HTTP sin autenticación y cualquier equipo con acceso podría cambiar o borrar datos. Mantén el enlace en loopback y utiliza redirección USB cuando puedas.

## Reporte privado

Si GitHub muestra un canal privado en la sección Security de este repositorio, puedes utilizarlo. También puedes solicitar por [mensaje privado a Gian Sandoval](https://www.linkedin.com/in/giansandoval/) un canal confidencial acordado. En el primer contacto indica solo el proyecto y que se trata de un asunto de seguridad. No incluyas pruebas de explotación, secretos ni registros allí ni en issues públicos.

Una vez acordado el canal, indica el commit, sistema, versión de Expo, impacto y pasos mínimos con datos ficticios. Coordinaremos la reproducción, la corrección y el momento de comunicarla antes de hacer públicos los detalles.

Revisa los avisos de dependencias con `npm audit --omit=dev`. El flujo de CI interrumpe el proceso ante avisos altos o críticos. No fuerces cambios mayores de Expo sin repetir las pruebas y la exportación.
