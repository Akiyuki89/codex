> [!definicao]
>
> **Separar em camadas** é dividir o código pelo **motivo que o faz mudar**. Uma parte sabe **mostrar**, outra sabe **decidir**, e outra sabe **buscar e guardar**. Quando o desenho da tela muda, só a primeira é aberta. Quando o banco muda, só a última.

> [!analogia] A recepção, o médico e o laboratório
>
> Na clínica, a **recepção** recebe você, e não receita remédio. O **médico** decide, e não colhe sangue. O **laboratório** faz o exame, e não sabe o seu nome completo. Imagine uma pessoa só fazendo os três papéis: a consulta para quando o telefone toca, e trocar a máquina de exame fecha a clínica inteira.

```animacao
clinica-de-uma-pessoa-kt
```

## Antes: tudo na tela

O Passeador precisa marcar um passeio. A regra: no mínimo 15 minutos, e nenhum passeio pode encostar em outro. Esta é a primeira versão, que **funciona**:

```kotlin TelaMarcar.kt
import android.content.ContentValues
import android.database.sqlite.SQLiteDatabase
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material3.*
import androidx.compose.runtime.*

class TelaMarcar : ComponentActivity() {
    private lateinit var banco: SQLiteDatabase

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        banco = openOrCreateDatabase("passeador.db", MODE_PRIVATE, null)
        banco.execSQL("CREATE TABLE IF NOT EXISTS passeio (cao TEXT, inicio INTEGER, minutos INTEGER)")

        setContent {
            var aviso by remember { mutableStateOf("") }
            val minutos = rememberTextFieldState("30")

            Column {
                TextField(state = minutos)
                Button(onClick = {
                    val m = minutos.text.toString().toIntOrNull() ?: 0
                    val inicio = 8 * 60
                    val fim = inicio + m
                    val ocupados = banco.rawQuery(
                        "SELECT COUNT(*) FROM passeio WHERE inicio < ? AND inicio + minutos > CAST(? AS INTEGER)",
                        arrayOf("$fim", "$inicio"),
                    ).use { it.moveToFirst(); it.getInt(0) }

                    if (m < 15) {
                        aviso = "No mínimo 15 minutos"
                    } else if (ocupados > 0) {
                        aviso = "Já há um passeio nesse horário"
                    } else {
                        banco.insert("passeio", null, ContentValues().apply {
                            put("cao", "Rex"); put("inicio", inicio); put("minutos", m)
                        })
                        aviso = "Marcado"
                    }
                }) { Text("Marcar Rex às 8h") }
                Text(aviso)
            }
        }
    }
}
```

```text
primeiro toque: 30 | Marcar Rex às 8h | Marcado
segundo toque : 30 | Marcar Rex às 8h | Já há um passeio nesse horário
```

O `CAST` está ali por experiência própria. O `rawQuery` entrega os parâmetros como **texto**, e, para o SQLite, qualquer número é menor que um texto. Sem ele, a primeira versão deste exemplo marcou dois passeios no mesmo horário, **sem erro nenhum**. Um defeito desses, enterrado num `onClick`, leva meses para aparecer.

## Onde começa a doer

Nada disso é visível no primeiro dia. Aparece quando chega o pedido seguinte:

| Pedido | O que acontece |
| --- | --- |
| “O widget também deve marcar” | A regra está presa num `onClick`. Alguém a **copia** |
| “O mínimo agora é 20” | Muda num lugar, e a cópia fica com 15 |
| “Teste a regra” | Só com aparelho, banco e dedo simulado |
| “Guarde também no servidor” | Mais um assunto no mesmo `onClick` |
| “A tela trava ao marcar” | O banco roda na linha que desenha |

Repare também que uma mudança de **cor** e uma mudança de **banco** abrem o mesmo arquivo. Duas pessoas, dois motivos, um conflito.

## Depois: três perguntas, três lugares

**Decidir.** A regra não sabe que existe Android:

```kotlin Marcar.kt
data class Passeio(val cao: String, val inicio: Int, val minutos: Int) {
    val fim get() = inicio + minutos
}

interface Passeios {
    suspend fun entre(inicio: Int, fim: Int): List<Passeio>
    suspend fun guardar(passeio: Passeio)
}

enum class Resultado { Marcado, CurtoDemais, HorarioOcupado }

class MarcarPasseio(private val passeios: Passeios) {
    suspend operator fun invoke(passeio: Passeio): Resultado {
        if (passeio.minutos < 15) return Resultado.CurtoDemais
        if (passeios.entre(passeio.inicio, passeio.fim).isNotEmpty()) return Resultado.HorarioOcupado
        passeios.guardar(passeio)
        return Resultado.Marcado
    }
}
```

