> [!definicao]
>
> **Fork/Join** é uma equipe de threads feita para dividir uma conta grande. *Fork* é partir em pedaços. *Join* é juntar as respostas.

> [!analogia] Contar o cofre da festa
>
> Depois da festa, há um saco enorme de moedas. A Lia **divide** o monte em dois e dá metade para a Bia. A Bia divide a dela e chama o Rui. Quando o monte cabe na mão, a pessoa para de dividir e **conta**. Cada um fala o seu número para quem lhe deu o monte, e esse soma. Quem termina cedo **pega um montinho** do vizinho atrasado.

```animacao
moedas-da-festa-java
```

## Somar dividindo

```java Moedas.java
import java.util.concurrent.*;

class Contar extends RecursiveTask<Long> {
    private static final int CABE_NA_MAO = 100_000;
    private final int[] moedas;
    private final int de, ate;

    Contar(int[] moedas, int de, int ate) {
        this.moedas = moedas;
        this.de = de;
        this.ate = ate;
    }

    @Override
    protected Long compute() {
        if (ate - de <= CABE_NA_MAO) {
            long soma = 0;
            for (int i = de; i < ate; i++) soma += moedas[i];
            return soma;
        }
        int meio = (de + ate) >>> 1;
        var esquerda = new Contar(moedas, de, meio);
        var direita = new Contar(moedas, meio, ate);
        esquerda.fork();
        return direita.compute() + esquerda.join();
    }
}

void main() {
    int[] moedas = new int[10_000_000];
    Arrays.setAll(moedas, i -> i % 10 == 0 ? 100 : 5);

    long total = ForkJoinPool.commonPool().invoke(new Contar(moedas, 0, moedas.length));
    IO.println("total: " + total + " centavos");
    IO.println("igual ao stream: " + (total == Arrays.stream(moedas).asLongStream().sum()));
}
```

Rodando com `java Moedas.java`:

```text saída
total: 145000000 centavos
igual ao stream: true
```

Leia o `compute` como uma pergunta: “cabe na mão?”.

1. **Cabe**: conta e devolve
2. **Não cabe**: parte no meio. `fork()` entrega a metade esquerda para outra pessoa. `direita.compute()` faz a direita **aqui mesmo**. `join()` espera a esquerda

É a [recursão](/conceitos/recursao-em-java) que você já conhece, com mais gente.

`(de + ate) >>> 1` é o meio. Escrito assim, não estoura quando os números são muito grandes.

## Roubar trabalho

Cada thread tem a sua fila de montinhos. Quem fica sem nada pega um do **fim** da fila de outra. O nome é *work stealing*, roubo de trabalho. Isso mantém todos ocupados mesmo quando os pedaços têm tamanhos diferentes.

## O tamanho da mão

| `CABE_NA_MAO` | O que acontece |
| --- | --- |
| Muito pequeno | Mais tempo dividindo do que contando |
| Muito grande | Poucos pedaços, núcleos parados |

Um bom começo é ter alguns pedaços por núcleo, e **medir**. Não há número mágico.

## Você vai escrever isso?

Quase nunca. Os [streams paralelos](/conceitos/streams-paralelos-em-java) usam esta mesma equipe:

```java
long total = Arrays.stream(moedas).parallel().asLongStream().sum();
```

Escreva um `RecursiveTask` quando a divisão não é uma lista reta: percorrer uma árvore de pastas, ordenar, processar uma imagem em blocos.

| Tarefa | Ferramenta |
| --- | --- |
| Conta grande sobre uma lista | Stream paralelo |
| Conta que se divide de outro jeito | Fork/Join |
| Muitas esperas de rede | Threads virtuais |
| Poucas contas independentes | `newFixedThreadPool` |

- [ ] A tarefa é conta, sem espera
- [ ] Os pedaços não dividem nada que mude
- [ ] Medi, e ficou mais rápido que o laço simples

> [!nao] A equipe é de todos
>
> O `commonPool` é dividido pelo programa inteiro, inclusive pelos streams paralelos e pelo `CompletableFuture`. Uma espera de rede ali dentro atrasa gente que você nem conhece.

> [!atencao] fork nos dois e join nos dois
>
> Se você faz `fork()` nas duas metades, a thread atual fica sem trabalho, esperando. Faça uma metade aí mesmo, como no exemplo.
