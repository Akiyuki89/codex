> [!definicao]
>
> Um pedido web carrega informação em três lugares. No **caminho** (`/produtos/2`), na **consulta**, que vem depois do `?` (`?max=6`), e no **corpo**, que é o conteúdo enviado junto. Cada etiqueta do Spring lê de um deles.

> [!analogia] Pedir um açaí
>
> “Quero o de **500**.” Isso é *qual* açaí, e sem isso não há pedido: é o caminho. “Com banana, sem granola.” São ajustes, e você pode não dizer nada: é a consulta. Agora, se a loja pede para você preencher uma **ficha** com nome, endereço e telefone para o cadastro, essa ficha é o corpo. Ninguém grita o endereço inteiro no balcão.

```animacao
pedir-um-acai-java
```

## Os três lugares

```java src/main/java/cantina/ProdutoController.java
package cantina;

import java.net.URI;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

record Produto(int id, String nome, double preco) { }
record NovoProduto(String nome, double preco) { }

@RestController
@RequestMapping("/produtos")
class ProdutoController {
    private final Map<Integer, Produto> guardados = new ConcurrentHashMap<>(Map.of(
        1, new Produto(1, "Café", 5.0),
        2, new Produto(2, "Pão de queijo", 7.5)));
    private final AtomicInteger proximo = new AtomicInteger(3);

    @GetMapping("/{id}")
    ResponseEntity<Produto> buscar(@PathVariable int id) {
        return ResponseEntity.of(Optional.ofNullable(guardados.get(id)));
    }

    @GetMapping
    List<Produto> listar(@RequestParam(defaultValue = "1000") double max) {
        return guardados.values().stream().filter(p -> p.preco() <= max).toList();
    }

    @PostMapping
    ResponseEntity<Produto> criar(@RequestBody NovoProduto novo) {
        var p = new Produto(proximo.getAndIncrement(), novo.nome(), novo.preco());
        guardados.put(p.id(), p);
        return ResponseEntity.created(URI.create("/produtos/" + p.id())).body(p);
    }

    @DeleteMapping("/{id}")
    ResponseEntity<Void> apagar(@PathVariable int id) {
        guardados.remove(id);
        return ResponseEntity.noContent().build();
    }
}
```

O mapa faz o papel do banco, para o exemplo caber em um arquivo.

## No caminho

```text saída
{"id":2,"nome":"Pão de queijo","preco":7.5} 200
(vazio) 404
```

O que está entre chaves em `"/{id}"` cai no parâmetro de mesmo nome. O `ResponseEntity.of` recebe um [Optional](/conceitos/optional-em-java): se houver algo, responde 200, e se não houver, **404**.

## Depois da interrogação

```text saída
[{"id":1,"nome":"Café","preco":5.0}]
400
```

No segundo pedido, “barato” não vira número. O Spring responde **400**, “o seu pedido está errado”, antes de entrar no seu método. Você não escreveu essa checagem.

## No corpo

```bash
curl -i -H "Content-Type: application/json" -d '{"nome":"Suco","preco":9}' localhost:8080/produtos
```

```text saída
HTTP/1.1 201 
Location: /produtos/3
{"id":3,"nome":"Suco","preco":9.0}
204
```

**201** quer dizer “criado”, e o `Location` traz o endereço do que nasceu. O **204** do final é “feito, e não tenho nada para mostrar”.

O cabeçalho `Content-Type` avisa que o corpo é JSON. Sem ele, a resposta é **415**, “não entendo este formato”.

## Qual usar

| Pergunta | Lugar | Etiqueta |
| --- | --- | --- |
| *Qual* coisa? | Caminho | `@PathVariable` |
| Filtro, ordem, página? | Consulta | `@RequestParam` |
| Dados para criar ou mudar? | Corpo | `@RequestBody` |
| Informação sobre o pedido? | Cabeçalho | `@RequestHeader` |

- [ ] O caminho só tem o que identifica a coisa
- [ ] Parâmetro opcional tem `defaultValue` ou é `Optional`
- [ ] Criar responde 201 com `Location`
- [ ] Nenhuma senha vai no endereço: endereços ficam gravados em logs

> [!nao] Nomes iguais
>
> O Spring liga `{id}` ao parâmetro `id` pelo **nome**. Isso exige a opção `-parameters` na compilação, que o projeto criado pelo Initializr já liga.

> [!atencao] Receber a entidade do banco no corpo
>
> Se o `@RequestBody` for a própria classe do banco, quem chama pode enviar campos que não devia, como `"admin": true`. Receba um record só com o que a pessoa **pode** preencher, como o `NovoProduto`.
