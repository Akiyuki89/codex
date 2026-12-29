> [!definicao]
>
> Na autenticação por **sessão**, o servidor confere a senha **uma vez**, cria um registro na memória dele e manda ao navegador um **cookie** com o número desse registro. Nos próximos pedidos, basta o número.

> [!analogia] O caderninho do fiado
>
> O dono do mercadinho conhece você. Na primeira vez, viu o seu documento e abriu uma página no caderno: **página 27**. Agora você chega, diz “vinte e sete”, e ele sabe tudo. O papel no seu bolso só tem um número. As contas ficam **com ele**. Perdeu o papel? Ele risca a página, e quem achar o papel fica com um número que não vale nada.

```animacao
caderninho-do-fiado-java
```

## Ligar o login

```java src/main/java/cantina/Seguranca.java
package cantina;

import static org.springframework.security.config.Customizer.withDefaults;

import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class Seguranca {
    @Bean
    SecurityFilterChain regras(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(a -> a.anyRequest().authenticated())
            .formLogin(withDefaults())
            .sessionManagement(s -> s.sessionConcurrency(c -> c.maximumSessions(2)))
            .build();
    }

    @Bean
    UserDetailsService pessoas() {
        var cifrador = PasswordEncoderFactories.createDelegatingPasswordEncoder();
        return new InMemoryUserDetailsManager(
            User.withUsername("bia").password(cifrador.encode("cafe-com-pao-de-queijo")).roles("CLIENTE").build());
    }
}
```

```yaml src/main/resources/application.yml
server:
  servlet:
    session:
      timeout: 30m
      cookie:
        name: cantina
        http-only: true
        secure: true
        same-site: lax
```

O `formLogin` traz uma página pronta em `/login` e outra em `/logout`. Troque pela sua com `.loginPage("/entrar")`.

```text saída
1. sem login: 302, vá para http://localhost:8080/login
2. senha errada: 302, vá para http://localhost:8080/login?error
3. senha certa:
   Set-Cookie: cantina=<número>; Path=/; Secure; HttpOnly; SameSite=Lax
4. o número mudou depois do login
5. com o cookie: olá, bia
6. depois de sair, com o mesmo cookie: 302
```

## O que cada passo ensina

- **Linha 3.** `HttpOnly`: o JavaScript da página não lê o cookie. `Secure`: só viaja com HTTPS. `SameSite=Lax`: outros sites não o enviam em formulários
- **Linha 4.** O número **muda** ao entrar. Sem isso, alguém poderia dar a você um número que já conhece, esperar o seu login e usar o mesmo
- **Linha 6.** Sair apagou o registro **no servidor**. O cookie antigo virou um número sem página

Essa última é a grande vantagem da sessão: dá para **cancelar na hora**. Com um [JWT](/conceitos/jwt-no-spring), não.

## A senha errada

O Spring responde a mesma coisa para “usuário não existe” e “senha errada”. Não mude isso: uma mensagem diferente conta a um estranho quem tem conta aqui.

O que ele **não** traz é um limite de tentativas. Ponha um: depois de alguns erros, faça a pessoa esperar. O [limite](/conceitos/autenticacao-e-autorizacao) deve olhar a conta **e** o endereço de origem.

## Dois servidores

A sessão fica na memória de um servidor. Se o próximo pedido cair no outro, a Bia “não entrou”. O **Spring Session** resolve: com a dependência do Redis ou do banco, ele guarda as páginas do caderno em um lugar comum. O código não muda.

| | Memória | Redis | Banco |
| --- | --- | --- | --- |
| Sobrevive a um deploy | Não | **Sim** | **Sim** |
| Vários servidores | Não | **Sim** | **Sim** |
| Rapidez | A maior | Alta | Boa |

- [ ] O cookie é `HttpOnly`, `Secure` e `SameSite`
- [ ] A sessão tem prazo
- [ ] Sair funciona no servidor, e não só na tela
- [ ] Há limite de tentativas
- [ ] Mudar a senha derruba as outras sessões

> [!nao] Lembrar de mim
>
> `.rememberMe(...)` cria um segundo cookie, de vida longa. Peça a senha de novo antes de ações importantes, mesmo com ele.

> [!atencao] Guardar o mundo na sessão
>
> Carrinho, filtros, lista de produtos: tudo ocupa memória **por pessoa**. Guarde o número do carrinho, e deixe o carrinho no banco.
