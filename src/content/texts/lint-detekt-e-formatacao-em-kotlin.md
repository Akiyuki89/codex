> [!definicao]
>
> **Análise estática** é ler o código à procura de problemas **sem executá-lo**. No Android, três ferramentas dividem o serviço. O **ktlint** cuida da aparência. O **detekt** cuida dos hábitos do Kotlin. O **Lint** cuida do que é próprio do Android.

> [!analogia] O convite antes da gráfica
>
> O convite de casamento passa por três pessoas antes de ir para a gráfica. A primeira olha **as margens e as letras** e ajeita sem perguntar nada. A segunda lê o **texto** e avisa: “vocês esqueceram a hora”. A terceira conhece **aquele salão** e lembra que a rua fecha aos sábados. Nenhuma foi à festa. Mas depois de impressos trezentos convites, qualquer um desses erros custaria caro.

```animacao
convite-revisado-kt
```

## O arquivo que compila

Ele funciona, e tem cinco problemas de verdade fora os espaços:

```kotlin Fechamento.kt
package br.com.passeador

import kotlin.math.*

class Fechamento( val tutor : String,val minutos: List<Int> ) {
    fun total() : Int {
        var soma = 0
        for (m in minutos) {
            try {
                soma += preco( m )
            } catch (e: Exception) { }
        }
        return soma
    }
    fun primeiro() = minutos.firstOrNull()!!
}
```

## ktlint: a letra

O ktlint segue as [convenções do Kotlin](/conceitos/convencoes-de-codigo-em-kotlin). Rodamos a versão 1.8.0 nesse arquivo:

```text ktlint (o resumo do fim)
Summary error count (descending) by rule:
  standard:parameter-list-spacing: 4
  standard:paren-spacing: 4
  standard:class-signature: 3
  standard:colon-spacing: 2
  standard:comma-spacing: 1
  standard:function-return-type-spacing: 1
  standard:no-wildcard-imports: 1
```

Com `--format`, ele conserta quinze das dezesseis sozinho. A linha da classe virou `class Fechamento(val tutor: String, val minutos: List<Int>) {`. Sobrou o `import` com asterisco: ele não sabe o que você quis importar.

As poucas escolhas ficam num arquivo na raiz do projeto, que o Android Studio também lê:

```ini .editorconfig
root = true

[*.{kt,kts}]
ktlint_code_style = android_studio
max_line_length = 120
ktlint_function_naming_ignore_when_annotated_with = Composable
```

A última linha importa. Função começa com letra minúscula, menos os [composables](/conceitos/funcoes-composable-em-kotlin). Sem ela, cada tela sua é acusada.

## detekt: os hábitos

O detekt ignora espaços e lê o que o código **faz**:

```text detekt (só o nome do arquivo no lugar do caminho)
Fechamento.kt:3:1   kotlin.math.* is a wildcard import. [WildcardImport]
Fechamento.kt:11:22 The caught exception is swallowed. The original exception could be lost. [SwallowedException]
Fechamento.kt:11:22 The caught exception is too generic. [TooGenericExceptionCaught]
Fechamento.kt:11:36 Empty catch block detected. [EmptyCatchBlock]
Fechamento.kt:15:22 Calling !! on a nullable type will throw a NullPointerException at runtime in case the value is null. [UnsafeCallOnNullableType]

Analysis failed with 5 issues.
```

A linha 11 é a grave. Se `preco` falhar para um passeio, o erro some, e a conta do mês sai **menor**, sem ninguém saber. O teste com números bonitos passa. O detekt viu.

O [`!!`](/conceitos/o-operador-de-exclamacao-dupla-em-kotlin) da linha 15 pede mais do que ler o texto: é preciso saber que `firstOrNull` pode devolver nulo. Para isso, use a tarefa que conhece os tipos, `detektMain`, e não a `detekt` simples.

> Em dezembro de 2026, a versão estável do detekt é a 1.23.8, feita para um Kotlin mais antigo. Com o Kotlin 2.5, ela deixou passar esse `!!` no nosso teste. A **2.0.0-alpha.8** pegou. Enquanto a 2.0 não fica pronta, é ela que entende o Kotlin de hoje.

