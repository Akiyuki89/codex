> [!definicao]
>
> Há duas validações. A da **entrada** confere a **forma**: veio o campo? É número? A do **domínio** confere o **sentido**: isso pode acontecer na cantina?

> [!analogia] O balcão e o piloto
>
> No balcão do aeroporto, conferem o seu documento: tem foto, está legível, o nome bate com a passagem. É rápido, educado, e já dizem **tudo** o que falta. Dentro do avião, o piloto confere o combustível. Ele não pergunta se o balcão já olhou. Se não der, **não decola**, seja qual for o caminho por onde o passageiro entrou. Um cuida de você. O outro, do avião.

```animacao
balcao-e-piloto-java
```

## As duas em ação

Na web, com anotações:

```java
record ItemPedido(@NotBlank String nome, @Min(1) int quantidade, @PositiveOrZero int centavos) { }
record NovoPedido(@NotBlank String cliente, @NotEmpty List<@Valid ItemPedido> itens) { }
```

No domínio, com Java:

```java
if (itens.isEmpty()) throw new RegraQuebrada("pedido sem itens não fecha");
```

```java src/main/java/cantina/adaptador/web/Campos.java
package cantina.adaptador.web;

import java.util.*;
import org.springframework.core.annotation.Order;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
@Order(1)
class Campos {
    @ExceptionHandler
    ProblemDetail campos(MethodArgumentNotValidException e) {
        var p = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Confira os campos.");
        var campos = new TreeMap<String, String>();
        e.getFieldErrors().forEach(f -> campos.put(f.getField(), f.getDefaultMessage()));
        p.setProperty("campos", campos);
        return p;
    }
}
```

```text saída
forma:   {"detail":"Confira os campos.","status":400,"title":"Bad Request","campos":{"cliente":"não deve estar em branco","itens[0].quantidade":"deve ser maior que ou igual à 1"}}
sentido: {"detail":"o pedido 41 já foi fechado","status":422,"title":"Unprocessable Content"}
sem web: quantidade precisa ser 1 ou mais
```

1. Na **forma**, vieram **os dois** erros de uma vez. A pessoa corrige tudo antes de tentar de novo
2. No **sentido**, o JSON estava perfeito, e a cantina não permite. Nenhuma anotação saberia disso
3. **Sem web**, outro código tentou pôr zero sucos, por dentro. As anotações nem existiam nesse caminho. O domínio segurou

O terceiro é o motivo de não confiar só na entrada: a fila, o agendador e a importação de planilha entram por **outras portas**.

## Quem confere o quê

| Conferência | Onde |
| --- | --- |
| O campo veio? O JSON é válido? | Entrada |
| O texto tem no máximo 200 letras? | Entrada |
| A quantidade é maior que zero? | **As duas** |
| O CPF tem os dígitos certos? | No [objeto de valor](/conceitos/objetos-de-valor-em-java) |
| Pedido fechado pode mudar? | Domínio |
| O e-mail já existe? | O caso de uso pergunta, e o **banco garante**, com `unique` |

Sobre a última: dois cadastros no mesmo instante passam pela pergunta. Só o banco decide sem engano.

## Repetir não é errado?

“Quantidade maior que zero” aparece duas vezes, e faz trabalhos diferentes. Na entrada, é **gentileza**: uma mensagem ao lado do campo certo. No domínio, é **garantia**. Se discordarem um dia, quem manda é o domínio.

O que não se repete é regra complicada. Se o controlador calcula desconto para “validar”, ela mudou de casa.

- [ ] Nenhuma regra depende só das anotações da web
- [ ] A entrada mostra todos os erros de uma vez
- [ ] O domínio não deixa nascer objeto inválido
- [ ] O que precisa ser único tem uma trava no banco

> [!nao] Anotação no domínio?
>
> `@NotNull` em uma classe do domínio só funciona se alguém chamar o validador. O construtor confere **sempre**. Prefira ele.

> [!atencao] Validar na tela e pronto
>
> O JavaScript do navegador ajuda quem preenche. Quem usa `curl` nunca passou por ele. O servidor confere tudo de novo.
