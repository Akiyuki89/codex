> [!definicao]
>
> **`Set`**, *conjunto*, guarda valores **sem repetir**. Não tem posição: não existe “o terceiro”. O que ele faz de melhor é responder “**isto já está aqui?**”.

> [!analogia] O álbum de figurinhas
>
> No álbum, cada figurinha tem um lugar. Chegou a do goleiro que você **já tem**? Não há onde colar a segunda. O álbum nem pergunta “qual foi a quinta que você colou?”. Ele responde outra coisa: “**essa eu tenho; essa, falta**”.

```animacao
album-de-figurinhas-java
```

## Sem repetidos

```java Album.java
void main() {
    Set<String> album = new HashSet<>();
    IO.println(album.add("goleiro"));
    IO.println(album.add("atacante"));
    IO.println(album.add("goleiro"));
    IO.println(album.size() + " figurinhas");
    IO.println("Falta o juiz? " + !album.contains("juiz"));
}
```

Rodando com `java Album.java`:

```text saída
true
true
false
2 figurinhas
Falta o juiz? true
```

O `add` **responde**: `true` se colou, `false` se já tinha. Dá para achar repetidos em uma linha.

## Tirar os repetidos de uma lista

```java Unicos.java
void main() {
    var pedidos = List.of("suco", "bolo", "suco", "coxinha", "bolo");
    IO.println(new LinkedHashSet<>(pedidos));
    IO.println(new TreeSet<>(pedidos));
}
```

Rodando com `java Unicos.java`:

```text saída
[suco, bolo, coxinha]
[bolo, coxinha, suco]
```

| Classe | Ordem | Quando |
| --- | --- | --- |
| `HashSet` | Nenhuma prometida | Só importa ter ou não ter |
| `LinkedHashSet` | A de entrada | Vai mostrar a alguém |
| `TreeSet` | Crescente | Precisa ordenado, ou do menor e do maior |

A ordem do `HashSet` pode **parecer** certa em um teste pequeno e mudar com mais itens. Nunca conte com ela.

## Por que é rápido

```java Rapido.java
void main() {
    List<Integer> lista = new ArrayList<>();
    for (int i = 0; i < 50_000; i++) lista.add(i);
    Set<Integer> conjunto = new HashSet<>(lista);

    long t = System.nanoTime();
    int achou = 0;
    for (int i = 0; i < 10_000; i++) if (lista.contains(49_000 + i)) achou++;
    IO.println("lista:    " + (System.nanoTime() - t) / 1_000_000 + " ms");

    t = System.nanoTime();
    for (int i = 0; i < 10_000; i++) if (conjunto.contains(49_000 + i)) achou++;
    IO.println("conjunto: " + (System.nanoTime() - t) / 1_000_000 + " ms");
}
```

Rodando com `java Rapido.java`:

```text saída
lista:    231 ms
conjunto: 1 ms
```

A lista compara com cada um dos 50 mil. O conjunto vai **direto à gaveta**, pelo `hashCode`.

## Contas de conjunto

```java Contas.java
void main() {
    var turmaA = Set.of("Bia", "Rui", "Ana");
    var turmaB = Set.of("Rui", "Eva");

    var nasDuas = new TreeSet<>(turmaA);
    nasDuas.retainAll(turmaB);

    var soNaA = new TreeSet<>(turmaA);
    soNaA.removeAll(turmaB);

    var todos = new TreeSet<>(turmaA);
    todos.addAll(turmaB);

    IO.println(nasDuas + " " + soNaA + " " + todos);
}
```

Rodando com `java Contas.java`:

```text saída
[Rui] [Ana, Bia] [Ana, Bia, Eva, Rui]
```

Quem está nas duas, quem está só em uma, e todos juntos. São operações que, com listas e laços, dariam vinte linhas.

- [ ] Uso `Set` quando a pergunta é “já tem?”
- [ ] Meus objetos têm `equals` e `hashCode`, ou são records
- [ ] Escolhi a ordem de propósito

> [!nao] Objeto sem equals
>
> Duas `Moeda(50)` entram as duas, e o conjunto parece quebrado. O defeito está na moeda, e não nele.

> [!atencao] TreeSet e a comparação
>
> Ele decide se dois são iguais pela **ordenação**, e não pelo `equals`. Ordenando pessoas só pelo nome, duas Anas viram uma, e a outra some sem aviso.
