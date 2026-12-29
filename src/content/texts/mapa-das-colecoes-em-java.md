> [!definicao]
>
> **Coleções** são os objetos que guardam **vários** outros. Ao contrário do array, elas **crescem**. As principais são quatro: `List`, `Set`, `Map` e `Queue`.

> [!analogia] Os móveis da casa
>
> Livros vão na **estante**, um ao lado do outro, na ordem que você quer. Os **ímãs da geladeira**: um de cada, repetido não tem graça. A **agenda**: procura-se pelo nome e acha-se o telefone. E a **fila do banheiro**: quem chegou antes, entra antes. São móveis diferentes porque as **perguntas** são diferentes.

```animacao
moveis-da-casa-java
```

## As quatro, ao vivo

```java Quatro.java
void main() {
    List<String> pedidos = new ArrayList<>(List.of("suco", "bolo", "suco"));
    Set<String> tipos = new TreeSet<>(pedidos);
    Map<String, Integer> precos = new TreeMap<>(Map.of("suco", 5, "bolo", 6));
    Queue<String> fila = new ArrayDeque<>(List.of("Bia", "Rui"));

    IO.println("List : " + pedidos);
    IO.println("Set  : " + tipos);
    IO.println("Map  : " + precos + ", suco custa " + precos.get("suco"));
    IO.println("Queue: atende " + fila.poll() + ", falta " + fila);
}
```

Rodando com `java Quatro.java`:

```text saída
List : [suco, bolo, suco]
Set  : [bolo, suco]
Map  : {bolo=6, suco=5}, suco custa 5
Queue: atende Bia, falta [Rui]
```

## A pergunta de cada uma

| Coleção | A pergunta que ela responde bem |
| --- | --- |
| `List` | Qual é o **terceiro**? Em que ordem? |
| `Set` | Isto **já está** aqui? |
| `Map` | Qual é o valor **desta chave**? |
| `Queue` | Quem é o **próximo**? |

## Interface de um lado, classe do outro

Repare no padrão: `List<String> x = new ArrayList<>()`. À esquerda, **o que** você quer. À direita, **como** é feito por dentro. Cada interface tem mais de uma opção:

```arvore
Collection
├── List
│   ├── ArrayList
│   └── LinkedList
├── Set
│   ├── HashSet
│   ├── LinkedHashSet
│   └── TreeSet
└── Queue
    ├── ArrayDeque
    └── PriorityQueue
```

O `Map` fica **fora** da árvore, porque guarda pares, e não coisas soltas. Ele tem `HashMap`, `LinkedHashMap` e `TreeMap`.

Os prefixos se repetem, e isso ajuda a decorar:

- **Hash**: rápido, sem prometer ordem
- **Linked**: lembra a ordem em que você pôs
- **Tree**: mantém em ordem crescente

## O que todas fazem igual

`size()`, `isEmpty()`, `contains(x)`, `add(x)`, `remove(x)`, `clear()` e o `for`-each. Aprendeu em uma, sabe nas outras.

## E o array?

Continua existindo: tamanho fixo, primitivos sem conversão, um pouco mais rápido. Para o dia a dia, **comece pela lista**.

- [ ] Sei a pergunta que faço aos meus dados
- [ ] À esquerda do `=`, está a interface
- [ ] Na dúvida, começo com `ArrayList` e `HashMap`

> [!nao] Usar List para tudo
>
> Funciona, até o programa perguntar mil vezes “já tem?”. A lista olha **um por um**. O conjunto sabe na hora.

> [!atencao] Vector, Hashtable e Stack
>
> São dos anos 90 e ainda aparecem em tutoriais. No lugar deles: `ArrayList`, `HashMap` e `ArrayDeque`.
