> [!definicao]
>
> Um **conflito de versão** acontece quando partes do projeto pedem versões diferentes da **mesma** biblioteca. O Java carrega uma só, e alguém pode ficar sem o que esperava.

> [!analogia] Duas edições do mesmo livro
>
> A professora diz: “abram na página 40, exercício 7”. Metade da turma tem a edição **nova**. A outra, a **antiga**, em que o exercício 7 não existe. O livro tem o mesmo nome e a mesma capa. O problema só aparece na hora de **abrir a página**. Com bibliotecas é assim: tudo compila, e o erro surge quando o programa procura algo que só existe na outra edição.

```animacao
duas-edicoes-java
```

## Provocar um

O `commons-text` 1.15.0 foi feito usando o `commons-lang3` 3.20.0. Neste projeto, alguém deixou uma linha antiga pedindo o 3.5:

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
      <artifactId>commons-text</artifactId>
      <version>1.15.0</version>
    </dependency>
    <dependency>
      <groupId>org.apache.commons</groupId>
      <artifactId>commons-lang3</artifactId>
      <version>3.5</version>
    </dependency>
  </dependencies>
</project>
```

```java src/main/java/cantina/Cartaz.java
package cantina;

import org.apache.commons.text.StringEscapeUtils;

class Cartaz {
    void main() {
        IO.println(StringEscapeUtils.escapeHtml4("pão & suco"));
    }
}
```

O projeto compila sem reclamar. Ao rodar:

```text saída
Exception in thread "main" java.lang.NoSuchMethodError: 'org.apache.commons.lang3.Range org.apache.commons.lang3.Range.of(java.lang.Comparable, java.lang.Comparable)'
	at org.apache.commons.text.translate.NumericEntityEscaper.<init>(NumericEntityEscaper.java:97)
	at org.apache.commons.text.translate.NumericEntityEscaper.between(NumericEntityEscaper.java:59)
```

Em português: “procurei o método `Range.of` e ele não existe”. Ele existe na edição nova. Na 3.5, não.

> `NoSuchMethodError`, `NoClassDefFoundError` e `AbstractMethodError` em uma classe que **não é sua** quase sempre são conflito de versão. Não procure o erro no seu código.

## Achar o culpado

```bash
mvn dependency:tree -Dverbose
```

```text saída
br.com.cantina:cantina:jar:1.0.0
+- org.apache.commons:commons-text:jar:1.15.0:compile
|  \- (org.apache.commons:commons-lang3:jar:3.20.0:compile - omitted for conflict with 3.5)
\- org.apache.commons:commons-lang3:jar:3.5:compile
```

*Omitted for conflict* é a frase para procurar. A 3.20.0 foi deixada de lado em favor da 3.5.

## Por que ganhou a mais velha

O Maven escolhe a que está **mais perto** do seu pom, sem olhar qual é mais nova. A sua linha está a um passo. A que veio pelo `commons-text`, a dois.

| Ferramenta | Regra |
| --- | --- |
| Maven | A mais próxima. No empate, a primeira do arquivo |
| Gradle | A mais nova entre as pedidas |

## Consertar

**1. Apague a linha que sobra.** Se você não usa a biblioteca diretamente, não precisa dela no pom. É a melhor saída.

**2. Combine a versão em um lugar.** Se usa, ou se duas bibliotecas brigam, declare a decisão:

```xml
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>org.apache.commons</groupId>
      <artifactId>commons-lang3</artifactId>
      <version>3.22.0</version>
    </dependency>
  </dependencies>
</dependencyManagement>
```

`dependencyManagement` não adiciona nada ao projeto. Ele diz: “**se** essa biblioteca aparecer, use esta versão”.

Com a versão nova:

```text saída
p&atilde;o &amp; suco
```

**3. Exclua**, com `<exclusions>`, quando uma biblioteca traz outra que você não quer de jeito nenhum. É o último recurso.

## Descobrir antes de cair

O plugin **Enforcer** transforma a divergência em erro de build. Com a regra `dependencyConvergence`, o Maven para se a mesma biblioteca foi pedida em versões diferentes. Você decide na hora, e não no meio da noite.

- [ ] Li a árvore antes de mexer
- [ ] A versão combinada está em um lugar só
- [ ] Testei o programa **rodando**, porque compilar não prova nada

> [!nao] Suba, não desça
>
> Entre duas versões, a mais nova costuma ter tudo o que a antiga tinha. Isso vale dentro do mesmo primeiro número. De 2 para 3, os autores podem ter removido coisas.

> [!atencao] Adicionar linhas até parar de dar erro
>
> Cada linha chutada muda quem está “mais perto” e cria o próximo conflito. Olhe a árvore, entenda quem pediu, faça uma mudança.
