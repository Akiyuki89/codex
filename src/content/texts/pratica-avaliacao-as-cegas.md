> [!definicao]
>
> Nesta prática, você compara dois candidatos **sem saber quem é quem**, inverte a ordem para achar escolhas falsas e decide, por uma regra escrita antes, se há motivo para treinar.

> [!analogia] O violino atrás da cortina
>
> Para escolher o músico, a orquestra põe uma cortina no palco. O júri ouve e não vê. Depois, os dois tocam de novo, **na ordem trocada**. O jurado que preferiu “o primeiro” nas duas vezes não escolheu um violinista: escolheu uma cadeira.

```animacao
violino-atras-da-cortina-ml
```

## O desafio

Avalie anonimamente dois candidatos, inverta a ordem e examine discordâncias. Só proponha treino se as preferências forem consistentes.

## 1. As fichas, sem a origem

São 60 pedidos e duas respostas para cada: a do prompt **atual** e a do **novo**. Cada par vira duas fichas, uma em cada ordem. As fichas são embaralhadas, e a chave vai para outro arquivo.

```py
import csv, json, random

r = random.Random(64)
respostas = {
    f"p{i:02}": {
        "atual": f"[resposta do prompt atual ao pedido {i}]",
        "novo": f"[resposta do prompt novo ao pedido {i}]",
    }
    for i in range(60)
}
fichas, chave = [], {}
for pedido, par in respostas.items():
    primeiro = r.choice(["atual", "novo"])
    segundo = "novo" if primeiro == "atual" else "atual"
    for a, b in ((primeiro, segundo), (segundo, primeiro)):
        codigo = f"{r.randrange(16**6):06x}"
        fichas.append(
            {"ficha": codigo, "resposta_1": par[a], "resposta_2": par[b], "escolha": ""}
        )
        chave[codigo] = {"pedido": pedido, "1": a, "2": b}
r.shuffle(fichas)
with open("fichas.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fichas[0])
    w.writeheader()
    w.writerows(fichas)
json.dump(chave, open("chave.json", "w"))
print(len(fichas), "fichas. Colunas que o avaliador vê:", list(fichas[0]))
```

```text
120 fichas. Colunas que o avaliador vê: ['ficha', 'resposta_1', 'resposta_2', 'escolha']
```

Aqui, os textos entre colchetes ficam no lugar das respostas. No uso real, confira se elas não **denunciam** a origem, com uma assinatura ou um cacoete.

## 2. A regra, antes dos votos

```text
Treinar só se as três coisas acontecerem:
1. cada avaliador mantém a escolha em pelo menos 80% dos pares, com a ordem invertida
2. os dois concordam em pelo menos 70% dos pares em que ambos foram firmes
3. o intervalo de 95% da taxa de vitória do novo fica todo acima de 50%
```

## 3. Dois avaliadores

Os avaliadores são **simulados**, para o exemplo rodar sozinho. Lia lê com atenção. Rui tem pressa e pende para a primeira resposta. Os dois acham a nova um pouco melhor na média. Com gente de verdade, você leria aqui a coluna `escolha` do CSV.

```py
import numpy as np

rng = np.random.default_rng(65)
melhora = dict(
    zip(respostas, rng.normal(0.5, 1.5, 60))
)  # quanto o novo é melhor em cada pedido

def votar(ficha, puxa_primeiro, firmeza):
    k = chave[ficha["ficha"]]
    lado = 1 if k["1"] == "novo" else -1
    empurrao = firmeza * lado * melhora[k["pedido"]] + puxa_primeiro
    return "1" if rng.random() < 1 / (1 + np.exp(-empurrao)) else "2"

votos = {
    "Lia": {f["ficha"]: votar(f, 0.0, 3.0) for f in fichas},
    "Rui": {f["ficha"]: votar(f, 1.5, 1.5) for f in fichas},
}
for nome, v in votos.items():
    print(
        nome,
        "escolheu a primeira em",
        f"{np.mean([x == '1' for x in v.values()]):.0%} das fichas",
    )
```

```text
Lia escolheu a primeira em 50% das fichas
Rui escolheu a primeira em 69% das fichas
```

Cada resposta aparece na frente exatamente metade das vezes. Quem escolhe a primeira muito acima de 50% está votando na **posição**.

## 4. Abrir a chave e procurar contradições

