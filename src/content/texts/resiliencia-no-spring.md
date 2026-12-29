> [!definicao]
>
> **Resiliência** é continuar de pé quando algo em volta cai. Três ferramentas cuidam disso: o **tempo limite**, que desiste; a **nova tentativa**, que insiste; e o **disjuntor** (*circuit breaker*), que para de insistir quando não adianta.

> [!analogia] O disjuntor da casa
>
> O chuveiro entra em curto. Se nada fosse feito, o fio esquentaria até pegar fogo e levaria a **casa inteira**. O disjuntor desarma: o banheiro fica sem luz, e a geladeira continua ligada. Depois, você arma de novo para ver. Se desarmar na hora, o problema ainda está lá. Ninguém fica ligando e desligando sem parar com a mão no curto.

```animacao
disjuntor-da-casa-java
```

## Tentar de novo

Falhas rápidas de rede são comuns. Na segunda vez, costuma dar certo. O Spring 7 traz isso pronto:

```java src/main/java/cantina/Frete.java
package cantina;

import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.resilience.annotation.*;
import org.springframework.stereotype.Service;

@Service
class Frete {
    private final AtomicInteger vezes = new AtomicInteger();

    @Retryable(includes = ForaDoAr.class, maxRetries = 3, delay = 100, multiplier = 2, jitter = 20)
    @ConcurrencyLimit(10)
    int calcular() {
        int n = vezes.incrementAndGet();
        System.out.println("> tentativa " + n);
        if (n < 3) throw new ForaDoAr();
        return 850;
    }
}

class ForaDoAr extends RuntimeException {
    ForaDoAr() { super("a entregadora não respondeu"); }
}
```

```java src/main/java/cantina/Ligar.java
package cantina;

import org.springframework.context.annotation.Configuration;
import org.springframework.resilience.annotation.EnableResilientMethods;

@Configuration
@EnableResilientMethods
class Ligar { }
```

Sem o `@EnableResilientMethods`, as etiquetas são **ignoradas**, em silêncio.

- `maxRetries = 3`: até três **novas** tentativas, depois da primeira
- `delay` e `multiplier`: espera 100 ms, depois 200, depois 400
- `jitter`: um pouco de acaso na espera, para mil clientes não voltarem no mesmo instante
- `includes`: só para **esta** falha
- `@ConcurrencyLimit(10)`: no máximo dez chamadas ao mesmo tempo

## O disjuntor

Se a entregadora estiver fora por uma hora, tentar três vezes em cada pedido só piora: seus clientes esperam mais, e ela recebe o triplo de chamadas ao voltar.

O Spring não tem disjuntor próprio. Use o **Resilience4j**, pela dependência `spring-cloud-starter-circuitbreaker-resilience4j`:

```yaml src/main/resources/application.yml
resilience4j:
  circuitbreaker:
    instances:
      entregadora:
        sliding-window-size: 4
        minimum-number-of-calls: 4
        failure-rate-threshold: 50
        wait-duration-in-open-state: 1s
        permitted-number-of-calls-in-half-open-state: 1
```

“Olhe as últimas 4 chamadas. Se metade falhou, desarme por 1 segundo. Depois, deixe passar uma para ver.”

```java src/main/java/cantina/AoAbrir.java
package cantina;

import java.util.function.Supplier;
import org.springframework.boot.CommandLineRunner;
import org.springframework.cloud.client.circuitbreaker.*;
import org.springframework.stereotype.Component;

@Component
class AoAbrir implements CommandLineRunner {
    private final Frete frete;
    private final CircuitBreaker disjuntor;
    private boolean fora = true;

    AoAbrir(Frete frete, CircuitBreakerFactory<?, ?> fabrica) {
        this.frete = frete;
        this.disjuntor = fabrica.create("entregadora");
    }

    private int ligar() {
        System.out.print("ligou... ");
        if (fora) throw new ForaDoAr();
        return 850;
    }

    private int comReserva() {
        return disjuntor.run(this::ligar, erro -> 1200);      // o plano B: preço fixo
    }

    @Override
    public void run(String... args) throws Exception {
        System.out.println("> frete: " + frete.calcular());
        for (int i = 1; i <= 6; i++) {
            System.out.print("> pedido " + i + ": ");
            System.out.println(comReserva());
        }
        fora = false;
        Thread.sleep(1_100);
        System.out.print("> depois de um segundo: ");
        System.out.println(comReserva());
    }
}
```

Rodando com `java src/main/java/cantina/AoAbrir.java`:

```text saída
> tentativa 1
> tentativa 2
> tentativa 3
> frete: 850
> pedido 1: ligou... 1200
> pedido 2: ligou... 1200
> pedido 3: ligou... 1200
> pedido 4: ligou... 1200
> pedido 5: 1200
> pedido 6: 1200
> depois de um segundo: ligou... 850
```

Nos pedidos 5 e 6, **ninguém ligou**. O disjuntor estava aberto, e a resposta reserva saiu na hora. Quando a entregadora voltou, uma única chamada de teste bastou para ele armar de novo.

**Os três estados**

```fluxo
fechado: passa tudo -> aberto: não passa nada -> meio aberto: passa um para testar -> fechado
```

## A resposta reserva

| Falhou | Plano B |
| --- | --- |
| Calcular o frete | Um valor fixo |
| Recomendações | Não mostrar |
| Foto do produto | Uma imagem padrão |
| **Cobrança** | Não há: avise e peça para tentar depois |

Um plano B que **mente** é pior que um erro. “Estoque: 0” quando você não sabe o estoque faz perder a venda.

## Quando não tentar de novo

- **400, 401, 404:** o pedido está errado, e vai continuar errado
- **Cobranças e envios** sem uma chave de [idempotência](/conceitos/idempotencia-no-spring): a primeira pode ter funcionado
- **Dentro de outra tentativa:** três níveis com três tentativas viram 27 chamadas

- [ ] Toda chamada para fora tem tempo limite
- [ ] A espera cresce e tem um pouco de acaso
- [ ] Só repito o que pode ser repetido
- [ ] Há um alerta quando o disjuntor abre
- [ ] Testei o que acontece com o outro sistema desligado

> [!nao] Contas diferentes
>
> No antigo projeto Spring Retry, `maxAttempts = 3` contava a primeira. Aqui, `maxRetries = 3` são três **além** da primeira. Cuidado ao migrar.

> [!atencao] Chamar o método de dentro da classe
>
> `@Retryable` funciona pelo [embrulho](/conceitos/aspectos-no-spring) do Spring. Chamado por outro método da mesma classe, ele roda uma vez só.
