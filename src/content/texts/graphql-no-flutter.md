> [!definicao]
>
> **GraphQL** é um jeito de conversar com o servidor em que o **aplicativo escreve a lista de campos** que deseja. Há um endereço só. O servidor publica um **esquema**, a descrição de tudo o que se pode pedir, e devolve um JSON com o mesmo desenho da pergunta. Se o assunto é novo, comece por [o que é GraphQL](/conceitos/o-que-e-graphql).

> [!analogia] O restaurante por quilo
>
> No prato feito, vem arroz, feijão, bife e a salada que você não come. Se quiser a sobremesa, é outro pedido. No **quilo**, você passa com o prato e pega **só o que vai comer**, tudo em uma volta. O aviso vale também: ninguém o impede de encher o prato até cair. Quem monta decide, e quem paga pelo exagero é a cozinha.

```animacao
restaurante-por-quilo-fl
```

## O que muda para a tela

A página do livro mostra título, nome do autor e tamanho da fila. Com endereços comuns, podem ser três pedidos, e o de autor traz a biografia inteira junto. Aqui, é uma pergunta:

```graphql
query PaginaDoLivro($id: ID!) {
  livro(id: $id) {
    id
    titulo
    autor { id nome }
    fila { total }
  }
}
```

**`query`** é leitura. **`mutation`** muda algo. **`subscription`** fica escutando, por WebSocket. O `$id` é uma **variável**: nunca cole valores dentro do texto da pergunta.

## O cliente

```bash
flutter pub add graphql_flutter
```

O pacote `graphql_flutter` traz o cliente e alguns widgets prontos. Usamos só o cliente, atrás de uma classe nossa. Assim, a tela não sabe que existe GraphQL:

```dart acervo.dart
import 'package:graphql/client.dart';

final _paginaDoLivro = gql(r"""
  query PaginaDoLivro($id: ID!) {
    livro(id: $id) {
      id
      titulo
      autor { id nome }
      fila { total }
    }
  }
""");

typedef PaginaDoLivro = ({String titulo, String autor, int naFila});

class AcervoGraphQL {
  AcervoGraphQL(this._cliente);

  final GraphQLClient _cliente;

  Future<PaginaDoLivro> pagina(String id) async {
    final r = await _cliente.query(
      QueryOptions(document: _paginaDoLivro, variables: {'id': id}),
    );
    if (r.hasException) throw r.exception!;
    return switch (r.data!['livro']) {
      {
        'titulo': final String titulo,
        'autor': {'nome': final String autor},
        'fila': {'total': final int naFila},
      } =>
        (titulo: titulo, autor: autor, naFila: naFila),
      _ => throw const FormatException('Resposta fora do combinado'),
    };
  }
}
```

- **`gql`** lê o texto da pergunta e reclama se ele estiver malformado.
- O [padrão com mapas](/conceitos/padroes-e-desestruturacao-em-dart) confere o formato e tira os valores de uma vez.
- No projeto com Flutter, a importação é `package:graphql_flutter/graphql_flutter.dart`.

O cliente nasce na abertura do aplicativo:

```dart
import 'package:graphql/client.dart';

GraphQLClient criarCliente(Future<String?> Function() lerAcesso) {
  final rede = HttpLink('https://api.sebinho.exemplo/graphql');
  final credencial = AuthLink(
    getToken: () async => 'Bearer ${await lerAcesso()}',
  );
  return GraphQLClient(
    link: credencial.concat(rede),
    cache: GraphQLCache(),
  );
}
```

Um **`link`** é um elo de uma corrente, no papel dos [interceptadores](/conceitos/interceptadores-no-flutter).

Contra um servidor de teste que entende os campos pedidos:

```text
Servidor respondeu: {"livro":{"id":"7","titulo":"Mar Morto","autor":{"id":"1","nome":"Jorge Amado"},"fila":{"total":3}}}
Tela recebeu:       Mar Morto, Jorge Amado, 3 na fila
Pediu de novo:      1 pedido ao servidor
Livro 99:           Livro não encontrado (NOT_FOUND)
```

O servidor tem ano, editora e a biografia do autor. Nada disso viajou.

## O erro que vem com 200

No último caso, a resposta HTTP foi **200**. Em GraphQL, o número diz só que o servidor entendeu a pergunta. O problema vem dentro, em `errors`. Por isso o `hasException` é obrigatório, e um [interceptador que só olha o número](/conceitos/interceptadores-no-flutter) não vê nada.

E pode vir **metade**: os dados do livro e um erro na fila. A `OperationException` separa os dois mundos: `graphqlErrors` é o que o servidor recusou, e `linkException` é a rede que falhou. Só a segunda merece [nova tentativa](/conceitos/erros-novas-tentativas-e-tempo-limite-no-flutter).

## O cache que entende objetos

O segundo pedido nem saiu do aparelho. O cliente desmonta a resposta e guarda **cada objeto uma vez**, com a chave `tipo:id`, como `Livro:7`. Se outra tela buscar o mesmo livro com a fila atualizada, todas as que o mostram podem ser avisadas.

Duas condições: peça sempre o **`id`**, e escolha a política certa para cada tela.

| `fetchPolicy` | Comportamento |
| --- | --- |
| `cacheFirst` | Usa o guardado; só busca se não houver. É o padrão do `query` |
| `cacheAndNetwork` | Mostra o guardado e busca o novo em seguida. Precisa do `watchQuery` |
| `networkOnly` | Sempre busca, e guarda o que veio |
| `cacheOnly` | Nunca sai do aparelho |
| `noCache` | Busca e não guarda |

Para a fila, que muda o tempo todo, `cacheFirst` mostraria um número velho. Para o título, está ótimo.

## Tipos gerados

O `r.data` é um mapa sem tipo, com os mesmos perigos do [JSON à mão](/conceitos/json-e-geracao-de-codigo-no-flutter). O servidor publica o esquema, então um gerador consegue criar as classes de cada pergunta. O **`graphql_codegen`** faz isso para o `graphql_flutter`. O **`ferry`** é outro cliente, que já nasce com a geração. Ele está sem versão estável nova desde janeiro de 2025, então prefira o primeiro em um projeto que começa hoje. Com mais de meia dúzia de perguntas, gere: escrever `titullo` passa a ser erro de compilação.

> [!sim] Uma pergunta por tela, com partes por componente
>
> O cartão do livro declara, em um _fragment_, os campos que usa. A tela junta os pedaços. Quem muda o cartão muda o pedido no mesmo lugar.

> [!nao] Adotar por causa do celular
>
> GraphQL cobra um servidor preparado: limite de profundidade, cache mais difícil, permissões por campo. Se a API já existe e tem dez endereços, fique com ela. A comparação está em [GraphQL ou REST](/conceitos/graphql-ou-rest).

> [!atencao] A versão velha continua perguntando
>
> Um aplicativo instalado há um ano ainda manda a pergunta de um ano atrás. Remover um campo do esquema quebra essas pessoas. Marque como `@deprecated`, acompanhe quem ainda o pede e só depois retire.
