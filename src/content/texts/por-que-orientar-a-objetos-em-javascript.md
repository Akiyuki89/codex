> [!definicao]
>
> **Orientação a objetos** é um jeito de organizar programas em que cada **objeto** guarda os seus dados e sabe fazer as suas coisas. O caixa sabe vender. O pote sabe quantas bolas tem.

> [!analogia] Cada um cuida do seu
>
> Em uma loja bagunçada, qualquer um abre a gaveta do dinheiro e anota o total em qualquer papel. No fim do dia, ninguém sabe quem errou. Em uma loja organizada há **um caixa**: só ele mexe na gaveta, e você pede "registre uma venda". A orientação a objetos é contratar o caixa.

```animacao
cada-um-cuida-do-seu-js
```

## O problema: dados soltos

```js solto.js
let bolas = 10

function servir(quantas) {
  bolas -= quantas
}

servir(3)
servir(20)
console.log(bolas)
```

O resultado:

```text saída
-13
```

Menos treze bolas. A variável está solta, e qualquer linha do programa pode estragá-la. Com **dois** potes seria pior: `bolas1`, `bolas2`, `servir1`…

## A mesma coisa com objetos

```js objeto.js
class Pote {
  #bolas

  constructor(sabor, bolas) {
    this.sabor = sabor
    this.#bolas = bolas
  }

  servir(quantas) {
    if (quantas > this.#bolas) return `Só restam ${this.#bolas} de ${this.sabor}`
    this.#bolas -= quantas
    return `${quantas} de ${this.sabor}`
  }
}

const uva = new Pote('uva', 10)
const coco = new Pote('coco', 2)

console.log(uva.servir(3))
console.log(coco.servir(3))
console.log(uva.servir(20))
```

O resultado:

```text saída
3 de uva
Só restam 2 de coco
Só restam 7 de uva
```

Cada pote tem as **suas** bolas, e a regra "não servir mais do que tem" está em um lugar só. Ainda não se preocupe com cada palavra: elas vêm nos próximos artigos.

## Molde e peça

| Palavra | É | Na loja |
| --- | --- | --- |
| Classe | O molde | A forma do pote |
| Objeto ou instância | A peça | O pote de uva |
| Propriedade | Um dado dele | `sabor` |
| Método | Uma ação dele | `servir()` |

## As quatro ideias

| Ideia | Em uma frase |
| --- | --- |
| Abstração | Mostrar o que faz, e não como faz |
| Encapsulamento | Proteger os dados de dentro |
| Herança | Um tipo aproveita o que outro já tem |
| Polimorfismo | O mesmo pedido, respostas diferentes |

## Quando usar

```ramos
Devo criar uma classe?
Há dados que mudam e regras para protegê-los -> Sim, uma classe ajuda
Vou ter vários do mesmo tipo, cada um com o seu estado -> Sim
É só uma conta: entra um valor, sai outro -> Não, uma função é melhor
São só dados para mostrar ou enviar -> Não, um objeto literal resolve
```

O JavaScript não obriga ninguém a usar classes, como Java obriga. Muitos programas grandes são feitos só de funções e objetos literais.

> [!atencao] Classe não é sinônimo de organizado
>
> Um arquivo com uma classe de duas mil linhas é tão confuso quanto variáveis soltas. O ganho vem de cada objeto cuidar de **uma** coisa.
