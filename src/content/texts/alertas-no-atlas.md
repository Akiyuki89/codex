> [!definicao]
>
> O Atlas mede o cluster e **avisa** quando algo passa do limite: por e-mail, Slack, Teams, PagerDuty ou um endereço seu.

> [!analogia] Alarme do vizinho
>
> O alarme da casa toca, mas o telefone cadastrado é o do **morador antigo**. Todo o equipamento funciona, e ninguém é avisado. Conferir **para quem toca** vale mais do que comprar outra sirene.

```animacao
alarme-do-vizinho-mongodb
```

## Os seis primeiros

| Alerta no Atlas | Sugestão de limite | O que costuma ser |
| --- | --- | --- |
| *Disk space % used* | 75% | Crescimento, ou log |
| *System: CPU (User)* | 80% por 15 min | Consulta sem índice |
| *Connections % of limit* | 75% | Vazamento de conexões |
| *Query Targeting* | 1000 olhadas por devolvida | Índice que falta |
| *Replication lag* | 30 s | Disco lento, carga em lote |
| *Replica set has no primary* | Na hora | Grave: ninguém grava |

São pontos de partida. Depois de um mês, ajuste ao **seu** normal.

## Para onde mandar

```ramos
Quem precisa saber?
Sem primário, banco fora -> PagerDuty, ou ligação
Disco em 75%, processador alto -> Canal do time
Fatura passou do valor -> Quem paga e quem administra
Manutenção marcada -> Canal do time, com antecedência
```

Em *Project → Integrations*, conecte o Slack ou o Teams uma vez. Depois, escolha o canal em cada alerta.

## Manutenção

O Atlas atualiza as máquinas de tempos em tempos, com uma eleição curta. Em *Project Settings*, marque a **janela de manutenção**: um dia e uma hora de pouco movimento. Sem isso, ele escolhe.

## Levar para o seu painel

Os números também podem ir para o Datadog ou para o [Prometheus](/conceitos/mongodb-com-prometheus-e-grafana), em clusters M10 ou maiores. Assim, banco e aplicação ficam no mesmo gráfico.

> [!nao] Só o dono recebe
>
> O padrão é mandar para o `Project Owner`. Se é uma pessoa de férias, ninguém vê. Use um e-mail de grupo, ou o canal.

> [!atencao] Teste o caminho
>
> Baixe um limite por cinco minutos, só para disparar, e veja **se chega e quem lê**. Depois volte. É um ensaio de dez minutos por ano.
