> [!definicao]
>
> Na comunicação **síncrona**, quem chama **espera** a resposta, como em uma chamada HTTP. Na **por eventos**, quem avisa publica uma mensagem e segue; os outros reagem quando puderem.

> [!analogia] Ligar ou deixar um recado
>
> “Tem vaga hoje às três?” Para isso, você **liga**: sem resposta, não há como seguir. Se o salão não atende, você fica parado. “Avise a Ana que o bolo chegou.” Para isso, um **recado** basta. Ela lê depois do almoço, e tudo bem se estava dormindo. Quem liga para tudo passa o dia na espera. E quem deixa recado para tudo fica sem saber se há vaga às três.

```animacao
ligar-ou-deixar-recado-java
```

## Quando o outro cai

```java Conversa.java
import java.util.concurrent.*;

static class Estoque {
    boolean noAr = true;
    int baixas;
    void baixar(int pedido) {
        if (!noAr) throw new IllegalStateException("estoque fora do ar");
        baixas++;
    }
}

int ligando() {
    var estoque = new Estoque();
    int vendas = 0;
    for (int p = 1; p <= 10; p++) {
        estoque.noAr = p < 4 || p > 7;                       // caiu do 4 ao 7
        try { estoque.baixar(p); vendas++; } catch (IllegalStateException e) { }
    }
    IO.println("ligando:     " + vendas + " vendas, " + estoque.baixas + " baixas");
    return vendas;
}

void comRecado() {
    var estoque = new Estoque();
    var fila = new ArrayDeque<Integer>();
    int vendas = 0, maior = 0;
    for (int p = 1; p <= 10; p++) {
        estoque.noAr = p < 4 || p > 7;
        fila.add(p);
        vendas++;
        maior = Math.max(maior, fila.size());
        while (estoque.noAr && !fila.isEmpty()) estoque.baixar(fila.poll());
    }
    IO.println("com recado:  " + vendas + " vendas, " + estoque.baixas + " baixas, até " + maior + " recados esperando");
}

void main() { ligando(); comRecado(); }
```

Rodando com `java Conversa.java`:

```text saída
ligando:     6 vendas, 6 baixas
com recado:  10 vendas, 10 baixas, até 5 recados esperando
```

O estoque ficou fora no meio da tarde. Ligando, quatro vendas se perderam. Com recado, ninguém notou, e a fila esvaziou quando ele voltou.

Mas olhe o que se aceitou: por um tempo, vendeu-se **sem saber** se havia estoque. A Lia topa? Para bolo, talvez. Para o último ingresso do show, não.

## Comparando

| | Síncrona | Por eventos |
| --- | --- | --- |
| Resposta | Na hora | Não há |
| Os dois precisam estar no ar | Sim | Não |
| Acrescentar um interessado | Muda quem chama | Só ele se inscreve |
| Seguir o caminho | Fácil | Precisa de rastreamento |
| Ordem e repetição | Simples | Exigem cuidado |
| A pessoa vê | O resultado | “Recebemos o seu pedido” |

## Uma pergunta que decide

> **O que eu faço se não houver resposta?**

- “Não dá para continuar” → síncrona
- “Continuo e resolvo depois” → evento
- “Mostro o que eu já sei” → evento, com uma **cópia** do lado de cá

## Parar de perguntar

A entrega precisa do endereço do cliente. O caminho comum é perguntar ao serviço de clientes a cada pedido. Se ele cair, a entrega para.

A saída é **levar o dado junto** com o aviso:

```java
record EnderecoMudou(int clienteId, String endereco, Instant quando) { }
```

A entrega ouve e guarda a **sua** cópia, só com o que usa. Não pergunta mais. O preço é a cópia ficar alguns segundos atrasada, e a pergunta volta: isso faz mal?

Um evento magro, só com o número (`ClienteMudou(7)`), obriga todos a ligar de volta para saber o resto. É o pior dos dois mundos.

## Misturar é o normal

**Um pedido na cantina**

```fluxo
a tela chama pedidos (espera)
pedidos chama o pagamento (espera)
pedidos publica PedidoPago (segue)
estoque, pontos e nota reagem
```

Para dentro da ação da pessoa, espere. Para as consequências, avise.

E cuidado com as **correntes**: A espera B, que espera C, que espera D. Se D fica lento, os quatro ficam. Duas ligações seguidas já merecem uma conversa.

- [ ] Para cada chamada, sei o que acontece sem resposta
- [ ] Nenhuma corrente tem mais de dois elos
- [ ] Os eventos levam o que os ouvintes precisam
- [ ] Os consumidores aguentam repetição e atraso

> [!nao] Esperar sem travar
>
> HTTP com threads virtuais é barato para quem espera. Continua sendo **síncrono**: se o outro não responde, você não tem a resposta.

> [!atencao] Pedido e resposta por fila
>
> Mandar uma mensagem e ficar parado esperando outra de volta é uma ligação feita com cartas. Se precisa da resposta, use HTTP ou gRPC.
