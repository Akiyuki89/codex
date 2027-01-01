> [!definicao]
>
> Três opções descrevem **onde o programa vai rodar**. `target` é a versão de JavaScript que o lugar entende. `lib` é a lista do que já existe lá. `module` é o sistema de `import` e `export` usado.

> [!analogia] Entregar em outra cidade
>
> Antes de mandar o caminhão, o Téo pergunta três coisas. Que **idioma** se fala lá? (`target`) O que **já existe** no lugar: empilhadeira, rampa, elevador? (`lib`) Como as caixas se **encaixam** no caminhão? (`module`) Errar uma delas é descobrir na porta do cliente que não há rampa.

```animacao
tres-perguntas-da-entrega-ts
```

## target: o idioma

```ts nota.ts
const caixa: { cidade?: string } = {}

const cidade = caixa.cidade ?? 'sem destino'
console.log(cidade)
```

O `??` existe desde 2020. Gerando para um lugar que fala o JavaScript de 2019:

```bash
npx tsc --target es2019 nota.ts
```

```text saída
"use strict";
var _a;
const caixa = {};
const cidade = (_a = caixa.cidade) !== null && _a !== void 0 ? _a : 'sem destino';
console.log(cidade);
```

O `tsc` **reescreveu** a linha de um jeito antigo, com o mesmo efeito. Com um alvo mais novo, ela sai igual ao original:

```text saída
const cidade = caixa.cidade ?? 'sem destino';
```

| Onde vai rodar | Um bom `target` |
| --- | --- |
| Node.js recente | `es2024` ou mais novo |
| Navegadores atuais, sem empacotador | `es2022` |
| Com Vite ou Next.js | O que a ferramenta já configurou |

Sem escrever nada, o TypeScript 7.1 usa `es2026`. O alvo mínimo aceito é `es2015`; o antigo `es5` foi removido.

## lib: o que existe no lugar

`Array`, `Map`, `document`: nada disso está na sua pasta. O TypeScript conhece essas peças por listas prontas. Se você tira uma lista, ele não reconhece a peça:

```ts tela.ts
const titulo = document.querySelector('h1')
console.log([3, 1, 2].toSorted())
```

```bash
npx tsc --noEmit --target es2022 --lib es2022 tela.ts
```

```text saída
tela.ts(1,16): error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'.
tela.ts(2,1): error TS2584: Cannot find name 'console'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'.
tela.ts(2,23): error TS2550: Property 'toSorted' does not exist on type 'number[]'. Do you need to change your target library? Try changing the 'lib' compiler option to 'es2023' or later.
```

Há três reclamações. Sem a lista `dom`, não há página: nem `document` nem `console`. Com a lista de 2022, `toSorted`, que é de 2023, não existe. A própria mensagem sugere o conserto.

| `lib` | Traz |
| --- | --- |
| `es2024` | Recursos da linguagem até 2024 |
| `dom` | Página, botões, `fetch` |
| `webworker` | O que existe dentro de um worker |
| `esnext` | Novidades que ainda estão entrando |

Se você não escreve `lib`, entram a da versão do `target` e a `dom`. Em um projeto só de servidor, tirar a `dom` evita usar `document` por engano.

## O engano mais caro: target não inventa peças

O `target` traduz **escrita**, como `??`. Ele não cria **funções** que faltam. `toSorted` continuaria `toSorted` no arquivo gerado, e um navegador antigo diria que ela não existe.

```ramos
O recurso é escrita ou função?
Escrita nova, como ?? ou classes -> O target resolve
Função pronta, como toSorted -> Precisa de um polyfill, ou de outra solução
```

**Polyfill** é um código que cria a função que falta.

## module: como as peças se encaixam

| `module` | Quando |
| --- | --- |
| `nodenext` | Programas para o Node.js e bibliotecas |
| `esnext` | Projetos com empacotador, como o Vite. É o padrão |
| `preserve` | Com empacotador, mantendo cada `import` como foi escrito |
| `commonjs` | Projetos Node.js antigos, com `require` |

Os valores `amd`, `umd` e `system`, de outra época, foram removidos na versão 7.

> [!atencao] lib errada mente para você
>
> Pôr `"lib": ["esnext"]` faz o conferente aceitar qualquer novidade. Ele acredita na lista, e não no navegador do cliente. Use a lista do lugar onde o programa **realmente** roda.
