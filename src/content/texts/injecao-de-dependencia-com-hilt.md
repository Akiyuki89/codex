> [!definicao]
>
> **Injeção de dependência** é a classe **receber** o que precisa em vez de criar. O conceito está em [injeção de dependência](/conceitos/injecao-de-dependencia). O **Hilt** é a ferramenta do Google que faz isso no Android: ele lê as suas anotações, descobre a ordem e **gera o código** que cria e entrega tudo. Por baixo dele está o **Dagger**.

> [!analogia] O almoxarifado que entrega o kit
>
> Na obra, o eletricista não fabrica o alicate nem sai para comprar fio. Entrega ao **almoxarifado** a lista do que o serviço pede, e recebe o **kit pronto** na porta. Se a marca do fio mudar, ele nem fica sabendo. E, se um item da lista não existe, o almoxarife avisa **antes** de a obra começar, e não com o eletricista em cima da escada.

```animacao
almoxarifado-kt
```

## O que ele economiza

À mão, criar o ViewModel da agenda é assim:

```kotlin AMao.kt
class Banco
class Relogio
class PasseiosNoBanco(val banco: Banco)
class MarcarPasseio(val passeios: PasseiosNoBanco, val relogio: Relogio)
class AgendaViewModel(val passeios: PasseiosNoBanco, val marcar: MarcarPasseio)

fun criarAgenda(): AgendaViewModel {
    val banco = Banco()
    val passeios = PasseiosNoBanco(banco)
    return AgendaViewModel(passeios, MarcarPasseio(passeios, Relogio()))
}
```

São cinco classes. Num aplicativo com trezentas, essa função tem mil linhas, e a ordem importa.

## Preparar

```toml gradle/libs.versions.toml (trecho)
[versions]
hilt = "2.61"
androidxHilt = "1.4.0"
ksp = "2.3.16"

[libraries]
hilt-android = { module = "com.google.dagger:hilt-android", version.ref = "hilt" }
hilt-compiler = { module = "com.google.dagger:hilt-compiler", version.ref = "hilt" }
hilt-viewmodel = { module = "androidx.hilt:hilt-lifecycle-viewmodel-compose", version.ref = "androidxHilt" }

[plugins]
hilt = { id = "com.google.dagger.hilt.android", version.ref = "hilt" }
ksp = { id = "com.google.devtools.ksp", version.ref = "ksp" }
```

O **KSP** é quem lê as anotações durante a compilação. No módulo: os dois plugins, `implementation(libs.hilt.android)` e `ksp(libs.hilt.compiler)`.

## Cinco anotações

```kotlin Peças.kt
import android.app.Application
import androidx.lifecycle.ViewModel
import dagger.Binds
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.HiltAndroidApp
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.components.SingletonComponent
import java.time.Clock
import javax.inject.Inject
import javax.inject.Singleton

interface Passeios {
    fun deHoje(): List<String>
}

@Singleton
class PasseiosNaMemoria @Inject constructor(private val relogio: Clock) : Passeios {
    init { println("criou o repositório") }
    override fun deHoje() = listOf("Rex às 8h", "Bia às 9h")
}

@Module
@InstallIn(SingletonComponent::class)
interface ModuloDeDados {
    @Binds
    fun passeios(implementacao: PasseiosNaMemoria): Passeios

    companion object {
        @Provides
        fun relogio(): Clock = Clock.systemDefaultZone()
    }
}

@HiltViewModel
class AgendaViewModel @Inject constructor(passeios: Passeios) : ViewModel() {
    val passeios = passeios.deHoje()
}

@HiltAndroidApp
class Passeador : Application()
```

| Anotação | Diz ao Hilt |
| --- | --- |
| `@Inject constructor` | “É assim que se cria esta classe” |
| `@Binds` | “Quando pedirem esta **interface**, entregue aquela classe” |
| `@Provides` | “Esta classe não é minha. Chame esta função para obtê-la” |
| `@HiltViewModel` | “Este ViewModel também recebe peças” |
| `@HiltAndroidApp` | “O almoxarifado abre aqui” |

O `Clock` é do Java, e você não pode pôr `@Inject` nele. Por isso o `@Provides`. O mesmo vale para o Retrofit e o Room.

