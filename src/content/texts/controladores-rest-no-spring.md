> [!definicao]
>
> Um **controlador** é a classe que recebe os pedidos que chegam pela web e devolve as respostas. No Spring, você marca a classe com **@RestController** e cada método com o endereço que ele atende.

> [!analogia] A atendente da farmácia
>
> Você chega ao balcão e diz o que quer. A atendente **não fabrica** remédio. Ela entende o pedido, chama quem sabe preparar, põe em um saquinho e entrega. Se ela resolvesse misturar os remédios ali mesmo, entre um cliente e outro, a fila pararia e algo sairia errado. O controlador é essa atendente: ouve, chama a pessoa certa e entrega.

```animacao
atendente-da-farmacia-java
```

## O menor possível

```java src/main/java/cantina/Produto.java
package cantina;

record Produto(int id, String nome, double preco) { }
```

```java src/main/java/cantina/Cardapio.java
package cantina;

import java.util.List;
import org.springframework.stereotype.Service;

@Service
class Cardapio {
    private final List<Produto> produtos = List.of(
        new Produto(1, "Café", 5.0),
        new Produto(2, "Pão de queijo", 7.5));

    List<Produto> todos() { return produtos; }
}
```

```java src/main/java/cantina/ProdutoController.java
package cantina;

import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/produtos")
class ProdutoController {
    private final Cardapio cardapio;

    ProdutoController(Cardapio cardapio) { this.cardapio = cardapio; }

    @GetMapping
    List<Produto> listar() { return cardapio.todos(); }
}
```

Leia as etiquetas em voz alta:

- `@RestController`: esta classe atende a web, e o que ela devolve é **dado**, e não página
- `@RequestMapping("/produtos")`: tudo aqui começa com `/produtos`
- `@GetMapping`: este método atende o verbo **GET**, o de *buscar*

```text saída
HTTP/1.1 200 
Content-Type: application/json
Content-Length: 82
Date: Tue, 29 Dec 2026 12:00:38 GMT

[{"id":1,"nome":"Café","preco":5.0},{"id":2,"nome":"Pão de queijo","preco":7.5}]
```

A primeira linha traz o código **200**, que quer dizer “deu certo”. Depois vêm os cabeçalhos, uma linha vazia e o corpo.

## Quem fez o JSON?

Você devolveu uma `List<Produto>`. Uma biblioteca chamada **Jackson**, que veio junto com o Boot, transformou os records em **JSON**, o formato de texto que quase todo programa entende.

**O caminho de um pedido**

```fluxo
navegador -> Tomcat -> Spring acha o método -> controlador -> Cardapio -> Jackson faz o JSON
```

## Os verbos

| Etiqueta | Verbo | Para |
| --- | --- | --- |
| `@GetMapping` | GET | Buscar |
| `@PostMapping` | POST | Criar |
| `@PutMapping` | PUT | Trocar por inteiro |
| `@PatchMapping` | PATCH | Mudar um pedaço |
| `@DeleteMapping` | DELETE | Apagar |

Pedir com o verbo errado também tem resposta. Ninguém ensinou esta classe a apagar:

```text saída
HTTP/1.1 405 
Allow: GET
HTTP/1.1 404 
```

**405** é “este endereço existe, mas não aceita isso”, e o `Allow` conta o que ele aceita. **404** é “não conheço este endereço”.

## Controller ou RestController?

`@Controller` sozinho espera que o método devolva o **nome de uma página** HTML. `@RestController` é o `@Controller` com um aviso a mais: “o retorno já é a resposta”. Para uma API, use sempre o segundo.

## O que não vai aqui

- [ ] O controlador não tem `if` de regra de negócio
- [ ] Ele não fala direto com o banco
- [ ] Ele não guarda nada em campos: é [um só para todos](/conceitos/escopo-dos-beans-no-spring)
- [ ] Os endereços são nomes de coisas, no plural: `/produtos`, e não `/buscarProdutos`

> [!nao] Um cliente melhor que o navegador
>
> O navegador só faz GET pela barra de endereço. Para os outros verbos, use o `curl`, o Bruno, o Postman, ou os arquivos `.http` da sua IDE.

> [!atencao] A classe em outro pacote
>
> Se o controlador estiver fora do pacote da classe principal, o Spring não o acha, e tudo responde 404 sem nenhum erro no log. Confira o `package` antes de qualquer outra coisa.
