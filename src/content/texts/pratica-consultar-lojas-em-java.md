> [!definicao]
>
> Vamos juntar o módulo inteiro em um programa: ele pergunta o preço da farinha a **dez lojas ao mesmo tempo** e responde em até um segundo, com o que tiver chegado.

> [!analogia] Dez amigos no telefone
>
> Você quer a farinha mais barata e tem dez lojas para ligar. Sozinho, ligando uma por uma, leva a tarde. Com **dez amigos**, cada um liga para uma. Você avisa: “em um minuto, me digam o que conseguiram”. Uma loja não atende, outra desliga na cara, outra põe musiquinha. Ninguém espera a musiquinha. No fim do minuto, você decide com **sete** respostas, e está ótimo.

```animacao
dez-telefonemas-java
```

## O que pode acontecer com cada loja

São três finais. Um [tipo selado](/conceitos/classes-seladas-em-java) deixa isso escrito:

```java
sealed interface Resposta {
    record Preco(String loja, int centavos) implements Resposta { }
    record Falhou(String loja, String motivo) implements Resposta { }
    record Demorou(String loja) implements Resposta { }
}
```

Repare: “demorou” é uma **resposta**, e não uma exceção. É algo esperado em qualquer dia normal.

## O programa

```java Comparador.java
import java.util.concurrent.*;

sealed interface Resposta {
    record Preco(String loja, int centavos) implements Resposta { }
    record Falhou(String loja, String motivo) implements Resposta { }
    record Demorou(String loja) implements Resposta { }
}

int perguntar(int loja) throws InterruptedException {
    Thread.sleep(loja == 4 ? 30_000 : 100 + loja * 20);
    if (loja == 7) throw new IllegalStateException("fora do ar");
    return 700 + (loja * 37) % 100;
}

List<Resposta> consultar(int quantas, Duration limite) throws InterruptedException {
    List<Callable<Integer>> perguntas = new ArrayList<>();
    for (int loja = 1; loja <= quantas; loja++) {
        int numero = loja;
        perguntas.add(() -> perguntar(numero));
    }

    try (var equipe = Executors.newVirtualThreadPerTaskExecutor()) {
        var futuros = equipe.invokeAll(perguntas, limite.toMillis(), TimeUnit.MILLISECONDS);

        List<Resposta> respostas = new ArrayList<>();
        for (int i = 0; i < futuros.size(); i++) {
            String nome = "loja " + (i + 1);
            var futuro = futuros.get(i);
            respostas.add(switch (futuro.state()) {
                case SUCCESS -> new Resposta.Preco(nome, futuro.resultNow());
                case FAILED -> new Resposta.Falhou(nome, futuro.exceptionNow().getMessage());
                case CANCELLED, RUNNING -> new Resposta.Demorou(nome);
            });
        }
        return respostas;
    }
}

void main() throws InterruptedException {
    long inicio = System.nanoTime();
    var respostas = consultar(10, Duration.ofSeconds(1));
    long ms = (System.nanoTime() - inicio) / 1_000_000;

    for (var resposta : respostas) {
        IO.println(switch (resposta) {
            case Resposta.Preco(var loja, var centavos) -> loja + ": " + centavos + " centavos";
            case Resposta.Falhou(var loja, var motivo) -> loja + ": falhou, " + motivo;
            case Resposta.Demorou(var loja) -> loja + ": não respondeu a tempo";
        });
    }

    respostas.stream()
        .filter(Resposta.Preco.class::isInstance).map(Resposta.Preco.class::cast)
        .min(Comparator.comparingInt(Resposta.Preco::centavos))
        .ifPresentOrElse(
            p -> IO.println("comprar na " + p.loja()),
            () -> IO.println("nenhuma loja respondeu"));

    IO.println("terminou em cerca de 1 s: " + (ms < 1500));
}
```

Rodando com `java Comparador.java`:

```text saída
loja 1: 737 centavos
loja 2: 774 centavos
loja 3: 711 centavos
loja 4: não respondeu a tempo
loja 5: 785 centavos
loja 6: 722 centavos
loja 7: falhou, fora do ar
loja 8: 796 centavos
loja 9: 733 centavos
loja 10: 770 centavos
comprar na loja 3
terminou em cerca de 1 s: true
```

A loja 4 levaria trinta segundos, e a 7 está fora do ar. O programa respondeu em um segundo, com oito preços.

## Passo a passo

1. **`invokeAll` com limite** entrega as dez perguntas e espera **todas ou o tempo**, o que vier primeiro. Quem não terminou é cancelado, com interrupção
2. **`futuro.state()`** diz como cada uma acabou, sem precisar de `try` e `catch`
3. **O `switch`** cobre todos os estados. Se faltasse um, não compilaria
4. **Só depois** vem a regra: escolher o menor. Ela não sabe nada de threads, e dá para testá-la sozinha

## Se fossem mil lojas

As threads aguentam. As **lojas**, talvez não. E se as mil estiverem no mesmo servidor, você vira um problema para ele. Um semáforo resolve:

```java
private final Semaphore vagas = new Semaphore(20);

int perguntarComCalma(int loja) throws InterruptedException {
    vagas.acquire();
    try { return perguntar(loja); } finally { vagas.release(); }
}
```

## Desafios

1. Troque o `Thread.sleep` por chamadas HTTP de verdade a um WireMock, com uma loja lenta
2. Devolva a **primeira** resposta que chegar, em vez da menor
3. Guarde os preços por cinco minutos, em um `ConcurrentHashMap`, e não pergunte de novo
4. Uma loja falhou? Tente **uma** vez mais, se ainda houver tempo
5. Refaça com `StructuredTaskScope` e compare

- [ ] Nenhuma loja lenta atrasa a resposta
- [ ] Nenhuma falha derruba o programa
- [ ] Não sobra tarefa rodando depois do fim

> [!nao] Diga ao usuário
>
> “Encontramos 8 de 10 preços” é mais honesto que mostrar o menor como se fosse o de todas. Guarde também quem falhou, para saber se a mesma loja cai todo dia.

> [!atencao] Esperar todas
>
> Sem o limite, o tempo total é o da **pior** loja. Em sistemas com muitas dependências, sempre há uma lenta.
