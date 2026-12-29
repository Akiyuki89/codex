> [!definicao]
>
> Um **JWT** (*JSON Web Token*) é um texto com dados sobre a pessoa e uma **assinatura**. O servidor confere a assinatura e acredita no que está escrito, sem guardar nada. No Spring, quem faz isso é o **resource server**.

> [!analogia] A receita com carimbo
>
> A farmácia recebe um papel: “duas caixas para a Bia, válido até sexta”, com o **carimbo** da médica. O farmacêutico confere o carimbo e a data, e entrega. Não precisou ligar para o consultório. Qualquer um **lê** a receita, ela não é segredo. Mas ninguém consegue mudar o “duas” para “vinte” sem estragar o carimbo. E se a médica se arrepender na quarta? O papel continua valendo até sexta.

```animacao
receita-com-carimbo-java
```

## As três partes

```text
eyJhbGciOiJSUzI1NiJ9 . eyJzdWIiOiJiaWEiLC... . Qk3x...
     cabeçalho                conteúdo          assinatura
```

O conteúdo só está em Base64: **qualquer um lê**. Nunca ponha senha, CPF ou saldo ali.

## Conferir

Com `spring-boot-starter-security-oauth2-resource-server`, em um projeto real basta dizer quem carimba:

```yaml
spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: https://login.cantina.exemplo
          audiences: api-cantina
```

O Spring busca as chaves públicas nesse endereço e faz todo o resto. Para o exemplo rodar sozinho, criamos um par de chaves dentro do programa:

```java src/main/java/cantina/Seguranca.java
package cantina;

import static org.springframework.security.config.Customizer.withDefaults;

import com.nimbusds.jose.jwk.*;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class Seguranca {
    @Bean
    SecurityFilterChain regras(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(a -> a
                .requestMatchers("/relatorio").hasAuthority("SCOPE_relatorio")
                .anyRequest().authenticated())
            .oauth2ResourceServer(o -> o.jwt(withDefaults()))
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .csrf(c -> c.disable())            // sem cookie, não há CSRF
            .build();
    }

    @Bean
    RSAKey carimbo() throws Exception { return new RSAKeyGenerator(2048).keyID("k1").generate(); }

    @Bean
    JwtDecoder conferidor(RSAKey carimbo) throws Exception {
        var d = NimbusJwtDecoder.withPublicKey(carimbo.toRSAPublicKey()).build();
        d.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
            JwtValidators.createDefaultWithIssuer("https://login.cantina.exemplo"),
            new JwtClaimValidator<java.util.List<String>>("aud", a -> a != null && a.contains("api-cantina"))));
        return d;
    }

    @Bean
    JwtEncoder carimbador(RSAKey carimbo) { return new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(carimbo))); }
}
```

O conferidor só tem a chave **pública**. Ele sabe reconhecer o carimbo, e não sabe fazer um.

```text saída
o que qualquer um lê: {"iss":"https://login.cantina.exemplo","sub":"bia","aud":"api-cantina","exp":...,"iat":...,"scope":"pedidos"}
token bom                   200 olá, bia
conteúdo trocado            401 "Signed JWT rejected: Invalid signature"
vencido                     401 "Jwt expired at ..."
feito para outra API        401 "The aud claim is not valid"
bom, pedindo o relatório    403 "The request requires higher privileges than provided by the access token."
```

Quatro recusas, por quatro motivos: carimbo quebrado, prazo, destino errado e falta de permissão. Repare na terceira recusa: aquele token é **verdadeiro**, assinado pela mesma chave. Só que era para outra API. Sem conferir o `aud`, a padaria poderia usar os tokens dos clientes dela aqui.

## O que ele não faz

Não dá para **cancelar** um JWT. Demitiu alguém às dez, e o token vale até o meio-dia.

- Faça-o durar **pouco**: de 5 a 15 minutos
- Um segundo token, o de **renovação**, vive mais, fica guardado no servidor e pode ser cancelado
- Cada renovação troca o token de renovação. Se um antigo aparecer, alguém o copiou: derrube todos

## JWT ou sessão?

| | Sessão | JWT |
| --- | --- | --- |
| Cancelar na hora | **Sim** | Não |
| Site com um servidor | **Mais simples** | Complica sem ganho |
| Várias APIs que confiam no mesmo login | Difícil | **Natural** |
| Onde guardar no navegador | Cookie `HttpOnly` | Um problema |

Se é um site com o seu próprio servidor, prefira a [sessão](/conceitos/login-com-sessao-no-spring). Muita gente usa JWT só porque o tutorial usava.

- [ ] Confiro assinatura, emissor, prazo e destino
- [ ] O token dura minutos
- [ ] Nada secreto vai dentro dele
- [ ] Ele nunca aparece em log nem em endereço

> [!nao] As permissões
>
> O campo `scope` do token vira permissões com o prefixo `SCOPE_`. Se o seu emissor usa outro nome, como `roles`, configure com `authorities-claim-name`.

> [!atencao] Escrever o filtro à mão
>
> Há milhares de tutoriais com um `JwtAuthenticationFilter` próprio e a chave no código. Quase todos esquecem uma das quatro conferências. O Spring já faz, e testado.
