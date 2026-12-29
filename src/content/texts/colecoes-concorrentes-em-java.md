> [!definicao]
>
> **Coleções concorrentes** são listas, mapas e filas que várias threads podem usar ao mesmo tempo sem estragar. Ficam no pacote `java.util.concurrent`.

> [!analogia] O balcão de pedidos
>
> Entre o salão e a cozinha há um **balcão** com espaço para cinco pratos. A cozinha põe, o garçom tira. Se o balcão está **cheio**, a cozinha espera. Se está **vazio**, o garçom espera. Ninguém se esbarra nem grita. Um caderno comum, com todo mundo escrevendo ao mesmo tempo, viraria um rabisco. O balcão foi **feito** para duas equipes.

```animacao
balcao-de-pedidos-java
```

## O HashMap comum não aguenta

Oito threads contam votos. O total certo é oitenta mil:

```java Votos.java
import java.util.concurrent.*;

int contar(Map<Integer, Integer> votos) {
    try (var equipe = Executors.newFixedThreadPool(8)) {
        for (int t = 0; t < 8; t++) {
            equipe.submit(() -> {
                for (int i = 0; i < 10_000; i++) votos.merge(i % 100, 1, Integer::sum);
            });
        }
    }
    return votos.values().stream().mapToInt(Integer::intValue).sum();
}

void main() {
    IO.println("HashMap:           " + contar(new HashMap<>()));
    IO.println("ConcurrentHashMap: " + contar(new ConcurrentHashMap<>()));
}
```

Rodando com `java Votos.java`:

```text saída
HashMap:           79069
ConcurrentHashMap: 80000
```

O primeiro perdeu votos, **sem dar erro**. O segundo contou todos.

## ConcurrentHashMap

Tem a mesma cara de um `Map`. Ele não tranca o mapa inteiro, só o pedaço em que alguém está escrevendo. Por isso é rápido.

Só que ele protege **cada chamada**, e não a sua sequência:

```java
// errado: outra thread entra entre as duas linhas
if (!mapa.containsKey(produto)) mapa.put(produto, buscarPreco(produto));

// certo: um passo só
mapa.computeIfAbsent(produto, this::buscarPreco);
```

| Você quer | Use |
| --- | --- |
| Pôr só se não existe | `putIfAbsent` ou `computeIfAbsent` |
| Somar em uma contagem | `merge(chave, 1, Integer::sum)` |
| Mudar conforme o valor atual | `compute` |

Ele não aceita `null`, nem em chave nem em valor.

## BlockingQueue: o balcão

```java Balcao.java
import java.util.concurrent.*;

void main() throws InterruptedException {
    BlockingQueue<String> balcao = new ArrayBlockingQueue<>(2);

    var cozinha = Thread.ofVirtual().start(() -> {
        try {
            for (var prato : List.of("suco", "bolo", "coxinha", "FIM")) {
                balcao.put(prato);
            }
        } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    });

    while (true) {
        String prato = balcao.take();
        if (prato.equals("FIM")) break;
        IO.println("servindo " + prato);
    }
    cozinha.join();
}
```

Rodando com `java Balcao.java`:

```text saída
servindo suco
servindo bolo
servindo coxinha
```

- `put` espera se está **cheio**
- `take` espera se está **vazio**
- O tamanho 2 é proposital: se o garçom é lento, a cozinha freia, em vez de empilhar pratos até acabar a memória

O “FIM” é um aviso combinado de que não vem mais nada. Esse desenho se chama **produtor e consumidor**.

## Listas

| Coleção | Como é | Quando |
| --- | --- | --- |
| `CopyOnWriteArrayList` | A cada mudança, copia a lista inteira | Muita leitura e quase nenhuma mudança, como uma lista de ouvintes |
| `ConcurrentLinkedQueue` | Fila que não espera | Quando dá para fazer outra coisa se estiver vazia |
| `Collections.synchronizedList(...)` | Uma trava em volta da lista comum | Raramente. Percorrer ainda exige trava sua |

E a opção que muita gente esquece: `List.copyOf(...)`. Uma lista que não muda pode ser lida por mil threads.

- [ ] Nenhum `HashMap` ou `ArrayList` que muda é dividido
- [ ] “Se não existe, põe” é uma chamada só
- [ ] A fila tem um tamanho máximo

> [!nao] Percorrer enquanto muda
>
> As coleções concorrentes não lançam `ConcurrentModificationException`. O laço vê uma fotografia parecida com o momento atual, que pode não incluir a última mudança. O `size()` também é aproximado.

> [!atencao] Trocar a classe e pronto
>
> Trocar `HashMap` por `ConcurrentHashMap` impede que o mapa estrague. Se o seu código faz “lê, pensa, grava” em três linhas, a corrida continua, só que agora na sua regra.
