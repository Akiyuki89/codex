> [!definicao]
>
> Se as regras só conhecem a **porta**, trocar a tecnologia é escrever **outro adaptador** e mudar a montagem. Os casos de uso e o domínio ficam como estão.

> [!analogia] O pneu e o volante
>
> Furou o pneu. Você troca, e o volante, o rádio e o banco continuam iguais. Troca por um de outra marca, se couber na **mesma roda**. Ninguém reaprende a dirigir. Mas repare no que não é de graça: é preciso parar, ter o macaco, apertar os parafusos na ordem. E, com o carro **andando**, a conversa é outra.

```animacao
pneu-e-volante-java
```

## O pneu novo

O pedido vira um documento só, com os itens dentro:

```java src/main/java/cantina/adaptador/mongo/PedidosNoMongo.java
package cantina.adaptador.mongo;

import static com.mongodb.client.model.Filters.eq;

import cantina.aplicacao.Pedidos;
import cantina.dominio.*;
import com.mongodb.client.*;
import com.mongodb.client.model.*;
import java.util.*;
import org.bson.Document;

public class PedidosNoMongo implements Pedidos {
    private final MongoCollection<Document> pedidos;
    private final MongoCollection<Document> contadores;

    public PedidosNoMongo(MongoDatabase banco) {
        pedidos = banco.getCollection("pedidos");
        contadores = banco.getCollection("contadores");
    }

    public int proximoNumero() {
        return contadores.findOneAndUpdate(eq("pedido"), Updates.inc("ultimo", 1),
            new FindOneAndUpdateOptions().upsert(true).returnDocument(ReturnDocument.AFTER)).getInteger("ultimo");
    }

    public Optional<Pedido> comNumero(int numero) {
        return Optional.ofNullable(pedidos.find(eq(numero)).first()).map(d -> new Pedido(numero, d.getString("cliente"),
            d.getList("itens", Document.class).stream()
                .map(i -> new Item(i.getString("nome"), i.getInteger("quantidade"), new Dinheiro(i.getInteger("centavos")))).toList(),
            Pedido.Situacao.valueOf(d.getString("situacao"))));
    }

    public void guardar(Pedido p) {
        var itens = p.itens().stream().map(i -> new Document("nome", i.nome())
            .append("quantidade", i.quantidade()).append("centavos", i.preco().centavos())).toList();
        pedidos.replaceOne(eq(p.numero()), new Document("_id", p.numero()).append("cliente", p.cliente())
            .append("situacao", p.situacao().name()).append("itens", itens), new ReplaceOptions().upsert(true));
    }
}
```

## Trocar na montagem

```java src/main/java/cantina/Principal.java
package cantina;

import cantina.adaptador.memoria.PedidosEmMemoria;
import cantina.adaptador.mongo.PedidosNoMongo;
import cantina.aplicacao.*;
import cantina.dominio.*;
import com.mongodb.client.MongoClients;
import java.util.List;

class Principal {
    static void usar(String nome, Pedidos pedidos) {
        int n = new AbrirPedido(pedidos).executar("Bia", List.of(new Item("suco", 2, new Dinheiro(800)), new Item("bolo", 1, new Dinheiro(1250))));
        var recibo = new FecharPedido(pedidos, t -> { }).executar(n);
        System.out.println(nome + ": " + recibo + ", " + pedidos.comNumero(n).orElseThrow().situacao());
    }

    public static void main(String[] args) {
        usar("memória", new PedidosEmMemoria());
        try (var cliente = MongoClients.create("mongodb://localhost")) {
            var banco = cliente.getDatabase("cantina");
            banco.drop();
            usar("mongo  ", new PedidosNoMongo(banco));
            System.out.println(banco.getCollection("pedidos").find().first().toJson());
        }
    }
}
```

Rodando com `java src/main/java/cantina/Principal.java`:

```text saída
memória: Recibo[numero=1, total=R$ 28,50], FECHADO
mongo  : Recibo[numero=1, total=R$ 28,50], FECHADO
{"_id": 1, "cliente": "Bia", "situacao": "FECHADO", "itens": [{"nome": "suco", "quantidade": 2, "centavos": 800}, {"nome": "bolo", "quantidade": 1, "centavos": 1250}]}
domínio e aplicação: nem um byte mudou
```

E o [contrato](/conceitos/testar-adaptadores-em-java) do artigo anterior roda sobre ele também, com mais uma classe de três linhas. É ele, e não a esperança, que diz que serve.

## O que o exemplo esconde

Escrever o adaptador levou uma página. Em um sistema no ar, o trabalho está no resto:

| Parte | Trabalho |
| --- | --- |
| Adaptador novo | Pequeno |
| Levar os dados antigos | **Grande** |
| Trocar sem desligar | Grande |
| Consultas de relatório, feitas em SQL | Refazer todas |
| Transações entre dois pedidos | Repensar |
| A equipe aprender o banco novo | Meses |

A arquitetura limpa não faz a troca ser fácil. Ela faz a troca **não atingir as regras**, que é a parte mais perigosa de mexer.

## Trocar com o carro andando

1. O adaptador novo entra, desligado
2. Um terceiro adaptador **grava nos dois** e lê do antigo
3. Os dados velhos são copiados em segundo plano
4. Lê dos dois e **compara**, registrando diferenças
5. Passa a ler do novo
6. O antigo sai

Repare: o passo 2 é só mais um adaptador, que recebe os outros dois no construtor. A porta permitiu isso.

## As trocas que acontecem de verdade

Mudar o banco inteiro é raro. Estas são comuns, e o ganho é o mesmo:

- A empresa de pagamento
- E-mail por mensagem no celular
- Pôr um cache na frente de uma busca lenta
- Mover **uma** parte para outro banco, como a busca por texto
- Um dublê, em todos os testes, todos os dias

- [ ] As regras não mudaram
- [ ] O contrato passou no adaptador novo
- [ ] Há um plano para os dados antigos
- [ ] Dá para voltar atrás em minutos

> [!nao] Escolha pelo que o banco tem de bom
>
> Para “poder trocar”, alguns evitam tudo o que é próprio do PostgreSQL. É pagar um carro e andar em primeira. Use os recursos dele, **dentro do adaptador**.

> [!atencao] Uma porta com cara de SQL
>
> Se a porta tem `buscarPorFiltro(String where)`, o banco vazou para dentro. O adaptador do MongoDB precisaria entender SQL.
