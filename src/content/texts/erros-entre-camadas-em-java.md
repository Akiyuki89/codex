> [!definicao]
>
> Um erro também **cruza** as camadas, e precisa ser traduzido no caminho. O banco fala de “violação de chave”. A regra fala de “e-mail já cadastrado”. A web fala de **409**.

> [!analogia] O mecânico e o barulho
>
> O computador do carro diz “P0301”. O mecânico lê e diz: “uma vela falhou”. E, para você: “são duzentos reais, fica pronto às cinco”. O problema é **um só**, em três línguas. Se ele lhe entregasse só o “P0301”, você ficaria na mesma. Se dissesse apenas “deu problema”, sem anotar o código, o colega da tarde começaria do **zero**.

```animacao
mecanico-e-o-barulho-java
```

## Dois tipos

| | Erro de regra | Erro técnico |
| --- | --- | --- |
| Exemplo | “Já foi fechado” | O banco não respondeu |
| Era esperado? | Sim | Não |
| Quem resolve | Quem está usando | A equipe |
| A pessoa vê | O motivo | “Tente mais tarde” e um número |
| Vai para o log | Uma linha, se tanto | Com todos os detalhes |

Misturar os dois tem dois custos: a pessoa vê coisas que não entende, e o alerta da madrugada toca porque alguém errou a quantidade de bolos.

## A tradução na saída

O banco recusou um e-mail repetido. Quem sabe o que `23505` quer dizer é o adaptador. Quem sabe o que isso **significa** para a cantina é a porta:

```java src/main/java/cantina/aplicacao/Clientes.java
package cantina.aplicacao;

public interface Clientes {
    /** @throws JaCadastrado se o e-mail já estiver em uso */
    void guardar(String nome, String email);

    class JaCadastrado extends RuntimeException {
        public JaCadastrado(String email, Throwable causa) { super("já existe cadastro com " + email, causa); }
    }
}
```

```java src/main/java/cantina/adaptador/ClientesNoPostgres.java
package cantina.adaptador;

import cantina.aplicacao.Clientes;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class ClientesNoPostgres implements Clientes {
    private final JdbcClient banco;
    ClientesNoPostgres(JdbcClient banco) { this.banco = banco; }

    public void guardar(String nome, String email) {
        try { banco.sql("insert into cliente (nome, email) values (?, ?)").params(nome, email).update(); }
        catch (DuplicateKeyException e) { throw new JaCadastrado(email, e); }
    }
}
```

Só **uma** exceção foi traduzida: a que tem sentido para o negócio. As outras passam direto. Não há o que a regra faça com um cabo desligado.

## A tradução na entrada

```java src/main/java/cantina/adaptador/ClienteController.java
package cantina.adaptador;

import cantina.aplicacao.Clientes;
import java.util.UUID;
import org.slf4j.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
class ClienteController {
    record Novo(String nome, String email) { }
    private final Clientes clientes;
    ClienteController(Clientes clientes) { this.clientes = clientes; }

    @PostMapping("/clientes")
    @ResponseStatus(HttpStatus.CREATED)
    void criar(@RequestBody Novo n) { clientes.guardar(n.nome(), n.email()); }
}

@RestControllerAdvice
class Erros {
    private static final Logger log = LoggerFactory.getLogger("erros");

    @ExceptionHandler
    ProblemDetail regra(Clientes.JaCadastrado e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "Este e-mail já tem cadastro.");
    }

    @ExceptionHandler
    ProblemDetail resto(Exception e) {
        String numero = UUID.randomUUID().toString().substring(0, 8);
        log.error("falha {}", numero, e);
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Algo deu errado do nosso lado. Informe o número " + numero + ".");
    }
}
```

O terceiro pedido chega com o banco quebrado de propósito:

```text saída
1:  [201]
2: {"detail":"Este e-mail já tem cadastro.","status":409,"title":"Conflict"} [409]
3: {"detail":"Algo deu errado do nosso lado. Informe o número 3f9a1c22.","status":500,"title":"Internal Server Error"} [500]

no log:
ERROR falha 3f9a1c22

relation "cliente" does not exist
```

- No 2, a pessoa sabe o que fazer
- No 3, ela não vê tabela nem SQL, e ganha um **número**. A equipe procura por ele e acha o motivo exato

## Onde tratar

**Quem faz o quê**

```fluxo
domínio: lança a regra quebrada
adaptador de saída: traduz só o que tem sentido
caso de uso: deixa passar
adaptador de entrada: vira 404, 409, 422 ou 500
```

Um `try` em cada camada, que registra e lança de novo, faz o mesmo erro aparecer quatro vezes no log.

- [ ] O domínio não lança exceção com nome de tecnologia
- [ ] Ao traduzir, a causa foi junto
- [ ] Erro de regra não dispara alarme
- [ ] Erro técnico não mostra detalhes a quem usa

> [!nao] Exceção ou resposta?
>
> Se recusar é tão comum quanto aceitar, o caso de uso pode **devolver** o resultado, com uma classe selada: `Aprovado` ou `Recusado`. O artigo sobre [erro como resposta](/conceitos/erro-tambem-e-resposta-em-java) compara os dois.

> [!atencao] 200 com erro dentro
>
> `{"sucesso": false}` com código 200 engana quem monitora: o painel mostra tudo verde. Use o código certo do HTTP.
