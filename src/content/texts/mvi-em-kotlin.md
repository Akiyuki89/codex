> [!definicao]
>
> **MVI** (*Model, View, Intent*) é o [fluxo em um sentido](/conceitos/mvvm-e-fluxo-de-dados-em-um-sentido-em-kotlin) com uma regra a mais: cada pedido da tela é um **objeto**, a **intenção**, e o próximo estado sai de **uma função só**, o **redutor**. Essa “intenção” não tem parentesco com o [Intent](/conceitos/intents-em-kotlin) do Android.

> [!analogia] O protocolo numerado da prefeitura
>
> Você não entra na sala do engenheiro e pede a obra em voz alta. Preenche um **formulário**, que ganha um **número** e entra na fila. Um funcionário pega um de cada vez, olha a **situação atual** do processo e carimba a **nova**. Quando alguém pergunta “por que a obra parou?”, abre-se a pasta: estão lá **todos** os pedidos, na ordem.

```animacao
protocolo-da-prefeitura-kt
```

## As três listas

Um cronômetro de passeio, com tudo o que pode acontecer:

```kotlin Contrato.kt
data class Estado(
    val andando: Boolean = false,
    val segundos: Int = 0,
    val salvando: Boolean = false,
    val erro: String? = null,
)

/** O que a pessoa pode pedir. */
sealed interface Intencao {
    data object Comecar : Intencao
    data object Pausar : Intencao
    data object Salvar : Intencao
}

/** O que pode acontecer com o estado. */
sealed interface Mudanca {
    data object Andou : Mudanca
    data object Parou : Mudanca
    data object PassouUmSegundo : Mudanca
    data object ComecouASalvar : Mudanca
    data object Salvou : Mudanca
    data class NaoSalvou(val motivo: String) : Mudanca
}
```

Quem abre este arquivo sabe **tudo** o que a tela faz, sem ler mais nada.

## O redutor

```kotlin Redutor.kt
fun reduzir(estado: Estado, mudanca: Mudanca): Estado = when (mudanca) {
    Mudanca.Andou -> estado.copy(andando = true, erro = null)
    Mudanca.Parou -> estado.copy(andando = false)
    Mudanca.PassouUmSegundo -> if (estado.andando) estado.copy(segundos = estado.segundos + 1) else estado
    Mudanca.ComecouASalvar -> estado.copy(andando = false, salvando = true, erro = null)
    Mudanca.Salvou -> Estado()
    is Mudanca.NaoSalvou -> estado.copy(salvando = false, erro = mudanca.motivo)
}
```

É uma [função pura](/conceitos/map-filter-e-fold-em-kotlin): mesma entrada, mesma saída, sem buscar nem gravar. Um passeio inteiro cabe num `fold`:

```kotlin Historico.kt
fun main() {
    val historico = listOf(
        Mudanca.Andou, Mudanca.PassouUmSegundo, Mudanca.PassouUmSegundo,
        Mudanca.ComecouASalvar, Mudanca.PassouUmSegundo, Mudanca.NaoSalvou("sem internet"),
    )
    historico.runningFold(Estado(), ::reduzir).forEach(::println)
}
```

```text
Estado(andando=false, segundos=0, salvando=false, erro=null)
Estado(andando=true, segundos=0, salvando=false, erro=null)
Estado(andando=true, segundos=1, salvando=false, erro=null)
Estado(andando=true, segundos=2, salvando=false, erro=null)
Estado(andando=false, segundos=2, salvando=true, erro=null)
Estado(andando=false, segundos=2, salvando=true, erro=null)
Estado(andando=false, segundos=2, salvando=false, erro=sem internet)
```

Repare na sexta linha, igual à quinta. Um segundo atrasado chegou **depois** de parar, e foi ignorado. Esse tipo de caso, que num código comum vira um defeito raro, aqui é uma linha do redutor.

## Quem faz o trabalho

Buscar e gravar não cabem no redutor. O ViewModel recebe a intenção, faz o trabalho e envia mudanças:

```kotlin PasseioViewModel.kt
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import java.io.IOException
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun interface Guardar {
    suspend fun guardar(segundos: Int)
}

class PasseioViewModel(private val passeios: Guardar) : ViewModel() {
    private val _estado = MutableStateFlow(Estado())
    val estado = _estado.asStateFlow()
    private var relogio: Job? = null

    fun enviar(intencao: Intencao) {
        when (intencao) {
            Intencao.Comecar -> comecar()
            Intencao.Pausar -> { relogio?.cancel(); mudar(Mudanca.Parou) }
            Intencao.Salvar -> salvar()
        }
    }

    private fun mudar(mudanca: Mudanca) = _estado.update { reduzir(it, mudanca) }

    private fun comecar() {
        if (relogio?.isActive == true) return
        mudar(Mudanca.Andou)
        relogio = viewModelScope.launch {
            while (true) { delay(1_000); mudar(Mudanca.PassouUmSegundo) }
        }
    }

    private fun salvar() {
        if (estado.value.salvando) return
        relogio?.cancel()
        mudar(Mudanca.ComecouASalvar)
        viewModelScope.launch {
            try {
                passeios.guardar(estado.value.segundos)
                mudar(Mudanca.Salvou)
            } catch (e: IOException) {
                mudar(Mudanca.NaoSalvou("sem internet"))
            }
        }
    }
}
```

A tela recebe `estado` e **uma** função: `Button(onClick = { enviar(Intencao.Salvar) })`.

Começar, três segundos, e Salvar com a internet fora:

```text
Estado(andando=false, segundos=3, salvando=false, erro=sem internet)
```

A gravação falhou, e os três segundos continuam lá, prontos para tentar de novo.

## MVVM ou MVI?

| | MVVM | MVI |
| --- | --- | --- |
| A tela chama | Várias funções | Uma, com um objeto |
| O estado muda | Em cada função | Num lugar só |
| Mais escrita | Não | Sim: intenções e mudanças |
| Reproduzir um defeito | Lendo o código | Repassando o histórico |
| Combina com | A maioria das telas | Editor, jogo, pedido em várias etapas |

A diferença é de **grau**. Um ViewModel com estado único já está a meio caminho. Muitos projetos usam o redutor só nas três telas complicadas, e está certo assim.

> [!nao] Uma biblioteca de MVI no primeiro dia
>
> Há várias, com nomes próprios para cada peça. Elas ajudam times grandes, e escondem que o padrão cabe em trinta linhas. Escreva à mão numa tela, entenda, e só então decida.

> [!atencao] Um registro grátis
>
> Como tudo passa por `mudar`, uma linha ali grava o histórico inteiro: `log("$mudanca")`. Quando um cliente relata uma falha, esse histórico vira o teste: cole a lista no `runningFold` e veja o defeito acontecer. Só não registre dados pessoais.
