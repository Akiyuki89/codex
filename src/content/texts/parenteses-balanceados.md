> [!definicao]
>
> Um texto está **balanceado** quando cada `(`, `[` e `{` tem o seu par, e eles fecham na **ordem inversa** da abertura. `{[()]}` está certo. `{[(])}` tem as mesmas peças e está errado.

> [!analogia] As caixas de mudança
>
> Você abre uma caixa **grande**, dentro dela uma **média**, dentro dela uma **pequena**. Para guardar tudo, precisa fechar a pequena, depois a média, depois a grande. Tentar fechar a grande com a média ainda aberta **não dá**. E, se no fim sobrou uma tampa na mão ou uma caixa aberta, algo saiu errado.

```animacao
fechar-as-caixas-js
```

## Contar não resolve

```js contar.js
const contar = (t) => [...'()[]{}'].map((s) => [...t].filter((c) => c === s).length)

console.log(contar('{[()]}'))
console.log(contar('{[(])}'))
```

O resultado:

```text saída
[ 1, 1, 1, 1, 1, 1 ]
[ 1, 1, 1, 1, 1, 1 ]
```

As contagens são iguais, e só o primeiro está certo. A **ordem** é que importa, e quem guarda ordem é a pilha.

## Com a pilha

```js balanceado.js
const PAR = { ')': '(', ']': '[', '}': '{' }

function conferir(texto) {
  const abertos = []
  for (const [posicao, c] of [...texto].entries()) {
    if (Object.values(PAR).includes(c)) abertos.push({ c, posicao })
    else if (c in PAR) {
      const ultimo = abertos.pop()
      if (ultimo?.c !== PAR[c]) {
        return ultimo ? `posição ${posicao}: veio ${c}, e faltava fechar ${ultimo.c}` : `posição ${posicao}: ${c} sobrando`
      }
    }
  }
  return abertos.length ? `${abertos.at(-1).c} da posição ${abertos.at(-1).posicao} nunca fechou` : 'certo'
}

for (const t of ['{[()]}', '{[(])}', '(a + b', 'a + b)', 'lista[i](x)']) {
  console.log(t.padEnd(12), conferir(t))
}
```

O resultado:

```text saída
{[()]}       certo
{[(])}       posição 3: veio ], e faltava fechar (
(a + b       ( da posição 0 nunca fechou
a + b)       posição 5: ) sobrando
lista[i](x)  certo
```

Siga `{[(])}`:

| Lê | Pilha depois | |
| --- | --- | --- |
| `{` | `{` | Abriu |
| `[` | `{ [` | Abriu |
| `(` | `{ [ (` | Abriu |
| `]` | | O topo é `(`, e não `[`: **erro** |

São três os jeitos de falhar: fechar o **errado**, fechar **sem ter aberto** e terminar com algo **aberto**. Quem esquece o terceiro aceita `(a + b`.

Uma passada, um `push` e um `pop` por símbolo: O(n).

## A mesma ideia com HTML

```js html.js
function conferirHtml(html) {
  const abertas = []
  for (const [, fecha, nome] of html.matchAll(/<(\/?)([a-z0-9]+)[^>]*>/g)) {
    if (['br', 'img', 'input'].includes(nome)) continue
    if (!fecha) abertas.push(nome)
    else if (abertas.pop() !== nome) return `</${nome}> fora de lugar`
  }
  return abertas.length ? `faltou </${abertas.at(-1)}>` : 'certo'
}

console.log(conferirHtml('<ul><li>uva</li><li>coco<br></li></ul>'))
console.log(conferirHtml('<p><b>oferta</p></b>'))
console.log(conferirHtml('<div><p>oi</p>'))
```

O resultado:

```text saída
certo
</p> fora de lugar
faltou </div>
```

Editores de código e leitores de JSON fazem isto o tempo todo. A expressão regular só **encontra** as etiquetas. Quem confere o aninhamento é a pilha: uma expressão regular comum não consegue contar níveis.

```ramos
O texto só tem um tipo de parêntese?
Sim -> um contador resolve: soma ao abrir, subtrai ao fechar, e nunca fica negativo
Não, há vários -> pilha
```

> [!atencao] Parênteses dentro de textos
>
> Em `console.log(":)")`, o primeiro `)` faz parte de um texto, e o nosso código reclamaria. Um verificador de verdade precisa saber quando está **dentro de aspas** ou de um comentário. Para código, use as ferramentas prontas.
