> [!definicao]
>
> O Android também roda no **relógio** (Wear OS), na **TV** (Android TV) e no **carro** (Android Auto e Android Automotive OS). A linguagem, o Compose e a sua lógica são os mesmos. O que muda é a **distância** da tela, o jeito de **tocar** nela e o **tempo** de atenção da pessoa.

> [!analogia] A mala de cada viagem
>
> O **guarda-roupa** é um só. Para o fim de semana na praia, vai uma **mochila** com o essencial. Para um mês na serra, uma **mala grande**. Para o acampamento, só o que cabe no carro e que a **regra** do parque permite. Ninguém leva o guarda-roupa inteiro nas costas.

```animacao
mala-de-cada-viagem-kt
```

## Onde e como

| | Relógio | TV | Carro |
| --- | --- | --- | --- |
| Distância | No pulso | Uns 3 metros | Um braço, com os olhos na rua |
| Como se usa | Toque e a coroa | Setas do controle | Toque e voz |
| Atenção | Segundos | Uma noite | Um relance |
| No Passeador | Marcar “voltamos” | Ver os vídeos do Rex | Achar um parque para cães |

## A base é a mesma

Separe o projeto em [módulos](/conceitos/projeto-em-varios-modulos-em-kotlin). As regras e os dados são compartilhados. Cada aparelho tem o seu aplicativo, fino:

```arvore
passeador/
├── dominio/  # regras do passeio
├── dados/  # banco e rede
├── celular/  # aplicativo do celular e do Android Auto
├── relogio/  # aplicativo do Wear OS
└── tv/  # aplicativo da TV
```

## No relógio

O relógio tem o **seu** Material 3, com as mesmas ideias e peças de outra medida. Não misture com o do celular: os nomes são iguais, os pacotes não.

```kotlin RelogioApp.kt
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.wear.compose.foundation.lazy.TransformingLazyColumn
import androidx.wear.compose.foundation.lazy.items
import androidx.wear.compose.foundation.lazy.rememberTransformingLazyColumnState
import androidx.wear.compose.material3.*

data class Volta(val cao: String, val hora: String)

@Composable
fun RelogioApp(voltas: List<Volta>, aoVoltar: (Volta) -> Unit) {
    MaterialTheme {
        AppScaffold {
            val estado = rememberTransformingLazyColumnState()
            ScreenScaffold(scrollState = estado) { margem ->
                TransformingLazyColumn(state = estado, contentPadding = margem) {
                    item { ListHeader { Text("Na rua agora") } }
                    items(voltas) { volta ->
                        Button(
                            onClick = { aoVoltar(volta) },
                            modifier = Modifier.fillMaxWidth(),
                            secondaryLabel = { Text("saiu às ${volta.hora}") },
                        ) { Text(volta.cao) }
                    }
                }
            }
        }
    }
}
```

- **`androidx.wear.compose:compose-material3`** entra **no lugar** do Material 3 do celular.
- **`TransformingLazyColumn`** é a lista do relógio: os itens encolhem perto das bordas, para caber numa tela redonda.
- **`AppScaffold`** cuida da hora no alto. **`ScreenScaffold`**, do indicador de rolagem.

Antes de fazer um aplicativo de relógio, saiba que as [notificações](/conceitos/notificacoes-em-kotlin) do celular **já aparecem** nele, com os botões. Muitas vezes, isso basta.

## Na TV

Não há dedo na tela. A pessoa anda com as **setas**, e o item escolhido precisa **saltar aos olhos**. É o **foco**:

```kotlin TvApp.kt
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.unit.dp
import androidx.tv.material3.*

data class Video(val id: Int, val titulo: String)

@Composable
fun FileiraDeVideos(videos: List<Video>, aoAbrir: (Video) -> Unit) {
    val primeiro = remember { FocusRequester() }
    Column(Modifier.padding(horizontal = 48.dp, vertical = 27.dp)) {
        Text("Passeios da semana", style = MaterialTheme.typography.headlineMedium)
        LazyRow(horizontalArrangement = Arrangement.spacedBy(20.dp), contentPadding = PaddingValues(24.dp)) {
            items(videos, key = { it.id }) { video ->
                val foco = if (video == videos.first()) Modifier.focusRequester(primeiro) else Modifier
                Card(onClick = { aoAbrir(video) }, modifier = foco.size(268.dp, 151.dp)) {
                    Text(video.titulo, Modifier.padding(16.dp))
                }
            }
        }
    }
    LaunchedEffect(Unit) { if (videos.isNotEmpty()) primeiro.requestFocus() }
}
```

