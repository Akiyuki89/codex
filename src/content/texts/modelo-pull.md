> [!definicao]
>
> No **modelo pull**, de “puxar”, é o Prometheus quem **vai até** cada sistema, em intervalos fixos, e lê os números de uma página. O contrário é o ***push***, “empurrar”, em que cada sistema manda os números quando quer. Cada visita se chama ***scrape***, ou coleta.

> [!analogia] A chamada na sala de aula
>
> A professora chama nome por nome. Quem não responde está **ausente, e ela sabe na hora**. Se cada aluno tivesse que levantar e avisar que veio, o silêncio não diria nada: faltou, dormiu ou não quis falar? Quem pergunta percebe a ausência.

```animacao
chamada-na-sala
```

## O que acontece na visita

Trocamos a API por um programa que só escreve na tela o que recebeu. Esta é uma visita do Prometheus, inteira:

```text visita
GET /metrics HTTP/1.1
Host: localhost:8000
User-Agent: Prometheus/3.17.0
Accept: (…), text/plain;version=0.0.4;q=0.5,*/*;q=0.4
Accept-Encoding: gzip
X-Prometheus-Scrape-Timeout-Seconds: 5
```

É um pedido de página como o do navegador. Ele diz quem é, que formatos entende e quantos segundos aceita esperar. A resposta é um texto com os números. Só isso.

Por isso você consegue ver o mesmo que ele, com o navegador ou com o `curl`:

```bash
curl -s localhost:8000/metrics | grep pizzas_total
```

```text saída
# HELP pizzaria_pizzas_total Pizzas pedidas.
# TYPE pizzaria_pizzas_total counter
pizzaria_pizzas_total{sabor="calabresa"} 6.0
pizzaria_pizzas_total{sabor="quatro-queijos"} 4.0
pizzaria_pizzas_total{sabor="margherita"} 4.0
pizzaria_pizzas_total{sabor="portuguesa"} 2.0
```

## A métrica que nasce sozinha

A cada visita, o Prometheus anota algo por conta própria: deu certo ou não? O nome é **`up`**.

Com a API no ar:

```text saída
up{instance="localhost:8000", job="pizzaria"} => 1
```

Desligamos a API e esperamos alguns segundos:

```text saída
up{instance="localhost:8000", job="pizzaria"} => 0
```

E o motivo aparece na página de alvos, em `localhost:9090/targets`:

```text saída
Get "http://localhost:8000/metrics": dial tcp [::1]:8000: connect: connection refused
```

Ninguém precisou programar isso. No modelo de empurrar, a API desligada apenas **pararia de mandar**, e alguém teria que perceber o silêncio.

## Entre uma visita e outra

Com coleta a cada 15 segundos, o que acontece no meio some?

- Em um **contador**, não. Ele só soma, então a próxima visita traz tudo o que entrou.
- Em um **medidor**, some sim. Se o forno encheu e esvaziou entre duas visitas, ninguém viu.

É como fotografar um relógio de luz e fotografar uma rua. O relógio conta o que passou enquanto você não olhava. A rua, não.

## Puxar ou empurrar

| | Puxar | Empurrar |
| --- | --- | --- |
| Quem conhece quem | o monitor conhece os serviços | cada serviço conhece o monitor |
| Serviço caiu | percebe na próxima visita | só silêncio |
| Excesso de dados | o monitor dita o ritmo | os serviços podem afogá-lo |
| Testar | abra a página e leia | precisa do outro lado no ar |
| Tarefa de 3 segundos | acaba antes da visita | funciona bem |
| Rede fechada, sem entrada | não alcança | funciona bem |

Para as duas últimas linhas existem saídas. O **Pushgateway** guarda o resultado de tarefas curtas até a próxima visita. E um Prometheus dentro da rede fechada pode mandar tudo para fora com `remote_write`.

O Prometheus atual também sabe **receber** métricas do OpenTelemetry, que são empurradas. O modelo de puxar continua sendo o principal.

## De quanto em quanto tempo

O valor padrão é **1 minuto**. Muita gente usa **15 ou 30 segundos**. Menos que isso multiplica os dados guardados e raramente muda uma decisão. Nesta trilha usamos 2 e 5 segundos só para não esperar.

> [!nao] Fazer conta pesada dentro do /metrics
>
> A página é lida o dia inteiro, por mais de um Prometheus. Se ela demora mais que o limite de espera, a visita falha e o serviço parece caído. Conte **durante** o trabalho e, na visita, só mostre.

> [!atencao] up igual a 1 não quer dizer saudável
>
> Só garante que a página de métricas respondeu. A API pode estar recusando todos os pedidos com o `up` em 1.
