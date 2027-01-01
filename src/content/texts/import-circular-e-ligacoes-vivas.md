> [!definicao]
>
> **Ligação viva** quer dizer que o nome importado é uma **janela** para a variável do outro arquivo: se ela muda lá, muda aqui. **Import circular** é quando A importa B e B importa A.

> [!analogia] O quadro visto pela janela
>
> Pela janela da loja vizinha você vê o quadro de preços dela. Não é uma foto: se ela muda o preço, **você vê na hora**. Mas não consegue escrever nele do lado de fora. Agora imagine as duas lojas esperando: "só abro depois de ver o seu quadro". **Uma delas** vai olhar antes de o quadro estar escrito.

```animacao
quadro-pela-janela-js
```

## A ligação é viva

```js contador.js
export let vendas = 0

export function vender() {
  vendas++
}
```

```js viva.js
import { vendas, vender } from './contador.js'

console.log(vendas)
vender()
vender()
console.log(vendas)

try {
  vendas = 100
} catch (erro) {
  console.log(erro.message)
}
```

```text saída
0
2
Assignment to constant variable.
```

O número mudou **lá**, e aqui apareceu. Mas escrever daqui é proibido. Só o dono muda.

## O ciclo que quebra

```js loja.js
import { entrega } from './entrega.js'

export const nome = 'Sorveteria da Bia'
console.log(entrega)
```

```js entrega.js
import { nome } from './loja.js'

export const entrega = `Entrega da ${nome}`
```

O resultado:

```text saída
ReferenceError: Cannot access 'nome' before initialization
```

Siga a ordem: a `loja` pediu a `entrega`, então a `entrega` rodou **primeiro**. Ela quis ler `nome`, e a loja ainda não tinha chegado naquela linha.

## O ciclo que passa despercebido

Se o valor só é lido **depois**, dentro de uma função, funciona:

```js a.js
import { dobrar } from './b.js'

export const base = 10
console.log(dobrar())
```

```js b.js
import { base } from './a.js'

export const dobrar = () => base * 2
```

O resultado:

```text saída
20
```

Por isso ciclos sobrevivem meses em um projeto e quebram no dia em que alguém muda a ordem de uma linha.

## Como desfazer

| Situação | Saída |
| --- | --- |
| Os dois usam a mesma constante | Mova para `comum.js` |
| A só precisa de uma função de B | Receba a função por parâmetro |
| A e B vivem sempre juntos | Junte em um arquivo |
| O ciclo passa pelo arquivo `index.js` | Importe direto do arquivo de origem |

```js comum.js
export const nome = 'Sorveteria da Bia'
```

Agora `loja` e `entrega` importam de `comum`, e nenhuma depende da outra.

> [!atencao] O erro aponta para o lugar errado
>
> A mensagem fala da linha que **leu** o valor, e não do ciclo. Ao ver "Cannot access … before initialization" com um nome **importado**, procure quem importa quem. Ferramentas como `madge` e a regra `import/no-cycle` do ESLint acham ciclos sozinhas.
