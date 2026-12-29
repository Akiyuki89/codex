> [!definicao]
>
> Um **API Gateway** é um servidor que fica **na frente** dos outros. Recebe todas as chamadas de fora, decide para qual serviço vai cada uma e cuida do que é igual para todas.

> [!analogia] A recepção da clínica
>
> São doze médicos em doze salas. Você não precisa saber que a doutora Ana mudou para a 7. Fala com a **recepção**: ela confere a carteirinha, pede para esperar se está cheio e aponta a porta. E ela **não** dá diagnóstico. Uma clínica em que a recepcionista receita remédio vai bem por uns dias. E, se a recepção fecha, ninguém entra, mesmo com doze médicos livres.

```animacao
recepcao-da-clinica-java
```

## Dois serviços e uma recepção

As rotas são escritas em um arquivo:

```yaml src/main/resources/application.yml
spring:
  cloud:
    gateway:
      server:
        webmvc:
          routes:
            - id: pedidos
              uri: http://localhost:9081
              predicates:
                - Path=/api/pedidos/**
              filters:
                - StripPrefix=1
            - id: estoque
              uri: http://localhost:9082
              predicates:
                - Path=/api/estoque/**
                - Method=GET
              filters:
                - StripPrefix=1
```

- **`predicates`**: quando esta rota vale. O estoque só aceita `GET` de fora
- **`filters`**: o que mudar no caminho. `StripPrefix=1` tira o `/api`
- **`uri`**: para onde vai

E o que vale para **todas** pode ser um filtro comum:

```java src/main/java/cantina/NumeroDoPedido.java
package cantina;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
class NumeroDoPedido extends OncePerRequestFilter {
    private final AtomicInteger ultimo = new AtomicInteger();

    protected void doFilterInternal(HttpServletRequest p, HttpServletResponse r, FilterChain c) throws IOException, ServletException {
        String numero = "n" + ultimo.incrementAndGet();
        r.setHeader("X-Pedido", numero);
        c.doFilter(new HttpServletRequestWrapper(p) {
            @Override public String getHeader(String n) { return n.equalsIgnoreCase("X-Pedido") ? numero : super.getHeader(n); }
            @Override public Enumeration<String> getHeaders(String n) { return n.equalsIgnoreCase("X-Pedido") ? Collections.enumeration(List.of(numero)) : super.getHeaders(n); }
            @Override public Enumeration<String> getHeaderNames() {
                var nomes = new LinkedHashSet<>(Collections.list(super.getHeaderNames()));
                nomes.add("X-Pedido");
                return Collections.enumeration(nomes);
            }
        }, r);
    }
}
```

```text saída
GET /api/pedidos/41 -> 200 pedidos recebeu /pedidos/41, pedido número n1
GET /api/estoque/bolo -> 200 estoque recebeu /estoque/bolo, pedido número n2
DELETE /api/estoque/bolo -> 404 
GET /interno/senhas -> 404 
GET /api/pedidos/41 -> 500 
```

- Quem está fora só conhece `:8080`
- O `DELETE` no estoque não passou: nenhuma rota o aceita. `/interno` também não. O que não foi escrito **não existe** para fora
- Cada pedido ganhou um número, e os dois lados o recebem. É a ponta do fio para seguir uma chamada por vários serviços
- Com os serviços desligados, a última devolveu um erro 500. Falta tratar isso, com tempo limite e uma resposta decente

## O que pôr nele

| Sim | Não |
| --- | --- |
| Encaminhar | Regra de negócio |
| Conferir se o token é válido | Decidir se a Bia pode ver **este** pedido |
| Limite de chamadas | Falar com o banco |
| CORS, HTTPS, cabeçalhos | Montar uma tela com seis serviços |
| Número da chamada, tempos | Guardar estado |

A segunda linha é importante. Cada serviço **confere de novo** o que é seu. Se alguém entrar pela rede interna, o gateway nem viu passar.

## Qual usar

- **Spring Cloud Gateway**, em duas versões: a *Server MVC*, como aqui, que combina com threads virtuais, e a *WebFlux*, reativa
- **Nginx, Traefik, Envoy, Kong**: prontos, sem Java
- **O da nuvem**: menos trabalho, mais conta

Se você só precisa encaminhar e pôr HTTPS, um Nginx resolve. O do Spring vale quando a equipe é de Java e os filtros precisam de lógica.

- [ ] Só o que foi escrito é alcançável de fora
- [ ] Há tempo limite para cada serviço
- [ ] Existem pelo menos **duas** cópias dele
- [ ] Os serviços conferem a permissão mesmo assim

> [!nao] Com um serviço só
>
> Não precisa de gateway. Um proxy reverso simples já dá HTTPS e um endereço bonito.

> [!atencao] O gateway que virou monólito
>
> Cada equipe acrescenta “só uma regrinha”. Em um ano, toda mudança passa por ele, e ninguém publica sem esperar os outros. Mantenha-o chato.
