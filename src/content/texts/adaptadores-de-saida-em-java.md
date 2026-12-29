> [!definicao]
>
> Um **adaptador de saída** cumpre uma porta pedida pelas regras, usando uma tecnologia: grava no banco, chama outro serviço, manda uma mensagem. Ele conhece os dois lados e **traduz**.

> [!analogia] Os pedais do carro
>
> Você pisa no acelerador, e o carro anda. Embaixo do capô pode haver gasolina, álcool ou bateria. São máquinas **completamente** diferentes, e o pé não sabe. O pedal é a porta. O motor é o adaptador. Se, para dirigir um carro elétrico, você precisasse de um pedal com outro formato e mais dois botões, o fabricante teria deixado o motor subir até a cabine.

```animacao
pedais-do-carro-java
```

## O banco

```java src/main/java/cantina/adaptador/banco/PedidosNoPostgres.java
package cantina.adaptador.banco;

import cantina.aplicacao.Pedidos;
import cantina.dominio.*;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class PedidosNoPostgres implements Pedidos {
    private final JdbcClient banco;

    PedidosNoPostgres(JdbcClient banco) { this.banco = banco; }

    public int proximoNumero() {
        return banco.sql("select nextval('numero_do_pedido')").query(Integer.class).single();
    }

    public Optional<Pedido> comNumero(int numero) {
        var itens = banco.sql("select nome, quantidade, centavos from item where pedido = ? order by posicao").param(numero)
            .query((r, i) -> new Item(r.getString(1), r.getInt(2), new Dinheiro(r.getInt(3)))).list();
        return banco.sql("select cliente, situacao from pedido where numero = ?").param(numero)
            .query((r, i) -> new Pedido(numero, r.getString(1), itens, Pedido.Situacao.valueOf(r.getString(2)))).optional();
    }

    public void guardar(Pedido p) {
        banco.sql("""
            insert into pedido (numero, cliente, situacao) values (?, ?, ?)
            on conflict (numero) do update set situacao = excluded.situacao""")
            .params(p.numero(), p.cliente(), p.situacao().name()).update();
        banco.sql("delete from item where pedido = ?").param(p.numero()).update();
        int posicao = 0;
        for (var i : p.itens())
            banco.sql("insert into item (pedido, posicao, nome, quantidade, centavos) values (?, ?, ?, ?, ?)")
                .params(p.numero(), posicao++, i.nome(), i.quantidade(), i.preco().centavos()).update();
    }
}
```

O que há de bom nele:

- A classe **não é** `public`. Ninguém fora do pacote consegue usá-la direto. Todos passam pela porta
- O SQL está inteiro aqui. Se o banco mudar, este arquivo muda
- Ele usa o construtor de quatro partes de `Pedido`, feito para **devolver** um que já existia
- Não há regra. Ele não confere se pode fechar: grava o que recebeu

Usamos `JdbcClient`, e poderia ser JPA ou jOOQ. A porta nem ficaria sabendo.

## Outro motor, o mesmo pedal

O `Avisos` hoje só escreve no log. A cozinha ganhou uma tela, com uma API:

```java src/main/java/cantina/adaptador/http/AvisosPelaTela.java
package cantina.adaptador.http;

import cantina.aplicacao.Avisos;
import java.time.Duration;
import java.util.Map;
import org.slf4j.*;
import org.springframework.boot.http.client.*;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;
import org.springframework.web.client.*;

@Component
@Primary
class AvisosPelaTela implements Avisos {
    private static final Logger log = LoggerFactory.getLogger(AvisosPelaTela.class);
    private final RestClient tela;

    AvisosPelaTela(RestClient.Builder construtor) {
        var limites = HttpClientSettings.defaults().withTimeouts(Duration.ofSeconds(1), Duration.ofSeconds(2));
        this.tela = construtor.baseUrl("http://localhost:9090")
            .requestFactory(ClientHttpRequestFactoryBuilder.detect().build(limites)).build();
    }

    public void cozinha(String texto) {
        try { tela.post().uri("/avisos").body(Map.of("mensagem", texto)).retrieve().toBodilessEntity(); }
        catch (RestClientException e) { log.warn("a tela da cozinha não respondeu; ficou sem aviso: {}", texto); }
    }
}
```

```text saída
resposta: {"numero":1,"total":"R$ 16,00"}
tela recebeu: {"mensagem":"preparar o pedido 1, de Bia"}
--- com a tela desligada
resposta: {"numero":2,"total":"R$ 12,50"}
WARN AvisosPelaTela : a tela da cozinha não respondeu; ficou sem aviso: preparar o pedido 2, de Rui
```

O tempo limite, o endereço, o JSON e a decisão “se não der, registra e segue” ficaram **aqui**. O caso de uso continua com `avisos.cozinha(...)`.

## Uma decisão escondida

“Se a tela cair, o pedido fecha mesmo assim” é técnica ou é da cantina? É da **cantina**. Pergunte à Lia. Se ela disser “sem aviso, não fecha”, o adaptador deve **lançar**, e o caso de uso decide. Engolir um erro em silêncio é uma escolha de negócio disfarçada.

Para nunca perder o aviso, e sem travar o pedido, há o [outbox](/conceitos/outbox-no-spring): a mensagem é gravada junto com o pedido e enviada depois.

- [ ] A classe não é pública
- [ ] Toda chamada de rede tem tempo limite
- [ ] Nenhum tipo da biblioteca sai pela porta
- [ ] O que fazer na falha foi combinado com quem entende do negócio

> [!nao] Um de mentira já é um adaptador
>
> O `PedidosEmMemoria` cumpre a mesma porta. Ele serve para testes, e também para mostrar o sistema a alguém antes de existir um banco.

> [!atencao] Regra no SQL
>
> `update pedido set situacao = 'FECHADO' where numero = ? and total > 0` parece esperto. A regra “sem itens não fecha” foi morar no banco, e o domínio nem sabe.
