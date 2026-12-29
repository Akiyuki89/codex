> [!definicao]
>
> Um **projeto com vários módulos** é um conjunto de projetos pequenos, na mesma pasta e montados juntos. Cada **módulo** tem o seu próprio `pom.xml`, e um **pom pai** cuida do que é comum.

> [!analogia] A maquete da feira de ciências
>
> A turma vai fazer uma cidade em miniatura. Um grupo faz a **base**, outro as **casas**, outro as **luzes**. Cada grupo tem a sua mesa e a sua caixa de material. As casas precisam da base pronta, e as luzes, das casas. A base não precisa de ninguém. A professora olha quem depende de quem e diz a **ordem** de montagem.

```animacao
maquete-java
```

## Montando

Vamos separar as **regras** da cantina do **programa** que as usa:

```arvore
cantina/
  pom.xml            # o pai
  regras/
    pom.xml
    src/main/java/cantina/regras/Desconto.java
  caixa/
    pom.xml          # usa regras
    src/main/java/cantina/caixa/Caixa.java
```

O pai não tem código. Ele guarda o que todos compartilham e lista os filhos:

```xml pom.xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>br.com.cantina</groupId>
  <artifactId>cantina</artifactId>
  <version>1.0.0</version>
  <packaging>pom</packaging>

  <modules>
    <module>caixa</module>
    <module>regras</module>
  </modules>

  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
</project>
```

`<packaging>pom</packaging>` quer dizer “daqui não sai um jar, só configuração”.

Os filhos ficam curtos, porque herdam o resto:

```xml regras/pom.xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>br.com.cantina</groupId>
    <artifactId>cantina</artifactId>
    <version>1.0.0</version>
  </parent>
  <artifactId>regras</artifactId>
</project>
```

```xml caixa/pom.xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>br.com.cantina</groupId>
    <artifactId>cantina</artifactId>
    <version>1.0.0</version>
  </parent>
  <artifactId>caixa</artifactId>

  <dependencies>
    <dependency>
      <groupId>br.com.cantina</groupId>
      <artifactId>regras</artifactId>
      <version>${project.version}</version>
    </dependency>
  </dependencies>
</project>
```

E o código de cada um:

```java regras/src/main/java/cantina/regras/Desconto.java
package cantina.regras;

public class Desconto {
    public static int aplicar(int centavos) {
        return centavos >= 5000 ? centavos * 90 / 100 : centavos;
    }
}
```

```java caixa/src/main/java/cantina/caixa/Caixa.java
package cantina.caixa;

import cantina.regras.Desconto;

public class Caixa {
    void main() {
        IO.println("Pagar: " + Desconto.aplicar(6000) + " centavos");
    }
}
```

## A ordem

No pai, escrevi `caixa` antes de `regras`, de propósito. Rodando na pasta de cima:

```text saída
[INFO] Reactor Build Order:
[INFO] 
[INFO] cantina                                                            [pom]
[INFO] regras                                                             [jar]
[INFO] caixa                                                              [jar]
--
[INFO] Reactor Summary for cantina 1.0.0:
[INFO] 
[INFO] cantina ............................................ SUCCESS
[INFO] regras ............................................. SUCCESS
[INFO] caixa .............................................. SUCCESS
```

O Maven leu que `caixa` precisa de `regras` e inverteu. Quem calcula isso se chama **reactor**.

```text saída
Pagar: 5400 centavos
```

## A grande vantagem: a parede

Pacotes organizam, só que qualquer classe pública enxerga qualquer outra. Entre módulos existe uma **parede de verdade**. Suponha que alguém tente usar o caixa dentro das regras:

```java regras/src/main/java/cantina/regras/Errado.java
package cantina.regras;

import cantina.caixa.Caixa;

class Errado { }
```

Rodando com `java regras/src/main/java/cantina/regras/Errado.java`:

```text saída
[ERROR] regras/src/main/java/cantina/regras/Errado.java:[3,21] package cantina.caixa does not exist
```

`regras` não declarou `caixa`, então para ele aquele pacote **não existe**. E se declarasse, o Maven recusaria o círculo. A regra “as contas não conhecem a tela” deixa de ser um pedido e passa a ser impossível de quebrar.

## Trabalhar em um só

```bash
mvn -pl caixa -am package
```

`-pl` escolhe o módulo. `-am` monta também aqueles de que ele precisa. Os outros ficam quietos.

## Quando dividir

| Divida se | Não divida se |
| --- | --- |
| Uma parte é usada por dois programas | É “para ficar organizado”: pacotes bastam |
| Você quer impedir um uso | O projeto tem dez classes |
| Equipes diferentes cuidam de cada parte | Toda mudança mexe em todos os módulos |

- [ ] Cada módulo tem um motivo que cabe em uma frase
- [ ] O que é comum mora no pai
- [ ] Nenhum módulo se chama `util` ou `comum` e guarda de tudo

> [!nao] O pai não é uma gaveta
>
> Uma `<dependency>` escrita no pai vai para **todos** os filhos, inclusive os que não querem. No pai, use `<dependencyManagement>`, que só combina as versões. Cada filho pede o que usa.

> [!atencao] Vinte módulos no primeiro dia
>
> Cada módulo é um pom a mais, uma ordem a mais, um lugar a mais para procurar. Comece com um. Quando doer, separe.
