| Quero | Comando |
| --- | --- |
| Subir em segundo plano | `docker compose up -d` |
| Subir e esperar ficar saudável | `docker compose up -d --wait` |
| Subir com o código novo | `docker compose up -d --build` |
| Só um serviço e o que ele precisa | `docker compose up -d api` |
| Ver o estado | `docker compose ps` |
| Acompanhar os logs | `docker compose logs -f --tail 50 api` |
| Entrar em um serviço | `docker compose exec api sh` |
| Rodar uma tarefa avulsa | `docker compose run --rm api npm test` |
| Reiniciar | `docker compose restart api` |
| Baixar imagens novas | `docker compose pull` |
| Parar sem apagar | `docker compose stop` |
| Derrubar | `docker compose down` |
| Derrubar **e apagar os dados** | `docker compose down -v` |

## `up` pode rodar quantas vezes quiser

Ele compara o arquivo com o que está no ar e recria **só o que mudou**.

> [!atencao] Mudou o código e nada aconteceu?
>
> O `up` não percebe mudança no código, só no arquivo. Use `--build`.

> [!atencao] Mudou o `.env` e nada aconteceu?
>
> `docker compose restart` não relê variáveis. Rode `docker compose up -d`.

## `exec` ou `run`

- **`exec`:** entra no container que **já está no ar**.
- **`run --rm`:** cria **outro**, só para aquele comando. Serve para testes e migrations.

## Ver antes de fazer

```bash
docker compose config            # o arquivo final, com tudo resolvido
docker compose config --quiet    # só valida
docker compose --dry-run up -d   # diz o que faria
```

> [!atencao] O `config` mostra as senhas
>
> Ele troca as variáveis pelos valores. Não cole a saída em um chamado.

> [!sim] Serviço que saiu do arquivo
>
> O container antigo continua no ar. Tire com `docker compose up -d --remove-orphans`.
