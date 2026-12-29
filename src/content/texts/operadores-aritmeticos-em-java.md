> [!definicao]
>
> **Operadores aritméticos** são os sinais de conta: `+`, `-`, `*` para multiplicar, `/` para dividir e `%` para o **resto** da divisão.

> [!analogia] Sete balas para dois amigos
>
> Você tem **7 balas** para dividir entre **2** amigos. Ninguém vai partir bala com a faca. Dá **3** para cada um, e **sobra 1**. O Java pensa igual quando os números são inteiros: `7 / 2` é 3, e `7 % 2` é 1, a bala que sobrou. Agora, se fosse **suco**, dava para repartir: três copos e meio para cada um. Suco é `double`.

```animacao
sete-balas-java
```

## Todos de uma vez

```java Contas.java
void main() {
    IO.println(7 + 2);
    IO.println(7 - 2);
    IO.println(7 * 2);
    IO.println(7 / 2);
    IO.println(7 % 2);
    IO.println(7.0 / 2);
}
```

Rodando com `java Contas.java`:

```text saída
9
5
14
3
1
3.5
```

As três últimas linhas merecem calma:

| Conta | Resultado | Por quê |
| --- | --- | --- |
| `7 / 2` | 3 | Dois inteiros: a parte quebrada é **descartada** |
| `7 % 2` | 1 | O que sobrou |
| `7.0 / 2` | 3.5 | Um deles tem ponto, então a conta é com quebrados |

Descartar **não é arredondar**. `99 / 100` dá 0, e não 1.

## Para que serve o resto

Parece inútil e é um dos sinais mais usados:

```java Resto.java
void main() {
    int minutos = 135;
    IO.println(minutos / 60 + "h" + minutos % 60);

    IO.println("10 é par? " + (10 % 2 == 0));
    IO.println("7 é par? " + (7 % 2 == 0));

    int salgados = 50;
    IO.println("Caixas de 12: " + salgados / 12);
    IO.println("Avulsos: " + salgados % 12);
}
```

Rodando com `java Resto.java`:

```text saída
2h15
10 é par? true
7 é par? false
Caixas de 12: 4
Avulsos: 2
```

- **Horas e minutos:** 135 minutos são 2 horas e sobram 15
- **Par ou ímpar:** par é quem não deixa resto na divisão por 2
- **Embalar:** 4 caixas cheias e 2 salgados soltos

## O mais que não soma

Com texto no meio, `+` **emenda**:

```java Emenda.java
void main() {
    IO.println("Mesa " + 4);
    IO.println("Total: " + 10 + 5);
    IO.println("Total: " + (10 + 5));
}
```

Rodando com `java Emenda.java`:

```text saída
Mesa 4
Total: 105
Total: 15
```

A segunda linha deu `105`! O Java vai da esquerda para a direita: texto com 10 vira texto, e esse texto com 5 vira mais texto. Os **parênteses** mandam somar primeiro.

## Dividir por zero

| Conta | O que acontece |
| --- | --- |
| `10 / 0` | O programa **para**, com `ArithmeticException` |
| `10.0 / 0` | Dá `Infinity`, sem erro nenhum |

O segundo é traiçoeiro: o programa continua, carregando um “infinito” que vai aparecer na tela do cliente.

## Sua vez

Quarenta alunos vão de van. Cabem 15 em cada uma. Quantas vans saem **cheias**, e quantos alunos sobram? Escreva antes de olhar.

São `40 / 15`, que dá 2, e `40 % 15`, que dá 10. E para saber quantas vans **chamar**, incluindo a última incompleta? `(40 + 14) / 15` dá 3. Guarde esse truque: some o divisor menos um antes de dividir, e a conta arredonda para cima.

- [ ] Sei o que `7 / 2` devolve, e por quê
- [ ] Uso `%` para saber se é par
- [ ] Ponho parênteses ao somar dentro de um texto

> [!nao] Fazer média com inteiros
>
> `(7 + 8) / 2` dá 7, e o aluno perde meio ponto. Escreva `2.0`.

> [!atencao] Resto de número negativo
>
> `-7 % 2` dá `-1`, e não 1. Quem testa ímpar com `n % 2 == 1` erra nos negativos. Teste com `n % 2 != 0`.
