# El Ojo de Giuseppe · NotCo

Experiencia interactiva molecular inspirada en **Giuseppe**, la inteligencia artificial chilena de **NotCo**, desarrollada para **Chile Re-Descubre** (CRTIC / ACHIPEC / Congreso Futuro).

## Stack Técnico
- **Vite + React 19 + TypeScript**
- **HTML5 Canvas 2D (`60 FPS`) + Pointer Events Multitáctiles**
- **Framer Motion + GSAP** para transiciones editoriales y microinteracciones
- **Web Audio API procedural** (`OrganicAudio`)
- **Assets pre-procesados en RGBA `.webp`** en `/public/assets/` (`~2.2 MB` totales optimizados para CDN de Vercel)

## Desarrollo Local
```bash
npm install
npm run dev
```

## Build & Deploy en Vercel
```bash
npm run build
```
Configuración lista en `vercel.json` (`framework: "vite"`, `outputDirectory: "dist"`).

