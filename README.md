# Del Modelo al Sistema

Herramienta interactiva de apoyo para la **Masterclass ACIEM · Sesión 02 — Diseña Procesos Autónomos con IA · Introducción a n8n**.

Cinco módulos web, 100% estáticos, sin backend:

1. **ER Interactivo** — cardinalidad 1:1, 1:N, N:M con ejemplos en vivo.
2. **Constructor de Entidades** — sugiere entidades y relaciones según el dominio (delivery, clínica, e-commerce, hotel, biblioteca, educación).
3. **ER → SQL → API REST** — pipeline que regenera SQL y endpoints cada vez que editas la entidad.
4. **ER vs UML** — comparador lado a lado (datos en reposo vs. objetos con comportamiento).
5. **Quiz de cardinalidad** — 5 escenarios con feedback inmediato.

## Correr en local

No hay build. Abre `index.html` con doble clic en cualquier navegador moderno, o sirve la carpeta con cualquier servidor estático:

```bash
# cualquiera de estas funciona
python3 -m http.server 8000
npx serve .
```

## Deploy a Vercel

### Opción A — arrastrar y soltar (la más rápida)

1. Entra a <https://vercel.com/new>.
2. Arrastra la carpeta completa al área de upload.
3. Confirma el nombre del proyecto y haz clic en **Deploy**.
4. Recibirás una URL tipo `https://del-modelo-al-sistema.vercel.app`.

### Opción B — desde git (recomendada a largo plazo)

```bash
# 1. inicializar git en la carpeta
git init
git add .
git commit -m "Initial: Del Modelo al Sistema"

# 2. crear repo remoto y empujar
gh repo create del-modelo-al-sistema --public --source=. --push

# 3. en vercel.com → Add New → Project → Import from GitHub
#    elige el repo; Vercel detecta que es estático y hace deploy automático
```

Cada `git push` re-despliega solo.

### Opción C — CLI de Vercel

```bash
npm i -g vercel
vercel           # preview
vercel --prod    # producción
```

## Estructura

```
del-modelo-al-sistema/
├── index.html       # HTML + CSS (todo inline)
├── modules.js       # lógica de los 5 módulos (vanilla JS)
├── vercel.json      # headers de seguridad + clean URLs
├── .gitignore
└── README.md
```

## Personalización rápida

- **Colores / marca**: variables CSS en el bloque `:root` de `index.html` (navy, orange, green, etc.).
- **Contenido del quiz**: array `questions` en `modules.js` (línea ~589).
- **Plantillas del Constructor de Entidades**: objeto `templates` en `modules.js` (línea ~172).
- **Presets del pipeline ER→SQL→API**: objeto `presets` en `modules.js` (línea ~410).

## Créditos

Diseño e implementación: **Ing. Santiago Murillo Valencia** para ACIEM.
