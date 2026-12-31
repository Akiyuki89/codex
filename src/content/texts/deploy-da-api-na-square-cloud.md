> [!definicao]
>
> Publicar é **mandar a pasta** da API com um arquivo de configuração. Não precisa de Git nem de Docker.

> [!analogia] A mudança em caixas
>
> Você fecha as caixas, cola a etiqueta e o caminhão leva. O que estiver na caixa **vai**, inclusive a carta que você não queria que lessem. Olhe antes de fechar.

```animacao
caixas-da-mudanca-square
```

## 1. A API

A do Recados já serve:

```js index.js
import app from "./app.js";

const porta = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "0.0.0.0";

app.listen(porta, host, (erro) => {
  if (erro) throw erro;
  console.log(`API ouvindo em http://${host}:${porta}`);
});
```

A Square Cloud define `PORT=80`, `HOST=0.0.0.0` e `NODE_ENV=production` sozinha.

## 2. A configuração

```properties api/squarecloud.app
MAIN=index.js
MEMORY=512
VERSION=recommended
DISPLAY_NAME=Recados API
SUBDOMAIN=recados-api
AUTORESTART=true
```

## 3. O que fica de fora

```text api/squarecloud.ignore
.env
.env.*
*.log
!package-lock.json
```

Compactei a pasta do Recados com a CLI, sem esse arquivo, e olhei o zip:

```text
.env
app.js
index.js
package.json
squarecloud.app
```

O `.env` **estava lá dentro**, e o `package-lock.json`, não. O `.gitignore` não é lido. A última linha do exemplo traz o lockfile de volta, para instalar as mesmas versões do seu computador.

## 4. Enviar

```bash
npm install -g @squarecloud/cli@latest
squarecloud auth login
cd api
squarecloud upload
```

O login abre o navegador. O upload mostra o ID e o endereço.

## 5. Variáveis e conferência

```bash
squarecloud app env set WEB_URL=https://recados.exemplo.com
squarecloud app restart
squarecloud app status
squarecloud app logs -f
curl https://recados-api.squareweb.app/saude
```

A mudança de variável só vale depois do reinício.

## Pelo painel

1. Selecione os **arquivos de dentro** da pasta, e não a pasta, e compacte.
2. Abra a página de nova aplicação e solte o zip.
3. Ligue **Publish with a subdomain** e escolha o nome.
4. Cadastre as variáveis e clique em **Deploy**.

> [!sim] Confira o zip antes do primeiro envio
>
> `squarecloud zip` cria o arquivo sem enviar. Abra e olhe.

> [!nao] Rodar `upload` de novo para atualizar
>
> Você fica com duas aplicações, dois endereços e metade da memória. Use [commit](/conceitos/atualizar-e-voltar-na-square-cloud).

> [!atencao] Página 503
>
> O programa está parado ou ouvindo em outra porta. Veja se há um `3000` fixo no código.
