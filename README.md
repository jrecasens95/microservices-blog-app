# Microservices Blog App

A small event-driven blog application built with React, Node.js, Express,
Docker, Kubernetes and Skaffold.

The app lets users create posts and comments. Comments are published as
`pending`, sent through a moderation service, and later updated as `approved` or
`rejected`.

This project is intended as a learning-friendly microservices example: every
service is intentionally small, the event flow is easy to inspect, and the app
can run either with Docker Compose or with a local Kubernetes cluster.

## Features

- React + Vite frontend styled with Tailwind CSS
- Separate services for posts, comments, moderation, query aggregation and event
  distribution
- Event-driven communication through a lightweight event bus
- Local Docker Compose demo with an NGINX gateway
- Kubernetes manifests for all services
- Skaffold workflow for local Kubernetes development
- Makefile shortcuts for common setup, build and run tasks

## Architecture

```text
                    +----------------+
                    |     client     |
                    +--------+-------+
                             |
             +---------------+----------------+
             |                                |
             v                                v
      +------+-------+                +-------+--------+
      |    posts     |                |    comments    |
      +------+-------+                +-------+--------+
             |                                |
             v                                v
      +------+-------------------------------+--------+
      |                 event-bus                      |
      +------+-------------------------------+--------+
             |                               |
             v                               v
      +------+-------+                +------+---------+
      |    query     |                |   moderation   |
      +--------------+                +------+---------+
                                             |
                                             v
                                      event-bus again
```

Main event flow:

```text
Post:
client -> posts -> event-bus -> query

Comment:
client -> comments -> event-bus -> moderation
moderation -> event-bus -> comments -> event-bus -> query
```

## Services

| Service | Description | Port |
| --- | --- | --- |
| `client` | React/Vite frontend | `3000` |
| `posts` | Creates posts and emits `PostCreated` events | `4000` |
| `comments` | Creates comments and handles moderation updates | `4001` |
| `query` | Builds the read model consumed by the frontend | `4002` |
| `moderation` | Approves/rejects comments. Rejects text containing `orange` | `4003` |
| `event-bus` | Stores and broadcasts events to all services | `4005` |

## Requirements

For the Docker Compose demo:

- Docker
- Docker Compose

For the Kubernetes workflow:

- Docker
- Kubernetes local cluster, such as Docker Desktop, Minikube or Kind
- NGINX Ingress Controller
- Skaffold
- `kubectl`

For local frontend/service development:

- Node.js `20.19+` or `22.12+`
- npm

## Quick Start With Docker Compose

This is the easiest way to try the project locally.

```bash
make demo-up
```

Open:

```text
http://localhost:8080
```

Useful commands:

```bash
make demo-status
make demo-logs
make demo-restart
make demo-down
```

## Run With Kubernetes And Skaffold

Make sure your local Kubernetes context is active:

```bash
kubectl config current-context
```

Then start the app:

```bash
make up
```

Open:

```text
http://localhost
```

Stop and remove the Kubernetes resources:

```bash
make down
```

Other Kubernetes helpers:

```bash
make run       # build and deploy once
make status    # show pods, services and ingress
make logs      # follow service logs
make restart   # restart all deployments
```

## Development

Install dependencies:

```bash
make install
```

Build the frontend:

```bash
make build
```

Run basic checks:

```bash
make test
```

Run the frontend by itself:

```bash
make client-dev
```

By default this starts Vite at:

```text
http://localhost:5173
```

When running only the frontend, the backend services still need to be available
for API requests to work.

## API Routes

The frontend uses relative URLs and the gateway/proxy routes them to the correct
service.

| Method | Route | Target service |
| --- | --- | --- |
| `GET` | `/posts` | `query` |
| `POST` | `/posts/create` | `posts` |
| `POST` | `/posts/:id/comments` | `comments` |

## Project Structure

```text
.
├── client/          # React + Vite + Tailwind frontend
├── posts/           # Posts service
├── comments/        # Comments service
├── query/           # Read-model service
├── moderation/      # Comment moderation service
├── event-bus/       # Event relay/history service
├── infra/
│   ├── k8s/         # Kubernetes manifests
│   └── nginx/       # Docker Compose gateway config
├── docker-compose.yml
├── skaffold.yaml
└── Makefile
```

## Troubleshooting

### `localhost:3000` appears in the logs

When using `make up`, the Vite log comes from inside the Kubernetes pod. Open
the app through the Ingress instead:

```text
http://localhost
```

For Docker Compose, open:

```text
http://localhost:8080
```

### `/posts` returns HTML instead of JSON

That means the request is reaching the frontend server instead of the API
gateway/proxy. Use the correct entrypoint:

- Kubernetes/Skaffold: `http://localhost`
- Docker Compose: `http://localhost:8080`

### No Kubernetes context is active

Start or select a local cluster:

```bash
kubectl config get-contexts
kubectl config use-context docker-desktop
```

For Minikube or Kind:

```bash
minikube start
kind create cluster
```

### Comment moderation behavior

Comments containing `orange` are rejected by the moderation service. Other
comments are approved.

## Notes

- Data is stored in memory only.
- Restarting services clears their local state.
- The event bus also keeps its event history in memory.
- There is no database, authentication, authorization or production-grade
  message broker.
- This is a demo project designed to make microservice communication easy to
  understand.

## License

This repository does not currently include a license file. Add one before
publishing if you want to define how others may use the project.
