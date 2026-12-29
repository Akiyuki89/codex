> [!definicao]
>
> Nesta prática, a cantina recebe quatro **formas de pagamento**, cada uma com dados e regras próprias. Você vai usar enum, record, interface selada, padrões e tipo de resultado, tudo junto.

> [!analogia] O guichê do parque
>
> No guichê, cada um chega com uma coisa: dinheiro, cartão, vale da escola, convite. A moça tem um quadro com **quatro quadradinhos**, um para cada, e o que fazer. Um dia o parque passa a aceitar **pulseira**. Ela não precisa decorar nada novo: olha o quadro, vê o **quadradinho vazio** e pergunta à gerência o que escrever ali.

```animacao
guiche-do-parque-java
```

## As regras

| Forma | Tem | Regra |
| --- | --- | --- |
| Pix | chave | 5% de desconto |
| Dinheiro | valor entregue | Recusa se faltar; devolve troco |
| Cartão | bandeira, parcelas | Até 3 vezes; acima de uma, R$ 2 a mais |
| Vale | saldo | Recusa se faltar |

## O programa

```java Guiche.java
enum Bandeira { AZUL, VERDE }

sealed interface Pagamento { }
record Pix(String chave) implements Pagamento { }
record Dinheiro(int entregue) implements Pagamento { }
record Vale(int saldo) implements Pagamento { }
record Cartao(Bandeira bandeira, int parcelas) implements Pagamento {
    Cartao {
        if (parcelas < 1 || parcelas > 3) {
            throw new IllegalArgumentException("Parcelas de 1 a 3, veio " + parcelas);
        }
    }
}

sealed interface Resposta { }
record Pago(int cobrado, String detalhe) implements Resposta { }
record Recusado(String motivo) implements Resposta { }

Resposta cobrar(int total, Pagamento forma) {
    return switch (forma) {
        case Pix _ -> new Pago(total - total * 5 / 100, "Pix com desconto");
        case Dinheiro(var entregue) when entregue < total ->
            new Recusado("faltam " + (total - entregue));
        case Dinheiro(var entregue) -> new Pago(total, "troco " + (entregue - total));
        case Vale(var saldo) when saldo < total -> new Recusado("vale só tem " + saldo);
        case Vale(var saldo) -> new Pago(total, "sobram " + (saldo - total) + " no vale");
        case Cartao(var bandeira, var vezes) when vezes == 1 -> new Pago(total, "cartão " + bandeira);
        case Cartao(var bandeira, var vezes) ->
            new Pago(total + 2, "cartão " + bandeira + " em " + vezes + "x");
    };
}

String recibo(Resposta resposta) {
    return switch (resposta) {
        case Pago(var cobrado, var detalhe) -> "PAGO R$ " + cobrado + " (" + detalhe + ")";
        case Recusado(var motivo) -> "RECUSADO: " + motivo;
    };
}

void main() {
    List<Pagamento> fila = List.of(
        new Pix("bia@exemplo.com"), new Dinheiro(50), new Dinheiro(30),
        new Vale(45), new Cartao(Bandeira.AZUL, 1), new Cartao(Bandeira.VERDE, 3));

    for (Pagamento forma : fila) {
        IO.println(recibo(cobrar(40, forma)));
    }
}
```

Rodando com `java Guiche.java`:

```text saída
PAGO R$ 38 (Pix com desconto)
PAGO R$ 40 (troco 10)
RECUSADO: faltam 10
PAGO R$ 40 (sobram 5 no vale)
PAGO R$ 40 (cartão AZUL)
PAGO R$ 42 (cartão VERDE em 3x)
```

Confira o Pix: 5% de 40 é 2, então 38. E o cartão em três vezes: 42.

## Ler com calma

- **`Cartao` se protege**: quatro parcelas nem chegam a existir. Já “faltou dinheiro” é coisa do dia a dia, e vira `Recusado`
- Em cada par, o caso com `when` vem **antes** do geral
- `cobrar` não mostra nada na tela; `recibo` não faz conta
- Não há `default` em lugar nenhum

## O experimento principal

Acrescente a pulseira:

```java
record Pulseira(String codigo, int limite) implements Pagamento { }
```

Rode **sem mexer em mais nada**. O Java vai apontar o quadradinho vazio, no método `cobrar`. Preencha. E note que `recibo` nem precisou mudar.

## Desafios

1. O Pix só tem desconto acima de R$ 20
2. Crie `Convite`, que paga tudo e só vale uma vez. Onde guardar que já foi usado? Um record não muda…
3. Some o total do dia só com os `Pago`
4. Cada `Bandeira` cobra uma taxa. Ponha a taxa **no enum**

- [ ] Vi o erro da pulseira com os meus olhos
- [ ] Sei por que `Recusado` não é exceção
- [ ] Sei por que parcela inválida é

> [!nao] Pôr default para o erro sumir
>
> Compila na hora e transforma a pulseira em qualquer coisa. O erro **era** a ajuda.

> [!atencao] Porcentagem com inteiros
>
> `total * 5 / 100` corta os centavos: 5% de 21 dá 1. Com dinheiro de verdade, `BigDecimal` e uma regra de arredondamento.
