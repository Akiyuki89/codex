> [!definicao]
>
> O **MongoDB** guarda **documentos**, parecidos com JSON, em vez de linhas em tabelas. Um pedido e os seus itens ficam **no mesmo lugar**. O driver para Java converte entre documentos e objetos.

> [!analogia] A pasta de cada aluno
>
> Há duas escolas. Na primeira, há uma gaveta só de telefones, outra de notas, outra de vacinas. Para saber tudo da Eva, você abre **três gavetas** e junta. Na segunda, cada aluno tem **uma pasta**, com tudo dentro. Pegou a pasta, pegou tudo. Agora, “qual é a média da escola?” ficou mais trabalhoso: é preciso abrir pasta por pasta. Nenhuma é melhor. Depende da pergunta mais comum.

```animacao
pasta-do-aluno-java
```

## Gravar e buscar

Dois records, cada um no seu arquivo. Eles precisam ser `public`, porque o driver vai ler os campos de fora:

```java Item.java
public record Item(String produto, int quantidade) { }
```

```java Pedido.java
import java.util.List;
import org.bson.codecs.pojo.annotations.BsonId;
import org.bson.types.ObjectId;

public record Pedido(@BsonId ObjectId id, String cliente, List<Item> itens, int centavos) { }
```

```java Pedidos.java
import com.mongodb.client.*;
import com.mongodb.client.model.*;
import org.bson.types.ObjectId;

void main() {
    try (MongoClient cliente = MongoClients.create("mongodb://localhost:27017")) {
        MongoCollection<Pedido> pedidos =
            cliente.getDatabase("cantina").getCollection("pedidos", Pedido.class);
        pedidos.drop();

        pedidos.insertMany(List.of(
            new Pedido(new ObjectId(), "Bia", List.of(new Item("bolo", 1), new Item("suco", 2)), 2250),
            new Pedido(new ObjectId(), "Rui", List.of(new Item("café", 1)), 400),
            new Pedido(new ObjectId(), "Bia", List.of(new Item("pão", 4)), 600)));

        for (Pedido p : pedidos.find(Filters.eq("cliente", "Bia")).sort(Sorts.ascending("centavos"))) {
            IO.println(p.centavos() + " " + p.itens());
        }
    }
}
```

Rodando com `java Pedidos.java`:

```text saída
600 [Item[produto=pão, quantidade=4]]
2250 [Item[produto=bolo, quantidade=1], Item[produto=suco, quantidade=2]]
```

Repare no que **não** apareceu: nenhuma tabela criada, nenhuma chave estrangeira, nenhuma segunda consulta para os itens. O `record` virou documento, com a lista dentro.

No banco, ele fica assim:

```json
{
  "_id": "6771...",
  "cliente": "Bia",
  "itens": [ { "produto": "bolo", "quantidade": 1 }, { "produto": "suco", "quantidade": 2 } ],
  "centavos": 2250
}
```

## Perguntar e mudar

As classes `Filters`, `Updates` e `Sorts` montam os comandos:

```java Mudar.java
import com.mongodb.client.*;
import com.mongodb.client.model.*;
import org.bson.Document;

void main() {
    try (var cliente = MongoClients.create("mongodb://localhost:27017")) {
        var pedidos = cliente.getDatabase("cantina").getCollection("pedidos");

        long comBolo = pedidos.countDocuments(Filters.eq("itens.produto", "bolo"));
        IO.println("pedidos com bolo: " + comBolo);

        var r = pedidos.updateOne(
            Filters.eq("cliente", "Rui"),
            Updates.combine(Updates.push("itens", new Document("produto", "bolo").append("quantidade", 1)),
                            Updates.inc("centavos", 650)));
        IO.println("mudei " + r.getModifiedCount());

        pedidos.aggregate(List.of(
            Aggregates.group("$cliente", Accumulators.sum("total", "$centavos")),
            Aggregates.sort(Sorts.descending("total"))
        )).forEach(d -> IO.println(d.getString("_id") + ": " + d.getInteger("total")));
    }
}
```

Rodando com `java Mudar.java`:

```text saída
pedidos com bolo: 1
mudei 1
Bia: 2850
Rui: 1050
```

O `"itens.produto"` procura **dentro** da lista. E o `push` com o `inc` acontecem juntos: mudar **um** documento é sempre tudo ou nada.

## Quando escolher

| Combina | Não combina |
| --- | --- |
| Você lê e grava a coisa inteira | Muitos relatórios cruzando dados |
| Cada item tem campos diferentes | Regras fortes entre tabelas |
| O formato ainda está mudando | Dinheiro passando entre contas |

Na dúvida, comece com um banco relacional. O PostgreSQL também guarda JSON, em colunas `jsonb`, e isso atende muita gente que pensava precisar de outro banco.

## Cuidados

1. **Um `MongoClient` só.** Ele já tem um pool de conexões dentro
2. **Índices.** Sem eles, cada busca lê a coleção inteira. `pedidos.createIndex(Indexes.ascending("cliente"))`
3. **Listas que crescem para sempre** dentro de um documento batem no limite de 16 MB. Comentários de um vídeo famoso vão em coleção separada
4. **O formato antigo continua lá.** Se o `record` ganhar um campo, os documentos velhos não têm. Trate o `null`

- [ ] O documento segue a pergunta mais comum
- [ ] Os campos de busca têm índice
- [ ] Nenhuma lista cresce sem fim

> [!nao] Com Spring
>
> O Spring Data MongoDB oferece repositórios prontos, no mesmo estilo do JPA. Por baixo é este driver.

> [!atencao] “Não tem esquema, então não preciso pensar”
>
> O esquema existe: está no seu código. Só que ninguém confere. Três versões do programa depois, há três formatos convivendo na mesma coleção.
