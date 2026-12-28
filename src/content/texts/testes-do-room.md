> [!definicao]
>
> Testar o **[Room](/conceitos/room)** é rodar as suas consultas num **SQLite de verdade**, com poucas linhas escolhidas, e conferir o que volta. O compilador já garante que a tabela e as colunas existem. Ele não sabe se a pergunta é a **certa**.

> [!analogia] O aquário de quarentena
>
> Antes de pôr peixes novos no tanque grande, o aquarista usa um **aquário pequeno**. A água é de verdade, o filtro é de verdade, só o tamanho muda. Se algo der errado, ele esvazia e começa outro, sem risco para os peixes antigos. E, quando vai **trocar a água** do tanque grande, ele ensaia ali primeiro: entram três peixes, troca, e têm de sair três.

```animacao
aquario-de-quarentena-kt
```

## Uma consulta que compila e erra

A tela do dia pede os passeios entre dois horários. `BETWEEN` parece a palavra perfeita:

```kotlin Banco.kt (trecho)
@Dao
interface PasseioDao {
    @Insert
    suspend fun inserir(vararg passeios: PasseioEntity)

    @Query("SELECT * FROM passeios WHERE inicio BETWEEN :de AND :ate ORDER BY inicio")
    suspend fun entre(de: Long, ate: Long): List<PasseioEntity>

    @Query("SELECT COUNT(*) FROM passeios WHERE pago = 0")
    fun aReceber(): Flow<Int>

    @Query("UPDATE passeios SET pago = 1 WHERE cao = :cao")
    suspend fun pagar(cao: String)
}
```

O teste abre um banco novo a cada função, na **memória**:

```kotlin src/test/kotlin/PasseioDaoTest.kt
import androidx.room3.Room
import androidx.sqlite.driver.bundled.BundledSQLiteDriver
import kotlin.test.*
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.runTest

class PasseioDaoTest {
    private val banco = Room.inMemoryDatabaseBuilder<Banco>()
        .setDriver(BundledSQLiteDriver())
        .build()
    private val dao = banco.passeios()

    @AfterTest
    fun fechar() = banco.close()

    @Test
    fun `o dia traz os passeios em ordem de horário`() = runTest {
        dao.inserir(passeio("Bia", 15 * HORA), passeio("Rex", 9 * HORA))

        assertEquals(listOf("Rex", "Bia"), dao.entre(0, DIA).map { it.cao })
    }

    @Test
    fun `meia-noite pertence só ao dia seguinte`() = runTest {
        dao.inserir(passeio("Coruja", DIA))

        assertEquals(emptyList(), dao.entre(0, DIA).map { it.cao })
        assertEquals(listOf("Coruja"), dao.entre(DIA, 2 * DIA).map { it.cao })
    }

    @Test
    fun `pagar diminui o que falta receber`() = runTest {
        dao.inserir(passeio("Rex", 9 * HORA), passeio("Rex", 10 * HORA), passeio("Bia", 11 * HORA))
        assertEquals(3, dao.aReceber().first())

        dao.pagar("Rex")

        assertEquals(1, dao.aReceber().first())
    }

    private fun passeio(cao: String, inicio: Long) = PasseioEntity(cao = cao, inicio = inicio, minutos = 30)
}

private const val HORA = 3_600_000L
private const val DIA = 24 * HORA
```

```text ./gradlew test (só as linhas dos testes)
PasseioDaoTest > o dia traz os passeios em ordem de horário PASSED
PasseioDaoTest > pagar diminui o que falta receber PASSED
PasseioDaoTest > meia-noite pertence só ao dia seguinte FAILED
    java.lang.AssertionError: expected:<[]> but was:<[Coruja]>
```

O `BETWEEN` inclui **as duas pontas**. Um passeio à meia-noite apareceria no fim de um dia e no começo do outro. A resposta é deixar a ponta final de fora:

```sql
SELECT * FROM passeios WHERE inicio >= :de AND inicio < :ate ORDER BY inicio
```

Com ela, os três passaram.

## As peças do teste

- **`inMemoryDatabaseBuilder`**: o banco vive na memória e some ao fechar. Nenhum teste encontra restos de outro.
- **`BundledSQLiteDriver`**: um SQLite que vem **dentro** do projeto. É a mesma versão no computador e no aparelho, então o resultado do teste vale para os dois. A documentação recomenda este caminho, na JVM comum, e não com o [Robolectric](/conceitos/testes-com-robolectric-em-kotlin).
- **Poucas linhas, escolhidas a dedo**: três passeios bem pensados pegam mais que mil sorteados.
- **`first()`** num [`Flow`](/conceitos/flow-em-kotlin) do Room traz a resposta de agora. Para conferir que a tela seria **avisada** da mudança, use a [Turbine](/conceitos/turbine-para-testar-flow-em-kotlin).

