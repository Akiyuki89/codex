> [!definicao]
>
> Um **stream** é um caminho por onde os itens de uma coleção passam, **um por um**, atravessando **etapas**: escolher, transformar, juntar. Ele não guarda nada.

> [!analogia] A esteira da fábrica de biscoito
>
> Os biscoitos saem do forno e entram na esteira. Um posto **tira** os quebrados. O seguinte põe **chocolate**. No fim, alguém **encaixota**. Ninguém carrega a fornada inteira de um posto a outro. E se não há **ninguém encaixotando**, a esteira nem liga: para quê?

```animacao
esteira-de-biscoito-java
```

## Com for e com stream

Os nomes dos produtos baratos, em maiúsculas:

```java Dois.java
record Produto(String nome, int preco) { }

void main() {
    var cardapio = List.of(new Produto("coxinha", 7), new Produto("suco", 5), new Produto("bala", 1));

    List<String> comFor = new ArrayList<>();
    for (Produto p : cardapio) {
        if (p.preco() <= 5) {
            comFor.add(p.nome().toUpperCase());
        }
    }

    List<String> comStream = cardapio.stream()
        .filter(p -> p.preco() <= 5)
        .map(p -> p.nome().toUpperCase())
        .toList();

    IO.println(comFor + " " + comStream);
}
```

Rodando com `java Dois.java`:

```text saída
[SUCO, BALA] [SUCO, BALA]
```

O `for` diz **como**: crie a lista, percorra, teste, ponha. O stream diz **o quê**: os baratos; o nome em maiúsculas; em lista.

## As três partes

**Todo stream tem**

```fluxo
Fonte: lista.stream()
Meio, quantas quiser: filter, map, sorted...
Fim, exatamente uma: toList, count, sum...
```

## Preguiçoso

```java Preguica.java
void main() {
    var numeros = List.of(1, 2, 3, 4, 5);

    numeros.stream().filter(n -> { IO.println("olhei " + n); return n > 2; });
    IO.println("nada aconteceu até aqui");

    var achado = numeros.stream()
        .filter(n -> { IO.println("olhei " + n); return n > 2; })
        .findFirst();
    IO.println(achado.get());
}
```

Rodando com `java Preguica.java`:

```text saída
nada aconteceu até aqui
olhei 1
olhei 2
olhei 3
3
```

Sem ninguém no fim, a esteira não ligou. E no segundo caso ele parou no **3**: pediram só o primeiro, para que olhar o 4 e o 5?

## Duas regras

**Não altera a origem.** `cardapio` continua igual. O resultado é outra lista.

**Só serve uma vez:**

```java UmaVez.java
void main() {
    var esteira = List.of(1, 2, 3).stream();
    IO.println(esteira.count());
    IO.println(esteira.count());
}
```

Rodando com `java UmaVez.java`:

```text saída
3
Exception in thread "main" java.lang.IllegalStateException: stream has already been operated upon or closed
	at java.base/java.util.stream.AbstractPipeline.evaluate(AbstractPipeline.java:260)
	at java.base/java.util.stream.ReferencePipeline.count(ReferencePipeline.java:750)
	at UmaVez.main(UmaVez.java:4)
```

Os biscoitos já passaram. Quer de novo? Chame `lista.stream()` outra vez, que é barato.

| Use stream | Use for |
| --- | --- |
| Escolher, transformar, juntar | Alterar algo fora do laço |
| A frase cabe na cabeça | Várias decisões misturadas |
| | Precisa da posição ou de parar no meio |

- [ ] Há uma etapa final
- [ ] Uma etapa por linha
- [ ] As etapas não alteram nada de fora

> [!nao] Stream em tudo
>
> Um `for` de três linhas que qualquer um entende não precisa virar corrente. As duas formas são Java moderno.

> [!atencao] forEach para encher lista
>
> `.forEach(p -> lista.add(p))` usa a esteira para fazer o trabalho do encaixotador na mão. Termine com `toList()`.
