> [!definicao]
>
> Um **adaptador de entrada** recebe um pedido do mundo em um formato (HTTP, mensagem, comando), **traduz** para o caso de uso, chama e traduz a resposta.

> [!analogia] Três jeitos de chamar o táxi
>
> Um acena na calçada. Outro liga para a central. A Bia usa o aplicativo. São três **conversas** bem diferentes, com gestos, telefone e tela. E a **corrida** é a mesma: o mesmo carro, o mesmo caminho, a mesma tarifa. Se a tarifa mudasse conforme o jeito de chamar, alguém teria posto a regra no lugar errado.

```animacao
jeitos-de-chamar-o-taxi-java
```

## Pela web

```java src/main/java/cantina/adaptador/web/PedidoController.java
package cantina.adaptador.web;

import cantina.aplicacao.*;
import cantina.dominio.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/pedidos")
class PedidoController {
    record ItemPedido(@NotBlank String nome, @Min(1) int quantidade, @PositiveOrZero int centavos) { }
    record NovoPedido(@NotBlank String cliente, @NotEmpty List<@Valid ItemPedido> itens) { }
    record Aberto(int numero) { }
    record Fechado(int numero, String total) { }

    private final AbrirPedido abrir;
    private final FecharPedido fechar;

    PedidoController(AbrirPedido abrir, FecharPedido fechar) { this.abrir = abrir; this.fechar = fechar; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Aberto abrir(@Valid @RequestBody NovoPedido novo) {
        var itens = novo.itens().stream().map(i -> new Item(i.nome(), i.quantidade(), new Dinheiro(i.centavos()))).toList();
        return new Aberto(abrir.executar(novo.cliente(), itens));
    }

    @PostMapping("/{numero}/fechamento")
    Fechado fechar(@PathVariable int numero) {
        var recibo = fechar.executar(numero);
        return new Fechado(recibo.numero(), recibo.total().toString());
    }
}
```

Olhe só para `fechar`: tira o número do endereço, chama, monta a resposta. Quem decide que é POST, que o caminho tem `/fechamento` e que o total sai como texto é **ele**. Quem decide se pode fechar, não.

Os `record` da API moram **aqui**. Eles descrevem o JSON, e o JSON é assunto da web.

## Pelo terminal

A Lia quer fechar um pedido por comando, à noite:

```java src/main/java/cantina/adaptador/terminal/FecharPeloTerminal.java
package cantina.adaptador.terminal;

import cantina.aplicacao.FecharPedido;
import org.springframework.boot.*;
import org.springframework.stereotype.Component;

@Component
class FecharPeloTerminal implements ApplicationRunner {
    private final FecharPedido fechar;

    FecharPeloTerminal(FecharPedido fechar) { this.fechar = fechar; }

    public void run(ApplicationArguments args) {
        for (var n : args.getNonOptionArgs()) {
            try { System.out.println("terminal: " + fechar.executar(Integer.parseInt(n)).total()); }
            catch (RuntimeException e) { System.out.println("terminal: não deu. " + e.getMessage()); }
        }
    }
}
```

## Por uma mensagem

E o totem da entrada manda uma mensagem. Aqui usamos os eventos do Spring no lugar de uma fila de verdade. Com o [RabbitMQ](/conceitos/rabbitmq-com-spring), mudaria só a anotação:

```java src/main/java/cantina/adaptador/fila/FecharPorMensagem.java
package cantina.adaptador.fila;

import cantina.aplicacao.*;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
class FecharPorMensagem {
    public record PediramFechamento(int pedido) { }

    private final FecharPedido fechar;

    FecharPorMensagem(FecharPedido fechar) { this.fechar = fechar; }

    @EventListener                       // com RabbitMQ: @RabbitListener(queues = "fechamentos")
    void chegou(PediramFechamento m) {
        try { System.out.println("fila: " + fechar.executar(m.pedido()).total()); }
        catch (PedidoNaoEncontrado e) { System.out.println("fila: descartada. " + e.getMessage()); }
    }
}
```

## Os três ao mesmo tempo

```text saída
web: {"numero":1,"total":"R$ 16,00"}
terminal: R$ 5,40
terminal: não deu. o pedido 3 já foi fechado
fila: R$ 12,50
fila: descartada. não existe o pedido 99
INFO cozinha : preparar o pedido 3, de Eva
INFO cozinha : preparar o pedido 1, de Bia
INFO cozinha : preparar o pedido 2, de Rui
```

Três portas da rua, uma cozinha. `FecharPedido` não ganhou uma linha. E a segunda tentativa do terminal foi recusada pela **mesma** regra que protegeria a web.

## O que cada um decide

| Decisão | Web | Fila | Terminal |
| --- | --- | --- | --- |
| Não existe o pedido | 404 | Descarta e registra | Mostra a frase |
| Regra quebrada | 422 | Descarta, ou fila de erro | Mostra a frase |
| Banco fora do ar | 503 | **Devolve à fila** | Sai com erro |
| Quem está pedindo | Login | O remetente | Quem abriu o terminal |

Tratar erro é diferente em cada um, e é por isso que o caso de uso só **lança**, sem escolher.

- [ ] O adaptador não tem regra da cantina
- [ ] Os tipos do HTTP e da fila param nele
- [ ] Ele não fala direto com o banco
- [ ] Cada um sabe o que fazer com cada erro

> [!nao] O agendador também é um
>
> Um `@Scheduled` que toda noite fecha a conta do dia é um adaptador de entrada. Quem bate à porta é o relógio.

> [!atencao] Um chamando o outro
>
> O consumidor da fila não deve chamar a **própria** API por HTTP “para reaproveitar”. O que os dois têm em comum é o caso de uso. Chame-o.
