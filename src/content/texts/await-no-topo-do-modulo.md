> [!definicao]
>
> Em um **módulo ES**, você pode escrever `await` **fora** de qualquer função. O módulo só é considerado pronto quando as esperas terminam, e **quem o importa espera junto**.

> [!analogia] A loja que abre quando o pão chega
>
> A padaria só levanta a porta quando a primeira fornada sai. As lojas vizinhas que **dependem do pão** também esperam para abrir. As outras, não.

```animacao
loja-espera-o-pao-js
```

## Funcionando

```js config.js
console.log('1. lendo a configuração')
await new Promise((ok) => setTimeout(ok, 20))

export const loja = { nome: 'Centro' }
console.log('2. configuração pronta')
```

```js principal.js
import { loja } from './config.js'

console.log('3. abriu a loja', loja.nome)
```

```text saída
1. lendo a configuração
2. configuração pronta
3. abriu a loja Centro
```

`principal.js` não tem nenhum `await`, e mesmo assim só rodou depois.

## Onde não funciona

```js velho.cjs
const x = await Promise.resolve(1)
console.log(x)
```

O resultado:

```text saída
SyntaxError: await is only valid in async functions and the top level bodies of modules
```

Em arquivos CommonJS, e em `<script>` sem `type="module"`, é preciso uma função:

```js
async function principal() {
  const x = await buscar()
}
principal()
```

## Usos que valem a pena

| Uso | Exemplo |
| --- | --- |
| Scripts de linha de comando | `const dados = await readFile('precos.csv', 'utf8')` |
| Escolher um módulo na hora | `const textos = await import('./' + idioma + '.js')` |
| Abrir uma conexão no começo | `export const banco = await conectar()` |
| Testar algo no console do navegador | Já funciona lá |

## Um plano B

```js planob.js
let sabores
try {
  sabores = (await import('./nao-existe.js')).default
} catch {
  sabores = ['uva']
}
console.log(sabores)
```

O resultado:

```text saída
[ 'uva' ]
```

> [!atencao] Uma espera que segura a página inteira
>
> No navegador, um `await fetch(...)` no topo de um módulo atrasa **todos** os que o importam, e se ele falhar, nenhum deles roda. Para dados de tela, prefira carregar dentro de uma função e mostrar um aviso de carregamento.
