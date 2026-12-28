> [!definicao]
>
> Um **vazamento de memória** acontece quando um objeto que **não serve mais** continua preso por alguém que ainda existe. No Android, o caso clássico é a tela: a pessoa fechou, e a Activity inteira segue na memória, com fotos e tudo. O **LeakCanary** é uma biblioteca que percebe isso enquanto você usa o aplicativo e mostra **quem está segurando**.

> [!analogia] O balão preso pelo barbante
>
> Acabou a festa. Os balões soltos **vão embora** sozinhos. Um ficou no teto da sala, dias depois, e ninguém entende o motivo. Você segue o **barbante** com os olhos: ele desce, passa atrás do sofá e termina amarrado no pé da **mesa**. O balão não tem culpa. Quem precisa ser desamarrado está na outra ponta.

```animacao
balao-preso-kt
```

## Fazer um vazar

O **coletor de lixo** da máquina virtual libera sozinho a memória dos objetos. A regra dele é uma só: partindo do que está **vivo** (as threads, os objetos globais), tudo o que dá para alcançar fica. O resto sai.

O `Localizador` do Passeador é um `object`: existe enquanto o processo existir. A tela pede para ser avisada quando o cão muda de lugar:

```kotlin Vazamento.kt
import java.lang.ref.WeakReference

object Localizador {
    private val ouvintes = mutableListOf<(String) -> Unit>()
    fun ouvir(ouvinte: (String) -> Unit) { ouvintes += ouvinte }
    fun parar(ouvinte: (String) -> Unit) { ouvintes -= ouvinte }
}

class TelaDoPasseio {
    private val foto = ByteArray(5_000_000)
    var onde = "parado"
    private val ouvinte: (String) -> Unit = { lugar -> onde = lugar }

    fun abrir() = Localizador.ouvir(ouvinte)
    fun fechar() = Localizador.parar(ouvinte)
}

fun usar(lembrarDeFechar: Boolean): WeakReference<TelaDoPasseio> {
    val tela = TelaDoPasseio()
    tela.abrir()
    if (lembrarDeFechar) tela.fechar()
    return WeakReference(tela)
}

fun main() {
    val esquecida = usar(lembrarDeFechar = false)
    val fechada = usar(lembrarDeFechar = true)
    System.gc()
    println("esquecida ainda existe? ${esquecida.get() != null}")
    println("fechada ainda existe? ${fechada.get() != null}")
}
```

```text
esquecida ainda existe? true
fechada ainda existe? false
```

A **`WeakReference`** é uma referência fraca: ela aponta para o objeto **sem segurá-lo**. Se o coletor o recolher, `get()` passa a devolver `null`. É assim que o LeakCanary descobre o que sobrou.

A tela esquecida não está em nenhuma variável nossa. Quem a prende é a [lambda](/conceitos/lambdas-e-funcoes-de-ordem-superior-em-kotlin): ela mexe em `onde`, que é da tela. Por isso, carrega a tela inteira junto, com os 5 MB da foto.

## Instalar

```kotlin app/build.gradle.kts
dependencies {
    debugImplementation("com.squareup.leakcanary:leakcanary-android:2.14")
}
```

É só isso, sem linha nenhuma de código. O **`debugImplementation`** importa: a biblioteca congela o aplicativo para examinar a memória, e não pode ir para a loja.

**O que ele faz sozinho**

```fluxo
A tela é destruída e entra na lista de vigiados
Passam cinco segundos e o coletor roda
A referência fraca ainda aponta para ela
Ele tira um retrato da memória inteira
Procura o caminho que prende a tela e avisa
```

Ele vigia Activities, Fragments e suas Views, ViewModels e serviços encerrados. Com o aplicativo aberto, espera juntar **cinco** presos. Fora dele, **um** já basta: aperte o botão de início e aguarde a notificação.

## Ler a corrente

O **Shark** é o motor de análise do LeakCanary, e também roda num computador. Demos a ele o retrato de um programa com a `TelaDoPasseio` esquecida. Esta é a resposta, sem as linhas da máquina virtual no começo e sem o número interno da lambda:

