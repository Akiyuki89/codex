> [!definicao]
>
> Um **SLO** é a promessa interna do serviço: “em 30 dias, 99,9% das recargas funcionam”. O **orçamento de erro** é o que sobra dela: 0,1% dos pedidos **podem** falhar. Enquanto houver orçamento, falhar um pouco é permitido.

> [!analogia] A mesada
>
> Trinta reais para o mês. Uma bala por dia não preocupa ninguém. Gastar vinte **numa tarde** merece uma conversa hoje. E três reais por dia, sem perceber, acabam no dia dez. O problema nunca é uma bala: é **o ritmo**.

```animacao
mesada-do-mes-prometheus
```

## A nossa promessa

| Promessa | Número | O que pode falhar em 30 dias |
| --- | --- | --- |
| Recargas sem erro nosso | 99,9% | 1 em cada mil. Se parar tudo, 43 minutos |
| Respostas em até 0,3 segundo | 99% | 1 em cada cem |

A conta dos 43 minutos: 30 dias têm 43.200 minutos, e um milésimo disso são 43,2.

**Por que não 100%?** Porque custaria caro e ninguém notaria. O celular do passageiro perde a conexão mais do que isso.

## As contas prontas

Uma **regra de gravação** faz a conta de tempos em tempos e guarda o resultado com um nome novo. Alertas e painel leem o resultado, sem refazer nada.

```yaml prometheus/regras/1-medidas.yml
# Promessa: em 30 dias, 99,9% das recargas sem erro nosso, e 99% respondidas em até 0,3 s.
groups:
  - name: recarga-erros
    interval: 30s
    rules:
      - record: recarga:erros:proporcao_5m
        expr: sum(rate(recargas_total{resultado="erro"}[5m])) / sum(rate(recargas_total[5m]))
      - record: recarga:erros:proporcao_30m
        expr: sum(rate(recargas_total{resultado="erro"}[30m])) / sum(rate(recargas_total[30m]))
      - record: recarga:erros:proporcao_1h
        expr: sum(rate(recargas_total{resultado="erro"}[1h])) / sum(rate(recargas_total[1h]))
      - record: recarga:erros:proporcao_6h
        expr: sum(rate(recargas_total{resultado="erro"}[6h])) / sum(rate(recargas_total[6h]))
      - record: recarga:erros:proporcao_3d
        expr: sum(rate(recargas_total{resultado="erro"}[3d])) / sum(rate(recargas_total[3d]))

  - name: recarga-lentas
    interval: 30s
    rules:
      - record: recarga:lentas:proporcao_5m
        expr: >
          1 - sum(rate(recarga_duracao_segundos_bucket{le="0.3"}[5m]))
          / sum(rate(recarga_duracao_segundos_count[5m]))
      - record: recarga:lentas:proporcao_30m
        expr: >
          1 - sum(rate(recarga_duracao_segundos_bucket{le="0.3"}[30m]))
          / sum(rate(recarga_duracao_segundos_count[30m]))
      - record: recarga:lentas:proporcao_1h
        expr: >
          1 - sum(rate(recarga_duracao_segundos_bucket{le="0.3"}[1h]))
          / sum(rate(recarga_duracao_segundos_count[1h]))
      - record: recarga:lentas:proporcao_6h
        expr: >
          1 - sum(rate(recarga_duracao_segundos_bucket{le="0.3"}[6h]))
          / sum(rate(recarga_duracao_segundos_count[6h]))
      - record: recarga:lentas:proporcao_3d
        expr: >
          1 - sum(rate(recarga_duracao_segundos_bucket{le="0.3"}[3d]))
          / sum(rate(recarga_duracao_segundos_count[3d]))

  - name: recarga-orcamento
    interval: 1m
    rules:
      # 1 = orçamento cheio, 0 = gasto, negativo = promessa quebrada
      - record: recarga:erros:orcamento_restante
        expr: >
          1 - (sum(increase(recargas_total{resultado="erro"}[30d]))
          / sum(increase(recargas_total[30d]))) / 0.001
```

O nome segue um costume: `quem:o-quê:como`. `recarga:erros:proporcao_1h` lê-se “da recarga, os erros, em proporção, na última hora”.

Leia uma delas de dentro para fora:

**recarga:erros:proporcao_1h**

```fluxo
recargas_total: quantas houve desde que o programa ligou
rate(…[1h]): quantas por segundo, na última hora
sum(…): juntando todas as cópias do serviço
erros dividido por todas: a parte que falhou
```

## Por que cinco janelas?

A mesma falha parece diferente conforme o tamanho da janela. Imagine 4% de erro durante três minutos:

| Janela | Mostra | Leitura |
| --- | --- | --- |
| 5 minutos | 2,4% | Um susto |
| 1 hora | 0,2% | Um tropeço |
| 3 dias | quase nada | Nada aconteceu |

A janela curta reage rápido e se assusta à toa. A longa é calma e demora. O próximo artigo usa as duas **juntas**.

## O que sobra do mês

`orcamento_restante` vale 1 no começo, cai a cada erro e fica **negativo** quando a promessa foi quebrada. É o número que muda a conversa do time:

| Orçamento | Decisão combinada antes |
| --- | --- |
| Acima de 50% | Podem publicar à vontade |
| Entre 0 e 50% | Publicar em horário comercial, com cuidado |
| Abaixo de 0 | Só correções, até voltar |

A combinação precisa ser feita **antes**, com quem pede novidades na mesa. No dia ruim, ninguém concorda com nada.

> [!nao] Média das médias
>
> `avg(erros / total)` por servidor dá o mesmo peso a uma cópia com três pedidos e a outra com três mil. Uma falha na vazia vira 33%. Some tudo primeiro e divida **uma vez**, no fim. O mesmo vale para o p99: não existe média de p99. Some os degraus do histograma e só então calcule.

> [!atencao] No começo, a conta de 30 dias mente
>
> Num Prometheus recém-ligado, `increase(…[30d])` usa só o tempo que existe. Um erro na primeira hora parece um desastre mensal. Espere alguns dias antes de tomar decisões com o orçamento. E guarde 35 dias de dados, não 30, para a janela nunca ficar curta.
