> [!definicao]
>
> O **Maven** é uma ferramenta de build. O **pom.xml** é o arquivo em que você descreve o projeto para ele. POM vem de *Project Object Model*, modelo do projeto.

> [!analogia] A caderneta da creche
>
> No primeiro dia, a família preenche uma caderneta: **nome** da criança, **turma**, e a lista do que ela **precisa** (fralda, leite sem lactose). Nenhuma linha explica como cuidar de criança, porque isso a creche já sabe. O `pom.xml` é igual. Você diz quem é o projeto e do que precisa. O “como” o Maven já conhece.

```animacao
caderneta-da-creche-java
```

## O menor pom que funciona

Crie uma pasta, e nela um arquivo chamado `pom.xml`:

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

O código fica em `src/main/java`. Esse endereço é combinado: o Maven procura ali sem você avisar.

```java src/main/java/cantina/Cantina.java
package cantina;

import org.apache.commons.lang3.StringUtils;

class Cantina {
    void main() {
        IO.println(StringUtils.capitalize("suco de uva"));
        IO.println(StringUtils.leftPad("7", 3, '0'));
    }
}
```

## Linha por linha

| Parte | O que diz | Comparando |
| --- | --- | --- |
| `modelVersion` | A versão do formato do arquivo. Sempre `4.0.0` | O modelo da caderneta |
| `groupId` | De quem é. Costuma ser o site ao contrário | O sobrenome |
| `artifactId` | O nome do projeto | O nome |
| `version` | Qual edição | O ano da turma |
| `maven.compiler.release` | Para qual Java compilar | |
| `dependencies` | O que o projeto usa de fora | A lista de necessidades |

Os três primeiros nomes juntos (`groupId`, `artifactId`, `version`) são as **coordenadas**. Elas identificam qualquer biblioteca Java do mundo. Por isso a dependência pede os **mesmos três**.

## Montar e rodar

```bash
mvn -q package
java -cp "target/classes:$HOME/.m2/repository/org/apache/commons/commons-lang3/3.22.0/commons-lang3-3.22.0.jar" cantina.Cantina
```

```text saída
Suco de uva
007
```

O que aconteceu:

1. O Maven leu a dependência e a baixou do **Maven Central**, o depósito público onde ficam as bibliotecas
2. Guardou uma cópia na pasta `.m2/repository` do seu usuário. Na próxima vez, não baixa de novo
3. Compilou e deixou tudo na pasta `target`

O segundo comando ficou comprido porque lista à mão onde está a biblioteca. Com um JAR executável, que você vê mais adiante neste módulo, isso some.

## De onde vem o resto

O arquivo tem umas vinte linhas e não fala de pastas, de testes nem de empacotar. É que todo pom **herda** de um pai invisível, o *Super POM*. Peça para ver o resultado da soma:

```bash
mvn help:effective-pom
```

```text saída
linhas do meu pom: 20
linhas do pom efetivo: 216
```

Todas essas linhas são o combinado. Você só escreve o que é **diferente** dele. O nome dessa ideia é *convenção sobre configuração*.

## Achar uma biblioteca

Procure no [Maven Central](https://central.sonatype.com). A página de cada uma mostra o bloco `<dependency>` pronto para copiar. Antes, veja quando saiu a última versão e quem mantém. E copie o nome com atenção: já publicaram bibliotecas falsas com nome quase igual ao das famosas.

- [ ] `maven.compiler.release` está definido
- [ ] Toda dependência tem versão exata
- [ ] O `pom.xml` está no Git, e a pasta `target` não está

> [!nao] Sem o release
>
> Se você não diz a versão do Java, o Maven usa um padrão antigo, e recursos novos falham com mensagens estranhas. É a primeira coisa a conferir em um projeto que não compila.

> [!atencao] Versão aberta
>
> O Maven aceita `[3.0,)`, que significa “qualquer uma a partir da 3”. Não use. Hoje monta com uma, amanhã com outra, e ninguém sabe o que mudou.
