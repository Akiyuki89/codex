> [!definicao]
>
> O **vercel.json** guarda, no repositório, as regras de como a Vercel serve o projeto. Existe também a versão em TypeScript, `vercel.ts`. Use uma ou outra.

> [!analogia] As placas do parque
>
> "Banheiro: **siga por aqui**." "Trilha fechada: **vá pela outra**." O visitante lê a placa que encontra primeiro. Placa geral na entrada esconde a placa certa que está depois.

```animacao
placas-do-parque-vercel
```

## A regra de SPA

```json vercel.json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

## SPA com funções na mesma pasta

Se o projeto tem uma pasta `api/`, deixe-a fora da regra geral:

```json vercel.json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }]
}
```

O pedaço `(?!api/)` quer dizer "que **não** comece com `api/`". No teste local, `/api/ola` respondeu JSON e `/sobre` respondeu a página do app.

## API em outro endereço, sem CORS

```json vercel.json
{
  "rewrites": [
    { "source": "/api/:caminho*", "destination": "https://api.recados.exemplo.com/:caminho*" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

O navegador fala com o seu site, e a Vercel busca na API.

## Outras seções

```json vercel.json
{
  "redirects": [
    { "source": "/blog/:slug", "destination": "/artigos/:slug", "permanent": true }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [{ "key": "X-Content-Type-Options", "value": "nosniff" }]
    }
  ],
  "regions": ["gru1"]
}
```

| Seção | Serve para |
| --- | --- |
| `redirects` | Mandar para outro endereço. `permanent` responde 308; sem ele, 307 |
| `headers` | Acrescentar cabeçalhos |
| `regions` | Onde as funções rodam. `gru1` é São Paulo |
| `functions` | Tempo e memória de cada função |
| `crons` | [Tarefas agendadas](/conceitos/tarefas-agendadas-na-vercel) |

> [!sim] Mantenha o `$schema`
>
> O editor passa a completar os nomes e a sublinhar erro de digitação.

> [!nao] Usar regra de SPA em Next.js, Nuxt ou SvelteKit
>
> Eles têm rotas próprias, e a regra atropela todas.

> [!atencao] Mudou e não mudou?
>
> O arquivo precisa estar na pasta marcada como **Root Directory**. Com `web` como raiz, um `vercel.json` na raiz do repositório é ignorado.
