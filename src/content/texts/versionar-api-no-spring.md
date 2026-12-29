> [!definicao]
>
> **Versionar** uma API é manter dois jeitos de responder ao mesmo pedido, cada um com um número, para que os programas antigos continuem funcionando enquanto os novos usam o formato novo.

> [!analogia] O cartão de tarja e o de chip
>
> Quando o chip chegou, ninguém jogou fora as máquinas no mesmo dia. Por anos, o cartão teve **os dois**: o chip na frente e a tarja atrás. A loja que já tinha trocado usava um. A que não tinha, o outro. O dinheiro era o mesmo. E houve um aviso, com data, de quando a tarja deixaria de valer. Trocar de uma hora para outra teria deixado metade das lojas sem vender.

```animacao
cartao-de-tarja-e-chip-java
```

## O que quebra e o que não quebra

| Mudança | Quebra quem usa? |
| --- | --- |
| Um campo **novo** na resposta | Não |
| Um parâmetro novo, opcional | Não |
| Tirar um campo | **Sim** |
| Trocar o nome de um campo | **Sim** |
| `preco` era em reais e virou centavos | **Sim**, e em silêncio |
| Exigir algo que era opcional | **Sim** |

A melhor versão é a que você **não** precisou criar. Acrescente campos, e não mude o sentido dos que existem.

## Quando não dá para fugir

O preço era um número com vírgula, e queremos centavos e moeda. Escolhemos dizer a versão em um cabeçalho:

```yaml src/main/resources/application.yml
spring:
  mvc:
    apiversion:
      use:
        header: API-Version
      supported: 1, 2
      default: 1
```

```java src/main/java/cantina/ProdutoController.java
package cantina;

import org.springframework.web.bind.annotation.*;

record Produto(int id, String nome, int centavos) { }

record ProdutoV1(int id, String nome, double preco) {
    static ProdutoV1 de(Produto p) { return new ProdutoV1(p.id(), p.nome(), p.centavos() / 100.0); }
}
record Dinheiro(int centavos, String moeda) { }
record ProdutoV2(int id, String nome, Dinheiro preco) {
    static ProdutoV2 de(Produto p) { return new ProdutoV2(p.id(), p.nome(), new Dinheiro(p.centavos(), "BRL")); }
}

@RestController
@RequestMapping("/produtos/{id}")
class ProdutoController {

    private Produto achar(int id) { return new Produto(id, "Café", 550); }

    @GetMapping(version = "1")
    ProdutoV1 v1(@PathVariable int id) { return ProdutoV1.de(achar(id)); }

    @GetMapping(version = "2")
    ProdutoV2 v2(@PathVariable int id) { return ProdutoV2.de(achar(id)); }
}
```

Rodando com `java src/main/java/cantina/ProdutoController.java`:

```text saída
{"id":1,"nome":"Café","preco":5.5}
{"id":1,"nome":"Café","preco":{"centavos":550,"moeda":"BRL"}}
versão 9: 400
```

O mesmo endereço, duas formas. Quem não diz nada recebe a 1, porque definimos o `default`. Uma versão que não existe é recusada com **400**.

Repare que o `achar` é **um só**. Só a casca muda. Se você copiar a regra de negócio para cada versão, vai corrigir cada defeito duas vezes, e esquecer uma.

## Onde dizer a versão

| Lugar | Exemplo | Bom | Ruim |
| --- | --- | --- | --- |
| Caminho | `/v2/produtos/1` | Fácil de ver e testar | O endereço muda |
| Cabeçalho | `API-Version: 2` | O endereço fica | Invisível no navegador |
| Consulta | `?version=2` | Simples | Fácil de esquecer |
| Tipo do conteúdo | `application/json;v=2` | O mais purista | O mais chato |

Todos funcionam no Spring, trocando a linha do `use`. O caminho é o mais comum em APIs públicas. Escolha **um** e use em tudo.

## Aposentar a velha

O fim precisa ser anunciado dentro da própria resposta:

```java src/main/java/cantina/Versoes.java
package cantina;

import java.time.ZonedDateTime;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.accept.StandardApiVersionDeprecationHandler;
import org.springframework.web.servlet.config.annotation.*;

@Configuration
class Versoes implements WebMvcConfigurer {
    @Override
    public void configureApiVersioning(ApiVersionConfigurer c) {
        var aviso = new StandardApiVersionDeprecationHandler();
        aviso.configureVersion("1")
            .setDeprecationDate(ZonedDateTime.parse("2027-02-01T00:00:00Z"))
            .setSunsetDate(ZonedDateTime.parse("2027-08-01T00:00:00Z"));
        c.setDeprecationHandler(aviso);
    }
}
```

Rodando com `java src/main/java/cantina/Versoes.java`:

```text saída
HTTP/1.1 200 
Deprecation: @1801440000
Sunset: Sun, 01 Aug 2027 00:00:00 GMT
```

`Deprecation` diz desde quando ela é velha, contado em segundos, e `Sunset`, quando ela deixa de existir. Conte também **quantos** pedidos ainda chegam nela, e de quem. Desligue quando o número for zero, ou quando a data combinada chegar.

- [ ] Tentei resolver só acrescentando um campo
- [ ] A regra de negócio não sabe que existem versões
- [ ] Há no máximo duas versões vivas
- [ ] A velha tem data para sair, e todos foram avisados

> [!nao] Antes do Spring 7
>
> Não havia esse recurso. As versões eram feitas à mão, com `@RequestMapping("/v1/...")`. Continua funcionando, e muita API é assim.

> [!atencao] Uma versão por mudança
>
> Se cada ajuste vira uma versão, logo há nove, e ninguém sabe qual usar. Junte as mudanças que quebram e faça uma versão nova de vez em quando.
