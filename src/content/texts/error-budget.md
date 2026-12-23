## Definição

> [!definicao]
>
> O **Error Budget** é **quanto o serviço pode falhar** sem descumprir a meta. Ele transforma a discussão entre velocidade e estabilidade em um número.

## Como funciona

A conta é **100% − SLO**:

| Meta (SLO) | Orçamento em 30 dias |
| --- | --- |
| 99% | 7 h 12 min |
| 99,9% | 43 min |
| 99,99% | 4 min |

- **Sobrou orçamento:** o time pode arriscar e publicar mais.
- **Acabou:** a prioridade passa a ser a estabilidade.

## Exemplo

A meta é 99,9%. Uma falha de 35 minutos consome quase todo o orçamento do mês. O time adia uma mudança arriscada e corrige a causa da falha.

## Quando usar

> [!sim] Use quando
>
> Produto quer lançar mais e operação quer mudar menos.

> [!nao] Erro comum
>
> Medir e não agir. Se o orçamento acaba e nada muda, ele é só um gráfico.
