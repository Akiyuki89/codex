> [!definicao]
>
> O estreitamento vale **naquele caminho** do código. Se algo pode mudar o valor entre a pergunta e o uso, o conferente **esquece** a resposta. Às vezes ele é cuidadoso demais, e às vezes deixa passar.

> [!analogia] "Conferi ontem"
>
> A Lia conferiu que a gaveta tinha a chave. Você vai lá **agora**, ou pede que alguém vá **amanhã**? Agora, a resposta ainda vale. Amanhã, qualquer pessoa pode ter mexido. O jeito seguro é **pegar a chave e pôr no bolso**: o que está no seu bolso ninguém troca.

```animacao
chave-no-bolso-ts
```

## Dentro de uma função guardada

```ts depois.ts
function agendar(codigo: string | null) {
  let atual = codigo
  if (atual === null) return

  setTimeout(() => {
    console.log(atual.length)
  }, 0)

  atual = null
}

agendar('A1')
```

O resultado:

```text saída
depois.ts:6:17 - error TS18047: 'atual' is possibly 'null'.

6     console.log(atual.length)
                  ~~~~~
```

A função de dentro roda **depois**. Até lá, `atual` já virou `null`, e o conferente viu a linha que faz isso.

Com `const`, não há como mudar, e a resposta vale para sempre:

```ts bolso.ts
function agendar(codigo: string | null) {
  const atual = codigo
  if (atual === null) return

  setTimeout(() => {
    console.log(atual.length)
  }, 0)
}

agendar('A1')
```

O resultado:

```text saída
2
```

Um `let` ou um parâmetro que **não muda mais** depois da função também mantém o tipo, desde o TypeScript 5.4. Em versões anteriores, um `let` não servia.

## has e get não se conhecem

```ts mapa.ts
const estoque = new Map([['A1', { peso: 4 }]])

if (estoque.has('A1')) {
  console.log(estoque.get('A1').peso)
}
```

O resultado:

```text saída
mapa.ts:4:15 - error TS2532: Object is possibly 'undefined'.

4   console.log(estoque.get('A1').peso)
                ~~~~~~~~~~~~~~~~~
```

Para o conferente, são **duas chamadas** independentes. Ele não sabe que uma garante a outra. Busque uma vez e guarde:

```ts mapacerto.ts
const estoque = new Map([['A1', { peso: 4 }]])

const caixa = estoque.get('A1')
if (caixa !== undefined) {
  console.log(caixa.peso)
}
```

O resultado:

```text saída
4
```

## Chave calculada

```ts chave.ts
const pesos: { [codigo: string]: number | undefined } = { A1: 4 }

function dobrar(codigo: string) {
  if (pesos[codigo] !== undefined) {
    return pesos[codigo] * 2
  }
  return 0
}

let lado = 'A1'

function dobrarLado() {
  if (pesos[lado] !== undefined) {
    return pesos[lado] * 2
  }
  return 0
}
```

O resultado:

```text saída
chave.ts:14:12 - error TS2532: Object is possibly 'undefined'.

14     return pesos[lado] * 2
              ~~~~~~~~~~~
```

Na primeira função, a chave é um parâmetro que não muda, e o conferente acompanha. Na segunda, `lado` é um `let` que pode mudar, e ele desiste.

## A brecha: funções que mexem por trás

Aqui o conferente é **otimista demais**:

```ts brecha.ts
const caixa: { nota: string | null } = { nota: 'N-7' }

function limpar() {
  caixa.nota = null
}

if (caixa.nota !== null) {
  limpar()
  console.log(caixa.nota.toLowerCase())
}
```

O resultado:

```text saída
TypeError: Cannot read properties of null (reading 'toLowerCase')
```

Ele não entra em `limpar` para ver o que ela faz. Se esquecesse tudo a cada chamada, seria insuportável de usar. A equipe escolheu o meio-termo, e a responsabilidade ficou com você.

## O remédio único

**Ponha no bolso**

```fluxo
Leia uma vez | const nota = caixa.nota
Pergunte | if (nota === null) return
Use o que está no bolso | nota.toLowerCase()
```

Um `const` curto resolve o callback, o `Map`, a chave calculada **e** a brecha.

| Situação | O estreitamento |
| --- | --- |
| `const` | Dura para sempre |
| `let` que ainda muda, em callback | Se perde |
| `mapa.has` e `mapa.get` | Nunca se liga |
| `objeto.campo` após chamar função | Continua, mesmo que não devesse |

> [!atencao] Não resolva com a exclamação
>
> `estoque.get('A1')!.peso` cala o aviso. No dia em que alguém trocar a linha do `has`, o erro volta, sem ninguém para avisar.
