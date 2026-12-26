> [!definicao]
>
> **GraphQL** é uma **linguagem de consulta para APIs** e o **motor** que executa essas consultas. O cliente escreve **quais campos** quer, e o servidor devolve só aquilo.

> [!analogia] O restaurante por comanda
>
> No prato feito, você recebe o que a casa decidiu, com a salada que não ia comer. Na **comanda**, você marca item por item: arroz, feijão, sem salada. O **cardápio** diz o que existe, e a cozinha entrega **exatamente** o que foi marcado. No GraphQL, o cardápio é o **schema**, e a comanda é a **consulta**.

## Como funciona

```animacao
a-comanda-do-graphql
```

A pergunta:

```graphql
query {
  livro(id: "1") {
    titulo
    autor {
      nome
    }
  }
}
```

A resposta tem o **mesmo desenho** da pergunta:

```json
{
  "data": {
    "livro": {
      "titulo": "Dom Casmurro",
      "autor": { "nome": "Machado de Assis" }
    }
  }
}
```

O livro tem preço, páginas e editora. Como ninguém pediu, nada disso viajou.

## As três operações

| Operação | Para que serve | No restaurante |
| --- | --- | --- |
| `query` | Ler dados | Fazer um pedido |
| `mutation` | Alterar dados | Mudar a reserva |
| `subscription` | Receber avisos quando algo acontece | O painel que chama a sua senha |

## Um endereço só

Em geral, tudo vai para **um único endereço**, como `/graphql`. O que muda é o texto da consulta:

```http
POST /graphql HTTP/1.1
Content-Type: application/json

{ "query": "query { livro(id: \"1\") { titulo } }" }
```

> [!nao] GraphQL não é banco de dados
>
> O nome confunde. Ele **não guarda nada** e não sabe SQL. Quem busca os dados é o seu código, em qualquer lugar: PostgreSQL, Redis, outra API.
