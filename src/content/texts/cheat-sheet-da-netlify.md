> [!definicao]
>
> Uma **cola** para consultar com o projeto aberto. Cada linha tem um artigo por trás.

## Do zero ao ar

**O caminho mais curto**

```fluxo
Suba o repositório para o GitHub
Add new project e escolha o repositório
Base web, build npm run build, publish web/dist
Cadastre VITE_API_URL
Deploy
Teste o F5 em uma rota interna
Conecte o domínio
```

## netlify.toml para copiar

```toml netlify.toml
[build]
  base = "web"
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/api/*"
  to = "https://api.recados.exemplo.com/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## Comandos

| Comando | Faz |
| --- | --- |
| `netlify login` | Entra na conta |
| `netlify link` | Liga a pasta a um projeto |
| `netlify dev` | Desenvolve com regras e funções |
| `netlify serve` | Testa a versão final |
| `netlify deploy` | Publica um rascunho |
| `netlify deploy --prod` | Publica de verdade |
| `netlify env:set NOME valor` | Cria uma variável |
| `netlify env:import .env` | Importa um arquivo |
| `netlify logs` | Mostra o diário |

## Limites para lembrar

| Item | Valor |
| --- | --- |
| Plano grátis | 300 créditos por mês |
| Deploy de produção | 15 créditos |
| Tráfego | 20 créditos por GB |
| Função | 60 s, 1024 MB, 6 MB por pedido |
| Função em segundo plano | 15 min |
| Proxy para fora | 26 s |

## Função mínima

```js netlify/functions/ola.mjs
export default async (req) => Response.json({ ok: true });

export const config = { path: "/api/ola" };
```

> [!atencao] Preços e limites mudam
>
> Os números daqui são de dezembro de 2026. Antes de decidir por causa de um limite, abra a página de preços.
