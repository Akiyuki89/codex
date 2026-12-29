> [!definicao]
>
> **`SequencedCollection`** é a interface, criada no Java 21, de toda coleção que tem **primeiro e último**. Ela dá os mesmos nomes a todas: `getFirst`, `getLast`, `reversed`.

> [!analogia] O trem
>
> Todo trem tem **primeiro** e **último** vagão, seja de carga, de passageiro ou de brinquedo. Você não precisa contar quantos são para ir ao último: vai até a ponta. E, se olhar da outra plataforma, vê **o mesmo trem ao contrário**. Ninguém desmontou nada.

```animacao
o-trem-java
```

## Antes, cada um de um jeito

Para pegar o **último**:

| Coleção | Como era |
| --- | --- |
| `List` | `lista.get(lista.size() - 1)` |
| `Deque` | `deque.getLast()` |
| `TreeSet` | `conjunto.last()` |
| `LinkedHashSet` | Percorrer inteiro! |

Hoje, `getLast()` em todas:

```java Trem.java
void main() {
    var lista = new ArrayList<>(List.of("coxinha", "suco", "bolo"));
    var visitas = new LinkedHashSet<>(List.of("início", "cardápio", "conta"));

    IO.println(lista.getFirst() + " ... " + lista.getLast());
    IO.println(visitas.getLast());

    lista.addFirst("pastel");
    lista.removeLast();
    IO.println(lista);
}
```

Rodando com `java Trem.java`:

```text saída
coxinha ... bolo
conta
[pastel, coxinha, suco]
```

## Ao contrário

```java Contrario.java
void main() {
    var pedidos = new ArrayList<>(List.of("1º", "2º", "3º"));
    for (String p : pedidos.reversed()) IO.print(p + " ");
    IO.println();

    var espelho = pedidos.reversed();
    pedidos.add("4º");
    IO.println(espelho);
}
```

Rodando com `java Contrario.java`:

```text saída
3º 2º 1º 
[4º, 3º, 2º, 1º]
```

`reversed()` não copiou: é a **outra plataforma**. O quarto pedido entrou na lista e apareceu no espelho. Para ter uma cópia independente: `new ArrayList<>(pedidos.reversed())`.

## Mapas com ordem

`LinkedHashMap` e `TreeMap` ganharam o equivalente:

```java Mapa.java
void main() {
    var notas = new TreeMap<>(Map.of(8, "Bia", 5, "Rui", 9, "Ana"));
    IO.println("Menor: " + notas.firstEntry());
    IO.println("Maior: " + notas.lastEntry().getValue());
    IO.println(notas.reversed());
}
```

Rodando com `java Mapa.java`:

```text saída
Menor: 5=Rui
Maior: Ana
{9=Ana, 8=Bia, 5=Rui}
```

## Vazia cai

```java Vazia.java
void main() {
    var ninguem = new ArrayList<String>();
    IO.println(ninguem.getFirst());
}
```

Rodando com `java Vazia.java`:

```text saída
Exception in thread "main" java.util.NoSuchElementException
	at java.base/java.util.ArrayList.getFirst(ArrayList.java:440)
	at Vazia.main(Vazia.java:3)
```

O nome do erro ajuda mais que o antigo “Index 0 out of bounds”. E o remédio é o mesmo: pergunte `isEmpty()` antes.

- [ ] Uso `getLast()`, sem conta com `size()`
- [ ] Sei que `reversed()` é um espelho
- [ ] Confiro se está vazia

> [!nao] Procurar em HashSet
>
> Ele não tem ordem, portanto não tem primeiro. `getFirst()` não existe ali, e isso é bom: impede de contar com o acaso.

> [!atencao] Projeto em Java antigo
>
> Antes do 21, essas chamadas não existem. Se o código precisa rodar em 17, volte a `get(size() - 1)`.
