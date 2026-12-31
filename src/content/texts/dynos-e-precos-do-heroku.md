> [!definicao]
>
> Um **dyno** é um contêiner Linux que roda um comando do seu projeto. Você escolhe o **tamanho** e a **quantidade**.

> [!analogia] Contratar atendentes
>
> Um atendente **meio período** cochila quando a loja esvazia, e o primeiro cliente espera ele acordar. O de **período integral** fica de pé. Loja cheia? Contrate **mais um**, ou um mais forte.

```animacao
atendentes-da-loja-heroku
```

## Os tamanhos

Preços por mês, em dólar, conferidos em dezembro de 2026.

| Dyno | Preço | Para quê |
| --- | --- | --- |
| **Eco** | US$ 5 pelo pacote | Estudo. Mil horas divididas entre todos os apps |
| **Basic** | US$ 7 | App pequeno que não pode dormir |
| **Standard-1X** | US$ 25 | Produção, com várias cópias |
| **Standard-2X** | US$ 50 | O dobro de memória |
| **Performance-M** | US$ 250 | Máquina dedicada |

## O sono do Eco

Sem visita por 30 minutos, o dyno web Eco dorme. A próxima visita espera o programa ligar de novo. E o pacote de mil horas é **da conta**: dois apps ligados o mês inteiro somam cerca de 1.440 horas e passam do limite.

## A conta de uma API com banco

| Item | Preço |
| --- | --- |
| Dyno Basic | US$ 7 |
| Postgres Essential-0 | US$ 5 |
| **Total** | **US$ 12 por mês** |

O Heroku cobra por segundo, até o teto do mês. Um app que viveu três dias custa três dias.

## Ligar, desligar e multiplicar

```bash
heroku ps                     # o que está rodando
heroku ps:scale web=1         # liga um dyno web
heroku ps:scale web=0         # desliga
heroku ps:type web=basic      # muda o tamanho
heroku ps:scale web=2 worker=1
```

> [!sim] Desligue o que não usa
>
> `heroku apps` lista tudo. App esquecido com banco continua na fatura.

> [!nao] "Acordar" o Eco com um robô a cada 5 minutos
>
> Você gasta as mil horas mais depressa. O Basic custa dois dólares a mais e resolve de verdade.

> [!atencao] Reinício diário não é defeito
>
> Todo dyno reinicia a cada 24 horas, com até 216 minutos de variação. Seu programa precisa aguentar: termine os pedidos ao receber `SIGTERM` e não guarde nada em memória.
