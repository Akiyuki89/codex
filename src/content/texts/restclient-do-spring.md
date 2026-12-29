> [!definicao]
>
> O **RestClient** é a ferramenta do Spring para **chamar** outras APIs. Uma **interface HTTP** vai um passo além: você declara os métodos com etiquetas, e o Spring escreve a parte que liga, lê e converte.

> [!analogia] Os canais favoritos do controle
>
> Você quer ver o jogo. Dá para digitar 5, 2, 7 e apertar OK, toda vez, torcendo para não errar. Ou aperta o botão **favorito**, que já sabe o número. Se a operadora mudar o canal, você ajusta **uma vez**, no controle, e o botão continua o mesmo. O RestClient é digitar o número. A interface é o botão.

```animacao
canais-favoritos-java
```

## Digitando o número

```java
var cliente = RestClient.builder().baseUrl("https://entregas.exemplo").build();

Frete frete = cliente.get()
    .uri("/frete/{cep}", "50000-000")
    .retrieve()
    .body(Frete.class);
```

Lê-se de cima para baixo: *busque*, *neste endereço*, *traga*, *converta em `Frete`*. O valor vai nas chaves, e nunca colado com `+`: o Spring cuida dos caracteres especiais.

## O botão

```java src/main/java/cantina/Entregas.java
package cantina;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.service.annotation.*;

record Frete(String cep, int centavos) { }

@HttpExchange("/frete")
interface Entregas {
    @GetExchange("/{cep}")
    Frete calcular(@PathVariable String cep);
}
```

```java src/main/java/cantina/Clientes.java
package cantina;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.service.registry.ImportHttpServices;

@Configuration
@ImportHttpServices(group = "entregas", types = Entregas.class)
class Clientes { }
```

O endereço e os tempos ficam na configuração, pelo nome do grupo:

```yaml src/main/resources/application.yml
spring:
  http:
    serviceclient:
      entregas:
        base-url: http://localhost:8080
        connect-timeout: 1s
        read-timeout: 500ms
```

Não há classe que implemente `Entregas`. Você pede no construtor, e o Spring entrega uma pronta:

```java src/main/java/cantina/PedidoController.java
package cantina;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.*;

@RestController
class PedidoController {
    private final Entregas entregas;
    PedidoController(Entregas entregas) { this.entregas = entregas; }

    @GetMapping("/total/{cep}")
    String total(@PathVariable String cep) {
        try {
            return "frete de " + entregas.calcular(cep).centavos() + " centavos";
        } catch (HttpClientErrorException.NotFound e) {
            return "não entregamos aí";
        } catch (ResourceAccessException e) {
            return "a entregadora não respondeu a tempo";
        }
    }
}
```

Montamos uma entregadora de mentira que atende um CEP, desconhece outro e demora dois segundos no terceiro:

```text saída
frete de 850 centavos (0.1 s)
não entregamos aí (0.0 s)
a entregadora não respondeu a tempo (0.5 s)
```

O último **desistiu** em meio segundo. Sem o `read-timeout`, a Bia esperaria os dois segundos, ou dois minutos.

## Os dois tempos

| Tempo | Espera por | Valor comum |
| --- | --- | --- |
| `connect-timeout` | O outro lado **atender** | 1 a 2 segundos |
| `read-timeout` | A **resposta** chegar | O que a sua tela aguenta |

## Os erros

Por padrão, qualquer resposta 4xx vira `HttpClientErrorException`, e 5xx, `HttpServerErrorException`. Falta de resposta vira `ResourceAccessException`. São três situações diferentes: *eu pedi errado*, *ele quebrou* e *não sei o que houve*.

Se o projeto tiver também o disjuntor do Spring Cloud, assunto do próximo artigo, as interfaces já vêm embrulhadas nele. Aí a exceção que chega é `NoFallbackAvailableException`, com a original dentro. Isso pega muita gente de surpresa.

A terceira é a mais traiçoeira. Se você estava **cobrando** alguém, a cobrança pode ter acontecido. A saída está no artigo de idempotência.

## Uma tradução na fronteira

Hoje a entregadora manda `centavos`. Amanhã, `valor_total`. Se o `Frete` dela estiver espalhado pelo seu código, a mudança dela vira a sua. Converta logo para um tipo **seu**, em uma classe só.

- [ ] Todo cliente tem os dois tempos limite
- [ ] O endereço vem da configuração
- [ ] Os tipos do outro sistema não passam da classe que o chama
- [ ] Os testes usam um [servidor falso](/conceitos/wiremock), e não o de verdade

> [!nao] Os outros nomes
>
> O `RestTemplate` é o antigo, e está marcado para sair. O `WebClient` é o do mundo reativo. O OpenFeign faz o mesmo que as interfaces HTTP, e a própria equipe dele aconselha migrar.

> [!atencao] Criar um cliente por chamada
>
> `RestClient.create()` dentro do método perde as conexões já abertas e a configuração do Boot. Receba o `RestClient.Builder` no construtor e guarde o cliente.
