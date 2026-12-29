> [!definicao]
>
> **Paginar** é devolver uma lista em pedaços, chamados de **páginas**. No Spring, o **Pageable** lê do endereço qual página, de que tamanho e em que ordem, e entrega isso pronto para o seu método.

> [!analogia] O rolo de papel toalha
>
> Você precisa de duas folhas. Puxa duas, e o rolo continua lá. Ninguém desenrola o rolo **inteiro** na cozinha para usar duas folhas. E o suporte tem um freio: mesmo puxando com força, não sai tudo de uma vez. Uma API sem paginação é um rolo sem freio. Com dez produtos, ninguém percebe. Com cem mil, a cozinha fica cheia de papel.

```animacao
rolo-de-papel-toalha-java
```

## Deixe o Spring ler o pedido

O exemplo usa o Spring Data, que o próximo módulo explica com calma. Por ora, basta saber que o `ProdutoRepository` busca produtos no banco.

```java src/main/java/cantina/Produto.java
package cantina;

import jakarta.persistence.*;

@Entity
class Produto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String nome;
    int centavos;

    protected Produto() { }
    Produto(String nome, int centavos) { this.nome = nome; this.centavos = centavos; }
}
```

```java src/main/java/cantina/ProdutoRepository.java
package cantina;

import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;

interface ProdutoRepository extends JpaRepository<Produto, Long> {
    Page<Produto> findByNomeContainingIgnoreCase(String trecho, Pageable pagina);
}
```

```java src/main/java/cantina/ProdutoController.java
package cantina;

import org.springframework.data.domain.*;
import org.springframework.data.web.*;
import org.springframework.web.bind.annotation.*;

record ProdutoResposta(Long id, String nome, int centavos) {
    static ProdutoResposta de(Produto p) { return new ProdutoResposta(p.id, p.nome, p.centavos); }
}

@RestController
class ProdutoController {
    private final ProdutoRepository produtos;

    ProdutoController(ProdutoRepository produtos) { this.produtos = produtos; }

    @GetMapping("/produtos")
    PagedModel<ProdutoResposta> listar(
            @RequestParam(defaultValue = "") String nome,
            @PageableDefault(size = 20, sort = {"nome", "id"}) Pageable pagina) {
        return new PagedModel<>(
            produtos.findByNomeContainingIgnoreCase(nome, pagina).map(ProdutoResposta::de));
    }
}
```

Com 120 produtos no banco, pedimos os sucos, dois por vez, do mais caro para o mais barato:

```text saída
{"content":[{"id":13,"nome":"Suco 013","centavos":900},{"id":34,"nome":"Suco 034","centavos":900}],"page":{"size":2,"number":0,"totalElements":40,"totalPages":20}}
```

O endereço não pediu nada de especial ao seu código. `page`, `size` e `sort` são lidos pelo `Pageable`. As páginas começam em **zero**.

O `PagedModel` deixa o JSON com um formato estável: a lista em `content` e os números em `page`.

## O freio

Alguém pede um milhão por página:

```text saída
"page":{"size":50,"number":0,"totalElements":120,"totalPages":3}}
```

Saíram **50**. É o limite que pusemos na configuração:

```yaml
spring:
  data:
    web:
      pageable:
        max-page-size: 50
```

Sem essa linha, o padrão é 2.000. Escolha um número que a sua tela realmente usa.

## O que foi ao banco

```text saída
select id,centavos,nome from produto where upper(nome) like upper(?) escape '\' order by nome,id fetch first ? rows only
select count(id) from produto where upper(nome) like upper(?) escape '\'
```

Foram **duas** consultas: uma pela página, e outra para **contar** quantos existem. Em tabelas grandes, a contagem costuma ser a parte lenta.

Se a tela só tem um botão “ver mais”, ninguém precisa do total. Troque `Page` por **Slice**: ele busca um item a mais e responde só “há mais” ou “acabou”.

## A ordem com desempate

Vários produtos custam o mesmo. Se a ordem for **só** pelo preço, o banco pode devolver os empatados em qualquer sequência, e um produto aparece em duas páginas enquanto outro some. Termine sempre com algo único, como o `id`.

## A página distante

Na página 5.000, o banco lê cem mil linhas e joga fora quase todas. E se alguém cadastrar um produto enquanto você folheia, a lista escorrega.

O **cursor** resolve os dois: em vez de “a página 5.000”, o pedido é “os próximos depois **deste**”.

| | Página | Cursor |
| --- | --- | --- |
| Pular para a página 37 | Sim | Não |
| Lista muito longa | Fica lenta | **Rápida** |
| Itens novos no meio | Escorrega | Não escorrega |
| Bom para | Painéis e tabelas | Rolagem sem fim |

- [ ] Toda lista tem um tamanho máximo
- [ ] A ordem termina em um campo único
- [ ] Os campos filtrados têm índice
- [ ] Só conto o total quando a tela mostra

> [!nao] Ordenar por um campo que não existe
>
> `sort=senha` não ordena por um campo que a entidade não tem: dá erro. Mas um campo que **existe** e não aparece na resposta pode ser usado para descobrir a ordem dele. Se isso importar, aceite só os nomes de uma lista sua.

> [!atencao] Paginar na memória
>
> `findAll()` seguido de `.skip(40).limit(20)` traz a tabela inteira para usar vinte linhas. O limite precisa chegar ao banco.