## No Gradle

O plugin **Spotless** roda o ktlint, e o detekt tem o seu:

```kotlin build.gradle.kts
plugins {
    kotlin("jvm") version "2.5.0"
    id("com.diffplug.spotless") version "8.12.0"
    id("dev.detekt") version "2.0.0-alpha.8"
}

spotless {
    kotlin {
        target("src/**/*.kt")
        ktlint("1.8.0")
    }
}

detekt {
    buildUponDefaultConfig = true
    config.setFrom("detekt.yml")
    baseline = file("detekt-baseline.xml")
}
```

| Comando | O que faz |
| --- | --- |
| `./gradlew spotlessApply` | Arruma os arquivos |
| `./gradlew spotlessCheck` | Só confere, e falha se houver algo fora |
| `./gradlew detektMain` | Procura os maus hábitos |
| `./gradlew lint` | Roda o Lint do Android |

O `detekt.yml` guarda só o que você muda do padrão:

```yaml detekt.yml
naming:
  FunctionNaming:
    ignoreAnnotated: ['Composable']
style:
  MagicNumber:
    active: false
```

Num projeto de [vários módulos](/conceitos/projeto-em-varios-modulos-em-kotlin), esses blocos vão para um [convention plugin](/conceitos/convention-plugins-do-gradle-em-kotlin).

## Lint: o que é do Android

O Lint vem com o plugin do Android. Ele lê o código, os arquivos XML, as imagens e o [manifesto](/conceitos/manifesto-e-permissoes-em-kotlin), e cruza tudo:

| Regra | O que ela acha |
| --- | --- |
| `NewApi` | Função que não existe no aparelho mais velho que você aceita |
| `MissingPermission` | Uso do GPS sem ter conferido a permissão |
| `HardcodedText` | Texto escrito direto no XML, que ninguém vai traduzir |
| `UnusedResources` | Imagens e textos que ninguém usa |

O `NewApi` sozinho paga o trabalho. O defeito não aparece no seu celular novo, só no de quem usa um antigo.

```kotlin app/build.gradle.kts
android {
    lint {
        warningsAsErrors = true
        abortOnError = true
        baseline = file("lint-baseline.xml")
    }
}
```

Montar o aplicativo **não** roda o Lint por completo. Ele precisa ser chamado, e o melhor lugar é o [servidor de integração](/conceitos/ci-cd-para-android). O relatório sai em `app/build/reports/lint-results-debug.html`, com a explicação de cada regra.

## Entrar num projeto que já existe

Na primeira vez, um projeto antigo mostra centenas de avisos. Ninguém os conserta numa tarde, e todos desligam a ferramenta. A saída é a **linha de base** (*baseline*): uma lista do que já existia. A partir dela, só o que for **novo** reprova.

```bash
./gradlew detektBaselineMain
```

No nosso arquivo, esse comando anotou os cinco problemas num `detekt-baseline-main.xml`. Rodando `detektMain` de novo, o resultado foi `BUILD SUCCESSFUL`. A lista vai para o Git e só pode **diminuir**. O Lint faz igual: com a linha `baseline`, a primeira execução cria o arquivo.

## Quando a regra está errada

Às vezes ela está, naquele ponto. Cale **uma** regra em **um** lugar, com o motivo ao lado:

```kotlin Carteira.kt
class Carteira {
    @Suppress("MagicNumber") // 100 centavos em 1 real, isso não muda
    fun reais(centavos: Int) = centavos / 100.0
}
```

No Lint do Android, a anotação é `@SuppressLint("NewApi")`.

> [!nao] Discutir estilo na revisão
>
> “Falta um espaço aqui” gasta o tempo e a paciência das pessoas. Formatação é assunto de máquina. A revisão humana fica para o que nenhuma ferramenta vê: se a regra de negócio está certa.

> [!atencao] Verde não quer dizer certo
>
> As três leem hábitos, e não intenções. O preço que cobra a menos passa por todas, com o código bem alinhado. Elas vêm **antes** dos [testes](/conceitos/o-que-testar-em-cada-camada-em-kotlin), e não no lugar.
