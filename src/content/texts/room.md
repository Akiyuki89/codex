> [!definicao]
>
> O **Room** guarda dados estruturados no aparelho, no **SQLite**, o pequeno banco de dados que vem no Android. Você descreve a tabela numa classe (**`@Entity`**), as perguntas numa interface (**`@Dao`**) e junta as duas numa classe **`@Database`**. O Room escreve o resto, e confere o SQL ao **compilar**.

> [!analogia] O fichário do dentista
>
> No consultório há um **fichário**. Cada **ficha** tem os mesmos campos: nome, telefone, última visita. Você não abre a gaveta: pede à **secretária**, “as fichas de quem não vem há seis meses”, e ela traz. Se pedir “as fichas por signo”, ela avisa **na hora** que esse campo não existe. A ficha é a *entity*, a secretária é o *DAO*, e o fichário é o *database*.

```animacao
fichario-do-dentista-kt
```

## As três peças

```kotlin Passeio.kt
import androidx.room3.ColumnInfo
import androidx.room3.Entity
import androidx.room3.PrimaryKey

@Entity(tableName = "passeios")
data class PasseioEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val cao: String,
    val minutos: Int,
    @ColumnInfo(name = "pago_em") val pagoEm: Long? = null,
)
```

Cada propriedade é uma coluna. `Long?` aceita vazio. `Int` não.

```kotlin PasseioDao.kt
import androidx.room3.*
import kotlinx.coroutines.flow.Flow

@Dao
interface PasseioDao {
    @Query("SELECT * FROM passeios ORDER BY cao")
    fun todos(): Flow<List<PasseioEntity>>

    @Query("SELECT SUM(minutos) FROM passeios WHERE cao = :cao")
    suspend fun minutosDe(cao: String): Int?

    @Upsert
    suspend fun salvar(passeio: PasseioEntity): Long

    @Query("DELETE FROM passeios WHERE id = :id")
    suspend fun apagar(id: Long)
}
```

`:cao` recebe o parâmetro da função. **`@Upsert`** insere se é novo e atualiza se já existe.

```kotlin Banco.kt
import androidx.room3.Database
import androidx.room3.RoomDatabase

@Database(entities = [PasseioEntity::class], version = 1, exportSchema = false)
abstract class Banco : RoomDatabase() {
    abstract fun passeios(): PasseioDao
}
```

O `exportSchema = false` serve a este exemplo. Num aplicativo de verdade, deixe ligado: as [migrações](/conceitos/migracoes-do-room) dependem do arquivo que ele gera.

## Abrir e usar

```kotlin Abrir.kt
import android.content.Context
import androidx.room3.Room
import androidx.sqlite.driver.AndroidSQLiteDriver

fun abrirBanco(context: Context): Banco =
    Room.databaseBuilder<Banco>(context, "passeador.db")
        .setDriver(AndroidSQLiteDriver())
        .build()
```

O **driver** é novidade da versão 3: `AndroidSQLiteDriver` usa o SQLite do aparelho, e `BundledSQLiteDriver` leva um próprio, igual em todo aparelho, em troca de um aplicativo um pouco maior.

```kotlin Usar.kt
import androidx.test.core.app.ApplicationProvider
import kotlinx.coroutines.*

fun main() = runBlocking {
    val banco = abrirBanco(ApplicationProvider.getApplicationContext())
    val dao = banco.passeios()

    val tela = launch {
        dao.todos().collect { lista -> println("tela: ${lista.map { "${it.cao} ${it.minutos}" }}") }
    }
    delay(300)
    val id = dao.salvar(PasseioEntity(cao = "Rex", minutos = 30))
    delay(300)
    dao.salvar(PasseioEntity(cao = "Bia", minutos = 45))
    delay(300)
    dao.salvar(PasseioEntity(id = id, cao = "Rex", minutos = 60))
    delay(300)

    println("Rex: ${dao.minutosDe("Rex")} min. Thor: ${dao.minutosDe("Thor")}")
    tela.cancel()
    banco.close()
}
```

```text
tela: []
tela: [Rex 30]
tela: [Bia 45, Rex 30]
tela: [Bia 45, Rex 60]
Rex: 60 min. Thor: null
```

Ninguém pediu para a tela atualizar. A função que devolve [`Flow`](/conceitos/flow-em-kotlin) **observa** a tabela: a cada mudança, a consulta roda de novo. É isso que faz do banco a [fonte única da verdade](/conceitos/repositorios-e-fontes-de-dados-em-kotlin).

E Thor deu `null`. A soma de nenhuma linha, em SQL, é nula. Por isso `Int?`.

## O SQL conferido

Um erro de digitação no nome da coluna:

```kotlin Errado.kt
import androidx.room3.*

@Dao
interface DaoErrado {
    @Query("SELECT * FROM passeios WHERE minuto > 40")
    suspend fun longos(): List<PasseioEntity>
}

@Database(entities = [PasseioEntity::class], version = 1, exportSchema = false)
abstract class BancoErrado : RoomDatabase() {
    abstract fun dao(): DaoErrado
}
```

```text
e: [ksp] Errado.kt:7: There is a problem with the query: [SQLITE_ERROR] SQL error or missing database (no such column: minuto)
...
```

O compilador abriu um SQLite de verdade, criou a tabela e testou a pergunta: “não existe a coluna `minuto`”. Com o SQLite puro, isso só apareceria ao rodar, na mão de alguém.

## Instalar

```toml gradle/libs.versions.toml
[versions]
room = "3.0.3"
ksp = "2.3.16"

[libraries]
room-runtime = { module = "androidx.room3:room3-runtime", version.ref = "room" }
room-compiler = { module = "androidx.room3:room3-compiler", version.ref = "room" }

[plugins]
ksp = { id = "com.google.devtools.ksp", version.ref = "ksp" }
room = { id = "androidx.room3", version.ref = "room" }
```

No módulo: `implementation(libs.room.runtime)` e **`ksp(libs.room.compiler)`**. Esquecer a segunda compila, e quebra ao abrir o banco, porque ninguém escreveu a implementação.

## Room 2 ou Room 3?

| | Room 2 | Room 3 |
| --- | --- | --- |
| Pacote | `androidx.room` | `androidx.room3` |
| Consulta | Podia travar a linha de quem chamou | Sempre `suspend` ou `Flow` |
| Gerador | KSP ou o antigo KAPT | Só KSP |
| Driver | Opcional | Obrigatório |
| Onde roda | Android e multiplataforma | Também no navegador |

A maior parte dos exemplos na internet ainda é da 2. Muda o `import` e o driver, e o resto é muito parecido.

> [!nao] Um banco por tela
>
> Abrir o `Room.databaseBuilder` em cada lugar cria vários bancos sobre o mesmo arquivo. É lento, e o `Flow` de um **não avisa** quando o outro grava. Crie um, com [`@Singleton`](/conceitos/injecao-de-dependencia-com-hilt).

> [!atencao] O que não pôr no banco
>
> Fotos. Guarde o arquivo no [armazenamento](/conceitos/arquivos-e-armazenamento-compartilhado-em-kotlin) e, no banco, só o caminho. Uma linha muito grande pode nem ser lida de volta. E preferências soltas, como o tema escuro, ficam melhor no [DataStore](/conceitos/datastore-em-kotlin).
