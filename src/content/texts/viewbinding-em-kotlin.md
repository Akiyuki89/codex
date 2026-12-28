> [!definicao]
>
> O **ViewBinding** é um recurso da montagem que lê cada tela em XML e gera uma **classe** com as peças dela prontas para usar. `nome_do_cao` no XML vira `nomeDoCao` no Kotlin, já com o tipo certo.

> [!analogia] O chaveiro do manobrista
>
> O primeiro manobrista joga todas as chaves num balde. Para achar a sua, ele remexe, pega uma parecida e só descobre no carro que **não era**. O segundo tem um **quadro com ganchos etiquetados**: placa, modelo, vaga. Olhou, pegou, acertou. `findViewById` é o balde. O ViewBinding é o quadro.

```animacao
chaveiro-do-manobrista-kt
```

## O problema do balde

```kotlin Balde.kt
import android.view.View
import android.widget.ImageView
import br.com.passeador.R

fun mostrarCao(tela: View) {
    val foto = tela.findViewById<ImageView>(R.id.nome_do_cao)
    foto.setImageResource(R.drawable.pata)
}
```

Compila sem nenhum aviso. Quando a tela abre:

```text
ClassCastException: class android.widget.TextView cannot be cast to class android.widget.ImageView
```

O id era de um **texto**, e o código pediu uma **imagem**. E, se o id fosse de outra tela, viria `null`. O compilador não tem como saber.

## Ligar

```kotlin app/build.gradle.kts
android {
    buildFeatures {
        viewBinding = true
    }
}
```

Não há biblioteca para acrescentar. A partir daí, `item_cao.xml` gera `ItemCaoBinding`: o nome do arquivo, com iniciais maiúsculas, mais *Binding*.

## Usar

```kotlin TelaDoCao.kt
import android.os.Bundle
import androidx.activity.ComponentActivity
import br.com.passeador.databinding.ItemCaoBinding

class TelaDoCao : ComponentActivity() {
    private lateinit var tela: ItemCaoBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        tela = ItemCaoBinding.inflate(layoutInflater)
        setContentView(tela.root)

        tela.nomeDoCao.text = "Rex"
        tela.botaoPassear.setOnClickListener {
            tela.nomeDoCao.text = "Rex saiu para passear"
        }
    }
}
```

```text
ao abrir: Rex
depois do toque: Rex saiu para passear
```

- **`inflate`** cria as peças de verdade a partir do XML.
- **`root`** é a peça de fora, a que se entrega para a Activity.
- `tela.nomeDoCao` já é um `TextView`. Pedir `setImageResource` nele **não compila**.

## Por dentro

Não há mágica. A classe gerada chama `findViewById` uma vez para cada peça, confere que todas existem e guarda. É assim, resumida:

```java ItemCaoBinding.java
public final class ItemCaoBinding implements ViewBinding {
  private final LinearLayout rootView;
  public final Button botaoPassear;
  public final TextView nomeDoCao;

  public static ItemCaoBinding inflate(LayoutInflater inflater) { ... }
  public static ItemCaoBinding bind(View rootView) { ... }
}
```

Se faltar um id, `bind` lança `NullPointerException` com a mensagem *Missing required view with ID* e o nome dele.

## No Fragment, com cuidado

A [vista de um Fragment](/conceitos/fragments-e-telas-em-xml-em-kotlin) morre antes dele. Se o binding ficar guardado, ele segura na memória a tela inteira, que já não aparece:

```kotlin FichaFragment.kt
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import br.com.passeador.databinding.ItemCaoBinding

class FichaFragment : Fragment() {
    private var _tela: ItemCaoBinding? = null
    private val tela get() = _tela!!

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?,
    ): View {
        _tela = ItemCaoBinding.inflate(inflater, container, false)
        return tela.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        tela.nomeDoCao.text = "Rex"
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _tela = null
    }
}
```

Este é um dos raros `!!` aceitos: a propriedade só é lida entre `onCreateView` e `onDestroyView`, e fora disso é melhor falhar alto.

> [!nao] Usar o binding dentro de uma coroutine lenta
>
> A busca demora, a pessoa sai da tela, a resposta chega e `tela` já é nula: o aplicativo cai. Lance com `viewLifecycleOwner.lifecycleScope`, que é cancelado junto com a vista.

## Nomes parecidos

| Nome | O que é |
| --- | --- |
| **ViewBinding** | Só acha as peças. É o recomendado para telas em XML |
| **DataBinding** | Escreve expressões **dentro** do XML. Mais lento de montar, e pouco usado hoje |
| ***Kotlin synthetics*** | O jeito antigo, que usava o id direto. Foi **removido** |

> [!atencao] Um passo na direção do Compose
>
> Numa migração, trocar `findViewById` por ViewBinding costuma ser o primeiro commit: é mecânico, não muda nada na tela e limpa o caminho. Depois, um `ComposeView` entra no XML como mais uma peça do binding, e a tela vai sendo [trocada por dentro](/conceitos/compose-e-telas-antigas-juntos).
