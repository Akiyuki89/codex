> [!definicao]
>
> Uma **passkey** é um par de chaves criado no aparelho da pessoa. A **secreta** fica nele, protegida pela digital, pelo rosto ou pelo PIN. A **pública** fica com você. Para entrar, o aparelho assina um desafio. O padrão da web se chama **WebAuthn**.

> [!analogia] O cachorro da família
>
> Um estranho pode copiar o seu casaco, o seu chapéu e até o seu jeito de falar. Engana o vizinho. **Não engana o cachorro**: ele reconhece pelo cheiro, e só abana o rabo na **casa certa**. Uma senha é um casaco: quem copiar, entra. E um site falso, idêntico ao verdadeiro, engana você. Mas não engana a passkey, que confere o endereço antes de responder.

```animacao
cachorro-da-familia-java
```

## Ligar

Com a dependência `spring-security-webauthn`:

```java src/main/java/cantina/Seguranca.java
package cantina;

import static org.springframework.security.config.Customizer.withDefaults;

import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class Seguranca {
    @Bean
    SecurityFilterChain regras(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(a -> a.anyRequest().authenticated())
            .formLogin(withDefaults())
            .webAuthn(w -> w
                .rpName("Cantina da Lia")
                .rpId("localhost")
                .allowedOrigins("http://localhost:8080"))
            .build();
    }

    @Bean
    UserDetailsService pessoas() {
        return new InMemoryUserDetailsManager(User.withUsername("bia").password("{noop}so-para-teste").roles("CLIENTE").build());
    }
}
```

- `rpId`: o **domínio** dono das chaves. Em produção, `cantina.com.br`
- `allowedOrigins`: os endereços exatos de onde o pedido pode vir

O `rpId` fica gravado em cada passkey. **Trocar de domínio** depois invalida todas. Escolha com calma.

A página de login ganha sozinha um botão de passkey, e `/webauthn/register` permite cadastrar uma nova, para quem já entrou.

## O desafio

Este é o começo do cadastro. O servidor manda ao navegador um texto sorteado:

```text saída
"residentKey":"required"
"userVerification":"preferred"
"challenge":"4GHWsziZDN..."
"rp":{"id":"localhost","name":"Cantina da Lia"}
"user":{"name":"bia","id":"wEW4N1...","displayName":"bia"}
```

A partir daqui, o navegador chama o aparelho, a pessoa encosta o dedo, e volta uma **assinatura** daquele desafio. Copiar a resposta não serve de nada: o próximo desafio será outro.

Esse segundo pedaço exige um navegador e um leitor de verdade, e por isso não aparece aqui. O artigo [passkeys por dentro](/conceitos/passkeys-por-dentro) segue a conversa inteira.

## Guardar no banco

Por padrão, as chaves ficam na **memória**, e somem ao reiniciar. Declare as duas versões que usam o banco:

```java
@Bean
JdbcPublicKeyCredentialUserEntityRepository donos(JdbcOperations banco) {
    return new JdbcPublicKeyCredentialUserEntityRepository(banco);
}

@Bean
JdbcUserCredentialRepository chaves(JdbcOperations banco) {
    return new JdbcUserCredentialRepository(banco);
}
```

As tabelas vêm descritas dentro da própria biblioteca. Repare no que elas guardam: chaves **públicas**. Se o banco vazar, ninguém entra com elas.

## Perdeu o celular

É a pergunta que decide se o projeto dá certo.

- Incentive a pessoa a cadastrar **duas** passkeys
- As do Google, da Apple e dos gerenciadores de senha já se copiam entre os aparelhos dela
- A recuperação por e-mail volta a ser o elo fraco: faça-a demorar e avise todos os contatos da conta

- [ ] O `rpId` é o domínio definitivo
- [ ] As chaves estão no banco
- [ ] Dá para ver e remover as passkeys cadastradas
- [ ] O caminho de recuperação foi pensado, e não improvisado
- [ ] Cadastrar uma nova pede uma confirmação recente

> [!nao] Junto com a senha
>
> Passkeys podem ser o segundo passo, em vez de substituir a senha. O Spring Security 7 trouxe o `@EnableMultiFactorAuthentication`, que exige os dois.

> [!atencao] Testar pelo IP
>
> `http://192.168.0.10:8080` não funciona. O WebAuthn só aceita HTTPS com nome, ou `localhost`.
