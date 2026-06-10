SHELL := /bin/sh

APP_HOST ?= localhost
APP_PORT ?= 8080
CLIENT_PORT ?= 5173
DOCKER_COMPOSE ?= docker compose

SERVICES := client posts comments query moderation event-bus

.PHONY: help install install-client install-services build test audit up run down status logs restart clean client-dev client-build host-check demo-up demo-down demo-status demo-logs demo-restart k8s-up k8s-run k8s-down k8s-status k8s-logs k8s-restart require-skaffold require-kubectl require-k8s-context

help:
	@echo "Microservices Blog App"
	@echo ""
	@echo "Uso:"
	@echo "  make install       Instala dependencias de todos los servicios"
	@echo "  make build         Compila el frontend"
	@echo "  make test          Verifica sintaxis de servicios y build del frontend"
	@echo "  make audit         Ejecuta npm audit en todos los paquetes"
	@echo "  make up            Levanta toda la app en Kubernetes con Skaffold"
	@echo "  make run           Construye y despliega una vez en Kubernetes"
	@echo "  make down          Borra los recursos Kubernetes"
	@echo "  make status        Muestra pods, services e ingress"
	@echo "  make logs          Sigue logs de Kubernetes"
	@echo "  make client-dev    Levanta solo el frontend con Vite"
	@echo "  make demo-up       Levanta demo local con Docker Compose en localhost:8080"
	@echo "  make demo-down     Para la demo Docker Compose"
	@echo "  make clean         Elimina builds locales"
	@echo ""
	@echo "Variables:"
	@echo "  APP_HOST=$(APP_HOST)"
	@echo "  APP_PORT=$(APP_PORT)"
	@echo "  CLIENT_PORT=$(CLIENT_PORT)"

install: install-client install-services

install-client:
	cd client && npm ci

install-services:
	@for service in posts comments query moderation event-bus; do \
		echo "Installing $$service"; \
		(cd $$service && npm ci); \
	done

build:
	cd client && npm run build

test:
	cd client && npm run build
	@for service in posts comments query moderation event-bus; do \
		echo "Checking $$service"; \
		node --check $$service/index.js; \
	done

audit:
	@for service in $(SERVICES); do \
		echo "Auditing $$service"; \
		(cd $$service && npm audit --audit-level=moderate); \
	done

host-check:
	@if [ "$(APP_HOST)" = "localhost" ] || [ "$(APP_HOST)" = "127.0.0.1" ]; then \
		echo "$(APP_HOST) does not need an /etc/hosts entry"; \
	elif grep -q "[[:space:]]$(APP_HOST)$$" /etc/hosts; then \
		echo "$(APP_HOST) is configured in /etc/hosts"; \
	else \
		echo "Missing hosts entry: 127.0.0.1 $(APP_HOST)"; \
		echo "Add it before opening http://$(APP_HOST)"; \
	fi

up: k8s-up

run: k8s-run

down: k8s-down

status: k8s-status

logs: k8s-logs

restart: k8s-restart

demo-up: host-check
	APP_PORT=$(APP_PORT) $(DOCKER_COMPOSE) up --build -d --force-recreate
	@echo "Demo running at http://$(APP_HOST):$(APP_PORT)"
	@echo "Use 'make demo-logs' to follow logs and 'make demo-down' to stop it."

demo-down:
	APP_PORT=$(APP_PORT) $(DOCKER_COMPOSE) down

demo-status:
	APP_PORT=$(APP_PORT) $(DOCKER_COMPOSE) ps

demo-logs:
	APP_PORT=$(APP_PORT) $(DOCKER_COMPOSE) logs -f

demo-restart:
	APP_PORT=$(APP_PORT) $(DOCKER_COMPOSE) restart

require-skaffold:
	@command -v skaffold >/dev/null 2>&1 || { \
		echo "skaffold is not installed."; \
		echo ""; \
		echo "Install it for the Kubernetes workflow:"; \
		echo "  brew install skaffold"; \
		echo ""; \
		echo "Or run the local Docker demo instead:"; \
		echo "  make demo-up"; \
		exit 1; \
	}

require-kubectl:
	@command -v kubectl >/dev/null 2>&1 || { \
		echo "kubectl is not installed."; \
		echo ""; \
		echo "Install kubectl and start a local Kubernetes cluster,"; \
		echo "or run the local Docker demo instead:"; \
		echo "  make demo-up"; \
		exit 1; \
	}

require-k8s-context: require-kubectl
	@kubectl config current-context >/dev/null 2>&1 || { \
		echo "No active Kubernetes context is configured."; \
		echo ""; \
		echo "Start or select a local Kubernetes cluster before using Skaffold."; \
		echo "Examples:"; \
		echo "  Docker Desktop: enable Kubernetes, verify 'kubectl config get-contexts',"; \
		echo "                  then run 'kubectl config use-context docker-desktop'"; \
		echo "  Minikube:       minikube start"; \
		echo "  Kind:           kind create cluster"; \
		echo ""; \
		echo "For a Kubernetes-free local run, use:"; \
		echo "  make demo-up"; \
		exit 1; \
	}

k8s-up: require-skaffold require-k8s-context host-check
	skaffold dev

k8s-run: require-skaffold require-k8s-context host-check
	skaffold run

k8s-down: require-skaffold require-k8s-context
	skaffold delete

k8s-status: require-k8s-context
	kubectl get pods,svc,ingress

k8s-logs: require-k8s-context
	kubectl logs -f -l app --all-containers=true --max-log-requests=20

k8s-restart: require-k8s-context
	kubectl rollout restart deployment/client-depl deployment/posts-depl deployment/comments-depl deployment/query-depl deployment/moderation-depl deployment/event-bus-depl

client-dev:
	cd client && npm run dev -- --host 127.0.0.1 --port $(CLIENT_PORT)

client-build:
	cd client && npm run build

clean:
	rm -rf client/dist
