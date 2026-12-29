> [!definicao]
>
> Cada **camada** tem o seu tipo de teste. As de dentro, em milésimos de segundo. As de fora sobem banco e fila, demoram mais, e por isso são poucas.

> [!analogia] O carro antes de ir à rua
>
> O freio é testado sozinho, na bancada, **milhares** de vezes. O cinto, também. É barato e rápido. Depois, **poucas** vezes, batem um carro inteiro na parede, com um boneco dentro. Só a bancada não mostraria que o cinto solta quando o banco dobra. Só a batida custaria um carro por parafuso.

```animacao
batida-com-boneco-java
```

## O que cada um testa

| Teste | Quantos | Sobe o quê | Pergunta |
| --- | --- | --- | --- |
| `PedidoTest` | 3 | Nada | A regra está certa? |
| `ComprarTest` | 6 | Nada | Os passos estão na ordem certa? |
| `ArquiteturaTest` | 2 | Nada | Alguém furou a parede entre as camadas? |
| `LojaControllerTest` | 4 | Só a web | Quem entra? Que código volta? |
| `LojaTest` | 3 | Tudo, com PostgreSQL e RabbitMQ | Funciona junto, e com muita gente? |

```text saída
Running loja.LojaTest
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- in loja.LojaTest
Running loja.dominio.PedidoTest
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- in loja.dominio.PedidoTest
Running loja.aplicacao.ComprarTest
Tests run: 6, Failures: 0, Errors: 0, Skipped: 0 -- in loja.aplicacao.ComprarTest
Running loja.adaptador.web.LojaControllerTest
Tests run: 4, Failures: 0, Errors: 0, Skipped: 0 -- in loja.adaptador.web.LojaControllerTest
Running loja.ArquiteturaTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 -- in loja.ArquiteturaTest
Tests run: 18, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

## A loja de mentira

Os casos de uso só conhecem interfaces. Uma classe em memória cumpre todas:

```java src/test/java/loja/aplicacao/LojaDeMentira.java
package loja.aplicacao;

import java.time.Clock;
import java.util.*;
import java.util.function.Supplier;
import loja.dominio.*;

/** As portas de saída, em memória. É tudo o que os casos de uso precisam para rodar. */
class LojaDeMentira implements Catalogo, Estoque, Pedidos, Avisos, MeioDePagamento, TudoOuNada {
    final Map<String, Integer> estoque = new HashMap<>(Map.of("bolo", 3));
    final Map<String, Pedido> porChave = new LinkedHashMap<>();
    final List<UUID> avisos = new ArrayList<>();
    final List<UUID> cobrancas = new ArrayList<>();
    boolean cartaoTemLimite = true;

    final FazerPedido fazerPedido = new FazerPedido(this, this, this, this, this, Clock.systemUTC());
    final CobrarPedido cobrarPedido = new CobrarPedido(this, this, this, this);

    @Override public List<Produto> todos() {
        return List.of(new Produto("bolo", "Bolo", new Dinheiro(8990), estoque.get("bolo")));
    }
    @Override public boolean retirar(String p, int q) {
        if (estoque.get(p) < q) return false;
        estoque.merge(p, -q, Integer::sum);
        return true;
    }
    @Override public void devolver(String p, int q) { estoque.merge(p, q, Integer::sum); }
    @Override public boolean guardar(Pedido p, String chave) { return porChave.putIfAbsent(p.cliente() + chave, p) == null; }
    @Override public Optional<Pedido> porChave(String c, String chave) { return Optional.ofNullable(porChave.get(c + chave)); }
    @Override public Optional<Pedido> porId(UUID id) { return porChave.values().stream().filter(p -> p.id().equals(id)).findFirst(); }
    @Override public List<Pedido> doCliente(String c, int n) { return porChave.values().stream().filter(p -> p.eDe(c)).toList(); }
    @Override public boolean concluir(Pedido p) { return true; }
    @Override public void pedidoFeito(UUID pedido) { avisos.add(pedido); }
    @Override public boolean cobrar(UUID pedido, Dinheiro total) { cobrancas.add(pedido); return cartaoTemLimite; }
    @Override public <T> T fazer(Supplier<T> trabalho) { return trabalho.get(); }
}
```

E os testes ficam curtos, quase em português:

```java src/test/java/loja/aplicacao/ComprarTest.java
package loja.aplicacao;

import static org.assertj.core.api.Assertions.*;

import java.util.Map;
import loja.aplicacao.FazerPedido.Compra;
import loja.dominio.*;
import org.junit.jupiter.api.Test;

