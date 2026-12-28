> [!definicao]
>
> Um **efeito colateral** é tudo o que uma função composable faz **além de descrever a tela**: iniciar um relógio, ligar o GPS, mostrar um aviso. Como a função pode rodar muitas vezes, essas ações precisam de um lugar próprio, com hora de **começar** e de **desfazer**.

> [!analogia] A entrada e a saída do hotel
>
> Você chega ao hotel e faz **uma vez** a entrada: recebe a chave, ligam a luz do quarto. Circula pelo prédio o dia inteiro, passa vinte vezes pela recepção, e ninguém repete a entrada. Na **saída**, devolve a chave e apagam a luz. Trocou de quarto? Saída do antigo e entrada no novo. O efeito é essa recepção, e a **chave** é o número do quarto.

```animacao
entrada-e-saida-do-hotel-kt
```

## O que dá errado sem efeito

`servidor.buscar(id)` no corpo do composable chama o servidor a **cada** recomposição. Uma animação na tela, e são 60 chamadas por segundo.

## LaunchedEffect: começar algo

Abre uma [coroutine](/conceitos/o-que-sao-coroutines-em-kotlin) quando a peça entra na tela, e a **cancela** quando sai:

```kotlin Cronometro.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import kotlinx.coroutines.delay

@Composable
fun Cronometro(cao: String) {
    var segundos by remember(cao) { mutableIntStateOf(0) }

    LaunchedEffect(cao) {
        println("começou a contar para $cao")
        try {
            while (true) {
                delay(1_000)
                segundos++
            }
        } finally {
            println("parou de contar para $cao")
        }
    }
    Text("$cao: $segundos s")
}
```

Três segundos com o Rex, troca para a Bia, e fecha a tela:

```text
começou a contar para Rex
tela: Rex: 3 s
parou de contar para Rex
começou a contar para Bia
tela: Bia: 1 s
parou de contar para Bia
```

A tela se redesenhou a cada segundo, e o efeito **não** recomeçou. Só recomeçou quando a **chave**, `cao`, mudou.

## Escolher a chave

| Chave | O efeito recomeça |
| --- | --- |
| `LaunchedEffect(Unit)` | Nunca. Só entra e sai com a peça |
| `LaunchedEffect(cao)` | Quando o cão muda |
| `LaunchedEffect(cao, rota)` | Quando qualquer um dos dois muda |

A regra: **tudo o que muda e é usado dentro** entra na chave. Se um valor é usado e **não** deve recomeçar o efeito, embrulhe-o:

```kotlin Abertura.kt
import androidx.compose.runtime.*
import kotlinx.coroutines.delay

@Composable
fun Abertura(aoTerminar: () -> Unit) {
    val terminar by rememberUpdatedState(aoTerminar)

    LaunchedEffect(Unit) {
        delay(2_000)
        terminar()
    }
}
```

**`rememberUpdatedState`** guarda sempre a versão mais nova da função. Sem ele, depois de dois segundos seria chamada a de quando a tela abriu.

## DisposableEffect: ligar e desligar

Para quem precisa ser **desfeito**. O compilador não deixa esquecer o `onDispose`:

```kotlin TelaAcesa.kt
import android.view.WindowManager
import androidx.activity.compose.LocalActivity
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect

@Composable
fun ManterTelaAcesa() {
    val janela = LocalActivity.current?.window

    DisposableEffect(janela) {
        janela?.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        onDispose { janela?.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) }
    }
}
```

Se o que se liga e desliga deve seguir a tela **visível**, e não só a peça montada, use `LifecycleStartEffect`, mostrado em [Activity e ciclo de vida](/conceitos/activity-e-ciclo-de-vida-em-kotlin).

## Em resposta a um toque

`LaunchedEffect` é um composable, e não pode ser chamado dentro de um `onClick`. Pegue um escopo:

```kotlin Salvar.kt
import androidx.compose.material3.*
import androidx.compose.runtime.*
import kotlinx.coroutines.launch

@Composable
fun BotaoSalvar(avisos: SnackbarHostState) {
    val escopo = rememberCoroutineScope()

    Button(onClick = { escopo.launch { avisos.showSnackbar("Salvo") } }) {
        Text("Salvar")
    }
}
```

## Qual usar

| Preciso | Efeito |
| --- | --- |
| Começar um trabalho que pausa, ao entrar | `LaunchedEffect` |
| Registrar e depois retirar o registro | `DisposableEffect` |
| Fazer algo num clique | `rememberCoroutineScope` |
| Contar o novo valor a algo fora do Compose | `SideEffect`, que roda após cada recomposição |
| Mostrar um [Flow](/conceitos/flow-em-kotlin) do ViewModel | Nenhum: `collectAsStateWithLifecycle()` |

> [!nao] Gravar dados com o escopo da tela
>
> A pessoa toca em Salvar e fecha a tela. O `rememberCoroutineScope` é cancelado, e a gravação para no meio. Trabalho que precisa terminar é do [ViewModel](/conceitos/viewmodel-em-kotlin), ou do [WorkManager](/conceitos/workmanager-em-kotlin).

> [!atencao] Carregar dados com LaunchedEffect(Unit) recarrega no giro
>
> A peça sai e entra de novo quando a tela gira, e o efeito também. A busca roda outra vez, e a lista pisca. Deixe a carga no ViewModel, que sobrevive ao giro, e faça a tela só **observar**. Se há muitos `LaunchedEffect` numa tela, é sinal de que ela está decidindo coisas demais.
