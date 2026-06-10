SHELL := /bin/sh

APP_HOST ?= localhost
CLIENT_PORT ?= 5173

SERVICES := client posts comments query moderation event-bus

.PHONY: help install install-client install-services build test audit up run down status logs restart clean client-dev client-build host-check

help:
	@echo "Microservices Blog App"
	@echo ""
	@echo "Uso:"
	@echo "  make install       Instala dependencias de todos los servicios"
	@echo "  make build         Compila el frontend"
	@echo "  make test          Verifica sintaxis de servicios y build del frontend"
	@echo "  make audit         Ejecuta npm audit en todos los paquetes"
	@echo "  make up            Levanta toda la app con Skaffold en modo dev"
	@echo "  make run           Construye y despliega una vez con Skaffold"
	@echo "  make down          Borra los recursos Kubernetes de la app"
	@echo "  make status        Muestra pods, services e ingress"
	@echo "  make logs          Sigue logs de los pods de la app"
	@echo "  make client-dev    Levanta solo el frontend con Vite"
	@echo "  make clean         Elimina builds locales"
	@echo ""
	@echo "Variables:"
	@echo "  APP_HOST=$(APP_HOST)"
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

up: host-check
	skaffold dev

run: host-check
	skaffold run

down:
	skaffold delete

status:
	kubectl get pods,svc,ingress

logs:
	kubectl logs -f -l app --all-containers=true --max-log-requests=20

restart:
	kubectl rollout restart deployment/client-depl deployment/posts-depl deployment/comments-depl deployment/query-depl deployment/moderation-depl deployment/event-bus-depl

client-dev:
	cd client && npm run dev -- --host 127.0.0.1 --port $(CLIENT_PORT)

client-build:
	cd client && npm run build

clean:
	rm -rf client/dist
