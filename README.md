# 📊🤖 Camino al Ingreso

App de estudio para preparar el **Curso de Preingreso a la Tecnicatura Superior en Ciencia de Datos e Inteligencia Artificial** (IFTS – Agencia de Habilidades para el Futuro, CABA).

Funciona **sin internet** y guarda todo el progreso en una **base de datos dentro del dispositivo** (IndexedDB). Se puede usar en:

| Plataforma | Archivo | Cómo se instala |
|---|---|---|
| Windows | `CaminoAlIngreso-x.y.z-portable.exe` | Doble clic, no requiere instalación |
| Windows | `CaminoAlIngreso-x.y.z-instalador.exe` | Instalador con acceso directo en el escritorio |
| Android (celular / tablet) | `CaminoAlIngreso-android.apk` | Descargar y abrir; permitir "instalar apps de origen desconocido" |
| iPhone / iPad / cualquier navegador | GitHub Pages | Abrir la página y tocar "Agregar a pantalla de inicio" |

## Contenido

Cuatro materias del preingreso, cada una con **lecciones** (explicación + ejemplos resueltos), **actividades de práctica** ilimitadas con corrección y explicación, y **evaluaciones parciales**:

| Materia | Temas | Parciales |
|---|---|---|
| 🎓 IFOTENS – Formación Técnica Superior | 4 | 1 |
| 📖 ECOPE – Comprensión y Producción Escrita | 5 (incluye comprensión lectora) | 2 |
| 🔢 IPEMAT – Pensamiento Matemático | 7 | 3 |
| 💻 IPC – Pensamiento Computacional | 4 | 2 |

- **Pool de preguntas:** ~230 preguntas fijas + **40 generadores** que crean ejercicios de matemática y algoritmos con números distintos cada vez (binario, determinantes, sistemas 2×2, estadística, funciones, pruebas de escritorio, etc.). Cada intento de evaluación trae preguntas diferentes y prioriza las que todavía no se vieron.
- **Ejercicios en papel:** las preguntas marcadas "✏️ Resolvé en papel" se resuelven en la hoja y después se elige o escribe el resultado.
- **Parciales:** 10 preguntas, se aprueban con 70% y se pueden repetir sin límite.
- **Examen final (simulacro):** se desbloquea al aprobar todos los parciales. Igual que el examen real: **ECOPE 25 preguntas + IPEMAT 25 preguntas**, 2 horas cada parte, secuencial (sin volver atrás). También hay modo práctica sin tiempo. Al terminar muestra nota, resultado por tema, temas para repasar y la corrección completa.
- **Historial** de todos los intentos, varios perfiles, modo oscuro, letra grande y copia de seguridad (exportar/importar JSON).

## Cómo obtener los instaladores (GitHub Actions)

El workflow `.github/workflows/build.yml` compila todo automáticamente:

1. Subí este proyecto a un repositorio de GitHub (rama `main`).
2. En **Settings → Pages**, elegí *Source: GitHub Actions* (para la versión web).
3. Cada push a `main` genera los archivos en la pestaña **Actions** (sección *Artifacts*).
4. Para publicar una versión descargable, creá un tag:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
   Se crea un **Release** con el `.exe` y el `.apk` listos para descargar.

## Desarrollo local

```bash
npm install
npm start                 # abre la app de escritorio (Electron)
npm run serve             # versión web en http://localhost:8080
npm run dist:win          # compila el .exe (en Windows)
npx cap add android && npm run apk   # APK (requiere Android SDK + JDK 17)
```

## Estructura

```
www/                  App web (HTML/CSS/JS sin dependencias)
  js/db.js            Base de datos local (IndexedDB)
  js/engine.js        Motor de preguntas (7 tipos: opción única, múltiple, V/F, numérica, ordenar, unir, completar)
  js/app.js           Pantallas, práctica, parciales, final, historial
  js/content/*.js     Lecciones, preguntas y generadores de cada materia
electron/main.js      Ventana de Windows
capacitor.config.json Configuración de Android
```

Para agregar preguntas, editá el `pool` del tema correspondiente en `www/js/content/`.

> Los textos de lectura de ECOPE son originales de esta app (el examen real usa fragmentos de una novela que tiene derechos de autor).
