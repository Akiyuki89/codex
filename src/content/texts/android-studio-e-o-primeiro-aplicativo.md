> [!definicao]
>
> O **Android Studio** é o programa gratuito do Google para criar aplicativos. Ele junta quatro coisas: o editor de código, o **SDK** (o conjunto de peças do Android que o seu código usa), a ferramenta que **monta** o aplicativo e o **emulador**, um celular simulado.

> [!analogia] O simulador da autoescola
>
> Antes de sair na rua, você treina no **simulador**: volante, pedais e uma tela no lugar do para-brisa. Bater ali não amassa nada. Depois você faz a mesma curva **no carro de verdade**, porque o simulador não tem buraco nem chuva. O emulador é o simulador, e o seu celular é a rua. Você vai usar os dois.

```animacao
simulador-da-autoescola-kt
```

## Criar o projeto

1. Baixe em [developer.android.com/studio](https://developer.android.com/studio). O assistente mostra as licenças e baixa o SDK.
2. Escolha **New Project** e o modelo **Empty Activity**. Ele já vem com Kotlin e com o **Jetpack Compose**, a ferramenta atual para desenhar telas.
3. Preencha:

| Campo | Exemplo | Atenção |
| --- | --- | --- |
| Name | Passeador | É o nome que a pessoa vê. Pode mudar depois |
| Package name | `br.com.passeador` | Identifica o aplicativo na loja. **Não muda depois de publicado** |
| Minimum SDK | API 26 | O Android mais antigo aceito. Veja [versões do Android](/conceitos/versoes-do-android-e-do-sdk) |

A primeira montagem baixa bibliotecas e demora. As próximas são bem mais rápidas.

## O menor aplicativo com um botão

Apague o conteúdo de `MainActivity.kt` e escreva:

```kotlin MainActivity.kt
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme { Passeios() }
        }
    }
}

@Composable
fun Passeios() {
    var hoje by remember { mutableIntStateOf(0) }

    Column(Modifier.safeDrawingPadding()) {
        Text("Passeios hoje: $hoje")
        Button(onClick = { hoje++ }) { Text("Mais um") }
    }
}
```

Aperte **Run** (o triângulo verde). O que a tela mostra, antes e depois de dois toques no botão:

```text
Passeios hoje: 0 | Mais um
Passeios hoje: 2 | Mais um
```

## Linha por linha

- **`MainActivity`** é a porta de entrada: a primeira tela que o Android abre. Ela é uma [Activity](/conceitos/activity-e-ciclo-de-vida-em-kotlin).
- **`onCreate`** roda quando a tela nasce.
- **`enableEdgeToEdge()`** deixa o desenho ir até as bordas, por trás do relógio e da barra de baixo. `safeDrawingPadding()` afasta o texto delas.
- **`setContent { ... }`** diz o que desenhar.
- **`@Composable`** marca uma função que descreve um pedaço de tela. Veja [funções composable](/conceitos/funcoes-composable-em-kotlin).
- **`remember` e `mutableIntStateOf`** guardam o número e avisam a tela quando ele muda. Veja [remember e mutableStateOf](/conceitos/remember-e-mutablestateof-em-kotlin).

## Emulador ou celular?

| | Emulador | Celular na mão |
| --- | --- | --- |
| Bom para | Testar vários tamanhos e versões | Sentir o toque e a velocidade reais |
| Câmera, sensores | Simulados | De verdade |
| Como ligar | **Device Manager**, criar um aparelho | Ativar a depuração e plugar o cabo |

No celular, abra as configurações, ache **Número da versão** e toque nele **sete vezes**. Aparece o menu **Opções do desenvolvedor**, com a **Depuração USB**. A partir do Android 11, também dá para conectar sem cabo, pela mesma rede Wi-Fi.

## Se não rodar

| Sintoma | Comece por aqui |
| --- | --- |
| “Gradle sync failed” | Leia a **primeira** mensagem vermelha, e não a última |
| Emulador muito lento | Ative a virtualização do processador na BIOS |
| Celular não aparece | Aceite a pergunta de confiança que surge na tela dele |
| Vermelho em tudo após mudar uma versão | **File > Sync Project with Gradle Files** |

> [!nao] Pacote com.example
>
> O modelo sugere `com.example.passeador`, e a Play Store **recusa** esse começo. Troque já na criação. A tradição é usar o seu endereço de site ao contrário.

> [!atencao] O aplicativo do botão Run é o lento
>
> O Run instala a versão de **depuração**: sem otimização, com ferramentas de inspeção ligadas. Uma lista que engasga ali pode rolar bem na versão final. Só julgue a velocidade [em modo release e num aparelho simples](/conceitos/medir-em-aparelho-fraco-e-em-modo-release-em-kotlin).
