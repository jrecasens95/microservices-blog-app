# Microservices Blog App

Demo de blog construida con React, Node.js, Express, eventos y Kubernetes.

La aplicacion permite crear posts y comentarios. Los comentarios pasan por un
servicio de moderacion antes de mostrarse como aprobados o rechazados.

## Arquitectura

- `client`: frontend React.
- `posts`: crea y guarda posts en memoria.
- `comments`: crea comentarios por post y los mantiene como `pending`.
- `moderation`: aprueba o rechaza comentarios. Rechaza comentarios que contienen `orange`.
- `query`: mantiene la vista agregada de posts con comentarios para el frontend.
- `event-bus`: recibe eventos y los reenvia a todos los servicios.

Flujo principal:

```text
client -> posts -> event-bus -> query
client -> comments -> event-bus -> moderation -> event-bus -> comments -> event-bus -> query
```

## Puertos

| Servicio | Puerto |
| --- | --- |
| client | 3000 |
| posts | 4000 |
| comments | 4001 |
| query | 4002 |
| moderation | 4003 |
| event-bus | 4005 |

## Ejecutar con Kubernetes

Requisitos:

- Docker
- Kubernetes local, por ejemplo Docker Desktop, Minikube o Kind
- Ingress NGINX
- Skaffold
- Node 20.19+ o 22.12+ para desarrollo local

Ejecuta:

```bash
make up
```

Abre:

```text
http://localhost
```

Si `make up` indica que no hay un contexto Kubernetes activo, inicia o
selecciona tu cluster local antes de volver a ejecutarlo:

```bash
kubectl config current-context
kubectl config get-contexts
kubectl config use-context docker-desktop   # Docker Desktop
minikube start                              # Minikube
kind create cluster                         # Kind
```

Cuando `kubectl` no tiene contexto activo, Skaffold no puede desplegar y puede
terminar intentando conectar con `http://localhost:8080`.

Nota: `docker context ls` y `kubectl config get-contexts` muestran cosas
distintas. El contexto Kubernetes `docker-desktop` solo aparece despues de
activar Kubernetes en Docker Desktop.

## Ejecutar demo local sin Kubernetes

Si no tienes Skaffold o Kubernetes listo, puedes levantar la misma app con
Docker Compose:

Ejecuta:

```bash
make demo-up
```

Abre:

```text
http://localhost:8080
```

Comandos utiles:

```bash
make help          # ver todos los comandos
make install       # instalar dependencias
make test          # build del frontend + sintaxis de servicios
make run           # desplegar una vez en Kubernetes
make down          # borrar recursos Kubernetes
make status        # ver pods/services/ingress
make logs          # seguir logs
make client-dev    # levantar solo el frontend con Vite
make demo-up       # demo local con Docker Compose
make demo-down     # parar demo local
```

## Notas

Esta es una demo educativa. Los datos se guardan en memoria, asi que se pierden
cuando reinicias los pods. No usa base de datos ni autenticacion.

El frontend usa Vite y funciona con Node 20.19+ o 22.12+:

```bash
cd client
npm ci
npm run dev
```