Se o módulo do banco é só de Android, sem alvo JVM, o mesmo teste vai para a pasta `androidTest` e roda num aparelho, com o contexto na frente: `inMemoryDatabaseBuilder<Banco>(context)`.

## O que vale a pena testar

| Teste | Por quê |
| --- | --- |
| Filtros de data e hora | As pontas, como acima |
| Somas e médias | Sem nenhuma linha, `SUM` devolve nulo, e não zero |
| `JOIN` e [relações](/conceitos/relacoes-e-consultas-no-room) | Cão sem passeio nenhum some da lista? |
| Conflitos | Salvar duas vezes duplica, troca ou dá erro? |
| Apagar em cascata | Foi o tutor. Os cães dele foram junto? |

Um `SELECT * FROM passeios` puro não precisa de teste. Ele testaria o Room.

## Migração: a que não dá para desfazer

A versão 2 ganhou a coluna `pago`. A [migração](/conceitos/migracoes-do-room) roda uma vez na vida em cada celular, com dados que você nunca viu. O `MigrationTestHelper`, do pacote `room3-testing`, monta o banco **antigo** a partir do retrato guardado em `schemas/`:

```kotlin src/test/kotlin/MigracaoTest.kt
import androidx.room3.testing.MigrationTestHelper
import androidx.sqlite.driver.bundled.BundledSQLiteDriver
import androidx.sqlite.execSQL
import kotlin.io.path.*
import kotlin.test.*
import kotlinx.coroutines.test.runTest
import org.junit.Rule

class MigracaoTest {
    @get:Rule
    val ajudante = MigrationTestHelper(
        schemaDirectoryPath = Path("schemas"),
        databasePath = createTempDirectory().resolve("p.db"),
        driver = BundledSQLiteDriver(),
        databaseClass = Banco::class,
    )

    @Test
    fun `da 1 para a 2 ninguém perde passeio`() = runTest {
        ajudante.createDatabase(1).use {
            it.execSQL("INSERT INTO passeios (cao, inicio, minutos) VALUES ('Rex', 32400000, 45)")
        }

        ajudante.runMigrationsAndValidate(2, listOf(De1Para2)).use { conexao ->
            val linha = conexao.prepare("SELECT cao, minutos, pago FROM passeios")
            assertTrue(linha.step())
            assertEquals("Rex 45 0", "${linha.getText(0)} ${linha.getLong(1)} ${linha.getLong(2)}")
            linha.close()
        }
    }
}
```

Repare que o começo usa **SQL puro**, e não o DAO. O DAO já é o da versão nova, e não saberia escrever na tabela velha.

O teste confere duas coisas. O `runMigrationsAndValidate` compara a tabela migrada com a que o Room espera. E as linhas depois dele provam que o Rex **continua lá**, com os 45 minutos.

Para ver a primeira conferência trabalhar, esquecemos o `NOT NULL DEFAULT 0` da coluna nova. Cortando o que era igual dos dois lados, a mensagem foi esta:

```text ./gradlew test (trecho)
IllegalStateException: Migration didn't properly handle:  passeios

Expected:                          Found:
  name = 'pago',                     name = 'pago',
  notNull = 'true',                  notNull = 'false',
  defaultValue = '0'                 defaultValue = 'undefined'
```

É o mesmo erro que fecharia o aplicativo na cara de quem atualizasse. Aqui, custou um teste vermelho.

As dependências do módulo:

```kotlin build.gradle.kts (trecho)
dependencies {
    implementation("androidx.room3:room3-runtime:3.0.3")
    implementation("androidx.sqlite:sqlite-bundled:2.7.1")
    ksp("androidx.room3:room3-compiler:3.0.3")

    testImplementation(kotlin("test"))
    testImplementation("androidx.room3:room3-testing:3.0.3")
    testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.11.0")
}
```

> [!nao] Mock do DAO para testar o repositório
>
> Com um [mock](/conceitos/fakes-ou-mocks-em-kotlin), você escreve o que **acha** que a consulta devolve. Se achou errado, o teste concorda com você. Um banco em memória custa quase o mesmo e diz a verdade.

> [!atencao] Teste o pulo também
>
> Quem ficou um ano sem abrir vai da versão 1 direto para a 5. Faça um teste que cria a 1 e migra até a **última**, com todas as migrações na lista. É o caminho que ninguém percorre no próprio celular.
