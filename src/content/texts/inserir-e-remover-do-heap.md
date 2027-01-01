> [!definicao]
>
> Mexer no heap pode quebrar a regra "cada um é menor que os de baixo" em **um** ponto. O conserto é local. Um item novo entra no fim e **sobe**. Ao tirar o topo, o último assume a vaga e **desce**. Em cada troca, a regra volta a valer naquele andar.

> [!analogia] O novo funcionário e a vaga de chefe
>
> Chega alguém na empresa, pela porta de baixo. Se é mais experiente que o chefe direto, **trocam de lugar**. Compara-se com o próximo chefe, e assim vai, até encontrar um mais experiente. Quando o **presidente sai**, põem o estagiário na cadeira dele, por um instante. Ele compara com os dois diretores, troca com o **melhor deles** e vai descendo até onde se encaixa.

```animacao
subir-e-descer-na-empresa-js
```

## O código

```js heap.js
export class Heap {
  #l = []

  constructor(comparar = (a, b) => a - b) {
    this.comparar = comparar
  }

  get tamanho() {
    return this.#l.length
  }
  get topo() {
    return this.#l[0]
  }
  get lista() {
    return [...this.#l]
  }

  #vemAntes = (i, j) => this.comparar(this.#l[i], this.#l[j]) < 0
  #trocar = (i, j) => ([this.#l[i], this.#l[j]] = [this.#l[j], this.#l[i]])

  inserir(x) {
    let i = this.#l.push(x) - 1
    while (i > 0) {
      const pai = (i - 1) >> 1
      if (!this.#vemAntes(i, pai)) break
      this.#trocar(i, pai)
      i = pai
    }
  }

  tirar() {
    if (this.#l.length === 0) return undefined
    const primeiro = this.#l[0]
    const ultimo = this.#l.pop()
    if (this.#l.length === 0) return primeiro

    this.#l[0] = ultimo
    let i = 0
    while (true) {
      let menor = i
      for (const filho of [2 * i + 1, 2 * i + 2]) {
        if (filho < this.#l.length && this.#vemAntes(filho, menor)) menor = filho
      }
      if (menor === i) return primeiro
      this.#trocar(i, menor)
      i = menor
    }
  }
}
```

`>> 1` é dividir por dois e jogar fora a metade: o mesmo que o `Math.floor`.

## Acompanhar

```js passos.js
import { Heap } from './heap.js'

const h = new Heap()
for (const x of [5, 9, 3, 8, 2]) {
  h.inserir(x)
  console.log(`entrou ${x}:`, h.lista.join(' '))
}
while (h.tamanho) console.log(`saiu ${h.tirar()}:  `, h.lista.join(' '))
```

O resultado:

```text saída
entrou 5: 5
entrou 9: 5 9
entrou 3: 3 9 5
entrou 8: 3 8 5 9
entrou 2: 2 3 5 9 8
saiu 2:   3 8 5 9
saiu 3:   5 8 9
saiu 5:   8 9
saiu 8:   9
saiu 9:   
```

Siga a chegada do `2`. Ele entrou no fim, na posição 4, embaixo do 8:

| Passo | Lista | O que aconteceu |
| --- | --- | --- |
| Entra no fim | `3 8 5 9 2` | 2 está embaixo do 8 |
| Sobe | `3 2 5 9 8` | 2 é menor que 8: troca |
| Sobe | `2 3 5 9 8` | 2 é menor que 3: troca. É o topo |

Duas trocas em cinco itens. Com um milhão, seriam no máximo vinte.

E repare na saída: 2, 3, 5, 8, 9. Tirar tudo de um heap **ordena**. É o [Heap Sort](/conceitos/heap-sort).

## Com objetos

```js objetos.js
import { Heap } from './heap.js'

let chegada = 0
const fila = new Heap((a, b) => a.urgencia - b.urgencia || a.ordem - b.ordem)
const entrar = (nome, urgencia) => fila.inserir({ nome, urgencia, ordem: chegada++ })

entrar('febre', 3)
entrar('dor no dedo', 5)
entrar('corte fundo', 3)
entrar('falta de ar', 1)

while (fila.tamanho) console.log(fila.tirar().nome)
```

O resultado:

```text saída
falta de ar
febre
corte fundo
dor no dedo
```

O heap **não** respeita a ordem de chegada entre empatados: as trocas embaralham. Por isso guardamos `ordem` e a usamos como desempate.

Para um **max-heap**, inverta a comparação: `new Heap((a, b) => b - a)`.

> [!atencao] Mudar a prioridade de quem já está lá
>
> Alterar `paciente.urgencia = 1` em um objeto que está dentro do heap **não o move**. A regra quebra em silêncio, e a ordem de saída fica errada. Insira de novo, com a urgência nova, e ignore a versão antiga quando ela sair.