**Guardar.** Só aqui se fala SQL:

```kotlin PasseiosNoBanco.kt
import android.content.ContentValues
import android.database.sqlite.SQLiteDatabase
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class PasseiosNoBanco(private val banco: SQLiteDatabase) : Passeios {
    override suspend fun entre(inicio: Int, fim: Int) = withContext(Dispatchers.IO) {
        banco.rawQuery(
            "SELECT cao, inicio, minutos FROM passeio WHERE inicio < ? AND inicio + minutos > CAST(? AS INTEGER)",
            arrayOf("$fim", "$inicio"),
        ).use { c ->
            buildList { while (c.moveToNext()) add(Passeio(c.getString(0), c.getInt(1), c.getInt(2))) }
        }
    }

    override suspend fun guardar(passeio: Passeio) = withContext(Dispatchers.IO) {
        banco.insert("passeio", null, ContentValues().apply {
            put("cao", passeio.cao)
            put("inicio", passeio.inicio)
            put("minutos", passeio.minutos)
        })
        Unit
    }
}
```


**Mostrar.** A tela recebe um texto e avisa do toque:

```kotlin Marcar.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.*
import androidx.compose.runtime.Composable

@Composable
fun Marcar(aviso: String, aoMarcar: () -> Unit) {
    Column {
        Button(onClick = aoMarcar) { Text("Marcar Rex às 8h") }
        Text(aviso)
    }
}

fun Resultado.texto() = when (this) {
    Resultado.Marcado -> "Marcado"
    Resultado.CurtoDemais -> "No mínimo 15 minutos"
    Resultado.HorarioOcupado -> "Já há um passeio nesse horário"
}
```

Quem liga a tela à regra é o [ViewModel](/conceitos/viewmodel-em-kotlin).

## O ganho, na prática

A regra inteira, conferida **sem** Android, com uma lista no lugar do banco:

```kotlin ConfereRegra.kt
import kotlinx.coroutines.runBlocking

class PasseiosNaMemoria : Passeios {
    private val lista = mutableListOf<Passeio>()
    override suspend fun entre(inicio: Int, fim: Int) = lista.filter { it.inicio < fim && it.fim > inicio }
    override suspend fun guardar(passeio: Passeio) { lista += passeio }
}

fun main() = runBlocking {
    val marcar = MarcarPasseio(PasseiosNaMemoria())
    println("10 min:          " + marcar(Passeio("Rex", inicio = 480, minutos = 10)))
    println("8h, 30 min:      " + marcar(Passeio("Rex", inicio = 480, minutos = 30)))
    println("8h20:            " + marcar(Passeio("Bia", inicio = 500, minutos = 30)))
    println("8h30, encostado: " + marcar(Passeio("Bia", inicio = 510, minutos = 30)))
}
```

```text
10 min:          CurtoDemais
8h, 30 min:      Marcado
8h20:            HorarioOcupado
8h30, encostado: Marcado
```

O último caso, um passeio que começa **no minuto** em que o outro acaba, é o que ninguém testaria com o dedo. O widget, agora, chama o mesmo `MarcarPasseio`.

## Quanto custa

Foram de um arquivo para quatro, com mais linhas no total. É troca, e não mágica: você paga na escrita e recebe em cada mudança. Num aplicativo de uma tela, que ninguém vai manter, pode não valer. Leia sobre [pragmatismo](/conceitos/pragmatismo-arquitetural).

> [!nao] Camada que só repassa
>
> `AgendaServico.listar()` que chama `AgendaGerente.listar()` que chama `AgendaRepositorio.listar()`, sem acrescentar nada. Uma camada se justifica quando **esconde** algo. Se não esconde, apague.

> [!atencao] Por onde começar num código que já existe
>
> Procure a **regra** e tire-a do `onClick`. É a parte mais valiosa, a menos presa à biblioteca da moda e a mais fácil de testar. O banco e a tela podem esperar. O passo a passo está em [migrar um projeto antigo](/conceitos/migrar-um-projeto-antigo-aos-poucos-em-kotlin).
