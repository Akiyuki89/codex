> [!definicao]
>
> A **API** é a porta por onde os outros programas entram. Ela traduz HTTP para casos de uso, e a resposta de volta. A **segurança** confere a ficha antes de qualquer coisa.

> [!analogia] A recepção do hotel
>
> O cartão abre o **seu** quarto, e nenhum outro. Se você pedir na recepção “a chave do 27, é de um amigo”, ouve que não é possível ajudar. A pessoa não diz “esse é do Rui, ele saiu às oito”. Só confirmar que o Rui está ali já seria contar demais.

```animacao
recepcao-do-hotel-java
```

## As rotas

| Rota | Quem pode | Para |
| --- | --- | --- |
| `GET /produtos` | Todos | A vitrine |
| `POST /pedidos` | Ficha com o direito `comprar` | Comprar |
| `GET /pedidos` | Idem | Os meus últimos 20 |
| `GET /pedidos/{id}` | Idem, e só o dono | Acompanhar |

```java src/main/java/loja/adaptador/web/LojaController.java
package loja.adaptador.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.URI;
import java.time.Instant;
import java.util.*;
import loja.aplicacao.*;
import loja.dominio.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
class LojaController {
    record NovaCompra(@NotEmpty @Size(max = 20) Map<@NotBlank @Size(max = 40) String, @NotNull @Positive Integer> itens) { }
    record ProdutoNaTela(String codigo, String nome, String preco, boolean esgotado) { }
    record ItemNaTela(String nome, int quantidade, String subtotal) { }
    record PedidoNaTela(UUID id, Situacao situacao, String total, Instant criadoEm, List<ItemNaTela> itens) {
        static PedidoNaTela de(Pedido p) {
            return new PedidoNaTela(p.id(), p.situacao(), p.total().toString(), p.criadoEm(), p.itens().stream()
                .map(i -> new ItemNaTela(i.nome(), i.quantidade(), i.subtotal().toString())).toList());
        }
    }

    private final Catalogo catalogo;
    private final FazerPedido fazerPedido;
    private final VerPedidos verPedidos;

    LojaController(Catalogo catalogo, FazerPedido fazerPedido, VerPedidos verPedidos) {
        this.catalogo = catalogo;
        this.fazerPedido = fazerPedido;
        this.verPedidos = verPedidos;
    }

    @GetMapping("/produtos")
    List<ProdutoNaTela> produtos() {
        return catalogo.todos().stream()
            .map(p -> new ProdutoNaTela(p.codigo(), p.nome(), p.preco().toString(), p.esgotado())).toList();
    }

    @PostMapping("/pedidos")
    ResponseEntity<PedidoNaTela> comprar(@AuthenticationPrincipal Jwt quem,
                                         @RequestHeader("Idempotency-Key") @Size(min = 8, max = 80) String chave,
                                         @RequestBody @Valid NovaCompra compra) {
        var pedido = fazerPedido.fazer(new FazerPedido.Compra(quem.getSubject(), chave, compra.itens()));
        return ResponseEntity.created(URI.create("/pedidos/" + pedido.id())).body(PedidoNaTela.de(pedido));
    }

    @GetMapping("/pedidos/{id}")
    PedidoNaTela um(@AuthenticationPrincipal Jwt quem, @PathVariable UUID id) {
        return PedidoNaTela.de(verPedidos.um(id, quem.getSubject()));
    }

    @GetMapping("/pedidos")
    List<PedidoNaTela> meus(@AuthenticationPrincipal Jwt quem) {
        return verPedidos.ultimos(quem.getSubject()).stream().map(PedidoNaTela::de).toList();
    }
}
```

O `PedidoNaTela` existe para que o domínio possa mudar sem quebrar quem usa a API. E repare no que **não** há em `NovaCompra`: nem o preço, nem o cliente. O preço vem do banco. O cliente vem da ficha. Se viessem do corpo, alguém compraria um bolo por 1 centavo em nome do Rui.

