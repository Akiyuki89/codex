> [!definicao]
>
> React, Vue e Angular criam, no uso mais comum, uma **SPA** (*single-page application*, aplicação de uma página só). Existe **um único `index.html`**, e o JavaScript desenha todas as telas no navegador. Para a Cloudflare, é um site de arquivos com **uma regra a mais**: endereço desconhecido recebe o `index.html`.

> [!analogia] O móvel que chega desmontado
>
> A loja entrega sempre **a mesma caixa**. Dentro há peças e um manual, e o móvel é montado na sua sala: estante, mesa ou cama, conforme a página do manual que você abrir. Se o entregador procurar "a caixa da cama" no depósito, não vai achar. **Só existe uma caixa.**

```animacao
movel-desmontado-cloudflare
```

## Do código à pasta

```tsx src/main.jsx
import { createRoot } from "react-dom/client";

const telas = { "/": "Canecas", "/carrinho": "Seu carrinho" };

function App() {
  return <h1>{telas[location.pathname] ?? "Página não encontrada"}</h1>;
}

createRoot(document.getElementById("root")).render(<App />);
```

```text npm run build
dist/index.html 0.22 kB │ gzip: 0.18 kB
dist/assets/index-CWY9iaOp.js 218.36 kB │ gzip: 68.40 kB
✓ pronto

<body><div id="root"></div></body>
```

A tela "Seu carrinho" **não virou arquivo**. O `body` está vazio, e só há um HTML.

## O 404 ao recarregar

A pessoa navega até `/carrinho` clicando e tudo funciona, porque o JavaScript troca a tela. Aí ela **recarrega a página**. O navegador pede `/carrinho` ao servidor, e esse arquivo não existe.

```json wrangler.jsonc
{
  "name": "loja-de-canecas",
  "compatibility_date": "2026-12-01",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application"
  }
}
```

```text recarregar /carrinho, sem e com a linha not_found_handling
sem a linha: 404
com a linha: 200, text/html; charset=utf-8
```

Com a linha, a Cloudflare entrega o `index.html`, o JavaScript lê o endereço e desenha a tela certa.

## O efeito colateral: "Unexpected token '<'"

A mesma regra vale para **qualquer** arquivo que falta. Imagine que você publicou uma versão nova, e alguém está com a página antiga aberta. Ela pede um JavaScript com o nome antigo:

```text pedindo um .js que não existe mais
200, text/html; charset=utf-8
<!doctype html>
```

O pedido era de JavaScript, e voltou **HTML com código 200**. O navegador tenta ler `<!doctype html>` como código e mostra o erro `Unexpected token '<'`. Quando há um Worker junto, ele recebe esses pedidos e pode responder direito:

```js porteiro.js
export default {
  async fetch(request) {
    return new Response("arquivo não existe\n", { status: 404 });
  },
};
```

```text com "main": "porteiro.js" na configuração
pessoa abrindo /carrinho:   200, text/html; charset=utf-8
página pedindo o .js velho: 404
```

O navegador manda o cabeçalho `Sec-Fetch-Mode: navigate` quando é **uma pessoa abrindo um endereço**. A Cloudflare usa essa pista: navegação recebe o `index.html`, e o resto vai para o Worker.

## Cada ferramenta e a sua pasta

| | Comando do build | Pasta para `assets.directory` |
| --- | --- | --- |
| React com Vite | `npm run build` | `./dist` |
| Vue com Vite | `npm run build` | `./dist` |
| Angular, sem SSR | `ng build` | `./dist/nome-do-projeto/browser` |
| Create React App (antigo) | `npm run build` | `./build` |

No Angular, a pasta certa é a **`browser`**, de dentro. Apontar para `./dist` deixa o site no endereço errado.

## Não quer escrever a configuração?

O Wrangler reconhece a ferramenta e propõe os arquivos. Num projeto React com Vite que ainda não tem `wrangler.jsonc`:

```text npx wrangler setup --dry-run
Detected Project Settings:
 - Worker Name: loja-de-canecas
 - Framework: Vite
 - Build Command: npm run build
 - Output Directory: dist
📦 Install packages:
 - wrangler (devDependency)
 - @cloudflare/vite-plugin@^1.72.1 (devDependency)
📝 Update package.json scripts:
 - "deploy": "npm run build && wrangler deploy"
 - "preview": "npm run build && wrangler dev"
📄 Create wrangler.jsonc:
  {
    "$schema": "node_modules/wrangler/config-schema.json",
    "name": "loja-de-canecas",
    "compatibility_date": "2026-12-17",
    "observability": {
      "enabled": true
    },
    "assets": {
      "not_found_handling": "single-page-application"
    }
  }
🛠️  Configuring project for Vite
```

O `--dry-run` só mostra. Sem ele, os arquivos são criados.

## O plugin do Vite, versões 1 e 2

O **Cloudflare Vite plugin** faz o Worker rodar dentro do `vite dev`, com a tela atualizando na hora. Em dezembro de 2026, há duas versões em uso:

| | Versão 1 | Versão 2 |
| --- | --- | --- |
| Lê a configuração de | `wrangler.jsonc` | `cloudflare.config.ts` |
| Publica com | `wrangler deploy` | `cf deploy` |

Se o build disser *"Found `wrangler.jsonc` but no `cloudflare.config.ts`"*, você instalou a versão 2 num projeto da versão 1. Fique na 1 com `npm i -D @cloudflare/vite-plugin@1`, ou siga o guia de mudança para a `cf`.

> [!nao] O nome com letras no meio é de propósito
>
> O `index-CWY9iaOp.js` muda de nome quando o conteúdo muda. Por isso ele pode ficar um ano no navegador sem risco de ficar velho. O `index.html`, que aponta para ele, precisa ser conferido sempre.

> [!atencao] `VITE_` quer dizer público
>
> Toda variável com esse prefixo é **copiada para dentro do JavaScript** que o visitante baixa. Chave de pagamento ali é chave na vitrine. Segredo mora no Worker, em [variáveis e segredos](/conceitos/variaveis-e-segredos-em-workers).
