> [!definicao]
>
> **GraphQL** é uma linguagem de pedidos: em vez de o servidor decidir o que cada endereço devolve, **quem pede lista os campos**. O **Apollo Kotlin** lê os seus arquivos de pedido, confere cada um com o **esquema** do servidor e gera classes Kotlin com exatamente aqueles campos.

> [!analogia] O restaurante por quilo
>
> No prato feito, vem o que o cozinheiro montou: faltou salada, você pede outro prato, e a farofa que ninguém come vai para o lixo. No **quilo**, há uma fila só, e você põe **no mesmo prato** o que quer, na medida. A placa de cada travessa diz o que é. Ninguém consegue se servir do que não está no balcão.

```animacao
restaurante-por-quilo-kt
```

## Por que alguém quis isso

A tela da ficha mostra o cão, o nome do dono e os dois últimos passeios. Com endereços fixos, são três pedidos: `caes/7`, `donos/1`, `caes/7/passeios`. Em 4G, cada ida e volta pesa. E cada resposta traz campos que a tela não usa.

Em GraphQL, é um pedido, no formato da tela:

```graphql FichaDoCao.graphql
query FichaDoCao($id: ID!) {
  cao(id: $id) {
    id
    nome
    dono {
      id
      nome
    }
    passeios(ultimos: 2) {
      id
      minutos
    }
  }
}
```

`$id` é o parâmetro. O `!` quer dizer **obrigatório**.

## As três peças

```arvore
app/src/main/graphql/
├── schema.graphqls  # o balcão: tudo o que o servidor oferece
├── FichaDoCao.graphql  # um pedido
└── MarcarPasseio.graphql  # outro
```

O esquema vem do servidor, e descreve os tipos:

```graphql schema.graphqls
type Query {
  cao(id: ID!): Cao
}

type Cao {
  id: ID!
  nome: String!
  raca: String
  dono: Dono!
  passeios(ultimos: Int!): [Passeio!]!
}
```

Sem `!`, o campo pode ser nulo, e no Kotlin vira `String?`. A segurança contra nulos vem do servidor até a sua tela.

No Gradle, entra o plugin que gera as classes:

```kotlin build.gradle.kts
plugins {
    id("com.apollographql.apollo") version "5.2.0"
}

dependencies {
    implementation("com.apollographql.apollo:apollo-runtime:5.2.0")
}

apollo {
    service("passeador") {
        packageName.set("br.com.passeador.rede")
    }
}
```

## Pedir

O arquivo `FichaDoCao.graphql` virou a classe `FichaDoCaoQuery`:

```kotlin Ficha.kt
suspend fun mostrarFicha(cliente: ApolloClient, id: String) {
    val resposta = cliente.query(FichaDoCaoQuery(id)).execute()

    val cao = resposta.data?.cao
    when {
        resposta.exception != null -> println("não chegou lá: ${resposta.exception!!::class.simpleName}")
        cao == null -> println("o servidor recusou: ${resposta.errors?.first()?.message}")
        else -> println("${cao.nome}, de ${cao.dono.nome}: ${cao.passeios.map { it.minutos }} min")
    }
}
```

Rodamos contra um servidor de teste: um cão que existe, um que não existe, e com o servidor desligado.

```text saída
Rex, de Ana: [25, 40] min
o servidor recusou: cão 99 não existe
não chegou lá: ApolloNetworkException
```

`cao.dono.nome` existe porque foi pedido. `cao.raca` nem compila: não está no pedido.

## Três finais

| O que veio | Quer dizer |
| --- | --- |
| `exception` | Não houve conversa: sem internet, servidor fora |
| `errors`, sem `data` | O servidor entendeu e recusou |
| `data` **e** `errors` | Veio uma parte. Um campo falhou |

O último surpreende quem vem do REST. Em geral, a resposta é **200** mesmo com erro. Olhar só o código HTTP não basta.

## O pedido errado não compila

Pusemos um campo que não existe no esquema e mandamos compilar:

```text saída
e: src/main/graphql/FichaDoCao.graphql: (5, 5): Can't query `apelido` on type `Cao`
```

No REST, isso seria um campo nulo, descoberto pelo usuário.

## Mudar dados, e a tela saber

Para alterar, usa-se `mutation`. O Apollo pode guardar as respostas num **cache normalizado**: em vez de guardar o texto, guarda cada objeto por tipo e código. Se o passeio 31 muda, **todas** as telas que o mostram recebem o novo.

Para isso, ele precisa saber qual campo identifica cada tipo:

```graphql extra.graphqls
extend type Cao @typePolicy(keyFields: "id")
extend type Passeio @typePolicy(keyFields: "id")
```

```kotlin Mudar.kt
val cliente = ApolloClient.Builder()
    .serverUrl(endereco)
    .normalizedCache(MemoryCacheFactory(10_000_000))
    .build()

cliente.query(FichaDoCaoQuery("7")).execute()
cliente.mutation(MarcarPasseioMutation(caoId = "7", minutos = 60)).execute()

val ficha = cliente.query(FichaDoCaoQuery("7")).fetchPolicy(FetchPolicy.CacheOnly).execute()
println(ficha.data?.cao?.passeios?.map { it.minutos })
```

O servidor respondeu à `mutation` com o passeio 31, agora de 60 minutos. A ficha, lida **só do cache**:

```text saída
sem extra.graphqls: [25, 40]
com extra.graphqls: [25, 60]
```

Sem o arquivo, nada avisa: a tela só fica velha. E peça sempre o `id` nos pedidos, ou não há como reconhecer o objeto.

## Vale a pena?

| GraphQL ajuda | REST basta |
| --- | --- |
| Telas que juntam muitos assuntos | Telas que são uma lista e um detalhe |
| Vários aplicativos com necessidades diferentes | Um aplicativo e um servidor |
| O servidor **já** oferece GraphQL | A equipe teria de criar do zero |

Quem escolhe quase nunca é o aplicativo, e sim o servidor que existe.

> [!nao] Uma classe de resposta na tela inteira
>
> `FichaDoCaoQuery.Cao` é tão do servidor quanto um DTO. Se a tela a usa direto, mudar o pedido mexe na tela. [Converta](/conceitos/mapear-dados-entre-camadas-em-kotlin) para o seu `Cao` no repositório.

> [!atencao] Um fragmento por componente
>
> O cartão do cão precisa de `nome` e `foto`, e aparece em cinco telas. Escreva `fragment CartaoDoCao on Cao { nome foto }` uma vez, e use `...CartaoDoCao` em cada pedido. Quando o cartão precisar da raça, muda um arquivo só, e os cinco pedidos passam a trazê-la.
