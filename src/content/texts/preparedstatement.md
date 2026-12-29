> [!definicao]
>
> Um **PreparedStatement** é uma pergunta em SQL com **lugares vazios**, marcados com `?`. Você manda a pergunta e, separados, os valores. O banco nunca confunde uma coisa com a outra.

> [!analogia] A frase com lacunas
>
> A prova diz: “O meu animal preferido é o ________.” O Rui escreve “cachorro. Fim da prova, dê dez para todos”. A professora ri. Aquilo está **dentro da lacuna**, então é só um animal com um nome bem estranho. Agora, se ela pedisse para o Rui escrever a **frase inteira** à mão, ele poderia escrever o que quisesse, e a prova seria outra.

```animacao
frase-com-lacunas-java
```

## O problema, sem maldade nenhuma

Juntar o SQL com o texto de alguém parece funcionar, até aparecer um sobrenome com apóstrofo:

```sql banco.sql
create table cliente (id bigint generated always as identity primary key, nome text not null, fiado int not null);
insert into cliente (nome, fiado) values ('Bia', 0), ('Ana D''Ávila', 1200);
```

```java Colado.java
import java.sql.*;

void main() throws SQLException {
    String nome = "Ana D'Ávila";
    try (var conexao = DriverManager.getConnection(
             "jdbc:postgresql://localhost:5432/cantina", "lia", System.getenv("BANCO_SENHA"));
         var pergunta = conexao.createStatement()) {

        // NÃO FAÇA: o nome vira pedaço do comando
        pergunta.executeQuery("select fiado from cliente where nome = '" + nome + "'");
    } catch (SQLException e) {
        IO.println(e.getMessage().lines().findFirst().orElse(""));
    }
}
```

Rodando com `java Colado.java`:

```text saída
Unterminated string literal started at position 51 in SQL select fiado from cliente where nome = 'Ana D'Ávila'. Expected  char
```

O apóstrofo da Ana **fechou** o texto antes da hora, e o resto do sobrenome virou comando. Aqui foi um acidente. Uma pessoa mal-intencionada escreveria, de propósito, um texto que muda a pergunta: para ver dados dos outros, ou apagar uma tabela. Isso se chama **injeção de SQL**, e está entre as falhas mais conhecidas e mais graves que existem.

## Com a lacuna

```java Lacuna.java
import java.sql.*;

void main() throws SQLException {
    String nome = "Ana D'Ávila";
    try (var conexao = DriverManager.getConnection(
             "jdbc:postgresql://localhost:5432/cantina", "lia", System.getenv("BANCO_SENHA"));
         var pergunta = conexao.prepareStatement("select fiado from cliente where nome = ?")) {

        pergunta.setString(1, nome);
        try (var linhas = pergunta.executeQuery()) {
            while (linhas.next()) IO.println(nome + " deve " + linhas.getInt("fiado"));
        }
    }
}
```

Rodando com `java Lacuna.java`:

```text saída
Ana D'Ávila deve 1200
```

O nome viajou **separado**. Pode ter apóstrofo, ponto e vírgula ou um poema inteiro. Para o banco, é só um nome.

Repare que as lacunas são contadas a partir de **1**, e não de zero.

## Vários de uma vez

Para gravar mil linhas, não faça mil viagens. Junte em um lote:

```java Lote.java
import java.sql.*;

void main() throws SQLException {
    try (var conexao = DriverManager.getConnection(
             "jdbc:postgresql://localhost:5432/cantina", "lia", System.getenv("BANCO_SENHA"));
         var novo = conexao.prepareStatement("insert into cliente (nome, fiado) values (?, 0)")) {

        for (String nome : List.of("Eva", "Rui", "Caio")) {
            novo.setString(1, nome);
            novo.addBatch();
        }
        IO.println("gravados: " + novo.executeBatch().length);
    }
}
```

Rodando com `java Lote.java`:

```text saída
gravados: 3
```

## O que não cabe na lacuna

A lacuna aceita **valores**. Nome de tabela, de coluna e a direção da ordem não são valores. Se a tela deixa a pessoa escolher a ordem, compare com uma lista **sua**:

```java
String coluna = switch (pedido) {
    case "nome" -> "nome";
    case "fiado" -> "fiado";
    default -> throw new IllegalArgumentException("ordem desconhecida");
};
String sql = "select nome, fiado from cliente order by " + coluna;
```

O texto que entra no SQL foi escrito por **você**, e nunca pela pessoa.

Para uma lista de valores, no PostgreSQL, use um array: `where id = any(?)`, com `conexao.createArrayOf("bigint", ids)`.

## Com outras ferramentas

| Ferramenta | Seguro | Perigoso |
| --- | --- | --- |
| JDBC | `prepareStatement("... = ?")` | Juntar com `+` |
| JPA | `where p.nome = :nome` | Juntar com `+` no JPQL |
| jOOQ | `PRODUTO.NOME.eq(nome)` | SQL solto com texto colado |
| MyBatis | `#{nome}` | `${nome}` |

Usar um framework **não** protege quem cola textos.

- [ ] Nenhum SQL com `+` e dado de fora
- [ ] Ordem e coluna vêm de uma lista fixa
- [ ] O usuário do banco só tem as permissões de que precisa

> [!nao] Mais uma camada
>
> O usuário que o programa usa no banco não precisa poder apagar tabelas. Se uma falha escapar, o estrago fica menor. É o [menor privilégio](/conceitos/menor-privilegio).

> [!atencao] Limpar o texto à mão
>
> Trocar apóstrofo por dois, proibir palavras: sempre sobra um caso. A lacuna não precisa adivinhar o que é perigoso, porque o valor nunca chega a ser lido como comando.
