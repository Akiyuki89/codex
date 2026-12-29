> [!definicao]
>
> Uma **fila** entrega os itens em certa ordem e os **tira** ao entregar. **`Queue`** atende quem chegou primeiro. **`Deque`** mexe nas duas pontas e serve também de **pilha**. **`PriorityQueue`** entrega o mais importante.

> [!analogia] A padaria, os pratos e o pronto-socorro
>
> Na **padaria**, quem chegou antes é atendido antes. Na pia, os **pratos** se empilham: você lava o de cima, que chegou por último. E, no **pronto-socorro**, não importa quem chegou: quem está pior entra **primeiro**. Três jeitos justos, cada um no seu lugar.

```animacao
padaria-pratos-socorro-java
```

## Fila

```java Padaria.java
void main() {
    Queue<String> fila = new ArrayDeque<>();
    fila.add("Bia");
    fila.add("Rui");
    fila.add("Ana");

    IO.println("Próxima: " + fila.peek());
    while (!fila.isEmpty()) {
        IO.println("Atendendo " + fila.poll());
    }
    IO.println(fila.poll());
}
```

Rodando com `java Padaria.java`:

```text saída
Próxima: Bia
Atendendo Bia
Atendendo Rui
Atendendo Ana
null
```

`peek` **espia** sem tirar. `poll` **tira** e devolve. Com a fila vazia, `poll` devolve `null`.

## Pilha

```java Pratos.java
void main() {
    Deque<String> desfazer = new ArrayDeque<>();
    desfazer.push("escreveu título");
    desfazer.push("pôs negrito");
    desfazer.push("apagou parágrafo");

    IO.println("Ctrl+Z: " + desfazer.pop());
    IO.println("Ctrl+Z: " + desfazer.pop());
}
```

Rodando com `java Pratos.java`:

```text saída
Ctrl+Z: apagou parágrafo
Ctrl+Z: pôs negrito
```

O “desfazer” do editor é uma pilha: volta primeiro a **última** coisa que você fez. O botão “voltar” do navegador, também.

## Prioridade

```java Socorro.java
record Paciente(String nome, int gravidade) { }

void main() {
    var maisGrave = Comparator.comparingInt(Paciente::gravidade).reversed();
    Queue<Paciente> espera = new PriorityQueue<>(maisGrave);
    espera.add(new Paciente("Rui, unha", 1));
    espera.add(new Paciente("Bia, falta de ar", 9));
    espera.add(new Paciente("Ana, febre", 5));

    while (!espera.isEmpty()) IO.println(espera.poll().nome());
}
```

Rodando com `java Socorro.java`:

```text saída
Bia, falta de ar
Ana, febre
Rui, unha
```

A linha do `Comparator` diz: “compare pela gravidade, do maior para o menor”. Há um artigo sobre isso logo adiante.

| Quero | Classe | Pôr | Tirar |
| --- | --- | --- | --- |
| Ordem de chegada | `ArrayDeque` | `add` | `poll` |
| O último primeiro | `ArrayDeque` | `push` | `pop` |
| O mais importante | `PriorityQueue` | `add` | `poll` |

## Dois jeitos de reclamar

Cada operação vem em dois modos. Vazia, `poll()` e `peek()` devolvem **null**. `remove()`, `element()` e `pop()` **caem** com erro. Se vazia é normal, use os primeiros.

- [ ] Sei quem deve sair primeiro
- [ ] Trato a fila vazia
- [ ] Uso `ArrayDeque` no lugar de `Stack`

> [!nao] Imprimir a PriorityQueue
>
> O texto dela **não** sai ordenado: por dentro, ela só garante quem é o primeiro. Para ver a ordem, tire um por um.

> [!atencao] Fila que só cresce
>
> Se entra mais do que sai, a memória acaba. Em sistemas de verdade, a fila tem um **limite** e uma decisão para quando ele chega. Isso volta em concorrência.
