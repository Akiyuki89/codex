> [!definicao]
>
> **Log estruturado** é aquele em que cada linha é uma ficha com campos (em geral JSON), e não uma frase. **MDC** (*Mapped Diagnostic Context*) é a sacola de informações da thread atual, colada sozinha em toda linha que ela escrever.

> [!analogia] A pulseira do paciente
>
> No hospital, cada paciente recebe uma **pulseira** com um número. O exame de sangue sai com ele. A radiografia, o remédio, a conta: todos. Ninguém precisa escrever “aquele senhor de bigode que chegou às nove”. Procura-se o número, e a história inteira aparece em ordem. E, na alta, a pulseira é **cortada**. Se ficar no pulso do próximo, o hospital opera a pessoa errada.

```animacao
pulseira-do-paciente-java
```

## O problema

Três pessoas fecham pedidos ao mesmo tempo. O log intercala tudo:

```text
buscando itens
buscando itens
cobrando
falhou o pagamento
cobrando
```

De quem foi a falha? Não dá para saber.

## A pulseira

Um filtro coloca o número na chegada e o tira na saída:

```java src/main/java/cantina/Pulseira.java
package cantina;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.UUID;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
class Pulseira extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest p, HttpServletResponse r, FilterChain resto) throws ServletException, IOException {
        String numero = UUID.randomUUID().toString().substring(0, 8);
        r.setHeader("X-Atendimento", numero);
        try (var pulseira = MDC.putCloseable("atendimento", numero)) {     // tira sozinha no fim
            resto.doFilter(p, r);
        }
    }
}
```

O código da cantina não muda, e não sabe que a pulseira existe:

```java src/main/java/cantina/PedidoController.java
package cantina;

import org.slf4j.*;
import org.springframework.web.bind.annotation.*;

@RestController
class PedidoController {
    private static final Logger log = LoggerFactory.getLogger(PedidoController.class);

    @PostMapping("/pedidos/{id}/fechar")
    void fechar(@PathVariable int id) throws InterruptedException {
        log.info("buscando itens");
        Thread.sleep(50);
        log.atInfo().addKeyValue("pedido", id).addKeyValue("centavos", 1250).log("pedido fechado");
    }
}
```

Duas pessoas ao mesmo tempo, com um formato que mostra a pulseira:

```text saída
INFO  [d36f6976] - buscando itens 
INFO  [adc62f0a] - buscando itens 
INFO  [adc62f0a] - pedido fechado pedido="8" centavos="1250"
INFO  [d36f6976] - pedido fechado pedido="7" centavos="1250"
```

Embaralhou, e tudo bem: o número entre colchetes separa as duas.

O número vai também no cabeçalho da resposta. Quando a pessoa reclamar, a tela mostra “atendimento a1b2c3d4”, e você procura por ele.

## De frase para ficha

O Spring Boot escreve em JSON com uma linha de configuração:

```yaml
logging.structured.format.console: logstash
```

```text saída
{"@timestamp":"2026-12-29T13:10:12.736584011Z",
 "@version":"1",
 "message":"pedido fechado",
 "logger_name":"cantina.PedidoController",
 "thread_name":"http-nio-8080-exec-1",
 "level":"INFO",
 "level_value":20000,
 "atendimento":"9d53188b",
 "pedido":7,
 "centavos":1250}
```

`pedido` e `centavos` viraram **campos**. Agora dá para perguntar “todos os pedidos acima de 100 reais que falharam ontem”, sem caçar texto dentro de frase.

Na sua máquina, deixe o formato comum, que é bom de ler. O JSON é para o servidor, onde quem lê primeiro é outro programa.

## A pulseira não atravessa

O MDC mora na **thread**. Se você entrega um serviço a outra, ela começa sem nada:

```java src/Atravessa.java
import java.util.concurrent.*;
import org.slf4j.MDC;

class Atravessa {
    static Runnable comContexto(Runnable tarefa) {
        var copia = MDC.getCopyOfContextMap();
        return () -> {
            if (copia != null) MDC.setContextMap(copia);
            try { tarefa.run(); } finally { MDC.clear(); }
        };
    }

    public static void main(String[] args) {
        MDC.put("atendimento", "a1b2c3d4");
        try (var equipe = Executors.newVirtualThreadPerTaskExecutor()) {
            equipe.submit(() -> System.out.println("sem cuidado: " + MDC.get("atendimento")));
            equipe.submit(comContexto(() -> System.out.println("com a cópia: " + MDC.get("atendimento"))));
        }
    }
}
```

Rodando com `java src/Atravessa.java`:

```text saída
sem cuidado: null
com a cópia: a1b2c3d4
```

Para `@Async`, o Spring tem um pronto: declare um bean `ContextPropagatingTaskDecorator`, com a biblioteca `context-propagation` no projeto.

## Bons campos

| Campo | Por quê |
| --- | --- |
| Número do atendimento | Junta as linhas |
| Número do pedido, do cliente | É o que a pessoa vai informar |
| Quanto tempo levou | Acha a lentidão |
| Versão do programa | “Começou depois de qual publicação?” |

- [ ] Toda linha de uma requisição tem o mesmo número
- [ ] O contexto é limpo no fim, mesmo com erro
- [ ] O nome do campo é o mesmo em todos os serviços
- [ ] Nome, CPF e e-mail não viram campo

> [!nao] Já tem rastreamento?
>
> Com [OpenTelemetry](/conceitos/rastreamento-com-opentelemetry-em-java), o `traceId` já faz o papel da pulseira, e ainda atravessa os serviços. O Spring Boot o coloca nas linhas sozinho.

> [!atencao] Confiar no número de fora
>
> Aceitar o `X-Atendimento` que o cliente mandou permite que alguém misture histórias, ou escreva lixo no log. Aceite só dos seus próprios serviços, e confira o formato.
