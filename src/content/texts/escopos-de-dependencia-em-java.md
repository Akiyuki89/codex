> [!definicao]
>
> **Escopo** é a etiqueta de cada dependência que diz **quando** ela é necessária. Com isso, o que serve só para testar não vai parar no programa do cliente.

> [!analogia] O que fica na obra
>
> Para construir uma casa entram muitas coisas. O **tijolo** é usado na obra e fica na casa. O **andaime** só serve para construir, e vai embora. A **água** vem da rua: o pedreiro conta com ela, mas não traz. A **chave** não ajuda a levantar parede, só importa quando alguém vai morar. Tijolo é `compile`, andaime é `test`, água é `provided`, chave é `runtime`.

```animacao
obra-da-casa-java
```

## A tabela

| Escopo | Compilar o código | Rodar os testes | Rodar o programa | Exemplo |
| --- | --- | --- | --- | --- |
| `compile` | sim | sim | sim | Jackson |
| `test` | não | sim | não | JUnit |
| `provided` | sim | sim | não, já tem lá | API do servidor web |
| `runtime` | não | sim | sim | Driver do banco |

Um **driver de banco** é a biblioteca que sabe falar com aquele banco. O seu código usa as classes do próprio Java, e o driver só precisa estar presente ao rodar. Por isso, `runtime`.

## No pom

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
    <dependency>
      <groupId>org.assertj</groupId>
      <artifactId>assertj-core</artifactId>
      <version>3.27.7</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
```

Quem não tem `<scope>` é `compile`. A segunda, uma biblioteca de testes, está marcada como `test`.

## O escopo protege

O que acontece se alguém usar a biblioteca de testes no código principal?

```java src/main/java/cantina/Cantina.java
package cantina;

import org.assertj.core.api.Assertions;

class Cantina {
    void main() {
        Assertions.assertThat(2 + 2).isEqualTo(4);
    }
}
```

Rodando com `java src/main/java/cantina/Cantina.java`:

```text saída
[ERROR] src/main/java/cantina/Cantina.java:[3,28] package org.assertj.core.api does not exist
```

Não compila. Está certo assim: o cliente não recebe essa biblioteca, então o programa cairia na mão dele. Melhor saber agora.

Para ver o que vai de verdade com o programa:

```bash
mvn dependency:tree -Dscope=runtime
```

```text saída
br.com.cantina:cantina:jar:1.0.0
\- org.apache.commons:commons-lang3:jar:3.22.0:compile
```

O AssertJ sumiu da lista.

## As que vêm de carona

Uma biblioteca traz as que **ela** usa. São as dependências **transitivas**. O escopo decide se elas vêm:

- De uma `compile`, vêm as `compile` e `runtime` dela
- As `test` e `provided` dela **nunca** vêm. O andaime da casa do vizinho não aparece na sua

Se o seu código usa uma classe que veio de carona, **declare** essa biblioteca também. Senão, no dia em que a outra deixar de trazê-la, o seu código quebra sem você ter mudado nada. Este comando aponta esses casos:

```bash
mvn dependency:analyze
```

## No Gradle

| Maven | Gradle |
| --- | --- |
| `compile` | `implementation` |
| `provided` | `compileOnly` |
| `runtime` | `runtimeOnly` |
| `test` | `testImplementation` |

O Gradle tem uma a mais, `api`, para quem escreve bibliotecas: ela mostra a dependência também para quem usar a sua. Com `implementation`, ela fica escondida. Na dúvida, `implementation`.

- [ ] JUnit, AssertJ e Mockito estão como `test`
- [ ] O driver do banco está como `runtime`
- [ ] O que eu importo no código está declarado por mim

> [!nao] Provided exige certeza
>
> Marcar como `provided` é prometer que alguém entrega na hora de rodar. Se ninguém entregar, o programa compila bonito e cai com `NoClassDefFoundError`.

> [!atencao] Tudo como compile
>
> Funciona, e por isso passa despercebido. Só que o pacote engorda com ferramentas de teste, e cada biblioteca a mais é uma porta a mais para falhas de segurança.
