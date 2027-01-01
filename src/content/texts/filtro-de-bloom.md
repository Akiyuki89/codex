> [!definicao]
>
> Um **filtro de Bloom** responde se um item **talvez** esteja em um conjunto, gastando poucos **bits** por item. Ele tem duas respostas: "**com certeza não**" e "**talvez sim**". Foi criado por Burton Bloom, em 1970.

> [!analogia] As luzes do painel
>
> Na entrada há um painel com dezesseis luzes. Cada cliente que entra acende **três**, escolhidas por uma conta com o nome dele. O Léo entrou? Veja as três luzes dele. Uma está **apagada**: com certeza não entrou. As três **acesas**: provavelmente sim, mas pode ser que a Ana, o Rui e a Eva, juntos, as tenham acendido.

```animacao
painel-de-luzes-do-filtro-js
```

## O código

```js bloom.js
export class Bloom {
  constructor(bits = 64, contas = 3) {
    this.luzes = new Uint8Array(bits)
    this.contas = contas
  }

  *#posicoes(item) {
    for (let semente = 1; semente <= this.contas; semente++) {
      let h = 2166136261 ^ (semente * 0x9e3779b1)
      for (const letra of item) h = Math.imul(h ^ letra.codePointAt(0), 16777619)
      h ^= h >>> 15
      yield (h >>> 0) % this.luzes.length
    }
  }

  add(item) {
    for (const p of this.#posicoes(item)) this.luzes[p] = 1
  }

  talvezTenha(item) {
    for (const p of this.#posicoes(item)) if (!this.luzes[p]) return false
    return true
  }
}
```

```js usar.js
import { Bloom } from './bloom.js'

const filtro = new Bloom(32, 3)
for (const nome of ['Ana', 'Rui', 'Eva']) {
  filtro.add(nome)
  console.log(nome.padEnd(4), filtro.luzes.join(''))
}

for (const nome of ['Ana', 'Léo', 'Bia']) {
  console.log(nome, filtro.talvezTenha(nome) ? 'talvez' : 'com certeza não')
}
```

O resultado:

```text saída
Ana  00010000000010000000000100000000
Rui  00010100000010000010000100000000
Eva  00010100001010010010000100000100
Ana talvez
Léo com certeza não
Bia com certeza não
```

Os nomes **não foram guardados**. Nem dá para listá-los. Só ficaram luzes.

Para facilitar a leitura, usamos um byte por luz. Um filtro de verdade usa um **bit**, oito vezes menos.

## Quanto ele erra

```js erros.js
import { Bloom } from './bloom.js'

const ENTRARAM = 1000
for (const bitsPorItem of [4, 8, 16]) {
  const f = new Bloom(ENTRARAM * bitsPorItem, 3)
  for (let i = 0; i < ENTRARAM; i++) f.add(`cliente-${i}`)

  let esqueceu = 0
  for (let i = 0; i < ENTRARAM; i++) if (!f.talvezTenha(`cliente-${i}`)) esqueceu++

  let enganos = 0
  for (let i = 0; i < 10_000; i++) if (f.talvezTenha(`estranho-${i}`)) enganos++

  console.log(`${bitsPorItem} bits por item: esqueceu ${esqueceu}, enganos ${(enganos / 100).toFixed(1)}%`)
}
```

O resultado:

```text saída
4 bits por item: esqueceu 0, enganos 14.9%
8 bits por item: esqueceu 0, enganos 3.0%
16 bits por item: esqueceu 0, enganos 0.6%
```

`esqueceu 0` em todas as linhas: quem entrou é **sempre** reconhecido. Os enganos são estranhos tomados por conhecidos, e caem conforme o painel cresce.

## Para que serve um "talvez"

Ele fica **na frente** de uma consulta cara:

**Este pedido existe?**

```fluxo
Perguntar ao filtro | na memória, quase de graça
Com certeza não | responde na hora, sem ir ao banco
Talvez | aí sim, consulta o banco
```

Bancos de dados o usam para não abrir arquivos no disco à toa. Navegadores já o usaram para conferir endereços perigosos sem carregar a lista inteira.

| | `Set` | Filtro de Bloom |
| --- | --- | --- |
| Responde com certeza | Sim | Só o "não" |
| Guarda os itens | Sim | Não |
| Memória | Cresce com o tamanho dos itens | Poucos bits por item |
| Apagar um item | Sim | Não, na versão comum |

> [!atencao] Não dá para apagar
>
> Apagar as três luzes da Ana poderia apagar também uma do Rui, e aí o filtro **esqueceria** alguém que entrou. Se precisa remover, recrie o filtro de tempos em tempos, ou use uma variação com contadores no lugar das luzes.
