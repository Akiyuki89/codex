> [!definicao]
>
> **Bytecode** é a lista de instruções que o `javac` grava no arquivo `.class`. Quem a entende é a JVM. O **`javap`** vem no JDK e transforma essa lista em algo que uma pessoa consegue ler.

> [!analogia] Ensinar o robô a fazer sanduíche
>
> Para o Rui, você diz “faz um misto”. Para um **robô**, não basta. “Pegue uma fatia. Ponha na bancada. Pegue o queijo. Ponha em cima.” São ordens minúsculas, uma por linha, sem nada subentendido. O seu código em Java é o “faz um misto”. O bytecode é a lista do robô. O javap deixa você ler essa lista por cima do ombro dele.

```animacao
robo-do-sanduiche-java
```

## Olhar por dentro

```java Conta.java
class Conta {
    static int somar(int a, int b) {
        return a + b;
    }
}
```

Rodando com `java Conta.java`:

```text saída
  static int somar(int, int);
    Code:
         0: iload_0
         1: iload_1
         2: iadd
         3: ireturn
```

Leia em voz alta:

1. `iload_0`: pegue o primeiro número e ponha na bancada
2. `iload_1`: pegue o segundo e ponha em cima
3. `iadd`: tire os dois, some, ponha o resultado
4. `ireturn`: devolva o que está na bancada

A bancada se chama **pilha de operandos**. O `i` da frente é de *int*. Para um `double`, seria `d`: `dload`, `dadd`.

## As palavras que mais aparecem

| Instrução | Quer dizer |
| --- | --- |
| `aload_0` | Pegue o `this` |
| `getfield`, `putfield` | Leia ou grave um campo |
| `invokevirtual` | Chame o método do objeto |
| `invokestatic` | Chame um método `static` |
| `invokeinterface` | Chame pela interface |
| `invokedynamic` | Decida **na primeira vez** como fazer isso |
| `if_icmpge` | Compare dois inteiros e talvez pule |

## Tirar uma dúvida: o record

Um `record` de uma linha tem mesmo tudo aquilo que dizem? Pergunte ao javap, sem o `-c`:

```java Produto.java
record Produto(String nome, int centavos) { }
```

Rodando com `java Produto.java`:

```text saída
Compiled from "Produto.java"
final class Produto extends java.lang.Record {
  private final java.lang.String nome;
  private final int centavos;
  Produto(java.lang.String, int);
  public final java.lang.String toString();
  public final int hashCode();
  public final boolean equals(java.lang.Object);
  public java.lang.String nome();
  public int centavos();
}
```

Os dois campos `private final`, o construtor, os métodos de leitura, `equals`, `hashCode` e `toString`. O compilador escreveu **tudo**.

## Outra dúvida: juntar textos

```java Juntar.java
class Juntar {
    static String recibo(int total) {
        return "total: " + total;
    }
}
```

Rodando com `java Juntar.java`:

```text saída
  static java.lang.String recibo(int);
    Code:
         0: iload_0
         1: invokedynamic #7,  0              // InvokeDynamic #0:makeConcatWithConstants:(I)Ljava/lang/String;
         6: areturn
```

O `+` virou **um** `invokedynamic`. A JVM escolhe o melhor jeito de juntar quando chega ali. Por isso não vale a pena trocar um `+` simples por `StringBuilder`. Dentro de um laço é outra história.

## A versão do arquivo

Todo `.class` leva o número da versão para a qual foi feito:

```text saída
  major version: 69
```

O 69 é o Java 25. Se você tentar rodar no 21, que vai até o 65, recebe `UnsupportedClassVersionError`. A conta é simples: **número menos 44**.

- [ ] Tenho uma dúvida concreta, como “isto cria um objeto?”
- [ ] Li só o método que interessa
- [ ] Não tirei conclusões de desempenho daqui

> [!nao] Bibliotecas que escrevem bytecode
>
> Mockito, Hibernate e o Spring criam classes **enquanto o programa roda**. É por isso que o rastro de um erro às vezes traz nomes que você nunca escreveu, com `$$` no meio.

> [!atencao] Menos instruções é mais rápido
>
> O bytecode não é o que o processador executa. O compilador JIT reescreve tudo depois. Dois métodos com listas diferentes podem acabar idênticos. Para falar de velocidade, meça.
