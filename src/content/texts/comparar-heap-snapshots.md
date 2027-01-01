> [!definicao]
>
> Uma foto do heap tem milhares de itens normais. A **comparação** entre duas mostra só **o que mudou**. Se você abriu e fechou uma tela, nada dela deveria ter sobrado.

> [!analogia] O jogo dos sete erros
>
> Olhar **uma** imagem procurando erros é inútil. Com as duas **lado a lado**, o que mudou salta aos olhos. E, se você jogou sete partidas e há **sete** peças a mais na mesa, já sabe de onde vieram.

```animacao
jogo-dos-sete-erros-js
```

## A receita

- Abra a página e faça a ação **uma vez**, para carregar o que só carrega na primeira.
- Clique na lixeira e tire a **foto 1**.
- Repita a ação **sete vezes**. Exemplo: abrir e fechar a janela de detalhes.
- Lixeira de novo, **foto 2**.
- Na foto 2, troque *Summary* por **Comparison**.
- Ordene por **# Delta** e procure múltiplos de 7.

## Feita pelo código

```js comparar.js
import { getHeapSnapshot } from 'node:v8'
import { json } from 'node:stream/consumers'

async function contar() {
  globalThis.gc()
  const { snapshot, nodes, strings } = await json(getHeapSnapshot())
  const n = snapshot.meta.node_fields.length
  const total = {}
  for (let i = 0; i < nodes.length; i += n) {
    if (nodes[i] !== snapshot.meta.node_types[0].indexOf('object')) continue
    const nome = strings[nodes[i + 1]]
    total[nome] = (total[nome] ?? 0) + 1
  }
  return total
}

class Janela {}
class Ouvinte { constructor(j) { this.janela = j } }
const ouvintes = []

function abrirEFechar() {
  const j = new Janela()
  ouvintes.push(new Ouvinte(j))     // esqueci de remover ao fechar
}

abrirEFechar()
const antes = await contar()
for (let i = 0; i < 7; i++) abrirEFechar()
const depois = await contar()

for (const nome of ['Janela', 'Ouvinte']) {
  console.log(nome.padEnd(8), antes[nome], '→', depois[nome], `(+${depois[nome] - antes[nome]})`)
}
```

```text saída
Janela   1 → 8 (+7)
Ouvinte  1 → 8 (+7)
```

Sete a mais de cada. As janelas foram fechadas, e **alguém as segura**.

## Achar o culpado

Clique em uma `Janela` e leia os *Retainers* de cima para baixo:

```text Retainers
Janela
└── janela em Ouvinte
    └── [3] em Array
        └── ouvintes        # é aqui: a lista que nunca encolhe
```

## Pistas comuns

| Você vê | Costuma ser |
| --- | --- |
| *Detached* `HTMLDivElement` | Elemento fora da página guardado em uma variável |
| `system / Context` | Uma closure segurando variáveis |
| `Map` ou `Array` enorme | Cache ou lista sem limite |
| `EventListener` | Ouvinte em `window` não removido |
| `(compiled code)` | Normal: é o motor |

> [!atencao] Crescer uma vez é normal
>
> A primeira abertura carrega módulos, imagens e traduções, e isso **fica**. Por isso a ação de aquecimento antes da foto 1. Vazamento é o que cresce **a cada repetição**.
