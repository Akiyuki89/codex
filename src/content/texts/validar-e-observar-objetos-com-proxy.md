> [!definicao]
>
> Com a armadilha `set` de um [Proxy](/conceitos/proxy-interceptar-operacoes), você pode **validar**: recusar um valor errado antes que ele entre. E pode **observar**: avisar alguém sempre que algo mudar. Quem usa o objeto continua escrevendo `pedido.bolas = 2`, sem chamar nada de especial.

> [!analogia] A balança e a campainha na porta do freezer
>
> Na porta do freezer da Bia há duas coisas. Uma **balança**: pote acima do peso não entra, e uma luz explica por quê. E uma **campainha**: toda vez que algo entra ou sai, toca lá no balcão, e quem cuida do cardápio atualiza o quadro. Ninguém precisa lembrar de avisar. A porta avisa.

```animacao
campainha-do-freezer-js
```

## Validar

```js validar.js
const regras = {
  sabor: (v) => (typeof v === 'string' && v !== '') || 'sabor precisa ser um texto',
  bolas: (v) => (Number.isInteger(v) && v >= 1 && v <= 5) || 'bolas vai de 1 a 5',
}

const validado = (alvo, regras) =>
  new Proxy(alvo, {
    set(alvo, chave, valor, receptor) {
      if (!(chave in regras)) throw new TypeError(`não existe o campo "${chave}"`)
      const resposta = regras[chave](valor)
      if (resposta !== true) throw new TypeError(`${resposta}, e veio ${JSON.stringify(valor)}`)
      return Reflect.set(alvo, chave, valor, receptor)
    },
  })

const pedido = validado({ sabor: 'uva', bolas: 1 }, regras)

pedido.bolas = 3
console.log(pedido)

for (const tentar of [() => (pedido.bolas = 50), () => (pedido.bola = 2)]) {
  try {
    tentar()
  } catch (erro) {
    console.log(erro.message)
  }
}
console.log(pedido)
```

O resultado:

```text saída
Proxy({ sabor: 'uva', bolas: 3 })
bolas vai de 1 a 5, e veio 50
não existe o campo "bola"
Proxy({ sabor: 'uva', bolas: 3 })
```

Note o segundo erro: `bola`, sem o "s". Em um objeto comum, isso criaria uma propriedade nova em silêncio, e você passaria a tarde procurando o defeito. O `Proxy(...)` na saída é o Node.js avisando que aquilo não é o objeto puro.

## Observar

```js observar.js
const observado = (alvo, avisar) =>
  new Proxy(alvo, {
    set(alvo, chave, valor, receptor) {
      const antes = alvo[chave]
      const ok = Reflect.set(alvo, chave, valor, receptor)
      if (!Object.is(antes, valor)) avisar(chave, antes, valor)
      return ok
    },
    deleteProperty(alvo, chave) {
      const antes = alvo[chave]
      const ok = Reflect.deleteProperty(alvo, chave)
      avisar(chave, antes, undefined)
      return ok
    },
  })

const freezer = observado({ uva: 3 }, (c, a, d) => console.log(`${c}: ${a} → ${d}`))

freezer.uva = 2
freezer.uva = 2
freezer.coco = 10
delete freezer.uva
```

O resultado:

```text saída
uva: 3 → 2
coco: undefined → 10
uva: 2 → undefined
```

A segunda gravação de `2` não avisou ninguém: o valor era o mesmo. Esse `Object.is` evita avisos inúteis. E a ordem importa: **grave, depois avise**. Quem recebe o aviso vai ler o valor novo.

## O andar de baixo escapa

```js escapa.js
const avisos = []
const loja = new Proxy({ freezer: { uva: 3 } }, {
  set(alvo, chave, valor) {
    avisos.push(chave)
    alvo[chave] = valor
    return true
  },
})

loja.freezer.uva = 0
console.log('avisos:', avisos, '| uva:', loja.freezer.uva)
```

O resultado:

```text saída
avisos: [] | uva: 0
```

Nenhum aviso, e o valor mudou. `loja.freezer` foi uma **leitura**, que devolveu o objeto de dentro, sem Proxy. A gravação aconteceu nele.

A solução é embrulhar **na leitura**, só quando alguém desce:

```js fundo.js
const observado = (alvo, avisar, caminho = '') =>
  new Proxy(alvo, {
    get(alvo, chave, receptor) {
      const v = Reflect.get(alvo, chave, receptor)
      return typeof v === 'object' && v !== null
        ? observado(v, avisar, `${caminho}${String(chave)}.`)
        : v
    },
    set(alvo, chave, valor, receptor) {
      const ok = Reflect.set(alvo, chave, valor, receptor)
      avisar(`${caminho}${String(chave)}`, valor)
      return ok
    },
  })

const loja = observado({ freezer: { uva: 3 }, fila: ['Ana'] }, (c, v) => console.log(c, '=', v))

loja.freezer.uva = 0
loja.fila.push('Rui')
```

O resultado:

```text saída
freezer.uva = 0
fila.1 = Rui
fila.length = 2
```

O `push` disparou **dois** avisos: um para o item na posição 1 e outro para o `length`. Por baixo, ele faz duas gravações.

| Ferramenta | Quando escolher |
| --- | --- |
| Validar com Proxy | Objetos que mudam o tempo todo na memória, como configurações |
| Setter de classe | Poucos campos, conhecidos, com regras próprias |
| Biblioteca de esquema, como Zod | Dados que chegam de fora: formulário, API, arquivo |
| Observar com Proxy | Estado de tela, histórico, depuração |

> [!nao] Descobrir quem mudou um valor
>
> Um Proxy com `console.trace()` dentro do `set` é uma ótima ferramenta de depuração: mostra a linha exata que fez a gravação. Use, ache o culpado e apague.

> [!atencao] Só protege a partir de agora
>
> O Proxy confere as gravações **novas**. Se o objeto já chegou com `bolas: 50`, ninguém reclama. Passe os valores iniciais pelas mesmas regras antes de criar o Proxy.
