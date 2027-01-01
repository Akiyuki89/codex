> [!definicao]
>
> **Bundler** (empacotador) é uma ferramenta que parte do seu arquivo principal, **segue todos os `import`** e entrega poucos arquivos prontos para o navegador: juntos, menores e traduzidos.

> [!analogia] Fazer a mala
>
> Você tem roupas em dez gavetas. Viajar com a cômoda seria absurdo. O bundler **faz a mala**: pega só o que vai usar, dobra apertado e fecha em um volume. E põe uma **etiqueta** do lado de fora, para o carregador reconhecer a mala na próxima vez.

```animacao
fazer-a-mala-js
```

## Ver de perto

Três arquivos:

```js precos.js
export const TAXA = 2
export const total = (bolas) => bolas * 8 + TAXA
export const naoUsada = () => 'ninguém me chama'
```

```js texto.js
export const reais = (valor) => `R$ ${valor}`
```

```js app.js
import { total } from './precos.js'
import { reais } from './texto.js'

console.log(reais(total(2)))
```

Juntando com o esbuild:

```bash
esbuild app.js --bundle --format=esm
```

```text saída
// precos.js
var TAXA = 2;
var total = (bolas) => bolas * 8 + TAXA;

// texto.js
var reais = (valor) => `R$ ${valor}`;

// app.js
console.log(reais(total(2)));
```

Os `import` sumiram: está tudo em um arquivo. A função `naoUsada` também sumiu, porque ninguém a chamava.

Agora encolhendo:

```bash
esbuild app.js --bundle --format=esm --minify
```

```text saída
var t=o=>o*8+2;var r=o=>`R$ ${o}`;console.log(r(t(2)));
```

Nomes curtos, sem espaços, e até a conta foi simplificada. Faz o mesmo que antes.

## O que mais ele faz

| Trabalho | Para quê |
| --- | --- |
| Juntar | Menos idas e vindas à rede |
| Encolher | Menos bytes para baixar |
| Traduzir | TypeScript e JSX viram JavaScript |
| Dividir | Cada tela baixa só o seu pedaço |
| Nomear com código | `app-3f9a.js`: mudou o conteúdo, muda o nome, e o cache não serve arquivo velho |
| Source map | Ligar o erro do arquivo encolhido ao seu código |

## Qual é qual

| Ferramenta | Use para |
| --- | --- |
| **Vite** | Aplicações web. Abre rápido ao programar e usa um empacotador na hora do build |
| **Rollup** | Bibliotecas que outros vão instalar |
| **esbuild** | Tarefas rápidas e como peça de outras ferramentas |
| **webpack** | Projetos mais antigos; ainda muito comum em empresas |

## Um projeto com Vite

```bash
npm create vite@latest loja -- --template vanilla
cd loja
npm install
npm run dev      # programar, com a página se atualizando sozinha
npm run build    # gerar a pasta dist
npm run preview  # conferir o resultado do build
```

Enquanto você programa, o Vite entrega os arquivos quase como estão, e por isso abre em instantes. Só no `build` ele faz a mala.

**Do seu código ao visitante**

```fluxo
src | O que você escreve, em muitos arquivos
build | Junta, traduz e encolhe
dist | Poucos arquivos com nome e código
Servidor | Entrega a pasta dist
```

> [!atencao] Teste o build antes de publicar
>
> `dev` e `build` percorrem caminhos diferentes, e há defeitos que só aparecem no segundo. Rode `npm run preview` e clique pela página. E não edite nada dentro de `dist`: o próximo build apaga.
