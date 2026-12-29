> [!definicao]
>
> O **switch como expressão** usa uma seta, `->`, e **devolve um valor**. Cada caso cuida só de si, e o compilador cobra que todas as possibilidades tenham resposta.

> [!analogia] A máquina de salgadinhos
>
> Você aperta **B3**. A máquina gira **só** aquela mola, e cai **um** pacote. Não desce o B4 junto. Se o código não existe, ela diz “opção inválida”. E o técnico não deixa sair da fábrica uma máquina com botão que não leva a nada. Compare com o prédio dos escorregadores.

```animacao
maquina-de-salgadinhos-java
```

## A mesma cantina, outra cara

```java Prato.java
void main() {
    int dia = 3;

    String prato = switch (dia) {
        case 1 -> "pastel";
        case 2 -> "coxinha";
        case 3 -> "bolo";
        case 6, 7 -> "fechado";
        default -> "surpresa";
    };

    IO.println("Hoje: " + prato);
}
```

Rodando com `java Prato.java`:

```text saída
Hoje: bolo
```

Três diferenças:

1. O resultado vai **direto** para `prato`. O switch inteiro vale “bolo”
2. `case 6, 7` junta os dois sem truque
3. Há um **ponto e vírgula** depois da última chave, porque tudo aquilo é uma ordem só: `String prato = ...;`

## O Java confere se falta algum

```java Faltou.java
void main() {
    int dia = 5;
    String prato = switch (dia) {
        case 1 -> "pastel";
        case 2 -> "coxinha";
    };
    IO.println(prato);
}
```

Rodando com `java Faltou.java`:

```text saída
Faltou.java:3: error: the switch expression does not cover all possible input values
    String prato = switch (dia) {
                   ^
1 error
error: compilation failed
```

“A expressão switch não cobre todos os valores possíveis.” Quanto valeria `prato` no dia 5? Ninguém sabe, então ele não deixa passar. Com `default`, todo dia tem resposta.

## Quando o caso faz mais de uma coisa

Abra chaves e entregue o valor com `yield`, que quer dizer “produza”:

```java Preco.java
void main() {
    String tamanho = "G";

    int preco = switch (tamanho) {
        case "P" -> 5;
        case "M" -> 7;
        case "G" -> {
            int base = 7;
            int recheioExtra = 3;
            yield base + recheioExtra;
        }
        default -> 0;
    };

    IO.println(preco);
}
```

Rodando com `java Preco.java`:

```text saída
10
```

`return` sairia do método inteiro. `yield` entrega o valor só ao switch.

## Também serve para agir

Sem guardar nada, a seta funciona como ordem:

```java
switch (opcao) {
    case 1 -> IO.println("Novo pedido");
    case 2 -> IO.println("Fechar conta");
    default -> IO.println("Opção inválida");
}
```

Nenhum `break`, nenhum escorregão. Nessa forma, sem devolver valor, o `default` é opcional para números e textos. Escreva mesmo assim.

| | Clássico | Com seta |
| --- | --- | --- |
| Escorrega sem `break` | Sim | **Não** |
| Devolve valor | Não | **Sim** |
| Cobra os casos que faltam | Não | **Sim**, quando devolve valor |

## Sua vez

Receba um mês, de 1 a 12, e devolva a quantidade de dias. Janeiro, março, maio, julho, agosto, outubro e dezembro têm 31. Fevereiro, 28. O resto, 30. Cabe em quatro linhas de `case`.

- [ ] Escrevo `case` com seta
- [ ] Lembro do ponto e vírgula no fim
- [ ] Sei quando usar `yield`

> [!nao] Pôr default só para calar o compilador
>
> `default -> ""` esconde o caso esquecido. Melhor parar com um erro claro: `default -> throw new IllegalArgumentException("dia " + dia)`.

> [!atencao] Fica ainda melhor
>
> Nas versões recentes, o `case` também testa **tipos** e condições, com `when`. Isso está no módulo de tipos modernos.
