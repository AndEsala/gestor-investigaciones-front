# Documentación de arquitectura del proyecto

Este documento define la **estructura de carpetas** y la **arquitectura** del frontend. Es la fuente de verdad para el desarrollo del proyecto y debe respetarse en todas las implementaciones.

---

## Estructura de carpetas

```
src/
├── assets/          # Imágenes, estilos globales
├── components/      # Componentes reutilizables (ej. TaskItem.vue, BaseButton.vue)
├── views/           # Vistas de página completa (ej. ProjectList.vue, ProjectDetail.vue)
├── router/          # Configuración de vue-router (index.js)
├── stores/          # Archivos de Pinia (ej. useProjectStore.js)
├── services/        # Configuración de Axios (ej. api.js)
└── App.vue
```

---

## Descripción de cada directorio

| Carpeta / archivo | Propósito |
|-------------------|-----------|
| **assets/** | Recursos estáticos: imágenes, iconos, fuentes y estilos globales (CSS/SCSS). No incluye estilos encapsulados por componente. |
| **components/** | Componentes Vue reutilizables en toda la aplicación (ej. `TaskItem.vue`, `BaseButton.vue`). Componentes pequeños y sin lógica de ruta. |
| **views/** | Vistas de página completa asociadas a rutas (ej. `ProjectList.vue`, `ProjectDetail.vue`). Componen uno o varios componentes y representan una pantalla. |
| **router/** | Configuración de vue-router. Archivo principal: `index.js` (rutas y navegación). |
| **stores/** | Stores de Pinia para estado global (ej. `useProjectStore.js`). Un archivo por dominio o módulo. |
| **services/** | Configuración y wrappers de Axios u otros clientes HTTP (ej. `api.js`). Llamadas a la API centralizadas. |
| **App.vue** | Componente raíz de la aplicación (layout principal, router-view, etc.). |

---

## Convenciones de uso

- **components/**: Solo componentes reutilizables. Nombres descriptivos en PascalCase (ej. `BaseButton.vue`, `TaskItem.vue`).
- **views/**: Una vista por pantalla principal. Nombres que reflejen la página (ej. `ProjectList.vue`, `ProjectDetail.vue`).
- **router/**: Definir todas las rutas en `index.js` y asociarlas a componentes en `views/`.
- **stores/**: Un store por dominio (proyectos, tareas, usuarios, etc.). Prefijo `use` y sufijo `Store` (ej. `useProjectStore.js`).
- **services/**: Un cliente base (ej. `api.js`) y, si se necesita, módulos por recurso (ej. `projectService.js`).

Toda nueva funcionalidad, módulo o componente debe implementarse respetando esta estructura.
