> [!definicao]
>
> **OpenAPI** é um formato padrão para descrever uma API: endereços, parâmetros, respostas. O **springdoc** é a biblioteca que lê os seus controladores e escreve essa descrição. O **Swagger UI** é a página que a mostra.

> [!analogia] O mapa do shopping
>
> Na entrada há um painel: que lojas existem, em que andar, a que horas abrem. Sempre com os mesmos símbolos, em qualquer shopping. Você não precisa perguntar a ninguém. Imagine agora um painel **pintado à mão**, por alguém que não fala com a administração: a sapataria fechou há um ano, e o mapa continua mandando gente para lá. O mapa bom é ligado ao **cadastro das lojas**: mudou lá, mudou aqui.

```animacao
mapa-do-shopping-java
```

## Uma dependência

```xml
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
    <version>3.3.1</version>
</dependency>
```

Ela não faz parte do Spring Boot, e por isso você escreve a versão. A linha 3 é a que acompanha o Boot 4.

```java src/main/java/cantina/ProdutoController.java
package cantina;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

record NovoProduto(@NotBlank @Size(max = 60) String nome, @Positive int centavos) { }
record Produto(int id, String nome, int centavos) { }

@RestController
@RequestMapping("/produtos")
@Tag(name = "Produtos", description = "O que a cantina vende")
class ProdutoController {

    @Operation(summary = "Cadastra um produto", description = "O nome precisa ser único no cardápio.")
    @ApiResponse(responseCode = "201", description = "Cadastrado")
    @ApiResponse(responseCode = "409", description = "Já existe um produto com esse nome")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Produto criar(@Valid @RequestBody NovoProduto novo) {
        return new Produto(1, novo.nome(), novo.centavos());
    }
}
```

Abra o programa e visite `/swagger-ui.html`. A página mostra cada endereço, com um botão para **testar** ali mesmo. O arquivo por trás dela está em `/v3/api-docs`:

```text saída
página: 200
formato 3.1.0
POST /produtos: Cadastra um produto
  201: Cadastrado
  409: Já existe um produto com esse nome
NovoProduto: {
  "type" : "object",
  "properties" : {
    "nome" : {
      "type" : "string",
      "maxLength" : 60,
      "minLength" : 0
    },
    "centavos" : {
      "type" : "integer",
      "format" : "int32",
      "exclusiveMinimum" : 0
    }
  },
  "required" : [ "nome" ]
}
```

Olhe o `NovoProduto`. O tamanho máximo e o campo obrigatório saíram das etiquetas de [validação](/conceitos/validacao-no-spring). Você não os escreveu duas vezes, e por isso não há como um desmentir o outro.

## O que só você sabe

O springdoc enxerga nomes e tipos. Não enxerga **intenção**. Escreva o que o código não conta:

- O que quer dizer cada código de erro
- Unidades: “centavos”, “minutos”, “horário de Brasília”
- Exemplos reais, com `@Schema(example = "Café coado")`
- Limites: quantas chamadas por minuto

Não escreva “retorna o produto” em um método chamado `buscarProduto`.

## Para que serve o arquivo

| Uso | Ferramenta |
| --- | --- |
| Gerar o cliente em outra linguagem | OpenAPI Generator |
| Importar no Bruno ou no Postman | O próprio programa |
| Descobrir mudança que quebra | oasdiff, na esteira |
| Escrever antes do código | Editor de OpenAPI |

A última linha é um outro caminho, o *contract first*: o time combina o arquivo **antes**, e o código é gerado dele. Vale a pena quando várias equipes começam ao mesmo tempo.

## Em produção

A documentação não é um segredo, mas mostra todos os endereços, inclusive os internos. Se a API não for pública, desligue por perfil:

```yaml
springdoc:
  api-docs:
    enabled: false
  swagger-ui:
    enabled: false
```

E lembre: esconder a página **não protege** os endereços. Quem protege é a autenticação.

- [ ] Cada erro possível está descrito
- [ ] Os exemplos são realistas e não têm dados de gente de verdade
- [ ] A esteira compara o arquivo com o da versão anterior
- [ ] Decidi quem vê a página em produção

> [!nao] Swagger ou OpenAPI?
>
> Swagger era o nome do formato até 2016. Hoje o formato se chama OpenAPI, e Swagger ficou para as ferramentas em volta.

> [!atencao] Um PDF com a documentação
>
> Ele nasce certo e fica errado na primeira mudança. O arquivo gerado do código muda **junto** com o código.
