> [!definicao]
>
> **GraphQL** é uma linguagem para pedir dados em que o cliente escreve **quais campos** quer. O **Spring for GraphQL** liga cada campo a um método Java.

> [!analogia] O restaurante por quilo
>
> No prato feito, vem arroz, feijão, bife e salada, queira ou não. Se você só queria o bife, o resto vai para o lixo. Se queria sobremesa, precisa pedir outra coisa. No **quilo**, você passa com o prato e pega exatamente o que vai comer, de uma vez só. É ótimo para quem come. Para quem administra, exige cuidado: alguém pode encher três pratos.

```animacao
restaurante-por-quilo-java
```

## O esquema

Ele fica em `src/main/resources/graphql/` e descreve o que se pode pedir:

```graphql src/main/resources/graphql/cantina.graphqls
type Query {
    produtos(max: Int): [Produto!]!
}

type Produto {
    id: ID!
    nome: String!
    centavos: Int!
    fornecedor: Fornecedor!
}

type Fornecedor {
    nome: String!
    telefone: String
}
```

O `!` quer dizer “nunca vem vazio”.

## Os métodos

```java src/main/java/cantina/ProdutoController.java
package cantina;

import java.util.*;
import org.springframework.graphql.data.method.annotation.*;
import org.springframework.stereotype.Controller;

record Produto(int id, String nome, int centavos, int fornecedorId) { }
record Fornecedor(int id, String nome, String telefone) { }

@Controller
class ProdutoController {
    private static final Map<Integer, Fornecedor> FORNECEDORES = Map.of(
        1, new Fornecedor(1, "Sítio do Zé", "ramal 21"),
        2, new Fornecedor(2, "Padaria Sol", "ramal 34"));

    @QueryMapping
    List<Produto> produtos(@Argument Integer max) {
        System.out.println("> busquei os produtos");
        return List.of(new Produto(1, "Café", 500, 1), new Produto(2, "Suco", 900, 1), new Produto(3, "Pão", 300, 2))
            .stream().filter(p -> max == null || p.centavos() <= max).toList();
    }

    @BatchMapping
    Map<Produto, Fornecedor> fornecedor(List<Produto> produtos) {
        System.out.println("> busquei os fornecedores de " + produtos.size() + " produtos, de uma vez");
        var r = new HashMap<Produto, Fornecedor>();
        produtos.forEach(p -> r.put(p, FORNECEDORES.get(p.fornecedorId())));
        return r;
    }
}
```

O nome do método liga ao nome no esquema. `@QueryMapping` atende um campo de `Query`. O `@BatchMapping` atende o campo `fornecedor` de **vários** produtos juntos.

Dois pedidos ao mesmo endereço, `/graphql`:

```graphql
{ produtos(max: 600) { nome centavos } }
{ produtos { nome fornecedor { nome } } }
```

```text saída
{"data":{"produtos":[{"nome":"Café","centavos":500},{"nome":"Pão","centavos":300}]}}
{"data":{"produtos":[{"nome":"Café","fornecedor":{"nome":"Sítio do Zé"}},{"nome":"Suco","fornecedor":{"nome":"Sítio do Zé"}},{"nome":"Pão","fornecedor":{"nome":"Padaria Sol"}}]}}

> busquei os produtos
> busquei os produtos
> busquei os fornecedores de 3 produtos, de uma vez
```

No primeiro, ninguém pediu fornecedor, e o segundo método **nem foi chamado**. No segundo, os três produtos geraram **uma** busca de fornecedores. Com `@SchemaMapping`, que atende um por vez, seriam três: o mesmo [N mais 1](/conceitos/n-mais-1-no-hibernate) do banco, em outro lugar.

## Mudar dados

```graphql
type Mutation { cadastrar(nome: String!, centavos: Int!): Produto! }
```

```java
@MutationMapping
Produto cadastrar(@Argument String nome, @Argument int centavos) { ... }
```

## Os três pratos cheios

Se um fornecedor tem produtos, e cada produto tem fornecedor, alguém pode pedir um dentro do outro vinte vezes. É um pedido curto que derruba o servidor. Declare um limite:

```java
@Bean
Instrumentation profundidade() { return new MaxQueryDepthInstrumentation(8); }
```

E deixe a [autorização](/conceitos/autorizacao-no-graphql) nos serviços, e não nos controladores: o mesmo dado pode ser alcançado por vários caminhos.

## GraphQL ou REST?

| | REST | GraphQL |
| --- | --- | --- |
| Telas muito diferentes entre si | Vários pedidos | **Um pedido** |
| Cache da web | **De graça** | Precisa montar |
| Código de erro | 404, 409... | Quase sempre 200, com `errors` dentro |
| Aprender | Rápido | Mais demorado |

- [ ] Há profundidade máxima
- [ ] Listas têm limite
- [ ] Todo relacionamento usa `@BatchMapping`
- [ ] A página de testes (`GraphiQL`) está desligada em produção

> [!nao] DGS
>
> É a biblioteca da Netflix para o mesmo fim. Hoje ela funciona por cima do Spring for GraphQL, e as duas convivem.

> [!atencao] Um esquema igual ao banco
>
> Se cada tabela vira um tipo, com todas as colunas, o GraphQL vira uma janela aberta para o banco. Desenhe o esquema a partir do que as **telas** precisam.
