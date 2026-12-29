> [!definicao]
>
> Testar um **adaptador** é conferir a **tradução** entre as regras e a tecnologia. Por isso ele precisa da tecnologia **de verdade**: o banco real, o HTTP real.

> [!analogia] O sapato na loja
>
> Você sabe o seu número. A etiqueta diz 38. Mesmo assim, você **calça** e dá uns passos. Porque o que interessa não é a etiqueta. É o encontro **daquele** sapato com **aquele** pé. Um teste de repositório com um banco de mentira confere a etiqueta. O SQL errado, a coluna que falta e o arredondamento só aparecem quando se calça.

```animacao
sapato-na-loja-java
```

## Uma prova, dois candidatos

O contrato diz o que se espera de **qualquer** `Pedidos`:

```java src/test/java/cantina/aplicacao/ContratoDePedidos.java
package cantina.aplicacao;

import static org.assertj.core.api.Assertions.assertThat;

import cantina.dominio.*;
import org.junit.jupiter.api.*;

public abstract class ContratoDePedidos {
    protected abstract Pedidos pedidos();

    @Test
    void idaEVolta() {
        var p = new Pedido(pedidos().proximoNumero(), "D'Ávila & filhos");
        p.adicionar(new Item("pão de queijo", 6, new Dinheiro(90)));
        p.adicionar(new Item("suco", 1, Dinheiro.ZERO));
        pedidos().guardar(p);

        assertThat(pedidos().comNumero(p.numero())).get().usingRecursiveComparison().isEqualTo(p);
    }

    @Test
    void soValeOQueFoiGuardado() {
        var p = new Pedido(pedidos().proximoNumero(), "Bia");
        p.adicionar(new Item("suco", 1, new Dinheiro(800)));
        pedidos().guardar(p);

        pedidos().comNumero(p.numero()).orElseThrow().fechar();     // mexeu, e não guardou

        assertThat(pedidos().comNumero(p.numero()).orElseThrow().situacao()).isEqualTo(Pedido.Situacao.ABERTO);
    }

    @Test
    void guardarDeNovoAtualiza() {
        var p = new Pedido(pedidos().proximoNumero(), "Bia");
        p.adicionar(new Item("suco", 1, new Dinheiro(800)));
        pedidos().guardar(p);
        p.fechar();
        pedidos().guardar(p);

        var volta = pedidos().comNumero(p.numero()).orElseThrow();
        assertThat(volta.situacao()).isEqualTo(Pedido.Situacao.FECHADO);
        assertThat(volta.itens()).hasSize(1);
    }

    @Test
    void naoExiste() { assertThat(pedidos().comNumero(-1)).isEmpty(); }
}
```

E cada versão passa pela mesma prova:

```java src/test/java/cantina/adaptador/memoria/PedidosEmMemoriaTest.java
package cantina.adaptador.memoria;

import cantina.aplicacao.*;

class PedidosEmMemoriaTest extends ContratoDePedidos {
    private final Pedidos pedidos = new PedidosEmMemoria();
    protected Pedidos pedidos() { return pedidos; }
}
```

```java src/test/java/cantina/adaptador/banco/PedidosNoPostgresTest.java
package cantina.adaptador.banco;

import cantina.aplicacao.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jdbc.test.autoconfigure.*;
import org.springframework.context.annotation.Import;

@JdbcTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(PedidosNoPostgres.class)
class PedidosNoPostgresTest extends ContratoDePedidos {
    @Autowired Pedidos pedidos;
    protected Pedidos pedidos() { return pedidos; }
}
```

`@JdbcTest` sobe só o pedaço do Spring que fala com o banco. `replace = NONE` manda usar o PostgreSQL de verdade, em vez de um banco em memória. No seu projeto, ele pode vir do [Testcontainers](/conceitos/testcontainers-em-java).

```text saída
PedidosEmMemoriaTest: 4 provas, falhas: 0
PedidosNoPostgresTest: 4 provas, falhas: 0

com um dublê que não copia:
PedidosEmMemoriaTest: 4 provas, falhas: 1
PedidosNoPostgresTest: 4 provas, falhas: 0
  falhou em PedidosEmMemoriaTest>ContratoDePedidos.soValeOQueFoiGuardado
```

Na segunda rodada, tiramos a cópia do dublê, de propósito. O contrato mostrou que ele **mentia**. Sem essa prova, todos os testes de caso de uso continuariam verdes, com o sistema quebrado no banco.

## A ida e volta

É o teste mais barato e o que mais pega: monte um objeto **cheio de casos chatos** (acento, apóstrofo, zero, dois itens), guarde, busque, compare tudo. Campo esquecido, ordem perdida, texto cortado: aparece aqui.

## Os adaptadores de entrada

Para a web, o que importa é a **tradução**: o JSON virou a chamada certa? O erro virou o código certo?

| Confira | Não confira |
| --- | --- |
| `RegraQuebrada` vira 422 | Todas as regras, de novo |
| Campo em branco vira 400, com o nome dele | Que o Spring sabe ler JSON |
| O formato da resposta | O banco |
| Quem não entrou recebe 401 | |

`@WebMvcTest`, com o caso de uso trocado por um dublê, faz isso em um [teste por fatia](/conceitos/testes-por-fatias-no-spring).

## E os serviços dos outros?

Use o [WireMock](/conceitos/wiremock) com respostas **copiadas** das verdadeiras. Teste também o que ninguém lembra: demora, corpo vazio, 500, um campo a mais.

- [ ] O repositório é testado no mesmo banco da produção
- [ ] O dublê passa no mesmo contrato
- [ ] Existe uma ida e volta com dados difíceis
- [ ] Os testes de web conferem tradução, e não regra

> [!nao] H2 no lugar do PostgreSQL
>
> É rápido e é **outro** sapato. `on conflict`, tipos e travas funcionam de outro jeito. Com contêineres, não há mais motivo.

> [!atencao] Testes que dependem um do outro
>
> Cada teste cria os seus dados, com um número novo. Se um conta com o que o anterior deixou, a ordem muda e tudo cai.
