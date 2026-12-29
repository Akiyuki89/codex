> [!definicao]
>
> O **tratamento global de erros** é uma classe, marcada com **@RestControllerAdvice**, que recebe as exceções de todos os controladores e as transforma em respostas. O formato padrão na web se chama *Problem Details* (RFC 9457), e no Spring ele é o **ProblemDetail**.

> [!analogia] A placa de piso molhado
>
> A placa é sempre **amarela**, em qualquer prédio. Você bate o olho e entende: qual é o perigo, e onde. Ela não explica que o cano do terceiro andar é de 1987 e estourou na junção. Isso está no caderno do zelador. Pior ainda seria cada andar inventar a sua: um pinta de roxo, outro cola um bilhete, o terceiro não põe nada e você cai.

```animacao
placa-de-piso-molhado-java
```

## A exceção conta o que houve

```java src/main/java/cantina/ProdutoNaoEncontrado.java
package cantina;

class ProdutoNaoEncontrado extends RuntimeException {
    final int id;
    ProdutoNaoEncontrado(int id) {
        super("não há produto com o código " + id);
        this.id = id;
    }
}
```

```java src/main/java/cantina/ProdutoController.java
package cantina;

import org.springframework.web.bind.annotation.*;

@RestController
class ProdutoController {

    @GetMapping("/produtos/{id}")
    String buscar(@PathVariable int id) {
        if (id == 1) return "Café";
        if (id == 13) throw new IllegalStateException("conexão recusada em banco-interno:5432");
        throw new ProdutoNaoEncontrado(id);
    }
}
```

O controlador não monta resposta de erro. Ele só diz o que aconteceu. O 13 finge um defeito nosso.

## A placa, em um só lugar

```java src/main/java/cantina/Erros.java
package cantina;

import java.util.UUID;
import org.slf4j.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
class Erros extends ResponseEntityExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(Erros.class);

    @ExceptionHandler
    ProblemDetail naoEncontrado(ProdutoNaoEncontrado e) {
        var p = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
        p.setTitle("Produto não encontrado");
        p.setProperty("produto", e.id);
        return p;
    }

    @ExceptionHandler
    ProblemDetail inesperado(Exception e) {
        String codigo = UUID.randomUUID().toString().substring(0, 8);
        log.error("erro {}", codigo, e);
        var p = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR,
            "Algo falhou do nosso lado. Se precisar de ajuda, informe o código " + codigo + ".");
        p.setTitle("Erro interno");
        return p;
    }
}
```

O Spring escolhe o método pela **classe da exceção**, e ganha o mais específico. O `ResponseEntityExceptionHandler`, de quem herdamos, já cuida dos erros do próprio Spring, como o 405 e o número inválido.

```text saída
Café [200]
{"detail":"não há produto com o código 7","status":404,"title":"Produto não encontrado","produto":7} [404]
{"detail":"Algo falhou do nosso lado. Se precisar de ajuda, informe o código 4f1c09ab.","status":500,"title":"Erro interno"} [500]
{"detail":"Failed to convert 'id' with value: 'abc'","status":400,"title":"Bad Request"} [400]
```

Quatro pedidos, e todos os erros com a mesma cara: `title`, `status`, `detail`. Quem usa a API escreve **um** tratamento e serve para todos.

Compare o do 13 com o que ficou no log:

```text saída
erro 4f1c09ab
java.lang.IllegalStateException: conexão recusada em banco-interno:5432
```

O endereço do banco ficou **em casa**. Quem está de fora recebeu um código, e com ele você acha a linha exata.

## Qual número usar

| Código | Quer dizer |
| --- | --- |
| 400 | O pedido está mal escrito |
| 401 | Não sei quem você é |
| 403 | Sei quem você é, e não pode |
| 404 | Não existe |
| 409 | Existe, mas conflita com o estado de agora |
| 422 | Bem escrito, mas a regra não permite |
| 500 | O defeito é nosso |
| 503 | Estamos fora do ar por um momento |

A divisão mais importante: **4xx** é “mude o pedido”, e **5xx** é “tente mais tarde”. Trocar um pelo outro faz o programa do outro lado insistir em um pedido que nunca vai dar certo.

## A primeira linha da defesa

- [ ] Nenhum `try/catch` de resposta dentro dos controladores
- [ ] A resposta nunca traz pilha de chamadas, consulta SQL ou nome de servidor
- [ ] Todo 500 vai para o log com a pilha inteira
- [ ] Nenhum erro responde 200

> [!nao] O tipo de conteúdo
>
> A resposta sai com `application/problem+json`. O `+json` avisa que é JSON, e o `problem`, que segue o padrão.

> [!atencao] Status 200 com erro dentro
>
> `{"sucesso": false}` com código 200 engana todo mundo: o painel mostra tudo verde, o cache guarda a falha, e o cliente acha que deu certo. O número existe para isso.
