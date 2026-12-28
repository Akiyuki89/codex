> [!definicao]
>
> Uma **propriedade delegada** é uma propriedade em que **outro objeto** responde à leitura e à gravação. Você escreve `val x by algumaCoisa`, e a `algumaCoisa` cuida do resto.

> [!analogia] O jardineiro contratado
>
> O vaso está na **sua** varanda, e é seu. Mas quem rega, poda e anota quando floriu é o **jardineiro**. Você só olha e diz “que bonito”. Se trocar de jardineiro, o vaso continua no lugar, e o cuidado muda. O `by` é o contrato.

```animacao
jardineiro-do-vaso-kt
```

## Os que vêm prontos

```kotlin Main.kt
import kotlin.properties.Delegates

class Passeio {
    val mapa: String by lazy {
        println("(carregando o mapa)")
        "mapa do Parque"
    }

    var situacao: String by Delegates.observable("agendado") { _, antes, depois ->
        println("$antes -> $depois")
    }

    var minutos: Int by Delegates.vetoable(30) { _, _, novo -> novo in 10..180 }
}

fun main() {
    val passeio = Passeio()
    println(passeio.mapa)
    println(passeio.mapa)

    passeio.situacao = "na rua"
    passeio.situacao = "concluído"

    passeio.minutos = 900
    println(passeio.minutos)
}
```

```text
(carregando o mapa)
mapa do Parque
mapa do Parque
agendado -> na rua
na rua -> concluído
30
```

| Delegado | O que faz |
| --- | --- |
| [`lazy`](/conceitos/lateinit-e-lazy-em-kotlin) | Calcula na primeira leitura e guarda |
| `observable` | Chama o seu bloco **depois** de cada mudança |
| `vetoable` | Pergunta **antes**. Se o bloco devolver `false`, a gravação é ignorada |
| `notNull` | Como `lateinit`, e aceita `Int` |

O `900` foi recusado **em silêncio**. Pense se é isso que você quer: um [set](/conceitos/propriedades-get-e-set-em-kotlin) com `require` faria barulho.

## Um mapa como fonte

```kotlin Main.kt
class Configuracao(valores: Map<String, Any?>) {
    val tema: String by valores
    val notificar: Boolean by valores
}

fun main() {
    val lida = Configuracao(mapOf("tema" to "escuro", "notificar" to true))
    println("${lida.tema}, ${lida.notificar}")
}
```

```text
escuro, true
```

O **nome da propriedade** é a chave procurada. Se faltar, dá erro na leitura.

## O seu delegado

Várias preferências do aplicativo seguem a mesma regra: ler de um lugar, com um valor reserva. Escreva a regra **uma vez**:

```kotlin Preferencia.kt
import kotlin.reflect.KProperty

class Preferencia<T : Any>(private val guardadas: MutableMap<String, Any>, private val padrao: T) {
    @Suppress("UNCHECKED_CAST")
    operator fun getValue(dono: Any?, propriedade: KProperty<*>): T =
        guardadas[propriedade.name] as T? ?: padrao

    operator fun setValue(dono: Any?, propriedade: KProperty<*>, valor: T) {
        guardadas[propriedade.name] = valor
    }
}

class Preferencias(guardadas: MutableMap<String, Any>) {
    var raioEmKm: Int by Preferencia(guardadas, 5)
    var tema: String by Preferencia(guardadas, "claro")
}

fun main() {
    val disco = mutableMapOf<String, Any>()
    val prefs = Preferencias(disco)
    println(prefs.raioEmKm)
    prefs.raioEmKm = 8
    println(disco)
}
```

```text
5
{raioEmKm=8}
```

Quem usa escreve `prefs.raioEmKm = 8`, como em qualquer propriedade. Não há interface a cumprir: bastam as funções **`getValue`** e **`setValue`**, com `operator`. Só leitura? Basta a primeira.

O parâmetro `propriedade` traz o **nome**, e foi ele que virou a chave no mapa.

## Por dentro

O compilador cria um campo escondido com o delegado e troca cada acesso:

**O que acontece ao ler prefs.tema**

```fluxo
prefs.tema
campo escondido tema$delegate
getValue(prefs, a propriedade tema)
valor
```

Há, portanto, um objeto a mais por propriedade e uma chamada a mais por leitura. Para dez preferências, ninguém nota. Para um campo lido milhões de vezes, prefira uma propriedade comum.

## Você vai ver muito no Android

- `var texto by remember { mutableStateOf("") }`, no [Compose](/conceitos/remember-e-mutablestateof-em-kotlin): ler e gravar passam pelo estado, e a tela se redesenha.
- `val viewModel: AgendaViewModel by viewModels()`: o [ViewModel](/conceitos/viewmodel-em-kotlin) é buscado na primeira leitura.

Quando o `by` do Compose aparece sublinhado de vermelho, quase sempre falta importar `getValue` e `setValue`. Agora você sabe por quê.

> [!atencao] Preferência não é banco
>
> O exemplo guarda num mapa, em memória. Num aplicativo, a leitura do disco pode demorar, e uma propriedade **parece** instantânea. É por isso que o [DataStore](/conceitos/datastore-em-kotlin) do Android entrega um fluxo de valores, e não uma propriedade: ele não deixa você esquecer que há um disco no caminho.