```text Resposta do Shark
├─ exemplo.passeador.Localizador class
│    Leaking: UNKNOWN
│    Retaining 5.0 MB in 9 objects
│    ↓ static Localizador.ouvintes
│                         ~~~~~~~~
├─ java.util.ArrayList instance
│    Leaking: UNKNOWN
│    Retaining 5.0 MB in 5 objects
│    ↓ ArrayList[0]
│               ~~~
├─ exemplo.passeador.TelaDoPasseio$$Lambda instance
│    Leaking: UNKNOWN
│    Retaining 5.0 MB in 3 objects
│    ↓ TelaDoPasseio$$Lambda.arg$1
│                            ~~~~~
╰→ exemplo.passeador.TelaDoPasseio instance
     Leaking: YES (This is the leaking object)
     Retaining 5.0 MB in 2 objects
```

Leia de cima para baixo, como o barbante:

1. **O último** (`╰→`) é o balão: quem devia ter ido embora.
2. **Cada seta** (`↓`) é o campo que leva ao próximo.
3. **O sublinhado** (`~~~`) marca os suspeitos. Num deles está o nó.

Em português: o `Localizador` tem uma lista `ouvintes`, a posição 0 guarda uma lambda, e a lambda guarda a tela. Procure então o primeiro nome que é **seu** e que vive **mais** que a tela. Aqui, `ouvintes`: alguém entrou na lista e não saiu.

O mesmo erro costuma aparecer várias vezes. O LeakCanary agrupa pela *signature*, um código calculado sobre os trechos sublinhados. Dez telas presas pelo mesmo nó são **um** conserto.

## Os culpados de sempre

| Quem segura | Por quê | Conserto |
| --- | --- | --- |
| Lista de ouvintes | Inscreveu e não saiu | Sair no lugar que faz par com a entrada |
| `object` com `Context` | Recebeu a Activity | Usar `applicationContext` |
| [ViewModel](/conceitos/viewmodel-em-kotlin) com View ou Activity | Ele sobrevive ao girar da tela | Nunca guardar tela no ViewModel |
| Coroutine em `GlobalScope` | Roda sem dono | Usar o [escopo](/conceitos/coroutinescope-e-contexto-em-kotlin) da tela |
| *Binding* de um [Fragment](/conceitos/fragments-e-telas-em-xml-em-kotlin) | A View morre antes dele | Anular em `onDestroyView` |

No Compose, a entrada e a saída cabem no mesmo bloco. Fica difícil esquecer:

```kotlin TelaDoPasseio.kt
import androidx.compose.material3.Text
import androidx.compose.runtime.*

interface Localizador {
    fun ouvir(ouvinte: (String) -> Unit)
    fun parar(ouvinte: (String) -> Unit)
}

@Composable
fun TelaDoPasseio(localizador: Localizador) {
    var onde by remember { mutableStateOf("parado") }

    DisposableEffect(localizador) {
        val ouvinte: (String) -> Unit = { onde = it }
        localizador.ouvir(ouvinte)
        onDispose { localizador.parar(ouvinte) }
    }
    Text(onde)
}
```

Melhor ainda é não expor ouvintes. Um [`callbackFlow`](/conceitos/callbackflow-em-kotlin) embrulha os dois lados, e o cancelamento da coroutine desinscreve por você.

> [!nao] Nem tudo que cresce é vazamento
>
> Um cache cheio está cumprindo o papel dele. Vazamento é o que **repete**: abra e feche a mesma tela dez vezes, force o coletor no [Profiler](/conceitos/android-studio-profiler) e veja se há dez dela. Se houver uma ou nenhuma, a memória foi para outro lugar.

> [!atencao] `Library Leaks`
>
> O relatório separa os vazamentos **conhecidos** do próprio Android e de bibliotecas. Eles não são culpa do seu código, e raramente há o que fazer. Resolva primeiro os **Application Leaks**.
