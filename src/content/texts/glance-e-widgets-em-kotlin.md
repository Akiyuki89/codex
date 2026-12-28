> [!definicao]
>
> Um **widget** é um pedaço do seu aplicativo que fica na **tela inicial** do aparelho. O **Glance** é a biblioteca para escrevê-lo no estilo do Compose. Só que a tela inicial é **outro aplicativo**: o Glance transforma o seu código numa **descrição**, e é ela que viaja até lá.

> [!analogia] O bilhete na geladeira da avó
>
> Você não mora com ela. Então deixa um **bilhete**: “Consulta quinta, 14h”. Ela lê de passagem, sem ligar para você. Se o horário mudar, o bilhete **não muda sozinho**: você passa lá e troca. E ninguém prende uma carta de três páginas na geladeira. É uma frase, em letra grande.

```animacao
bilhete-na-geladeira-kt
```

## O desenho do widget

```kotlin Widget.kt
import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp
import androidx.glance.*
import androidx.glance.appwidget.*
import androidx.glance.layout.*
import androidx.glance.text.Text

data class Proximo(val cao: String, val hora: String)

interface Agenda {
    suspend fun proximo(): Proximo?
}

class WidgetDoProximo(private val agenda: Agenda) : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val proximo = agenda.proximo()
        provideContent {
            GlanceTheme { Conteudo(proximo) }
        }
    }
}

@Composable
fun Conteudo(proximo: Proximo?) {
    Column(GlanceModifier.fillMaxSize().background(GlanceTheme.colors.widgetBackground).padding(12.dp)) {
        if (proximo == null) {
            Text("Nenhum passeio hoje")
        } else {
            Text("Próximo: ${proximo.cao}")
            Text(proximo.hora)
        }
    }
}
```

Parece Compose, e os imports contam outra história: `androidx.glance.text.Text`, `GlanceModifier`. São **outras peças**, em número menor. Importar o `Text` do Material por engano compila, e falha ao rodar.

O resultado é um `RemoteViews`, o formato que a tela inicial entende. Abrimos esse pacote e montamos como ela faria:

```text
RemoteViews
  FrameLayout
    LinearLayout
      TextView "Próximo: Rex"
      TextView "8h"
RemoteViews
  FrameLayout
    LinearLayout
      TextView "Nenhum passeio hoje"
```

Nenhum composable viajou. O que chegou foram `TextView` comuns, montados pela tela inicial. Por isso não há animação do Compose, `Canvas` nem gesto dentro de um widget.

## Os papéis

O sistema precisa saber que o widget existe. São mais três peças.

**1. O receptor**, que atende quando a pessoa adiciona o widget:

```kotlin Receptor.kt
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver

object AgendaFixa : Agenda {
    override suspend fun proximo() = Proximo("Rex", "8h")
}

class ReceptorDoWidget : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = WidgetDoProximo(AgendaFixa)
}
```

**2. O registro**, no [manifesto](/conceitos/manifesto-e-permissoes-em-kotlin):

```xml AndroidManifest.xml (trecho)
<receiver
    android:name=".ReceptorDoWidget"
    android:exported="true">
    <intent-filter>
        <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
    </intent-filter>
    <meta-data
        android:name="android.appwidget.provider"
        android:resource="@xml/widget_do_proximo" />
</receiver>
```

**3. A ficha técnica**, com o tamanho:

```xml res/xml/widget_do_proximo.xml
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/glance_default_loading_layout"
    android:minWidth="180dp"
    android:minHeight="60dp"
    android:resizeMode="horizontal|vertical"
    android:targetCellWidth="3"
    android:targetCellHeight="1"
    android:widgetCategory="home_screen" />
```

## Trocar o bilhete

O widget não observa o seu banco. Quando o dado muda, **você** avisa:

```kotlin Avisa.kt
import android.content.Context
import androidx.glance.appwidget.updateAll

suspend fun aoSalvarPasseio(contexto: Context, agenda: Agenda) {
    WidgetDoProximo(agenda).updateAll(contexto)
}
```

| Quando | Como |
| --- | --- |
| O aplicativo está aberto e algo mudou | `updateAll`, na hora |
| Com o aplicativo fechado | Um [Worker](/conceitos/workmanager-em-kotlin) que busca e chama `updateAll`, a cada 15 minutos ou mais |
| De tempos em tempos, sem código | `updatePeriodMillis` na ficha, no mínimo a cada 30 minutos |

Não atualize a cada minuto. Um cronômetro na tela inicial gasta a bateria de quem nem está olhando.

## Tocar no widget

```kotlin Toque.kt
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.compose.runtime.Composable
import androidx.glance.Button
import androidx.glance.action.actionStartActivity

class TelaPrincipal : ComponentActivity()

@Composable
fun AbrirAplicativo() {
    Button(text = "Abrir", onClick = actionStartActivity<TelaPrincipal>())
}
```

Ações pequenas, como “marcar como feito”, usam `actionRunCallback`, que roda um código seu sem abrir nada.

> [!nao] Guardar estado numa variável do widget
>
> O seu processo pode morrer um segundo depois de entregar o desenho. A variável vai junto, e o widget continua lá, mostrando o que mostrava. O dado mora no [disco](/conceitos/datastore-em-kotlin), e `provideGlance` o lê de novo a cada vez.

> [!atencao] Planeje o vazio e o velho
>
> O que o widget mostra sem passeio nenhum? E se o aparelho passou dois dias sem internet? Um “8h” de anteontem engana. Mostre a frase do vazio e, quando o dado puder estar velho, a hora da última atualização.
