> [!definicao]
>
> **Jakarta EE** é um conjunto de **especificações** para programas de servidor em Java: web, banco, transações, mensagens. Quem as põe para funcionar são **servidores de aplicação**, como GlassFish, WildFly, Open Liberty e Payara.

> [!analogia] A folha A4
>
> Ninguém é dono do tamanho A4. É um **combinado**: 210 por 297. Por isso, o papel de uma marca entra na impressora de outra, na pasta de uma terceira e no envelope de uma quarta. Você escreve a carta sem saber qual impressora vai usar. Se a sua quebrar, vai na do vizinho. O combinado demora a mudar, justamente porque todos precisam concordar.

```animacao
folha-a4-java
```

## Uma aplicação só com o padrão

O projeto tem **uma** dependência, e ela não vai no pacote (`provided`): o servidor já a traz.

```xml
<dependency>
  <groupId>jakarta.platform</groupId>
  <artifactId>jakarta.jakartaee-web-api</artifactId>
  <version>11.0.0</version>
  <scope>provided</scope>
</dependency>
```

```java src/cantina/Aplicacao.java
package cantina;

import jakarta.ws.rs.ApplicationPath;
import jakarta.ws.rs.core.Application;

@ApplicationPath("/api")
public class Aplicacao extends Application { }
```

```java src/cantina/PedidoResource.java
package cantina;

import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.*;

@Path("/pedidos")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class PedidoResource {
    public record Novo(@NotBlank String cliente, @Positive int centavos) { }

    @Inject FecharPedido fechar;

    @POST
    public Response criar(@Valid Novo novo) {
        int id = fechar.executar(novo.cliente(), novo.centavos());
        return Response.status(201).entity("{\"id\":" + id + "}").build();
    }
}
```

```java src/cantina/FecharPedido.java
package cantina;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Event;
import jakarta.inject.Inject;
import java.util.concurrent.atomic.AtomicInteger;

@ApplicationScoped
public class FecharPedido {
    public record PedidoFechado(int id, String cliente) { }

    private final AtomicInteger proximo = new AtomicInteger();
    @Inject Event<PedidoFechado> avisos;

    public int executar(String cliente, int centavos) {
        int id = proximo.incrementAndGet();
        avisos.fire(new PedidoFechado(id, cliente));
        return id;
    }
}
```

```java src/cantina/Pontos.java
package cantina;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;

@ApplicationScoped
public class Pontos {
    void aoFechar(@Observes FecharPedido.PedidoFechado p) { System.out.println("CANTINA pontos para " + p.cliente()); }
}
```

Quatro especificações em quatro arquivos: **REST** (`@Path`), **Validation** (`@Positive`), **CDI**, que injeta e avisa (`@Inject`, `@Observes`), e o JSON.

O pacote é um `.war`, entregue ao GlassFish:

```text saída
cantina.war: 5 KB
{"id":1} 201
valor negativo: 400
no log do servidor: pontos para Bia
```

Cinco quilobytes. Um Spring Boot parecido leva mais de vinte **megabytes**, porque carrega o servidor junto. Aqui, o servidor já está lá, e tem quase cem.

## Dois jeitos de entregar

| | Servidor de aplicação | Servidor dentro do programa |
| --- | --- | --- |
| Exemplo | WildFly, WebLogic, GlassFish | Spring Boot, Quarkus |
| O que se entrega | Um `.war` pequeno | Um `.jar` ou uma imagem completa |
| Vários programas juntos | Sim, no mesmo servidor | Um por processo |
| Atualizar o servidor | Uma operação à parte, para todos | Vai junto com o programa |
| Combina com contêineres | Menos | Mais |

O segundo jeito venceu nos projetos novos. O primeiro sustenta bancos, seguradoras e governos, e há muito trabalho nele.

## Você já usa

O Spring Boot não é Jakarta EE, e se apoia em pedaços dele: **Servlet**, **JPA** (`@Entity`), **Validation** (`@NotBlank`). O [Quarkus](/conceitos/quarkus) usa mais ainda: REST e CDI. Aprender o padrão serve nos três.

E é por isso que `javax` virou `jakarta` em tudo ao mesmo tempo: mudou a [dona do nome](/conceitos/do-java-ee-ao-jakarta-ee).

## O que o padrão garante

O código que só usa a especificação **deve** funcionar em qualquer servidor que passou nos testes oficiais. Na prática, trocar dá algum trabalho: configuração de banco, segurança e log são de cada um. Ainda assim, é muito mais barato que reescrever.

- [ ] As dependências do padrão estão como `provided`
- [ ] Os `import` são de `jakarta`, e não do servidor
- [ ] Sei qual versão do Jakarta EE o servidor aceita
- [ ] O servidor recebe correções

> [!nao] Web Profile
>
> É um subconjunto oficial, com o que a maioria usa: web, REST, CDI, JPA, validação. O pacote completo acrescenta mensagens, lotes e outros.

> [!atencao] Levar biblioteca que o servidor já tem
>
> Pôr outra versão do Hibernate dentro do `.war` causa erros estranhos de classe duplicada. Use a do servidor, ou aprenda a isolar.
