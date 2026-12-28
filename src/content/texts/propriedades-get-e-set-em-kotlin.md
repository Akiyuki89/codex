> [!definicao]
>
> Uma **propriedade** é um dado do objeto. Por trás dela há duas portas: o **`get`**, que responde quando alguém lê, e o **`set`**, que recebe quando alguém grava. O Kotlin cria as duas sozinho, e você pode trocar por versões suas.

> [!analogia] O termostato do quarto
>
> Você gira o botão para 50 °C. O termostato **não obedece**: ele tem um máximo e para em 30. Isso é o `set`, que confere antes de guardar. E no visor aparece “confortável” ou “frio”. Ninguém gravou essa palavra: ela é **calculada** a cada vez que você olha. Isso é o `get`.

```animacao
termostato-do-quarto-kt
```

## Calcular ao ler

```kotlin Passeio.kt
class Passeio(val metros: Int, val minutos: Int) {
    val quilometros: Double
        get() = metros / 1000.0

    val rapido: Boolean
        get() = metros / minutos > 80
}

fun main() {
    val passeio = Passeio(metros = 2700, minutos = 30)
    println(passeio.quilometros)
    println(passeio.rapido)
}
```

```text
2.7
true
```

`quilometros` não ocupa espaço no objeto. É uma conta com cara de dado. Quem usa escreve `passeio.quilometros`, sem parênteses e sem saber a diferença.

Cuidado com um sinal só. `val total = calcular()` calcula **uma vez**, na criação. `val total get() = calcular()` calcula **a cada leitura**.

## Conferir ao gravar

```kotlin Coleira.kt
class Coleira {
    var volume: Int = 5
        set(value) {
            field = value.coerceIn(0, 10)
        }
}

fun main() {
    val coleira = Coleira()
    coleira.volume = 50
    println(coleira.volume)
}
```

```text
10
```

- `value` é o que estão tentando gravar.
- **`field`** é a gaveta real, onde o valor fica. Só existe dentro do `get` e do `set`.

Se você escrever `volume = value` no lugar de `field = value`, o `set` chama **a si mesmo**, para sempre, até a pilha encher.

## Ler de fora, mudar só por dentro

```kotlin Contador.kt
class Contador {
    var voltas: Int = 0
        private set

    fun somar() { voltas++ }
}

fun main() {
    val contador = Contador()
    contador.somar()
    println(contador.voltas)
    contador.voltas = 99
}
```

```text
Contador.kt:12:14: error: cannot access 'voltas': it is private in 'Contador'.
    contador.voltas = 99
             ^^^^^^
```

A leitura passou. A gravação, não. Assim, a **única** maneira de mudar é a função `somar()`, e você sabe onde procurar se o número sair errado.

## Lista que só a classe altera

`private set` não basta para uma lista mutável: a gaveta fica trancada, e mesmo assim qualquer um mexe **dentro** dela. O que se quer é guardar uma lista mutável e **mostrar** uma só de leitura:

```kotlin Agenda.kt
class Agenda {
    val caes: List<String>
        field = mutableListOf()

    fun incluir(nome: String) {
        caes.add(nome)
    }
}

fun main() {
    val agenda = Agenda()
    agenda.incluir("Rex")
    println(agenda.caes)
}
```

```text
[Rex]
```

Por fora, `caes` é `List`. Por dentro, é `MutableList`. Essa escrita, `field =`, ficou estável no Kotlin 2.4. Até lá, usavam-se duas propriedades, e é o que você vai achar na maioria dos projetos:

```kotlin antes do 2.4
class Agenda {
    private val _caes = mutableListOf<String>()
    val caes: List<String> get() = _caes
}
```

O par `_estado` e `estado` aparece em quase todo [ViewModel](/conceitos/viewmodel-em-kotlin) do Android, pelo mesmo motivo.

## Propriedade ou função?

| É propriedade se | É função se |
| --- | --- |
| Descreve o objeto: `idade`, `vazio` | Faz algo: `salvar()` |
| Responde na hora | Pode demorar |
| Duas leituras seguidas dão o mesmo | O resultado varia: `sortear()` |
| Nunca falha | Pode lançar erro |

> [!atencao] Parece barato, mas roda sempre
>
> Um `get()` que filtra uma lista de mil cães faz isso **a cada leitura**. Num item de lista do Compose, lido a cada quadro, vira engasgo na rolagem. Se a conta é pesada e os dados não mudam, guarde o resultado num `val`, ou use [lazy](/conceitos/lateinit-e-lazy-em-kotlin).
