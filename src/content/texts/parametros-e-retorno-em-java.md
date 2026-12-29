> [!definicao]
>
> **Parâmetros** são informações que o método **recebe**. **Retorno** é o valor que ele **devolve** a quem chamou, com a palavra `return`.

> [!analogia] A máquina de suco
>
> Você põe **laranjas** em cima, e sai **suco** embaixo. Põe limão, sai limonada. A máquina é a mesma; o que muda é o que **entra**. E o suco cai no **seu copo**: você decide se bebe, guarda ou usa no bolo. Uma máquina que só *mostrasse* o suco atrás de um vidro não serviria para fazer bolo nenhum.

```animacao
maquina-de-suco-java
```

## Entra algo

```java Saudar.java
void main() {
    saudar("Bia");
    saudar("Rui");
}

void saudar(String nome) {
    IO.println("Oi, " + nome + "!");
}
```

Rodando com `java Saudar.java`:

```text saída
Oi, Bia!
Oi, Rui!
```

`String nome` é o **parâmetro**: um lugar que espera um texto. Na primeira chamada, `nome` vale “Bia”. Na segunda, “Rui”. O valor entregue, `"Bia"`, se chama **argumento**. Quase todo mundo usa as duas palavras como se fossem a mesma, e tudo bem.

## Sai algo

```java Total.java
void main() {
    int daBia = total(3, 7);
    int doRui = total(1, 5);

    IO.println("Bia: " + daBia);
    IO.println("Juntos: " + (daBia + doRui));
}

int total(int quantidade, int preco) {
    return quantidade * preco;
}
```

Rodando com `java Total.java`:

```text saída
Bia: 21
Juntos: 26
```

No lugar do `void` está `int`: “este método **devolve** um inteiro”. O `return` entrega. E `total(3, 7)` passa a **valer** 21, como se você tivesse escrito 21 ali.

## Devolver não é mostrar

Essa é a confusão número um:

| | `IO.println(x)` | `return x` |
| --- | --- | --- |
| Quem recebe | A **pessoa**, na tela | O **programa** |
| Dá para usar em outra conta? | Não | **Sim** |

Se `total` só mostrasse o valor, não haveria como somar o da Bia com o do Rui. Regra boa: quem **calcula** devolve; quem **conversa com a pessoa** mostra. Em métodos separados.

## return encerra na hora

```java Desconto.java
void main() {
    IO.println(desconto(120));
    IO.println(desconto(30));
}

int desconto(int total) {
    if (total >= 100) {
        return 10;
    }
    return 0;
}
```

Rodando com `java Desconto.java`:

```text saída
10
0
```

Ao entrar no primeiro `return`, o método **acaba**. A segunda linha só é alcançada quando o `if` deu não. Por isso, nem precisa de `else`.

## Todo caminho precisa devolver

```java Faltou.java
void main() {
    IO.println(desconto(30));
}

int desconto(int total) {
    if (total >= 100) {
        return 10;
    }
}
```

Rodando com `java Faltou.java`:

```text saída
Faltou.java:9: error: missing return statement
}
^
1 error
error: compilation failed
```

“Falta um return.” E com total 30, o que ele devolveria? Você prometeu um `int`, e o Java cobra em **todos** os caminhos.

## A ordem importa

`total(7, 3)` e `total(3, 7)` dão o mesmo, por sorte. Já em `troco(pago, conta)`, inverter dá um valor negativo, e os dois são `int`, então ninguém avisa. Quando houver muitos parâmetros do mesmo tipo, é sinal de criar um **objeto** para levá-los juntos.

- [ ] Sei o que entra e o que sai de cada método meu
- [ ] Quem calcula devolve; quem conversa mostra
- [ ] Todos os caminhos têm `return`

> [!nao] Ignorar o que voltou
>
> `total(3, 7);` sozinho na linha calcula 21 e joga fora. Guarde em uma variável, ou use direto.

> [!atencao] Mais de três ou quatro parâmetros
>
> Ninguém lembra a ordem de sete. Quem chama erra, e quem lê precisa contar vírgulas.
