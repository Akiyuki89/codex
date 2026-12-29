> [!definicao]
>
> O **domínio** é a parte do código que fala a língua do negócio. Aqui moram as regras que valeriam até se a loja fosse um caderno.

> [!analogia] As regras do futebol
>
> A bola na mão é falta. Vale no estádio lotado e vale na rua, com dois chinelos fazendo o gol. A regra não fala do **gramado**. Se falasse, cada campo teria outro jogo. O domínio são as regras: banco, web e fila são o campo, e trocar de campo não muda o que é falta.

```animacao
regras-do-futebol-java
```

## Dinheiro

```java src/main/java/loja/dominio/Dinheiro.java
package loja.dominio;

public record Dinheiro(long centavos) {
    public Dinheiro {
        if (centavos < 0) throw new RegraQuebrada("dinheiro negativo não existe aqui");
    }
    public Dinheiro mais(Dinheiro outro) { return new Dinheiro(Math.addExact(centavos, outro.centavos)); }
    public Dinheiro vezes(int n) { return new Dinheiro(Math.multiplyExact(centavos, (long) n)); }
    @Override public String toString() { return "R$ %d,%02d".formatted(centavos / 100, centavos % 100); }
}
```

`addExact` e `multiplyExact` dão erro se a conta não couber, em vez de virar um número negativo em silêncio. E ninguém soma, por engano, centavos com quantidade: os tipos são diferentes.

## O item

```java src/main/java/loja/dominio/ItemDoPedido.java
package loja.dominio;

public record ItemDoPedido(String produto, String nome, Dinheiro preco, int quantidade) {
    public static final int LIMITE = 4;

    public ItemDoPedido {
        if (quantidade < 1 || quantidade > LIMITE)
            throw new RegraQuebrada("leve de 1 a " + LIMITE + " de cada produto");
    }
    public Dinheiro subtotal() { return preco.vezes(quantidade); }
}
```

Duas decisões aqui valem dinheiro:

- O limite de 4 está **no item**, e não na tela. Pela API, pelo celular ou por um teste, a regra é a mesma
- `nome` e `preco` são **copiados**. Se amanhã o bolo custar mais, o pedido de hoje continua com o preço de hoje

## O pedido

```java src/main/java/loja/dominio/Pedido.java
package loja.dominio;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class Pedido {
    private final UUID id;
    private final String cliente;
    private final List<ItemDoPedido> itens;
    private final Instant criadoEm;
    private Situacao situacao;

    /** Um pedido novo nasce sempre aguardando o pagamento. */
    public static Pedido novo(UUID id, String cliente, List<ItemDoPedido> itens, Instant agora) {
        return new Pedido(id, cliente, itens, agora, Situacao.AGUARDANDO_PAGAMENTO);
    }

    /** Usado só por quem lê do banco: não é um pedido novo. */
    public Pedido(UUID id, String cliente, List<ItemDoPedido> itens, Instant criadoEm, Situacao situacao) {
        if (itens.isEmpty()) throw new RegraQuebrada("o pedido está vazio");
        this.id = id;
        this.cliente = cliente;
        this.itens = List.copyOf(itens);
        this.criadoEm = criadoEm;
        this.situacao = situacao;
    }

    public void pagar()   { sairDaEspera(Situacao.PAGO); }
    public void recusar() { sairDaEspera(Situacao.RECUSADO); }

    private void sairDaEspera(Situacao nova) {
        if (!aguardando()) throw new RegraQuebrada("o pedido já está " + situacao);
        situacao = nova;
    }

    public Dinheiro total() {
        return itens.stream().map(ItemDoPedido::subtotal).reduce(new Dinheiro(0), Dinheiro::mais);
    }

    public boolean aguardando() { return situacao == Situacao.AGUARDANDO_PAGAMENTO; }
    public boolean eDe(String quem) { return cliente.equals(quem); }

    public UUID id() { return id; }
    public String cliente() { return cliente; }
    public List<ItemDoPedido> itens() { return itens; }
    public Instant criadoEm() { return criadoEm; }
    public Situacao situacao() { return situacao; }
}
```

Não existe `setSituacao`. Há `pagar()` e `recusar()`, e os dois passam pela mesma porta, que confere se o pedido ainda **aguardava**.

**As situações**

```fluxo
Aguardando pagamento
Pago, ou recusado
Fim: daqui não sai mais
```

## O estoque está no domínio?

O `Produto` sabe dizer se está esgotado:

```java src/main/java/loja/dominio/Produto.java
package loja.dominio;

public record Produto(String codigo, String nome, Dinheiro preco, int estoque) {
    public boolean esgotado() { return estoque <= 0; }
}
```

Ele não tem `retirar()`, e isso é de propósito. O caminho “de livro” seria ler o produto, descontar no objeto e salvar:

```java
var bolo = produtos.buscar("bolo-natal");     // duas pessoas leem: resta 1
bolo.retirar(1);                              // as duas acham que podem
produtos.salvar(bolo);                        // 131 bolos
```

Daria para trancar a linha antes de ler. Mas a pergunta “há o bastante?” precisa ser feita **no mesmo instante** do desconto, e quem consegue isso com menos espera é o banco. Então a regra virou uma **porta**: “retire, se houver”. O domínio diz o que quer, e o banco cumpre.

Reconhecer isso faz parte de modelar. Forçar tudo para dentro do objeto deixaria o desenho bonito e o estoque furado.

## Um palpite que virou teste

```java src/test/java/loja/dominio/PedidoTest.java
package loja.dominio;

import static org.assertj.core.api.Assertions.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class PedidoTest {
    private final ItemDoPedido doisBolos = new ItemDoPedido("bolo", "Bolo", new Dinheiro(8990), 2);

    private Pedido pedido() { return Pedido.novo(UUID.randomUUID(), "bia", List.of(doisBolos), Instant.EPOCH); }

    @Test void soma_os_itens() {
        assertThat(pedido().total()).hasToString("R$ 179,80");
    }
    @Test void nao_aceita_mais_que_o_limite() {
        assertThatThrownBy(() -> new ItemDoPedido("bolo", "Bolo", new Dinheiro(8990), 5))
            .isInstanceOf(RegraQuebrada.class).hasMessage("leve de 1 a 4 de cada produto");
    }
    @Test void pago_nao_pode_ser_recusado_depois() {
        var pedido = pedido();
        pedido.pagar();
        assertThatThrownBy(pedido::recusar).hasMessage("o pedido já está PAGO");
    }
}
```

Rodam em milésimos de segundo, sem Spring, sem banco e sem internet.

- [ ] Leio o domínio em voz alta e a Lia entende
- [ ] Não há como criar um pedido vazio ou com 5 bolos
- [ ] Nenhum `import` começa com `org.springframework`

> [!nao] Dois jeitos de nascer
>
> `Pedido.novo(...)` cria. O construtor **refaz** o que veio do banco, com a situação que estava lá. Sem essa diferença, ler um pedido pago o faria voltar a aguardar.

> [!atencao] Classe só com `get` e `set`
>
> As regras fogem para os serviços, cada um confere um pedaço, e um dia alguém recusa um pedido já pago.
