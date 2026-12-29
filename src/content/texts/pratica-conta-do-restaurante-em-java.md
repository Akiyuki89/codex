> [!definicao]
>
> Vamos construir um programa que recebe o **valor da conta**, a **taxa de serviço** e o **número de pessoas**, e mostra quanto cada uma paga. Ele usa quase tudo que você viu neste módulo.

> [!analogia] Quem fica com o centavo?
>
> Três amigos, uma conta de **R$ 10,00**. Cada um põe 3,33 na mesa. O garçom conta: **9,99**. Falta um centavo, e ele não vai embora sem ele. Ninguém errou a divisão: o dinheiro é que não se parte mais do que em centavos. Alguém precisa pôr uma moedinha a mais. O programa também precisa **decidir quem**.

```animacao
quem-fica-com-o-centavo-java
```

## Antes de digitar

Papel e lápis. Todo programa responde a três perguntas:

| Entra | Acontece | Sai |
| --- | --- | --- |
| Valor da conta | Soma a taxa | Total |
| Taxa, em % | Divide | Valor por pessoa |
| Pessoas | Acha a diferença | Quem paga centavos a mais |

E faça um caso **de cabeça**: conta de 100, taxa de 10%, 4 pessoas. Total 110, cada um 27,50. É com isso que você vai conferir o programa.

## Versão 1: valores fixos

Ainda sem perguntar nada:

```java Conta1.java
void main() {
    var conta = new BigDecimal("100.00");
    int taxa = 10;
    int pessoas = 4;

    var servico = conta.multiply(BigDecimal.valueOf(taxa))
            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    var total = conta.add(servico);
    var cada = total.divide(BigDecimal.valueOf(pessoas), 2, RoundingMode.DOWN);

    IO.println("Serviço: " + servico);
    IO.println("Total:   " + total);
    IO.println("Cada um: " + cada);
}
```

Rodando com `java Conta1.java`:

```text saída
Serviço: 10.00
Total:   110.00
Cada um: 27.50
```

Bateu com o papel. `RoundingMode.DOWN` arredonda **para baixo**, de propósito. Assim, nunca se cobra a mais, e a diferença é sempre algo que **falta**.

## Versão 2: perguntar e fechar os centavos

```java Conta.java
void main() {
    var br = Locale.of("pt", "BR");

    var conta = new BigDecimal(IO.readln("Valor da conta: ").strip().replace(",", "."));
    int taxa = Integer.parseInt(IO.readln("Taxa de serviço (%): ").strip());
    int pessoas = Integer.parseInt(IO.readln("Pessoas: ").strip());

    var servico = conta.multiply(BigDecimal.valueOf(taxa))
            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    var total = conta.add(servico);

    var cada = total.divide(BigDecimal.valueOf(pessoas), 2, RoundingMode.DOWN);
    var falta = total.subtract(cada.multiply(BigDecimal.valueOf(pessoas)));

    IO.println("""

            Serviço    %8s
            Total      %8s
            Cada um    %8s
            Primeiro   %8s"""
            .formatted(ver(servico, br), ver(total, br), ver(cada, br), ver(cada.add(falta), br)));
}

String ver(BigDecimal valor, Locale br) {
    return String.format(br, "%.2f", valor);
}
```

Digitando **100**, **10** e **3**:

```text conversa
Valor da conta: 100
Taxa de serviço (%): 10
Pessoas: 3

Serviço       10,00
Total        110,00
Cada um       36,66
Primeiro      36,68
```

## Conferir

Dois amigos pagam 36,66, e o primeiro paga 36,68. Some os três: **110,00**, igual ao total. Se não batesse, haveria um centavo perdido. Essa conferência vale mais do que olhar a tela e achar bonito.

O pedaço `String ver(...)`, no fim, é um **método**: um trecho com nome, para não repetir a formatação quatro vezes. O próximo assunto grande depois das repetições é justamente esse.

## Quebre o programa

| Digite | O que acontece? |
| --- | --- |
| Pessoas: 0 | Divisão por zero |
| Pessoas: -2 | Valor negativo, sem aviso |
| Conta: `abc` | `NumberFormatException` |
| Taxa: 10,5 | Falha: `parseInt` quer inteiro |

Você ainda não tem todas as ferramentas para tratar cada caso. No próximo módulo, com `if` e repetição, dá para **perguntar de novo**.

## Desafios

1. Aceite taxa quebrada, como 12,5
2. Mostre os valores com `R$`, usando `NumberFormat`
3. Se a pessoa deixar a taxa em branco, use 10

- [ ] Fiz o caso de papel antes
- [ ] Os valores somados dão **exatamente** o total
- [ ] Testei com números que dão dízima

> [!nao] Escrever tudo e só então rodar
>
> Vinte linhas novas com um erro são vinte suspeitas. Duas linhas novas com um erro são duas. Rode a cada passo.

> [!atencao] Programa pronto não é programa bonito
>
> Se funcionou e está confuso, você está no caminho certo. Funcionar vem primeiro. Arrumar vem depois, e agora há o que arrumar.
