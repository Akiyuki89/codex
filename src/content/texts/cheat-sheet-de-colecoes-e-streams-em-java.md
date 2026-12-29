> [!definicao]
>
> Consulta rápida de **coleções** (onde guardar vários valores) e de **streams** (como transformá-los), com exemplos rodados no Java 25.

> [!analogia] A gaveta de talheres
>
> Garfos aqui, facas ali, e uma **etiqueta** em cada divisória. Ninguém pensa para pegar uma colher. Em uma gaveta em que tudo foi jogado, abre-se, remexe, espeta o dedo. A etiqueta não ensina a comer. Ela só responde, em um segundo, à pergunta que se repete: **onde fica?**

```animacao
gaveta-de-talheres-java
```

## Qual usar

| Preciso de | Use |
| --- | --- |
| Uma fila de itens, na ordem | `ArrayList` |
| Sem repetidos | `HashSet` |
| Sem repetidos, na ordem de chegada | `LinkedHashSet` |
| Sem repetidos, em ordem crescente | `TreeSet` |
| Achar pela chave | `HashMap` |
| Pela chave, em ordem | `TreeMap` |
| Chave que é um enum | `EnumMap` |
| Fila ou pilha | `ArrayDeque` |
| Sempre o mais urgente | `PriorityQueue` |
| Várias threads | `ConcurrentHashMap` |

## Criar e mexer

```java Colecoes.java
void main() {
    var itens = new ArrayList<>(List.of("suco", "bolo", "café"));
    itens.add("torta");
    itens.remove("café");
    itens.sort(null);                                           // ordem natural
    IO.println(itens + " " + itens.getFirst() + " " + itens.indexOf("suco") + " " + itens.reversed());
    itens.removeIf(i -> i.startsWith("t"));
    IO.println(itens + " " + itens.contains("bolo"));

    var precos = new TreeMap<String, Integer>(Map.of("bolo", 1250, "suco", 800));
    precos.put("café", 400);
    precos.putIfAbsent("bolo", 1);                              // já tem: não troca
    IO.println(precos + " " + precos.getOrDefault("pão", 0));
    for (var e : precos.entrySet()) IO.print(e.getKey() + "=" + e.getValue() + " ");
    IO.println();

    var contagem = new TreeMap<String, Integer>();
    for (var p : List.of("bolo", "suco", "bolo")) contagem.merge(p, 1, Integer::sum);
    var porLetra = new TreeMap<Character, List<String>>();
    for (var p : List.of("bolo", "suco", "bala")) porLetra.computeIfAbsent(p.charAt(0), k -> new ArrayList<>()).add(p);
    IO.println(contagem + " " + porLetra);

    var fila = new ArrayDeque<String>();
    fila.offer("Bia"); fila.offer("Rui");                       // fila: entra no fim, sai do começo
    IO.println(fila.poll() + " saiu, próximo " + fila.peek());
}
```

Rodando com `java Colecoes.java`:

```text saída
[bolo, suco, torta] bolo 1 [torta, suco, bolo]
[bolo, suco] true
{bolo=1250, café=400, suco=800} 0
bolo=1250 café=400 suco=800 
{bolo=2, suco=1} {b=[bolo, bala], s=[suco]}
Bia saiu, próximo Rui
```

Mais: [listas](/conceitos/list-em-java), [conjuntos](/conceitos/set-em-java), [mapas](/conceitos/map-em-java), [filas](/conceitos/queue-deque-e-priorityqueue-em-java).

## Ordenar

```java
vendas.sort(Comparator.comparing(Venda::cliente));                        // A a Z
vendas.sort(Comparator.comparingInt(Venda::centavos).reversed());         // maior primeiro
vendas.sort(Comparator.comparing(Venda::cliente).thenComparing(Venda::dia));
vendas.sort(Comparator.comparing(Venda::cupom, Comparator.nullsLast(Comparator.naturalOrder())));
```

## Receitas de stream

