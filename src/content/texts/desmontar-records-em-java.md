> [!definicao]
>
> **Desmontar** um record é, na mesma linha em que se confere o tipo, dar nome aos **valores de dentro**. `case Moto(int km)` já entrega `km`.

> [!analogia] Abrir a lancheira
>
> A mãe diz: “se for a **lancheira azul**, dentro há um **sanduíche** e um **suco**”. Você não abre, tira um pote, olha, põe na mesa, volta… Num gesto só, abriu e já está com o sanduíche em uma mão e o suco na outra. E, se o sanduíche vier em um **saquinho**, abre os dois de uma vez.

```animacao
abrir-a-lancheira-java
```

## Com e sem

```java Abrir.java
record Produto(String nome, int preco) { }

void main() {
    Object coisa = new Produto("Coxinha", 7);

    if (coisa instanceof Produto p) {
        IO.println(p.nome() + " " + p.preco());
    }

    if (coisa instanceof Produto(String nome, int preco)) {
        IO.println(nome + " " + preco);
    }
}
```

Rodando com `java Abrir.java`:

```text saída
Coxinha 7
Coxinha 7
```

A segunda parece uma chamada ao construtor, **ao contrário**: em vez de pôr valores dentro, ela tira. Os nomes são seus. O que conta é a ordem.

## Um dentro do outro

```java Dentro.java
record Endereco(String bairro, int numero) { }
record Cliente(String nome, Endereco endereco) { }
record Pedido(Cliente cliente, int total) { }

String frete(Pedido pedido) {
    return switch (pedido) {
        case Pedido(Cliente(var nome, Endereco(var bairro, var n)), var total) when total >= 50 ->
            nome + ": grátis para " + bairro;
        case Pedido(Cliente(var nome, Endereco(var bairro, var n)), var total) ->
            nome + ": R$ 6 até " + bairro + ", " + n;
    };
}

void main() {
    var bia = new Cliente("Bia", new Endereco("Centro", 10));
    IO.println(frete(new Pedido(bia, 80)));
    IO.println(frete(new Pedido(bia, 20)));
}
```

Rodando com `java Dentro.java`:

```text saída
Bia: grátis para Centro
Bia: R$ 6 até Centro, 10
```

O padrão tem **o mesmo formato** do objeto. Sem ele, seria `pedido.cliente().endereco().bairro()`. O `var` dispensa repetir os tipos, que o Java já conhece.

## Escolher pelo que está dentro

```java Combina.java
sealed interface Forma { }
record Circulo(double raio) implements Forma { }
record Retangulo(double largura, double altura) implements Forma { }

String descrever(Forma forma) {
    return switch (forma) {
        case Circulo(var raio) -> "círculo de raio " + raio;
        case Retangulo(var l, var a) when l == a -> "quadrado de lado " + l;
        case Retangulo(var l, var a) -> "retângulo de área " + l * a;
    };
}

void main() {
    IO.println(descrever(new Circulo(2)));
    IO.println(descrever(new Retangulo(3, 3)));
    IO.println(descrever(new Retangulo(3, 4)));
}
```

Rodando com `java Combina.java`:

```text saída
círculo de raio 2.0
quadrado de lado 3.0
retângulo de área 12.0
```

Compare com o texto do problema: “círculo; retângulo de lados iguais; os outros retângulos”. O código diz a mesma coisa, na mesma ordem.

| Escreva | Quando |
| --- | --- |
| `case Moto m` | Vai usar o objeto inteiro |
| `case Moto(var km)` | Vai usar os valores |
| `case Moto(_)` | Só interessa que é moto |

O `_` é assunto do próximo artigo.

- [ ] Os nomes estão na ordem do record
- [ ] Não abro mais de dois níveis
- [ ] Dei nomes que dizem algo

> [!nao] Trocar a ordem
>
> Em `Retangulo(var altura, var largura)` os nomes estão invertidos, e o Java não tem como saber. Confira com a declaração.

> [!atencao] Mudar o record mexe em todos os padrões
>
> Acrescentou um campo? Todo `case` que o desmonta para de compilar. É um aviso útil, e um motivo para não desmontar o que muda toda semana.
