all:
	$(MAKE) game
	$(MAKE) up

up:
	docker compose up -d --build

game:
	./export-game.sh

down:
	docker compose down

vdown:
	docker compose down --volumes

logs:
	docker compose logs -f

.PHONY: all up game down vdown logs
