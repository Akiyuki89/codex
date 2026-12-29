> [!definicao]
>
> O princípio **aberto e fechado** diz que um código deve estar **aberto** para ganhar casos novos e **fechado** para alterações no que já funciona. Você **acrescenta**, em vez de reabrir.

> [!analogia] A régua de tomadas
>
> Chegou um ventilador novo. Você quebra a parede e puxa um fio? Não: **encaixa** na régua. Quem fez a instalação não sabia do ventilador, e nem precisava. Deixou um **lugar de encaixe**. Uma casa em que cada aparelho novo exige um pedreiro está fechada para crescer. Uma casa com cem tomadas em cada parede, por via das dúvidas, também foi mal pensada.

```animacao
regua-de-tomadas-java
```

## Quebrando a parede

```java
int desconto(Pedido p) {
    if (p.tipo().equals("estudante")) return p.total() / 10;
    if (p.tipo().equals("aniversario")) return 500;
    if (p.tipo().equals("feriado")) ...      // e cada novo, aqui dentro
    return 0;
}
```

Toda promoção nova mexe no arquivo de **todas** as outras. Um engano na do feriado derruba a dos estudantes.

## Um lugar de encaixe

```java Promocoes.java
record Pedido(int total, boolean estudante, boolean aniversario) { }

interface Promocao {
    boolean vale(Pedido p);
    int desconto(Pedido p);
}

record Estudante() implements Promocao {
    public boolean vale(Pedido p) { return p.estudante(); }
    public int desconto(Pedido p) { return p.total() / 10; }
}

record Aniversario() implements Promocao {
    public boolean vale(Pedido p) { return p.aniversario(); }
    public int desconto(Pedido p) { return 500; }
}

class Caixa {
    private final List<Promocao> promocoes;
    Caixa(List<Promocao> promocoes) { this.promocoes = promocoes; }

    int cobrar(Pedido p) {
        int maior = promocoes.stream().filter(x -> x.vale(p)).mapToInt(x -> x.desconto(p)).max().orElse(0);
        return p.total() - maior;
    }
}

record AcimaDeCem() implements Promocao {                      // chegou depois
    public boolean vale(Pedido p) { return p.total() >= 10_000; }
    public int desconto(Pedido p) { return 2_000; }
}

void main() {
    var bia = new Pedido(12_000, true, true);
    IO.println("antes:  " + new Caixa(List.of(new Estudante(), new Aniversario())).cobrar(bia));
    IO.println("depois: " + new Caixa(List.of(new Estudante(), new Aniversario(), new AcimaDeCem())).cobrar(bia));
}
```

Rodando com `java Promocoes.java`:

```text saída
antes:  10800
depois: 10000
```

A promoção nova é uma peça nova. O `Caixa` **não foi tocado**, e os testes dele continuam valendo.

No Spring, nem a lista você monta: marque cada promoção com `@Component`, peça `List<Promocao>` no construtor, e ele entrega todas as que achar.

## E o switch?

Ele não é vilão. Existem **dois** jeitos de crescer, e cada desenho facilita um:

| O que chega de novo | Melhor desenho |
| --- | --- |
| **Tipos** novos, com as mesmas operações | Interface: um arquivo por tipo |
| **Operações** novas, sobre tipos fixos | `sealed` com `switch` |

Formas de pagamento mudam a cada ano: interface. As situações de um pedido são quatro há dez anos, e toda semana alguém quer um relatório novo sobre elas: [classe selada](/conceitos/classes-seladas-em-java) com `switch`. Se um dia surgir a quinta, o **compilador** aponta cada lugar a completar.

## Não adivinhe

Você não sabe onde o sistema vai crescer. Criar encaixes em toda parte deixa tudo mais difícil de ler, e o crescimento vem por outro lado.

Escreva o `if` simples. Quando o **segundo** ou o terceiro caso chegar pelo mesmo lado, ali está a parede certa para a tomada.

- [ ] Um caso novo não altera os antigos
- [ ] O encaixe surgiu de uma mudança que já aconteceu
- [ ] Onde os tipos são fixos, usei `sealed`
- [ ] Alguém novo acha a lista de casos em um minuto

> [!nao] Fechado não é proibido
>
> Defeito se conserta no lugar. O princípio fala de **novidades**, e não de erros.

> [!atencao] A ordem escondida
>
> Com uma lista de regras, a ordem pode importar. Aqui, escolhemos a de **maior** desconto, e a ordem deixou de importar. Se a sua precisar de uma, use `@Order` e escreva um teste.
