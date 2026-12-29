> [!definicao]
>
> Vamos juntar o módulo: uma **agenda** para uma clínica pequena. A regra principal é simples de falar e fácil de errar: **o mesmo médico não atende duas pessoas ao mesmo tempo**.

> [!analogia] O lápis da recepção
>
> Na recepção há um caderno e **um** lápis. Duas pessoas ligam para as 14h. A recepcionista escreve a primeira, e a segunda ouve “esse já foi, tenho 14h30”. Agora, ponha dois cadernos e duas recepcionistas. Cada uma olha o **seu**, vê vazio e marca. Às 14h, há duas pessoas na sala de espera. Não adianta pedir “prestem atenção”. É preciso que o caderno **recuse** a segunda escrita.

```animacao
lapis-da-recepcao-java
```

## O jeito que falha

```java
if (estaLivre(medico, inicio)) {   // as duas perguntam, e as duas ouvem "sim"
    marcar(medico, inicio, paciente);
}
```

Entre perguntar e marcar, há um instante. É a [corrida](/conceitos/condicao-de-corrida-em-java) de sempre, agora entre servidores. Uma trava no Java não alcança a outra cópia do programa.

## A regra no banco

```sql recursos/db/migration/V1__agenda.sql
create extension if not exists btree_gist;

create table consulta (
    id       bigint generated always as identity primary key,
    medico   text        not null,
    paciente text        not null,
    horario  tstzrange   not null,
    constraint sem_choque exclude using gist (medico with =, horario with &&)
);
```

A última linha é a joia. Leia assim: **recuse** qualquer linha em que o médico seja **igual** e o horário **se sobreponha** a outro que já existe. O `&&` quer dizer “tem algum pedaço em comum”. Isso pega até a consulta das 14h15 no meio da que vai das 14h às 14h30.

## O programa

```java Agenda.java
import com.zaxxer.hikari.*;
import java.sql.*;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.Executors;
import org.flywaydb.core.Flyway;

sealed interface Resposta {
    record Marcada(long numero) implements Resposta { }
    record Ocupado() implements Resposta { }
}

final String CHOQUE = "23P01";   // código do PostgreSQL para "exclude"

HikariDataSource abrir() {
    var config = new HikariConfig();
    config.setJdbcUrl("jdbc:postgresql://localhost:5432/cantina");
    config.setUsername("lia");
    config.setPassword(System.getenv("BANCO_SENHA"));
    config.setMaximumPoolSize(5);
    return new HikariDataSource(config);
}

Resposta marcar(HikariDataSource pool, String medico, String paciente, OffsetDateTime inicio, Duration duracao)
        throws SQLException {
    try (var conexao = pool.getConnection();
         var c = conexao.prepareStatement("""
             insert into consulta (medico, paciente, horario)
             values (?, ?, tstzrange(?, ?)) returning id""")) {
        c.setString(1, medico);
        c.setString(2, paciente);
        c.setObject(3, inicio);
        c.setObject(4, inicio.plus(duracao));
        try (var linha = c.executeQuery()) {
            linha.next();
            return new Resposta.Marcada(linha.getLong(1));
        }
    } catch (SQLException e) {
        if (CHOQUE.equals(e.getSQLState())) return new Resposta.Ocupado();
        throw e;
    }
}

void main() throws Exception {
    try (var pool = abrir()) {
        Flyway.configure().dataSource(pool).load().migrate();

        var duas = OffsetDateTime.parse("2027-01-11T14:00:00-03:00");
        var meia = Duration.ofMinutes(30);

        IO.println("--- vinte pessoas clicam juntas nas 14h");
        List<java.util.concurrent.Callable<Resposta>> cliques = new ArrayList<>();
        for (int i = 1; i <= 20; i++) {
            String paciente = "paciente " + i;
            cliques.add(() -> marcar(pool, "Dra. Lúcia", paciente, duas, meia));
        }
        int marcadas = 0;
        try (var equipe = Executors.newVirtualThreadPerTaskExecutor()) {
            for (var r : equipe.invokeAll(cliques)) if (r.get() instanceof Resposta.Marcada) marcadas++;
        }
        IO.println("marcadas: " + marcadas + ", recusadas: " + (20 - marcadas));

        IO.println("--- outros horários");
        mostrar("14h15, no meio", marcar(pool, "Dra. Lúcia", "Bia", duas.plusMinutes(15), meia));
        mostrar("14h30, logo depois", marcar(pool, "Dra. Lúcia", "Bia", duas.plusMinutes(30), meia));
        mostrar("14h, outro médico", marcar(pool, "Dr. Caio", "Rui", duas, meia));
    }
}

void mostrar(String quando, Resposta r) {
    IO.println(quando + ": " + switch (r) {
        case Resposta.Marcada _ -> "marcada";
        case Resposta.Ocupado _ -> "ocupado, escolha outro";
    });
}
```

Rodando com `java Agenda.java`:

```text saída
--- vinte pessoas clicam juntas nas 14h
marcadas: 1, recusadas: 19
--- outros horários
14h15, no meio: ocupado, escolha outro
14h30, logo depois: marcada
14h, outro médico: marcada
```

Vinte cliques, **uma** consulta. E sem nenhum `synchronized`.

## Por que funcionou

1. **Não perguntamos antes.** Tentamos gravar, e o banco responde
2. **`tstzrange(?, ?)`** inclui o começo e exclui o fim. Por isso 14h30 logo depois é permitido
3. **O código `23P01`** é traduzido em `Ocupado`. Só esse. Banco fora do ar continua sendo um erro de verdade
4. **`Ocupado` é uma resposta**, e não uma exceção. A tela vai mostrar outros horários

Repare também no `OffsetDateTime`: uma consulta tem hora **e fuso**. O `case Resposta.Ocupado _` usa `_` porque não precisamos do valor.

## No banco, o que ficou

```text saída
   medico   |  das  |  ate  | da_corrida 
------------+-------+-------+------------
 Dr. Caio   | 14:00 | 14:30 | f
 Dra. Lúcia | 14:00 | 14:30 | t
 Dra. Lúcia | 14:30 | 15:00 | f
```

## Desafios

1. **Cancelar.** Apagar a linha perde a história. Crie uma migração V2 com `cancelada_em` e refaça a regra para ignorar canceladas: `exclude ... where (cancelada_em is null)`
2. **Horários livres.** Escreva uma consulta que mostre os vãos de um dia
3. **Lembrete.** Quem tem consulta amanhã? Atenção ao fuso
4. **Teste de verdade.** Passe a corrida das vinte pessoas para um teste com Testcontainers
5. **Outro banco.** O MySQL não tem `exclude`. Como você garantiria a mesma regra?

- [ ] Rodei a corrida mais de uma vez
- [ ] Apaguei a regra do banco e vi o teste falhar
- [ ] O erro que não é choque continua aparecendo

> [!nao] Dados de saúde
>
> Nome de paciente com especialidade médica é dado **sensível** na [LGPD](/conceitos/lgpd). Limite quem lê, registre os acessos, e nunca use dados reais em testes.

> [!atencao] Só validar na tela
>
> A tela esconde os horários ocupados, e isso é ótimo para a pessoa. Como proteção, não vale nada: entre desenhar a tela e clicar, passam minutos.
