> [!definicao]
>
> Transformar uma caça em **detecção permanente** é fazer com que a pergunta seja refeita **sozinha**, todos os dias, com um resultado que alguém consiga atender.

> [!analogia] A trilha no mato
>
> A primeira ida à cachoeira foi de **facão**: três horas, espinho, volta errada. Valeu. Na segunda vez, o grupo amarrou **fitas** nas árvores. Na terceira, tirou os galhos e pôs uma **placa** na bifurcação. Hoje, qualquer visitante vai em vinte minutos. E quem abriu a trilha? Está com o facão em **outro** pedaço do mato.

```animacao
trilha-no-mato-cy
```

## Quatro destinos para uma caça

| O que você achou | Vira |
| --- | --- |
| Sinal claro, com pouco alarme falso | **Alerta** |
| Sinal útil, mas barulhento | Um **ponto** na [soma de sinais](/conceitos/correlacionar-sinais-fracos) |
| Causa que dá para eliminar | **Conserto**, e o alerta nem é preciso |
| Algo que muda devagar | **Relatório** mensal |

O terceiro é o melhor e o mais esquecido. Se servidores não precisam navegar, **feche a saída**. Vigiar um caminho que poderia não existir é trabalho eterno.

## Ensaiar no passado

A caça das conversas regulares achou um caso. Antes de ligar um alerta, a pergunta é: quantas vezes ele teria tocado no último mês? E com qual limite?

```py retro.py
import csv
from collections import defaultdict
from statistics import mean, pstdev

EXCECOES = {"atualiza.editor.example": "atualizador do editor, chamado 2240"}


def alerta(tempos, tamanhos, maquinas, corte):
    if len(tempos) < 20 or maquinas > 2:
        return False
    saltos = [b - a for a, b in zip(tempos, tempos[1:])]
    return pstdev(saltos) / mean(saltos) < corte and pstdev(tamanhos) / mean(tamanhos) < 0.1


dias = defaultdict(lambda: defaultdict(list))
for c in csv.DictReader(open("trinta-dias.csv")):
    dias[c["dia"]][c["maquina"], c["destino"]].append((float(c["seg"]), int(c["bytes"])))

print("corte  dias com alerta  alertas  dias do caso real achados (de 3)")
for corte in (0.05, 0.15, 0.35, 0.60):
    alertas, com_alerta, reais = 0, set(), set()
    for dia, conexoes in dias.items():
        for (maquina, destino), lista in conexoes.items():
            quantas = len({m for m, d in conexoes if d == destino})
            if destino not in EXCECOES and alerta([t for t, _ in lista], [b for _, b in lista], quantas, corte):
                alertas += 1
                com_alerta.add(dia)
                if destino == "cdn-imagens.example.net":
                    reais.add(dia)
    print(f"{corte:5.2f}  {len(com_alerta):15}  {alertas:7}  {len(reais)}")
```

São 30 dias que gerei, com atualizador, notícias, impressora, previsão do tempo, uma enquete e o caso real nos três últimos dias:

```text saída
corte  dias com alerta  alertas  dias do caso real achados (de 3)
 0.05                0        0  0
 0.15                3        3  3
 0.35                5        5  3
 0.60               23       30  3
```

Leia como quem escolhe a peneira:

- **0,05:** silêncio perfeito, e o caso real **passou**
- **0,15:** três toques, três acertos. Parece ideal
- **0,35:** dois alarmes falsos no mês inteiro, e ainda pega ritmos mais irregulares
- **0,60:** um alerta por dia, quase todos à toa

Fico com **0,35**. O 0,15 está colado demais no caso que eu já conheço: um ritmo um pouco mais solto escaparia. Dois falsos por mês é um preço que o plantão aguenta.

## A exceção bem escrita

No topo do programa, `EXCECOES` tem uma linha só, com o motivo e o número do chamado. Sem isso, em um ano a lista tem quarenta nomes, e ninguém sabe se um deles esconde algo.

```text excecao
destino   atualiza.editor.example
motivo    atualizador do editor de textos
chamado   2240
dono      Eva
rever em  2027-06-30
```

## O que entra junto com a regra

**O pacote completo**

```fluxo
A regra, no repositório
Um teste que dispara e um que não
O passo a passo de quem atende
O dono e a data de revisão
A ligação com a caça de origem
```

O último item responde à pergunta de daqui a dois anos: “por que esta regra existe?”.

## Ligar devagar

| Semana | O alerta vai para |
| --- | --- |
| 1 e 2 | Só um registro. Quem escreveu a regra lê |
| 3 e 4 | A fila do plantão, com prioridade baixa |
| Depois | Prioridade certa, conforme o que apareceu |

- [ ] Rodei a regra no passado e **contei** os toques
- [ ] O limite foi escolhido com números, e está escrito por quê
- [ ] Um caso de teste dispara a regra de propósito, todo mês
- [ ] O alerta diz o que fazer primeiro
- [ ] A caça original foi fechada e a próxima já está na fila

> [!nao] Colocar todo achado na fila do plantão
>
> Cada regra nova pede atenção de alguém para sempre. Se ela não leva a uma ação, vira barulho e esconde as boas.

> [!atencao] O passado tem os problemas dele
>
> Se o registro falhou por dez dias, “dois alertas em um mês” foram, na verdade, em vinte dias. Confira se o período estava **completo** antes de confiar na conta.
