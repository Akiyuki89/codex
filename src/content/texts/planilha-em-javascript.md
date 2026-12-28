> [!definicao]
>
> A **planilha** tem 100 mil linhas e 26 colunas. Você digita números, textos e fórmulas como `=B2*C2` ou `=SOMA(A1:A100000)`. Quando um número muda, tudo o que depende dele muda junto.

> [!analogia] O varal de bandeirinhas
>
> Na festa junina, as bandeirinhas estão presas no mesmo barbante. Você puxa uma ponta, e só **as que estão naquele fio** se mexem. As dos outros fios continuam paradas. Uma planilha é um salão com cem mil fios cruzados, e o nosso trabalho é achar os certos sem sacudir todos.

```animacao
varal-de-bandeirinhas-javascript
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Volume | Um milhão de células na página derruba o navegador | Só existe na página o que está à vista |
| Recálculo | Mudar um número refaz todas as fórmulas | Um mapa diz quem depende de quem |
| Ciclo | `A1` lê `B1`, que lê `A1`, e a conta não termina | O mapa encontra o nó e avisa `#CICLO!` |
| Tela travada | Enquanto calcula, nada responde | A conta roda em outra *thread* |
| Duas abas | Uma apaga o que a outra escreveu | Cada mudança leva um número, e a mais nova vence |

Uma **thread** é uma linha de execução: enquanto uma faz conta, a outra atende você.

## O caminho de uma mudança

**Do Enter ao número novo**

```fluxo
Você digita 5 em B2 e aperta Enter
A tela manda o texto para o motor, em outra thread
O motor acha quem depende de B2 e refaz só esses
A mudança é guardada e avisada às outras abas
A tela pede de novo o pedaço que está à vista
```

## As pastas

```arvore
planilha/
├── index.html
├── estilo.css
├── package.json
├── servidor.js  # entrega os arquivos durante o desenvolvimento
├── src/
│   ├── dominio/  # endereços, fórmulas, grafo, planilha
│   ├── aplicacao/
│   │   └── editor.js  # digitar, desfazer, juntar as abas
│   ├── infra/  # worker, banco do navegador, canal entre abas
│   ├── ui/  # a grade e o teclado
│   └── main.js  # encaixa as peças
├── testes/
└── medir/  # a versão ingênua e a medição
```

## Preparar

Você precisa do Node.js 24 ou mais novo, só para servir os arquivos e rodar os testes. Não há etapa de *build*: o navegador lê os módulos como estão.

```json package.json
{
  "name": "planilha",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "start": "node servidor.js",
    "test": "node --test testes/*.test.js",
    "medir": "node medir/medir.js"
  },
  "devDependencies": {
    "playwright": "^1.66.1"
  }
}
```

```js servidor.js
import { createReadStream } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { pipeline } from 'node:stream'

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' }

/** Só para desenvolver e testar: entrega os arquivos da pasta. */
export const servidor = createServer((req, res) => {
  const caminho = normalize(new URL(req.url, 'http://x').pathname)
  const arquivo = join(import.meta.dirname, caminho === '/' ? 'index.html' : caminho)
  const leitura = createReadStream(arquivo)
  leitura.on('error', () => res.writeHead(404).end())
  leitura.on('open', () => {
    res.setHeader('content-type', TIPOS[extname(arquivo)] ?? 'application/octet-stream')
    res.setHeader('content-security-policy', "default-src 'self'")
    pipeline(leitura, res, () => {})
  })
})

if (import.meta.main) servidor.listen(5180, '127.0.0.1', () => console.log('http://127.0.0.1:5180'))
```

A página tem uma barra de fórmula, um campo “Ir para” e a grade, que começa vazia:

```html index.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width">
    <title>Planilha</title>
    <link rel="stylesheet" href="estilo.css">
    <script type="module" src="src/main.js"></script>
  </head>
  <body>
    <header>
      <output id="nome" for="barra">A1</output>
      <input id="barra" aria-label="Conteúdo da célula" autocomplete="off" spellcheck="false" maxlength="2000">
      <form id="ir">
        <label>Ir para <input id="destino" size="7" placeholder="C99000"></label>
      </form>
    </header>
    <main id="grade" role="grid" aria-label="Planilha" aria-activedescendant="ativa" tabindex="0"></main>
    <p id="aviso" role="status"></p>
  </body>
</html>
```

```css estilo.css
* { box-sizing: border-box; }
body { margin: 0; height: 100dvh; display: grid; grid-template-rows: auto 1fr auto; font: 14px/24px system-ui, sans-serif; color: #1d2330; }
header { display: flex; gap: 8px; padding: 8px; border-bottom: 1px solid #c9cfdb; }
header input { font: inherit; padding: 2px 8px; border: 1px solid #8a93a6; border-radius: 4px; }
#nome { width: 72px; padding: 3px 8px; font-weight: 600; }
#barra { flex: 1; min-width: 0; font-family: ui-monospace, monospace; }

#grade { display: grid; grid-template: 24px minmax(0, 1fr) / minmax(0, 1fr); min-height: 0; overflow: hidden; outline-offset: -2px; }
.letras { display: flex; height: 24px; background: #eef1f7; }
.letra { flex: 0 0 104px; text-align: center; font-weight: 600; }
.rolagem { overflow: auto; contain: strict; }
.chao { position: relative; }
.fileira { position: absolute; width: 100%; height: 24px; }
.fileira::before {
  content: attr(data-linha); position: sticky; left: 0; z-index: 1; display: block;
  width: 56px; background: #eef1f7; text-align: center; font-size: 12px;
}
.celula {
  position: absolute; top: 0; width: 104px; height: 24px; padding: 0 6px; overflow: hidden;
  white-space: nowrap; border: solid #dde2ec; border-width: 0 1px 1px 0;
}
.celula[aria-selected='true'] { outline: 2px solid #2458d3; outline-offset: -2px; background: #e8efff; }
#aviso { margin: 0; padding: 0 8px; min-height: 24px; color: #9b1c1c; }
```

O Playwright controla um navegador de verdade nos testes. Ele fica na sua máquina e não vai para o site.

```bash
npm install
npx playwright install chromium
npm start
```

O endereço aceita o tamanho do exemplo. `/?linhas=100000` abre um milhão de células preenchidas, com 200 mil fórmulas.

## Aonde queremos chegar

A versão ingênua usa as mesmas fórmulas e a primeira ideia que vem à cabeça: refazer tudo e redesenhar tudo.

| Situação | Ingênua, 100 mil células | Rápida, 1 milhão de células |
| --- | --- | --- |
| Abrir | cerca de 1,4 s | cerca de 1 s |
| Mudar uma célula | cerca de 1,2 s | cerca de 40 ms |
| Maior parada da tela | cerca de 1,3 s | nenhuma acima de 50 ms |

A segunda planilha é dez vezes maior e ainda assim responde antes. [No último artigo](/conceitos/planilha-em-javascript-desempenho-e-entrega) você repete a medição.

> [!nao] Usar `eval` para as fórmulas
>
> `eval("2+2")` funciona na primeira tarde. Na semana seguinte, alguém cola uma planilha com `=fetch(...)` e o navegador obedece. Fórmula é texto de desconhecido. Por isso escrevemos um leitor que só aceita o que conhece.

> [!atencao] Leia na ordem
>
> Cada artigo resolve um perigo e mostra os arquivos inteiros. O `npm start` só mostra a planilha quando todos estiverem no lugar.
