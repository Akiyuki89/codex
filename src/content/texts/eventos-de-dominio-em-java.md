> [!definicao]
>
> Um **evento de domínio** é o registro de algo que **aconteceu** e importa para o negócio: `PedidoFechado`, `EstoqueAcabou`. Ele é criado pelo próprio domínio, e quem quiser reage.

> [!analogia] O jornal de ontem
>
> “Time da cidade vence por dois a zero.” Já foi. Ninguém escreve ao jornal pedindo para **recusar** o resultado. O padeiro lê e faz mais pão, porque vai ter festa. A prefeitura fecha a rua. O jornal não telefonou para o padeiro nem sabe que ele existe. Só contou o que houve, com data, e cada leitor decidiu o que fazer.

```animacao
jornal-de-ontem-java
```

## Sem evento

```java
void executar(int numero) {
    pedido.fechar();
    pontos.somar(...);
    estoque.baixar(...);
    relatorio.anotar(...);     // e o próximo pedido da Lia entra aqui também
}
```

Cada novidade reabre o caso de uso de fechar, e uma falha nos pontos impede o fechamento.

## O agregado conta

```java Eventos.java
sealed interface Evento { }
record PedidoFechado(int numero, String cliente, int total) implements Evento { }
record ItemRecusado(int numero, String item) implements Evento { }

static class Pedido {
    private final int numero;
    private final String cliente;
    private int total;
    private final List<Evento> aconteceu = new ArrayList<>();

    Pedido(int numero, String cliente) { this.numero = numero; this.cliente = cliente; }

    void adicionar(String item, int centavos) {
        if (centavos == 0) { aconteceu.add(new ItemRecusado(numero, item)); return; }
        total += centavos;
    }

    void fechar() { aconteceu.add(new PedidoFechado(numero, cliente, total)); }

    List<Evento> colher() {                       // entrega e esvazia
        var saiu = List.copyOf(aconteceu);
        aconteceu.clear();
        return saiu;
    }
}

void main() {
    var pontos = new TreeMap<String, Integer>();
    List<Consumer<Evento>> ouvintes = List.of(
        e -> { if (e instanceof PedidoFechado(var n, var quem, var total)) pontos.merge(quem, total / 1000, Integer::sum); },
        e -> IO.println("jornal: " + e));

    var p = new Pedido(41, "Bia");
    p.adicionar("guardanapo", 0);
    p.adicionar("festa", 12_000);
    p.fechar();

    IO.println("(aqui, o pedido é gravado)");
    for (var evento : p.colher()) ouvintes.forEach(o -> o.accept(evento));
    IO.println("pontos: " + pontos + ", sobraram " + p.colher().size() + " eventos");
}
```

Rodando com `java Eventos.java`:

```text saída
(aqui, o pedido é gravado)
jornal: ItemRecusado[numero=41, item=guardanapo]
jornal: PedidoFechado[numero=41, cliente=Bia, total=12000]
pontos: {Bia=12}, sobraram 0 eventos
```

Olhe a **ordem**. O pedido só *anotou* o que houve. A notícia saiu **depois** de gravar. Se a gravação falhasse, não haveria notícia falsa.

## Quem publica

| Passo | Quem |
| --- | --- |
| Anotar o fato | O agregado |
| Gravar | O repositório |
| Publicar | A aplicação, ou o próprio Spring Data |

O Spring Data faz os dois últimos: se a entidade estende `AbstractAggregateRoot` e chama `registerEvent(...)`, o `save` publica. É prático, e põe o Spring no domínio. A lista feita à mão, como acima, tem dez linhas.

Quem ouve usa [`@TransactionalEventListener`](/conceitos/eventos-no-spring), que espera o `commit`.

## O que pôr dentro

```java
public record PedidoFechado(int numero, int clienteId, Dinheiro total, Instant quando) { }
```

- **Passado** no nome: `PedidoFechado`, e não `FecharPedido`
- **O essencial:** números, valores e a hora. Não o objeto inteiro
- **Imutável:** fatos não mudam. Um `record` serve bem

## De dentro ou de fora?

| | Evento de domínio | Evento de integração |
| --- | --- | --- |
| Quem ouve | O mesmo sistema | Outros sistemas |
| Pode mudar | Quando quiser | Com muito cuidado |
| Vai por | Memória | Kafka, RabbitMQ |
| Se perder | O programa caiu junto | Precisa do [outbox](/conceitos/outbox-no-spring) |

Não publique o de dentro direto para fora. Traduza. Assim, mudar uma classe sua não quebra a empresa vizinha.

- [ ] O nome está no passado, com palavras da cantina
- [ ] Ele só sai depois de gravar
- [ ] Quem cria não conhece quem ouve
- [ ] Ouvir duas vezes não faz mal

> [!nao] Bom para descobrir
>
> Junte as pessoas, uma parede e papéis coloridos, e escrevam só **o que acontece**, no passado, em ordem. Chama-se *event storming*. Em uma tarde, aparecem os contextos e as dúvidas.

> [!atencao] Evento para tudo
>
> `NomeAlterado`, `CampoXMudou`: se ninguém no negócio diria aquilo em voz alta, é detalhe. E, se quem chama precisa da resposta, é uma chamada comum.
