> [!definicao]
>
> **SLI** (indicador) é a **medida** de como o serviço está. **SLO** (objetivo) é a **meta** que a equipe quer atingir nessa medida. **SLA** (acordo) é o **contrato** com o cliente, com multa ou desconto se não for cumprido.

> [!analogia] Pizza em 40 minutos
>
> O **cronômetro** do motoboy mede: hoje, 97% das entregas chegaram em até 40 minutos. É o SLI. A Nina quer **98% no mês**. É o SLO, e só a equipe sabe dele. No folheto está escrito: “**passou de uma hora, é grátis**”. É o SLA. Repare que o folheto promete menos do que a equipe persegue, e é assim que se faz.

```animacao
pizza-em-40-minutos
```

## O SLI é uma fração

Quase todo bom indicador tem a mesma cara:

```text
             eventos bons
SLI  =  ----------------------
           eventos válidos
```

Para a API de pedidos:

- **Disponibilidade:** pedidos que não terminaram em erro do servidor, divididos por todos os pedidos.
- **Rapidez:** pedidos respondidos em até 100 ms, divididos por todos os pedidos.

O resultado vai de 0 a 1, e lemos como porcentagem. Subiu, melhorou. Vale para qualquer serviço, o que facilita comparar.

**“Válidos”** é uma palavra importante. Quem pede pizza de abacaxi recebe um erro 422, sabor fora do cardápio. A API funcionou, quem errou foi o pedido. Esse caso conta como **bom**.

## A conta de verdade

Durante um tempo, 2% das cobranças falharam. Perguntamos ao Prometheus:

```promql
sum(http_requests_total{rota="/pedidos", status!~"5.."})
  /
sum(http_requests_total{rota="/pedidos"})
```

```text resposta
{} => 0.9885550786838341
```

Em português: “pedidos cujo status **não** começa com 5, divididos por todos os pedidos”.

E a rapidez, com o limite de 100 ms:

```promql
sum(http_request_duration_seconds_bucket{rota="/pedidos", le="0.1"})
  /
sum(http_request_duration_seconds_count{rota="/pedidos"})
```

```text resposta
{} => 0.9084406294706724
```

## O SLO é a meta com prazo

“98% dos pedidos em até 100 ms” ainda não é um SLO. Falta o **período**:

> Em qualquer janela de 30 dias, 99,5% dos pedidos terminam sem erro do servidor.

Agora dá para dizer se foi cumprido. E dá para saber quanto **pode falhar**: 0,5%. Essa sobra se chama **orçamento de erro**, ou *error budget*. Com 40 mil pedidos no mês, cabem 200 falhas.

Enquanto sobra orçamento, Beto lança novidades. Quando acaba, a prioridade vira estabilidade. A meta deixa de ser opinião e passa a decidir.

## Quanto vale um nove

Se a falha fosse total, com tudo fora do ar, este é o tempo que caberia em 30 dias:

```text saída
     99%   7h 12min 00s
   99,5%   3h 36min 00s
   99,9%   0h 43min 12s
  99,95%   0h 21min 36s
  99,99%   0h 04min 19s
 99,999%   0h 00min 26s
```

Com 99,99%, um único reinício demorado estoura o mês. Cada nove a mais custa caro: outro servidor, outra região, gente acordada. Nina escolheu **99,5%** e dormiu tranquila.

## Como escolher a sua

1. Pense em **uma ação** do cliente que dá dinheiro ou raiva. Aqui, fazer um pedido.
2. Meça por algumas semanas, sem meta nenhuma.
3. Escolha uma meta **um pouco abaixo** do que já acontece.
4. Combine o que muda quando ela falha.
5. Reveja a cada três meses.

Duas ou três metas por serviço bastam.

E o SLA? Só existe se houver contrato. Quando houver, ele deve ser **mais frouxo** que o SLO. Assim a equipe percebe o problema antes de dever dinheiro.

> [!nao] Mirar em 100%
>
> Nem a internet do cliente funciona 100% do tempo. A meta perfeita proíbe qualquer mudança, porque toda mudança tem risco.

> [!nao] Medir o que é fácil no lugar do que importa
>
> “O processador ficou abaixo de 80%” não é um bom SLI. O cliente não sente processador. Ele sente pedido que falha e tela que demora.

> [!atencao] A média de tudo esconde o pior
>
> Juntar o cardápio, que nunca falha e tem muito mais acesso, com os pedidos deixa o número bonito enquanto ninguém consegue comprar. Meça **a ação importante** em separado.
