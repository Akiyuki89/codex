> [!definicao]
>
> **Observer** (observador) é um objeto manter uma **lista de interessados** e avisar todos quando algo acontece. Ele não sabe **quem** são nem **o que** farão.

> [!analogia] O carro do gás
>
> Ele passa tocando a musiquinha. Quem precisa sai no portão. Quem não precisa continua o almoço. O motorista **não tem uma lista** de quem está sem gás e não bate de porta em porta. Chegou uma família nova na rua? Ela já ouve. Ninguém avisou o motorista. Mas pense no outro lado: se ninguém saiu, ele também não sabe **por quê**.

```animacao
carro-do-gas-java
```

## A musiquinha

```java Gas.java
record PedidoFechado(int numero, int total) { }

class Balcao {
    private final List<Consumer<PedidoFechado>> ouvintes = new java.util.concurrent.CopyOnWriteArrayList<>();

    Runnable inscrever(Consumer<PedidoFechado> ouvinte) {
        ouvintes.add(ouvinte);
        return () -> ouvintes.remove(ouvinte);          // o jeito de sair
    }

    void fechar(int numero, int total) {
        var fato = new PedidoFechado(numero, total);
        for (var o : ouvintes) {
            try { o.accept(fato); }
            catch (RuntimeException e) { IO.println("  um ouvinte falhou: " + e.getMessage()); }
        }
    }
}

void main() {
    var balcao = new Balcao();
    var pontos = new HashMap<String, Integer>();

    balcao.inscrever(f -> IO.println("  cozinha: preparar o " + f.numero()));
    balcao.inscrever(f -> { throw new IllegalStateException("impressora sem papel"); });
    Runnable sair = balcao.inscrever(f -> pontos.merge("Bia", f.total() / 1000, Integer::sum));

    IO.println("pedido 41"); balcao.fechar(41, 2850);
    sair.run();
    IO.println("pedido 42"); balcao.fechar(42, 9000);
    IO.println("pontos: " + pontos);
}
```

Rodando com `java Gas.java`:

```text saída
pedido 41
  cozinha: preparar o 41
  um ouvinte falhou: impressora sem papel
pedido 42
  cozinha: preparar o 42
  um ouvinte falhou: impressora sem papel
pontos: {Bia=2}
```

- O `Balcao` não sabe que existem cozinha, impressora e pontos
- A impressora falhou, e os pontos **foram** contados. Sem aquele `try`, não seriam
- `inscrever` devolve o jeito de **sair**. No pedido 42, os pontos já não mudaram

## Fato, e não ordem

O nome diz tudo. `PedidoFechado` é um **fato**, no passado: aconteceu, e cada um faz o que quiser. `ImprimaANota` é uma **ordem**, e ordem tem destinatário. Se você manda uma ordem fingindo que é um evento, só escondeu uma chamada comum.

E o fato leva o que os ouvintes precisam, em um `record`. Não entregue o pedido inteiro, vivo, para cada um mexer.

## No Spring

Não escreva a lista. Publique com `ApplicationEventPublisher` e ouça com `@EventListener`, como em [Eventos no Spring](/conceitos/eventos-no-spring). Para avisar **outro sistema**, use uma fila.

| Alcance | Ferramenta |
| --- | --- |
| Dentro de uma tela ou objeto | Lista de ouvintes |
| Dentro da aplicação | Eventos do Spring |
| Entre aplicações | RabbitMQ ou Kafka |

O antigo `java.util.Observable` está obsoleto desde o Java 9. Não use.

## O preço

Lendo `fechar`, você **não vê** o que acontece depois. “Por que a Bia ganhou pontos?” exige procurar quem ouve `PedidoFechado`. Com cinco eventos que geram outros eventos, ninguém mais desenha o caminho.

| Use evento | Use chamada comum |
| --- | --- |
| Vários interessados, que mudam | Um só, sempre |
| Tanto faz a ordem | A ordem importa |
| Se falhar, o principal continua | Se falhar, tudo deve parar |
| Não preciso de resposta | Preciso do resultado |

Cobrar o cartão ao fechar o pedido? **Chamada.** Dar pontos? Evento.

- [ ] O nome do evento está no passado
- [ ] Um ouvinte com erro não para os outros, e o erro é registrado
- [ ] Quem se inscreve por um tempo também sai
- [ ] Nada essencial depende de um ouvinte existir

> [!nao] CopyOnWriteArrayList
>
> Se alguém sai da lista **durante** um aviso, uma `ArrayList` lança `ConcurrentModificationException`. Esta copia ao mudar, e o aviso em andamento segue tranquilo.

> [!atencao] Ouvinte esquecido
>
> A lista segura cada ouvinte na memória. Uma tela que se inscreve ao abrir e nunca sai fica lá para sempre, com tudo o que ela carrega.
