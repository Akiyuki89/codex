> [!definicao]
>
> O Compose convive com as telas antigas, feitas de `View` e [XML](/conceitos/fragments-e-telas-em-xml-em-kotlin), nos **dois sentidos**. **`ComposeView`** põe Compose dentro de uma tela antiga. **`AndroidView`** põe uma `View` antiga dentro do Compose. Com isso, um projeto grande migra **aos poucos**, sem parar.

> [!analogia] O adaptador de tomada
>
> A casa antiga tem tomadas de um tipo, e o aparelho novo veio com outro plugue. Você não quebra as paredes no mesmo dia: compra um **adaptador**. Existe o que serve o aparelho novo na tomada velha, e o que faz o contrário. A energia que passa é a mesma. E, conforme cada cômodo é reformado, um adaptador vai para a gaveta.

```animacao
adaptador-de-tomada-kt
```

## Novo dentro do antigo

No XML, a peça nova é uma `View` como as outras:

```xml res/layout/tela_antiga.xml
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical">

    <TextView
        android:id="@+id/titulo"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:text="@string/app_name" />

    <androidx.compose.ui.platform.ComposeView
        android:id="@+id/parte_nova"
        android:layout_width="match_parent"
        android:layout_height="wrap_content" />
</LinearLayout>
```

No código, ela ganha um conteúdo:

```kotlin TelaAntiga.kt
import android.os.Bundle
import android.view.View
import androidx.compose.material3.*
import androidx.compose.ui.platform.ViewCompositionStrategy
import androidx.fragment.app.Fragment
import br.com.passeador.R
import br.com.passeador.databinding.TelaAntigaBinding

class TelaAntiga : Fragment(R.layout.tela_antiga) {
    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        val tela = TelaAntigaBinding.bind(view)
        tela.titulo.text = "Agenda (XML)"

        tela.parteNova.setViewCompositionStrategy(
            ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed
        )
        tela.parteNova.setContent {
            MaterialTheme {
                Button(onClick = { tela.titulo.text = "Rex marcado" }) { Text("Marcar (Compose)") }
            }
        }
    }
}
```

O botão é Compose. O título que ele muda é XML:

```text
XML: Agenda (XML)  |  Compose: Marcar (Compose)
XML: Rex marcado  |  Compose: Marcar (Compose)
```

O `setViewCompositionStrategy` diz **quando descartar** a parte em Compose. Num [Fragment](/conceitos/fragments-e-telas-em-xml-em-kotlin), a tela é destruída antes do Fragment. Essa opção acompanha a vida da **tela**, e evita que o conteúdo suma no meio de uma animação de saída.

Se o Fragment inteiro já é Compose, dispense o XML: devolva `content { MinhaTela() }`, da biblioteca `fragment-compose`, em `onCreateView`.

## Antigo dentro do novo

Seu aplicativo tem um medidor feito como `View`, e não há tempo de refazê-lo:

```kotlin Medidor.kt
import android.content.Context
import android.widget.ProgressBar
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView

@Composable
fun Medidor(minutos: Int, modifier: Modifier = Modifier) {
    AndroidView(
        modifier = modifier,
        factory = { contexto ->
            println("  factory: criou a View")
            ProgressBar(contexto, null, android.R.attr.progressBarStyleHorizontal).apply { max = 60 }
        },
        update = { barra ->
            println("  update: progress = $minutos")
            barra.progress = minutos
        },
    )
}
```

```text
estreia
  factory: criou a View
  update: progress = 10
minutos = 25
  update: progress = 25
minutos = 40
  update: progress = 40
```

- **`factory`** cria a `View`. Roda **uma vez**.
- **`update`** passa o estado do Compose para ela. Roda no começo e a cada mudança do que foi lido ali.

No sentido contrário, um ouvinte da `View` avisa o Compose: dentro do `factory`, `setOnClickListener { aoTocar() }`.

Não guarde a `View` num `remember` fora do `AndroidView`. E, se ela precisa ser desligada, como um mapa ou um tocador de vídeo, use o parâmetro `onRelease`.

## Um plano de migração

**Do menor para o maior**

```fluxo
Peças novas já nascem em Compose, dentro de ComposeView
O tema vira um só, e as cores vêm de um lugar
Telas simples são refeitas inteiras
Telas cheias são refeitas pedaço a pedaço, de baixo para cima
Os Fragments que sobraram viram destinos do Navigation 3
```

O que atrapalha a migração quase nunca é o desenho. É a **lógica** dentro da Activity. Uma tela cujo estado já mora num [ViewModel](/conceitos/viewmodel-em-kotlin) troca de roupa numa tarde. A que faz tudo sozinha precisa ser separada antes, o que está em [migrar um projeto antigo](/conceitos/migrar-um-projeto-antigo-aos-poucos-em-kotlin).

> [!nao] Muitos ComposeView pequenos numa lista
>
> Uma lista antiga com um `ComposeView` em cada linha funciona, e soma dois custos. Se a lista rola devagar, migre **a lista inteira** para `LazyColumn`: costuma ser mais curto e mais rápido que ajustar o meio-termo.

> [!atencao] Dois temas, uma confusão
>
> O XML usa o tema de `res/values`, e o Compose usa o `MaterialTheme`. Mude o verde num, e o outro fica para trás. Durante a migração, defina as cores em **um** lugar e faça o outro lê-las: `colorResource(R.color.fundo)` funciona dentro do Compose.
