> [!definicao]
>
> O **caso de uso** é o roteiro de uma ação, do começo ao fim. As **portas** são interfaces: o que ele precisa que alguém de fora faça.

> [!analogia] O roteiro da festa surpresa
>
> 18h, chegam os convidados; 18h20, apagam as luzes; 18h30, a Bia entra. O roteiro diz **a ordem** e **de quem precisa**: alguém traz o bolo, alguém distrai a Bia. Não importa quem. E é tudo ou nada: se o bolo não veio, ou se ela descobriu antes, não há meia surpresa. Desmarca-se tudo.

```animacao
festa-surpresa-java
```

## As portas

```java
package loja.aplicacao;

public interface Estoque {
    /** Tira se houver o bastante. Devolve falso, sem mexer em nada, se não houver. */
    boolean retirar(String produto, int quantidade);
    void devolver(String produto, int quantidade);
}
```

```java
package loja.aplicacao;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import loja.dominio.Pedido;

public interface Pedidos {
    /** Guarda o pedido novo. Devolve falso se este cliente já usou esta chave. */
    boolean guardar(Pedido pedido, String chave);
    Optional<Pedido> porChave(String cliente, String chave);
    Optional<Pedido> porId(UUID id);
    List<Pedido> doCliente(String cliente, int quantos);
    /** Grava a nova situação só se o pedido ainda aguardava. Devolve falso se alguém chegou antes. */
    boolean concluir(Pedido pedido);
}
```

```java
package loja.aplicacao;

import java.util.UUID;
import loja.dominio.Dinheiro;

public interface MeioDePagamento {
    /** Cobrar duas vezes o mesmo pedido tem de cobrar uma só. */
    boolean cobrar(UUID pedido, Dinheiro total);
}
```

As outras três têm um método cada uma: `Catalogo.todos()`, `Avisos.pedidoFeito(id)` e `TudoOuNada.fazer(...)`.

Leia os comentários. A assinatura não conta que cobrar duas vezes tem de cobrar **uma só**. Quem escrever outro adaptador precisa saber, e é ali que vai olhar.

## Fazer o pedido

```java src/main/java/loja/aplicacao/FazerPedido.java
package loja.aplicacao;

import java.time.Clock;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;
import loja.dominio.*;

public class FazerPedido {
    public record Compra(String cliente, String chave, Map<String, Integer> itens) { }

    private final Catalogo catalogo;
    private final Estoque estoque;
    private final Pedidos pedidos;
    private final Avisos avisos;
    private final TudoOuNada tudoOuNada;
    private final Clock relogio;

    public FazerPedido(Catalogo catalogo, Estoque estoque, Pedidos pedidos, Avisos avisos,
                       TudoOuNada tudoOuNada, Clock relogio) {
        this.catalogo = catalogo;
        this.estoque = estoque;
        this.pedidos = pedidos;
        this.avisos = avisos;
        this.tudoOuNada = tudoOuNada;
        this.relogio = relogio;
    }

    public Pedido fazer(Compra compra) {
        var novo = Pedido.novo(UUID.randomUUID(), compra.cliente(), montarItens(compra), relogio.instant());

        return tudoOuNada.fazer(() -> {
            if (!pedidos.guardar(novo, compra.chave())) return oMesmoDeAntes(novo, compra);
            avisos.pedidoFeito(novo.id());
            for (var item : novo.itens())                      // por último, e sempre na mesma ordem
                if (!estoque.retirar(item.produto(), item.quantidade())) throw new SemEstoque(item.nome());
            return novo;
        });
    }

    private List<ItemDoPedido> montarItens(Compra compra) {
        Map<String, Produto> prateleira = catalogo.todos().stream()
            .collect(Collectors.toMap(Produto::codigo, Function.identity()));
        return new TreeMap<>(compra.itens()).entrySet().stream().map(e -> {
            var produto = prateleira.get(e.getKey());
            if (produto == null) throw new NaoEncontrado("produto " + e.getKey());
            return new ItemDoPedido(produto.codigo(), produto.nome(), produto.preco(), e.getValue());
        }).toList();
    }

    private Pedido oMesmoDeAntes(Pedido novo, Compra compra) {
        var antigo = pedidos.porChave(compra.cliente(), compra.chave()).orElseThrow();
        if (!quantidades(antigo).equals(quantidades(novo)))
            throw new RegraQuebrada("esta chave já foi usada em outra compra");
        return antigo;
    }

    private static Map<String, Integer> quantidades(Pedido p) {
        return p.itens().stream().collect(Collectors.toMap(ItemDoPedido::produto, ItemDoPedido::quantidade));
    }
}
```

