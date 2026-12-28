> [!definicao]
>
> Antes do Compose, a tela era escrita num arquivo **XML**, e o código mexia nela depois. Cada peça da tela é uma **View**: um texto, um botão. Um **Fragment** é um pedaço de tela com código e ciclo de vida próprios, que se encaixa dentro de uma Activity e pode ser trocado por outro.

> [!analogia] O porta-retratos
>
> A **moldura** fica fixa na parede. A **foto** dentro dela muda: hoje é a praia, amanhã é o cachorro. Trocar a foto não derruba a parede. E, se você guardou a anterior atrás da nova, basta tirar a da frente para voltar. A Activity é a parede, a moldura é um contêiner no XML, e cada Fragment é uma foto.

```animacao
porta-retratos-kt
```

## Por que aprender isso ainda

Projeto novo começa com Compose. Só que a maioria dos aplicativos em produção nasceu antes, e vaga de Android quase sempre inclui **cuidar do que já existe**. Você precisa saber ler, consertar e [migrar aos poucos](/conceitos/compose-e-telas-antigas-juntos).

## Uma tela em XML

```xml res/layout/item_cao.xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:orientation="vertical"
    android:padding="16dp">

    <TextView
        android:id="@+id/nome_do_cao"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content" />

    <Button
        android:id="@+id/botao_passear"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="@string/passear" />
</LinearLayout>
```

| No XML | Quer dizer | No Compose |
| --- | --- | --- |
| `match_parent` | Do tamanho de quem me contém | `fillMaxWidth()` |
| `wrap_content` | Do tamanho do meu conteúdo | O padrão |
| `LinearLayout` vertical | Um embaixo do outro | `Column` |
| `ConstraintLayout` | Peças presas umas nas outras | `ConstraintLayout`, ou linhas e colunas |
| `RecyclerView` | Lista comprida | `LazyColumn` |
| `@+id/...` | Um nome, para o código achar | Não precisa |

## A moldura e a foto

```xml res/layout/tela_com_moldura.xml
<?xml version="1.0" encoding="utf-8"?>
<androidx.fragment.app.FragmentContainerView
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/moldura"
    android:layout_width="match_parent"
    android:layout_height="match_parent" />
```

```kotlin CaoFragment.kt
import android.os.Bundle
import android.util.Log
import android.view.View
import android.widget.TextView
import androidx.fragment.app.Fragment
import androidx.fragment.app.FragmentActivity
import androidx.fragment.app.commit
import br.com.passeador.R

class CaoFragment : Fragment(R.layout.item_cao) {
    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        val nome = requireArguments().getString("nome")
        view.findViewById<TextView>(R.id.nome_do_cao).text = nome
        Log.d("Passeador", "vista de $nome criada")
    }

    override fun onDestroyView() {
        super.onDestroyView()
        Log.d("Passeador", "vista de ${requireArguments().getString("nome")} destruída")
    }

    companion object {
        fun novo(nome: String) = CaoFragment().apply {
            arguments = Bundle().apply { putString("nome", nome) }
        }
    }
}

class TelaComMoldura : FragmentActivity(R.layout.tela_com_moldura) {
    fun mostrar(nome: String) = supportFragmentManager.commit {
        setReorderingAllowed(true)
        replace(R.id.moldura, CaoFragment.novo(nome))
        addToBackStack(null)
    }
}
```

Mostrar o Rex, depois a Bia, e apertar voltar:

```text Logcat
D/Passeador: vista de Rex criada
D/Passeador: vista de Bia criada
D/Passeador: vista de Rex destruída
--- voltar
D/Passeador: vista de Rex criada
D/Passeador: vista de Bia destruída
na moldura: Rex
```

- **`FragmentManager`** é quem troca as fotos. Uma troca se chama **transação**.
- **`addToBackStack`** guarda a troca numa pilha, para o botão voltar desfazer.
- **`arguments`** leva os dados. Nunca ponha parâmetro no construtor: o Android recria o Fragment sozinho, e só sabe chamar o construtor **vazio**.

## As duas vidas

Olhe a saída de novo. Quando a Bia entrou, a **vista** do Rex foi destruída, e o Fragment dele continuou vivo na pilha. Ao voltar, uma vista **nova** foi criada. Um Fragment tem então dois ciclos de vida: o dele e o da vista.

> [!nao] Observar com o ciclo errado
>
> Dentro de um Fragment, um Flow coletado com o ciclo **do Fragment** continua vivo quando a vista morre. Na volta, surge um segundo observador, e a tela atualiza em dobro ou tenta mexer em algo que não existe. Use `viewLifecycleOwner.lifecycleScope` com `repeatOnLifecycle`.

## O mesmo em Compose

```kotlin Cao.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun ItemCao(nome: String, aoPassear: () -> Unit) {
    Column(Modifier.padding(16.dp)) {
        Text(nome)
        Button(onClick = aoPassear) { Text("Passear") }
    }
}
```

Um arquivo, um ciclo de vida e nenhum `findViewById`. É por isso que o caminho novo é esse.

> [!atencao] O FragmentContainerView no lugar de FrameLayout
>
> Código antigo usa um `FrameLayout` como moldura. Funciona, com um defeito visual: a tela que **sai** pode ser desenhada por cima da que entra durante a animação. O `FragmentContainerView` foi feito para isso e corrige a ordem. A troca é de uma palavra no XML.
