> [!definicao]
>
> Um **teste de arquitetura** é um teste comum que, em vez de executar o aplicativo, **lê o código** dele e confere regras: quem importa quem, como as classes se chamam, onde ficam. Duas bibliotecas fazem isso em Kotlin: a **Konsist**, que lê os arquivos `.kt`, e a **ArchUnit**, que lê as classes compiladas.

> [!analogia] O detector de metais na entrada
>
> O aeroporto podia pôr uma placa: “não traga facas”. Todos leriam, e alguém esqueceria uma na mochila. Então há um **detector**, por onde **todos** passam, sempre, inclusive o chefe da segurança. Ele não discute, não cansa na sexta-feira e apita na hora, mostrando **em qual bolso**.

```animacao
detector-na-entrada-kt
```

## Setas que apontam para dentro

```kotlin RegrasDeArquitetura.kt
import com.lemonappdev.konsist.api.Konsist
import com.lemonappdev.konsist.api.architecture.KoArchitectureCreator.assertArchitecture
import com.lemonappdev.konsist.api.architecture.Layer
import com.lemonappdev.konsist.api.verify.assertTrue
import kotlin.test.Test

class RegrasDeArquitetura {
    @Test
    fun `as setas apontam para o domínio`() {
        Konsist.scopeFromProduction().assertArchitecture {
            val dominio = Layer("domínio", "br.com.passeador.dominio..")
            val dados = Layer("dados", "br.com.passeador.dados..")
            val app = Layer("app", "br.com.passeador.app..")

            dominio.dependsOnNothing()
            dados.dependsOn(dominio)
            app.dependsOn(dominio, dados)
        }
    }
}
```

Os dois pontos no fim, `dominio..`, querem dizer “este pacote e tudo dentro dele”. Uma pessoa com pressa cria este arquivo:

```kotlin dominio/ListarPasseios.kt
package br.com.passeador.dominio

import br.com.passeador.dados.criarPasseios

class ListarPasseios {
    operator fun invoke() = criarPasseios().deHoje()
    fun limparCache() = Unit
}
```

O teste falha e aponta a linha:

```text (caminhos encurtados)
'as setas apontam para o domínio' test has failed.
'domínio' layer should not depend on anything but has dependencies in files:
└── File ListarPasseios.kt
    └── Import br.com.passeador.dados.criarPasseios (ListarPasseios.kt:3:1)
```

## Regras do seu time

A Konsist lê nomes, funções e visibilidade. O combinado “caso de uso tem uma só função pública” vira teste:

```kotlin RegrasDeArquitetura.kt (outra função)
@Test
fun `caso de uso tem uma só função pública`() {
    Konsist.scopeFromProduction()
        .classes()
        .filter { it.resideInPackage("..dominio..") && it.name.matches(Regex("(Marcar|Encerrar|Listar).*")) }
        .assertTrue { classe ->
            classe.functions(includeNested = false).count { it.hasPublicOrDefaultModifier } == 1
        }
}
```

```text (caminhos encurtados)
Assert 'caso de uso tem uma só função pública' was violated (1 time). Invalid declarations:
└── Class ListarPasseios ListarPasseios.kt:5:1
```

## A mesma regra na ArchUnit

```kotlin RegrasNoBytecode.kt
import com.tngtech.archunit.core.importer.ClassFileImporter
import com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses
import kotlin.test.Test

class RegrasNoBytecode {
    @Test
    fun `o domínio não conhece os dados`() {
        val classes = ClassFileImporter().importPackages("br.com.passeador")

        noClasses().that().resideInAPackage("..dominio..")
            .should().dependOnClassesThat().resideInAnyPackage("..dados..", "..app..")
            .check(classes)
    }
}
```

```text
Architecture Violation [Priority: MEDIUM] - Rule 'no classes that reside in a package
'..dominio..' should depend on classes that reside in any package ['..dados..', '..app..']'
was violated (1 times):
Method <br.com.passeador.dominio.ListarPasseios.invoke()> calls method
<br.com.passeador.dados.PasseiosNaMemoriaKt.criarPasseios()> in (ListarPasseios.kt:6)
```

Repare que ela aponta a linha **6**, a do uso, e a Konsist apontou a **3**, a do `import`.

| | Konsist | ArchUnit |
| --- | --- | --- |
| Lê | O texto dos arquivos `.kt` | As classes compiladas |
| Enxerga | `internal`, `data class`, nomes de parâmetro, comentários | Chamadas de verdade, inclusive de Java |
| Não enxerga | Um uso sem `import`, no mesmo pacote | O que o compilador apagou |

As duas rodam no computador, em segundos, junto dos testes comuns.

## Que regras valem um teste

- A direção das camadas. É a primeira e, às vezes, a única necessária.
- “Uma funcionalidade não importa outra.”
- “Ninguém usa `android.util.Log` direto.”
- “Todo `ViewModel` termina com esse nome e recebe um repositório por interface.”

Se a regra pode ser um [módulo do Gradle](/conceitos/projeto-em-varios-modulos-em-kotlin), prefira o módulo: ele avisa enquanto se digita. O teste cobre o que o compilador não sabe.

> [!nao] Quarenta regras no primeiro mês
>
> Cada uma impede alguém de trabalhar por um motivo que ninguém lembra. A equipe aprende a desligar o teste. Comece com **duas**, e só acrescente depois de uma dor real.

> [!atencao] Projeto antigo cheio de furos
>
> Ligar a regra num código com duzentas violações deixa tudo vermelho para sempre. Na ArchUnit, `FreezingArchRule.freeze(regra)` **congela** as que já existem num arquivo e só reclama das novas. O número só pode descer. Com a Konsist, faça uma lista de exceções no próprio teste, e apague um nome por semana.