## Por que nesta ordem

| Passo | Motivo |
| --- | --- |
| Ler os preços **antes** da transação | Nada fica trancado enquanto se monta o pedido |
| Guardar o pedido **primeiro** | A chave repetida é barrada antes de mexer no estoque |
| Gravar o aviso | Vai junto com o pedido, ou nenhum dos dois vai |
| Tirar do estoque **por último** | A linha do bolo, que todos disputam, fica presa pelo menor tempo |
| Itens em ordem alfabética | Dois pedidos com bolo e suco não se trancam um ao outro |

Acabou o bolo? O caso de uso lança `SemEstoque`, a transação é desfeita, e pedido e aviso **somem juntos**. Ninguém precisa apagar nada à mão.

A última linha da tabela evita um [impasse](/conceitos/impasse-em-java): se um pedido pega o bolo e espera o suco, e o outro pega o suco e espera o bolo, os dois param.

## Cobrar o pedido

```java src/main/java/loja/aplicacao/CobrarPedido.java
package loja.aplicacao;

import java.util.Optional;
import java.util.UUID;
import loja.dominio.Pedido;

public class CobrarPedido {
    private final Pedidos pedidos;
    private final Estoque estoque;
    private final MeioDePagamento pagamento;
    private final TudoOuNada tudoOuNada;

    public CobrarPedido(Pedidos pedidos, Estoque estoque, MeioDePagamento pagamento, TudoOuNada tudoOuNada) {
        this.pedidos = pedidos;
        this.estoque = estoque;
        this.pagamento = pagamento;
        this.tudoOuNada = tudoOuNada;
    }

    /** Vazio quando não havia nada a fazer: a mensagem veio repetida. */
    public Optional<Pedido> cobrar(UUID id) {
        var pedido = pedidos.porId(id).orElseThrow(() -> new NaoEncontrado("pedido " + id));
        if (!pedido.aguardando()) return Optional.empty();

        boolean aprovado = pagamento.cobrar(id, pedido.total());        // fora da transação: demora

        return tudoOuNada.fazer(() -> {
            if (aprovado) pedido.pagar(); else pedido.recusar();
            if (!pedidos.concluir(pedido)) return Optional.empty();     // outro chegou antes
            if (!aprovado) pedido.itens().forEach(i -> estoque.devolver(i.produto(), i.quantidade()));
            return Optional.of(pedido);
        });
    }
}
```

A maquininha é chamada **entre** a leitura e a transação. Se ficasse dentro, cada cobrança seguraria uma conexão do banco enquanto o cartão pensa. Com 10 conexões e 3 segundos de espera, a loja inteira pararia.

Isso abre uma brecha: e se dois leitores da fila cobrarem o mesmo pedido ao mesmo tempo? Há duas defesas:

1. A maquininha recebe o **número do pedido** como chave, e não cobra outra vez
2. `concluir` só grava se o pedido **ainda** aguardava. O segundo recebe `false` e sai sem devolver bolo

## A porta que parece exagero

`TudoOuNada` tem uma linha, e existe por um motivo: o caso de uso **decide** o tamanho da transação, e não sabe quem a faz. No teste, ela só chama a função. Em produção, é o `TransactionTemplate` do Spring.

- [ ] Aponto onde a transação começa e onde acaba
- [ ] Nenhuma chamada pela rede dentro dela
- [ ] Cada porta tem o nome do que se quer

> [!nao] E o `@Transactional`?
>
> Resolveria, com um `import` do Spring no miolo. Muita equipe aceita essa troca, e está tudo bem. Aqui a chamada à maquininha fica no meio do caminho, e ver o começo e o fim da transação ajuda.

> [!atencao] Porta com jeito de banco
>
> Se a interface tem `flush()` ou `findAllBySituacaoIn(...)`, o banco vazou para dentro. A porta diz “guarde este pedido”.