`@HiltAndroidApp` precisa estar numa `Application` registrada no manifesto, em `android:name`.

## Receber na tela

```kotlin TelaPrincipal.kt
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.hilt.lifecycle.viewmodel.compose.hiltViewModel
import dagger.hilt.android.AndroidEntryPoint

@AndroidEntryPoint
class TelaPrincipal : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { RotaAgenda() }
    }
}

@Composable
fun RotaAgenda(vm: AgendaViewModel = hiltViewModel()) {
    Column {
        for (passeio in vm.passeios) Text(passeio)
    }
}
```

```text
criou o repositório
tela: Rex às 8h | Bia às 9h
```

Ninguém escreveu `AgendaViewModel(...)`. A corrente foi montada na compilação: ViewModel, repositório, relógio. `@AndroidEntryPoint` é necessário nas classes que o **Android** cria, como a Activity.

## Quanto tempo dura cada peça

Sem escopo, cada pedido recebe um objeto **novo**. Com escopo, o mesmo é reaproveitado enquanto o dono existir:

| Escopo | A mesma peça durante | Use para |
| --- | --- | --- |
| nenhum | Nada. É nova a cada pedido | Caso de uso, conversor |
| `@Singleton` | A vida do aplicativo | Banco, cliente de rede, repositório com cache |
| `@ActivityRetainedScoped` | A Activity, contando os giros | Dado de uma sessão de tela |
| `@ViewModelScoped` | O ViewModel | O que dois casos de uso da tela dividem |

Escopo é para o que **guarda** algo ou é caro de criar. `@Singleton` em tudo prende memória à toa.

## O erro chega cedo

Tirando o `@Binds` da interface, a compilação para:

```kotlin Falta.kt
import android.app.Application
import androidx.lifecycle.ViewModel
import dagger.hilt.android.HiltAndroidApp
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject

interface Passeios

@HiltViewModel
class AgendaViewModel @Inject constructor(val passeios: Passeios) : ViewModel()

@HiltAndroidApp
class Passeador : Application()
```

```text
e: [ksp] Passeador_HiltComponents.java:137: [Dagger/MissingBinding] Passeios cannot be provided without an @Provides-annotated method.

    Passeios is injected at
        [Passeador_HiltComponents.ViewModelC] AgendaViewModel(passeios)
...
```

A mensagem é comprida, e a primeira linha basta: falta quem forneça `Passeios`.

## Um parâmetro que só a tela sabe

O id do cão vem da [navegação](/conceitos/navegacao-com-tipos-em-kotlin), e o Hilt não tem como adivinhar. É a injeção **assistida**: ele entrega umas peças, e você, outras.

```kotlin FichaViewModel.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.hilt.lifecycle.viewmodel.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import dagger.assisted.Assisted
import dagger.assisted.AssistedFactory
import dagger.assisted.AssistedInject
import dagger.hilt.android.lifecycle.HiltViewModel

@HiltViewModel(assistedFactory = FichaViewModel.Fabrica::class)
class FichaViewModel @AssistedInject constructor(
    @Assisted val caoId: Int,
    private val passeios: Passeios,
) : ViewModel() {
    @AssistedFactory
    interface Fabrica {
        fun criar(caoId: Int): FichaViewModel
    }
}

@Composable
fun RotaFicha(caoId: Int) {
    val vm = hiltViewModel<FichaViewModel, FichaViewModel.Fabrica> { it.criar(caoId) }
    Text("Cão ${vm.caoId}")
}
```

> [!nao] Injetar no campo quando dá para usar o construtor
>
> `@Inject lateinit var passeios: Passeios` esconde a dependência e só funciona depois que o Hilt passou. Num teste, a classe nasce pela metade. Use campo só onde o Android constrói o objeto, como na Activity.

> [!atencao] O domínio não precisa conhecer o Hilt
>
> `@Inject` vem de um pacote padrão do Java, `javax.inject`, sem nada de Android. Dá para usá-lo no módulo de domínio sem virar a [seta da dependência](/conceitos/a-regra-da-dependencia-em-kotlin). `@Module` e `@HiltViewModel`, não: esses ficam nas camadas de fora.
