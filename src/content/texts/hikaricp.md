> [!definicao]
>
> Um **pool de conexões** é um grupo de conexões com o banco, já abertas, que o programa **empresta e devolve**. O **HikariCP** é o mais usado em Java, e já vem dentro do Spring Boot.

> [!analogia] Os carrinhos do supermercado
>
> Ninguém **fabrica** um carrinho quando chega ao mercado. Há vinte na entrada. Você pega um, faz a compra e devolve. Se todos estão em uso, espera um pouco. Mil carrinhos resolveriam a espera? Não: os corredores entupiriam, e **ninguém** andaria. E há sempre alguém que leva o carrinho para casa. Bastam vinte desses para o mercado parar.

```animacao
carrinhos-do-mercado-java
```

## Quanto custa abrir

Cem perguntas simples, abrindo uma conexão para cada, e depois com o pool:

```sql banco.sql
create table produto (id bigint generated always as identity primary key, nome text not null);
insert into produto (nome) values ('bolo');
```

```java Comparar.java
import com.zaxxer.hikari.*;
import java.sql.*;
import javax.sql.DataSource;

final String ENDERECO = "jdbc:postgresql://localhost:5432/cantina";
final String SENHA = System.getenv("BANCO_SENHA");

interface Abrir { Connection abrir() throws SQLException; }

long cemPerguntas(Abrir fonte) throws SQLException {
    long inicio = System.nanoTime();
    for (int i = 0; i < 100; i++) {
        try (var c = fonte.abrir(); var p = c.prepareStatement("select nome from produto"); var r = p.executeQuery()) {
            r.next();
        }
    }
    return (System.nanoTime() - inicio) / 1_000_000;
}

void main() throws SQLException {
    var config = new HikariConfig();
    config.setJdbcUrl(ENDERECO);
    config.setUsername("lia");
    config.setPassword(SENHA);
    config.setMaximumPoolSize(5);

    try (var pool = new HikariDataSource(config)) {
        cemPerguntas(pool::getConnection);   // aquecer
        IO.println("abrindo toda vez: " + cemPerguntas(() -> DriverManager.getConnection(ENDERECO, "lia", SENHA)) + " ms");
        IO.println("com o pool:       " + cemPerguntas(pool::getConnection) + " ms");
    }
}
```

Rodando com `java Comparar.java`:

```text saída
abrindo toda vez: 524 ms
com o pool:       16 ms
```

E isso com o banco na **mesma máquina**. Pela rede, com criptografia, abrir demora ainda mais.

## Usar

O pool é um `DataSource`, uma interface do Java. O resto do programa só conhece ela:

```java
try (Connection conexao = pool.getConnection()) {
    ...
}   // aqui ela volta para o pool
```

O `close()` de uma conexão do pool **não fecha**: devolve. Por isso o `try` é tão importante. Sem ele, o carrinho vai para casa.

Crie **um** pool quando o programa começa, e use o mesmo até o fim.

## De que tamanho

Parece que mais é melhor. Raramente é. O banco tem poucos processadores e um disco. Com 200 conexões trabalhando juntas, ele passa o tempo **trocando** de uma para outra.

Comece com **dez**. Aumente só se uma medida mostrar que as conexões estão ocupadas **e** o banco está folgado. E some tudo: quatro cópias do programa com dez são quarenta no banco. O PostgreSQL aceita cem, se ninguém mexeu.

## Quando não há vaga

```java Sumiu.java
import com.zaxxer.hikari.*;
import java.sql.*;

void main() throws SQLException {
    var config = new HikariConfig();
    config.setJdbcUrl("jdbc:postgresql://localhost:5432/cantina");
    config.setUsername("lia");
    config.setPassword(System.getenv("BANCO_SENHA"));
    config.setMaximumPoolSize(2);
    config.setConnectionTimeout(500);
    config.setPoolName("cantina");

    try (var pool = new HikariDataSource(config)) {
        pool.getConnection();   // peguei e não devolvi
        pool.getConnection();   // outra
        pool.getConnection();   // não há mais
    } catch (SQLException e) {
        IO.println(e.getMessage());
    }
}
```

Rodando com `java Sumiu.java`:

```text saída
cantina - Connection is not available, request timed out after 500ms (total=2, active=2, idle=0, waiting=0)
```

Aprenda a ler essa linha, porque um dia ela vai aparecer no seu log: `total=2, active=2, idle=0`. Todas emprestadas, nenhuma parada, e gente esperando em `waiting`.

Três causas, em ordem de frequência:

1. **Alguém não devolve.** Faltou um `try`
2. **Alguém demora.** Uma consulta lenta, ou uma chamada de rede dentro da transação
3. **Falta mesmo.** É a mais rara

## O que configurar

| Opção | Para quê | Comece com |
| --- | --- | --- |
| `maximumPoolSize` | Quantas no máximo | 10 |
| `connectionTimeout` | Quanto esperar por uma vaga | 3 a 5 segundos |
| `maxLifetime` | Trocar conexões velhas | Um pouco menos que o limite do banco ou da rede |
| `leakDetectionThreshold` | Avisar no log quem não devolveu | 20 segundos, ao investigar |

A última diz a **linha do código** que pegou a conexão e sumiu com ela.

- [ ] Um pool por programa
- [ ] Toda conexão em um `try`
- [ ] A soma de todas as cópias cabe no banco
- [ ] Há um gráfico de ativas e esperando

> [!nao] Com threads virtuais
>
> Agora podem chegar dez mil pedidos ao mesmo tempo, e o pool continua com dez. Ele passou a ser o **porteiro** do banco. Confira o tempo de espera, porque a fila será ali.

> [!atencao] Aumentar o pool quando dá timeout
>
> Se uma consulta demora 8 segundos, com o dobro de conexões você terá o dobro de consultas lentas ao mesmo tempo, e o banco piora. Ache a lenta primeiro.
