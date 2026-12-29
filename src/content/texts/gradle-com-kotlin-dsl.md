> [!definicao]
>
> O **Gradle** é outra ferramenta de build para Java. Você escreve a configuração em **Kotlin**, uma linguagem parente do Java. **DSL** é uma linguagem feita para um assunto só, aqui, montar projetos.

> [!analogia] O jardineiro esperto
>
> Um jardineiro novato rega **todas** as plantas toda manhã. O esperto passa o dedo na terra: molhada, pula; seca, rega. O jardim fica igual, e ele termina muito antes. O Gradle põe o dedo na terra. Antes de cada tarefa, ele olha se os arquivos de entrada mudaram. Se não, segue adiante.

```animacao
jardineiro-java
```

## Os dois arquivos

O primeiro diz o nome do projeto:

```kotlin settings.gradle.kts
rootProject.name = "cantina"
```

O segundo diz como montar:

```kotlin build.gradle.kts
plugins {
    application
}

group = "br.com.cantina"
version = "1.0.0"

repositories {
    mavenCentral()
}

dependencies {
    implementation("org.apache.commons:commons-lang3:3.22.0")
}

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(25)
    }
}

application {
    mainClass = "cantina.Cantina"
}
```

| Bloco | O que diz |
| --- | --- |
| `plugins` | O tipo de projeto. `application` é um programa Java que roda |
| `repositories` | Onde buscar bibliotecas. É o mesmo Maven Central |
| `dependencies` | O que usar. Grupo, nome e versão em uma linha, separados por `:` |
| `toolchain` | Qual Java usar para compilar e rodar |
| `application` | Qual classe tem o `main` |

O código fica no mesmo lugar combinado, `src/main/java`:

```java src/main/java/cantina/Cantina.java
package cantina;

import org.apache.commons.lang3.StringUtils;

class Cantina {
    public static void main(String[] args) {
        IO.println(StringUtils.capitalize("cantina aberta!"));
    }
}
```

## Rodar

```bash
gradle run
```

```text saída
> Task :compileJava UP-TO-DATE
> Task :processResources NO-SOURCE
> Task :classes UP-TO-DATE
> Task :run
Cantina aberta!
Consider enabling configuration cache to speed up this build: https://docs.gradle.org/9.9.4/userguide/configuration_cache_enabling.html
```

Cada linha com `> Task` é uma **tarefa**. Uma puxa a outra: para rodar é preciso ter as classes, e para isso compilar.

Agora rode de novo, sem mudar nada:

```text saída
> Task :compileJava UP-TO-DATE
> Task :processResources NO-SOURCE
> Task :classes UP-TO-DATE
> Task :run
Cantina aberta!
2 actionable tasks: 1 executed, 1 up-to-date
Consider enabling configuration cache to speed up this build: https://docs.gradle.org/9.9.4/userguide/configuration_cache_enabling.html
```

`UP-TO-DATE` significa “em dia”: a terra estava molhada. `NO-SOURCE` significa que não há nada para fazer ali, já que o projeto não tem arquivos em `resources`.

## Comandos do dia a dia

| Comando | Faz |
| --- | --- |
| `./gradlew build` | Compila, testa e empacota |
| `./gradlew test` | Só os testes |
| `./gradlew run` | Roda o programa |
| `./gradlew tasks` | Lista o que existe para pedir |
| `./gradlew clean` | Apaga a pasta `build` |

## Por que `./gradlew` e não `gradle`

O **wrapper** é um script que fica **dentro do projeto** e baixa a versão certa do Gradle. Quem clona o projeto não precisa instalar nada:

```text saída
gradle
gradlew
gradlew.bat
gradle-wrapper.jar
gradle-wrapper.properties
```

Guarde esses arquivos no Git, inclusive o `gradle-wrapper.jar`. Ele é a exceção à regra de não guardar jars.

## O mesmo com catálogo

Em projetos maiores, as versões vão para um arquivo só, `gradle/libs.versions.toml`:

```toml
[versions]
commons = "3.22.0"

[libraries]
commons-lang = { module = "org.apache.commons:commons-lang3", version.ref = "commons" }
```

No build, a linha vira `implementation(libs.commons.lang)`. A IDE completa o nome, e a versão mora em um lugar só.

- [ ] O projeto tem `gradlew` no Git
- [ ] A versão do Java está no `toolchain`
- [ ] As versões das bibliotecas são exatas

> [!nao] Groovy ou Kotlin
>
> Tutoriais antigos usam `build.gradle`, sem o `.kts`, escrito em Groovy, com aspas simples e sem parênteses. Não misture os dois jeitos no mesmo arquivo. Em projeto novo, o padrão é o Kotlin.

> [!atencao] Programar dentro do build
>
> Como o arquivo é código, dá para pôr `if`, laço e leitura de arquivo. Resista. Um build cheio de lógica é um programa que ninguém testa. Descreva o projeto e pare por aí.
