## O que é o DDD?

> [!definicao]
>
> **Domain-Driven Design (DDD)** é uma forma de projetar software em que o **negócio** guia o código. As regras ficam no centro e não dependem de framework, banco ou HTTP.

O Node não impõe nenhuma organização. Essa liberdade é ótima no começo, mas, em sistemas grandes, as regras acabam espalhadas por rotas e consultas. O DDD dá a elas um lugar.

## As ideias principais

- **Linguagem ubíqua:** o código usa as mesmas palavras do negócio. Se a área de vendas diz “fechar o pedido”, o método se chama `fechar()`.
- **Bounded context:** cada parte do negócio tem o próprio modelo. “Cliente” em vendas não é o mesmo que “cliente” em cobrança.
- **Entidade:** tem identidade e muda ao longo do tempo, como um `Pedido`.
- **Value Object:** é definido pelo valor e não muda, como `Dinheiro` ou `Email`.
- **Agregado:** um grupo de objetos alterado sempre por uma única porta de entrada, que protege as regras.
- **Repositório:** esconde como o agregado é salvo e buscado.

## Do anêmico ao rico

```js Regra espalhada
// A rota conhece a regra. A próxima rota pode esquecê-la.
app.post("/pedidos/:id/fechar", async (req, res) => {
  const pedido = await db.pedidos.findOne(req.params.id);
  if (pedido.itens.length === 0) return res.status(422).end();

  pedido.status = "fechado";
  await db.pedidos.save(pedido);
  res.status(204).end();
});
```

```js Regra no domínio
export class Pedido {
  #itens = [];
  #status = "aberto";

  adicionar(item) {
    if (this.#status !== "aberto") throw new Error("O pedido já foi fechado");
    this.#itens.push(item);
  }

  fechar() {
    if (this.#itens.length === 0) throw new Error("O pedido está vazio");
    this.#status = "fechado";
  }

  get status() {
    return this.#status;
  }
}
```

Na segunda versão, **não há como** fechar um pedido vazio: os campos são privados (`#`) e a única porta é o método.

## Como organizar as pastas

Primeiro pelo assunto, depois pela camada:

```arvore
src/
└── pedidos/
    ├── domain/ # as regras, sem framework
    │   ├── pedido.js
    │   └── dinheiro.js
    ├── application/ # a sequência de cada operação
    │   └── fechar-pedido.js
    └── infrastructure/ # banco e HTTP
        ├── pedido.repository.js
        └── pedido.routes.js
```

A dependência aponta sempre para dentro: a infraestrutura conhece o domínio, e o domínio não conhece ninguém. Assim, dá para testar as regras sem subir servidor nem banco.

## Quando usar

> [!sim] Vale a pena
>
> O negócio tem muitas regras, que mudam com frequência, e há especialistas com quem conversar.

> [!nao] É exagero
>
> A aplicação é um CRUD simples. Você teria mais arquivos do que regras.

Dá para começar pequeno: use a linguagem do negócio e coloque as regras dentro das entidades. O restante entra quando a complexidade pedir.

## Aprofunde

O módulo de Arquitetura de Softwares trata o assunto por completo: veja a [Introdução ao DDD](/conceitos/introducao-ao-ddd), a [Estrutura base](/conceitos/estrutura-base-do-ddd) e os [Conceitos do DDD](/conceitos/conceitos-do-ddd).
