> [!definicao]
>
> Medir **qualidade** em produção é difícil porque a resposta certa chega **depois**. Um **incidente** é quando algo passou do combinado e alguém precisa agir. As duas coisas pedem regras escritas antes.

> [!analogia] A horta do bairro
>
> Quem plantou tomate há dois meses já sabe a colheita. Quem plantou **semana passada** só vê terra. Dizer “a semente nova é ruim, não deu nada” seria injusto: não deu **tempo**. Compare canteiros plantados no mesmo dia, depois do prazo da colheita. E cole no portão a folha “se as folhas amarelarem, faça isto”, porque quem rega no domingo pode nunca ter visto a praga.

```animacao
horta-do-bairro-ml
```

## Rótulos tardios e avaliação por coorte

O modelo prevê quem vai cancelar em **30 dias**. Uma previsão de ontem só terá resposta certa daqui a 29. Uma **coorte** é o grupo previsto na mesma semana. Veja o que acontece quando alguém avalia todas hoje:

```py
import numpy as np

r = np.random.default_rng(73)
hoje, prazo = 66, 30

print("semana  idade  cancelaram até hoje  no fim do prazo")
for semana in range(0, 10, 2):
    dia = semana * 7
    n = 3000
    cancela = r.random(n) < 0.20  # a verdade é igual em todas: 20%
    quando = dia + r.integers(1, prazo + 1, n)  # em que dia o cancelamento aparece
    visto = (cancela & (quando <= hoje)).mean()
    idade = hoje - dia
    print(
        f"{semana:>6} {idade:>5}d {visto:>20.0%} {cancela.mean():>16.0%}   {'pode avaliar' if idade >= prazo else 'cedo demais'}"
    )
```

```text
semana  idade  cancelaram até hoje  no fim do prazo
     0    66d                  19%              19%   pode avaliar
     2    52d                  20%              20%   pode avaliar
     4    38d                  20%              20%   pode avaliar
     6    24d                  16%              20%   cedo demais
     8    10d                   6%              20%   cedo demais
```

Nada mudou no mundo: são 20% sempre. Mesmo assim, a tabela “mostra” o cancelamento despencando nas semanas recentes. Quem não separa por idade comemora, ou retreina o modelo com rótulos errados, contando como “não cancelou” quem **ainda** não cancelou.

Enquanto a nota não amadurece, use sinais que chegam antes: a distribuição do score, uma amostra revisada por pessoas e o cancelamento em 7 dias, comparado **com o de 7 dias** das coortes antigas.

## Testes de distribuição e magnitude do efeito

O teste **KS** compara duas distribuições. Ele devolve uma distância, de 0 a 1, e um [p-valor](/conceitos/intervalos-e-testes-de-hipotese). A distância diz **quanto** mudou. O p-valor diz se o acaso explicaria aquilo:

```py
from scipy.stats import ks_2samp

for nome, desvio, n in (
    ("mudança mínima, muitos dados", 0.02, 200_000),
    ("mudança grande, poucos dados", 0.5, 15),
    ("mudança grande, dados suficientes", 0.5, 2000),
):
    t = ks_2samp(r.normal(0, 1, n), r.normal(desvio, 1, n))
    print(
        f"{nome:<34} distância {t.statistic:.3f} | p-valor {t.pvalue:.0e} | {'alarme pelo p-valor' if t.pvalue < .05 else 'silêncio'}"
    )
```

```text
mudança mínima, muitos dados       distância 0.008 | p-valor 3e-05 | alarme pelo p-valor
mudança grande, poucos dados       distância 0.467 | p-valor 8e-02 | silêncio
mudança grande, dados suficientes  distância 0.223 | p-valor 9e-44 | alarme pelo p-valor
```

A primeira linha dispara o alarme por uma diferença que não muda decisão nenhuma. A segunda fica em silêncio diante de uma mudança grande, por falta de dados. Conclusão: o alarme precisa de um **tamanho mínimo de efeito**, e o painel mostra também o número de casos.

E conte os testes. Com 100 colunas e corte de 0,05, cerca de cinco alarmes por dia saem do puro acaso.

## SLO, orçamento de erro e runbook

O [SLO](/conceitos/sli-slo-sla) é a meta combinada. O **orçamento de erro** é o que sobra dela: com meta de 99,5%, pode falhar 0,5%. Enquanto há orçamento, dá para arriscar. Acabou? A prioridade vira estabilidade.

```py
pedidos_mes, meta = 2_000_000, 0.995
orcamento = pedidos_mes * (1 - meta)
print(f"cabem {orcamento:,.0f} falhas no mês".replace(",", "."))
for nome, falhas_hora, pedidos_hora in (
    ("ruído normal", 5, 2800),
    ("queda parcial", 280, 2800),
):
    ritmo = (falhas_hora / pedidos_hora) / (1 - meta)
    print(
        f"{nome:<14} gasta {ritmo:>5.1f}x o ritmo planejado | o mês inteiro acaba em {30 / ritmo:.1f} dias"
    )
```

```text
cabem 10.000 falhas no mês
ruído normal   gasta   0.4x o ritmo planejado | o mês inteiro acaba em 84.0 dias
queda parcial  gasta  20.0x o ritmo planejado | o mês inteiro acaba em 1.5 dias
```

Para um modelo, falha pode ser: erro no serviço, resposta fora do prazo ou resposta de **reserva**. A qualidade ganha a própria meta, com prazo maior: “nas coortes maduras, precisão entre os avisados de pelo menos 60%”.

O **runbook** é a folha no portão. Curto, com sinais e ações:

| Sinal | Primeira ação | Depois |
| --- | --- | --- |
| Erros ou lentidão | Ligar a regra de reserva | Ver o trace e o último deploy |
| Coluna vazia ou valor desconhecido | Pausar decisões automáticas dessa coluna | Falar com a fonte do dado |
| Score mudou logo após um deploy | **Reverter** o conjunto | Comparar as versões em shadow |
| Score mudou sem deploy | **Investigar** as entradas | Pedir uma amostra rotulada |
| Qualidade caiu em coortes maduras | Avisar o dono da decisão | **Retreinar** e avaliar como modelo novo |

Cada linha tem um **dono**. Depois do incidente, uma conversa sem culpados responde: como descobrimos, quanto demorou e qual alarme faltou? Veja [runbooks](/conceitos/runbooks) e [gestão de incidentes](/conceitos/incident-management).

> [!sim] Alarme só para o que pede ação
>
> Se ninguém faria nada às 3 da manhã, é item de painel ou de relatório semanal. Alarme ignorado ensina a ignorar alarmes.

> [!nao] Retreinar como primeira reação
>
> Se a causa é uma coluna quebrada, o retreino ensina o defeito ao modelo novo, e ainda apaga a pista.

> [!atencao] A decisão muda o rótulo
>
> Se o aviso funciona, quem cancelaria ficou, e o modelo parece ter errado. Deixe um pequeno grupo, sorteado, **sem** a ação, quando for aceitável fazer isso. Sem ele, um modelo bom é punido pelo próprio sucesso.
