> [!definicao]
>
> **Encapsular** é fechar os dados dentro do objeto e deixar de fora só as **ações permitidas**. Quem está do lado de fora pede; quem está dentro confere e faz.

> [!analogia] O caixa eletrônico
>
> O dinheiro está **dentro** da máquina. Você não enfia a mão e pega: digita a senha, pede um valor, e ela confere o saldo. Se qualquer um pudesse abrir a gaveta, a conta não fecharia no fim do dia. As teclas são os métodos, e o cofre é o estado privado.

```animacao
caixa-eletronico-js
```

## Aberto: qualquer um estraga

```js aberto.js
const conta = { saldo: 100 }

conta.saldo = -5000
conta.saldo = 'muito'
console.log(conta.saldo)
```

O resultado:

```text saída
muito
```

Nada impediu. Três arquivos adiante, uma soma dá um resultado absurdo, e a causa está longe.

## Fechado com classe

```js fechado.js
class Conta {
  #saldo = 0

  depositar(valor) {
    if (!(valor > 0)) throw new RangeError('O depósito precisa ser maior que zero')
    this.#saldo += valor
  }

  sacar(valor) {
    if (valor > this.#saldo) throw new RangeError('Saldo insuficiente')
    this.#saldo -= valor
  }

  get saldo() {
    return this.#saldo
  }
}

const conta = new Conta()
conta.depositar(100)
conta.sacar(30)
console.log(conta.saldo)

try {
  conta.sacar(500)
} catch (erro) {
  console.log(erro.message)
}

conta.saldo = 999
console.log(conta.saldo)
```

O resultado:

```text saída
70
Saldo insuficiente
70
```

O saldo pode ser **visto** e não pode ser **escrito**. A tentativa de pôr 999 não teve efeito. Em modo estrito, como nos módulos, ela daria erro.

## Fechado com função

Antes das classes terem `#`, isso se fazia com closure, e ainda se faz:

```js closure.js
function criarConta() {
  let saldo = 0
  return {
    depositar(valor) {
      saldo += valor
    },
    verSaldo: () => saldo,
  }
}

const c = criarConta()
c.depositar(50)
console.log(c.verSaldo(), c.saldo)
```

O resultado:

```text saída
50 undefined
```

A variável `saldo` vive dentro da função. De fora, `c.saldo` nem existe.

## O que fica dentro, o que fica fora

| Dentro | Fora |
| --- | --- |
| O valor guardado | As ações: `depositar`, `sacar` |
| Como se calcula | O resultado |
| Peças que podem mudar | O que outros arquivos já usam |

> [!nao] O sublinhado é só um pedido
>
> Você vai ver `_saldo` em códigos antigos. O sublinhado quer dizer "por favor, não mexa", e a linguagem não impede nada.

> [!atencao] Devolver a lista de dentro abre a porta
>
> Se um método faz `return this.#itens`, quem recebeu a lista pode dar `push` nela e mudar o objeto sem passar pelas regras. Devolva uma cópia: `return [...this.#itens]`.
