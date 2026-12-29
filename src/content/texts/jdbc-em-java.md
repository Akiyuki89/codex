> [!definicao]
>
> **JDBC** é o conjunto de interfaces do Java para falar com bancos de dados. Cada banco fornece um **driver**, uma biblioteca que traduz esse combinado para a língua dele.

> [!analogia] O balcão da biblioteca
>
> Você não entra no depósito de livros. Vai ao **balcão**, preenche um papel (“livros sobre baleias”) e entrega. A bibliotecária busca e volta com um carrinho. Você pega **um por um**, até acabar. No fim, devolve o cartão, para outra pessoa ser atendida. O balcão é a conexão. O papel é o SQL. O carrinho é o ResultSet. E quem vai embora sem devolver o cartão deixa a fila parada.

```animacao
balcao-da-biblioteca-java
```

## O que você precisa

Um banco rodando e o driver no projeto. Para o PostgreSQL:

```xml
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <version>42.7.15</version>
    <scope>runtime</scope>
</dependency>
```

O escopo é `runtime` porque o seu código usa só as interfaces do Java, em `java.sql`. O nome do driver nem aparece nele.

A tabela da cantina:

```sql banco.sql
create table produto (
    id       bigint generated always as identity primary key,
    nome     text not null,
    centavos int  not null
);
insert into produto (nome, centavos) values ('bolo', 650), ('café', 400), ('suco', 800);
```

## Perguntar

```java Cardapio.java
import java.sql.*;

void main() throws SQLException {
    String endereco = "jdbc:postgresql://localhost:5432/cantina";
    String senha = System.getenv("BANCO_SENHA");

    try (Connection conexao = DriverManager.getConnection(endereco, "lia", senha);
         PreparedStatement pergunta = conexao.prepareStatement(
             "select nome, centavos from produto order by nome");
         ResultSet linhas = pergunta.executeQuery()) {

        while (linhas.next()) {
            IO.println(linhas.getString("nome") + ": " + linhas.getInt("centavos"));
        }
    }
}
```

Rodando com `java Cardapio.java`:

```text saída
bolo: 650
café: 400
suco: 800
```

## Peça por peça

1. **O endereço** diz tudo: `jdbc`, o tipo do banco, a máquina, a porta e o nome do banco
2. **A senha** vem do ambiente, e nunca escrita no código
3. **`prepareStatement`** entrega o SQL ao banco
4. **`executeQuery`** pergunta e devolve o carrinho
5. **`linhas.next()`** anda para a próxima linha e responde se ainda há alguma. Ele começa **antes** da primeira
6. **O `try`** fecha os três no fim, na ordem inversa, mesmo com erro

## Gravar

Para `insert`, `update` e `delete`, o método é outro, e a resposta é **quantas linhas** mudaram:

```java Aumento.java
import java.sql.*;

void main() throws SQLException {
    try (Connection conexao = DriverManager.getConnection(
             "jdbc:postgresql://localhost:5432/cantina", "lia", System.getenv("BANCO_SENHA"));
         PreparedStatement aumento = conexao.prepareStatement(
             "update produto set centavos = centavos + 50 where centavos < 700")) {

        int mudaram = aumento.executeUpdate();
        IO.println("produtos reajustados: " + mudaram);
    }
}
```

Rodando com `java Aumento.java`:

```text saída
produtos reajustados: 2
```

Confira esse número. Um `update` que devolve **zero** não é erro para o banco, mas muitas vezes é para você.

## Virar objeto

Ler coluna por coluna no meio da regra fica feio. Traduza uma vez, em um lugar só:

```java
record Produto(long id, String nome, int centavos) { }

Produto ler(ResultSet linha) throws SQLException {
    return new Produto(linha.getLong("id"), linha.getString("nome"), linha.getInt("centavos"));
}
```

Cuidado com colunas vazias: `getInt` devolve **0** quando o banco tem `null`. Use `getObject("coluna", Integer.class)`, que devolve `null` de verdade.

## Erros do primeiro dia

| Mensagem | O que falta |
| --- | --- |
| `No suitable driver found` | O driver não está no projeto, ou o endereço está errado |
| `Connection refused` | O banco está desligado, ou a porta é outra |
| `password authentication failed` | Usuário ou senha |
| `relation "produto" does not exist` | A tabela não foi criada **neste** banco |

- [ ] Tudo o que abre está em um `try`
- [ ] A senha não está no código
- [ ] Confiro quantas linhas o `update` mudou

> [!nao] Ainda vale aprender?
>
> No dia a dia, você provavelmente vai usar Hibernate, Spring Data ou jOOQ. Todos chamam o JDBC por baixo. Quando um deles falhar, a mensagem de erro será uma `SQLException`, e você vai saber ler.

> [!atencao] Abrir uma conexão por pergunta
>
> Abrir custa muito mais do que perguntar: há rede, senha e memória no banco. Em um servidor, use um pool de conexões, que mantém algumas prontas.
