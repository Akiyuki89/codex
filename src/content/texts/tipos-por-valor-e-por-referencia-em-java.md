> [!definicao]
>
> Uma variável **primitiva** guarda o **valor**. Uma variável de **objeto** guarda uma **referência**: o endereço de onde o objeto está. Copiar a referência não copia o objeto.

> [!analogia] A cópia da chave
>
> Você faz uma **cópia da chave** de casa e dá para a sua irmã. Agora há duas chaves e **uma casa só**. Se ela pintar a sala de azul, você entra e encontra a sala azul. Já um **xerox do desenho** é diferente: ela risca o dela, e o seu continua limpo. Número é xerox. Objeto é chave.

```animacao
copia-da-chave-java
```

## Número: xerox

```java Numeros.java
void main() {
    int a = 10;
    int b = a;
    b = 99;

    IO.println("a = " + a);
    IO.println("b = " + b);
}
```

Rodando com `java Numeros.java`:

```text saída
a = 10
b = 99
```

`b = a` copiou o 10. Depois, cada um seguiu a sua vida. Mexer em `b` não tocou em `a`.

## Objeto: chave

Um **array** é uma fileira de valores, entre chaves. Aqui, três preços. A primeira posição é a **zero**:

```java Precos.java
void main() {
    int[] cardapio = {7, 5, 9};
    int[] copia = cardapio;
    copia[0] = 99;

    IO.println("cardapio: " + cardapio[0]);
    IO.println("copia:    " + copia[0]);
}
```

Rodando com `java Precos.java`:

```text saída
cardapio: 99
copia:    99
```

Eu mexi em `copia`, e o `cardapio` mudou junto! Não há fantasma. Só existe **um** array. `copia = cardapio` fez outra **chave** da mesma casa.

## O que está na memória

```ramos
Dois nomes, um objeto
- cardapio: aponta para o array 1
- copia: aponta para o array 1
- array 1: 99, 5, 9
```

## Uma cópia de verdade

```java CopiaReal.java
void main() {
    int[] cardapio = {7, 5, 9};
    int[] copia = cardapio.clone();
    copia[0] = 99;

    IO.println("cardapio: " + cardapio[0]);
    IO.println("copia:    " + copia[0]);
}
```

Rodando com `java CopiaReal.java`:

```text saída
cardapio: 7
copia:    99
```

`clone()` constrói outra casa, igual, e entrega a chave **dela**.

## Quem é quem

| Guarda o valor | Guarda a referência |
| --- | --- |
| `int`, `long`, `double` | `String` |
| `boolean`, `char` | Arrays, como `int[]` |
| `byte`, `short`, `float` | Tudo que você cria com `new` |

Um truque para lembrar: os primitivos começam com letra **minúscula**. `String`, `Pedido` e `Cliente` começam com maiúscula.

## E o texto?

`String` também é referência. Mesmo assim, ninguém leva esse susto com ela, porque um texto **não pode ser alterado** por dentro. O [artigo sobre isso](/conceitos/string-nao-muda-em-java) explica.

- [ ] Sei por que o `cardapio` mudou
- [ ] Sei pedir uma cópia de verdade
- [ ] Desconfio quando dois nomes recebem o mesmo objeto

> [!nao] Achar que igual faz cópia sempre
>
> Com objetos, `=` copia o **endereço**. Boa parte dos “mudou sozinho!” de quem começa nasce aqui.

> [!atencao] Compartilhar também é bom
>
> Um cardápio com mil itens, usado por dez partes do programa, não precisa de dez cópias. O risco aparece quando alguém **altera** o que é de todos sem avisar.
