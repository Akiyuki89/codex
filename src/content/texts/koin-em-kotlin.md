> [!definicao]
>
> O **Koin** entrega dependências a partir de uma **lista** que você escreve em Kotlin: o **módulo**. Ele não usa anotações para isso. Quando uma classe pede uma peça, ele procura na lista e cria na hora.

> [!analogia] O telefone da loja de peças
>
> O mecânico liga para a loja: “preciso de uma vela para este motor”. O atendente olha o **catálogo**, acha e manda. Rápido, sem papelada. Só que, se a peça não estiver no catálogo, o mecânico descobre **na hora da ligação**, com o carro aberto. Por isso as boas lojas conferem o catálogo **antes** de abrir.

```animacao
loja-de-pecas-kt
```

## O catálogo

```kotlin Modulo.kt
import androidx.lifecycle.ViewModel
import java.time.Clock
import org.koin.core.module.dsl.bind
import org.koin.core.module.dsl.factoryOf
import org.koin.core.module.dsl.singleOf
import org.koin.core.module.dsl.viewModelOf
import org.koin.dsl.module

interface Passeios {
    fun deHoje(): List<String>
}

class PasseiosNaMemoria(private val relogio: Clock) : Passeios {
    init { println("criou o repositório") }
    override fun deHoje() = listOf("Rex às 8h", "Bia às 9h")
}

class ContarPasseios(private val passeios: Passeios) {
    operator fun invoke() = passeios.deHoje().size
}

class AgendaViewModel(passeios: Passeios, contar: ContarPasseios) : ViewModel() {
    val titulo = "Hoje: ${contar()}"
    val passeios = passeios.deHoje()
}

val moduloDaAgenda = module {
    single { Clock.systemDefaultZone() }
    singleOf(::PasseiosNaMemoria) { bind<Passeios>() }
    factoryOf(::ContarPasseios)
    viewModelOf(::AgendaViewModel)
}
```

| Palavra | Cria |
| --- | --- |
| `single` | Uma vez, e guarda. É o `@Singleton` |
| `factory` | A cada pedido |
| `viewModel` | Um por tela, sobrevivendo ao giro |
| `scoped` | Um por escopo que você abre e fecha |

O final `Of(::Classe)` lê o construtor e pede cada parâmetro. Quando há algo a escolher, use a forma com chaves: `single { PasseiosNaMemoria(get()) }`. O `get()` é o telefonema.

As classes **não importam nada** do Koin. Se você trocar de biblioteca, só o módulo muda.

## Abrir a loja e pedir

```kotlin Inicio.kt
import android.app.Application
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import org.koin.android.ext.koin.androidContext
import org.koin.androidx.compose.koinViewModel
import org.koin.core.context.startKoin

class Passeador : Application() {
    override fun onCreate() {
        super.onCreate()
        startKoin {
            androidContext(this@Passeador)
            modules(moduloDaAgenda)
        }
    }
}

@Composable
fun RotaAgenda(vm: AgendaViewModel = koinViewModel()) {
    Column {
        Text(vm.titulo)
        for (passeio in vm.passeios) Text(passeio)
    }
}
```

```text
antes de abrir a tela
criou o repositório
tela: Hoje: 2 | Rex às 8h | Bia às 9h
```

O repositório só foi criado quando a tela pediu, e uma vez só, embora duas classes precisem dele.

## Quando falta uma peça

Tire o `Clock` do módulo. O código **compila**, o aplicativo abre, e a tela da agenda derruba tudo:

```kotlin Falta.kt
import org.koin.core.module.dsl.bind
import org.koin.core.module.dsl.singleOf
import org.koin.dsl.koinApplication
import org.koin.dsl.module

val incompleto = module {
    singleOf(::PasseiosNaMemoria) { bind<Passeios>() }
}

fun main() {
    try {
        koinApplication { modules(incompleto) }.koin.get<Passeios>()
    } catch (e: Exception) {
        println(e.cause?.message)
    }
}
```

```text
No definition found for type 'java.time.Clock' on scope '['_root_']'.. Check or add definition for type 'java.time.Clock' in scope '_root_'.
```

A mensagem é boa, mas chegou no celular de alguém. Há duas defesas.

**Conferir num teste.** `moduloDaAgenda.verify()`, da biblioteca `koin-test`, lê os construtores e reclama do que falta, sem criar nada.

**Conferir na compilação.** Desde o Koin 4.2, há um **plugin do compilador**. Você escreve `single<PasseiosNaMemoria>() bind Passeios::class`, e a peça que falta para a montagem:

```text
[Koin][KOIN-D001] Missing dependency: java.time.Clock
  required by: dsl:PasseiosNaMemoria (parameter 'relogio')
  in module: moduloDaAgenda
```

Muito artigo ainda diz que o Koin **só** falha ao rodar. Com o plugin, não é mais assim. Um cuidado: em dezembro de 2026, ele avisa que foi conferido até o Kotlin 2.4.20. Funcionou aqui com o 2.5.0, com esse aviso.

## Koin ou Hilt?

| | Koin | Hilt |
| --- | --- | --- |
| Você escreve | Um módulo em Kotlin | Anotações nas classes |
| Confere na compilação | Com o plugin | Sempre |
| Tempo de montagem | Menor | Maior, por gerar código |
| Fora do Android | Sim, e em [multiplataforma](/conceitos/kotlin-multiplatform) | Não |
| Integra com WorkManager, Navigation | Sim | Sim, e é o da documentação oficial |

Os dois resolvem. Em vaga de Android, o Hilt aparece mais. Em projeto que também roda no iPhone, o Koin é a escolha natural.

> [!nao] Pedir por telefone de qualquer lugar
>
> O Koin deixa uma classe comum implementar `KoinComponent` e chamar `get()` no meio de uma função. A dependência some do construtor, e o teste precisa do Koin inteiro no ar. Receba tudo pelo construtor, e deixe `koinViewModel()` só na rota.

> [!atencao] Um módulo por assunto
>
> `moduloDaAgenda`, `moduloDaRede`, `moduloDoBanco`, e uma lista que junta todos na `Application`. No teste, troque só um: ponha o seu depois dos outros, porque a **última** definição de um tipo vence.
