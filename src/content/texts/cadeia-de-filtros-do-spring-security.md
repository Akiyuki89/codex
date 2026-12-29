> [!definicao]
>
> O **Spring Security** protege o programa com uma **cadeia de filtros**: pequenas conferências, em ordem, pelas quais todo pedido passa **antes** do controlador. Você descreve as regras em um **SecurityFilterChain**.

> [!analogia] A entrada do show
>
> Antes de ver o palco, você passa por uma fila de pessoas. Uma olha a bolsa. Outra confere o ingresso. Outra, se aquele ingresso dá acesso à **área** que você quer. Cada uma só faz uma coisa, e qualquer uma pode dizer “não”. A banda não precisa conferir ninguém: quem chegou lá dentro já foi visto. E se uma porta lateral ficou aberta, de nada adiantou a fila.

```animacao
entrada-do-show-java
```

## Só a dependência já fecha a porta

Com `spring-boot-starter-security`, e **nenhuma** linha de código, todo endereço passa a exigir login. O Boot cria um usuário `user` e escreve no log uma senha sorteada, só para você testar. É um bom começo: fechado, até você abrir.

## As suas regras

```java src/main/java/cantina/Seguranca.java
package cantina;

import static org.springframework.security.config.Customizer.withDefaults;

import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class Seguranca {

    @Bean
    SecurityFilterChain regras(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.GET, "/cardapio").permitAll()
                .requestMatchers("/caixa/**").hasRole("GERENTE")
                .anyRequest().authenticated())
            .httpBasic(withDefaults())
            .build();
    }

    @Bean
    UserDetailsService pessoas() {
        return new InMemoryUserDetailsManager(
            User.withUsername("bia").password("{noop}so-para-teste").roles("CLIENTE").build(),
            User.withUsername("lia").password("{noop}so-para-teste").roles("GERENTE").build());
    }
}
```

Leia de cima para baixo, porque a **primeira** regra que serve é a que vale:

1. Ver o cardápio, qualquer um pode
2. O caixa, só gerente
3. **Todo o resto** pede login

As duas pessoas estão na memória, com senha à mostra (`{noop}`), só para o exemplo. O artigo sobre [senhas](/conceitos/senhas-no-spring) mostra o certo.

```java src/main/java/cantina/Portas.java
package cantina;

import java.security.Principal;
import org.springframework.web.bind.annotation.*;

@RestController
class Portas {
    @GetMapping("/cardapio") String cardapio() { return "café, bolo"; }
    @GetMapping("/pedidos")  String pedidos(Principal quem) { return "pedidos de " + quem.getName(); }
    @GetMapping("/caixa/total") String total() { return "R$ 340"; }
}
```

Repare que nenhum método fala de segurança.

```text saída
sem login, /cardapio       200 café, bolo
sem login, /pedidos        401 
bia, /pedidos              200 pedidos de bia
bia, /caixa/total          403
lia, /caixa/total          200 R$ 340
sem login, /nao-existe     401 
```

- **401**: não sei quem você é
- **403**: sei quem você é, e **não pode**

A última linha é interessante. O endereço não existe, e mesmo assim a resposta foi 401, e não 404. Para um estranho, não contamos nem isso.

## A fila, por dentro

Ligue o log de segurança (`logging.level.org.springframework.security=debug`), e ele mostra a cadeia ao abrir:

```text saída
DisableEncodeUrlFilter
WebAsyncManagerIntegrationFilter
SecurityContextHolderFilter
HeaderWriterFilter
CsrfFilter
LogoutFilter
BasicAuthenticationFilter
RequestCacheAwareFilter
SecurityContextHolderAwareRequestFilter
AnonymousAuthenticationFilter
ExceptionTranslationFilter
AuthorizationFilter
```

Você não precisa decorar. Guarde a ideia:

**Três perguntas, nesta ordem**

```fluxo
o pedido é estranho? -> quem é você? -> você pode?
```

Os primeiros filtros cuidam de ataques comuns e põem [cabeçalhos de proteção](/conceitos/cabecalhos-de-seguranca) na resposta. Os do meio descobrem a pessoa. O último, `AuthorizationFilter`, aplica as suas regras.

## Quem é a pessoa?

Depois de passar, ela fica no `SecurityContextHolder`. No controlador, peça por parâmetro: `Principal`, ou `@AuthenticationPrincipal`.

## Duas cadeias

Se o mesmo programa tem um site, com sessão, e uma API, com token, faça **duas** cadeias. Cada uma diz de quem cuida com `securityMatcher("/api/**")`, e o `@Order` decide qual é testada primeiro.

- [ ] A última linha é `anyRequest().authenticated()` ou `denyAll()`
- [ ] Cada `permitAll` tem um motivo
- [ ] Há um teste para “sem login” e um para “sem permissão”
- [ ] As senhas de exemplo não saem da minha máquina

> [!nao] Exemplos velhos
>
> `WebSecurityConfigurerAdapter`, `antMatchers`, `authorizeRequests` e `.and()` são de versões antigas e não existem mais. Se o tutorial tem algum deles, procure outro.

> [!atencao] permitAll para fazer funcionar
>
> Deu 401, e alguém libera `"/**"` “só para testar”. Meses depois, ainda está lá. Descubra **qual** filtro recusou: o log em `debug` conta.
