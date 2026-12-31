# YEMER RHYTHM

Servidor en desarrollo para Sonolus, enfocado en charts estilo osu!mania de 2K, 3K y 4K.

## Estado actual

- Conversión de archivos `.osu` de osu!mania a datos del motor Sonolus Mania.
- Compatibilidad validada para charts 2K, 3K y 4K.
- Conversión de notas normales y notas largas (holds).
- Validaciones para archivos vacíos, carriles no admitidos, notas fuera de carril y offsets inválidos.
- Generador de una skin original YEMER RHYTHM.
- Preparación del motor Mania y validación estructural del paquete con el empaquetador oficial de Sonolus.
- Comando para incluir portada y audio en los recursos de un nivel.
- Pruebas de integración del comando: generación de archivos del nivel, copia exacta de portada/audio y rechazo de entradas incompletas.

**Importante:** el repositorio todavía no ofrece un catálogo público listo para jugar. La conversión de charts y las pruebas del empaquetado no sustituyen una prueba real dentro de Sonolus. Aún faltan integrar recursos completos, publicar el servidor y validar la experiencia en el cliente Android.

## Requisitos

- Node.js 22 o superior
- npm

## Instalación

```bash
npm install
```

## Comandos

```bash
npm test
npm run skin:generate
npm run prepare:engine
npm run level:create -- chart.osu practica-4k "Práctica 4K" "Artista" "YEMER" 1 0
npm run level:create -- chart.osu practica-4k "Práctica 4K" "Artista" "YEMER" 1 0 cover.png bgm.mp3
npm run pack
```

El último ejemplo copia los archivos indicados al directorio del nivel con los nombres `cover.png` y `bgm.mp3`. Deben ser archivos válidos y el usuario debe tener permiso para utilizarlos. El comando espera ambos archivos juntos; no acepta solo uno. `npm test` incluye pruebas de integración que verifican la creación de los archivos, la copia de ambos recursos y el rechazo cuando falta uno.

Para iniciar el servidor, primero debe existir el directorio `pack/` generado por el empaquetador y configurarse `PUBLIC_ADDRESS` con la URL pública real:

```bash
PUBLIC_ADDRESS=https://tu-dominio.example npm start
```

La variable anterior es un ejemplo; debe reemplazarse por la dirección real del despliegue. El servidor usa `PORT` si está definido y, de lo contrario, escucha en el puerto 3000.

## Conversor

El módulo `src/charts.js` exporta `convertOsuManiaChart(osuText, offset)`. Recibe el contenido de un archivo `.osu` como texto y devuelve el número de carriles, la cantidad de notas y los datos de nivel generados por `sonolus-mania-engine`.

El comando `npm run level:create -- <chart.osu> <nombre> <título> <artistas> <autor> [dificultad] [offset] [cover.png bgm.mp3]` genera `source/levels/<nombre>/item.json` y `data.json`. Si se proporcionan los dos últimos archivos, también los copia como `cover.png` y `bgm.mp3`. El archivo `data.json` se guarda como JSON normal porque `@sonolus/pack` se encarga de procesarlo y generar el recurso comprimido.

## Próximos pasos

1. Validar niveles reales con portada y audio mediante el empaquetador oficial.
2. Completar y validar los recursos de skin, fondo, efectos y partículas.
3. Configurar el catálogo del servidor.
4. Desplegarlo y probarlo desde Sonolus en Android.

## Despliegue en Render

El repositorio incluye `render.yaml` para crear el servicio web desde un Blueprint de Render.

1. Con ayuda de un padre, madre o tutor, iniciar sesión o crear una cuenta de Render si hace falta.
2. En Render, elegir **New → Blueprint** y conectar el repositorio `yemersonrivera/yemer-rhythm`.
3. Revisar el servicio detectado como `yemer-rhythm` y confirmar el despliegue.
4. Esperar a que termine la compilación. Render asignará una URL pública y la aplicación la detectará mediante `RENDER_EXTERNAL_URL`.
5. Abrir `https://TU-DOMINIO/health` y comprobar que responde con estado `ok`. Después, agregar la URL base como servidor en Sonolus.

El plan gratuito puede suspender el servicio cuando no recibe tráfico, por lo que el primer acceso puede tardar en despertar. El despliegue todavía debe completarse y probarse desde el cliente Sonolus Android.
