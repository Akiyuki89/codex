> [!definicao]
>
> O **Liquibase** aplica mudanças no banco em ordem, como o Flyway. A diferença está na forma: as mudanças, chamadas de **changesets**, ficam em uma lista, cada uma com **autor**, **nome** e, se você quiser, o **desfazer**.

> [!analogia] A caderneta da reforma
>
> O pedreiro anota tudo em uma caderneta: “**Rui**, item *abrir-porta*: abri a porta da sala. **Para desfazer**: fechar com tijolo e pintar.” Um ano depois, qualquer pessoa sabe quem fez, em que ordem, e como voltar. Sem a parte do desfazer, só resta olhar para o buraco na parede. E algumas coisas não voltam: quem **jogou fora** o piso antigo não o recupera lendo a caderneta.

```animacao
caderneta-da-reforma-java
```

## A lista

O formato mais fácil para começar é SQL com comentários especiais:

```sql recursos/db/mudancas.sql
--liquibase formatted sql

--changeset lia:criar-produto
create table produto (
    id       bigint generated always as identity primary key,
    nome     text not null,
    centavos int  not null
);
--rollback drop table produto;

--changeset rui:produto-ganha-tipo
alter table produto add column tipo text not null default 'COMIDA';
--rollback alter table produto drop column tipo;
```

A identidade é **autor + nome + arquivo**. Não há número: vale a ordem em que estão escritos.

## Aplicar e desfazer

```java Mudar.java
import java.sql.DriverManager;
import liquibase.Liquibase;
import liquibase.database.DatabaseFactory;
import liquibase.database.jvm.JdbcConnection;
import liquibase.resource.ClassLoaderResourceAccessor;

void main(String[] args) throws Exception {
    var conexao = DriverManager.getConnection(
        "jdbc:postgresql://localhost:5432/cantina", "lia", System.getenv("BANCO_SENHA"));
    var banco = DatabaseFactory.getInstance().findCorrectDatabaseImplementation(new JdbcConnection(conexao));

    try (var liquibase = new Liquibase("db/mudancas.sql", new ClassLoaderResourceAccessor(), banco)) {
        if (args.length > 0) liquibase.rollback(1, "");
        else liquibase.update("");
    }
}
```

Depois de aplicar, a caderneta dele está no banco, na tabela `databasechangelog`:

```text saída
         id         | author | exectype 
--------------------+--------+----------
 criar-produto      | lia    | EXECUTED
 produto-ganha-tipo | rui    | EXECUTED
```

E desfazendo a última:

```text saída
      id       | author | exectype 
---------------+--------+----------
 criar-produto | lia    | EXECUTED
```

A coluna `tipo` se foi, e a anotação também. Na prática, isso é feito pelo plugin do Maven ou pelo Spring Boot, sem escrever a classe acima.

## Sobre desfazer

É útil em desenvolvimento. Em produção, com pessoas usando, pense duas vezes: desfazer “criar coluna” **apaga o que já foi gravado nela**. Quase sempre, o mais seguro é seguir em frente, com uma nova mudança que conserte.

## Flyway ou Liquibase

| | Flyway | Liquibase |
| --- | --- | --- |
| Ordem | Pelo número do arquivo | Pela posição na lista |
| Formato | SQL ou Java | SQL, XML, YAML, JSON |
| Desfazer na versão gratuita | Não | Sim |
| O mesmo arquivo para vários bancos | Arquivos separados | Sim, com XML ou YAML |
| Aprender | Uma tarde | Alguns dias |

Se o time usa **um** banco e sabe SQL, o Flyway costuma bastar. Se o produto é instalado em clientes com bancos diferentes, o Liquibase poupa trabalho.

## A licença

Desde a versão 5, o Liquibase gratuito usa a licença **FSL**. Você pode usar em produção e ver o código. Não pode usá-lo para montar um produto que **concorra** com o deles. Depois de dois anos, cada versão passa a Apache 2.0. Algumas empresas têm regras sobre isso, e é bom perguntar antes. A linha 4 continua com Apache 2.0.

- [ ] Um changeset por mudança
- [ ] Nenhum aplicado foi editado
- [ ] O desfazer foi **testado**, e não só escrito
- [ ] A licença foi conferida

> [!nao] Trava
>
> Se dois servidores sobem juntos, o primeiro pega uma trava na tabela `databasechangeloglock`, e o segundo espera. Se um programa morrer no meio, a trava pode ficar presa. O comando `releaseLocks` solta.

> [!atencao] Os dois ao mesmo tempo
>
> Usar Flyway e Liquibase no mesmo banco faz um não saber do outro. Escolha um.
