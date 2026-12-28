> [!definicao]
>
> Uma consulta fica **lenta** quando o banco precisa ler muito mais do que devolve. Sem ajuda, o SQLite lê a tabela **inteira** para achar vinte linhas. Um **índice** é uma lista à parte, já em ordem, que diz onde está cada uma. Criar o índice certo costuma valer mais que qualquer mudança em Kotlin.

> [!analogia] O índice no fim do livro
>
> Você procura “coleira” num livro de 400 páginas. Sem o **índice** do final, só resta folhear tudo. Com ele, você vai à letra C, lê “página 212” e abre direto. O índice ocupa algumas folhas, e o autor precisa **refazê-lo** quando o livro muda. Ninguém põe no índice a palavra “que”.

```animacao
indice-no-livro-kt
```

## Perguntar ao banco

Ponha `EXPLAIN QUERY PLAN` na frente da consulta. Em vez de rodá-la, o SQLite conta **como** faria:

```kotlin Planos.kt
import androidx.sqlite.SQLiteConnection
import androidx.sqlite.driver.bundled.BundledSQLiteDriver
import androidx.sqlite.execSQL

fun SQLiteConnection.plano(sql: String) =
    prepare("EXPLAIN QUERY PLAN $sql").use { c ->
        while (c.step()) println("  " + c.getText(3))
    }

fun main() {
    val db = BundledSQLiteDriver().open(":memory:")
    db.execSQL("CREATE TABLE passeio(id INTEGER PRIMARY KEY, cao_id INTEGER, inicio INTEGER, obs TEXT)")
    val ultimos = "SELECT * FROM passeio WHERE cao_id = 7 ORDER BY inicio DESC LIMIT 20"

    println("sem índice"); db.plano(ultimos)

    db.execSQL("CREATE INDEX i_cao ON passeio(cao_id)")
    println("índice em cao_id"); db.plano(ultimos)

    db.execSQL("CREATE INDEX i_cao_inicio ON passeio(cao_id, inicio)")
    println("índice em cao_id e inicio"); db.plano(ultimos)
}
```

```text
sem índice
  SCAN passeio
  USE TEMP B-TREE FOR ORDER BY
índice em cao_id
  SEARCH passeio USING INDEX i_cao (cao_id=?)
  USE TEMP B-TREE FOR ORDER BY
índice em cao_id e inicio
  SEARCH passeio USING INDEX i_cao_inicio (cao_id=?)
```

- **`SCAN`**: lê a tabela do começo ao fim. É folhear o livro.
- **`SEARCH ... USING INDEX`**: vai direto ao lugar.
- **`USE TEMP B-TREE FOR ORDER BY`**: achou as linhas, mas precisou **ordená-las** à parte.

O último índice resolve as duas partes. Dentro de cada cão, os passeios já estão na ordem do início.

## O tamanho da diferença

Medimos essa consulta com 100.000 passeios, num computador com Linux:

| | Tempo |
| --- | --- |
| Sem índice | 12,80 ms |
| Índice em `cao_id` | 0,18 ms |
| Índice em `cao_id, inicio` | 0,04 ms |

Num celular simples, tudo leva mais tempo. E repare no perigo: com os 50 passeios de quem está **desenvolvendo**, os três são instantâneos. Teste com um banco do tamanho do cliente mais antigo.

No Room, o índice vai na entidade:

```kotlin PasseioEntity.kt
import androidx.room3.*

@Entity(
    tableName = "passeio",
    indices = [Index("cao_id", "inicio")],
)
data class PasseioEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    @ColumnInfo(name = "cao_id") val caoId: Long,
    val inicio: Long,
    val obs: String,
)
```

A **ordem** das colunas importa. Este índice serve para filtrar por cão, e para filtrar por cão e ordenar por início. Para filtrar **só** por início, não serve. Mudar a entidade muda o banco: aumente a versão e escreva a [migração](/conceitos/migracoes-do-room).

## O índice existe e não é usado

