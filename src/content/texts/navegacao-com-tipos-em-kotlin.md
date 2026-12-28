> [!definicao]
>
> **Navegação com tipos** é descrever cada destino com uma **classe**, em vez de um texto. O que a tela precisa saber vira propriedade, com nome e tipo. O compilador confere, e o destino pode ser guardado, porque é [serializável](/conceitos/kotlinx-serialization-em-kotlin).

> [!analogia] A passagem preenchida
>
> Pedir “me leva para lá” no guichê pode acabar em qualquer lugar. A **passagem de ônibus** tem campos: destino, data, poltrona. O atendente **não consegue** emitir com a data em branco, e a máquina não aceita “terça” no campo da poltrona. Quem embarca com ela na mão não precisa explicar nada ao motorista.

```animacao
passagem-preenchida-kt
```

## Antes: tudo é texto

```kotlin RotasDeTexto.kt
fun rotaDaFicha(id: Int, aba: String) = "ficha/$id?aba=$aba"

fun main() {
    println(rotaDaFicha(7, "vacinas"))
    println("fixa/7?aba=vacinas")
    println("ficha/sete")
    println(rotaDaFicha(7, "peso & altura"))
}
```

```text
ficha/7?aba=vacinas
fixa/7?aba=vacinas
ficha/sete
ficha/7?aba=peso & altura
```

As quatro linhas compilam. A segunda tem um erro de digitação, a terceira manda palavra no lugar de número, e na quarta o `&` parte o endereço ao meio. Você só descobre **abrindo** cada tela.

## Depois: uma classe por destino

```kotlin Destinos.kt
import androidx.navigation3.runtime.NavKey
import kotlinx.serialization.Serializable

enum class Aba { Dados, Vacinas }

@Serializable
sealed interface Destino : NavKey {
    @Serializable data object Agenda : Destino
    @Serializable data class Ficha(val caoId: Int, val aba: Aba = Aba.Dados) : Destino
    @Serializable data class NovoPasseio(val caoId: Int, val minutos: Int) : Destino
}
```

Errar agora é outra história:

```kotlin Erros.kt
fun abrir() {
    Destino.Ficha("sete")
    Destino.NovoPasseio(caoId = 7)
}
```

```text
Erros.kt:2:19: error: argument type mismatch: actual type is 'String', but 'Int' was expected.
    Destino.Ficha("sete")
                  ^^^^^^
Erros.kt:3:13: error: no value passed for parameter 'minutos'.
    Destino.NovoPasseio(caoId = 7)
            ^^^^^^^^^^^
```

A [sealed interface](/conceitos/sealed-class-e-sealed-interface-em-kotlin) não é obrigatória, e ajuda: a lista de telas do aplicativo inteiro fica num arquivo só.

## A pilha com o seu tipo

`rememberNavBackStack` devolve uma lista de `NavKey` qualquer. Para uma pilha que só aceite `Destino`, crie a sua função. E, com o `when`, o compilador cobra **todas** as telas:

```kotlin Pilha.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.saveable.rememberSerializable
import androidx.navigation3.runtime.NavBackStack
import androidx.navigation3.runtime.NavEntry
import androidx.navigation3.ui.NavDisplay
import kotlinx.serialization.serializer

@Composable
fun rememberPilha(inicio: Destino): NavBackStack<Destino> =
    rememberSerializable(serializer = serializer()) { NavBackStack(inicio) }

@Composable
fun Passeador(pilha: NavBackStack<Destino> = rememberPilha(Destino.Agenda)) {
    NavDisplay(
        backStack = pilha,
        onBack = { pilha.removeLastOrNull() },
        entryProvider = { destino ->
            NavEntry(destino) {
                when (destino) {
                    Destino.Agenda -> Button(onClick = { pilha.add(Destino.Ficha(7, Aba.Vacinas)) }) {
                        Text("Vacinas do cão 7")
                    }
                    is Destino.Ficha -> Text("Cão ${destino.caoId}, aba ${destino.aba}")
                    is Destino.NovoPasseio -> Text("${destino.minutos} min com o cão ${destino.caoId}")
                }
            }
        },
    )
}
```

```text
tocou: Cão 7, aba Vacinas
girou: Cão 7, aba Vacinas
```

## O que viaja na passagem

**O id, e não o cão.** `Ficha(cao = rex)` parece prático, e traz três problemas:

- A cópia fica **velha**: alguém edita o Rex, e a tela mostra o antigo.
- A pilha é guardada num pacote pequeno, e um objeto grande estoura o limite.
- Um link de fora nunca traria o objeto. Traria o número.

A tela recebe o id e busca o resto no [repositório](/conceitos/repositorios-e-fontes-de-dados-em-kotlin).

## Links que abrem uma tela

Um **[deep link](/conceitos/deep-links-e-app-links-em-kotlin)** é um endereço que abre o aplicativo numa tela específica: `https://passeador.exemplo/caes/7`. O sistema entrega o endereço à Activity, num [Intent](/conceitos/intents-em-kotlin). Transformá-lo em chave é tarefa sua, e uma função comum resolve:

```kotlin Links.kt
import android.net.Uri
import androidx.core.net.toUri

fun pilhaPara(link: Uri): List<Destino> {
    val partes = link.pathSegments
    val id = partes.getOrNull(1)?.toIntOrNull()

    return when {
        partes.firstOrNull() == "caes" && id != null -> listOf(Destino.Agenda, Destino.Ficha(id))
        else -> listOf(Destino.Agenda)
    }
}

fun main() {
    println(pilhaPara("https://passeador.exemplo/caes/7".toUri()))
    println(pilhaPara("https://passeador.exemplo/caes/sete".toUri()))
    println(pilhaPara("https://passeador.exemplo/promo".toUri()))
}
```

```text
[Agenda, Ficha(caoId=7, aba=Dados)]
[Agenda]
[Agenda]
```

Dois cuidados no exemplo:

- A pilha já nasce com a **Agenda embaixo**. Voltar leva a ela, e não para fora do aplicativo.
- O endereço vem de **qualquer lugar**, até de alguém mal-intencionado. O que não se entende vira a tela inicial. E abrir a ficha 7 não dá direito a **vê-la**: quem confere a permissão é o servidor.

## Na biblioteca anterior

O Navigation Compose usa as mesmas classes: `composable<Ficha> { }` no `NavHost`, `navController.navigate(Ficha(7))` para ir, e `entrada.toRoute<Ficha>()` para ler. Migrar fica mais curto se os destinos já são classes.

> [!nao] Devolver um resultado pela rota
>
> A tela de edição precisa avisar que salvou. Pôr `mensagem: String` na chave da agenda faz a mensagem reaparecer a cada giro. Grave no repositório: a agenda, que o observa, se atualiza sozinha.

> [!atencao] Mudou a classe, mudou o que está guardado
>
> A pilha pode ter sido salva pela versão antiga do aplicativo e lida pela nova. Um campo novo **sem valor padrão** faz a leitura falhar. Dê sempre um padrão aos campos que nascem depois, como `aba` no exemplo.
