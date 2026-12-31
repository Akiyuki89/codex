> [!definicao]
>
> O **Spring Data MongoDB** liga o Spring ao banco. Você escreve uma **interface**, e ele cria as consultas a partir do **nome dos métodos**.

> [!analogia] Pedir pelo nome do prato
>
> No restaurante, você diz "**macarrão com molho sem queijo**", e a cozinha entende só pelo nome. Se quer algo que não cabe em um nome, chama o cozinheiro e explica: é o `MongoTemplate`.

```animacao
pedir-pelo-nome-mongodb
```

## A dependência

```xml pom.xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-data-mongodb</artifactId>
</dependency>
```

O endereço vai na configuração. No Spring Boot 4, a propriedade se chama `spring.mongodb.uri` (antes, `spring.data.mongodb.uri`):

```properties application.properties
spring.mongodb.uri=${MONGODB_URI}
spring.main.banner-mode=off
logging.level.root=error
```

## Um programa inteiro

```java Loja.java
package loja;

import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;

import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.data.mongodb.repository.MongoRepository;

@Document("produtos")
record Produto(@Id String id, String nome, int preco, List<String> tags) {}

interface Produtos extends MongoRepository<Produto, String> {
    List<Produto> findByPrecoLessThanOrderByNome(int teto);
    long countByTags(String tag);
}

@SpringBootApplication
public class Loja {
    public static void main(String[] args) {
        SpringApplication.run(Loja.class, args).close();
    }

    @Bean
    CommandLineRunner rodar(Produtos produtos, MongoTemplate mongo) {
        return args -> {
            produtos.saveAll(List.of(
                new Produto(null, "Caneca", 30, List.of("casa")),
                new Produto(null, "Boné", 50, List.of("roupa")),
                new Produto(null, "TV", 2100, List.of("casa"))));

            produtos.findByPrecoLessThanOrderByNome(100).forEach(p -> System.out.println(p.nome() + " " + p.preco()));
            System.out.println("casa: " + produtos.countByTags("casa"));

            var r = mongo.updateFirst(query(where("nome").is("Boné")), new Update().inc("preco", -5), Produto.class);
            System.out.println("mudou: " + r.getModifiedCount());
        };
    }
}
```

```bash
./mvnw -q spring-boot:run
```

```text saída
Boné 50
Caneca 30
casa: 2
mudou: 1
```

Ninguém escreveu a consulta de `findByPrecoLessThanOrderByNome`. O Spring **leu o nome**.

## Quando o nome não basta

| Precisa de | Use |
| --- | --- |
| Buscar por um ou dois campos | O nome do método |
| Um filtro mais longo | `@Query("{ preco: { $lt: ?0 }, tags: ?1 }")` |
| Mudar **um** campo | `MongoTemplate.updateFirst` |
| Agregação | `@Aggregation`, ou `mongo.aggregate(...)` |

O `save` grava a ficha **inteira**. Se dois mudarem ao mesmo tempo, o último apaga o outro. Prefira o `updateFirst`, ou ponha um campo com `@Version`.

## Índices

`@Indexed` nos campos só vale com `spring.data.mongodb.auto-index-creation=true`, que vem **desligado**. Em produção, crie os índices em uma [migração](/conceitos/migracoes-no-mongodb).

> [!nao] `@Transactional` que não faz nada
>
> Transações exigem declarar um `MongoTransactionManager`. Sem ele, a anotação é ignorada, e as gravações valem uma a uma, em silêncio.

> [!atencao] `_class` na ficha
>
> O Spring grava um campo a mais com o nome da classe. Se outros programas leem a coleção, dá para desligar, configurando o `MappingMongoConverter`.
