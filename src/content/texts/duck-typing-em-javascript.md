> [!definicao]
>
> **Duck typing** vem do ditado: "se anda como pato e grasna como pato, é pato". Em JavaScript, uma função não pergunta de que **classe** é o objeto. Ela só usa o método. Se ele existir, funciona.

> [!analogia] Preciso de alguém que dirija
>
> Você precisa levar o carro para casa. Não pergunta se a pessoa é **motorista formada**, **taxista** ou **piloto**. Pergunta: "**sabe dirigir?**". O crachá não importa.

```animacao
sabe-dirigir-js
```

## Qualquer um que saiba

```js pato.js
function anunciar(falante, texto) {
  falante.falar(texto)
}

class Radio {
  falar(t) {
    console.log('rádio:', t)
  }
}
const papagaio = { falar: (t) => console.log('papagaio:', t, t) }

anunciar(new Radio(), 'promoção')
anunciar(papagaio, 'promoção')
```

O resultado:

```text saída
rádio: promoção
papagaio: promoção promoção
```

Nenhuma herança, nenhuma interface declarada.

## A linguagem faz isso o tempo todo

```js linguagem.js
const quaseLista = { 0: 'uva', 1: 'coco', length: 2 }
console.log(Array.from(quaseLista))

const quasePromise = { then: (ok) => ok('chegou') }
console.log(await quasePromise)

const contagem = {
  *[Symbol.iterator]() {
    yield 1
    yield 2
  },
}
console.log([...contagem])
```

```text saída
[ 'uva', 'coco' ]
chegou
[ 1, 2 ]
```

| Recurso | Só pergunta se existe |
| --- | --- |
| `Array.from` | `length` |
| `await` | `then` |
| `for...of` e `...` | `Symbol.iterator` |
| `JSON.stringify` | `toJSON` |
| `addEventListener` | Uma função, ou um objeto com `handleEvent` |

## Conferir sem exagero

Se o objeto vem de fora, confira **a capacidade**:

```js conferir.js
function salvar(destino, dados) {
  if (typeof destino?.gravar !== 'function') {
    throw new TypeError('destino precisa ter o método gravar(dados)')
  }
  destino.gravar(dados)
}

try {
  salvar({ escrever() {} }, 'x')
} catch (erro) {
  console.log(erro.message)
}
```

O resultado:

```text saída
destino precisa ter o método gravar(dados)
```

A mensagem diz **o que falta**. Sem a conferência, seria "destino.gravar is not a function", lá no meio da função.

Nos testes isso é ouro: no lugar do banco de dados, entregue `{ gravar: () => {} }`.

> [!atencao] Mesmo nome, outro sentido
>
> Uma câmera e um alarme podem ter `disparar()`. Ter o método não garante que ele faça o que você pensa. Nomes bem escolhidos e, em projetos maiores, os tipos do TypeScript cobrem essa falha.
