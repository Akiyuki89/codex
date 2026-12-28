> [!definicao]
>
> O **Exposed** é a biblioteca da JetBrains para falar com bancos de dados SQL em Kotlin. Você descreve as tabelas em Kotlin e escreve as consultas em Kotlin, e ele gera o SQL. Como cada coluna tem **tipo**, o compilador confere a consulta antes de ela rodar.

> [!analogia] O brinquedo de encaixar
>
> No brinquedo, o **quadrado** só entra no buraco quadrado. A criança percebe na hora que o triângulo não serve ali, e não depois de guardar a caixa. SQL escrito em texto é uma caixa **sem tampa**: aceita qualquer peça, e você descobre o engano quando alguém for buscar.

```animacao
brinquedo-de-encaixar-kt
```

## As tabelas

```kotlin Tabelas.kt
import org.jetbrains.exposed.v1.core.between
import org.jetbrains.exposed.v1.core.dao.id.IntIdTable
import org.jetbrains.exposed.v1.javatime.date

object Caes : IntIdTable("caes") {
    val nome = varchar("nome", 60)
    val porte = enumerationByName<Porte>("porte", 10)
}

object Passeios : IntIdTable("passeios") {
    val cao = reference("cao_id", Caes).index()
    val dia = date("dia")
    val minutos = integer("minutos").check("minutos_ok") { it.between(10, 180) }
}

enum class Porte { PEQUENO, MEDIO, GRANDE }
```

- **`IntIdTable`** já traz o `id` numérico, que aumenta sozinho.
- **`reference`** aponta para outra tabela. O banco não deixa marcar passeio de um cão que não existe.
- **`check`** é uma regra guardada **no banco**: vale até para quem mexer nele por fora.

```kotlin build.gradle.kts
dependencies {
    implementation("org.jetbrains.exposed:exposed-core:1.6.2")
    implementation("org.jetbrains.exposed:exposed-jdbc:1.6.2")
    implementation("org.jetbrains.exposed:exposed-dao:1.6.2")
    implementation("org.jetbrains.exposed:exposed-java-time:1.6.2")
    implementation("com.zaxxer:HikariCP:7.1.0")
    implementation("com.h2database:h2:2.6.260")
}
```

O **H2** é um banco que roda na memória, bom para experimentar. Em produção, troque pelo driver do PostgreSQL ou do MySQL. O **HikariCP** mantém algumas conexões abertas e as empresta, porque abrir uma por pedido é lento:

```kotlin Banco.kt
import com.zaxxer.hikari.HikariConfig
import com.zaxxer.hikari.HikariDataSource
import org.jetbrains.exposed.v1.jdbc.Database

fun conectar(): Database {
    val ajustes = HikariConfig().apply {
        jdbcUrl = "jdbc:h2:mem:passeador;DB_CLOSE_DELAY=-1"
        maximumPoolSize = 5
    }
    return Database.connect(HikariDataSource(ajustes))
}
```

## Consultar com a DSL

```kotlin Agenda.kt
import java.time.LocalDate
import org.jetbrains.exposed.v1.core.*
import org.jetbrains.exposed.v1.jdbc.*
import org.jetbrains.exposed.v1.jdbc.transactions.transaction

data class Resumo(val cao: String, val passeios: Long, val minutos: Int)

fun marcar(caoId: Int, dia: LocalDate, minutos: Int): Int = transaction {
    Passeios.insertAndGetId {
        it[Passeios.cao] = caoId
        it[Passeios.dia] = dia
        it[Passeios.minutos] = minutos
    }.value
}

fun resumo(desde: LocalDate): List<Resumo> = transaction {
    val quantos = Passeios.id.count()
    val total = Passeios.minutos.sum()
    (Caes innerJoin Passeios)
        .select(Caes.nome, quantos, total)
        .where { Passeios.dia greaterEq desde }
        .groupBy(Caes.nome)
        .orderBy(total, SortOrder.DESC)
        .map { Resumo(it[Caes.nome], it[quantos], it[total] ?: 0) }
}
```

Quem conhece SQL lê em voz alta: selecione o nome, a contagem e a soma, onde o dia é maior ou igual, agrupado por nome. E `it[Caes.nome]` já é `String`, sem conversão.

```kotlin Uso
marcar(rex, segunda, 40)
marcar(rex, segunda.plusDays(1), 30)
marcar(bia, segunda, 25)
resumo(segunda).forEach(::println)
```

```text
Resumo(cao=Rex, passeios=2, minutos=70)
Resumo(cao=Bia, passeios=1, minutos=25)
```

O que vem de fora nunca vira SQL. Procurando um cão chamado `Rex' OR '1'='1`, o texto de um ataque conhecido, a [injeção de SQL](/conceitos/sql-injection):

```text
SQL: SELECT COUNT(*) FROM CAES WHERE CAES.NOME = 'Rex'' OR ''1''=''1'
achados: 0
```

