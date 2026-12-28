> [!definicao]
>
> O banco do aplicativo **já existe** no aparelho de quem o usa, cheio de dados, no formato da versão passada. A **migração** é o código que transforma o formato antigo no novo, na primeira vez que a atualização abre. Ela roda **no aparelho da pessoa**, longe de você, e uma vez só.

> [!analogia] Estante nova, mesmos livros
>
> A biblioteca trocou de **estante**: agora há prateleira para DVD, e a de “Infantil” virou “Jovem”. Ninguém joga os **livros** fora. Há um **roteiro**: tire dali, ponha aqui, troque a etiqueta. Quem estava com a estante de três reformas atrás segue os três roteiros, um **depois** do outro. E o roteiro é ensaiado antes, numa estante velha de verdade.

```animacao
estante-nova-mesmos-livros-kt
```

## O que acontece se você esquecer

Pusemos uma coluna nova em `passeios` e abrimos o banco antigo de três jeitos:

```kotlin Versoes.kt
import androidx.room3.*

@Entity(tableName = "passeios")
data class PasseioV1(@PrimaryKey val id: Long, val cao: String, val minutos: Int)

@Entity(tableName = "passeios")
data class PasseioV2(
    @PrimaryKey val id: Long,
    val cao: String,
    val minutos: Int,
    @ColumnInfo(defaultValue = "") val nota: String = "",
)

@Dao
interface DaoV1 { @Insert suspend fun inserir(p: PasseioV1) }

@Dao
interface DaoV2 { @Query("SELECT * FROM passeios") suspend fun todos(): List<PasseioV2> }

@Database(entities = [PasseioV1::class], version = 1, exportSchema = false)
abstract class BancoAntigo : RoomDatabase() { abstract fun dao(): DaoV1 }

@Database(entities = [PasseioV2::class], version = 1, exportSchema = false)
abstract class EsqueciVersao : RoomDatabase() { abstract fun dao(): DaoV2 }

@Database(entities = [PasseioV2::class], version = 2, exportSchema = false)
abstract class BancoNovo : RoomDatabase() { abstract fun dao(): DaoV2 }
```

```kotlin Migracao.kt
import androidx.room3.migration.Migration
import androidx.sqlite.SQLiteConnection
import androidx.sqlite.execSQL

val De1Para2 = object : Migration(1, 2) {
    override suspend fun migrate(connection: SQLiteConnection) {
        connection.execSQL("ALTER TABLE passeios ADD COLUMN nota TEXT NOT NULL DEFAULT ''")
    }
}
```

```kotlin Abrir.kt
import android.content.Context
import androidx.room3.Room
import androidx.sqlite.driver.AndroidSQLiteDriver
import androidx.test.core.app.ApplicationProvider
import kotlinx.coroutines.runBlocking

suspend fun tentar(rotulo: String, bloco: suspend () -> Any) = try {
    println("$rotulo: ${bloco()}")
} catch (e: IllegalStateException) {
    println("$rotulo: ${e.message!!.substringBefore('.')}.")
}

fun main() = runBlocking {
    val context: Context = ApplicationProvider.getApplicationContext()
    val driver = AndroidSQLiteDriver()

    val antigo = Room.databaseBuilder<BancoAntigo>(context, "p.db").setDriver(driver).build()
    antigo.dao().inserir(PasseioV1(1, "Rex", 30))
    antigo.close()

    val a = Room.databaseBuilder<EsqueciVersao>(context, "p.db").setDriver(driver).build()
    tentar("sem subir a versão") { a.dao().todos() }
    a.close()

    val b = Room.databaseBuilder<BancoNovo>(context, "p.db").setDriver(driver).build()
    tentar("sem migração") { b.dao().todos() }
    b.close()

    val c = Room.databaseBuilder<BancoNovo>(context, "p.db").setDriver(driver).addMigrations(De1Para2).build()
    tentar("com migração") { c.dao().todos() }
    c.close()
}
```