```java Receitas.java
import static java.util.stream.Collectors.*;

record Venda(String cliente, String item, int centavos) { }

void main() {
    var vendas = List.of(new Venda("Bia", "bolo", 1250), new Venda("Rui", "suco", 800),
                         new Venda("Bia", "suco", 800), new Venda("Ana", "torta", 1500));

    IO.println("filtrar:    " + vendas.stream().filter(v -> v.centavos() > 1000).map(Venda::item).toList());
    IO.println("somar:      " + vendas.stream().mapToInt(Venda::centavos).sum());
    IO.println("média:      " + vendas.stream().mapToInt(Venda::centavos).average().orElse(0));
    IO.println("maior:      " + vendas.stream().max(Comparator.comparingInt(Venda::centavos)).orElseThrow().item());
    IO.println("sem repetir:" + vendas.stream().map(Venda::cliente).distinct().sorted().toList());
    IO.println("juntar:     " + vendas.stream().map(Venda::item).distinct().collect(joining(", ", "[", "]")));
    IO.println("tem algum?  " + vendas.stream().anyMatch(v -> v.item().equals("torta")));

    IO.println("agrupar:    " + vendas.stream().collect(groupingBy(Venda::cliente, TreeMap::new, mapping(Venda::item, toList()))));
    IO.println("somar por:  " + vendas.stream().collect(groupingBy(Venda::cliente, TreeMap::new, summingInt(Venda::centavos))));
    IO.println("contar por: " + vendas.stream().collect(groupingBy(Venda::item, TreeMap::new, counting())));
    IO.println("separar:    " + vendas.stream().collect(partitioningBy(v -> v.centavos() >= 1000, counting())));
    IO.println("virar mapa: " + vendas.stream().collect(toMap(Venda::item, Venda::centavos, (a, b) -> a, TreeMap::new)));
    IO.println("achatar:    " + Stream.of(List.of(1, 2), List.of(3)).flatMap(List::stream).toList());
    IO.println("de 2 em 2:  " + Stream.of(1, 2, 3, 4, 5).gather(Gatherers.windowFixed(2)).toList());
    IO.println("números:    " + IntStream.rangeClosed(1, 5).boxed().toList());
}
```

Rodando com `java Receitas.java`:

```text saída
filtrar:    [bolo, torta]
somar:      4350
média:      1087.5
maior:      torta
sem repetir:[Ana, Bia, Rui]
juntar:     [bolo, suco, torta]
tem algum?  true
agrupar:    {Ana=[torta], Bia=[bolo, suco], Rui=[suco]}
somar por:  {Ana=1500, Bia=2050, Rui=800}
contar por: {bolo=1, suco=2, torta=1}
separar:    {false=2, true=2}
virar mapa: {bolo=1250, suco=800, torta=1500}
achatar:    [1, 2, 3]
de 2 em 2:  [[1, 2], [3, 4], [5]]
números:    [1, 2, 3, 4, 5]
```

Mais: [filtrar](/conceitos/filtrar-e-transformar-com-streams), [agrupar](/conceitos/coletar-e-agrupar-com-streams), [achatar](/conceitos/achatar-com-flatmap-em-java), [Gatherers](/conceitos/gatherers-em-java).

## Optional

| Escreva | Quando |
| --- | --- |
| `o.orElse(padrao)` | Há um valor padrão simples |
| `o.orElseGet(() -> calcular())` | O padrão custa caro |
| `o.orElseThrow(() -> new NaoAchei(id))` | Sem ele, é erro |
| `o.map(Cliente::nome)` | Transformar, se existir |
| `o.ifPresent(this::avisar)` | Fazer algo, se existir |

## Erros e consertos

| Vi isto | Motivo |
| --- | --- |
| `UnsupportedOperationException` | A lista não muda: veio de `List.of` ou `toList()` |
| `ConcurrentModificationException` | Removeu dentro do `for`: use `removeIf` |
| `NullPointerException` em `List.of` | Ela não aceita nulo |
| `Duplicate key` | `toMap` sem dizer o que fazer com repetidos |
| `stream has already been operated upon` | Usou o mesmo stream duas vezes |
| O objeto some do `HashSet` | Mudou depois de entrar, ou falta `hashCode` |

- [ ] Escolhi pela pergunta que farei à coleção
- [ ] Nada mais precisa mudar? `List.copyOf`

> [!nao] Ordem do `HashMap`
>
> Ela não existe. Pode parecer certa hoje e mudar amanhã. Precisa de ordem? `LinkedHashMap` ou `TreeMap`.

> [!atencao] Stream para tudo
>
> Um laço simples, com duas variáveis mudando, costuma ser mais claro como `for`.
