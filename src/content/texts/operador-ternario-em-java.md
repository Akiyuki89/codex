> [!definicao]
>
> O **operador ternário** escolhe entre **dois valores** com base em uma pergunta: `pergunta ? seSim : seNao`. O nome vem de ter três partes.

> [!analogia] Açúcar ou adoçante?
>
> A garçonete olha a comanda e serve o café: diabético? **Adoçante**. Senão, **açúcar**. Um gesto só, uma escolha entre dois sachês. Ela não para a cantina para decidir. Agora, se a pergunta fosse “feche a conta, limpe a mesa e chame o próximo”, não caberia num gesto. Aí é `if`.

```animacao
acucar-ou-adocante-java
```

## As duas formas

Com `if`, seis linhas:

```java
String sache;
if (diabetico) {
    sache = "adoçante";
} else {
    sache = "açúcar";
}
```

Com ternário, uma:

```java Cafe.java
void main() {
    boolean diabetico = true;
    String sache = diabetico ? "adoçante" : "açúcar";
    IO.println(sache);
}
```

Rodando com `java Cafe.java`:

```text saída
adoçante
```

Leia assim: “é diabético? **então** adoçante, **senão** açúcar”. O `?` é o “então”. O `:` é o “senão”.

## Onde fica ótimo

```java Plural.java
void main() {
    int itens = 1;
    IO.println(itens + (itens == 1 ? " item" : " itens"));

    itens = 3;
    IO.println(itens + (itens == 1 ? " item" : " itens"));

    int a = 8;
    int b = 5;
    int maior = a > b ? a : b;
    IO.println("Maior: " + maior);
}
```

Rodando com `java Plural.java`:

```text saída
1 item
3 itens
Maior: 8
```

Singular e plural é o uso clássico. Repare nos **parênteses** em volta: sem eles, o `+` agiria antes da pergunta, e a linha nem compilaria.

## Onde fica péssimo

```java
String tipo = idade < 12 ? "criança" : idade < 18 ? "jovem" : idade < 60 ? "adulto" : "idoso";
```

Funciona. E quem lê precisa parar, respirar e contar os dois pontos. Para mais de dois caminhos, prefira `else if` ou [switch](/conceitos/switch-como-expressao-em-java).

| Situação | Use |
| --- | --- |
| Escolher entre dois valores curtos | Ternário |
| Mais de dois caminhos | `else if` ou `switch` |
| Fazer algo, e não escolher | `if` |

## Precisa dos dois lados

O ternário sempre devolve um valor, então o “senão” é obrigatório. `x = sim ? 1;` nem compila. Se você só quer agir quando for sim, está procurando o `if`.

## Sua vez

Escreva com ternário: se o total for 30 ou mais, a entrega é 0. Senão, é 6. Depois mostre o total com a entrega somada.

```java Entrega.java
void main() {
    int total = 28;
    int entrega = total >= 30 ? 0 : 6;
    IO.println("A pagar: " + (total + entrega));
}
```

- [ ] Consigo ler um ternário em voz alta
- [ ] Uso só para escolher entre dois valores
- [ ] Ponho parênteses dentro de um texto

> [!nao] Economizar linha a qualquer custo
>
> Código é lido muito mais vezes do que escrito. Se a linha exige esforço, abra em `if` e poupe o próximo leitor, que costuma ser você.

> [!atencao] Tipos misturados surpreendem
>
> `true ? 1 : 2.0` dá **1.0**. O Java precisa de um tipo só para os dois lados e escolheu o que aceita ambos.