```text
sem subir a versão: Room cannot verify the data integrity.
sem migração: A migration from 1 to 2 was required but not found.
com migração: [PasseioV2(id=1, cao=Rex, minutos=30, nota=)]
```

Os dois primeiros são **fechamentos do aplicativo**, em todo aparelho que já o tinha. E nada disso aparece para quem instala do zero, que é o seu caso ao testar. Daí a fama de erro misterioso.

O `DEFAULT ''` é preciso: as linhas antigas têm de receber **algum** valor. E o `@ColumnInfo(defaultValue = "")` precisa dizer o mesmo, porque o Room compara a tabela com a classe depois da migração.

## Deixar o Room escrever

Para as mudanças comuns, ele faz sozinho. Primeiro, guarde o retrato de cada versão, com o plugin do Room no módulo:

```kotlin build.gradle.kts
plugins {
    id("androidx.room3") version "3.0.3"
}

room3 {
    schemaDirectory("$projectDir/schemas")
}
```

Cada compilação grava `schemas/Banco/1.json`, `2.json`. **Ponha essa pasta no Git.** Comparando dois retratos, o Room descobre o que mudou:

```kotlin Banco.kt
@Database(
    entities = [PasseioEntity::class],
    version = 2,
    autoMigrations = [AutoMigration(from = 1, to = 2)],
)
abstract class Banco : RoomDatabase()
```

Coluna nova, passou. Mas também trocamos `minutos` por `duracao`. Para uma máquina, isso é igual a apagar uma e criar outra, então ela **pergunta**, ao compilar:

```text saída
AutoMigration Failure: Please declare an interface extending 'AutoMigrationSpec',
and annotate with the @RenameColumn or @DeleteColumn annotation to specify the
change to be performed:
```

A resposta é uma classe:

```kotlin De1Para2.kt
@RenameColumn(tableName = "passeios", fromColumnName = "minutos", toColumnName = "duracao")
class De1Para2 : AutoMigrationSpec

// e no @Database:
AutoMigration(from = 1, to = 2, spec = De1Para2::class)
```

O Rex, gravado na versão 1 com 30 minutos, saiu inteiro na 2:

```text saída
[PasseioEntity(id=1, cao=Rex, duracao=30, nota=null)]
```

Vale abrir o código gerado. Ele cria uma tabela `_new_passeios`, copia as linhas, apaga a antiga e troca o nome. É o mesmo que se faz à mão, quando o SQLite não sabe fazer a mudança direto.

## Qual usar?

| Mudança | Use |
| --- | --- |
| Tabela nova, coluna nova, índice | `AutoMigration` |
| Renomear ou apagar | `AutoMigration` com `spec` |
| Dividir `nome` em nome e sobrenome | `Migration`, à mão |
| Calcular um valor a partir de outros | `Migration`, à mão |

Quem está na versão 1 e recebe a 4 passa por 1→2, 2→3 e 3→4, nessa ordem. **Nunca apague nem edite** uma migração já publicada: alguém volta de férias com a versão 1.

## Testar

O pacote `room3-testing` traz o `MigrationTestHelper`. O roteiro do teste é sempre este:

1. Criar o banco na versão antiga, a partir do retrato em `schemas`.
2. Inserir algumas linhas com SQL. As classes de hoje não servem para o formato de ontem.
3. Migrar até a atual, e conferir se as **linhas** continuam lá.

O passo 3 pega o erro mais caro: a migração que passa e perde os dados.

> [!nao] O botão de apagar tudo
>
> `fallbackToDestructiveMigration(dropAllTables = true)` faz a mensagem de erro sumir. Como? **Apagando** o banco. Serve quando ele é só uma cópia do servidor. Se há algo que nasceu no aparelho, a pessoa abre a atualização e perdeu tudo.

> [!atencao] Voltar atrás não é grátis
>
> Se a versão nova tem defeito, publicar a anterior não funciona: o banco já está na 2, e ela só entende a 1. O conserto é uma versão **3**, para a frente. Por isso, mudança de banco grande combina com [liberação gradual](/conceitos/liberacao-gradual-e-volta-atras-em-kotlin).
