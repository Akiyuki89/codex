> [!definicao]
>
> **Classe abstrata** é uma base **incompleta** de propósito. Ela tem o que é comum, deixa espaços em branco e não pode gerar objetos sozinha. Em JavaScript não há palavra própria, e por isso se monta com duas verificações.

> [!analogia] O formulário em branco
>
> O modelo de contrato tem cláusulas prontas e linhas: "nome: ____". Ninguém **assina o modelo**. Cada contrato de verdade preenche as linhas. Se alguém esquece uma, o cartório devolve.

```animacao
contrato-em-branco-js
```

## Montando uma

```js pagamento.js
class Pagamento {
  constructor(valor) {
    if (new.target === Pagamento) {
      throw new TypeError('Pagamento é só a base: crie Pix ou Cartao')
    }
    this.valor = valor
  }

  taxa() {
    throw new Error(`${this.constructor.name} precisa escrever taxa()`)
  }

  total() {
    return this.valor + this.taxa()
  }
}

class Pix extends Pagamento {
  taxa() {
    return 0
  }
}

class Cartao extends Pagamento {
  taxa() {
    return this.valor * 0.03
  }
}

class Cheque extends Pagamento {}

console.log(new Pix(100).total(), new Cartao(100).total())

for (const f of [() => new Pagamento(1), () => new Cheque(100).total()]) {
  try {
    f()
  } catch (erro) {
    console.log(erro.message)
  }
}
```

O resultado:

```text saída
100 103
Pagamento é só a base: crie Pix ou Cartao
Cheque precisa escrever taxa()
```

O `total()` foi escrito **uma vez**, na base, e usa a `taxa()` de cada filha.

## O limite

O cheque só reclamou na hora de **calcular**. Se ninguém testar o cheque, o erro aparece com um cliente na frente. Em TypeScript, a mesma falha é acusada no editor:

```ts
abstract class Pagamento {
  abstract taxa(): number
}
class Cheque extends Pagamento {} // erro: falta taxa()
```

## Muitas vezes, uma função serve

Se a base só existe para combinar uma peça, receba a peça:

```js funcao.js
const total = (valor, taxa) => valor + taxa(valor)

const pix = () => 0
const cartao = (valor) => valor * 0.03

console.log(total(100, pix), total(100, cartao))
```

O resultado:

```text saída
100 103
```

| | Classe abstrata | Receber função |
| --- | --- | --- |
| Uma peça que varia | Exagero | Ideal |
| Várias peças que andam juntas | Boa | Fica confuso |
| Trocar com o programa rodando | Não | Sim |

> [!atencao] Mensagem de erro com nome e saída
>
> "Método não implementado" não ajuda ninguém. Diga **qual classe** e **qual método**, como no exemplo. Quem lê já sabe onde escrever.
