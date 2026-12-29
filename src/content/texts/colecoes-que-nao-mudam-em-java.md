> [!definicao]
>
> Uma coleção **imutável** pode ser lida, e não alterada. `List.of(...)` já nasce assim. `List.copyOf(outra)` faz uma **cópia** travada.

> [!analogia] O cardápio plastificado
>
> O restaurante **plastifica** o cardápio. Você lê à vontade, e a caneta não pega. Se ele entregasse a folha solta, cedo ou tarde alguém riscaria um preço. E se, em vez de plastificar, só pusesse **atrás de um vidro**? O cliente não risca, mas o dono, do outro lado, ainda pode trocar a folha enquanto você lê.

```animacao
cardapio-plastificado-java
```

## Nasce travada

```java Plastico.java
void main() {
    List<String> cardapio = List.of("coxinha", "suco");
    IO.println(cardapio.get(0));
    cardapio.add("bolo");
}
```

Rodando com `java Plastico.java`:

```text saída
coxinha
Exception in thread "main" java.lang.UnsupportedOperationException
	at java.base/java.util.ImmutableCollections.uoe(ImmutableCollections.java:159)
	at java.base/java.util.ImmutableCollections$AbstractImmutableCollection.add(ImmutableCollections.java:164)
	at Plastico.main(Plastico.java:4)
```

`UnsupportedOperationException`: “operação não suportada”. Compilou, porque `List` tem `add`. Só que **esta** lista recusa.

## Cópia ou vidro

```java Vidro.java
void main() {
    var original = new ArrayList<>(List.of("coxinha", "suco"));

    var vidro = Collections.unmodifiableList(original);
    var copia = List.copyOf(original);

    original.add("bolo");

    IO.println("vidro: " + vidro);
    IO.println("cópia: " + copia);
}
```

Rodando com `java Vidro.java`:

```text saída
vidro: [coxinha, suco, bolo]
cópia: [coxinha, suco]
```

| | Quem recebe muda? | Muda se a original mudar? |
| --- | --- | --- |
| `Collections.unmodifiableList(x)` | Não | **Sim** |
| `List.copyOf(x)` | Não | Não |

Na dúvida, `copyOf`. Se a lista já for travada, ele nem copia: devolve a mesma.

## Onde usar

**Ao guardar o que chegou**, no construtor, e **ao entregar o que é seu**:

```java
class Pedido {
    private final List<String> itens = new ArrayList<>();

    List<String> itens() { return List.copyOf(itens); }
}
```

Por dentro, a lista cresce. Para fora, vai uma cópia plastificada. Ninguém põe um item sem passar pelo método do pedido.

**Em constantes**: `static final List<String> SABORES = List.of("uva", "manga");`

## Os detalhes que pegam

- **null não entra**: `List.of("a", null)` cai na hora. É uma proteção
- **`Set.of` com repetidos** cai também: “duplicate element”
- **`Set.of` e `Map.of` embaralham**: a ordem pode mudar **a cada execução**, de propósito, para ninguém contar com ela
- `Map.of` aceita até dez pares. Acima, `Map.ofEntries(...)`
- `Arrays.asList` fica no meio: não cresce, mas deixa **trocar** com `set`

**Preciso mudar depois?**

```fluxo
Não: List.of ou copyOf
Sim, só eu: ArrayList privado
Sim, e outros leem: entregue copyOf
```

- [ ] Entrego cópias travadas
- [ ] Copio o que recebo
- [ ] Sei transformar em mutável: `new ArrayList<>(travada)`

> [!nao] Usar o erro como surpresa
>
> Se um método seu devolve uma lista travada, diga no Javadoc. Quem chama não deveria descobrir tentando.

> [!atencao] Travada por fora, solta por dentro
>
> Uma `List.of` de objetos que mudam trava a **lista**, e não os objetos. O nome da Bia ainda pode ser alterado. Com records dentro, fica tudo firme.
