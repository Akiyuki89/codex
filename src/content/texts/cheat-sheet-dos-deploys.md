> [!definicao]
>
> A **cola das colas**. Cada linha leva ao tópico completo.

## Publicar

| Plataforma | Arquivo | Comando |
| --- | --- | --- |
| [Netlify](/conceitos/cheat-sheet-da-netlify) | `netlify.toml` | `netlify deploy --prod` |
| [Vercel](/conceitos/cheat-sheet-da-vercel) | `vercel.json` | `vercel --prod` |
| [Heroku](/conceitos/cheat-sheet-do-heroku) | `Procfile` | `git push heroku main` |
| [Mau](/conceitos/cheat-sheet-do-mau) | `nest-cli.json` | `nest deploy` |
| [Square Cloud](/conceitos/cheat-sheet-da-square-cloud) | `squarecloud.app` | `squarecloud commit --restart` |
| [VPS](/conceitos/cheat-sheet-do-vps-da-hostinger) | `compose.yaml` ou Nginx | `docker compose up -d --build` |

## Ver o log

| Plataforma | Comando |
| --- | --- |
| Netlify | `netlify logs --function api --follow` |
| Vercel | `vercel logs` |
| Heroku | `heroku logs --tail` |
| Mau | Painel |
| Square Cloud | `squarecloud app logs -f` |
| VPS | `pm2 logs` ou `docker compose logs -f` |

## Voltar

| Plataforma | Como |
| --- | --- |
| Netlify | Deploys, escolher um antigo, **Publish deploy** |
| Vercel | `vercel rollback <endereço>` |
| Heroku | `heroku rollback v51` |
| Mau | Publicar o commit anterior |
| Square Cloud | `squarecloud app rollback` |
| VPS | O script com volta, ou `git checkout` do commit anterior |

## F5 em rota da SPA

| Plataforma | Regra |
| --- | --- |
| Netlify | `from = "/*"`, `to = "/index.html"`, `status = 200` |
| Vercel | `rewrites` para `/index.html` |
| Square Cloud | `MAIN=spa.html` |
| Nginx | `try_files $uri $uri/ /index.html;` |
| Caddy | `try_files {path} /index.html` |

## Porta da API

| Onde | Porta e endereço |
| --- | --- |
| Heroku | `$PORT`, `0.0.0.0` |
| Square Cloud | `80`, `0.0.0.0`, já no ambiente |
| Contêiner | `3000`, `0.0.0.0` |
| VPS atrás do Nginx | `3000`, `127.0.0.1` |
| Netlify e Vercel | Não existe: exporte o `app` |

## Pelo sintoma

| Vejo | Penso em |
| --- | --- |
| 404 em tudo | Pasta publicada errada |
| 404 só no F5 | Regra da SPA |
| Erro de CORS | `WEB_URL` diferente do endereço real |
| `undefined` no front | Variável sem prefixo ou sem novo build |
| 502, 503, H10 | O programa caiu: log |
| 504, H12 | Demora: consulta ou serviço de fora |
| Funciona em casa e lá não | Maiúscula no nome, `devDependencies`, porta fixa |

> [!atencao] O próximo passo
>
> O [projeto integrador](/conceitos/mural-no-ar) junta front na Netlify, API em duas cópias no VPS e troca de versão sem derrubar ninguém.
