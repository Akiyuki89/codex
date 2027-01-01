> [!definicao]
>
> **Mixin** é um pacote de métodos que se **mistura** a uma classe. Serve para dar a mesma habilidade (comparar, avisar, guardar) a classes que não têm parentesco.

> [!analogia] A cobertura
>
> A mesma calda vai no sorvete, no bolo e na panqueca. Nenhum deles "é um tipo de calda", e a calda não é dona de ninguém. Você só **despeja por cima**. O mixin é a calda.

```animacao
calda-em-tudo-js
```

## A forma mais usada: função que embrulha a classe

```js mixin.js
const ComHistorico = (Base) =>
  class extends Base {
    #historico = []
    anotar(texto) {
      this.#historico.push(texto)
      return this
    }
    verHistorico() {
      return [...this.#historico]
    }
  }

class Pedido {
  constructor(n) {
    this.numero = n
  }
}
class Cliente {
  constructor(nome) {
    this.nome = nome
  }
}

class PedidoComHistorico extends ComHistorico(Pedido) {}
class ClienteComHistorico extends ComHistorico(Cliente) {}

const p = new PedidoComHistorico(482).anotar('criado').anotar('pago')
console.log(p.numero, p.verHistorico())
console.log(new ClienteComHistorico('Léo').anotar('ligou').verHistorico())
```

O resultado:

```text saída
482 [ 'criado', 'pago' ]
[ 'ligou' ]
```

`ComHistorico` recebe uma classe e devolve **outra**, que estende a primeira. Dá para encadear: `extends ComHistorico(ComPreco(Base))`.

## A forma antiga: copiar os métodos

```js copiar.js
const comparavel = {
  maiorQue(outro) {
    return this.valor() > outro.valor()
  },
}

class Pote {
  constructor(bolas) {
    this.bolas = bolas
  }
  valor() {
    return this.bolas
  }
}
Object.assign(Pote.prototype, comparavel)

console.log(new Pote(5).maiorQue(new Pote(3)))
```

O resultado:

```text saída
true
```

O mixin combina: "eu comparo, desde que você tenha `valor()`".

## O atropelo

```js atropelo.js
const A = (B) => class extends B { salvar() { return 'no arquivo' } }
const C = (B) => class extends B { salvar() { return 'na nuvem' } }

class Doc extends A(C(Object)) {}
console.log(new Doc().salvar())
```

O resultado:

```text saída
no arquivo
```

Dois mixins trouxeram `salvar`. Ganhou o que ficou mais **por fora**, e ninguém avisou.

| | Mixin | Guardar a peça dentro |
| --- | --- | --- |
| Uso | `pedido.anotar('x')` | `pedido.historico.anotar('x')` |
| De onde veio o método? | Difícil saber | Está escrito |
| Nomes repetidos | Atropelam | Não se encontram |
| Trocar depois | Não | Sim |

> [!atencao] Use pouco
>
> Três mixins empilhados deixam a pergunta "onde está esse método?" sem resposta à vista. Na maioria dos casos, um campo com o objeto ajudante é mais claro.
