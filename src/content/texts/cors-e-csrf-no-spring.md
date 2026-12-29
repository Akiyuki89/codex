> [!definicao]
>
> **CSRF** é um ataque: outro site faz o navegador da pessoa enviar um pedido **em nome dela**, aproveitando o cookie. **CORS** é o contrário de um ataque: é a **permissão** que você dá para outro site ler as suas respostas.

> [!analogia] O bilhete na mochila
>
> Alguém enfia um bilhete na mochila do seu filho: “professora, deixe-o sair mais cedo”. A professora recebe da mão da **criança**, que ela conhece, e acredita. A criança nem sabe. Isso é CSRF. A defesa é uma **palavra combinada**, que só os pais escrevem. Já CORS é a lista, na secretaria, de quem pode **pedir o boletim**. São duas listas, e uma não substitui a outra.

```animacao
bilhete-na-mochila-java
```

## CSRF: a palavra combinada

O navegador manda os cookies **sozinho**. Se a Bia está com a cantina aberta em uma aba e visita um site malicioso em outra, um formulário escondido lá pode mandar um pedido para cá, com o cookie dela.

O Spring já vem protegido. Todo `POST`, `PUT`, `PATCH` e `DELETE` precisa trazer um **código** que só as suas páginas recebem. O outro site consegue **enviar**, mas não consegue **ler** esse código.

```java src/main/java/cantina/Seguranca.java
package cantina;

import static org.springframework.security.config.Customizer.withDefaults;

import java.util.List;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.*;

@Configuration
class Seguranca {
    @Bean
    SecurityFilterChain regras(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(a -> a.anyRequest().permitAll())
            .cors(withDefaults())
            .csrf(c -> c.spa())
            .build();
    }

    @Bean
    UrlBasedCorsConfigurationSource corsConfigurationSource() {
        var c = new CorsConfiguration();
        c.setAllowedOrigins(List.of("https://app.cantina.exemplo"));
        c.setAllowedMethods(List.of("GET", "POST"));
        c.setAllowedHeaders(List.of("Content-Type", "X-XSRF-TOKEN"));
        c.setAllowCredentials(true);
        var fonte = new UrlBasedCorsConfigurationSource();
        fonte.registerCorsConfiguration("/**", c);
        return fonte;
    }
}
```

O nome do método importa: o Spring procura um bean chamado **exatamente** `corsConfigurationSource`. Com outro nome, o CORS fica desligado, sem aviso.

O `.spa()` prepara o CSRF para uma tela em React, Vue ou Angular: o código vem em um cookie chamado `XSRF-TOKEN`, e a tela o devolve no cabeçalho `X-XSRF-TOKEN`. Para páginas do servidor, como as do [Thymeleaf](/conceitos/thymeleaf), nem isso é preciso: o padrão já basta.

```text saída
enviar sem o código: 403
enviar com o código: doado 200

um navegador em https://app.cantina.exemplo pergunta se pode:
  HTTP/1.1 200 
  Access-Control-Allow-Origin: https://app.cantina.exemplo
  Access-Control-Allow-Methods: GET,POST
  Access-Control-Allow-Credentials: true
um navegador em https://outro.exemplo pergunta se pode:
  HTTP/1.1 403 
```

## Posso desligar o CSRF?

| Como a pessoa se identifica | CSRF |
| --- | --- |
| Cookie de sessão | **Ligado, sempre** |
| JWT guardado em cookie | **Ligado, sempre** |
| Token no cabeçalho `Authorization` | Pode desligar |
| API só para outros programas | Pode desligar |

A pergunta é uma só: o navegador manda a prova **sozinho**? Se sim, precisa. O `SameSite=Lax` do cookie ajuda bastante, mas é uma segunda trava, e não a única.

## CORS: quem pode ler

Se a tela está em `app.cantina.exemplo` e a API em `api.cantina.exemplo`, o navegador **bloqueia a leitura** por padrão. Você libera aquela origem, exata.

- Nunca responda a origem que veio no pedido sem conferir: é o mesmo que liberar todas
- Com cookies, o `*` nem funciona, e o Spring recusa a combinação ao abrir
- Cuidado com `setAllowedOriginPatterns("*")`: ele contorna essa recusa

E lembre: CORS é uma regra do **navegador**. O `curl` ignora, qualquer programa ignora. Ele protege a pessoa que navega, e não o seu servidor. Quem protege o servidor é a [autorização](/conceitos/autorizacao-no-spring).

## Quando dá 403 no POST

É a dúvida mais comum. O log em `debug` diz *Invalid CSRF token*. A cura é **mandar** o código, e não desligar a proteção.

- [ ] CSRF ligado em tudo que usa cookie
- [ ] Nenhum `GET` muda dados
- [ ] Origens escritas uma a uma
- [ ] `localhost` liberado só no perfil de desenvolvimento

> [!nao] O melhor CORS é nenhum
>
> Se a tela e a API estiverem no **mesmo** endereço, com a API em `/api`, não há outra origem, e nada disso precisa de configuração. Um proxy na frente resolve.

> [!atencao] CORS no lugar errado
>
> `@CrossOrigin` no controlador não basta com Spring Security: a pergunta prévia do navegador (`OPTIONS`) é barrada antes, na cadeia de filtros. Use o `.cors(...)`.
