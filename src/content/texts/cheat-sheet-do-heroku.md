> [!definicao]
>
> Uma **cola** com o que você digita no dia a dia. Preços de dezembro de 2026.

## Do zero ao ar

```bash
heroku login
heroku create recados-api
heroku addons:create heroku-postgresql:essential-0
heroku config:set WEB_URL=https://recados.exemplo.com
git push heroku main
heroku open
heroku logs --tail
```

API em subpasta: `git subtree push --prefix api heroku main`.

## Procfile

```text Procfile
release: node migrar.js
web: node index.js
worker: node fila.js
```

## Comandos

| Comando | Faz |
| --- | --- |
| `heroku ps` | Mostra os dynos |
| `heroku ps:scale web=1` | Liga um |
| `heroku restart` | Reinicia |
| `heroku run bash` | Abre um terminal em um dyno temporário |
| `heroku config` | Lista as variáveis |
| `heroku releases` | Lista as versões |
| `heroku rollback v51` | Volta |
| `heroku pg:psql` | Entra no banco |
| `heroku pg:backups:capture` | Faz um backup |
| `heroku domains:add nome` | Cadastra um domínio |
| `heroku certs:auto:enable` | Liga o HTTPS |
| `heroku local` | Roda em casa como lá |

## Preços

| Item | Por mês |
| --- | --- |
| Eco (mil horas, dorme) | US$ 5 |
| Basic | US$ 7 |
| Standard-1X | US$ 25 |
| Postgres Essential-0 | US$ 5 |
| Key-Value Store mini | US$ 3 |

## Códigos

`H10` caiu · `H12` demorou · `H14` nada ligado · `R10` porta errada · `R14` memória.

## Limites

| Item | Valor |
| --- | --- |
| Tempo de um pedido | 30 s até o primeiro byte |
| Tempo para abrir a porta | 60 s |
| Reinício | Todo dia |
| Log guardado | 1.500 linhas |

> [!atencao] Antes de começar um projeto novo
>
> Veja [a comparação das plataformas](/conceitos/comparacao-das-plataformas-de-deploy). O Heroku segue no ar, sem recursos novos.
