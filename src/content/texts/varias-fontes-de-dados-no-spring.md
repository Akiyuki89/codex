> [!definicao]
>
> Uma **fonte de dados** (*DataSource*) é por onde o programa chega a um banco. O Spring Boot configura **uma** sozinho. Com duas, você diz qual é qual.

> [!analogia] Duas torneiras na pia
>
> Uma é de água filtrada, e a outra, da rua. Cada uma tem o seu cano, o seu registro e a sua etiqueta. O perigo não está em ter duas: é encher a jarra na **errada** porque eram iguais. E não existe um botão que feche as duas ao mesmo tempo. Se você precisa disso, vai ter que fechar uma, depois a outra, e pensar no que acontece se faltar luz no meio.

```animacao
duas-torneiras-java
```

## Os dois canos

A cantina lê os produtos do banco dela e o estoque do banco do fornecedor:

```yaml src/main/resources/application.yml
cantina:
  banco:
    jdbc-url: jdbc:postgresql://localhost/cantina
    username: lia
    password: ${BANCO_SENHA}
    maximum-pool-size: 5
  fornecedor:
    jdbc-url: jdbc:postgresql://localhost/clinica?readOnlyMode=always
    username: lia
    password: ${BANCO_SENHA}
    maximum-pool-size: 2
    read-only: true
```

```java src/main/java/cantina/Bancos.java
package cantina;

import com.zaxxer.hikari.HikariDataSource;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.simple.JdbcClient;

@Configuration
class Bancos {
    @Bean @Primary
    @ConfigurationProperties("cantina.banco")
    HikariDataSource principal() { return new HikariDataSource(); }

    @Bean(defaultCandidate = false) @Qualifier("fornecedor")
    @ConfigurationProperties("cantina.fornecedor")
    HikariDataSource fornecedor() { return new HikariDataSource(); }

    @Bean(defaultCandidate = false) @Qualifier("fornecedor")
    JdbcClient clienteDoFornecedor(@Qualifier("fornecedor") HikariDataSource fonte) { return JdbcClient.create(fonte); }

    @Bean @Primary
    JdbcClient clientePrincipal(HikariDataSource fonte) { return JdbcClient.create(fonte); }
}
```

- `@Primary`: quem pedir sem dizer nada recebe esta
- `@Qualifier("fornecedor")`: a etiqueta na torneira
- `defaultCandidate = false`: esta **só** é entregue a quem disser o nome

Repare em `jdbc-url`. Com uma fonte só, o Boot lê `url` e traduz. Aqui, os valores vão direto para o Hikari, e esse é o nome que **ele** usa. Com `url`, o programa não abre e reclama: *jdbcUrl is required*.

```java src/main/java/cantina/AoAbrir.java
package cantina;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class AoAbrir implements CommandLineRunner {
    private final JdbcClient nosso;
    private final JdbcClient deles;
    AoAbrir(JdbcClient nosso, @Qualifier("fornecedor") JdbcClient deles) {
        this.nosso = nosso;
        this.deles = deles;
    }

    private String banco(JdbcClient c) { return c.sql("select current_database()").query(String.class).single(); }

    public void run(String... args) {
        System.out.println("> nosso: " + banco(nosso) + " | deles: " + banco(deles));
        try {
            deles.sql("create table teste (id int)").update();
        } catch (Exception e) {
            System.out.println("> gravar no deles: " + e.getCause().getMessage());
        }
    }
}
```

Rodando com `java src/main/java/cantina/AoAbrir.java`:

```text saída
> nosso: cantina | deles: clinica
> gravar no deles: ERROR: cannot execute CREATE TABLE in a read-only transaction
```

O `read-only: true` fechou a segunda torneira para gravação. No PostgreSQL, porém, ele sozinho só vale **dentro de uma transação**: sem o `readOnlyMode=always` no endereço, a tabela teria sido criada. Testamos os dois jeitos, e foi o que aconteceu.

Se o banco é de outra pessoa, peça também um **usuário** que só possa ler. A configuração protege do engano, e o usuário protege de tudo.

## A transação que não existe

```java
@Transactional
void transferir() {
    nosso.sql("...").update();
    deles.sql("...").update();
}
```

O `@Transactional` abre transação **só** no principal. Se a segunda gravação funcionar e a primeira for desfeita, os dois bancos discordam para sempre.

Há um padrão antigo que cobre os dois, o **XA**. É lento e frágil, e quase ninguém usa em sistemas novos. O caminho de hoje é gravar em um, e **avisar** o outro com garantia, pelo [outbox](/conceitos/outbox-no-spring).

## Uma cópia para leitura

Outro motivo para duas fontes é ter uma **réplica** do mesmo banco, para aliviar o principal. O `AbstractRoutingDataSource` escolhe a cada transação: as `readOnly` vão para a cópia.

Cuidado: a cópia chega com um pequeno **atraso**. A Bia cadastra um produto, a tela recarrega lendo da cópia, e o produto não está lá.

## Precisa mesmo?

| Motivo | Alternativa |
| --- | --- |
| Separar assuntos do mesmo sistema | Esquemas no **mesmo** banco |
| Ler dados de outro sistema | Uma API dele |
| Relatórios pesados | Réplica, ou uma ferramenta de relatórios |
| Um banco para cada cliente | O Hibernate tem isso pronto (*multitenancy*) |

- [ ] Uma fonte é `@Primary`, e a outra só atende pelo nome
- [ ] A soma das conexões cabe no banco
- [ ] Nenhum método grava nas duas esperando que desfaçam juntas
- [ ] A segunda tem um usuário com o mínimo de permissão

> [!nao] Com JPA, é mais longo
>
> Cada fonte precisa do seu `EntityManagerFactory` e do seu gerente de transações, e os repositórios ficam em pacotes separados. O guia oficial tem o modelo.

> [!atencao] Trocar de banco por um if
>
> Um método que recebe `boolean usarOutroBanco` espalha a decisão. Dê um nome a cada fonte e deixe a classe pedir a que é dela.
