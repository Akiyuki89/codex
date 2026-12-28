> [!definicao]
>
> **`expect`** é uma declaração sem corpo no código **comum**: “preciso de uma função assim”. **`actual`** é a versão de verdade, escrita em **cada plataforma**, com o que ela oferece. O compilador confere se nenhuma ficou de fora.

> [!analogia] A vaga em cada filial
>
> A rede de lojas publica a mesma **vaga**: “gerente, abre às 8h e fecha o caixa”. Cada **filial** contrata uma pessoa da cidade, que faz do jeito de lá. A matriz não sabe o nome de ninguém, só que o cargo está preenchido. E uma filial com a vaga em aberto **não abre as portas**.

```animacao
vaga-em-cada-filial-kt
```

## A vaga

```kotlin commonMain/Reais.kt
expect fun reais(centavos: Long): String

expect val plataforma: String
```

O código comum já pode chamar `reais(6000)`, sem saber quem responde. É preciso que o **pacote** e a **assinatura** sejam os mesmos em todo lugar.

## Quem preenche

Na JVM, e no Android, o Java já sabe escrever dinheiro:

```kotlin jvmMain/Reais.jvm.kt
import java.math.BigDecimal
import java.text.NumberFormat
import java.util.Locale

actual fun reais(centavos: Long): String =
    NumberFormat.getCurrencyInstance(Locale.of("pt", "BR")).format(BigDecimal.valueOf(centavos, 2))

actual val plataforma: String = "Java ${System.getProperty("java.version").substringBefore('.')}"
```

No navegador, quem sabe é o JavaScript:

```kotlin jsMain/Reais.js.kt
actual fun reais(centavos: Long): String {
    val valor = centavos.toDouble() / 100
    return js("valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })") as String
}

actual val plataforma: String = "JavaScript"
```

No iPhone, é o `NSNumberFormatter`, da Apple. O Kotlin o enxerga com o nome original:

```kotlin iosMain/Reais.ios.kt
import platform.Foundation.NSLocale
import platform.Foundation.NSNumber
import platform.Foundation.NSNumberFormatter
import platform.Foundation.NSNumberFormatterCurrencyStyle
import platform.UIKit.UIDevice

actual fun reais(centavos: Long): String {
    val formato = NSNumberFormatter()
    formato.numberStyle = NSNumberFormatterCurrencyStyle
    formato.locale = NSLocale("pt_BR")
    return checkNotNull(formato.stringFromNumber(NSNumber(double = centavos / 100.0)))
}

actual val plataforma: String = "iOS ${UIDevice.currentDevice.systemVersion}"
```

E no Linux, onde não há nada pronto, à mão:

```kotlin linuxX64Main/Reais.linux.kt
actual fun reais(centavos: Long): String {
    val inteiros = (centavos / 100).toString().reversed().chunked(3).joinToString(".").reversed()
    return "R$\u00A0$inteiros,${(centavos % 100).toString().padStart(2, '0')}"
}

@OptIn(kotlin.experimental.ExperimentalNativeApi::class)
actual val plataforma: String = "${Platform.osFamily} ${Platform.cpuArchitecture}"
```

O nome do arquivo com `.jvm`, `.js` e `.ios` é um costume, e evita quatro arquivos com o mesmo nome no editor.

## Faltou alguém

Apagamos a versão do JavaScript e mandamos compilar:

```text
The 'expect' declaration 'passeador.reais' from '<commonMain> for JS' has no 'actual' declaration in module '<passeador:compartilhado> for JS'.
```

O erro vem **antes** de rodar e diz qual alvo ficou sem. É a filial de portas fechadas.

O compilador confere que a função **existe**, e não que faz a mesma coisa. Uma pode escrever `R$ 60,00`, e outra, `R$60.00`. Quem confere isso é um teste em `commonTest`, que roda em todas:

```kotlin commonTest
@Test
fun formataEmReais() = assertEquals("R$\u00A01.234,50", reais(123_450))
```

## Quando usar interface

`expect` dá **uma** versão por plataforma, fixa. Para um serviço, como localização, cofre ou notificação, uma [interface](/conceitos/heranca-e-interfaces-em-kotlin) comum costuma servir melhor:

```kotlin Cofre.kt
interface Cofre {
    fun guardar(chave: String, valor: String)
    fun ler(chave: String): String?
}

class Sessao(private val cofre: Cofre) {
    val logado get() = cofre.ler("token") != null
    fun entrar(token: String) = cofre.guardar("token", token)
}
```

O Android entrega uma versão com o [Keystore](/conceitos/android-keystore), e o iPhone, uma com o Keychain. E o teste entrega uma de mentira, coisa que o `expect` não deixa fazer:

```kotlin Teste.kt
class CofreDeMentira : Cofre {
    private val dados = mutableMapOf<String, String>()
    override fun guardar(chave: String, valor: String) { dados[chave] = valor }
    override fun ler(chave: String) = dados[chave]
}

fun main() {
    val sessao = Sessao(CofreDeMentira())
    println(sessao.logado)
    sessao.entrar("abc")
    println(sessao.logado)
}
```

```text
false
true
```

| | `expect` e `actual` | Interface |
| --- | --- | --- |
| Bom para | Função pequena, sem estado | Serviço com estado ou que precisa de `Context` |
| Trocar no teste | Não dá | Fácil |
| Várias versões na mesma plataforma | Não | Sim |
| Quem confere a falta | O compilador | A montagem do aplicativo |

Uma combinação comum: a interface no código comum e um `expect fun criarCofre(): Cofre` só para montar.

`expect class` também existe, mas está em **Beta**, e o compilador avisa a cada uso. A documentação recomenda a interface sempre que ela bastar.

## Entre o comum e o próprio

Nem tudo é de todos ou de um só. O `iosMain` serve ao iPhone de verdade **e** ao simulador. Há outros meios-termos prontos: `appleMain` junta iPhone e Mac, `nativeMain` junta tudo o que não é JVM nem web. Escreva o `actual` no ponto mais alto que servir, e uma versão só atende vários alvos.

> [!nao] `if (plataforma == "iOS")` no código comum
>
> Funciona, e aos poucos o comum vira uma pilha de `if`. Se o comportamento é diferente, ele é uma **vaga**: declare a função e deixe cada lado responder.

> [!atencao] Procure antes de escrever
>
> Data, arquivo, rede, preferências, registro de logs e identificador único já têm biblioteca para vários alvos. O próprio Kotlin traz `kotlin.uuid.Uuid` e `kotlin.time.Clock`. O melhor `expect` é o que você não precisou criar.
