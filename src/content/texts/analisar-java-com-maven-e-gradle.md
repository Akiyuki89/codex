> [!definicao]
>
> Em **Java**, a análise roda **dentro** da ferramenta de build. O Maven e o Gradle já sabem onde está o código, onde estão as bibliotecas e onde ficou o que foi **compilado**. O plugin do SonarQube aproveita tudo isso.

> [!analogia] O fiscal e a obra pronta
>
> O fiscal que só olha a **planta** aprova uma parede que na obra saiu torta. Por isso ele visita a **casa construída**, com a planta na mão. O código-fonte é a planta. Os `.class` compilados são a casa.

```animacao
planta-e-casa-sonar
```

## Com Maven

Não precisa mudar o `pom.xml`. Basta chamar o plugin no fim:

```bash
mvn verify org.sonarsource.scanner.maven:sonar-maven-plugin:5.9.0.7382:sonar \
  -Dsonar.host.url=http://localhost:9000 \
  -Dsonar.token=$SONAR_TOKEN \
  -Dsonar.projectKey=oficina-java
```

`verify` compila e testa. Só depois vem a análise. Com a versão escrita, a esteira de amanhã faz o mesmo que a de hoje.

```xml pom.xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>br.oficina</groupId>
  <artifactId>estoque</artifactId>
  <version>1.0</version>
  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
</project>
```

```java src/main/java/br/oficina/Peca.java
package br.oficina;

public class Peca {
  public boolean mesma(String a, String b) {
    return a == b;
  }

  public String limpar(String placa) {
    placa.trim();
    return placa;
  }
}
```

```text o que ele achou
src/main/java/br/oficina/Peca.java:5  java:S4973  RELIABILITY MEDIUM
    Strings and Boxed types should be compared using "equals()".
src/main/java/br/oficina/Peca.java:9  java:S2201  RELIABILITY MEDIUM
    The return value of "trim" must be used.
```

Dois clássicos: comparar textos com `==`, que confere se é **o mesmo objeto** e não o mesmo texto, e chamar `trim()` sem guardar a resposta. Um texto em Java **não muda**: `trim()` devolve outro, e este código jogou o novo fora.

## Com Gradle

```kotlin build.gradle.kts
plugins {
  java
  jacoco
  id("org.sonarqube") version "7.6.0.18749"
}

sonar {
  properties {
    property("sonar.projectKey", "oficina-java")
  }
}
```

```bash
./gradlew build jacocoTestReport sonar
```

O plugin lê o endereço e o token de `SONAR_HOST_URL` e `SONAR_TOKEN`. O exemplo do Gradle segue a documentação; o do Maven foi executado.

## E se usar o scanner avulso?

Ele funciona, e sabe **menos**. Sem o Maven ou o Gradle, ninguém conta a ele onde estão os `.class` e as bibliotecas. Neste projeto de um arquivo, sem nenhuma biblioteca, ele achou os mesmos dois:

```text o mesmo código, sem compilar
java:S4973
java:S2201
```

Em um sistema de verdade, cheio de bibliotecas, as regras que dependem dos tipos delas ficam cegas. Para usar o avulso mesmo assim, preencha `sonar.java.binaries` com a pasta dos `.class` e `sonar.java.libraries` com os `.jar`.

## Duas versões de Java na história

| Java | Quem escolhe |
| --- | --- |
| Do **seu projeto** | Você: pode ser antigo |
| Do **scanner** | Precisa ser recente; ele costuma baixar o seu sozinho |

Seu projeto em Java 8 pode ser analisado. O que precisa ser novo é o programa que analisa.

```ramos
Deu errado
Achou muito menos do que o esperado -> A análise rodou antes de compilar
Cobertura zerada -> O relatório XML do JaCoCo não foi gerado
Vários módulos viraram vários projetos -> Rode na raiz, uma vez só
```

> [!atencao] Visite a casa pronta
>
> Compile, teste e só então analise, com o plugin do seu build.