## A chave da compra

O celular manda a compra, a internet cai e a resposta não chega. Vendeu ou não? O aplicativo **repete com a mesma chave**, e recebe o mesmo pedido:

```text saída
{"id":"88de5b6c...","situacao":"AGUARDANDO_PAGAMENTO","total":"R$ 179,80", ...} <- 201
{"id":"88de5b6c...","situacao":"AGUARDANDO_PAGAMENTO","total":"R$ 179,80", ...} <- 201
{"detail":"esta chave já foi usada em outra compra","status":422,"title":"Unprocessable Content"} <- 422
{"detail":"leve de 1 a 4 de cada produto","status":422,"title":"Unprocessable Content"} <- 422
{"detail":"produto nada não encontrado","status":404,"title":"Not Found"} <- 404
```

Na ordem: a compra; a repetição, com o **mesmo** número; a mesma chave com outra quantidade; 9 bolos; e um produto que não existe. O aplicativo cria a chave quando a pessoa toca em “comprar”, e não a cada tentativa.

## Os erros

```java src/main/java/loja/adaptador/web/Erros.java
package loja.adaptador.web;

import loja.aplicacao.*;
import loja.dominio.RegraQuebrada;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
class Erros extends ResponseEntityExceptionHandler {
    @ExceptionHandler ProblemDetail naoEncontrado(NaoEncontrado e) { return problema(HttpStatus.NOT_FOUND, e); }
    @ExceptionHandler ProblemDetail semEstoque(SemEstoque e)       { return problema(HttpStatus.CONFLICT, e); }
    @ExceptionHandler ProblemDetail regra(RegraQuebrada e)         { return problema(HttpStatus.UNPROCESSABLE_ENTITY, e); }

    private static ProblemDetail problema(HttpStatus codigo, Exception e) {
        return ProblemDetail.forStatusAndDetail(codigo, e.getMessage());
    }
}
```

O miolo lança `SemEstoque`. Só aqui isso vira **409**. O dia em que houver um aplicativo de terminal, ele traduz do jeito dele.

## A segurança

```java src/main/java/loja/config/Seguranca.java
package loja.config;

import org.springframework.boot.security.autoconfigure.actuate.web.servlet.EndpointRequest;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class Seguranca {
    @Bean
    SecurityFilterChain portas(HttpSecurity http) {
        return http
            .authorizeHttpRequests(r -> r
                .requestMatchers(HttpMethod.GET, "/produtos").permitAll()
                .requestMatchers(EndpointRequest.to("health", "prometheus")).permitAll()   // só na porta 8081
                .requestMatchers("/pedidos/**").hasAuthority("SCOPE_comprar")
                .anyRequest().denyAll())
            .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .csrf(c -> c.disable())                            // não há cookie de sessão a proteger
            .build();
    }
}
```

A última regra é `denyAll`: uma rota nova nasce **fechada**. A loja só tem a chave **pública**, que serve para conferir fichas e não para criá-las.

```text saída
sem ficha:         401
sem o direito:     403
ficha adulterada:  401
o meu pedido:      200
o pedido do outro: 404
```

O pedido do outro responde **404**, igual ao que não existe. Um 403 confirmaria que aquele número é de alguém. Quem faz essa conferência é o caso de uso `VerPedidos`, e não a tela.

Saúde e métricas ficam na porta 8081, que não é publicada na internet. Na 8080, elas não respondem.

- [ ] Preço e dono nunca vêm do pedido
- [ ] Testei com a ficha de **outra** pessoa
- [ ] Uma rota nova sem regra fica fechada

> [!nao] E o CSRF?
>
> Está desligado porque a ficha vai em um cabeçalho, que o navegador não manda sozinho. Se você guardar a ficha em um **cookie**, religue. Veja [CORS e CSRF](/conceitos/cors-e-csrf-no-spring).

> [!atencao] Conferir o dono na tela
>
> Esconder o botão não protege nada. Quem chama a API direto não vê botões.
