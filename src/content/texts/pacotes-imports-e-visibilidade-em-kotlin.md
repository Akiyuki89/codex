> [!definicao]
>
> Um **pacote** é o endereço de um arquivo de código, como `br.passeador.agenda`. O **`import`** traz para perto um nome que mora em outro endereço. A **visibilidade** decide **quem pode usar** cada classe e função.

> [!analogia] O prédio com portaria
>
> Cada morador tem um **endereço**: bloco, andar, apartamento. É o pacote. Quem visita sempre deixa o nome na **portaria** e não repete o endereço toda vez: é o `import`. E há o que é do apartamento, `private`; o que é do prédio inteiro, como a piscina, `internal`; e a calçada, de qualquer pessoa, `public`.

```animacao
predio-com-portaria-kt
```

## O endereço

```kotlin agenda/Horario.kt
package br.passeador.agenda

data class Horario(val hora: Int, val minuto: Int)

fun proximoLivre(): Horario = Horario(9, 30)
```

```kotlin Main.kt
package br.passeador

import br.passeador.agenda.Horario
import br.passeador.agenda.proximoLivre

fun main() {
    val livre: Horario = proximoLivre()
    println(livre)
}
```

```text
Horario(hora=9, minuto=30)
```

O nome costuma ser o endereço de internet da empresa **ao contrário**, para dois projetos não baterem. No Android, algo parecido identifica o aplicativo na loja.

Repare que dá para importar uma **função solta**, e não só classes.

| Escrita | Faz |
| --- | --- |
| `import br.passeador.agenda.Horario` | Traz um nome |
| `import br.passeador.agenda.*` | Traz tudo o que é visível no pacote |
| `import java.util.Date as DataJava` | Traz com **outro nome**, útil quando dois são iguais |

Na prática, a IDE escreve os `import` para você. `println`, `listOf` e companhia não precisam: o compilador já importa a biblioteca padrão.

## Quem pode usar

| Palavra | No topo do arquivo | Dentro de uma classe |
| --- | --- | --- |
| `public` (padrão) | Todo mundo | Todo mundo |
| `internal` | O mesmo **módulo** | O mesmo módulo |
| `protected` | Não se aplica | A classe e as que herdam dela |
| `private` | Só este **arquivo** | Só esta classe |

**Módulo** é uma parte do projeto que é compilada de uma vez. Um projeto simples tem um só. Projetos grandes têm [vários](/conceitos/projeto-em-varios-modulos-em-kotlin), e aí o `internal` brilha.

```kotlin Carteira.kt
class Carteira {
    private var centavos: Long = 0

    fun depositar(valor: Long) {
        require(valor > 0) { "Depósito precisa ser positivo" }
        centavos += valor
    }

    fun saldo(): Long = centavos
}

fun main() {
    val carteira = Carteira()
    carteira.depositar(25_00)
    println(carteira.saldo())
    carteira.centavos = -500
}
```

```text
Carteira.kt:16:14: error: cannot access 'var centavos: Long': it is private in 'Carteira'.
    carteira.centavos = -500
             ^^^^^^^^
```

Só há **uma porta** para mudar o saldo, e ela confere o valor. Se `centavos` fosse público, qualquer tela poderia deixá-lo negativo, e você teria de procurar qual foi.

Para esse caso há um jeito mais curto: `var centavos: Long = 0` seguido de `private set` deixa **ler** de fora e **mudar** só por dentro. Veja [propriedades](/conceitos/propriedades-get-e-set-em-kotlin).

## Feche por padrão

1. Comece com `private`.
2. Outro arquivo do módulo precisa? `internal`.
3. Outro módulo precisa? Aí sim, `public`.

O caminho inverso dói: tirar algo do público quebra quem já usava. O que nunca foi mostrado, você troca quando quiser.

> [!nao] O engano de quem vem do Java
>
> Em Java, sem escrever nada, só o **pacote** enxerga. Em Kotlin, sem escrever nada, **todo mundo** enxerga. E não existe visibilidade “só do pacote”. O substituto é `internal`, junto com módulos menores.

> [!atencao] internal não é segredo
>
> No arquivo compilado, `internal` vira público com um nome esquisito, como `saldo$app`. O Kotlin respeita a cerca, mas um código Java ou uma ferramenta de engenharia reversa passa por ela. Visibilidade serve para **organizar**, e nunca para esconder senha ou chave.
