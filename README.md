# José Molina · Psicología

Sitio web estático multipágina para José Molina Jiménez, psicólogo sanitario en Logroño. Está desarrollado con HTML, CSS y JavaScript sin dependencias ni proceso de compilación.

## Páginas

- `index.html` — Inicio
- `sobre-mi.html` — Sobre mí
- `especialidades.html` — Especialidades
- `enfoque.html` — Mi enfoque
- `trayectoria.html` — Trayectoria
- `contacto.html` — Contacto

## Desarrollo local

```bash
python3 -m http.server 8000
```

Después, abre `http://localhost:8000`. El sitio usa rutas relativas y funciona también bajo un subdirectorio de GitHub Pages.

## Antes de publicar

Sustituye el símbolo provisional de `assets/icons/logo-mark.svg` por el logotipo oficial y completa en `contacto.html` los datos profesionales verificados: teléfono, correo, dirección, horario y canales de contacto. En `trayectoria.html` hay un bloque reservado para titulaciones, colegiación y formación acreditada.

Las imágenes web optimizadas están en formato WebP; los PNG se conservan como originales de trabajo. Las fuentes se sirven localmente. La PWA se configura en `manifest.webmanifest` y `service-worker.js`.
