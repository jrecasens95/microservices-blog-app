# Client

Frontend React de la demo de blog, construido con Vite.

Normalmente se ejecuta dentro de Kubernetes con Skaffold desde la raiz del repo:

```bash
skaffold dev
```

Para desarrollo aislado:

```bash
npm ci
npm run dev
```

En modo aislado necesitaras exponer o proxyear las rutas `/posts` y
`/posts/:id/comments`.
