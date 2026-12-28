> [!definicao]
>
> Uma **Activity** é a janela em que o seu aplicativo aparece. Você não a cria com um construtor: o **Android** cria, mostra, esconde e destrói. A cada passo, ele chama uma função sua. Essa sequência é o **ciclo de vida**.

> [!analogia] Uma loja de rua
>
> De manhã, o dono **monta** a loja. Depois **levanta a porta**: quem passa já vê a vitrine. Então **atende**. Se o telefone toca, ele para de atender por um instante, com a porta aberta. No almoço, **baixa a porta**. Um dia, a loja **fecha de vez** e o ponto é devolvido. Ninguém desmonta as prateleiras a cada almoço, e ninguém deixa a luz acesa com a porta baixada.

```animacao
loja-de-rua-kt
```

## Os seis avisos

| Função | Na loja | Na tela |
| --- | --- | --- |
| `onCreate` | Montar a loja | Nasceu. Preparar tudo, uma vez |
| `onStart` | Levantar a porta | Vai ficar visível |
| `onResume` | Atender | Está na frente, recebendo toques |
| `onPause` | Atender o telefone | Perdeu o foco. Pode ainda ser vista |
| `onStop` | Baixar a porta | Ninguém mais vê |
| `onDestroy` | Devolver o ponto | Vai deixar de existir |

## Ver acontecer

```kotlin TelaDaAgenda.kt
import android.os.Bundle
import android.util.Log
import androidx.activity.ComponentActivity

class TelaDaAgenda : ComponentActivity() {
    private fun conta(passo: String) = Log.d("Passeador", passo)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        conta("onCreate")
    }

    override fun onStart() { super.onStart(); conta("onStart") }
    override fun onResume() { super.onResume(); conta("onResume") }
    override fun onPause() { super.onPause(); conta("onPause") }
    override fun onStop() { super.onStop(); conta("onStop") }
    override fun onDestroy() { super.onDestroy(); conta("onDestroy") }
}
```

A pessoa abre o aplicativo, vai para a tela inicial do celular, volta e fecha:

```text Logcat
--- abre
D/Passeador: onCreate
D/Passeador: onStart
D/Passeador: onResume
--- vai para a tela inicial
D/Passeador: onPause
D/Passeador: onStop
--- volta
D/Passeador: onStart
D/Passeador: onResume
--- fecha
D/Passeador: onPause
D/Passeador: onStop
D/Passeador: onDestroy
```

Na volta, **não** houve `onCreate`: a loja já estava montada.

O `super.` não é enfeite. Sem ele, a classe mãe não faz a parte dela, e o Android lança `SuperNotCalledException`.

## O que pôr em cada par

Os avisos andam em **pares**. O que você liga na ida, desliga na volta correspondente:

| Ligou em | Desligue em | Exemplo |
| --- | --- | --- |
| `onCreate` | `onDestroy` | O que dura a tela toda |
| `onStart` | `onStop` | Mapa, atualização de posição |
| `onResume` | `onPause` | Câmera, que só um usa por vez |

> [!nao] Confiar no onDestroy para salvar
>
> O Android pode encerrar o processo inteiro **sem** chamar `onDestroy`. Dado importante se salva quando muda, ou no máximo no `onStop`.

`onPause` deve ser curtíssimo. Quando outra tela abre, ela **espera** o seu `onPause` terminar. Gravar no banco ali trava a troca.

## No Compose

Numa tela em Compose, você quase nunca sobrescreve essas funções. Um efeito faz o par dentro da própria tela:

```kotlin Mapa.kt
import android.util.Log
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.lifecycle.compose.LifecycleStartEffect

@Composable
fun MapaDoPasseio(cao: String) {
    LifecycleStartEffect(cao) {
        Log.d("Passeador", "GPS ligado para $cao")
        onStopOrDispose { Log.d("Passeador", "GPS desligado") }
    }
    Text("Mapa de $cao")
}
```

A mesma ida e volta à tela inicial:

```text Logcat
D/Passeador: GPS ligado para Rex
D/Passeador: GPS desligado
D/Passeador: GPS ligado para Rex
D/Passeador: GPS desligado
```

Ligar e desligar ficaram **juntos**, e é difícil esquecer um. O assunto continua em [efeitos colaterais](/conceitos/efeitos-colaterais-no-compose).

## Quantas Activities ter?

Antes, cada tela era uma Activity. Hoje a orientação oficial é **uma só**, com a [navegação](/conceitos/navegacao-no-compose) acontecendo dentro dela. Uma segunda aparece em casos especiais, como uma tela que outros aplicativos abrem.

> [!atencao] Pausada não quer dizer escondida
>
> Com duas janelas lado a lado, ou com um aviso por cima, a tela pode estar **pausada e totalmente visível**. Quem para o vídeo no `onPause` deixa um retângulo congelado na frente da pessoa. Para o que se vê, use o par `onStart` e `onStop`.
