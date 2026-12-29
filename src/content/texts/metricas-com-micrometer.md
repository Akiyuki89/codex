> [!definicao]
>
> **Métrica** é um número medido de tempos em tempos: pedidos fechados, memória usada, demora. O **Micrometer** é a biblioteca que as mede em Java e as entrega ao sistema de painéis que você usar, como o Prometheus.

> [!analogia] O hidrômetro e o termômetro
>
> O **hidrômetro** da rua só anda para a frente. Sozinho, “48.213” não diz nada. Mas olhe hoje e amanhã, e a **diferença** conta quanto se gastou; se correr às três da manhã, há um cano furado. O **termômetro** sobe e desce, e o que vale é o valor de **agora**. Ler um como se fosse o outro dá confusão: ninguém tem febre de 48 mil graus.

```animacao
hidrometro-e-termometro-java
```

## Os três instrumentos

```java src/Cantina.java
import io.micrometer.core.instrument.*;
import io.micrometer.prometheusmetrics.*;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;

class Cantina {
    public static void main(String[] args) {
        var painel = new PrometheusMeterRegistry(PrometheusConfig.DEFAULT);

        var pix = Counter.builder("pedidos.fechados").tag("pagamento", "pix").register(painel);
        var cartao = Counter.builder("pedidos.fechados").tag("pagamento", "cartao").register(painel);
        var naFila = painel.gauge("fila.tamanho", new AtomicInteger());
        var preparo = Timer.builder("preparo").publishPercentiles(0.5, 0.99).register(painel);

        for (int i = 0; i < 100; i++) {
            (i % 4 == 0 ? cartao : pix).increment();
            preparo.record(Duration.ofMillis(i < 97 ? 40 : 3000));       // três deram azar
        }
        naFila.set(5);

        System.out.println(painel.scrape());
    }
}
```

Rodando com `java src/Cantina.java`:

```text saída
fila_tamanho 5.0
pedidos_fechados_total{pagamento="cartao"} 25.0
pedidos_fechados_total{pagamento="pix"} 75.0
preparo_seconds{quantile="0.5"} 0.039845888
preparo_seconds{quantile="0.99"} 3.084910592
preparo_seconds_count 100
preparo_seconds_sum 12.88
preparo_seconds_max 3.0
```

Esse texto é o que o Prometheus vem buscar a cada poucos segundos.

| Instrumento | Pergunta | Cuidado |
| --- | --- | --- |
| Contador | Quantos **por minuto**? | Sozinho não diz nada; olhe a diferença |
| Medidor | Quanto **agora**? | O que houve entre duas leituras se perde |
| Cronômetro | Quantas vezes, e quanto demorou? | Não olhe só a média |

## A média mente

Nesse exemplo, 97 pratos saíram em 40 ms, e 3 em três segundos. A média é a soma dividida por cem:

```text saída
média: 129 ms
```

Ninguém esperou isso. Uns esperaram 40, outros 3.000. O **percentil 99** (`quantile="0.99"`) mostra o azar: uma em cada cem pessoas espera pelo menos aquilo. É o número que se acompanha. (Ele é uma aproximação, e por isso passou um pouquinho do valor real.)

Com várias cópias do serviço, não dá para somar percentis. Publique em faixas (`publishPercentileHistogram()`), e o Prometheus calcula o conjunto.

## No Spring Boot

Com o Actuator e o registro do Prometheus no projeto, muita coisa já vem medida: cada endereço HTTP, o [HikariCP](/conceitos/hikaricp), a memória, o coletor de lixo. Para as suas, receba o `MeterRegistry`:

```java src/main/java/cantina/PedidoController.java
package cantina;

import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.web.bind.annotation.*;

@RestController
class PedidoController {
    private final MeterRegistry painel;

    PedidoController(MeterRegistry painel) { this.painel = painel; }

    @PostMapping("/pedidos/{id}/fechar")
    void fechar(@PathVariable int id) {
        painel.counter("pedidos.fechados", "pagamento", "pix").increment();
    }
}
```

```yaml src/main/resources/application.yml
management:
  endpoints.web.exposure.include: health,prometheus
```

O resultado:

```text saída
http_server_requests_seconds_count{error="none",exception="none",method="POST",outcome="SUCCESS",status="200",uri="/pedidos/{id}/fechar"} 3
jvm_threads_live_threads 21.0
pedidos_fechados_total{pagamento="pix"} 3.0
```

Repare no endereço: `/pedidos/{id}/fechar`, e não `/pedidos/7/fechar`. O Spring fez isso de propósito.

## A etiqueta que quebra tudo

Cada combinação de etiquetas é uma **série** separada, guardada na memória. `pagamento` tem 3 valores. E o número do cliente?

```text saída
etiqueta pagamento: 3 séries
etiqueta cliente:   50000 séries
```

Cinquenta mil séries, no seu programa e no Prometheus, para sempre. Etiqueta é para o que tem **poucos** valores. Qual cliente? Isso é assunto do log.

## O que medir primeiro

Para um serviço que atende gente, quatro: quantas requisições, quantas falharam, quanto demoraram, e quão cheio está o recurso mais apertado (conexões, em geral). Depois, um ou dois números do **negócio**. “Pedidos por minuto caiu a zero” avisa de problemas que nenhum outro vê.

- [ ] Acompanho o percentil 99, e não só a média
- [ ] Nenhuma etiqueta tem número de cliente, pedido ou texto livre
- [ ] Há pelo menos uma métrica do negócio
- [ ] O nome diz a unidade

> [!nao] Zera quando reinicia
>
> O contador recomeça do zero a cada publicação. O Prometheus sabe disso e corrige na conta por minuto. Quem lê o número cru leva um susto.

> [!atencao] O medidor que some
>
> `painel.gauge("fila", tamanho)` guarda só uma referência fraca. Passe um objeto que continua vivo em um campo. Com um número solto, o coletor de lixo o leva, e o painel mostra `NaN`.
