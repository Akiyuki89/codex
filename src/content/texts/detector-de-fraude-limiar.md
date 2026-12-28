> [!definicao]
>
> O **limiar**, ou **corte**, é a nota a partir da qual o sistema age. Ele não faz parte do modelo. É uma decisão de negócio, e muda quando os custos mudam, sem treinar nada.

> [!analogia] Quando o salva-vidas apita
>
> Se ele apitar para cada criança que afunda a cabeça, ninguém aguenta, e param de ouvir. Se esperar ter **certeza** de afogamento, chega tarde. Ele apita com pouca certeza, porque um apito à toa custa um susto, e **um atraso custa uma vida**.

```animacao
salva-vidas-apita-ml
```

## Os dois erros não custam igual

| | Era honesta | Era fraude |
| --- | --- | --- |
| **Deixou passar** | Nada | Perde o valor da compra |
| **Segurou** | R$ 12 de alarme falso | Nada |

Os R$ 12 são inventados. Eles juntam a mensagem, o atendente e uma parte do risco de a pessoa desistir do cartão. Num projeto real, esse número sai de uma conversa com o atendimento, e costuma render a reunião mais útil do projeto.

## O código

```py fraude/limiar.py
"""Transforma a nota do modelo em decisão, contando em reais."""

import numpy as np

ALARME_FALSO = 12.0  # quanto custa segurar uma compra honesta: a ligação e a irritação


def custo(segurar: np.ndarray, fraude: np.ndarray, valor: np.ndarray) -> float:
    """Fraude que passa custa o valor dela. Compra honesta segurada custa um alarme falso."""
    passou = valor[fraude & ~segurar].sum()
    return float(passou + ALARME_FALSO * (segurar & ~fraude).sum())


def melhor_corte(nota: np.ndarray, fraude: np.ndarray, valor: np.ndarray) -> float:
    """Testa cortes e devolve o mais barato. Use a validação, nunca o teste."""
    cortes = np.unique(np.quantile(nota, np.linspace(0.9, 1, 400)))
    cortes = np.append(cortes, np.inf)  # não segurar ninguém também é uma opção
    return float(min(cortes, key=lambda corte: custo(nota >= corte, fraude, valor)))


def segurar_pelo_valor(nota, valor):
    """Segura quando o prejuízo esperado de deixar passar é maior que o de incomodar."""
    return nota * valor > (1 - nota) * ALARME_FALSO
```

### Um corte para todas

`melhor_corte` testa uns 400 cortes na **validação** e fica com o mais barato. Deu 0,048. Quer dizer: com 5% de chance de ser fraude, já vale a pena perguntar ao dono.

O corte de 0,5 parece neutro e supõe que os dois erros custam o mesmo. Aqui um custa R$ 12 e o outro, em média, R$ 167.

O `np.inf` no fim da lista merece atenção. Ele representa “não segurar ninguém”. Na primeira versão, essa opção não existia, e com um modelo ruim a função era obrigada a escolher um corte que **piorava** tudo. Um teste com dados sorteados mostrou o defeito.

### Um corte para cada valor

Uma compra de R$ 15 com nota 0,3 não paga a ligação. Uma de R$ 4.000 com nota 0,02 paga. `segurar_pelo_valor` compara os dois prejuízos esperados:

**Compra de R$ 600 com nota 0,03**

```fluxo
Deixar passar custa, em média, 0,03 × 600 = R$ 18
Segurar custa, em média, 0,97 × 12 = R$ 11,64
R$ 18 é mais: segura
```

Não há corte para escolher, e a conta se ajusta sozinha. Em troca, ela **confia na nota como probabilidade**. Se o modelo diz 0,03 quando a verdade é 0,10, a decisão sai errada.

## O que aconteceu no teste

| Política, com as árvores | Custo no mês | Segura | Fraudes pegas |
| --- | --- | --- | --- |
| Corte em 0,5 | R$ 158.768 | 574 | 510 |
| Corte em 0,048 | R$ 105.177 | 1.564 | 853 |
| Pelo valor | R$ 107.139 | 1.451 | 753 |

Esperávamos que “pelo valor” ganhasse. Ela perdeu por 2%, diferença pequena demais para significar algo num mês só. Com a regressão logística, foi ela que ganhou.

O motivo provável está no golpe novo. O modelo dá notas baixas demais para ele, e quem confia na nota sofre mais. Ficamos com “pelo valor” no serviço por outra razão: se o custo do alarme mudar amanhã, basta trocar um número.

## Quantas pessoas isso incomoda

No mês, 711 compras honestas foram seguradas com o corte de 0,048, num total de quase 200 mil. É uma em cada 279. Esse número precisa aparecer ao lado do dinheiro, porque quem fica com o cartão travado na farmácia não vê a economia do banco.

> [!sim] O corte tem dono
>
> Mudar o corte muda quem é incomodado. Guarde quem decidiu, quando e com que custo. E olhe se os alarmes falsos caem mais sobre um grupo de pessoas, por exemplo quem viaja a trabalho ou mora longe do centro.

> [!nao] Escolher o corte no teste
>
> Se você testar 400 cortes no mês de teste e mostrar o melhor, a economia sai inflada: um deles sempre dá sorte. O corte se escolhe na validação. O teste só confere.

> [!atencao] O custo é maior que isto
>
> Contamos só dinheiro e um incômodo fixo. Uma pessoa sem o cartão na hora do remédio perde mais que R$ 12. Quando a decisão machuca alguém, a conta em reais ajuda a pensar e **não decide sozinha**.
