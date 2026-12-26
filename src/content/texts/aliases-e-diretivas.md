> [!definicao]
>
> Um **alias** é um apelido para o campo na resposta. **Diretivas** são marcações com `@` que mudam o que acontece com um campo.

> [!analogia] Dois cafés na mesma comanda
>
> Se você pede dois cafés diferentes, o garçom anota "café **da Ana**" e "café **do Beto**". Sem isso, ninguém sabe qual é qual.

## Alias

```graphql
query Comparar {
  classico: livro(id: "1") { titulo }
  novo: livro(id: "2") { titulo }
}
```

```json
{
  "data": {
    "classico": { "titulo": "Dom Casmurro" },
    "novo": { "titulo": "Torto Arado" }
  }
}
```

Sem o apelido, a validação recusa: *Fields "livro" conflict because they have differing arguments*.

## Include e skip

```graphql
query Perfil($comPedidos: Boolean!) {
  usuario(id: "7") {
    nome
    pedidos @include(if: $comPedidos) { total }
  }
}
```

| Diretiva | Efeito |
| --- | --- |
| `@include(if: …)` | Só traz se for verdadeiro |
| `@skip(if: …)` | Não traz se for verdadeiro |

Quando o campo fica de fora, ele **some** da resposta (não vem `null`), e o resolver dele nem roda.

## Outras que você vai ver

- `@deprecated(reason: "…")`: no schema, marca o que [vai sair](/conceitos/evolucao-do-schema).
- `@defer`: manda o resto primeiro e o campo lento **depois**. Ainda é um recurso novo, com suporte desigual entre clientes.

> [!atencao] Alias também serve para atacar
>
> Trinta tentativas de login cabem em **uma** requisição, com trinta apelidos. Um limite "por requisição" conta só uma. Veja [limites](/conceitos/limites-no-graphql).
