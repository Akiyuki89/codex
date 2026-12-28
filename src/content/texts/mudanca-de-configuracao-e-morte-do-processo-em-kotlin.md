> [!definicao]
>
> Duas coisas desmontam a sua tela sem a pessoa pedir. Uma **mudança de configuração**: ela girou o aparelho, trocou o idioma ou ligou o modo escuro, e o Android **recria a Activity**. E a **morte do processo**: o aplicativo estava em segundo plano, faltou memória, e o Android o **encerrou inteiro**. Nos dois casos, a pessoa espera voltar e achar tudo igual.

> [!analogia] O jogo de tabuleiro interrompido
>
> Na primeira vez, a mãe pede para **virar a mesa** de lado: vocês tiram o tabuleiro, viram a mesa e montam de novo. As peças ficaram **na mão**, e o jogo segue. Na segunda, chega visita e o jogo vai **todo para o armário**. Dias depois, só dá para continuar porque alguém **anotou num papel** a rodada e o placar. E ninguém anota a posição de cada carta: só o que basta para remontar.

```animacao
jogo-interrompido-kt
```

## Três contadores, dois desastres

```kotlin Contadores.kt
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.lifecycle.ViewModel

class PasseioViewModel : ViewModel() {
    var voltas by mutableIntStateOf(0)
}

class TelaDoPasseio : ComponentActivity() {
    private val vm: PasseioViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            var comum by remember { mutableIntStateOf(0) }
            var salvo by rememberSaveable { mutableIntStateOf(0) }

            Column {
                Text("remember $comum")
                Text("ViewModel ${vm.voltas}")
                Text("rememberSaveable $salvo")
                Button(onClick = { comum++; salvo++; vm.voltas++ }) { Text("Volta") }
            }
        }
    }
}
```

A pessoa toca três vezes. Depois gira a tela. Em outro momento, o Android encerra o processo e ela volta ao aplicativo:

```text
antes:   remember 3 | ViewModel 3 | rememberSaveable 3
girou:   remember 0 | ViewModel 3 | rememberSaveable 3
morreu:  remember 0 | ViewModel 0 | rememberSaveable 3
```

## O que sobrevive a quê

| Onde está | Girar a tela | Morte do processo | Cabe |
| --- | --- | --- | --- |
| [`remember`](/conceitos/remember-e-mutablestateof-em-kotlin) | Perde | Perde | O que couber na memória |
| [`ViewModel`](/conceitos/viewmodel-em-kotlin) | **Fica** | Perde | O que couber na memória |
| [`rememberSaveable`](/conceitos/remembersaveable-em-kotlin) e `SavedStateHandle` | **Fica** | **Fica** | Pouco: um id, um texto digitado |
| [Banco](/conceitos/room) ou [DataStore](/conceitos/datastore-em-kotlin) | **Fica** | **Fica** | O tamanho do disco |

E se a pessoa **fecha** o aplicativo de propósito, arrastando-o para fora da lista? Só o disco fica. É o certo: ela terminou.

## Como isso acontece por dentro

Antes de esconder a tela, o Android pede: “anote o que precisa para se remontar”. É o **`onSaveInstanceState`**. As anotações vão para um **`Bundle`**, um pacote que o **sistema** guarda, fora do seu processo. Quando a tela renasce, ele chega como o parâmetro de `onCreate`. `rememberSaveable` usa esse mesmo pacote.

**O processo morre e volta**

```fluxo
A pessoa abre outro aplicativo
O Android guarda o Bundle da sua tela
Falta memória, e o seu processo é encerrado
A pessoa volta pela lista de recentes
Processo novo, Activity nova, mesmo Bundle
```

O pacote é pequeno porque atravessa a fronteira entre processos. Se passar do limite, o aplicativo cai com `TransactionTooLargeException`. Guarde **o id do cão**, e busque o cão de novo.

## Como testar

- **Giro**: gire. Teste também trocar para o modo escuro e aumentar a fonte.
- **Morte do processo**: abra o aplicativo, vá para a tela inicial e rode no terminal:

```bash
adb shell am kill br.com.passeador
```

Volte pela lista de recentes. É o defeito mais comum que ninguém testa, porque na mesa do programador sobra memória.

Fechar pelo botão **Stop** do Android Studio **não** serve: ele equivale a fechar de vez.

> [!nao] Travar a tela em pé para fugir do assunto
>
> O giro some, e o resto fica: idioma, modo escuro, janela dividida, dobrar o aparelho e a morte do processo. E, nas telas grandes, o Android atual **ignora** esse pedido.

> [!atencao] onDestroy não avisa qual dos dois foi
>
> Na Activity, `isChangingConfigurations` diz se a destruição é só um giro. Você raramente precisa dela, porque o ViewModel já faz essa conta: ele só é encerrado quando a tela vai embora de verdade. Se um ViewModel seu recomeça a cada giro, desconfie: ele deve estar sendo criado **à mão**, com o construtor, e não por `viewModels()` ou `viewModel()`.
