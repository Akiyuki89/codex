> [!definicao]
>
> Uma **transação** é um grupo de comandos que o banco trata como **um só**. Se todos derem certo, você confirma com `commit`. Se um falhar, `rollback` desfaz os que já tinham sido feitos.

> [!analogia] A troca de brinquedos no portão
>
> A Bia vai trocar o ioiô pelo carrinho do Rui. Ela entrega primeiro? E se ele correr? O jeito justo é os dois segurarem **ao mesmo tempo** e soltarem juntos no “três”. Se alguém desistir no “dois”, cada um volta para casa com o **seu**. Nunca existe um momento em que o ioiô saiu e o carrinho não veio.

```animacao
troca-no-portao-java
```

## O perigo sem ela

Por padrão, o JDBC confirma **cada comando** sozinho. Transferir pontos entre duas crianças são dois comandos. Se o programa cair entre um e outro, os pontos somem.

```sql banco.sql
create table cartao (dono text primary key, pontos int not null check (pontos >= 0));
insert into cartao values ('Bia', 30), ('Rui', 10);
```

O `check` do banco não deixa ninguém ficar com pontos negativos. É a última barreira, e vamos vê-la agir.

## Tudo ou nada

```java Transferir.java
import java.sql.*;

void somar(Connection conexao, String dono, int quanto) throws SQLException {
    try (var c = conexao.prepareStatement("update cartao set pontos = pontos + ? where dono = ?")) {
        c.setInt(1, quanto);
        c.setString(2, dono);
        if (c.executeUpdate() != 1) throw new SQLException("não existe o cartão de " + dono);
    }
}

void transferir(Connection conexao, String de, String para, int quanto) throws SQLException {
    conexao.setAutoCommit(false);
    try {
        somar(conexao, para, quanto);
        somar(conexao, de, -quanto);
        conexao.commit();
        IO.println("transferi " + quanto);
    } catch (SQLException e) {
        conexao.rollback();
        IO.println("desfiz tudo: " + e.getMessage().lines().findFirst().orElse(""));
    } finally {
        conexao.setAutoCommit(true);
    }
}

void mostrar(Connection conexao) throws SQLException {
    try (var c = conexao.prepareStatement("select dono, pontos from cartao order by dono"); var r = c.executeQuery()) {
        while (r.next()) IO.print(r.getString(1) + "=" + r.getInt(2) + "  ");
        IO.println("");
    }
}

void main() throws SQLException {
    try (var conexao = DriverManager.getConnection(
             "jdbc:postgresql://localhost:5432/cantina", "lia", System.getenv("BANCO_SENHA"))) {
        transferir(conexao, "Bia", "Rui", 20);
        mostrar(conexao);
        transferir(conexao, "Bia", "Rui", 20);
        mostrar(conexao);
    }
}
```

Rodando com `java Transferir.java`:

```text saída
transferi 20
Bia=10  Rui=30  
desfiz tudo: ERROR: new row for relation "cartao" violates check constraint "cartao_pontos_check"
Bia=10  Rui=30  
```

Na segunda vez, o Rui **já tinha recebido** quando a conta da Bia ficaria negativa. O `rollback` tirou dele de volta. Os números do fim são iguais aos de antes.

## As quatro promessas

| Letra | Nome | Em português simples |
| --- | --- | --- |
| A | Atomicidade | Tudo ou nada |
| C | Consistência | As regras do banco valem no fim |
| I | Isolamento | Uma transação não vê a outra pela metade |
| D | Durabilidade | Confirmou, sobrevive à queda de luz |

Juntas, formam a sigla **ACID**.

## Quanto uma vê da outra

O isolamento tem níveis. Quanto mais alto, mais seguro, e mais transações precisam **esperar ou repetir**:

| Nível | Garante |
| --- | --- |
| `READ_COMMITTED` | Só vejo o que já foi confirmado. É o padrão do PostgreSQL |
| `REPEATABLE_READ` | Se eu ler de novo, vejo o mesmo |
| `SERIALIZABLE` | É como se fosse uma de cada vez |

Escolha com `conexao.setTransactionIsolation(...)`. Nos dois últimos, o banco pode recusar o `commit` e pedir para **tentar de novo**. O seu código precisa estar pronto para isso.

## Curta

Enquanto dura, a transação segura linhas, e outras pessoas esperam. Então:

1. Valide e calcule **antes** de abrir
2. Abra, grave, confirme
3. Mande o e-mail e chame a API de pagamento **fora** dela

Se o serviço de pagamento demorar trinta segundos dentro da transação, são trinta segundos de linhas presas.

- [ ] Comandos que dependem um do outro estão juntos
- [ ] Todo caminho de erro passa pelo `rollback`
- [ ] Não há rede nem espera no meio

> [!nao] Com Spring
>
> A anotação `@Transactional` em um método faz o `commit` e o `rollback` por você. Por baixo é isto aqui. Vale saber, porque ela tem regras próprias sobre **quais** exceções desfazem.

> [!atencao] Fechar sem decidir
>
> Se você desligou o `autoCommit` e fechou a conexão sem `commit`, o resultado depende do driver. Em geral, tudo se perde em silêncio. Decida sempre.
