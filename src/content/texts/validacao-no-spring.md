> [!definicao]
>
> **Validar** é conferir se os dados que chegaram fazem sentido antes de usá-los. O Java tem um padrão para isso, o **Jakarta Validation**: etiquetas como `@NotBlank` e `@Positive` em cada campo, conferidas quando o parâmetro tem **@Valid**.

> [!analogia] O balcão de malas do aeroporto
>
> Antes de embarcar, a mala passa pela balança. Trinta quilos? Não entra. Isqueiro? Não entra. Sem etiqueta com nome? Também não. Tudo é resolvido **no balcão**, com você ali para arrumar. Seria muito pior descobrir com o avião no ar. E a balança só olha a mala: ela não sabe se você **tem lugar** no voo. Essa pergunta é de outra pessoa.

```animacao
balcao-de-malas-java
```

## As regras no campo

```java src/main/java/cantina/NovoPedido.java
package cantina;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

record NovoPedido(
    @NotBlank(message = "diga o seu nome") String cliente,
    @Email String email,
    @NotEmpty @Valid List<Item> itens
) { }

record Item(
    @NotBlank String produto,
    @Min(1) @Max(20) int quantidade
) { }
```

```java src/main/java/cantina/PedidoController.java
package cantina;

import jakarta.validation.Valid;
import java.util.*;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestController
class PedidoController {

    @PostMapping("/pedidos")
    String criar(@Valid @RequestBody NovoPedido pedido) {
        return "aceito: " + pedido.cliente();
    }

    @ExceptionHandler
    ResponseEntity<Map<String, String>> invalido(MethodArgumentNotValidException e) {
        var erros = new TreeMap<String, String>();
        e.getBindingResult().getFieldErrors().forEach(f -> erros.put(f.getField(), f.getDefaultMessage()));
        return ResponseEntity.badRequest().body(erros);
    }
}
```

O `@Valid` no parâmetro é o que **liga** a conferência. O segundo, na lista, manda entrar em cada item.

O `@ExceptionHandler` monta a resposta com o nome de cada campo e o problema. O próximo artigo mostra um jeito melhor, para a API inteira.

Um pedido certo e um com três erros:

```json
{"cliente":"  ","email":"bia arroba","itens":[{"produto":"café","quantidade":0}]}
```

```text saída
aceito: Bia 200
{"cliente":"diga o seu nome","email":"deve ser um endereço de e-mail bem formado","itens[0].quantidade":"deve ser maior que ou igual à 1"} 400
```

Os **três** erros vieram juntos. A pessoa arruma tudo de uma vez, em vez de descobrir um por tentativa.

## As etiquetas mais usadas

| Etiqueta | Recusa |
| --- | --- |
| `@NotNull` | `null` |
| `@NotEmpty` | `null` e vazio |
| `@NotBlank` | `null`, vazio e só espaços |
| `@Size(min, max)` | Texto ou lista fora do tamanho |
| `@Min`, `@Max`, `@Positive` | Número fora do limite |
| `@Past`, `@Future` | Data do lado errado |
| `@Pattern` | Texto fora do formato |

Quase todas **aceitam** `null`. Um `@Email` sozinho deixa o campo faltar, como aconteceria aqui. Se ele é obrigatório, junte com `@NotBlank`.

## A sua regra

Quando a mesma conferência se repete, crie uma etiqueta:

```java
@Target(ElementType.RECORD_COMPONENT)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = MesaValida.class)
@interface Mesa {
    String message() default "mesa fora do salão";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}

class MesaValida implements ConstraintValidator<Mesa, Integer> {
    public boolean isValid(Integer mesa, ConstraintValidatorContext c) {
        return mesa == null || (mesa >= 1 && mesa <= 12);
    }
}
```

## Dois tipos de conferência

| Formato | Regra de negócio |
| --- | --- |
| O nome está vazio? | Este cliente pode comprar fiado? |
| A quantidade é positiva? | Há estoque? |
| Olha só o pedido | Precisa perguntar ao banco |
| Etiquetas no DTO | Código no serviço ou no domínio |

A etiqueta protege a **porta da frente**. Mas um pedido também pode nascer de uma mensagem ou de uma tarefa da madrugada, sem passar por ali. O que nunca pode ser falso deve estar garantido [dentro do objeto](/conceitos/validar-dados-dentro-do-record).

- [ ] Todo `@RequestBody` tem `@Valid`
- [ ] Listas e objetos de dentro também têm `@Valid`
- [ ] Todo texto tem tamanho máximo
- [ ] A mensagem diz o que fazer, na língua de quem lê

> [!nao] Validar parâmetros soltos
>
> `@RequestParam @Min(1) int pagina` funciona sem `@Valid`. A exceção, nesse caso, é outra: `HandlerMethodValidationException`.

> [!atencao] Confiar na tela
>
> “O formulário já confere.” Qualquer pessoa pode chamar a sua API sem o formulário. A conferência na tela é uma gentileza, e a do servidor é a que vale.
