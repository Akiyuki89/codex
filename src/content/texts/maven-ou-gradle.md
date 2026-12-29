> [!definicao]
>
> **Maven** e **Gradle** fazem o mesmo trabalho com estilos diferentes. Escolher uma é escolher quanto você quer seguir o combinado e quanto quer ajustar.

> [!analogia] A pizza do cardápio e a pizza que você monta
>
> Na pizzaria, dá para pedir a **número 4**: vem sempre igual, e qualquer garçom sabe o que é. Ou dá para **montar a sua**, escolhendo cada ingrediente. Quem quer algo comum ganha tempo com o cardápio. Quem tem um pedido especial fica feliz com a segunda. E quem monta demais às vezes recebe algo que ninguém sabe repetir.

```animacao
pizza-do-cardapio-java
```

## O mesmo projeto nas duas

Um programa com uma classe e uma biblioteca. Os dois arquivos podem até morar na mesma pasta, porque as duas ferramentas procuram o código em `src/main/java`:

```xml pom.xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>br.com.cantina</groupId>
  <artifactId>cantina</artifactId>
  <version>1.0.0</version>

  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.apache.commons</groupId>
      <artifactId>commons-lang3</artifactId>
      <version>3.22.0</version>
    </dependency>
  </dependencies>
</project>
```

```kotlin build.gradle.kts
plugins { java }

group = "br.com.cantina"
version = "1.0.0"

repositories { mavenCentral() }

dependencies {
    implementation("org.apache.commons:commons-lang3:3.22.0")
}

java {
    toolchain { languageVersion = JavaLanguageVersion.of(25) }
}
```

Montei com as duas. Cada uma deixa o pacote na sua pasta:

```bash
mvn -q package
gradle -q build
ls target/*.jar build/libs/*.jar
```

```text saída
build/libs/cantina-1.0.0.jar
target/cantina-1.0.0.jar
```

O mesmo código, o mesmo resultado.

## Lado a lado

| | Maven | Gradle |
| --- | --- | --- |
| Arquivo | `pom.xml`, em XML | `build.gradle.kts`, em Kotlin |
| Estilo | Você **declara** | Você **programa** |
| Unidade de trabalho | Fases em fila fixa | Tarefas que puxam outras |
| Pasta de saída | `target` | `build` |
| Refazer só o que mudou | Pouco | É o ponto forte |
| Tamanho do arquivo | Maior | Menor |
| Aprender | Mais fácil | Mais conceitos |
| Entre versões | Muda pouco | Muda mais, pede manutenção |

## Como decidir

```ramos
Qual escolher
É um aplicativo Android? | sim: Gradle, é o oficial
A equipe já usa uma? | sim: fique com ela
O build é comum? | sim: Maven
São muitos módulos e o build demora? | sim: Gradle
```

Leia de cima para baixo e pare na primeira resposta que servir. As duas são maduras, são grátis e funcionam bem com Spring, Quarkus, IDEs e servidores de integração.

Esta trilha usa **Maven** nos próximos módulos. O motivo é simples: o arquivo não tem lógica, então dá para ler um `pom.xml` sem aprender outra linguagem.

## Traduzir de uma para outra

Você vai achar exemplos só na outra ferramenta. A conversão é quase mecânica:

| Maven | Gradle |
| --- | --- |
| `<scope>compile</scope>` (padrão) | `implementation` |
| `<scope>provided</scope>` | `compileOnly` |
| `<scope>runtime</scope>` | `runtimeOnly` |
| `<scope>test</scope>` | `testImplementation` |
| `mvn verify` | `./gradlew build` |
| `mvn dependency:tree` | `./gradlew dependencies` |

No site do Maven Central, a página de cada biblioteca mostra a linha pronta para as duas.

- [ ] O projeto usa **uma** ferramenta só
- [ ] O wrapper dela está no Git
- [ ] A equipe sabe ler o arquivo de build

> [!nao] Mudar só por velocidade
>
> Antes de trocar, meça onde o tempo vai. Se são os testes, eles vão demorar igual na outra. Trocar custa dias, e o ganho pode ser de segundos.

> [!atencao] Deixar os dois arquivos no projeto
>
> Fiz isso aqui para comparar. Em um projeto de verdade, um deles sempre fica desatualizado, e um dia alguém publica usando o errado.