- O **`Card`** de `androidx.tv:tv-material` já cresce quando recebe o foco.
- O **`FocusRequester`** escolhe onde a tela começa. Sem ele, a pessoa aperta a seta e nada parece acontecer.
- As margens largas existem porque algumas TVs **cortam** as bordas da imagem.

No manifesto, a TV pede uma Activity com a categoria `LEANBACK_LAUNCHER`, uma imagem de capa (*banner*) e `android.hardware.touchscreen` com `required="false"`.

## No carro

São **dois** sistemas:

- **Android Auto**: o aplicativo roda no **celular** e aparece na tela do carro.
- **Android Automotive OS**: o Android está **dentro** do carro. O aplicativo é instalado nele.

Nos dois, você **não desenha** a tela. Escolhe um **modelo** da **Car App Library**, preenche, e o carro o mostra, seguindo as regras contra distração:

```kotlin ParquesScreen.kt
import android.content.Intent
import androidx.car.app.CarAppService
import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.Session
import androidx.car.app.model.*
import androidx.car.app.validation.HostValidator

class ParquesScreen(carro: CarContext, private val parques: Map<String, String>) : Screen(carro) {
    override fun onGetTemplate(): Template {
        val lista = ItemList.Builder()
        parques.forEach { (nome, distancia) ->
            lista.addItem(Row.Builder().setTitle(nome).addText(distancia).build())
        }
        return ListTemplate.Builder()
            .setHeader(Header.Builder().setTitle("Parques para cães").build())
            .setSingleList(lista.build())
            .build()
    }
}

class PasseadorCarService : CarAppService() {
    override fun createHostValidator(): HostValidator =
        HostValidator.Builder(applicationContext)
            .addAllowedHosts(androidx.car.app.R.array.hosts_allowlist_sample)
            .build()

    override fun onCreateSession() = object : Session() {
        override fun onCreateScreen(intent: Intent): Screen =
            ParquesScreen(carContext, mapOf("Praça das Flores" to "600 m", "Parque do Lago" to "2,1 km"))
    }
}
```

O `createHostValidator` diz **quem** pode se conectar ao serviço, que é aberto a outros aplicativos. A lista usada é a de exemplo da própria biblioteca. Confira-a antes de publicar.

O modelo é um objeto, e dá para testar sem carro:

```kotlin TestarCarro.kt
import androidx.car.app.model.ListTemplate
import androidx.car.app.model.Row
import androidx.car.app.testing.ScreenController
import androidx.car.app.testing.TestCarContext
import androidx.lifecycle.Lifecycle
import androidx.test.core.app.ApplicationProvider

fun main() {
    val carro = TestCarContext.createCarContext(ApplicationProvider.getApplicationContext())
    val tela = ParquesScreen(carro, mapOf("Praça das Flores" to "600 m", "Parque do Lago" to "2,1 km"))
    ScreenController(tela).moveToState(Lifecycle.State.STARTED)

    val modelo = tela.onGetTemplate() as ListTemplate
    println(modelo.header?.title)
    modelo.singleList?.items?.forEach { linha ->
        linha as Row
        println("- ${linha.title}: ${linha.texts.first()}")
    }
}
```

```text
Parques para cães
- Praça das Flores: 600 m
- Parque do Lago: 2,1 km
```

**Nem todo aplicativo pode ir ao carro.** Só entram categorias como navegação, música, mensagens, clima e pontos de interesse. A **agenda** do Passeador não entra. Um mapa de parques para cães pode caber em pontos de interesse. Leia a lista antes de escrever código.

> [!nao] Levar todas as telas
>
> Editar o cadastro do Rex num relógio é um castigo. Escolha a **uma** ação que faz sentido ali e capriche nela. O resto continua no celular.

> [!atencao] Comece pelo mais barato
>
> Para o relógio, notificações bem feitas. Para o carro, se há áudio, um [`MediaSessionService`](/conceitos/audio-e-video-com-media3-em-kotlin) já é boa parte do caminho. Para a TV, um tablet de lado com teclado mostra cedo se as **setas** alcançam tudo.
