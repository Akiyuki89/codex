> [!definicao]
>
> Num banco **relacional**, um passeio não carrega o cão dentro: ele guarda o **código** do cão. Isso é uma **relação**. O Room oferece dois modos de juntar os dois na hora de ler: **`@Relation`**, em que ele monta os objetos, e o **`JOIN`**, em que você escreve a junção em SQL.

> [!analogia] A árvore genealógica
>
> Na **árvore genealógica**, cada pessoa tem uma ficha, uma só. A ficha do neto não repete a história da avó: tem uma **linha** até a dela. Mudou o sobrenome da avó? Corrige-se numa ficha. Se alguém arranca a ficha da avó, a linha do neto fica apontando para o **nada**, e por isso o cartório não deixa, ou leva as duas.

```animacao
arvore-genealogica-kt
```

## Ligar

```kotlin Tabelas.kt
import androidx.room3.*

@Entity(tableName = "caes")
data class CaoEntity(@PrimaryKey val id: Long, val nome: String)

@Entity(
    tableName = "passeios",
    foreignKeys = [
        ForeignKey(
            entity = CaoEntity::class,
            parentColumns = ["id"],
            childColumns = ["cao_id"],
            onDelete = ForeignKey.CASCADE,
        ),
    ],
    indices = [Index("cao_id")],
)
data class PasseioEntity(
    @PrimaryKey val id: Long,
    @ColumnInfo(name = "cao_id") val caoId: Long,
    val minutos: Int,
)
```

- **`ForeignKey`** é a linha da árvore. O banco recusa um passeio de cão que não existe.
- **`CASCADE`** apaga os passeios junto com o cão. Sem ele, apagar um cão com passeios dá erro.
- **`Index`** é o índice do fim do livro. Sem ele, achar os passeios de um cão exige ler todos.

## Modo 1: @Relation

Descreva o conjunto que você quer:

```kotlin CaoComPasseios.kt
import androidx.room3.*

data class CaoComPasseios(
    @Embedded val cao: CaoEntity,
    @Relation(parentColumns = ["id"], entityColumns = ["cao_id"])
    val passeios: List<PasseioEntity>,
)
```

`@Embedded` espalha os campos do cão. `@Relation` diz como achar a lista. O Room faz **duas** consultas, uma para os cães e outra para os passeios de todos eles, e monta.

## Modo 2: JOIN

A lista da tela só mostra o nome e o total. Trazer todos os passeios para somar no Kotlin é desperdício. O banco soma melhor:

```kotlin Dao.kt
import androidx.room3.*

data class Resumo(val nome: String, val passeios: Int, val minutos: Int)

@Dao
interface CaesDao {
    @Transaction
    @Query("SELECT * FROM caes ORDER BY nome")
    suspend fun comPasseios(): List<CaoComPasseios>

    @Query(
        """
        SELECT c.nome AS nome, COUNT(p.id) AS passeios, COALESCE(SUM(p.minutos), 0) AS minutos
        FROM caes c LEFT JOIN passeios p ON p.cao_id = c.id
        GROUP BY c.id
        ORDER BY minutos DESC
        """,
    )
    suspend fun resumos(): List<Resumo>

    @Insert suspend fun inserir(cao: CaoEntity)
    @Insert suspend fun inserir(passeios: List<PasseioEntity>)
    @Delete suspend fun apagar(cao: CaoEntity)

    @Query("SELECT COUNT(*) FROM passeios")
    suspend fun totalDePasseios(): Int

    @Transaction
    suspend fun cadastrar(cao: CaoEntity, passeios: List<PasseioEntity>) {
        inserir(cao)
        inserir(passeios)
    }
}

@Database(entities = [CaoEntity::class, PasseioEntity::class], version = 1, exportSchema = false)
abstract class Banco : RoomDatabase() {
    abstract fun caes(): CaesDao
}
```

- **`LEFT JOIN`** mantém o cão sem nenhum passeio. Com `JOIN` puro, ele some da lista, um erro muito comum.
- **`COALESCE`** troca o nulo por zero.
- A classe `Resumo` não é tabela. Os nomes das colunas batem com os dela, e isso basta.

```kotlin Usar.kt
import android.content.Context
import androidx.room3.Room
import androidx.sqlite.driver.AndroidSQLiteDriver
import androidx.test.core.app.ApplicationProvider
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val context: Context = ApplicationProvider.getApplicationContext()
    val banco = Room.inMemoryDatabaseBuilder<Banco>(context)
        .setDriver(AndroidSQLiteDriver()).build()
    val dao = banco.caes()

    val rex = CaoEntity(7, "Rex")
    dao.cadastrar(rex, listOf(PasseioEntity(1, 7, 30), PasseioEntity(2, 7, 45)))
    dao.cadastrar(CaoEntity(8, "Bia"), emptyList())

    dao.comPasseios().forEach { println("${it.cao.nome}: ${it.passeios.map { p -> p.minutos }}") }
    dao.resumos().forEach(::println)

    try {
        dao.cadastrar(CaoEntity(9, "Thor"), listOf(PasseioEntity(3, 99, 20)))
    } catch (e: Exception) {
        println("recusado: ${e.message}")
    }
    println("cães depois do erro: ${dao.resumos().map { it.nome }}")

    dao.apagar(rex)
    println("passeios depois de apagar o Rex: ${dao.totalDePasseios()}")
    banco.close()
}
```

```text
Bia: []
Rex: [30, 45]
Resumo(nome=Rex, passeios=2, minutos=75)
Resumo(nome=Bia, passeios=0, minutos=0)
recusado: FOREIGN KEY constraint failed (code 787 SQLITE_CONSTRAINT_FOREIGNKEY)
cães depois do erro: [Rex, Bia]
passeios depois de apagar o Rex: 0
```

Olhe o Thor. Ele foi inserido, e o passeio dele, que apontava para o cão 99, foi recusado. Como `cadastrar` é uma **`@Transaction`**, o banco desfez **tudo**, e o Thor não ficou pela metade.

O `inMemoryDatabaseBuilder` cria um banco que some ao fechar. É o ideal para testes.

## A pergunta por linha

O jeito mais lento de fazer isto passa despercebido no teste com três cães:

```kotlin Lento.kt
val caes = dao.todos()
caes.forEach { cao -> dao.passeiosDe(cao.id) }
```

São uma consulta para a lista e mais uma por cão. Com duzentos, duzentas e uma. É o problema chamado **N+1**. Os dois modos acima resolvem.

## Qual usar?

| Preciso de | Use |
| --- | --- |
| O cão com a lista inteira dele | `@Relation` |
| Total, contagem, último passeio | `JOIN` com uma classe pequena |
| Filtrar cães por algo do passeio | `JOIN` |
| Muitos para muitos: cães e passeadores | Uma tabela no meio, e `@Relation` com `@Junction` |

Na lista, peça só as colunas que aparecem. `SELECT *` traz também a observação de duas páginas que ninguém vai ler ali.

> [!nao] @Relation sem @Transaction
>
> São duas consultas. Se alguém gravar **entre** elas, vem a lista de cães de antes com os passeios de depois. O Room avisa ao compilar. Escute o aviso.

> [!atencao] REPLACE apaga
>
> `@Insert(onConflict = REPLACE)` não atualiza a linha: ele **apaga** a antiga e insere outra. Com `CASCADE` ligado, atualizar o nome do Rex por esse caminho apaga todos os passeios dele. Use `@Upsert`, que atualiza de verdade.
