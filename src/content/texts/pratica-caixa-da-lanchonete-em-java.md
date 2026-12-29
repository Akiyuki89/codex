> [!definicao]
>
> Vamos construir o **caixa da Cantina da Lia**: ele registra pedidos, aplica descontos, recebe o pagamento e fecha o dia. Entra aqui quase tudo do módulo.

> [!analogia] O teatro da escola
>
> Para montar a peça, ninguém começa pelo cenário. Primeiro se lê a história e se anota: **quem são os personagens** e **o que cada um faz**. Depois cada criança decora só o **seu** papel. A princesa não precisa saber as falas do dragão. Na hora, um chama o outro, e a história anda.

```animacao
teatro-da-escola-java
```

## A história

> O cliente faz um **pedido** com vários **produtos**. Professor tem **desconto**. Paga em Pix ou dinheiro. No fim do dia, a Lia quer saber quanto **o caixa** recebeu.

| Personagem | Sabe | Faz |
| --- | --- | --- |
| `Produto` | nome, preço | — |
| `Pedido` | itens, desconto | adicionar, total |
| `Desconto` | — | diz quanto tirar |
| `Pagamento` | — | confere e recebe |
| `Caixa` | total do dia | registrar |

`Desconto` e `Pagamento` **variam**, então são interfaces.

## As peças

```java Cantina.java
class Produto {
    private final String nome;
    private final int preco;

    Produto(String nome, int preco) {
        if (preco <= 0) throw new IllegalArgumentException("Preço inválido: " + nome);
        this.nome = nome;
        this.preco = preco;
    }

    int preco() { return preco; }

    @Override public String toString() { return nome + " " + preco; }
}

interface Desconto {
    int sobre(int valor);
}

class SemDesconto implements Desconto {
    public int sobre(int valor) { return 0; }
}

class DescontoProfessor implements Desconto {
    public int sobre(int valor) { return valor / 10; }
}

class Pedido {
    private final List<Produto> itens = new ArrayList<>();
    private final Desconto desconto;

    Pedido(Desconto desconto) { this.desconto = desconto; }

    Pedido com(Produto produto) {
        itens.add(produto);
        return this;
    }

    int total() {
        int soma = 0;
        for (Produto item : itens) soma += item.preco();
        return soma - desconto.sobre(soma);
    }

    @Override public String toString() { return itens + " = " + total(); }
}

interface Pagamento {
    boolean receber(int valor);
}

class Pix implements Pagamento {
    public boolean receber(int valor) { return true; }
}

class Dinheiro implements Pagamento {
    private final int entregue;

    Dinheiro(int entregue) { this.entregue = entregue; }

    public boolean receber(int valor) {
        if (entregue < valor) return false;
        IO.println("  troco: " + (entregue - valor));
        return true;
    }
}

class Caixa {
    private int recebido = 0;

    void registrar(Pedido pedido, Pagamento pagamento) {
        boolean pago = pagamento.receber(pedido.total());
        if (pago) recebido += pedido.total();
        IO.println(pedido + (pago ? "  PAGO" : "  RECUSADO"));
    }

    int recebido() { return recebido; }
}

void main() {
    var coxinha = new Produto("coxinha", 7);
    var suco = new Produto("suco", 5);
    var bolo = new Produto("bolo", 6);
    var caixa = new Caixa();

    caixa.registrar(new Pedido(new SemDesconto()).com(coxinha).com(suco), new Dinheiro(20));
    caixa.registrar(new Pedido(new DescontoProfessor()).com(coxinha).com(coxinha).com(bolo), new Pix());
    caixa.registrar(new Pedido(new SemDesconto()).com(bolo), new Dinheiro(5));

    IO.println("Total do dia: " + caixa.recebido());
}
```

Rodando com `java Cantina.java`:

```text saída
  troco: 8
[coxinha 7, suco 5] = 12  PAGO
[coxinha 7, coxinha 7, bolo 6] = 18  PAGO
[bolo 6] = 6  RECUSADO
Total do dia: 30
```

Confira na mão: 7 + 5 = 12, e troco de 20 é 8. O professor: 7 + 7 + 6 = 20, menos 2. O último deu 5 para pagar 6, e não entrou na conta. 12 + 18 = 30.

## Onde está cada ideia

| Ideia | Onde |
| --- | --- |
| Encapsulamento | Ninguém mexe em `recebido` por fora |
| Construtor que recusa | `Produto` com preço zero não nasce |
| Interface | `Desconto` e `Pagamento` |
| Polimorfismo | `pagamento.receber(...)` |
| Composição | O pedido **tem** itens e um desconto |
| Imutável | `Produto` |

Repare no `Caixa`: nenhum `if` sobre o tipo de pagamento. Ele nem sabe que Pix existe.

## Sua vez

1. Crie `DescontoFixo(3)`, que tira 3 reais. Quantas classes antigas você precisou mexer? Deve ser **zero**
2. E se o desconto for maior que o total? Decida e trate
3. Faça o caixa contar quantos pedidos foram recusados
4. Crie o pagamento `ValeLanche`, com saldo que diminui a cada uso

Se o primeiro desafio pediu mudança no `Pedido` ou no `Caixa`, volte ao artigo de interfaces.

- [ ] Digitei e rodei, em vez de copiar
- [ ] Fiz pelo menos dois desafios
- [ ] Sei explicar por que `Desconto` é uma interface

> [!nao] Usar int para dinheiro com centavos
>
> Aqui os preços são inteiros para a conta caber na cabeça. Com centavos, use `BigDecimal`, do segundo módulo.

> [!atencao] O receber que faz duas coisas
>
> `Dinheiro` confere **e** mostra o troco na tela. Num sistema de verdade, ele devolveria o troco, e outra parte mostraria. Refatorar isso é um ótimo quinto desafio.
