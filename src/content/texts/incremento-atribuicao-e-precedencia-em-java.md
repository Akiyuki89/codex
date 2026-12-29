> [!definicao]
>
> **Atribuição composta** faz a conta e guarda de uma vez, como `+=`. **Incremento** é somar um, com `++`. **Precedência** é a ordem em que o Java resolve os sinais de uma mesma linha.

> [!analogia] Meia antes do sapato
>
> Você se veste em uma **ordem**: primeiro a meia, depois o sapato. Fora de ordem, tem as mesmas peças e um resultado ridículo. Contas também têm ordem: a multiplicação é a meia, a soma é o sapato. E se você quiser mesmo o sapato primeiro? Avise com **parênteses**.

```animacao
meia-antes-do-sapato-java
```

## Atalhos para mudar um valor

```java Atalhos.java
void main() {
    int total = 10;

    total += 5;
    IO.println(total);
    total -= 3;
    IO.println(total);
    total *= 2;
    IO.println(total);
    total++;
    IO.println(total);
}
```

Rodando com `java Atalhos.java`:

```text saída
15
12
24
25
```

| Atalho | Por extenso |
| --- | --- |
| `total += 5` | `total = total + 5` |
| `total -= 3` | `total = total - 3` |
| `total *= 2` | `total = total * 2` |
| `total++` | `total = total + 1` |
| `total--` | `total = total - 1` |

O `++` aparece sem parar em repetições, para contar voltas.

## Antes ou depois?

`fila++` e `++fila` somam um. A diferença só aparece se você **usar o valor na mesma linha**:

```java Senhas.java
void main() {
    int a = 5;
    IO.println(a++);
    IO.println(a);

    int b = 5;
    IO.println(++b);
    IO.println(b);
}
```

Rodando com `java Senhas.java`:

```text saída
5
6
6
6
```

- `a++`: **entrega** o 5 e depois soma. Mostra 5, e fica 6
- `++b`: soma e depois **entrega**. Mostra 6, e fica 6

Conselho sincero: use `++` **sozinho na linha**. Aí tanto faz, e ninguém precisa pensar.

## A ordem das contas

```java Ordem.java
void main() {
    IO.println(2 + 3 * 4);
    IO.println((2 + 3) * 4);
    IO.println(20 - 6 - 4);
}
```

Rodando com `java Ordem.java`:

```text saída
14
20
10
```

Do mais forte ao mais fraco:

**Quem vem primeiro**

```fluxo
Parênteses
++, -- e a negação !
Vezes, dividido, resto
Mais e menos
Maior, menor
Igual, diferente
E
OU
Guardar, com =
```

Empatou? Da esquerda para a direita. Por isso `20 - 6 - 4` é 10.

Repare que o **E** vem antes do **OU**. Assim, `a || b && c` é lido como `a || (b && c)`. Quase ninguém lembra, então escreva os parênteses.

## Não decore a tabela

Parênteses a mais não custam nada e não deixam o programa lento. `(preco * quantidade) + entrega` faz o mesmo que sem eles e poupa quem lê de lembrar regras.

## Sua vez

Quanto dá `10 + 6 / 2 * 3`? Resolva no papel, depois confira no [JShell](/conceitos/jshell).

É 19: `6 / 2` é 3, vezes 3 é 9, mais 10. Divisão e multiplicação têm a **mesma** força, e vale a esquerda.

- [ ] Uso `+=` sem pensar
- [ ] Deixo `++` sozinho na linha
- [ ] Ponho parênteses quando misturo sinais

> [!nao] Fazer malabarismo em uma linha
>
> `x = i++ + ++i;` funciona e dá um valor. Ninguém deveria precisar descobrir qual. Quebre em três linhas.

> [!atencao] O atalho esconde uma conversão
>
> Com `int total = 10;`, `total += 2.7;` compila e dá **12**. O Java corta os centavos sem avisar. Já `total = total + 2.7;` é recusado, o que é bem melhor.
