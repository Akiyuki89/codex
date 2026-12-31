> [!definicao]
>
> Uma **cola** para consultar com o projeto aberto. Números de dezembro de 2026.

## Do zero ao ar

**O caminho mais curto**

```fluxo
Suba o repositório para o GitHub
vercel.com/new e Import
Root Directory web (ou api)
Cadastre as variáveis
Deploy
Teste o F5 e uma rota da API
Conecte o domínio
```

## vercel.json para SPA com API em outro lugar

```json vercel.json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [
    { "source": "/api/:caminho*", "destination": "https://api.recados.exemplo.com/:caminho*" },
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "regions": ["gru1"]
}
```

## Função mínima

```js api/ola.js
export function GET() {
  return Response.json({ ok: true });
}
```

## Comandos

| Comando | Faz |
| --- | --- |
| `vercel login` | Entra na conta |
| `vercel link` | Liga a pasta a um projeto |
| `vercel dev` | Roda como lá |
| `vercel dev --local` | Roda sem conta |
| `vercel` | Publica um preview |
| `vercel --prod` | Publica em produção |
| `vercel env pull` | Traz as variáveis |
| `vercel logs` | Mostra o diário |
| `vercel rollback <endereço>` | Volta para um deploy |
| `vercel promote <endereço>` | Põe um deploy em produção |

## Limites do Hobby

| Item | Valor |
| --- | --- |
| Uso | Pessoal, não comercial |
| Tráfego | 100 GB por mês |
| Função | 300 s, 2 GB |
| Corpo do pedido | 4,5 MB |
| Cron | Uma vez por dia |
| Log | 1 hora |
| Deploys | 100 por dia |

## Quem é achado primeiro

`app` → `index` → `server`, na raiz ou em `src/`. No Nest, `src/main.ts`.

> [!atencao] Antes do primeiro Deploy
>
> O primeiro vai direto para produção. Variáveis primeiro, clique depois.
