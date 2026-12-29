> [!definicao]
>
> **`collect`** é a etapa final que **monta** o resultado, usando um **coletor**. O mais poderoso é **`groupingBy`**, que separa os itens em grupos.

> [!analogia] Separar a roupa suja
>
> A pilha chega misturada. Você faz montes: **branca**, **colorida**, **escura**. Para cada peça, uma pergunta só: “de que cor?”. No fim, há três montes. E aí você pode querer outra coisa **de cada monte**: não as peças, mas **quantas** são, ou quanto pesam.

```animacao
separar-a-roupa-java
```

## Agrupar

```java Roupa.java
import static java.util.stream.Collectors.*;

record Venda(String produto, String turno, int valor) { }

List<Venda> vendas = List.of(
    new Venda("suco", "manhã", 5), new Venda("coxinha", "tarde", 7),
    new Venda("bolo", "manhã", 6), new Venda("suco", "tarde", 5), new Venda("coxinha", "tarde", 7));

void main() {
    var porTurno = vendas.stream()
        .collect(groupingBy(Venda::turno, TreeMap::new, mapping(Venda::produto, toList())));
    IO.println(porTurno);

    var totais = vendas.stream()
        .collect(groupingBy(Venda::turno, TreeMap::new, summingInt(Venda::valor)));
    IO.println(totais);

    var quantos = vendas.stream()
        .collect(groupingBy(Venda::produto, TreeMap::new, counting()));
    IO.println(quantos);
}
```

Rodando com `java Roupa.java`:

```text saída
{manhã=[suco, bolo], tarde=[coxinha, suco, coxinha]}
{manhã=11, tarde=19}
{bolo=1, coxinha=2, suco=2}
```

O `groupingBy` recebe até três coisas:

1. **A pergunta**: por que separar? `Venda::turno`
2. **Que mapa usar**: `TreeMap::new`, para sair em ordem. Pode omitir
3. **O que fazer com cada monte**: listar os nomes, somar, contar. Pode omitir, e aí vem a lista de vendas

`groupingBy(Venda::turno)` sozinho já basta para começar.

O `import static` do topo permite escrever `counting()` em vez de `Collectors.counting()`.

## Dois montes

```java Dois.java
import static java.util.stream.Collectors.*;

void main() {
    var notas = List.of(9, 4, 7, 3, 10);
    IO.println(notas.stream().collect(partitioningBy(n -> n >= 5)));
}
```

Rodando com `java Dois.java`:

```text saída
{false=[4, 3], true=[9, 7, 10]}
```

`partitioningBy` faz uma pergunta de sim ou não. Os dois montes aparecem **sempre**, mesmo vazios.

## Virar um mapa

Para achar depois pelo nome, um item por chave:

```java Mapa.java
import static java.util.stream.Collectors.*;

record Produto(String nome, int preco) { }

void main() {
    var cardapio = List.of(new Produto("suco", 5), new Produto("bolo", 6), new Produto("suco", 8));

    var ultimo = cardapio.stream().collect(toMap(Produto::nome, Produto::preco, (a, b) -> b));
    IO.println(ultimo.get("suco"));

    IO.println(cardapio.stream().collect(toMap(Produto::nome, Produto::preco)));
}
```

Rodando com `java Mapa.java`:

```text saída
8
Exception in thread "main" java.lang.IllegalStateException: Duplicate key suco (attempted merging values 5 and 8)
	at java.base/java.util.stream.Collectors.duplicateKeyException(Collectors.java:135)
	at java.base/java.util.stream.Collectors.lambda$uniqKeysMapAccumulator$0(Collectors.java:182)
	at java.base/java.util.stream.ReduceOps$3ReducingSink.accept(ReduceOps.java:169)
	at java.base/java.util.AbstractList$RandomAccessSpliterator.forEachRemaining(AbstractList.java:722)
	at java.base/java.util.stream.AbstractPipeline.copyInto(AbstractPipeline.java:570)
	at java.base/java.util.stream.AbstractPipeline.wrapAndCopyInto(AbstractPipeline.java:560)
	at java.base/java.util.stream.ReduceOps$ReduceOp.evaluateSequential(ReduceOps.java:921)
	at java.base/java.util.stream.AbstractPipeline.evaluate(AbstractPipeline.java:265)
	at java.base/java.util.stream.ReferencePipeline.collect(ReferencePipeline.java:723)
	at Mapa.main(Mapa.java:11)
```

Há **dois** sucos. Na primeira vez, eu disse o que fazer: `(a, b) -> b`, fique com o segundo. Na outra, não disse, e o Java preferiu cair a escolher em silêncio.

## Texto

```java Texto.java
import static java.util.stream.Collectors.joining;

void main() {
    IO.println(Stream.of("suco", "bolo").collect(joining(", ", "Hoje: ", ".")));
}
```

Rodando com `java Texto.java`:

```text saída
Hoje: suco, bolo.
```

| Coletor | Resultado |
| --- | --- |
| `groupingBy(chave)` | Mapa de listas |
| `counting()`, `summingInt()`, `averagingInt()` | Um número por grupo |
| `mapping(f, outro)` | Transforma antes de guardar |
| `toMap(chave, valor)` | Um valor por chave |
| `joining(", ")` | Um texto |
| `toSet()` | Sem repetidos |

- [ ] Sei qual pergunta separa os montes
- [ ] Em `toMap`, pensei nas chaves repetidas
- [ ] Preciso de ordem? `TreeMap::new`

> [!nao] Contar volta Long
>
> `counting()` devolve `Long`, e não `Integer`. Se o tipo não encaixa, use `summingInt(x -> 1)`.

> [!atencao] Grupo que não existe
>
> Se ninguém comprou à noite, a chave “noite” **não aparece**. No relatório, use `getOrDefault("noite", 0)`.
