> [!definicao]
>
> Um **Adapter** (adaptador) faz uma classe com uma cara servir onde se esperava **outra**. Um **Facade** (fachada) oferece uma entrada **simples** para um conjunto complicado.

> [!analogia] O adaptador de viagem
>
> Você chega a outro país com o carregador, e o plugue **não entra**. Ninguém troca a parede do hotel nem corta o fio: compra um adaptador. De um lado, o formato deles. Do outro, o seu. Já a recepção do hotel é a **fachada**: você diz “quero jantar no quarto”, e não precisa conhecer a cozinha, o elevador de serviço nem o garçom.

```animacao
adaptador-de-viagem-java
```

## O plugue que não entra

A cantina espera isto:

```java
interface Pagamentos { Recibo cobrar(int centavos, String cartao); }
```

A biblioteca da empresa de cartões oferece outra coisa: valor em texto, com ponto, e um **código** no lugar de um erro. Você não pode mudar nenhuma das duas. Escreva a peça do meio:

```java Adaptar.java
// ---- da empresa, não dá para mexer ----
class PayGatewayV3 {
    Map<String, String> executeTransaction(String amount, String currency, String pan) {
        return pan.endsWith("0000") ? Map.of("rc", "51") : Map.of("rc", "00", "tid", "T-" + amount.replace(".", ""));
    }
}

// ---- nossos ----
record Recibo(String numero, int centavos) { }
class PagamentoRecusado extends RuntimeException { PagamentoRecusado(String m) { super(m); } }
interface Pagamentos { Recibo cobrar(int centavos, String cartao); }

// ---- o adaptador ----
class PagamentosPelaPay implements Pagamentos {
    private final PayGatewayV3 pay = new PayGatewayV3();

    public Recibo cobrar(int centavos, String cartao) {
        String valor = java.math.BigDecimal.valueOf(centavos, 2).toPlainString();
        var r = pay.executeTransaction(valor, "BRL", cartao);
        return switch (r.get("rc")) {
            case "00" -> new Recibo(r.get("tid"), centavos);
            case "51" -> throw new PagamentoRecusado("saldo insuficiente");
            default   -> throw new IllegalStateException("resposta desconhecida: " + r.get("rc"));
        };
    }
}

void main() {
    Pagamentos p = new PagamentosPelaPay();
    IO.println(p.cobrar(2850, "4111-1111"));
    try { p.cobrar(2850, "4111-0000"); }
    catch (PagamentoRecusado e) { IO.println("recusado: " + e.getMessage()); }
}
```

Rodando com `java Adaptar.java`:

```text saída
Recibo[numero=T-2850, centavos=2850]
recusado: saldo insuficiente
```

O `"51"`, o `"rc"` e o valor em texto **morrem ali**. O resto do sistema fala de `Recibo` e de `PagamentoRecusado`. Trocar de empresa é escrever outro adaptador, e apagar este.

Repare que os **erros** também foram traduzidos. É a parte que mais se esquece, e por onde o estranho vaza.

## A recepção

```java
class FecharConta {                         // a fachada
    private final Pagamentos pagamentos;
    private final Estoque estoque;
    private final Notas notas;
    private final Avisos avisos;

    Recibo fechar(Pedido pedido, String cartao) {
        var recibo = pagamentos.cobrar(pedido.total(), cartao);
        estoque.baixar(pedido.itens());
        notas.emitir(pedido, recibo);
        avisos.avisar("cozinha", "pedido " + pedido.numero());
        return recibo;
    }
}
```

Quem usa faz **uma** chamada. Sem ela, a tela, o aplicativo e o totem repetiriam os quatro passos, e um deles esqueceria a nota.

Você já usa fachadas prontas: `Files.readString` esconde meia dúzia de objetos, e o nome **SLF4J** quer dizer “fachada simples de log”.

## Os parentes

| Padrão | Muda a cara? | Para quê |
| --- | --- | --- |
| Adapter | Sim, para outra que já existe | Encaixar |
| Facade | Sim, para uma mais simples | Esconder a confusão |
| Decorator | Não | Acrescentar |
| Proxy | Não | Controlar |

- [ ] Nenhum tipo do fornecedor aparece fora do adaptador
- [ ] Os erros dele viram os meus
- [ ] Resposta desconhecida falha, e não passa calada
- [ ] A fachada só organiza, e as regras moram nas peças

> [!nao] Teste do adaptador
>
> Aqui o dublê ajuda pouco: o que você quer saber é se entendeu **a empresa**. Use o ambiente de testes dela ou o [WireMock](/conceitos/wiremock), com respostas copiadas da documentação.

> [!atencao] Fachada que engorda
>
> Ela começa com `fechar` e, um ano depois, tem quarenta métodos. Aí virou uma [classe com muitos chefes](/conceitos/responsabilidade-unica-em-java). Faça uma por assunto.
