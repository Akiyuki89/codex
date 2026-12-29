> [!definicao]
>
> O Java trabalha em **duas etapas**. Primeiro, o **compilador** transforma o seu texto em **bytecode**, um código intermediário. Depois, a **JVM**, um programa instalado no computador, lê o bytecode e o executa.

> [!analogia] O manual só com desenhos
>
> Uma fábrica vende o mesmo armário no mundo inteiro. Em vez de escrever o manual em cem idiomas, ela faz **desenhos numerados**. Quem mora no Brasil entende. Quem mora no Japão também. O projetista fez o manual **uma vez**, e em cada casa há **alguém que sabe ler os desenhos**. O projeto é o seu código. O manual é o bytecode. Quem monta é a JVM.

```animacao
manual-de-desenhos-java
```

## O problema que isso resolve

Um computador com Windows e um com Linux não aceitam o mesmo programa pronto. Em muitas linguagens, é preciso preparar **um pacote para cada** sistema.

O Java pôs um intérprete no meio. Você prepara **um** pacote, e quem se adapta ao computador é a JVM.

## Os três personagens

| Nome | Arquivo | Quem lê |
| --- | --- | --- |
| **Código-fonte** | `Cantina.java` | Você |
| **Bytecode** | `Cantina.class` | A JVM |
| **JVM** | Já vem instalada | O computador a executa |

**JVM** quer dizer *Java Virtual Machine*, ou máquina virtual Java. “Virtual” porque é um programa que finge ser um computador: um computador que só entende bytecode.

## Vendo acontecer

Este é o texto que você escreve:

```java Cantina.java
public class Cantina {
    public static void main(String[] args) {
        int coxinhas = 3;
        int preco = 7;
        System.out.println(coxinhas * preco);
    }
}
```

**Etapa 1.** O comando `javac` chama o compilador. O `c` no fim é de *compiler*:

```bash
javac Cantina.java
```

Se deu tudo certo, ele não diz nada. Mas apareceu um arquivo novo:

```text saída
Cantina.class
Cantina.java
```

**Etapa 2.** O comando `java` liga a JVM e entrega o bytecode a ela. Repare: aqui o nome vai **sem** `.class`:

```bash
java Cantina
```

```text saída
21
```

Três coxinhas de 7 reais: 21.

## Espiar o bytecode

Por curiosidade, dá para ver os “desenhos do manual” com o comando `javap -c`. Um pedaço:

```text saída
public static void main(java.lang.String[]);
  Code:
       0: iconst_3
       1: istore_1
       2: bipush        7
       4: istore_2
       5: getstatic     #7                  // Field java/lang/System.out:Ljava/io/PrintStream;
       8: iload_1
       9: iload_2
      10: imul
```

Leia assim: “pegue o 3, guarde na gaveta 1; pegue o 7, guarde na gaveta 2; traga os dois; **multiplique**”. `imul` é a multiplicação de inteiros. Você quase nunca vai olhar isso. É só para saber que não tem mágica.

## E não fica lento?

Traduzir enquanto executa parece demorado. Por isso a JVM **observa**. Quando nota que um trecho roda milhares de vezes, ela o traduz de uma vez para a língua do processador e guarda pronto. Esse truque se chama **JIT**.

**Do texto ao resultado**

```fluxo
Você escreve Cantina.java
javac confere e gera Cantina.class
A JVM lê o bytecode
Trechos muito usados são acelerados
O resultado aparece
```

É por isso que um programa Java costuma **começar** devagar e ficar rápido depois de um tempinho.

- [ ] Sei dizer o que é o `.java` e o que é o `.class`
- [ ] Sei qual comando compila e qual executa
- [ ] Consigo explicar por que o mesmo programa roda no Windows e no Linux

> [!nao] Editar o arquivo .class
>
> Ele não é texto. Para mudar o programa, mude o `.java` e compile de novo. O `.class` é refeito quantas vezes for preciso, e pode até ser apagado.

> [!atencao] Mudou o código e nada mudou?
>
> Você provavelmente esqueceu de compilar outra vez. A JVM executa o `.class` que está lá, e ele ainda é o antigo.