```kotlin Ignorados.kt
import androidx.sqlite.SQLiteConnection
import androidx.sqlite.driver.bundled.BundledSQLiteDriver
import androidx.sqlite.execSQL

fun SQLiteConnection.plano(titulo: String, sql: String) =
    prepare("EXPLAIN QUERY PLAN $sql").use { c ->
        while (c.step()) println("$titulo: ${c.getText(3)}")
    }

fun main() {
    val db = BundledSQLiteDriver().open(":memory:")
    db.execSQL("CREATE TABLE passeio(id INTEGER PRIMARY KEY, inicio INTEGER, obs TEXT)")
    db.execSQL("CREATE INDEX i_inicio ON passeio(inicio)")
    db.execSQL("CREATE TABLE cao(id INTEGER PRIMARY KEY, nome TEXT COLLATE NOCASE)")
    db.execSQL("CREATE INDEX i_nome ON cao(nome)")

    db.plano("função na coluna", "SELECT obs FROM passeio WHERE date(inicio, 'unixepoch') = '2027-03-10'")
    db.plano("intervalo", "SELECT obs FROM passeio WHERE inicio >= 1804636800 AND inicio < 1804723200")
    db.plano("LIKE com % no começo", "SELECT id FROM cao WHERE nome LIKE '%ex'")
    db.plano("LIKE com % no fim", "SELECT id FROM cao WHERE nome LIKE 'Re%'")
}
```

```text
função na coluna: SCAN passeio
intervalo: SEARCH passeio USING INDEX i_inicio (inicio>? AND inicio<?)
LIKE com % no começo: SCAN cao
LIKE com % no fim: SEARCH cao USING COVERING INDEX i_nome (nome>? AND nome<?)
```

Uma **função em volta da coluna** esconde o valor: o índice guarda `inicio`, e não `date(inicio)`. Calcule o começo e o fim do dia em Kotlin, no [fuso](/conceitos/traducao-e-formatos-regionais-em-kotlin) da pessoa, e peça o intervalo.

Um `%` **no começo** é procurar no índice palavras que *terminam* de um jeito. Ele está em ordem pela primeira letra, e não ajuda. Para busca no meio do texto, o caminho é uma tabela própria, com `@Fts4` ou `@Fts5`.

## Menos colunas, menos linhas, menos idas

```kotlin PasseioDao.kt
import androidx.room3.*

@Entity(tableName = "cao")
data class CaoEntity(@PrimaryKey val id: Long, val nome: String)

data class LinhaDaAgenda(val id: Long, val inicio: Long, val nome: String)

@Dao
interface PasseioDao {
    @Query(
        """
        SELECT p.id, p.inicio, c.nome FROM passeio p
        JOIN cao c ON c.id = p.cao_id
        WHERE p.cao_id = :caoId ORDER BY p.inicio DESC LIMIT :quantos
        """,
    )
    suspend fun ultimos(caoId: Long, quantos: Int): List<LinhaDaAgenda>

    @Insert
    suspend fun inserirTodos(passeios: List<PasseioEntity>)
}
```

- **Colunas.** `LinhaDaAgenda` traz só o que a tela mostra, sem o texto longo de `obs`. Na nossa medida, ler 250 passeios caiu de 0,34 ms, com todas as colunas, para 0,07 ms, só com `id` e `inicio`: o índice já tinha os dois, e a tabela nem foi aberta.
- **Linhas.** Ponha o `LIMIT` no SQL, e não um `take(20)` depois. Para listas longas, use [Paging](/conceitos/paging-em-kotlin).
- **Idas.** Buscar a lista e, num laço, o nome de cada cão são 1 + N consultas. Mil passeios: 4,67 ms contra 0,25 ms com um `JOIN`.
- **Gravações.** Cada gravação solta é uma **transação**. Quinhentas soltas levaram 15,1 ms. Juntas, 1,4 ms. O `@Insert` com uma lista já faz numa só.

> [!nao] Todo índice se paga
>
> Ele ocupa espaço e atrasa cada gravação, porque precisa ser atualizado junto. Crie para as consultas que existem, e apague os que nenhum plano usa. Um índice em `(cao_id, inicio)` já dispensa outro só em `cao_id`.

> [!atencao] O `Flow` que roda de novo
>
> Uma consulta que devolve [Flow](/conceitos/flow-em-kotlin) repete a cada mudança em **qualquer** linha da tabela, mesmo que o resultado seja igual. Se a posição do cão é gravada a cada segundo, a agenda inteira é relida a cada segundo. Separe as tabelas, e ponha `distinctUntilChanged()`.
