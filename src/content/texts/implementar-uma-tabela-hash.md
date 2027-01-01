> [!definicao]
>
> Vamos construir uma tabela hash com as três operações essenciais: **pôr**, **pegar** e **tirar**. Cada posição da lista principal será uma **gaveta**, e cada gaveta, uma lista curta de pares `[chave, valor]`.

> [!analogia] O móvel de gavetas da Bia
>
> Um móvel com oito gavetas. Para guardar o preço da uva, a Bia faz a conta do nome, dá **gaveta 0**, e ela põe lá um cartão: "uva, 8". Para consultar, faz a mesma conta, abre a gaveta 0 e lê os cartões que houver. Nas outras sete ela **nem encosta**.

```animacao
movel-de-gavetas-js
```

## O código

```js tabela.js
export class Tabela {
  #gavetas
  #tamanho = 0

  constructor(total = 8) {
    this.#gavetas = Array.from({ length: total }, () => [])
  }

  #gaveta(chave) {
    let h = 0
    for (const letra of String(chave)) h = (h * 31 + letra.codePointAt(0)) % 1_000_003
    return this.#gavetas[h % this.#gavetas.length]
  }

  set(chave, valor) {
    const gaveta = this.#gaveta(chave)
    const par = gaveta.find(([c]) => c === chave)
    if (par) par[1] = valor
    else {
      gaveta.push([chave, valor])
      this.#tamanho++
    }
    return this
  }

  get(chave) {
    return this.#gaveta(chave).find(([c]) => c === chave)?.[1]
  }

  delete(chave) {
    const gaveta = this.#gaveta(chave)
    const i = gaveta.findIndex(([c]) => c === chave)
    if (i === -1) return false
    gaveta.splice(i, 1)
    this.#tamanho--
    return true
  }

  get size() {
    return this.#tamanho
  }

  desenhar() {
    this.#gavetas.forEach((g, i) => console.log(i, g.map(([c, v]) => `${c}:${v}`).join('  ') || '-'))
  }
}
```

O método `#gaveta` é usado pelos outros três: todos começam pela mesma conta.

## Usar

```js usar.js
import { Tabela } from './tabela.js'

const precos = new Tabela()
precos.set('uva', 8).set('coco', 9).set('menta', 10).set('figo', 12).set('nata', 7)
precos.set('uva', 11)

console.log(precos.get('uva'), precos.get('pistache'), precos.size)
console.log(precos.delete('coco'), precos.delete('coco'), precos.size)
precos.desenhar()
```

O resultado:

```text saída
11 undefined 5
true false 4
0 uva:11
1 -
2 figo:12
3 -
4 -
5 -
6 menta:10
7 nata:7
```

Gravar `uva` de novo **trocou** o valor, e o tamanho não aumentou. Apagar duas vezes devolve `true` e depois `false`, como no `Map`.

Há gavetas vazias, e isso é normal: a conta espalha, e não distribui um para cada. O `coco` e a `nata` caíram na **mesma** gaveta, a 7, e conviveram lá até o `coco` sair.

## Passo a passo de um get

**precos.get('menta')**

```fluxo
Calcular o hash | a conta das letras dá um número grande
Achar a gaveta | resto da divisão por 8
Ler os pares dela | um ou dois, e não a tabela toda
Comparar a chave | é 'menta'? devolve o valor
```

O terceiro passo só é rápido enquanto cada gaveta tem **poucos** pares. O que fazer quando enchem está em [colisões e redimensionamento](/conceitos/colisoes-e-redimensionamento).

| Parte | Custo |
| --- | --- |
| Conta do hash | O(tamanho da chave) |
| Achar a gaveta | O(1) |
| Procurar na gaveta | O(pares nela), quase sempre 1 |

## O que o Map faz a mais

- Cresce sozinho, mantendo as gavetas quase vazias.
- Aceita qualquer coisa como chave, inclusive objetos, que são reconhecidos pela **identidade**.
- Lembra a ordem de inserção.

A nossa transforma a chave em texto para fazer a conta. Todos os objetos viram `[object Object]` e caem **na mesma gaveta**. A resposta sai certa, porque a comparação é com `===`, mas o desempenho vai embora.

> [!atencao] Comparar a chave não é opcional
>
> Uma versão que guarda só o valor, `gavetas[h] = valor`, parece funcionar nos primeiros testes. Quando duas chaves dão a mesma gaveta, como `coco` e `nata` aqui, uma **apaga** a outra sem aviso.
