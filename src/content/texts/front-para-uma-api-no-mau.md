> [!definicao]
>
> O Mau cuida do **back-end**. O front é uma pasta de arquivos, e fica em um serviço feito para isso, quase sempre grátis.

> [!analogia] O balcão e a cozinha industrial
>
> A cozinha fica em um galpão. O balcão fica na avenida. O cliente só conhece o balcão, e o que importa é o **telefone** entre os dois estar certo.

```animacao
balcao-e-galpao-mau
```

## Passo a passo

1. Publique a API e copie o endereço dela no painel do Mau.
2. Confira que ela responde em `https`:

```bash
curl https://<endereço-da-api>/saude
```

3. Na Netlify ou na Vercel, crie a variável `VITE_API_URL` com esse endereço.
4. Publique o front e copie o endereço dele.
5. No painel do Mau, crie `WEB_URL` com o endereço do front.
6. Publique a API de novo e teste no navegador.

A ordem importa: a API precisa existir antes, para o front saber o endereço.

## Sem CORS: o caminho pelo front

Na Netlify, o próprio site repassa `/api` para a API:

```toml web/netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/api/*"
  to = "https://<endereço-da-api>/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

E o front usa `VITE_API_URL=/api`. Para o navegador, é tudo o mesmo site.

## Qual dos dois

| | Endereço direto | Repasse pelo front |
| --- | --- | --- |
| CORS | Precisa | Não precisa |
| Caminho do pedido | Navegador → API | Navegador → Netlify → API |
| WebSocket | Funciona | Não passa pelo repasse |
| Upload grande | Melhor | Pior |

> [!sim] Use um domínio seu na API
>
> `api.recados.exemplo.com` não muda se um dia você sair do Mau. O endereço do painel muda.

> [!nao] `origin: '*'` para "resolver" o CORS
>
> Qualquer site passa a chamar a sua API pelo navegador dos seus usuários.

> [!atencao] "Mixed content" no navegador
>
> Um site em `https` não pode chamar uma API em `http`. Ligue o certificado da API antes.
