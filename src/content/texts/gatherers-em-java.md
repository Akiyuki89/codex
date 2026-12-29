> [!definicao]
>
> Um **gatherer** é uma etapa **do meio** do stream que você encaixa com `gather(...)`. O Java traz algumas prontas, e você pode criar outras.

> [!analogia] O posto novo na fábrica
>
> A fábrica de biscoito tinha três postos: tirar quebrados, pôr chocolate, encaixotar. O cliente pediu **pacotinhos de seis**. Nenhum posto fazia isso: era preciso tirar tudo da esteira, agrupar no chão e pôr de volta. Agora há um **encaixe livre** na linha, onde se instala o posto que faltava.

```animacao
posto-novo-na-fabrica-java
```

## De tantos em tantos

```java Pacotes.java
import java.util.stream.Gatherers;

void main() {
    var alunos = List.of("Bia", "Rui", "Ana", "Eva", "Léo");
    IO.println(alunos.stream().gather(Gatherers.windowFixed(2)).toList());
}
```

Rodando com `java Pacotes.java`:

```text saída
[[Bia, Rui], [Ana, Eva], [Léo]]
```

Duplas para o trabalho, e o último ficou sozinho. Na vida real: mandar mil e-mails em **lotes** de cem, ou mostrar produtos em **fileiras** de quatro.

## Olhar os vizinhos

```java Vizinhos.java
import java.util.stream.Gatherers;

void main() {
    var temperaturas = List.of(20, 22, 21, 27, 28);
    temperaturas.stream()
        .gather(Gatherers.windowSliding(2))
        .filter(par -> par.get(1) - par.get(0) >= 5)
        .forEach(par -> IO.println("Salto de " + par.get(0) + " para " + par.get(1)));
}
```

Rodando com `java Vizinhos.java`:

```text saída
Salto de 21 para 27
```

A janela **desliza**: (20, 22), (22, 21), (21, 27), (27, 28). Cada etapa comum só vê **um** item. Aqui, dá para comparar com o anterior.

## Totais parciais

```java Parciais.java
import java.util.stream.Gatherers;

void main() {
    IO.println(Stream.of(100, -30, 50, -20)
        .gather(Gatherers.scan(() -> 0, (saldo, valor) -> saldo + valor))
        .toList());
}
```

Rodando com `java Parciais.java`:

```text saída
[100, 70, 120, 100]
```

É o **saldo após cada lançamento** do extrato. O `reduce` só diria o último, 100. O `scan` mostra a bola de neve a cada volta.

| Pronto | Faz |
| --- | --- |
| `windowFixed(n)` | Grupos separados de n |
| `windowSliding(n)` | Janelas que se sobrepõem |
| `scan(início, f)` | Cada total parcial |
| `fold(início, f)` | Só o total, com tipo diferente |
| `mapConcurrent(n, f)` | Transforma vários ao mesmo tempo, com limite |

O último usa threads virtuais, do módulo de concorrência.

## Criar o seu

Um que tira **repetidos por um campo**, algo que `distinct` não faz:

```java Meu.java
import java.util.function.Function;
import java.util.stream.Gatherer;

record Produto(String nome, String tipo) { }

<T, K> Gatherer<T, ?, T> unicoPor(Function<T, K> chave) {
    return Gatherer.ofSequential(
        HashSet<K>::new,
        (vistos, item, saida) -> vistos.add(chave.apply(item)) ? saida.push(item) : true);
}

void main() {
    var cardapio = List.of(new Produto("suco", "bebida"), new Produto("água", "bebida"), new Produto("bolo", "doce"));
    IO.println(cardapio.stream().gather(unicoPor(Produto::tipo)).map(Produto::nome).toList());
}
```

Rodando com `java Meu.java`:

```text saída
[suco, bolo]
```

Duas partes: a **memória** do posto, um conjunto do que já viu, e o que fazer com cada item, que é passar adiante ou não. É código avançado. Leia, e volte quando precisar.

- [ ] Vi se há um pronto
- [ ] Sei a diferença entre fixa e deslizante
- [ ] Um `for` não seria mais claro?

> [!nao] Gatherer próprio para caso único
>
> Se só um lugar usa, um laço com nome em um método é mais fácil para todos.

> [!atencao] Só no Java 24 ou mais novo
>
> Em projeto com 17 ou 21, `gather` não existe. A saída comum é um `for` com `subList`.
