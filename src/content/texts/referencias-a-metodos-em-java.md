> [!definicao]
>
> Uma **referência a método**, com `::`, entrega um método **que já existe** no lugar de uma lambda. `Produto::nome` quer dizer “o método `nome` de Produto”.

> [!analogia] Apontar para a pessoa
>
> “Quem sabe consertar a pia?” Você pode explicar: “uma pessoa que vem, abre o armário, troca o anel…”. Ou só **apontar**: “**ele**”. Se quem sabe já está ali, apontar é mais rápido e todo mundo entende. Explicar só faz sentido quando ninguém ainda sabe fazer.

```animacao
apontar-para-quem-sabe-java
```

## Antes e depois

```java Apontar.java
record Produto(String nome, int preco) {
    boolean barato() { return preco <= 5; }
}

void main() {
    var cardapio = new ArrayList<>(List.of(
        new Produto("suco", 5), new Produto("coxinha", 7), new Produto("bolo", 6)));

    cardapio.sort(Comparator.comparing(p -> p.nome()));
    cardapio.sort(Comparator.comparing(Produto::nome));

    cardapio.removeIf(Produto::barato);
    cardapio.forEach(IO::println);
}
```

Rodando com `java Apontar.java`:

```text saída
Produto[nome=bolo, preco=6]
Produto[nome=coxinha, preco=7]
```

As duas linhas do `sort` fazem o mesmo. A segunda se lê quase como uma frase: “compare por **nome do produto**”.

## Os quatro jeitos

| Escrita | Equivale a |
| --- | --- |
| `Produto::nome` | `p -> p.nome()` |
| `Integer::parseInt` | `s -> Integer.parseInt(s)` |
| `caixa::registrar` | `x -> caixa.registrar(x)` |
| `ArrayList::new` | `() -> new ArrayList<>()` |

No primeiro, o próprio item **é** o dono do método. No segundo, o item é **entregue** a um método static. No terceiro, há um objeto fixo à esquerda. O último chama o construtor.

Não é preciso classificar cada um. Leia “o método tal de tal lugar”, e o Java encaixa.

## O melhor uso: dar nome à regra

```java Regra.java
record Pedido(String cliente, int total, boolean pago) { }

boolean podeSair(Pedido p) {
    return p.pago() && p.total() > 0 && !p.cliente().isBlank();
}

void main() {
    var pedidos = List.of(
        new Pedido("Bia", 21, true), new Pedido("Rui", 12, false), new Pedido("", 9, true));

    IO.println(pedidos.stream().filter(this::podeSair).toList());
}
```

Rodando com `java Regra.java`:

```text saída
[Pedido[cliente=Bia, total=21, pago=true]]
```

`this::podeSair` diz **o quê**. As três condições ficaram em um método com nome, que pode ser testado sozinho. (`stream()` e `filter` chegam no próximo capítulo: aqui, leia “fique só com os que podem sair”.)

## Quando a lambda é melhor

- Precisa **mexer** no valor: `p -> p.preco() * 2`. Não há método pronto
- A referência fica maior que a lambda: `RelatorioDeVendasMensal::formatar` contra `v -> formatar(v)`
- Leva algo a mais: `p -> p.temNome("suco")`

- [ ] Troco `x -> x.algo()` por `Tipo::algo`
- [ ] Minhas regras têm nome de método
- [ ] Escolhi a forma mais fácil de ler

> [!nao] Pôr os parênteses
>
> `Produto::nome()` não compila. Com parênteses você **chama**; sem eles, você **aponta**.

> [!atencao] Referência ambígua
>
> Se há dois métodos com o mesmo nome, o Java às vezes não sabe qual é, e o erro fala em “ambiguous”. Volte para a lambda, que diz os parâmetros.