class ComprarTest {
    private final LojaDeMentira loja = new LojaDeMentira();

    private Pedido comprar(String chave, int bolos) {
        return loja.fazerPedido.fazer(new Compra("bia", chave, Map.of("bolo", bolos)));
    }

    @Test void tira_do_estoque_e_avisa_a_cobranca() {
        var pedido = comprar("a", 2);
        assertThat(loja.estoque).containsEntry("bolo", 1);
        assertThat(loja.avisos).containsExactly(pedido.id());
    }
    @Test void repetir_a_chave_devolve_o_mesmo_pedido() {
        assertThat(comprar("a", 2)).isSameAs(comprar("a", 2));
        assertThat(loja.estoque).containsEntry("bolo", 1);
    }
    @Test void a_mesma_chave_nao_serve_para_outra_compra() {
        comprar("a", 2);
        assertThatThrownBy(() -> comprar("a", 1)).isInstanceOf(RegraQuebrada.class);
    }
    @Test void acabou_o_bolo() {
        assertThatThrownBy(() -> comprar("a", 4)).isInstanceOf(SemEstoque.class).hasMessage("acabou: Bolo");
    }
    @Test void cartao_recusado_devolve_o_bolo() {
        var pedido = comprar("a", 2);
        loja.cartaoTemLimite = false;
        assertThat(loja.cobrarPedido.cobrar(pedido.id())).get().extracting(Pedido::situacao).isEqualTo(Situacao.RECUSADO);
        assertThat(loja.estoque).containsEntry("bolo", 3);
    }
    @Test void mensagem_repetida_nao_cobra_de_novo() {
        var pedido = comprar("a", 1);
        loja.cobrarPedido.cobrar(pedido.id());
        assertThat(loja.cobrarPedido.cobrar(pedido.id())).isEmpty();
        assertThat(loja.cobrancas).hasSize(1);
    }
}
```

## A parede entre as camadas

```java src/test/java/loja/ArquiteturaTest.java
package loja;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.*;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.*;
import com.tngtech.archunit.lang.ArchRule;

@AnalyzeClasses(packages = "loja", importOptions = ImportOption.DoNotIncludeTests.class)
class ArquiteturaTest {
    @ArchTest static final ArchRule o_miolo_nao_conhece_ninguem = classes()
        .that().resideInAnyPackage("loja.dominio..", "loja.aplicacao..")
        .should().onlyDependOnClassesThat().resideInAnyPackage("loja.dominio..", "loja.aplicacao..", "java..");

    @ArchTest static final ArchRule as_setas_apontam_para_dentro = layeredArchitecture().consideringOnlyDependenciesInLayers()
        .layer("dominio").definedBy("loja.dominio..")
        .layer("aplicacao").definedBy("loja.aplicacao..")
        .layer("adaptador").definedBy("loja.adaptador..")
        .layer("config").definedBy("loja.config..")
        .whereLayer("config").mayNotBeAccessedByAnyLayer()
        .whereLayer("adaptador").mayOnlyBeAccessedByLayers("config")
        .whereLayer("aplicacao").mayOnlyBeAccessedByLayers("adaptador", "config");
}
```

O primeiro teste diz: domínio e aplicação só podem usar **Java**. Se alguém puser um `@Service` ali na pressa, o build para.

## A loja inteira

O Testcontainers abre um PostgreSQL e um RabbitMQ só para o teste, e `@ServiceConnection` entrega os endereços ao Spring:

```java src/test/java/loja/Conteineres.java
package loja;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.rabbitmq.RabbitMQContainer;

@TestConfiguration(proxyBeanMethods = false)
public class Conteineres {
    @Bean @ServiceConnection
    PostgreSQLContainer postgres() { return new PostgreSQLContainer("postgres:17-alpine"); }

    @Bean @ServiceConnection
    RabbitMQContainer rabbit() { return new RabbitMQContainer("rabbitmq:4-management-alpine"); }
}
```

```java src/test/java/loja/LojaTest.java
package loja;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import loja.aplicacao.*;
import loja.aplicacao.FazerPedido.Compra;
import loja.dominio.*;
import org.junit.jupiter.api.*;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.*;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

/** A loja inteira, com banco e fila de verdade em contêineres. */
@SpringBootTest
@Import(Conteineres.class)
class LojaTest {
    static final Map<String, Integer> cobrancas = new ConcurrentHashMap<>();   // quantas vezes cada pedido foi cobrado
    static volatile int codigo = 200;
    static HttpServer maquininha;

