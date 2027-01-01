> [!definicao]
>
> Você cria um tipo de erro com **`class X extends Error`**. Assim o código consegue separar "**acabou o estoque**" de "caiu a internet" sem ler o texto da mensagem.

> [!analogia] Placas diferentes
>
> Um aviso "**problema**" na porta não ajuda ninguém. "**Volto em 10 minutos**", "**Mudamos de endereço**" e "**Fechado por luto**" pedem atitudes diferentes de quem chega.

```animacao
placas-na-porta-js
```

## A receita

```js estoque.js
class ErroDaLoja extends Error {
  constructor(mensagem, opcoes) {
    super(mensagem, opcoes)
    this.name = new.target.name
  }
}

class EstoqueInsuficiente extends ErroDaLoja {
  constructor(sabor, pedido, disponivel) {
    super(`Pediram ${pedido} de ${sabor}, há ${disponivel}`)
    this.sabor = sabor
    this.disponivel = disponivel
  }
}

class LojaFechada extends ErroDaLoja {}

function vender(sabor, n) {
  if (sabor === 'figo') throw new LojaFechada('Abrimos às 10h')
  if (n > 3) throw new EstoqueInsuficiente(sabor, n, 3)
  return 'vendido'
}

for (const [s, n] of [['uva', 2], ['uva', 9], ['figo', 1]]) {
  try {
    console.log(vender(s, n))
  } catch (erro) {
    if (erro instanceof EstoqueInsuficiente) console.log(`Quer levar ${erro.disponivel}?`)
    else if (erro instanceof ErroDaLoja) console.log(erro.name, '-', erro.message)
    else throw erro
  }
}
```

O resultado:

```text saída
vendido
Quer levar 3?
LojaFechada - Abrimos às 10h
```

Com `new.target.name`, as classes filhas já ganham o nome certo. Repare no último `else`: o que você não conhece, **deixa subir**.

Se o código passa por um minificador que encurta nomes, escreva o nome à mão: `this.name = 'LojaFechada'`.

## Por que guardar dados

`erro.disponivel` é um **número** que a tela usa. Sem ele, alguém acabaria recortando o "3" do meio da mensagem.

## Quantas classes criar

| Situação | Classe própria? |
| --- | --- |
| A tela reage de um jeito especial | Sim |
| Precisa carregar dados | Sim |
| Só muda o texto | Não: `new Error('...')` |
| Parâmetro errado, defeito no código | Não: `TypeError`, `RangeError` |

De três a oito classes costumam dar conta de um projeto inteiro.

## Uma alternativa leve

```js
const erro = new Error('Pediram 9 de uva, há 3')
erro.code = 'ESTOQUE_INSUFICIENTE'
```

Um **`code`** em texto atravessa a rede, iframes e pacotes duplicados, onde `instanceof` falha.

> [!atencao] Esquecer o name
>
> Sem `this.name`, o registro mostra só `Error: Pediram 9...`, e todos os seus tipos parecem o mesmo. E `this` só pode ser usado **depois** do `super(...)`.
