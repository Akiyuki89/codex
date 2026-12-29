> [!definicao]
>
> Os comandos e trechos do dia a dia de **Maven** e **Gradle**, as duas ferramentas que compilam, testam e empacotam projetos Java.

> [!analogia] O contorno das ferramentas na parede
>
> Na oficina, cada ferramenta tem o seu **contorno** pintado na parede. Quem procura o alicate olha o desenho e vai direto. Se há um contorno vazio, falta algo. Há duas oficinas na rua, com paredes diferentes, e as mesmas ferramentas. Quem conhece uma se acha na outra, com um papel de “aqui isto se chama assim”.

```animacao
contorno-na-parede-java
```

## Os comandos

| Quero | Maven | Gradle |
| --- | --- | --- |
| Compilar | `./mvnw compile` | `./gradlew classes` |
| Testar | `./mvnw test` | `./gradlew test` |
| Um teste só | `./mvnw test -Dtest=PedidoTest` | `./gradlew test --tests PedidoTest` |
| Um método | `-Dtest=PedidoTest#fecha` | `--tests '*PedidoTest.fecha'` |
| Tudo, com verificações | `./mvnw verify` | `./gradlew build` |
| Só empacotar | `./mvnw package -DskipTests` | `./gradlew assemble` |
| Rodar o Spring Boot | `./mvnw spring-boot:run` | `./gradlew bootRun` |
| Árvore de dependências | `./mvnw dependency:tree` | `./gradlew dependencies` |
| Quem trouxe isto? | `dependency:tree -Dincludes=grupo` | `dependencyInsight --dependency nome` |
| Só um módulo, e o que ele usa | `-pl api -am` | `:api:build` |
| Apagar o que foi gerado | `./mvnw clean` | `./gradlew clean` |
| Sem internet | `-o` | `--offline` |
| Buscar tudo de novo | `-U` | `--refresh-dependencies` |
| Ver o motivo do erro | `-e`, ou `-X` | `--stacktrace`, ou `--info` |
| No servidor, sem enfeite | `-B -ntp` | `--console=plain` |

## O menor projeto

```xml pom.xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>cantina</groupId>
  <artifactId>cantina</artifactId>
  <version>1.0</version>
  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>6.1.3</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
```

```kotlin build.gradle.kts
plugins { java }

repositories { mavenCentral() }

java { toolchain { languageVersion = JavaLanguageVersion.of(25) } }

dependencies {
    testImplementation("org.junit.jupiter:junit-jupiter:6.1.3")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.test { useJUnitPlatform() }
```

O mesmo teste passou nos dois:

```text saída
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
> Task :testClasses
> Task :test
BUILD SUCCESSFUL in 1s
```

## Escopos

| Maven | Gradle | Vai para o servidor? |
| --- | --- | --- |
| `compile` (o padrão) | `implementation` | Sim |
| `provided` | `compileOnly` | Não: alguém já traz |
| `runtime` | `runtimeOnly` | Sim, mas o seu código não o vê |
| `test` | `testImplementation` | Não |

Mais: [escopos](/conceitos/escopos-de-dependencia-em-java).

## Brigas entre versões

```bash
./mvnw dependency:tree -Dverbose -Dincludes=com.google.guava
./gradlew dependencyInsight --dependency guava --configuration runtimeClasspath
```

1. Veja **quem** pediu cada versão
2. Atualize quem pede a antiga
3. Se não der, fixe a versão em **um** lugar: `dependencyManagement` no Maven, `constraints` no Gradle
4. Só em último caso, exclua

O Maven fica com a **mais próxima** da raiz. O Gradle, com a **mais nova**. É por isso que o mesmo projeto pode dar resultados diferentes nos dois. Mais: [conflitos](/conceitos/conflitos-de-versao-em-java) e [BOM](/conceitos/bom-do-maven).

## Erros e consertos

| Vi isto | Faça isto |
| --- | --- |
| `release version 25 not supported` | O Java que roda o build é antigo: veja `./mvnw -v` |
| `Could not find artifact` | Nome ou versão errados, ou falta o repositório |
| `No tests were found` | O nome da classe não termina em `Test`, ou falta `useJUnitPlatform()` |
| `package ... does not exist` | Falta a dependência, ou o escopo está errado |
| `NoSuchMethodError` ao rodar | Duas versões da mesma biblioteca |
| Funciona na IDE, e não no terminal | A IDE usa outro JDK, ou outro cache |

- [ ] O `mvnw` ou o `gradlew` está no Git
- [ ] Nenhuma versão se repete em dois módulos

> [!nao] Gradle parece pular passos
>
> `UP-TO-DATE` quer dizer que nada mudou, e ele reaproveitou. É de propósito.

> [!atencao] `clean install` por reflexo
>
> O `clean` joga fora o que não precisava ser refeito, e o `install` só copia para a sua máquina. No dia a dia, `verify` basta.
