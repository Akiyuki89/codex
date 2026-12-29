> [!definicao]
>
> O princípio da **responsabilidade única** diz que uma classe deve ter **um só motivo para mudar**. Motivo, aqui, quer dizer **quem pede**: a contadora, a cozinha, a pessoa que cuida do banco.

> [!analogia] O funcionário faz-tudo
>
> O Rui cozinha, atende o caixa, conserta a pia e escreve os cartazes. É prático, até a segunda-feira em que a contadora pede uma coisa, a cozinha pede outra e a pia estoura. Todo pedido cai na **mesma pessoa**, e uma tarefa atrapalha a outra. E, quando o Rui tira férias, para tudo. O problema não é ele saber fazer muita coisa. É ter **quatro chefes**.

```animacao
funcionario-faz-tudo-java
```

## Quatro chefes

```java
class Pedido {
    int total()       { ... }   // a contadora pede mudanças aqui
    void salvar()     { ... }   // quem cuida do banco, aqui
    String recibo()   { ... }   // o balcão, aqui
    void avisar()     { ... }   // a cozinha, aqui
}
```

Para mudar uma palavra no recibo, você abre o arquivo que faz a conta do dinheiro. E, para testar a conta, precisa de um banco ligado.

## Cada um com o seu

```java Separado.java
record Item(String nome, int quantidade, int centavos) { }

record Pedido(int numero, List<Item> itens) {
    int total() { return itens.stream().mapToInt(i -> i.quantidade() * i.centavos()).sum(); }
}

class Recibo {
    String escrever(Pedido p) {
        var linhas = new StringBuilder("Pedido " + p.numero() + "\n");
        for (var i : p.itens()) linhas.append("  %dx %s%n".formatted(i.quantidade(), i.nome()));
        return linhas.append("  total: R$ %d,%02d".formatted(p.total() / 100, p.total() % 100)).toString();
    }
}

class Caderno {
    private final Map<Integer, Pedido> paginas = new HashMap<>();
    void guardar(Pedido p) { paginas.put(p.numero(), p); }
    int quantos() { return paginas.size(); }
}

void main() {
    var pedido = new Pedido(41, List.of(new Item("suco", 2, 800), new Item("bolo", 1, 1250)));
    var caderno = new Caderno();
    caderno.guardar(pedido);
    IO.println(new Recibo().escrever(pedido));
    IO.println("guardados: " + caderno.quantos());
}
```

Rodando com `java Separado.java`:

```text saída
Pedido 41
  2x suco
  1x bolo
  total: R$ 28,50
guardados: 1
```

O `Pedido` ficou com a **conta**, porque ela usa os dados dele. O papel e o caderno saíram. Agora dá para testar o total sem banco e sem impressora, em um milésimo de segundo.

## O engano mais comum

“Responsabilidade única” **não** quer dizer “um método só”. Uma classe com oito métodos, todos sobre o mesmo assunto e a pedido da mesma pessoa, está ótima.

O exagero tem esta cara: `CalculadorDeTotalDoPedido`, `SomadorDeItens`, `FormatadorDeCentavos`, `ValidadorDeNumero`. Para entender uma soma, você abre quatro arquivos.

## Como perceber

| Sinal | Pergunta |
| --- | --- |
| O nome tem “E”: `SalvarEEnviar` | São duas? |
| Dez dependências no construtor | Todos os métodos usam as dez? |
| Metade dos métodos usa metade dos campos | Não são duas classes grudadas? |
| Duas pessoas brigam no mesmo arquivo, no Git | Elas servem a chefes diferentes? |

- [ ] Digo o que a classe faz sem usar “e”
- [ ] Sei quem pede mudanças nela
- [ ] A regra se testa sem banco e sem rede
- [ ] Não criei uma classe por linha

> [!nao] Vale para métodos
>
> `validarESalvar(pedido)` tem dois motivos para falhar e dois para mudar. Vale para pacotes e serviços também.

> [!atencao] O serviço que só cresce
>
> No Spring, tudo sobre pedidos vai parar em `PedidoService`. Com mil linhas, divida por **caso de uso**: `FecharPedido`, `CancelarPedido`.
