> [!definicao]
>
> Um **processo** é um programa rodando. Dentro dele há uma ou mais **threads**, que são os trabalhadores que executam as linhas. Uma **tarefa** é o trabalho que você entrega a um deles.

> [!analogia] A cozinha da cantina
>
> A cantina aberta é o **processo**. Cada cozinheiro é uma **thread**. Cada pedido é uma **tarefa**. Com um só cozinheiro, ele põe o bolo no forno e fica **olhando o forno** por quarenta minutos, com a fila crescendo. Com dois, um cuida do bolo e o outro faz o suco. Eles usam a **mesma** geladeira e a **mesma** pia. É ótimo, até os dois quererem a última laranja.

```animacao
cozinheiros-java
```

## Você já usa uma

Todo programa começa com uma thread, chamada `main`. Ela lê as linhas de cima para baixo, uma por vez:

```java Quem.java
void main() {
    IO.println("quem trabalha aqui: " + Thread.currentThread().getName());
}
```

Rodando com `java Quem.java`:

```text saída
quem trabalha aqui: main
```

## O problema: ficar esperando

Consultar o preço em três fornecedores. Cada um demora meio segundo para responder. `Thread.sleep` finge a demora:

```java Espera.java
int preco(String loja) throws InterruptedException {
    Thread.sleep(500);
    return loja.length() * 100;
}

void main() throws Exception {
    long inicio = System.nanoTime();
    for (var loja : List.of("feira", "mercado", "atacado")) preco(loja);
    IO.println("um por vez: " + (System.nanoTime() - inicio) / 1_000_000 + " ms");

    inicio = System.nanoTime();
    try (var equipe = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
        for (var loja : List.of("feira", "mercado", "atacado")) equipe.submit(() -> preco(loja));
    }
    IO.println("ao mesmo tempo: " + (System.nanoTime() - inicio) / 1_000_000 + " ms");
}
```

Rodando com `java Espera.java`:

```text saída
um por vez: 1500 ms
ao mesmo tempo: 580 ms
```

Não se preocupe com a segunda parte do código, que é assunto dos próximos artigos. Olhe os números. O trabalho é o mesmo. A diferença é que ninguém ficou parado na fila de um para começar o outro.

## Duas palavras parecidas

| Palavra | Quer dizer | Na cozinha |
| --- | --- | --- |
| **Concorrência** | Cuidar de várias coisas no mesmo período | Um cozinheiro alterna entre panela e pia |
| **Paralelismo** | Fazer várias no mesmo instante | Dois cozinheiros, dois fogões |

Para haver paralelismo é preciso ter mais de um **núcleo** no processador. Núcleo é a parte que faz as contas. A maioria dos computadores tem de quatro para cima.

## Dois tipos de trabalho

- **Que espera**: rede, banco de dados, disco. A thread fica parada quase o tempo todo. Dá para ter milhares ao mesmo tempo
- **Que calcula**: comprimir um vídeo, somar milhões de números. A thread usa o processador sem parar. Ter mais threads do que núcleos não ajuda

Saber de qual tipo é a sua tarefa decide a ferramenta.

## O preço

As threads de um processo **dividem a memória**. Isso é prático, porque uma vê o que a outra guardou, e é a origem de quase todos os problemas do assunto. Duas mexendo no mesmo dado, ao mesmo tempo, podem estragá-lo.

Por isso, antes de usar, confira:

- [ ] O programa está lento **por esperar** ou por calcular?
- [ ] As tarefas são independentes entre si?
- [ ] O que elas vão dividir?

Se um programa simples já é rápido o bastante, fique com ele. É mais fácil de entender e de testar.

> [!nao] Você usa sem saber
>
> Um servidor web em Java atende cada visita em uma thread. Mesmo sem nunca escrever `new Thread`, o seu código pode ser executado por duzentas pessoas ao mesmo tempo. Vale entender os riscos.

> [!atencao] Mais threads, mais rápido
>
> Dez cozinheiros em uma cozinha de um fogão só se atrapalham. Para contas pesadas, passar do número de núcleos **piora**.
