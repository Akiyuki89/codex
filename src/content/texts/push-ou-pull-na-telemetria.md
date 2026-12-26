> [!definicao]
>
> Em **push**, a aplicação **envia** a telemetria. Em **pull**, um servidor **vem buscar** de tempos em tempos.

> [!analogia] O leitor de água e o aplicativo
>
> **Pull:** o funcionário passa de casa em casa lendo o relógio. Se a casa sumiu, ele percebe na hora.
>
> **Push:** você manda a foto do relógio pelo celular. Funciona até viajando, mas, se parar de mandar, ninguém sabe se você esqueceu ou se mudou.

```animacao
relogio-de-agua
```

## Lado a lado

| | Push | Pull |
| --- | --- | --- |
| Quem inicia | A aplicação | O Prometheus |
| Serve para | Traces, logs e métricas | Só métricas |
| Tarefas que duram segundos | Funciona bem | Termina antes da visita |
| Descobrir que um alvo caiu | Precisa de alerta de ausência | Vem de graça, na métrica `up` |
| Rede | A aplicação precisa alcançar o destino | O Prometheus precisa alcançar cada alvo |

## Com OpenTelemetry

O SDK empurra por OTLP. Do outro lado, há dois caminhos para as métricas:

```ramos
Métricas até o Prometheus
Push direto -> o Prometheus recebe OTLP, com a opção ligada na partida
Pull no Collector -> o Collector expõe uma página e o Prometheus raspa
```

> [!sim] Regra simples
>
> Já tem Prometheus raspando tudo? Mantenha o **pull**. Está começando do zero com OpenTelemetry? O **push por OTLP** usa um caminho só para os três sinais.
