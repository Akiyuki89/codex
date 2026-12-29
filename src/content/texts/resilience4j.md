> [!definicao]
>
> O **Resilience4j** é uma biblioteca com peças que **embrulham** uma chamada perigosa: nova tentativa, disjuntor, divisória e limite de ritmo. Cada uma protege de um jeito de falhar.

> [!analogia] A mochila da trilha
>
> Lanterna, água, apito e uma regra: “às três da tarde, a gente volta, chegando ou não”. Cada coisa serve a um problema **diferente**. Lanterna não mata a sede. E a regra das três horas, que não pesa nada, é a que mais salva. Quem leva só o apito, porque é bonito, descobre à noite que não tem luz. E quem leva quarenta quilos de equipamento não sobe.

```animacao
mochila-da-trilha-java
```

## Uma proteção para cada mal

Em [Resiliência no Spring](/conceitos/resiliencia-no-spring), usamos tentativas e disjuntor com anotações. Aqui, vemos as peças soltas e como **combiná-las**:

| Mal | Peça | Ideia |
| --- | --- | --- |
| Demora sem fim | Tempo limite | Às três, volta |
| Falha rápida e passageira | `Retry` | Tente de novo, com espera |
| Está fora do ar | `CircuitBreaker` | Pare de insistir |
| Lento, e prende todo mundo | `Bulkhead` | No máximo 5 ao mesmo tempo |
| Eles aceitam 10 por segundo | `RateLimiter` | Respeite o ritmo |

## A divisória

É a menos conhecida e a que evita o pior. O nome vem dos navios: o casco é dividido em compartimentos, e a água de um não passa ao outro. O serviço de cupons ficou **lento**, e não caiu. Sem divisória, todas as threads acabam esperando cupons, e nem o cardápio abre.

```java src/Divisoria.java
import io.github.resilience4j.bulkhead.*;
import java.time.Duration;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

class Divisoria {
    static String cupons() {
        try { Thread.sleep(300); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        return "10%";
    }

    public static void main(String[] args) throws Exception {
        var divisoria = Bulkhead.of("cupons", BulkheadConfig.custom()
            .maxConcurrentCalls(5).maxWaitDuration(Duration.ZERO).build());
        var protegida = Bulkhead.decorateSupplier(divisoria, Divisoria::cupons);

        var atendidos = new AtomicInteger();
        var semCupom = new AtomicInteger();
        try (var gente = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 40; i++) gente.submit(() -> {
                try { protegida.get(); atendidos.incrementAndGet(); }
                catch (BulkheadFullException e) { semCupom.incrementAndGet(); }      // segue sem desconto
            });
        }
        System.out.println("com cupom: " + atendidos + ", seguiram sem: " + semCupom);
    }
}
```

Rodando com `java src/Divisoria.java`:

```text saída
com cupom: 5, seguiram sem: 35
```

Trinta e cinco pessoas compraram **sem** o cupom, na hora. Sem a divisória, as quarenta esperariam. Com threads virtuais isso importa ainda mais: elas são tão baratas que mil chamadas vão de uma vez, e derrubam o vizinho.

## A ordem

Embrulhos em outra ordem dão outro resultado. Aqui, o serviço está fora do ar, e fazemos quatro pedidos com três tentativas cada:

```java src/Ordem.java
import io.github.resilience4j.circuitbreaker.*;
import io.github.resilience4j.retry.*;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Supplier;

class Ordem {
    static CircuitBreaker disjuntor() {
        return CircuitBreaker.of("d", CircuitBreakerConfig.custom()
            .slidingWindowSize(4).minimumNumberOfCalls(4).failureRateThreshold(50).waitDurationInOpenState(Duration.ofMinutes(1)).build());
    }

    static void medir(String nome, boolean tentativasPorFora) {
        var bateu = new AtomicInteger();
        Supplier<String> chamada = () -> { bateu.incrementAndGet(); throw new IllegalStateException("fora do ar"); };
        var d = disjuntor();
        var t = Retry.of("t", RetryConfig.custom().maxAttempts(3).waitDuration(Duration.ofMillis(10))
            .ignoreExceptions(CallNotPermittedException.class).build());

        var protegida = tentativasPorFora
            ? Retry.decorateSupplier(t, CircuitBreaker.decorateSupplier(d, chamada))
            : CircuitBreaker.decorateSupplier(d, Retry.decorateSupplier(t, chamada));

        for (int pedido = 0; pedido < 4; pedido++) { try { protegida.get(); } catch (RuntimeException e) { } }
        System.out.println(nome + ": bateu na porta " + bateu + " vezes, disjuntor " + d.getState());
    }

    public static void main(String[] args) {
        medir("tentativas por fora do disjuntor  ", true);
        medir("tentativas por dentro do disjuntor", false);
    }
}
```

Rodando com `java src/Ordem.java`:

```text saída
tentativas por fora do disjuntor  : bateu na porta 4 vezes, disjuntor OPEN
tentativas por dentro do disjuntor: bateu na porta 12 vezes, disjuntor OPEN
```

Por fora, o disjuntor **vê** cada tentativa e abre logo. Por dentro, três fracassos contam como um, e ele demora a perceber. Quem já está caído leva três vezes mais pancada.

E o `ignoreExceptions` é indispensável: insistir contra um disjuntor **aberto** é perder tempo.

A receita que serve para quase tudo, de fora para dentro:

**De fora para dentro**

```fluxo
tentativas
disjuntor
divisória
tempo limite
a chamada
```

## O que repetir

| Falha | Repetir? |
| --- | --- |
| Conexão recusada, 503 | Sim, com espera crescente e um pouco de sorteio |
| Demorou demais | Só se for [seguro repetir](/conceitos/idempotencia-no-spring) |
| 400, 404, 422 | **Nunca**: a resposta será a mesma |
| 429 | Sim, depois do tempo que ele pediu |

Conte as tentativas no caminho inteiro. Se cada um de três serviços tenta três vezes, o último recebe **27** chamadas por um clique.

## E quando nada deu certo?

A melhor pergunta é da cantina: **o que fazer sem isto?** Sem cupom, vende sem desconto. Sem recomendação, mostra os mais vendidos. Sem o pagamento, não há o que inventar: diga que não deu. Um plano B que mente é pior que um erro.

- [ ] Toda chamada de fora tem tempo limite
- [ ] Só se repete o que é seguro e passageiro
- [ ] Um serviço lento não prende os outros
- [ ] O estado do disjuntor aparece no painel

> [!nao] No Spring 7
>
> O próprio Spring já tem `@Retryable` e `@ConcurrencyLimit`, que cobrem tentativas e divisória. O Resilience4j continua sendo a escolha para o disjuntor.

> [!atencao] Números copiados
>
> Janela de 100 chamadas em um serviço que recebe 10 por hora só abre o disjuntor amanhã. Escolha com o **seu** movimento, e teste desligando o vizinho de propósito.
