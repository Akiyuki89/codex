> [!definicao]
>
> Uma **fila circular** usa um espaço de **tamanho fixo** como se o fim estivesse colado ao começo. Quando a última casa é ocupada, a próxima é a **primeira**, se já estiver livre.

> [!analogia] A roda-gigante
>
> A roda tem oito cabines, e não cabe a nona. Uns descem, outros sobem **na mesma cabine** que acabou de vagar. Ninguém constrói cabine nova. Uma câmera de segurança faz igual: grava por cima da imagem **mais antiga** e tem sempre as últimas 24 horas.

```animacao
roda-gigante-js
```

## Dar a volta com o resto

```js resto.js
const CABINES = 4
console.log([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => i % CABINES).join(' '))
```

O resultado:

```text saída
0 1 2 3 0 1 2 3 0
```

O `%` devolve o que sobra da divisão. Com 4 cabines, depois da 3 vem a **0** de novo. É o relógio: depois das 12, vem a 1.

## O código

```js circular.js
export class FilaCircular {
  #casas
  #comeco = 0
  #quantos = 0

  constructor(maximo) {
    this.#casas = new Array(maximo).fill(null)
  }

  entrar(x) {
    if (this.#quantos === this.#casas.length) return false
    this.#casas[(this.#comeco + this.#quantos) % this.#casas.length] = x
    this.#quantos++
    return true
  }

  sair() {
    if (this.#quantos === 0) return undefined
    const x = this.#casas[this.#comeco]
    this.#casas[this.#comeco] = null
    this.#comeco = (this.#comeco + 1) % this.#casas.length
    this.#quantos--
    return x
  }

  desenhar() {
    return this.#casas.map((c, i) => (i === this.#comeco ? '>' : ' ') + (c ?? '-')).join(' ')
  }
}
```

```js usar.js
import { FilaCircular } from './circular.js'

const roda = new FilaCircular(4)
const mostrar = (acao) => console.log(acao.padEnd(14), roda.desenhar())

for (const c of ['Léo', 'Ana', 'Rui', 'Eva']) roda.entrar(c)
mostrar('quatro entram')
console.log('Bia entra?', roda.entrar('Bia'))

roda.sair()
roda.sair()
mostrar('dois saem')
roda.entrar('Bia')
mostrar('Bia entra')
```

O resultado:

```text saída
quatro entram  >Léo  Ana  Rui  Eva
Bia entra? false
dois saem       -  - >Rui  Eva
Bia entra       Bia  - >Rui  Eva
```

O `>` marca o começo. Veja a Bia: ela é a **última** da fila e está na **primeira** casa. Para quem usa, a ordem continua Rui, Eva, Bia.

## Guardar só os últimos N

A outra versão, que **nunca recusa**, grava por cima do mais velho:

```js ultimos.js
class Ultimos {
  #casas = []
  #proxima = 0

  constructor(maximo) {
    this.maximo = maximo
  }

  por(x) {
    this.#casas[this.#proxima] = x
    this.#proxima = (this.#proxima + 1) % this.maximo
  }

  listar() {
    return [...this.#casas.slice(this.#proxima), ...this.#casas.slice(0, this.#proxima)]
  }
}

const registros = new Ultimos(3)
for (const r of ['abriu', 'vendeu uva', 'vendeu coco', 'faltou gelo']) registros.por(r)
console.log(registros.listar())
```

O resultado:

```text saída
[ 'vendeu uva', 'vendeu coco', 'faltou gelo' ]
```

Um programa pode rodar por meses registrando tudo, e a memória fica **do mesmo tamanho**. Quando algo quebra, as últimas linhas estão lá.

| Uso | Ao encher |
| --- | --- |
| Últimos registros, últimas medidas | Grava por cima |
| Som e vídeo sendo tocados | Espera, ou descarta |
| Pedidos de clientes | **Recusa** e avisa; nunca apague em silêncio |

| | Fila comum | Fila circular |
| --- | --- | --- |
| Memória | Cresce | Fixa |
| Limite | Não tem | Precisa ser escolhido |
| Mover itens | Às vezes | Nunca |

> [!atencao] Cheia e vazia se parecem
>
> Muitas versões guardam "começo" e "fim" e descobrem tarde que, com a fila **vazia** ou **cheia**, os dois números são iguais. Guardar a **quantidade**, como aqui, resolve a dúvida.
