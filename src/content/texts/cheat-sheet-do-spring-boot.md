> [!definicao]
>
> Consulta rápida do **Spring Boot 4**: a ferramenta que monta o servidor, liga as peças e deixa você escrever só a parte da cantina.

> [!analogia] O cartão do assento do avião
>
> Na bolsa da frente há um cartão plastificado. Quatro desenhos: cinto, máscara, colete, saída. Quem vai **pilotar** estudou por anos. O cartão é para quem precisa achar a saída agora, sem ler um livro. Por isso ele tem poucos desenhos, e sempre no mesmo lugar.

```animacao
cartao-do-assento-java
```

## Uma API inteira

```java src/main/java/cantina/ItemApi.java
package cantina;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.URI;
import java.util.*;
import java.util.concurrent.*;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;

record NovoItem(@NotBlank String nome, @Positive int centavos) { }
record Item(long id, String nome, int centavos) { }
class NaoAchei extends RuntimeException { NaoAchei(long id) { super("Não há item " + id); } }

@Service
class Itens {
    private final Map<Long, Item> guardados = new ConcurrentHashMap<>();
    Item criar(NovoItem n) {
        var item = new Item(guardados.size() + 1, n.nome(), n.centavos());
        guardados.put(item.id(), item);
        return item;
    }
    Item achar(long id) { return Optional.ofNullable(guardados.get(id)).orElseThrow(() -> new NaoAchei(id)); }
}

@RestController
@RequestMapping("/itens")
class ItemApi {
    private final Itens itens;
    ItemApi(Itens itens) { this.itens = itens; }               // o Spring entrega

    @GetMapping("/{id}")
    Item um(@PathVariable long id) { return itens.achar(id); }

    @PostMapping
    ResponseEntity<Item> criar(@RequestBody @Valid NovoItem novo) {
        var item = itens.criar(novo);
        return ResponseEntity.created(URI.create("/itens/" + item.id())).body(item);
    }
}

@RestControllerAdvice
class Erros {
    @ExceptionHandler(NaoAchei.class)
    ProblemDetail naoAchei(NaoAchei e) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage()); }
}
```

Criar, buscar, buscar o que não existe e mandar dados ruins:

```text saída
{"id":1,"nome":"bolo","centavos":1250} <- 201
{"id":1,"nome":"bolo","centavos":1250} <- 200
{"detail":"Não há item 9","status":404,"title":"Not Found"} <- 404
 <- 400
```

## As anotações

| Anotação | Para que serve |
| --- | --- |
| `@SpringBootApplication` | Marca a classe que abre tudo |
| `@RestController` | Recebe pedidos da web e responde em JSON |
| `@Service`, `@Component` | “Spring, crie um destes e guarde” |
| `@Repository` | O mesmo, para quem fala com o banco |
| `@Configuration` e `@Bean` | Criar à mão o que não é classe sua |
| `@GetMapping`, `@PostMapping`... | Qual endereço e qual verbo |
| `@PathVariable`, `@RequestParam` | `/itens/{id}`, `?nome=bolo` |
| `@RequestBody`, `@Valid` | O corpo do pedido, conferido |
| `@ConfigurationProperties` | Configuração em um `record` |
| `@Transactional` | Tudo ou nada no banco |
| `@Scheduled`, `@Async` | De tempos em tempos; em outra thread |
| `@Profile("dev")` | Só neste ambiente |

## Configuração

```yaml application.yml
server.port: 8080
server.shutdown: graceful
spring:
  datasource:
    url: ${BANCO_URL:jdbc:postgresql://localhost/cantina}
    username: ${BANCO_USUARIO:lia}
    password: ${BANCO_SENHA}
    hikari.maximum-pool-size: 10
  jpa:
    open-in-view: false
    hibernate.ddl-auto: validate
  threads.virtual.enabled: true
management.endpoints.web.exposure.include: health,prometheus
logging.level.cantina: info
```

Quem ganha, do mais forte ao mais fraco: **linha de comando**, **variável de ambiente**, `application-prod.yml`, `application.yml`. Mais: [perfis](/conceitos/configuracao-e-perfis-no-spring).

## Que teste usar

| Anotação | Sobe | Para |
| --- | --- | --- |
| nenhuma | Nada | Regras. É a maioria |
| `@WebMvcTest` | Só a parte da web | Rotas, validação, JSON |
| `@DataJpaTest` | Só o banco | Consultas |
| `@SpringBootTest` | Tudo | Poucos, de ponta a ponta |

Mais: [testes por fatias](/conceitos/testes-por-fatias-no-spring).

## Não abriu

| Mensagem | Motivo comum |
| --- | --- |
| `Port 8080 was already in use` | Há outro programa aberto |
| `required a bean of type ... could not be found` | Falta `@Service`, ou a classe está fora do pacote principal |
| `Failed to configure a DataSource` | Há driver de banco, e não há endereço |
| `form a cycle` | A precisa de B, que precisa de A: separe uma terceira peça |
| `Could not resolve placeholder` | A variável de ambiente não existe |

| Abriu, mas... | Veja |
| --- | --- |
| 404 em tudo | O controlador está fora do pacote principal |
| 401 em tudo | O Spring Security entrou e fechou as portas |
| 400 sem explicação | O JSON não combina com o `record` |
| `@Transactional` não faz nada | Foi chamado de dentro da mesma classe |

- [ ] Nenhuma senha no `application.yml`
- [ ] A entidade do banco não sai na resposta

> [!nao] Boot 3 ou 4?
>
> Quase tudo aqui vale nos dois. Mudam alguns nomes de dependências e o pacote do Jackson. Veja [atualizar o Spring Boot](/conceitos/atualizar-o-spring-boot).

> [!atencao] Copiar anotação até funcionar
>
> Cada uma faz algo. Uma sobrando esconde o problema de hoje e cria o de amanhã.
