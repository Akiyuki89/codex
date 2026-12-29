> [!definicao]
>
> Um **teste por fatia** sobe só uma parte do Spring. **@WebMvcTest** sobe os controladores, sem o banco. **@DataJpaTest** sobe os repositórios, sem a web.

> [!analogia] Provar só o recheio
>
> Antes de montar o bolo de casamento, a confeiteira prova o recheio com uma **colher**. Não precisa assar os cinco andares para saber se falta açúcar. Prova a massa à parte, também. No fim, monta um inteiro e prova uma fatia de verdade, porque há coisas que só aparecem **juntas**. Se ela assasse o bolo todo a cada colherada, a festa nunca chegaria.

```animacao
provar-o-recheio-java
```

## Do mais rápido ao mais lento

| Teste | O que sobe | Tempo |
| --- | --- | --- |
| Uma classe com `new` | Nada | Milissegundos |
| Fatia | Um pedaço do Spring | Cerca de 1 segundo, uma vez |
| [Ponta a ponta](/conceitos/testes-de-ponta-a-ponta-no-spring) | Tudo | Vários segundos |

A regra de negócio mora em classes comuns. Teste-a com `new`, sem Spring nenhum. As fatias são para as **costuras**: a etiqueta da rota, a consulta, o JSON.

## A fatia da web

```java src/test/java/cantina/ProdutoControllerTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(ProdutoController.class)
class ProdutoControllerTest {
    @Autowired MockMvcTester web;
    @MockitoBean Loja loja;                    // um ator no lugar da loja

    @Test
    @DisplayName("cadastrar responde 201 e diz onde ficou")
    void cadastra() {
        when(loja.cadastrar("Café", 500)).thenReturn(7L);

        var resposta = web.post().uri("/produtos").contentType(MediaType.APPLICATION_JSON)
            .content("""
                {"nome": "Café", "centavos": 500}""");

        assertThat(resposta).hasStatus(201).hasHeader("Location", "/produtos/7");
    }

    @Test
    @DisplayName("preço negativo é recusado antes de chegar à loja")
    void recusa() {
        var resposta = web.post().uri("/produtos").contentType(MediaType.APPLICATION_JSON)
            .content("""
                {"nome": "Café", "centavos": -5}""");

        assertThat(resposta).hasStatus(400);
        verifyNoInteractions(loja);
    }
}
```

Não há servidor nem porta aberta. O `MockMvcTester` entrega o pedido direto ao Spring, que faz tudo como na vida real: acha a rota, lê o JSON, valida e monta a resposta. O `@MockitoBean` põe um [objeto falso](/conceitos/mockito) no lugar da `Loja`.

## A fatia do banco

```java src/test/java/cantina/ProdutosTest.java
package cantina;

import static org.assertj.core.api.Assertions.*;

import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.dao.DataIntegrityViolationException;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class ProdutosTest {
    @Autowired Produtos produtos;

    @Test
    @DisplayName("baratos vem em ordem e respeita o limite")
    void baratos() {
        produtos.save(new Produto("Bolo", 800));
        produtos.save(new Produto("Pão", 300));
        produtos.saveAndFlush(new Produto("Café", 500));

        assertThat(produtos.baratos(500)).extracting(p -> p.nome).containsExactly("Pão", "Café");
    }

    @Test
    @DisplayName("o banco não aceita dois produtos com o mesmo nome")
    void nomeUnico() {
        produtos.saveAndFlush(new Produto("Café", 500));

        assertThatThrownBy(() -> produtos.saveAndFlush(new Produto("Café", 600)))
            .isInstanceOf(DataIntegrityViolationException.class);
    }
}
```

O `Replace.NONE` diz: “use o banco de verdade, e não um de brinquedo na memória”. Um H2 aceita coisas que o PostgreSQL recusa, e o contrário. O segundo teste, por exemplo, confere uma regra que mora no **banco**.

Cada teste roda em uma transação que é **desfeita** no fim. Por isso, os dois cadastram “Café” e não se atrapalham.

```text saída
Running cantina.ProdutosTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.ProdutosTest
Running cantina.ProdutoControllerTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.ProdutoControllerTest
Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

## O que o saveAndFlush faz ali

O Hibernate **adia** os comandos. Com `save` só, o segundo `insert` talvez nunca fosse ao banco dentro do teste, e a regra não seria conferida. O `flush` força a ida.

## As outras fatias

| Etiqueta | Testa |
| --- | --- |
| `@JsonTest` | Se o record vira o JSON esperado |
| `@RestClientTest` | Quem chama outra API |
| `@JdbcTest` | SQL direto |
| `@GraphQlTest` | Controladores GraphQL |

No Boot 4, cada uma veio para o seu próprio módulo de testes, como `spring-boot-starter-webmvc-test`. O Initializr já os inclui.

- [ ] As regras são testadas sem Spring
- [ ] A fatia da web confere o código e a validação, e não a regra
- [ ] O teste de dados usa o mesmo banco da produção
- [ ] Os nomes dos testes dizem o que se espera

> [!nao] O contexto é guardado
>
> O Spring sobe uma vez e reaproveita entre as classes que pedem a **mesma** configuração. Cada combinação diferente de `@MockitoBean` obriga a subir outro. Se os testes ficaram lentos, comece por aí.

> [!atencao] Só testar com tudo falso
>
> Um controlador com `new` e a loja falsa não confere a rota, o JSON nem a validação. É justamente onde os erros acontecem.
