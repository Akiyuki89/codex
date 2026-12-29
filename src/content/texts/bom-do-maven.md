> [!definicao]
>
> Um **BOM** (*Bill of Materials*, lista de materiais) é um `pom.xml` que só tem uma lista de versões. Quem o publica garante que aquelas versões funcionam **juntas**.

> [!analogia] O jogo de panelas
>
> Você pode comprar panelas avulsas e, depois, procurar tampa por tampa. Uma fica folgada, outra não fecha. Ou compra o **jogo**: seis panelas e seis tampas, medidas na fábrica para encaixar. Quando o jogo novo sai, você troca tudo de uma vez. O BOM é a caixa do jogo. Ele diz qual tampa vai com qual panela.

```animacao
jogo-de-panelas-java
```

## O problema

Bibliotecas grandes vêm em pedaços. O JUnit, usado para testes, tem vários, e eles conversam entre si. Se um está na versão 6.1 e outro na 5.9, você pode ter o `NoSuchMethodError` do artigo anterior, sobre conflitos.

## Importar a lista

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

  <dependencyManagement>
    <dependencies>
      <dependency>
        <groupId>org.junit</groupId>
        <artifactId>junit-bom</artifactId>
        <version>6.1.3</version>
        <type>pom</type>
        <scope>import</scope>
      </dependency>
    </dependencies>
  </dependencyManagement>

  <dependencies>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <scope>test</scope>
    </dependency>
    <dependency>
      <groupId>org.junit.platform</groupId>
      <artifactId>junit-platform-launcher</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
```

São dois passos:

1. Em `dependencyManagement`, a lista entra com `<type>pom</type>` e `<scope>import</scope>`. É como dizer “copie as versões daquele arquivo para cá”
2. Em `dependencies`, você pede só o que usa, **sem `<version>`**

Confira o que veio:

```text saída
br.com.cantina:cantina:jar:1.0.0
+- org.junit.jupiter:junit-jupiter:jar:6.1.3:test
|  +- org.junit.jupiter:junit-jupiter-api:jar:6.1.3:test
|  |  +- org.opentest4j:opentest4j:jar:1.3.0:test
|  |  \- org.junit.platform:junit-platform-commons:jar:6.1.3:test
|  +- org.junit.jupiter:junit-jupiter-params:jar:6.1.3:test
|  \- org.junit.jupiter:junit-jupiter-engine:jar:6.1.3:test
\- org.junit.platform:junit-platform-launcher:jar:6.1.3:test
   +- org.junit.platform:junit-platform-engine:jar:6.1.3:test
   +- org.apiguardian:apiguardian-api:jar:1.1.2:test
   \- org.jspecify:jspecify:jar:1.0.0:test
```

Todos os pedaços do JUnit com o mesmo número, e você escreveu esse número uma vez. A lista inteira tem mais itens do que isso, e o que você não pediu **não** entrou.

## BOMs que você vai encontrar

| BOM | Para quê |
| --- | --- |
| `org.springframework.boot:spring-boot-dependencies` | Centenas de versões que o Spring Boot testou juntas |
| `org.junit:junit-bom` | Testes |
| `tools.jackson:jackson-bom` | JSON |
| `org.testcontainers:testcontainers-bom` | Testes com banco de verdade |

O do Spring é o mais usado. Quem começa um projeto com o `spring-boot-starter-parent` já o recebe de herança. É por isso que os exemplos de Spring quase nunca têm versão.

## Trocar uma versão da lista

Precisa de uma versão mais nova que a da lista? Escreva-a **no seu** `dependencyManagement`. O que está no seu arquivo vale mais do que o importado. Deixe um comentário com o motivo e o dia em que dá para tirar.

Se dois BOMs falam da mesma biblioteca, vale o que aparece **primeiro**.

## No Gradle

```kotlin
dependencies {
    testImplementation(platform("org.junit:junit-bom:6.1.3"))
    testImplementation("org.junit.jupiter:junit-jupiter")
}
```

`platform(...)` faz o papel do `import`.

## O seu próprio BOM

Uma empresa com dez sistemas pode publicar um BOM interno com as versões aprovadas. Os dez importam. Quando sai uma correção de segurança, muda-se um número em um lugar, e cada sistema atualiza uma linha.

- [ ] As famílias (Spring, JUnit, Jackson) vêm de um BOM
- [ ] Não escrevo versão no que o BOM já controla
- [ ] Toda exceção tem um comentário com o motivo

> [!nao] BOM e SBOM
>
> O nome é quase igual, a função é outra. O BOM do Maven é uma lista de versões **que você pode usar**. O **SBOM** é o inventário do que o programa pronto **contém**, usado em [segurança](/conceitos/cadeia-de-suprimentos-e-sbom).

> [!atencao] Esquecer o type e o scope
>
> Sem `<type>pom</type>` e `<scope>import</scope>`, o Maven não lê a lista. O erro que aparece é `'dependencies.dependency.version' ... is missing`, e parece que o problema está na outra ponta do arquivo.
