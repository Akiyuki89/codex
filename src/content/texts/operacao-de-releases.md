> [!analogia]
>
> O piloto não vai dormir assim que o avião sai do chão. Os primeiros minutos são os que mais pedem **atenção**.

```fluxo
Deploy termina
Teste rápido do caminho principal
15 minutos nos gráficos
Piorou além do combinado? Volta
```

## O que olhar

| Sinal | Pergunta |
| --- | --- |
| **Erros** | A taxa de 5xx subiu? |
| **Latência** | O p95 mudou? |
| **Reinícios** | Algum pod caindo? |
| **Negócio** | Os pedidos continuam entrando? |

O último pega o que os outros não veem: tudo verde, e o botão de comprar sumiu.

## Critério combinado antes

> Se a taxa de erro passar de **1% por 5 minutos**, voltamos. Sem reunião.

Decidir isso no meio do problema demora, e sempre aparece um "espera só mais um pouco".

## Publicar não é lançar

Com uma **feature flag**, o código vai ao ar desligado. Você liga para o time, depois para 5% e depois para todos. Deu errado? Desliga em um segundo, sem deploy nenhum.

> [!atencao] Flag também é dívida
>
> Cada uma dobra os caminhos do código. Lançou para todos? **Apague** a flag naquela semana.

> [!dominio]
>
> Time bom não é o que nunca quebra. É o que publica em pedaços pequenos e volta em um minuto.
