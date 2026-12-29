> [!definicao]
>
> **`List`** é uma sequência **em ordem**, que aceita repetidos e **cresce** conforme você põe. `ArrayList` a guarda em um array por dentro; `LinkedList`, em elos encadeados.

> [!analogia] Fila de cadeiras e caça ao tesouro
>
> Na **fila de cadeiras** numeradas, “quem está na 7?” é só olhar. Para encaixar alguém no meio, todos dali em diante mudam uma cadeira. Já na **caça ao tesouro**, cada bilhete diz onde está o próximo. Encaixar um bilhete no meio é fácil. Mas, para achar o sétimo, você precisa passar **pelos seis** anteriores.

```animacao
cadeiras-e-tesouro-java
```

## O dia a dia

```java Dia.java
void main() {
    List<String> pedidos = new ArrayList<>();
    pedidos.add("coxinha");
    pedidos.add("suco");
    pedidos.add("suco");
    pedidos.add(0, "bolo");

    IO.println(pedidos);
    IO.println("O segundo: " + pedidos.get(1));
    IO.println("São " + pedidos.size());
    IO.println("Tem bolo? " + pedidos.contains("bolo"));

    pedidos.set(1, "pastel");
    pedidos.remove("suco");
    IO.println(pedidos);
}
```

Rodando com `java Dia.java`:

```text saída
[bolo, coxinha, suco, suco]
O segundo: coxinha
São 4
Tem bolo? true
[bolo, pastel, suco]
```

| Quero | Uso |
| --- | --- |
| Pôr no fim | `add(x)` |
| Pôr em uma posição | `add(i, x)` |
| Ler | `get(i)` |
| Trocar | `set(i, x)` |
| Tirar | `remove(...)` |
| Quantos | `size()` |

`remove("suco")` tirou **só o primeiro**.

## Qual das duas

Medi com 100 mil itens, em três tarefas:

```java Medir.java
void medir(String nome, List<Integer> lista) {
    for (int i = 0; i < 100_000; i++) lista.add(i);

    long t = System.nanoTime();
    long soma = 0;
    for (int i = 0; i < 20_000; i++) soma += lista.get(40_000 + i);
    long ler = System.nanoTime() - t;

    t = System.nanoTime();
    for (int i = 0; i < 2_000; i++) lista.add(50_000, i);
    long meio = System.nanoTime() - t;

    IO.println(nome + ": ler pela posição " + ler / 1_000_000 + " ms, pôr no meio " + meio / 1_000_000 + " ms");
}

void main() {
    medir("ArrayList ", new ArrayList<>());
    medir("LinkedList", new LinkedList<>());
}
```

Rodando com `java Medir.java`:

```text saída
ArrayList : ler pela posição 0 ms, pôr no meio 7 ms
LinkedList: ler pela posição 1084 ms, pôr no meio 121 ms
```

A `LinkedList` perdeu até em **pôr no meio**, o que devia ser a sua especialidade. Encaixar o elo é rápido, mas antes é preciso **chegar** lá, de bilhete em bilhete. E a memória dela fica espalhada, enquanto a do `ArrayList` fica junta.

Por isso, a recomendação curta: **`ArrayList`**. Para pôr e tirar das **pontas**, use `ArrayDeque`.

## Quantos cabem

O `ArrayList` começa pequeno e, quando enche, faz um array maior e copia tudo. Você não vê. Se já sabe que serão 50 mil, `new ArrayList<>(50_000)` evita as mudanças.

- [ ] Declarei como `List`, criei como `ArrayList`
- [ ] Sei que a primeira posição é 0
- [ ] Confiro se está vazia antes de `get(0)`

> [!nao] remove com número
>
> Em `List<Integer>`, `lista.remove(3)` tira **a posição 3**, e não o número 3. Para tirar o número: `lista.remove(Integer.valueOf(3))`.

> [!atencao] Arrays.asList não cresce
>
> A lista que ele devolve tem tamanho **fixo**: `add` cai com `UnsupportedOperationException`. Para uma que cresça: `new ArrayList<>(List.of(...))`.