```py
def firmes(v):  # pedidos em que a escolha resistiu à inversão
    por_pedido = {}
    for ficha, escolha in v.items():
        por_pedido.setdefault(chave[ficha]["pedido"], []).append(chave[ficha][escolha])
    return {p: e[0] for p, e in por_pedido.items() if e[0] == e[1]}

F = {nome: firmes(v) for nome, v in votos.items()}
for nome, f in F.items():
    print(f"{nome}: firme em {len(f)} de 60 ({len(f) / 60:.0%})")
ambos = sorted(set(F["Lia"]) & set(F["Rui"]))
iguais = [p for p in ambos if F["Lia"][p] == F["Rui"][p]]
print(
    f"os dois firmes em {len(ambos)} pedidos; concordam em {len(iguais)} ({len(iguais) / len(ambos):.0%})"
)
print("discordâncias entre os dois:", [p for p in ambos if p not in iguais])
mudou = [p for p in respostas if p not in F["Rui"]]
forca = lambda ps: np.mean([abs(melhora[p]) for p in ps])
print(
    f"Rui mudou de lado em {len(mudou)} pedidos. Diferença real entre as respostas: {forca(mudou):.1f}"
    f" nesses, e {forca(F['Rui']):.1f} nos em que foi firme"
)
```

```text
Lia: firme em 50 de 60 (83%)
Rui: firme em 33 de 60 (55%)
os dois firmes em 28 pedidos; concordam em 28 (100%)
discordâncias entre os dois: []
Rui mudou de lado em 27 pedidos. Diferença real entre as respostas: 0.9 nesses, e 1.7 nos em que foi firme
```

Entre pares firmes, os dois nunca discordaram. A discordância que importa estava **dentro** do Rui: ele muda de lado justamente quando as respostas são parecidas, porque aí a posição decide por ele. A última linha só existe na simulação. Com gente de verdade, leia alguns desses pares em voz alta.

## 5. Aplicar a regra

```py
from scipy.stats import binomtest

venceu = sum(F["Lia"][p] == "novo" for p in iguais)
ic = binomtest(venceu, len(iguais)).proportion_ci(method="wilson")
regras = {
    "firmeza de 80%": min(len(f) for f in F.values()) / 60 >= 0.8,
    "concordância de 70%": len(iguais) / len(ambos) >= 0.7,
    "novo acima de 50%": ic.low > 0.5,
}
print(
    f"o novo venceu {venceu} de {len(iguais)} ({venceu / len(iguais):.0%}, entre {ic.low:.0%} e {ic.high:.0%})"
)
for nome, ok in regras.items():
    print("passa " if ok else "FALHA ", nome)
print("decisão:", "propor treino" if all(regras.values()) else "não treinar ainda")
```

```text
o novo venceu 20 de 28 (71%, entre 53% e 85%)
FALHA  firmeza de 80%
passa  concordância de 70%
passa  novo acima de 50%
decisão: não treinar ainda
```

## O que concluir

- O novo venceu com folga entre os pares em que os dois foram firmes e concordaram. Quem olhasse só esse número já começaria a treinar.
- A regra 1 barrou: o Rui mudou de lado em muitos pares quando a ordem mudou. Os votos dele misturam opinião com posição.
- O próximo passo é barato: rever a rubrica com o Rui, ou trocar o avaliador, e repetir. Treinar agora ensinaria ao modelo um pouco do viés.
- E, mesmo se a regra passasse, o prompt novo **já é** melhor. Publicar o prompt sai mais barato que treinar. O treino só se justifica se sobrar um defeito que o prompt não resolve.

## Limitação

Os avaliadores são simulados, e o tamanho do viés do Rui foi escolhido para aparecer. Gente de verdade também cansa, aprende no meio do caminho e reconhece a ficha repetida. Separe as duas ordens por algumas horas ou use pessoas diferentes para cada uma. E 60 pedidos de um só tipo não representam o produto inteiro.

## Vá além

1. Troque o Rui por alguém sem viés (`puxa_primeiro=0`). Quais regras passam?
2. Aumente para 200 pedidos. O que muda no intervalo?
3. Permita o empate. Onde entram os empates na regra 2?

> [!atencao] Contradição não é preguiça
>
> Quando os dois avaliadores mudam de lado no mesmo pedido, as respostas devem ser equivalentes. Esses pedidos não servem de par de treino: ensinariam ao modelo uma preferência que não existe.
