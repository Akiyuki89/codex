> [!definicao]
>
> Uma **migração** é um arquivo com uma mudança no banco: criar uma tabela, acrescentar uma coluna. O **Flyway** aplica esses arquivos **em ordem**, uma vez só, e anota no próprio banco quais já foram.

> [!analogia] A dobradura numerada
>
> A folha de dobradura traz passos: 1, 2, 3. Você parou no **3** e foi almoçar. Na volta, olha a sua folha, vê que está no 3 e segue do **4**. O seu amigo, que começou do zero, faz do 1 em diante. No fim, os dois têm o **mesmo barquinho**. Agora, se alguém trocar o desenho do passo 2 depois que você já passou por ele, o barquinho de vocês nunca mais será igual.

```animacao
dobradura-numerada-java
```

## Os arquivos

Eles ficam em `src/main/resources/db/migration`, e o nome segue uma regra:

```text
V1__criar_produto.sql
│└┬┘└──────┬──────┘
│ │        └ o que faz
│ └ dois traços baixos
└ V e o número
```

```sql recursos/db/migration/V1__criar_produto.sql
create table produto (
    id       bigint generated always as identity primary key,
    nome     text not null,
    centavos int  not null
);
```

```sql recursos/db/migration/V2__produto_ganha_tipo.sql
alter table produto add column tipo text not null default 'COMIDA';
```

## Aplicar

O projeto precisa de duas bibliotecas: `flyway-core` e a do seu banco, aqui `flyway-database-postgresql`.

```java Migrar.java
import org.flywaydb.core.Flyway;

void main() {
    var flyway = Flyway.configure()
        .dataSource("jdbc:postgresql://localhost:5432/cantina", "lia", System.getenv("BANCO_SENHA"))
        .load();

    var resultado = flyway.migrate();
    IO.println("apliquei " + resultado.migrationsExecuted);

    IO.println("de novo: " + flyway.migrate().migrationsExecuted);
}
```

Rodando com `java Migrar.java`:

```text saída
apliquei 2
de novo: 0
```

Na segunda vez, zero. Ele viu que o banco já estava no passo 2. Você pode rodar toda vez que o programa abre, sem medo. Com **Spring Boot**, é o que acontece: basta ter a biblioteca no projeto.

## Como ele sabe

Ele criou uma tabela para si:

```text saída
 version |    description     | success 
---------+--------------------+---------
 1       | criar produto      | t
 2       | produto ganha tipo | t
```

Além disso, ela guarda um *checksum*, um número calculado a partir do texto de cada arquivo. É assim que percebe se alguém mexeu.

## Não edite o que já foi

Vamos mudar o V1 depois de aplicado e tentar de novo:

```text saída
Migration checksum mismatch for migration version 1
-> Applied to database : 493550976
-> Resolved locally    : 1898472719
```

Ele se recusa. Faz bem: o seu banco teria uma tabela, e o de um colega novo, outra. O certo é criar o **V3** com a mudança.

## Boas práticas

1. **Uma mudança por arquivo.** Se falhar, você sabe onde
2. **Só SQL que você leu.** Migração gerada por ferramenta merece revisão
3. **Teste com dados.** Criar uma coluna `not null` sem valor padrão funciona na tabela vazia e **falha** na cheia
4. **Dois colegas, o mesmo número.** Acontece em ramos diferentes. Muitos times usam data e hora: `V202612291430__...`
5. **Nada de apagar** no mesmo dia em que o código novo sobe

| Prefixo | Quando roda |
| --- | --- |
| `V` | Uma vez, em ordem |
| `R` | Sempre que o arquivo mudar. Bom para views e funções |

No PostgreSQL, cada arquivo roda dentro de uma transação: ou entra inteiro, ou não entra. No MySQL, `create table` confirma na hora, e um arquivo pela metade precisa ser arrumado à mão.

- [ ] As migrações estão no repositório, com o código
- [ ] Rodam na integração contínua, contra um banco vazio
- [ ] O Hibernate está em `validate`
- [ ] Há backup antes das grandes

> [!nao] Banco que já existia
>
> Para começar em um sistema antigo, use `baseline`. Ele marca “daqui para trás já está feito” e segue dali.

> [!atencao] Arrumar direto em produção
>
> Uma coluna criada à mão, “só dessa vez”, não existe em nenhum outro lugar. A próxima migração vai tentar criá-la e quebrar. Tudo passa por arquivo.
