> [!definicao]
>
> Nesta prática, você vai definir **o que seria melhor** que atender por ordem de chegada quando a equipe só consegue revisar **20 chamados por dia**. Nenhum modelo será treinado. O produto é a **régua** com que um modelo seria medido.

> [!analogia] O pronto-socorro
>
> Numa sala de espera cheia, chamar por ordem de chegada parece justo. Mas quem chegou às 10h com dor no peito não pode esperar quem chegou às 9h com uma farpa no dedo. Por isso existe a **triagem**: uma pergunta rápida que muda a **ordem**, sem aumentar o número de médicos.

```animacao
triagem-de-chamados-ml
```

## O desafio

Chegam cerca de 60 chamados por dia. A equipe revisa 20. Descreva como priorizar e diga, com um número, se ficou melhor que a ordem de chegada.

## A ficha da decisão

| Pergunta | Resposta |
| --- | --- |
| Quem usa | A equipe de plantão |
| Quando | Uma vez por dia, no fim da manhã |
| O que já se sabe | Texto, plano do cliente, hora de chegada |
| Ação possível | Revisar **20** chamados hoje |
| Erro caro | Um chamado urgente ficar para amanhã |
| Erro barato | Revisar um chamado que podia esperar |

## A régua

A pergunta que interessa é: **dos chamados urgentes de hoje, quantos couberam nas 20 vagas?** Se havia 8 urgentes e 6 foram vistos, a nota é 6 ÷ 8 = 0,75. Quem é da área chama isso de *recall em 20*.

## O experimento

Vamos inventar 200 dias de chamados. Três sinais fazem a urgência ficar mais provável: a palavra “parou” no texto, o cliente do plano grande e a mensagem escrita de madrugada.

```py fila.py
import random

random.seed(7)              # mesma semente, mesmos sorteios
VAGAS = 20

def chamado(ordem):
    parou = random.random() < 0.15
    plano_grande = random.random() < 0.20
    madrugada = random.random() < 0.10
    chance = 0.04 + 0.45 * parou + 0.12 * plano_grande + 0.10 * madrugada
    return {"ordem": ordem, "parou": parou, "plano_grande": plano_grande,
            "madrugada": madrugada, "urgente": random.random() < chance}

dias = [[chamado(i) for i in range(random.randint(45, 75))] for _ in range(200)]
total = sum(len(d) for d in dias)
urgentes = sum(c["urgente"] for d in dias for c in d)
print(f"{total} chamados em {len(dias)} dias, {urgentes} urgentes")
```

```text
12290 chamados em 200 dias, 1762 urgentes
```

`random.random() < 0.15` sorteia um número entre 0 e 1 e responde “sim” em 15% das vezes. Em Python, `True` vale 1 na soma, e por isso dá para somar os urgentes.

Agora, quatro jeitos de escolher as 20 vagas. Cada um é uma **nota**: quem tem nota maior passa na frente.

```py fila.py
def recall_em_20(nota):
    vistos = 0
    for dia in dias:
        fila = sorted(dia, key=nota, reverse=True)
        vistos += sum(c["urgente"] for c in fila[:VAGAS])
    return vistos / urgentes

estrategias = {
    "sorteio":           lambda c: random.random(),
    "ordem de chegada":  lambda c: -c["ordem"],
    "regra: parou":      lambda c: c["parou"],
    "regra: 3 sinais":   lambda c: 4*c["parou"] + c["plano_grande"] + c["madrugada"],
    "escolha perfeita":  lambda c: c["urgente"],
}
for nome, nota in estrategias.items():
    print(f"{nome:<18}{recall_em_20(nota):.2f}")
```

```text
sorteio           0.32
ordem de chegada  0.31
regra: parou      0.65
regra: 3 sinais   0.76
escolha perfeita  1.00
```

Uma `lambda` é uma função curta, sem nome. Em caso de empate na nota, o `sorted` mantém a ordem original, ou seja, a de chegada.

## O que concluir

- A ordem de chegada empata com o **sorteio**. Ela não usa nenhuma informação sobre a urgência.
- Olhar uma palavra só já muda muito o resultado. Três sinais ajudam mais um pouco.
- A “escolha perfeita” é o **teto**. Aqui ela dá 1,00, porque nunca há mais de 20 urgentes num dia.
- Um modelo teria de disputar o espaço entre a regra de três sinais e o teto. É esse o ganho possível, e nada além dele.

A resposta do desafio, em uma frase: **é melhor que a ordem de chegada a fila que, com as mesmas 20 vagas, encontra uma parte maior dos urgentes.**

## Limitação

Os dados são inventados, e quem inventou sabia quais sinais importavam. Na vida real, os pesos da regra seriam um chute. Há outra falha: um chamado comum pode ficar para trás **todo dia**. Uma fila de verdade precisa de um limite de espera, como “ninguém passa de três dias”.

## Vá além

1. Troque as vagas para 10 e para 40. Em qual delas a boa ordem vale mais?
2. Some à nota os dias que o chamado já esperou, para ninguém ser esquecido.
3. Dê um custo a cada urgência perdida e compare as filas em reais.

> [!atencao] Guarde o número da regra
>
> Quando você treinar um [classificador de verdade](/conceitos/laboratorio-de-classificacao), a primeira pergunta será “venceu a regra?”. Quem não anotou a nota da regra não tem como responder.
