> [!definicao]
>
> O **for** repete um bloco com uma **contagem**. Em uma linha só ficam: onde começa, até quando vai e quanto anda a cada volta.

> [!analogia] Subir a escada contando
>
> “**Começo** no degrau 1. **Enquanto** não passar do 10, subo. A cada passo, **mais um**.” Está tudo combinado **antes** de pôr o pé na escada. O `while` é diferente: é andar no escuro até encostar na parede. O `for` é para quando você está vendo os degraus.

```animacao
subir-a-escada-java
```

## As três partes

```java Escada.java
void main() {
    for (int degrau = 1; degrau <= 5; degrau++) {
        IO.println("Degrau " + degrau);
    }
}
```

Rodando com `java Escada.java`:

```text saída
Degrau 1
Degrau 2
Degrau 3
Degrau 4
Degrau 5
```

| Parte | Quando acontece |
| --- | --- |
| `int degrau = 1` | Uma vez, no começo |
| `degrau <= 5` | **Antes** de cada volta |
| `degrau++` | **Depois** de cada volta |

A ordem real é: começa, pergunta, faz, anda, pergunta, faz, anda… até a pergunta dar não.

## Mudar o passo

```java Passos.java
void main() {
    for (int i = 10; i >= 0; i -= 5) {
        IO.print(i + " ");
    }
    IO.println("Já!");

    for (int par = 2; par <= 10; par += 2) {
        IO.print(par + " ");
    }
    IO.println();
}
```

Rodando com `java Passos.java`:

```text saída
10 5 0 Já!
2 4 6 8 10 
```

Para trás, de dois em dois, de cinco em cinco. É só mudar as três partes.

## Somar enquanto passa

```java Soma.java
void main() {
    int soma = 0;
    for (int n = 1; n <= 100; n++) {
        soma += n;
    }
    IO.println(soma);
}
```

Rodando com `java Soma.java`:

```text saída
5050
```

O desenho se repete em mil programas: **uma variável fora** do laço, que começa em zero, e **cada volta acrescenta** um pouco. Se `soma` fosse criada dentro, nasceria zerada a cada volta.

## Um dentro do outro

```java Tabuada.java
void main() {
    for (int linha = 1; linha <= 3; linha++) {
        for (int coluna = 1; coluna <= 5; coluna++) {
            IO.print(String.format("%4d", linha * coluna));
        }
        IO.println();
    }
}
```

Rodando com `java Tabuada.java`:

```text saída
   1   2   3   4   5
   2   4   6   8  10
   3   6   9  12  15
```

Para **cada** linha, o de dentro dá todas as suas voltas. São 3 vezes 5, ou 15 no total. É como os ponteiros do relógio: o dos minutos dá uma volta inteira para o das horas andar um passo.

## Por que todo mundo começa do zero

Você verá muito `for (int i = 0; i < 5; i++)`. São **cinco** voltas: 0, 1, 2, 3, 4. O costume vem dos [arrays](/conceitos/arrays-em-java), cuja primeira posição é a zero. Regra prática: começou em **0**, use `<`. Começou em **1**, use `<=`.

## Sua vez

Mostre um triângulo de asteriscos com 4 linhas. Dica: `"*".repeat(3)` dá três.

```java Triangulo.java
void main() {
    for (int linha = 1; linha <= 4; linha++) {
        IO.println("*".repeat(linha));
    }
}
```

Rodando com `java Triangulo.java`:

```text saída
*
**
***
****
```

- [ ] Sei em que ordem as três partes acontecem
- [ ] Sei quantas voltas dá `i = 0; i < 10`
- [ ] Crio a variável que acumula **fora** do laço

> [!nao] Mexer no contador dentro do bloco
>
> Um `i++` a mais no meio pula voltas e confunde quem lê, porque o cabeçalho promete outra coisa. Se precisa de passos irregulares, é `while`.

> [!atencao] O erro de um a mais ou a menos
>
> `<=` no lugar de `<` dá uma volta extra. É tão comum que tem nome: *off-by-one*. Confira sempre a **primeira** e a **última** volta.