É só um nome esquisito, que ninguém tem.

## Tudo ou nada

Uma **transação** junta várias mudanças. Se uma falha, **todas** voltam atrás. Aqui, o segundo passeio tem 500 minutos, e o `check` recusa:

```kotlin Dois passeios, ou nenhum
val antes = resumo(segunda).last()
val tentativa = runCatching {
    transaction {
        marcar(bia, segunda.plusDays(2), 20)
        marcar(bia, segunda.plusDays(3), 500)
    }
}
println("deu certo? ${tentativa.isSuccess}")
println("mudou algo? ${resumo(segunda).last() != antes}")
```

```text
deu certo? false
mudou algo? false
```

O passeio de 20 minutos era válido, e sumiu junto. As `transaction` de dentro das funções `marcar` se juntam à de fora.

## Os objetos: DAO

O outro jeito trata cada linha como um objeto:

```kotlin Objetos.kt
import org.jetbrains.exposed.v1.core.dao.id.EntityID
import org.jetbrains.exposed.v1.dao.IntEntity
import org.jetbrains.exposed.v1.dao.IntEntityClass

class Cao(id: EntityID<Int>) : IntEntity(id) {
    companion object : IntEntityClass<Cao>(Caes)

    var nome by Caes.nome
    var porte by Caes.porte
    val passeios by Passeio referrersOn Passeios.cao
}

class Passeio(id: EntityID<Int>) : IntEntity(id) {
    companion object : IntEntityClass<Passeio>(Passeios)

    var cao by Cao referencedOn Passeios.cao
    var minutos by Passeios.minutos
}
```

`Cao[rex].nome = "Rex Júnior"` busca o cão, e a mudança vai para o banco no fim da transação. É confortável, e esconde uma armadilha:

```kotlin Um por um
Cao.all().forEach { println("${it.nome}: ${it.passeios.sumOf { p -> p.minutos }}") }
```

```text
SQL: SELECT CAES.ID, CAES.NOME, CAES.PORTE FROM CAES
SQL: SELECT PASSEIOS.ID, PASSEIOS.CAO_ID, PASSEIOS.DIA, PASSEIOS.MINUTOS FROM PASSEIOS WHERE PASSEIOS.CAO_ID = 1
Rex Júnior: 70
SQL: SELECT PASSEIOS.ID, PASSEIOS.CAO_ID, PASSEIOS.DIA, PASSEIOS.MINUTOS FROM PASSEIOS WHERE PASSEIOS.CAO_ID = 2
Bia: 25
```

Uma consulta para os cães e **mais uma por cão**. Com dois, ninguém nota. Com mil, são mil e uma idas ao banco. É o **problema N+1**. Peça tudo de antemão, com `with`:

```kotlin Todos de uma vez
Cao.all().with(Cao::passeios).forEach { println("${it.nome}: ${it.passeios.sumOf { p -> p.minutos }}") }
```

```text
SQL: SELECT CAES.ID, CAES.NOME, CAES.PORTE FROM CAES
SQL: SELECT PASSEIOS.ID, PASSEIOS.CAO_ID, PASSEIOS.DIA, PASSEIOS.MINUTOS FROM PASSEIOS WHERE PASSEIOS.CAO_ID IN (1, 2)
Rex Júnior: 70
Bia: 25
```

Duas consultas, com dois cães ou com mil. Vimos isso porque ligamos o registro, com `addLogger(StdOutSqlLogger)` dentro da transação.

| | DSL | DAO |
| --- | --- | --- |
| Parece | SQL | Objetos |
| Bom para | Relatórios, somas, junções | Cadastro simples |
| Cuidado | Mais linhas | N+1 |

## Com coroutines

`transaction` **prende** a thread enquanto o banco responde. Dentro do [Ktor](/conceitos/ktor), vá para outra:

```kotlin Numa rota do Ktor
get("/resumo") {
    val linhas = withContext(Dispatchers.IO) { suspendTransaction { resumoDaSemana() } }
    call.respond(linhas)
}
```

`suspendTransaction` permite chamar funções `suspend` ali dentro, mas, com JDBC, a consulta em si **continua** prendendo a thread. Por isso o `withContext` fica. Para não prender de verdade, existe o módulo `exposed-r2dbc`.

> [!nao] `SchemaUtils.create` em produção
>
> Ele cria tabelas que não existem. Não apaga coluna, não renomeia, e ninguém revisa. Para mudar um banco com dados, use arquivos de migração, com o Flyway, por exemplo. O módulo `exposed-migration-jdbc` ajuda a **escrever** o SQL da mudança, e você lê antes de aplicar.

> [!atencao] Tutoriais da versão antiga
>
> A versão 1.0 mudou todos os endereços de importação para `org.jetbrains.exposed.v1`. Se o exemplo que você achou começa com `org.jetbrains.exposed.sql`, é anterior. A ideia é a mesma, e o guia de migração da documentação lista o que trocou de lugar.
