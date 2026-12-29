> [!definicao]
>
> **Testcontainers** é uma biblioteca que, durante o teste, liga programas de verdade em **contêineres** Docker. Um contêiner é uma caixa isolada com um programa pronto para rodar.

> [!analogia] O campo de treino
>
> Dá para treinar pênalti chutando em uma parede com um gol desenhado. Ajuda, mas a parede não pula. O time sério treina em um **campo de verdade**, alugado por uma hora: gol com rede, goleiro, grama. Acabou a hora, devolve. O banco de mentira é a parede. O Testcontainers aluga o campo, e a devolução é automática.

```animacao
campo-de-treino-java
```

## Por que não um banco “parecido”

Por muito tempo se usou o H2, um banco leve que roda dentro do Java. Só que ele não é o PostgreSQL. Um comando que funciona em um pode falhar no outro, e você descobre em produção. Com o Testcontainers, o teste usa **o mesmo banco, na mesma versão**.

## O projeto

Você precisa do Docker ligado e destas dependências, todas com escopo `test`, menos o driver:

```xml
<dependency>
  <groupId>org.testcontainers</groupId>
  <artifactId>testcontainers-postgresql</artifactId>
  <version>2.0.5</version>
  <scope>test</scope>
</dependency>
<dependency>
  <groupId>org.testcontainers</groupId>
  <artifactId>testcontainers-junit-jupiter</artifactId>
  <version>2.0.5</version>
  <scope>test</scope>
</dependency>
<dependency>
  <groupId>org.postgresql</groupId>
  <artifactId>postgresql</artifactId>
  <version>42.7.15</version>
  <scope>runtime</scope>
</dependency>
```

A classe que grava e busca clientes, usando a API de banco do próprio Java:

```java src/main/java/cantina/ClientesNoBanco.java
package cantina;

import java.sql.*;
import java.util.Optional;

class ClientesNoBanco {
    private final Connection conexao;

    ClientesNoBanco(Connection conexao) { this.conexao = conexao; }

    void salvar(String email, String nome) throws SQLException {
        try (var sql = conexao.prepareStatement("insert into cliente (email, nome) values (?, ?)")) {
            sql.setString(1, email);
            sql.setString(2, nome);
            sql.executeUpdate();
        }
    }

    Optional<String> nomeDe(String email) throws SQLException {
        try (var sql = conexao.prepareStatement("select nome from cliente where email = ?")) {
            sql.setString(1, email);
            var linhas = sql.executeQuery();
            return linhas.next() ? Optional.of(linhas.getString("nome")) : Optional.empty();
        }
    }
}
```

## O teste

```java src/test/java/cantina/ClientesNoBancoTest.java
package cantina;

import static org.assertj.core.api.Assertions.*;

import java.sql.*;
import org.junit.jupiter.api.*;
import org.testcontainers.junit.jupiter.*;
import org.testcontainers.postgresql.PostgreSQLContainer;

@Testcontainers
class ClientesNoBancoTest {

    @Container
    static final PostgreSQLContainer banco = new PostgreSQLContainer("postgres:17-alpine");

    Connection conexao;
    ClientesNoBanco clientes;

    @BeforeEach
    void tabelaLimpa() throws SQLException {
        conexao = DriverManager.getConnection(banco.getJdbcUrl(), banco.getUsername(), banco.getPassword());
        conexao.createStatement().execute("""
            drop table if exists cliente;
            create table cliente (email varchar(80) primary key, nome varchar(40) not null)
            """);
        clientes = new ClientesNoBanco(conexao);
    }

    @AfterEach
    void fechar() throws SQLException { conexao.close(); }

    @Test
    void salvaEBusca() throws SQLException {
        clientes.salvar("bia@exemplo.com", "Bia");

        assertThat(clientes.nomeDe("bia@exemplo.com")).contains("Bia");
        assertThat(clientes.nomeDe("rui@exemplo.com")).isEmpty();
    }

    @Test
    void bancoRecusaEmailRepetido() throws SQLException {
        clientes.salvar("bia@exemplo.com", "Bia");

        assertThatThrownBy(() -> clientes.salvar("bia@exemplo.com", "Outra"))
            .isInstanceOf(SQLException.class)
            .hasMessageContaining("duplicate key");
    }
}
```

Rodando com `java src/test/java/cantina/ClientesNoBancoTest.java`:

```text saída
Running cantina.ClientesNoBancoTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.ClientesNoBancoTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

O segundo teste é o que um mapa em memória não daria: quem recusou foi o **PostgreSQL**, pela chave primária.

| Parte | Faz |
| --- | --- |
| `@Testcontainers` | Liga e desliga os contêineres marcados |
| `@Container static` | **Um** banco para a classe inteira. Sem `static`, um por teste, bem mais lento |
| `getJdbcUrl()` | O endereço. A porta é sorteada, para não brigar com o banco da sua máquina |

No fim, um ajudante chamado Ryuk apaga tudo, mesmo se o teste cair no meio.

## Separar dos rápidos

Ligar um banco leva alguns segundos. Por isso os testes de integração costumam rodar em outro momento:

| | Unidade | Integração |
| --- | --- | --- |
| Nome da classe | `ContaTest` | `ClientesNoBancoIT` |
| Plugin | Surefire | Failsafe |
| Fase | `test` | `verify` |

`IT` vem de *integration test*. Com o `maven-failsafe-plugin` configurado, `mvn test` continua rápido, e `mvn verify` roda tudo.

- [ ] A versão do banco é a mesma da produção
- [ ] Cada teste começa com dados conhecidos
- [ ] Nenhum teste depende do que o outro gravou

> [!nao] Não é só banco
>
> Há módulos prontos para Kafka, RabbitMQ, Redis, MongoDB e outros. Para o resto, `GenericContainer` liga qualquer imagem do Docker.

> [!atencao] Testar tudo assim
>
> Cada teste desses custa mais do que cem de unidade. Use para o que depende **do banco**: consultas, chaves, tipos. A regra do desconto não precisa de PostgreSQL.
