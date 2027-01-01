> [!definicao]
>
> Um **Proxy** ("representante") é um objeto que fica **na frente** de outro, chamado **alvo**. Toda operação passa por ele primeiro: ler uma propriedade, escrever, apagar, perguntar se existe. Você escreve funções, as **armadilhas** (*traps*), para decidir o que fazer em cada caso.

> [!analogia] A recepcionista do consultório
>
> Você não entra direto na sala do médico. Fala com a **recepcionista**. Algumas perguntas ela passa adiante sem mudar nada. Outras responde sozinha. Outras **anota** no caderno antes de encaminhar. E algumas ela **recusa**: "esse horário não existe". Para quem liga, é como falar com o consultório.

```animacao
recepcionista-do-consultorio-js
```

## Ouvir leituras e escritas

```js ouvir.js
const pedido = { sabor: 'uva', bolas: 1 }

const vigiado = new Proxy(pedido, {
  get(alvo, chave) {
    console.log(`leu ${chave}`)
    return alvo[chave]
  },
  set(alvo, chave, valor) {
    console.log(`escreveu ${chave} = ${valor}`)
    alvo[chave] = valor
    return true
  },
})

vigiado.bolas = 2
console.log(vigiado.sabor)
console.log(pedido)
```

O resultado:

```text saída
escreveu bolas = 2
leu sabor
uva
{ sabor: 'uva', bolas: 2 }
```

O primeiro argumento é o alvo. O segundo, o objeto com as armadilhas. `set` precisa devolver `true` para dizer "deu certo".

Quem mexe no `pedido` diretamente **não passa** pela recepção. Por isso, guarde o alvo e entregue só o Proxy.

## Responder no lugar do alvo

```js padrao.js
const estoque = new Proxy({ uva: 3 }, {
  get: (alvo, chave) => alvo[chave] ?? 0,
})

estoque.coco += 5
console.log(estoque.uva, estoque.coco, estoque.pistache)
```

O resultado:

```text saída
3 5 0
```

Sabor desconhecido vale zero, e não `undefined`. Contagens ficam mais curtas.

Outro exemplo clássico: dar ao array os índices negativos.

```js negativo.js
const comNegativos = (lista) =>
  new Proxy(lista, {
    get(alvo, chave, receptor) {
      const n = Number(chave.toString())
      const certa = Number.isInteger(n) && n < 0 ? alvo.length + n : chave
      return Reflect.get(alvo, certa, receptor)
    },
  })

const fila = comNegativos(['Ana', 'Rui', 'Eva'])
console.log(fila[-1], fila[0], fila.length)
```

O resultado:

```text saída
Eva Ana 3
```

Serve para entender o mecanismo. No dia a dia, `fila.at(-1)` já resolve. O [Reflect](/conceitos/reflect-em-javascript) que aparece ali faz a leitura normal.

## As armadilhas mais usadas

| Armadilha | Dispara com |
| --- | --- |
| `get(alvo, chave, receptor)` | `p.x`, `p['x']` |
| `set(alvo, chave, valor, receptor)` | `p.x = 1` |
| `has(alvo, chave)` | `'x' in p` |
| `deleteProperty(alvo, chave)` | `delete p.x` |
| `ownKeys(alvo)` | `Object.keys(p)`, spread, `JSON.stringify` |
| `apply(alvo, this, args)` | `p(...)`, quando o alvo é função |
| `construct(alvo, args)` | `new p(...)` |

São treze no total. As que faltam, você quase nunca vai escrever.

```js outras.js
const segredos = new Proxy({ nome: 'Bia', _senha: '123' }, {
  has: (alvo, chave) => !chave.startsWith('_') && chave in alvo,
  ownKeys: (alvo) => Object.keys(alvo).filter((c) => !c.startsWith('_')),
})
console.log('_senha' in segredos, Object.keys(segredos), JSON.stringify(segredos))

const somar = new Proxy((a, b) => a + b, {
  apply(alvo, _, args) {
    console.log('chamada com', args)
    return alvo(...args)
  },
})
console.log(somar(2, 3))
```

O resultado:

```text saída
false [ 'nome' ] {"nome":"Bia"}
chamada com [ 2, 3 ]
5
```

Esconder assim evita descuidos, e não ataques: `segredos._senha` ainda responde, porque a armadilha `get` não foi escrita.

## Emprestar por um tempo

```js revogar.js
const { proxy, revoke } = Proxy.revocable({ saldo: 50 }, {})

console.log(proxy.saldo)
revoke()
try {
  console.log(proxy.saldo)
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
50
Cannot perform 'get' on a proxy that has been revoked
```

Você entrega o acesso a outra parte do programa e o corta quando quiser.

## Onde ele tropeça

```js map.js
const m = new Proxy(new Map([['uva', 8]]), {})

try {
  m.get('uva')
} catch (erro) {
  console.log(erro.message)
}

const ok = new Proxy(new Map([['uva', 8]]), {
  get(alvo, chave) {
    const v = Reflect.get(alvo, chave, alvo)
    return typeof v === 'function' ? v.bind(alvo) : v
  },
})
console.log(ok.get('uva'), ok.size)
```

O resultado:

```text saída
Method Map.prototype.get called on incompatible receiver #<Map>
8 1
```

`Map`, `Set`, `Date` e classes com campos `#privados` guardam dados em um lugar que só o objeto **verdadeiro** alcança. Chamados pelo Proxy, não se reconhecem. A saída é devolver o método já preso ao alvo.

> [!atencao] Proxy não é o objeto
>
> `proxy === alvo` é falso. Uma lista que guarda o alvo não acha o Proxy com `includes`, e o contrário também não. Escolha um dos dois para circular pelo programa. E cada acesso custa mais que o normal: não ponha um Proxy no meio de um laço de milhões de voltas.
