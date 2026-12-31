> [!definicao]
>
> O **netlify.toml** é um arquivo de texto que descreve como a Netlify deve construir e servir o projeto. Ele viaja no Git, junto do código.

> [!analogia] A ficha colada na panela
>
> A cozinheira do turno da noite nunca falou com a da manhã. Mas há uma **ficha colada na panela**: fogo baixo, vinte minutos, sem sal. Qualquer pessoa cozinha igual.

```animacao
ficha-na-panela-netlify
```

## Um arquivo completo

```toml netlify.toml
[build]
  base = "web"
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
```

- `base` é a pasta em que tudo acontece. O `publish` passa a ser contado **a partir dela**.
- `[[redirects]]`, com dois colchetes, é um item de lista: você pode repetir quantas vezes quiser. O mesmo vale para `[[headers]]`.
- O primeiro cabeçalho manda o navegador guardar os arquivos de `assets` por um ano. É seguro porque o nome deles muda quando o conteúdo muda.

## Um comando para cada situação

```toml netlify.toml
[context.production]
  command = "npm run build"

[context.deploy-preview]
  command = "npm run build -- --mode staging"

[context.branch-deploy]
  command = "npm run build -- --mode staging"
```

| Contexto | Quando vale |
| --- | --- |
| `production` | Push na branch principal |
| `deploy-preview` | Pull request aberto |
| `branch-deploy` | Outras branches ligadas no painel |

## Quem manda: painel ou arquivo?

O **arquivo**. Se o painel diz uma pasta e o `netlify.toml` diz outra, vale o arquivo. É por isso que "mudei no painel e não aconteceu nada" é uma dúvida tão comum.

> [!sim] Comece pequeno
>
> Só a seção `[build]` e a regra de SPA já resolvem a maioria dos fronts.

> [!nao] Pôr senha em `[build.environment]`
>
> O arquivo vai para o Git. Senha mora no [painel](/conceitos/variaveis-de-ambiente-na-netlify).

> [!atencao] Teste sem gastar crédito
>
> `netlify build` roda o arquivo inteiro no seu computador e mostra qual comando foi usado e de onde ele veio.