    @DynamicPropertySource static void ligar(DynamicPropertyRegistry p) throws Exception {
        maquininha = HttpServer.create(new InetSocketAddress(0), 0);
        maquininha.createContext("/cobrancas", t -> {
            cobrancas.merge(t.getRequestHeaders().getFirst("Idempotency-Key"), 1, Integer::sum);
            byte[] b = "{\"aprovado\":true}".getBytes();
            t.getResponseHeaders().set("Content-Type", "application/json");
            t.sendResponseHeaders(codigo, b.length);
            t.getResponseBody().write(b);
            t.close();
        });
        maquininha.start();
        p.add("loja.maquininha.url", () -> "http://localhost:" + maquininha.getAddress().getPort());
    }
    @AfterAll static void desligar() { maquininha.stop(0); }

    @MockitoBean JwtDecoder decoder;
    @Autowired JdbcClient banco;
    @Autowired Catalogo catalogo;
    @Autowired FazerPedido fazerPedido;
    @Autowired VerPedidos verPedidos;
    @Autowired RabbitTemplate fila;
    String bolo;

    @BeforeEach void arrumar() {
        bolo = "bolo-" + UUID.randomUUID();                    // cada teste vende o seu, e não atrapalha o outro
        banco.sql("insert into produto values (?, 'Bolo', 8990, 100)").param(bolo).update();
        await().until(() -> catalogo.todos().stream().anyMatch(p -> p.codigo().equals(bolo)));
        codigo = 200;
    }
    private Pedido comprar(String quem) { return fazerPedido.fazer(new Compra(quem, "compra-0001", Map.of(bolo, 1))); }
    private long contar(String sql) { return banco.sql(sql).param(bolo).query(Long.class).single(); }

    @Test void trezentas_pessoas_e_cem_bolos() throws Exception {
        var venderam = new AtomicInteger();
        var acabou = new AtomicInteger();
        try (var gente = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 300; i++) {
                String quem = "cliente-" + i;
                gente.submit(() -> {
                    try { comprar(quem); venderam.incrementAndGet(); }
                    catch (SemEstoque e) { acabou.incrementAndGet(); }
                });
            }
        }
        assertThat(venderam).hasValue(100);
        assertThat(acabou).hasValue(200);
        assertThat(contar("select estoque from produto where codigo = ?")).isZero();
        assertThat(contar("select count(*) from item_do_pedido where produto = ?")).isEqualTo(100);
    }

    @Test void o_pedido_acaba_pago_e_a_repeticao_nao_cobra_outra_vez() {
        var pedido = comprar("bia");
        await().atMost(Duration.ofSeconds(10)).untilAsserted(() ->
            assertThat(verPedidos.um(pedido.id(), "bia").situacao()).isEqualTo(Situacao.PAGO));
        fila.convertAndSend("loja.cobranca", pedido.id().toString());
        fila.convertAndSend("loja.cobranca", pedido.id().toString());
        await().during(Duration.ofMillis(500)).until(() -> cobrancas.get(pedido.id().toString()) == 1);
    }

    @Test void maquininha_fora_do_ar_manda_para_a_fila_de_erros() {
        codigo = 503;
        var pedido = comprar("rui");
        await().atMost(Duration.ofSeconds(20)).until(() ->
            fila.receiveAndConvert("loja.cobranca.erros", 1_000) instanceof String id && id.equals(pedido.id().toString()));
        assertThat(cobrancas).containsEntry(pedido.id().toString(), 4);        // a primeira e mais três
        assertThat(verPedidos.um(pedido.id(), "rui").aguardando()).isTrue();   // nada se perdeu
    }
}
```

## O teste testa mesmo?

Um teste que nunca falhou não provou nada. Trocamos o `retirar` por “leia, confira, grave”, e o teste das 300 pessoas acusou: **300** vendas, com 100 bolos. Voltamos o código, e ele passou.

Houve também uma falha **nossa**. Na primeira versão, os três testes limpavam as tabelas entre um e outro. As mensagens do teste anterior ainda estavam na fila, procuravam pedidos que não existiam mais e caíam na fila de erros do teste seguinte. A solução foi cada um vender um bolo com **código próprio**, sem apagar nada.

- [ ] O teste do último bolo usa um banco de verdade
- [ ] Vi cada teste importante falhar uma vez
- [ ] Os testes passam em qualquer ordem

> [!nao] Precisa de Docker
>
> O Testcontainers abre contêineres na sua máquina. No GitHub Actions, o `ubuntu-latest` já vem com ele.

> [!atencao] Tudo com `@SpringBootTest`
>
> É tentador, porque testa “de verdade”. Com 200 deles, o build leva vinte minutos, e o time para de rodar.
