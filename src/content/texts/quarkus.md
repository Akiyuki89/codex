> [!definicao]
>
> O **Quarkus** é um framework Java para servidores. Ele analisa o programa na hora de **montar**, deixa tudo ligado e joga fora o que não será usado. Por isso, abre rápido e ocupa menos memória.

> [!analogia] A cozinha do avião
>
> Não há espaço para a gaveta “vai que precisa”. Cada bandeja foi medida **em terra**, cada carrinho tem o seu encaixe, e o forno já está ligado na tomada certa. Na hora do voo, ninguém procura nada: puxa e serve. Em troca, não dá para resolver, lá em cima, assar um pernil. O que não foi previsto na montagem não está a bordo.

```animacao
cozinha-do-aviao-java
```

## Um item do cardápio

```java src/main/java/cantina/Item.java
package cantina;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Entity;
import java.util.List;

@Entity
public class Item extends PanacheEntity {        // já traz o id
    public String nome;
    public int centavos;

    static List<Item> ate(int limite) { return list("centavos <= ?1 order by centavos", limite); }
}
```

```java src/main/java/cantina/ItemResource.java
package cantina;

import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import java.util.List;
import org.jboss.resteasy.reactive.RestQuery;

@Path("/itens")
public class ItemResource {
    @GET
    public List<Item> listar(@RestQuery @DefaultValue("100000") int ate) { return Item.ate(ate); }

    @POST
    @Transactional
    public Item criar(Item novo) {
        novo.persist();
        return novo;
    }
}
```

`@Path`, `@GET` e `@Transactional` são do **Jakarta EE**, e não do Quarkus. O **Panache** é dele: a entidade sabe se gravar (`persist`) e se procurar (`list`, `findById`).

Os campos são públicos de propósito. O Quarkus cria os acessos por baixo, na montagem.

```properties src/main/resources/application.properties
quarkus.datasource.db-kind=postgresql
quarkus.datasource.jdbc.url=jdbc:postgresql://localhost:5432/cantina
quarkus.datasource.username=lia
quarkus.datasource.password=${BANCO_SENHA}
quarkus.hibernate-orm.schema-management.strategy=drop-and-create
```

(A última linha recria as tabelas a cada vez. É só para estudar.)

```text saída
{"centavos":1250,"id":1,"nome":"bolo"}
{"centavos":800,"id":2,"nome":"suco"}
[{"centavos":800,"id":2,"nome":"suco"}]
```

E o que ele disse ao abrir:

```text saída
INFO  [io.quarkus] (main) cantina 1.0.0-SNAPSHOT on JVM … started in 1.661s. Listening on: http://0.0.0.0:8080
INFO  [io.quarkus] (main) Installed features: [agroal, cdi, hibernate-accessor, hibernate-orm, hibernate-orm-panache, jdbc-postgresql, narayana-jta, rest, rest-jackson, smallrye-context-propagation, vertx]
```

## Na montagem

`mvn package` faz bem mais que compilar. Ele:

- acha as classes com anotações e **grava** quem depende de quem, sem procurar de novo ao abrir
- monta o modelo do Hibernate
- **remove** os componentes que ninguém usa

Daí o limite: o que você decide ao abrir não pode mudar a estrutura. Algumas propriedades são **fixadas** na montagem (o tipo do banco, por exemplo), e trocá-las depois só gera um aviso. A documentação as marca com um cadeado.

## O modo de desenvolvimento

É o que mais conquista quem experimenta:

```bash
./mvnw quarkus:dev
```

- Salvou o arquivo e recarregou a página? Já é o código novo
- Precisa de PostgreSQL? Ele sobe um contêiner **sozinho**, se você não configurou nenhum (*Dev Services*)
- Uma tela em `/q/dev-ui` mostra configurações, endereços e componentes
- Tecle `r`, e os testes passam a rodar a cada mudança

## Vindo do Spring

| Spring | Quarkus |
| --- | --- |
| `@Service`, `@Component` | `@ApplicationScoped` |
| `@Autowired`, ou o construtor | `@Inject`, ou o construtor |
| `@RestController`, `@GetMapping` | `@Path`, `@GET` |
| `JpaRepository` | `PanacheRepository`, ou a entidade |
| `@ConfigurationProperties` | `@ConfigMapping` |
| `@Transactional` | A do Jakarta: `jakarta.transaction` |

Há extensões que aceitam as anotações do Spring. Servem para migrar, e não para começar.

Se a sua regra está em [classes sem framework](/conceitos/entidades-sem-framework-em-java), ela não muda. Só as bordas são refeitas.

- [ ] A senha vem de fora
- [ ] Sei quais propriedades ficam fixas na montagem
- [ ] As tabelas são criadas por migração, com o Flyway
- [ ] O modo de desenvolvimento nunca vai para o servidor

> [!nao] E o executável nativo
>
> O Quarkus foi pensado também para a [imagem nativa](/conceitos/imagem-nativa-com-graalvm), com `-Dnative`. Mas ele roda muito bem na JVM comum, e esse é um bom ponto de partida.

> [!atencao] Entidade que faz tudo
>
> O Panache deixa a entidade gravar a si mesma. É ótimo em sistema pequeno. Quando as regras crescem, isso amarra o negócio ao banco. Passe para o repositório.
