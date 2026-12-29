> [!definicao]
>
> **Ler do teclado** é parar o programa, esperar a pessoa digitar algo e apertar Enter, e então seguir com aquele texto.

> [!analogia] O bloquinho do garçom
>
> O garçom **pergunta**: “qual a mesa?”. E **espera**. Não sai andando antes da resposta. Você fala, ele **anota no bloquinho**. Tudo ali é escrito, inclusive os números. Quem faz a conta é o caixa, depois. `readln` é o garçom. A variável é o bloquinho.

```animacao
bloquinho-do-garcom-java
```

## Perguntar e guardar

```java Garcom.java
void main() {
    String nome = IO.readln("Seu nome? ");
    IO.println("Oi, " + nome + "!");
}
```

Ao rodar com `java Garcom.java`, aparece a pergunta e o cursor fica piscando. Digitei **Bia** e apertei Enter:

```text conversa
Seu nome? Bia
Oi, Bia!
```

O programa ficou **parado** naquela linha até o Enter.

## Quando é número

```java Mesa.java
void main() {
    String digitado = IO.readln("Quantas coxinhas? ");
    int quantidade = Integer.parseInt(digitado.strip());
    IO.println("Total: " + quantidade * 7);
}
```

Digitando **3**:

```text conversa
Quantas coxinhas? 3
Total: 21
```

Três passos: **ler**, **limpar** com `strip()`, **converter**. Sem converter, `digitado * 7` nem compila, porque texto não multiplica.

## E se digitarem “três”?

O programa cai com `NumberFormatException`. Por enquanto, dá para conferir antes:

```java Confere.java
void main() {
    String digitado = IO.readln("Quantas coxinhas? ").strip();

    if (digitado.matches("\\d+")) {
        IO.println("Total: " + Integer.parseInt(digitado) * 7);
    } else {
        IO.println("Digite só números, por favor.");
    }
}
```

Digitando **três**:

```text conversa
Quantas coxinhas? três
Digite só números, por favor.
```

`matches("\\d+")` pergunta: “é feito **só** de dígitos, um ou mais?”.

## O jeito antigo: Scanner

`IO.readln` chegou de vez no Java 25. Antes, e em quase todo material por aí, você vê isto:

```java Antigo.java
import java.util.Scanner;

public class Antigo {
    public static void main(String[] args) {
        Scanner teclado = new Scanner(System.in);
        System.out.print("Seu nome? ");
        String nome = teclado.nextLine();
        System.out.println("Oi, " + nome + "!");
    }
}
```

Faz o mesmo. `Scanner` é uma peça que lê, e `System.in` é o teclado.

## A pegadinha do nextInt

O `Scanner` também tem `nextInt()`, que já devolve número. Mas ele lê o número e **deixa o Enter para trás**. O próximo `nextLine()` encontra aquele Enter e devolve um texto **vazio**. Parece que o programa “pulou” a pergunta.

O conserto é simples: use **sempre** `nextLine()` e converta você mesmo.

**O caminho seguro**

```fluxo
Pergunte com clareza
Leia a linha inteira
Limpe os espaços
Confira se serve
Só então converta
```

- [ ] Sei que tudo chega como texto
- [ ] Limpo antes de converter
- [ ] Reconheço o `Scanner` em código antigo

> [!nao] Pedir senha com readln
>
> O que a pessoa digita **aparece** na tela. Para senha há `System.console().readPassword()`, que esconde.

> [!atencao] Vírgula ou ponto?
>
> No Brasil, digitam `7,50`. O `new BigDecimal("7,50")` falha. Troque antes: `digitado.replace(",", ".")`.
