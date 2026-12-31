> [!definicao]
>
> Um front pronto é uma pasta de arquivos. A Square Cloud entrega essa pasta sem você ligar programa nenhum.

> [!analogia] A placa de "informações"
>
> No shopping, quem não acha a loja vai ao balcão de **informações**, e de lá alguém indica. O `spa.html` é esse balcão: todo endereço desconhecido vai para ele.

```animacao
balcao-de-informacoes-square
```

## Site em HTML puro

```properties squarecloud.app
MAIN=index.html
MEMORY=512
VERSION=recommended
DISPLAY_NAME=Meu site
SUBDOMAIN=meu-site-ana
```

Envie a pasta com `squarecloud upload`. Acabou.

## React com Vite

1. Crie a configuração em `web/public/`, para o Vite copiar para `dist`:

```properties web/public/squarecloud.app
MAIN=spa.html
MEMORY=512
VERSION=recommended
DISPLAY_NAME=Recados Web
SUBDOMAIN=recados-web
```

2. Construa com o endereço da API:

```bash
cd web
VITE_API_URL=https://recados-api.squareweb.app npm run build
```

3. Troque o nome do arquivo principal:

```bash
mv dist/index.html dist/spa.html
```

4. Envie **a pasta `dist`**:

```bash
cd dist
squarecloud upload
```

5. A CLI escreve a linha `ID=` em `dist/squarecloud.app`. **Copie essa linha** para `web/public/squarecloud.app`. O próximo build apaga a pasta `dist`, e sem o ID a CLI não sabe o que atualizar.

## Por que spa.html

O endereço `/sobre` não é um arquivo. Com `spa.html` como principal, a Square Cloud entrega essa página para as rotas do app, e o React Router mostra a tela certa. É o mesmo papel da regra de SPA na Netlify.

## Atualizar

```json web/package.json
{
  "scripts": {
    "build": "vite build",
    "publicar": "vite build && mv dist/index.html dist/spa.html && cd dist && squarecloud commit --restart"
  }
}
```

## Vale a pena aqui?

O front ocupa 512 MB do seu plano. Se só ele for estático, a [Netlify](/conceitos/deploy-do-front-na-netlify) entrega de graça e sobra memória para a API.

> [!sim] Libere o CORS
>
> Na API: `squarecloud app env set WEB_URL=https://recados-web.squareweb.app` e reinicie.

> [!nao] Enviar a pasta `web` inteira
>
> Vai o código, sem o site pronto. O endereço mostra erro.

> [!atencao] Mudou e a página continua velha
>
> Os arquivos ficam em cache perto do visitante. Limpe com `squarecloud app network purge-cache`.
