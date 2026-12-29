> [!definicao]
>
> O **`HashMap`** é um array de **gavetas**. Uma conta com o `hashCode` da chave diz qual gaveta abrir. Lá dentro, o `equals` acha o par certo.

> [!analogia] A chamada por letra
>
> A secretária tem 26 gavetas, de A a Z. A ficha da Bia vai na **B**. Para achar, ela não abre 26: abre **uma**. Se na B há Bia, Beto e Bruna, ela olha só essas três. Funciona bem até a escola em que **todo mundo se chama João**: a gaveta J fica com 500 fichas, e as outras, vazias.

```animacao
gavetas-por-letra-java
```

## Achar a gaveta

Um `HashMap` novo tem 16 gavetas. A conta, simplificada, é o resto da divisão:

```java Gavetas.java
void main() {
    for (String nome : List.of("Bia", "Rui", "Ana", "Eva", "Lia")) {
        int hash = nome.hashCode();
        int misturado = hash ^ (hash >>> 16);
        IO.println(nome + ": hash " + hash + ", gaveta " + (misturado & 15));
    }
}
```

Rodando com `java Gavetas.java`:

```text saída
Bia: hash 66778, gaveta 11
Rui: hash 82534, gaveta 7
Ana: hash 65972, gaveta 5
Eva: hash 70064, gaveta 1
Lia: hash 76388, gaveta 5
```

É a conta que ele faz de verdade: mistura os bits do número e fica com um valor de 0 a 15. Não precisa decorar. O que importa: **a mesma chave dá sempre a mesma gaveta**.

## O caminho de um get

**precos.get("suco")**

```fluxo
Calcula o hashCode de "suco"
Vira um número de gaveta
Abre só essa gaveta
Compara com equals quem está lá
Achou: devolve o valor. Não: null
```

É por isso que os dois métodos andam juntos. `hashCode` errado abre a gaveta errada. `equals` errado não reconhece quem está nela.

## Colisão

Com 16 gavetas e 100 chaves, algumas dividem espaço. Isso é uma **colisão**, e está previsto: a gaveta guarda uma pequena lista. Se ela passa de oito, e o mapa já é grande, vira uma **árvore** ordenada, para continuar rápida.

## Quando enche

Ao passar de **75%** de ocupação, o mapa **dobra** as gavetas e redistribui tudo. Você não vê, só paga um pequeno atraso de vez em quando. Se já sabe que virão 10 mil, `HashMap.newHashMap(10_000)` cria do tamanho certo.

## A escola dos Joões

E se o `hashCode` for igual para todos?

```java Joao.java
record Boa(int n) { }

record Ruim(int n) {
    @Override public int hashCode() { return 1; }
}

void main() {
    int total = 10_000;

    long t = System.nanoTime();
    var bom = new HashMap<Boa, Integer>();
    for (int i = 0; i < total; i++) bom.put(new Boa(i), i);
    IO.println("hash bom:  " + (System.nanoTime() - t) / 1_000_000 + " ms");

    t = System.nanoTime();
    var ruim = new HashMap<Ruim, Integer>();
    for (int i = 0; i < total; i++) ruim.put(new Ruim(i), i);
    IO.println("hash ruim: " + (System.nanoTime() - t) / 1_000_000 + " ms");
}
```

Rodando com `java Joao.java`:

```text saída
hash bom:  3 ms
hash ruim: 207 ms
```

Os dois **funcionam**: devolver sempre 1 é válido. Mas o segundo jogou tudo em uma gaveta só.

| Operação | Hash bom | Tudo em uma gaveta |
| --- | --- | --- |
| Achar em 1 milhão | Um ou dois passos | Milhares |

- [ ] Sei explicar com a história das gavetas
- [ ] Uso records ou `Objects.hash` nas chaves
- [ ] Não conto com a ordem do `HashMap`

> [!nao] Escrever a sua própria conta de hash
>
> `Objects.hash(...)` e o do record já espalham bem. Contas espertas costumam juntar tudo na mesma gaveta.

> [!atencao] Várias tarefas no mesmo mapa
>
> O `HashMap` comum estraga se duas partes do programa escrevem ao mesmo tempo: some valor, sem erro. Para isso existe o `ConcurrentHashMap`, no módulo de concorrência.
