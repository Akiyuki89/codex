> [!definicao]
>
> Da mesma foto dá para pedir coisas diferentes: **classificar** (o que é?), **recuperar** (o que se parece com isto?), **detectar** (onde está cada coisa?) e **segmentar** (qual é o contorno exato?). Cada pedido tem a sua medida de acerto.

> [!analogia] Achar o personagem no livro cheio de gente
>
> “Ele **está** nesta página?” é classificação. “Faça um **círculo** em volta dele” é detecção. “**Pinte** só ele, sem borrar o vizinho” é segmentação. Cada tarefa dá mais trabalho que a anterior, e um círculo torto que pega meia multidão não vale como acerto.

```animacao
personagem-no-livro-ml
```

## Classificação e recuperação por imagem

A **classificação** entrega uma etiqueta para a foto inteira. É a tarefa das [redes de imagem](/conceitos/cnn-resnet-e-vision-transformer) que você já viu.

A **recuperação** não usa etiqueta: compara. A penúltima camada da rede resume a foto em um vetor, o [embedding](/conceitos/embeddings). Fotos parecidas têm vetores próximos.

```py
import torch
from torch import nn
from sklearn.datasets import load_digits

X, y = load_digits(return_X_y=True)
X, y = torch.tensor(X / 16, dtype=torch.float32), torch.tensor(y)
torch.manual_seed(41)
corpo = nn.Sequential(nn.Linear(64, 64), nn.ReLU(), nn.Linear(64, 16))
saida = nn.Linear(16, 10)
otim = torch.optim.Adam([*corpo.parameters(), *saida.parameters()], lr=3e-3)
for _ in range(400):
    i = torch.randint(0, 1400, (64,))
    otim.zero_grad()
    nn.functional.cross_entropy(saida(torch.relu(corpo(X[i]))), y[i]).backward()
    otim.step()

with torch.no_grad():
    v = nn.functional.normalize(corpo(X), dim=1)
for consulta in (1500, 1600, 1700):
    perto = (v[:1400] @ v[consulta]).topk(5).indices
    print(f"procuro parecidos com um {y[consulta].item()}: achei", y[perto].tolist())
```

```text
procuro parecidos com um 1: achei [8, 9, 8, 8, 8]
procuro parecidos com um 2: achei [2, 2, 2, 2, 2]
procuro parecidos com um 5: achei [5, 5, 5, 5, 5]
```

A primeira busca errou: pediu um “1” e trouxe quase só “8”. A ordem vem da semelhança que a rede aprendeu, e ela também se confunde.

A grande vantagem: um item novo entra no catálogo **sem treinar de novo**. Basta calcular o vetor dele.

## Detecção, caixas, IoU e mAP

Uma detecção é uma **caixa** (quatro números), uma **classe** e uma **confiança**. Quando uma caixa está certa? Mede-se a sobreposição com a caixa verdadeira pela **IoU** (*intersection over union*):

```text
IoU = área que as duas têm em comum ÷ área que as duas cobrem juntas
```

```py
def iou(a, b):  # caixa = (x1, y1, x2, y2)
    larg = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    alt = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    comum = larg * alt
    area = lambda c: (c[2] - c[0]) * (c[3] - c[1])
    return comum / (area(a) + area(b) - comum)

certa = (10, 10, 50, 50)
for nome, c in [
    ("igual", (10, 10, 50, 50)),
    ("deslocada", (20, 20, 60, 60)),
    ("enorme", (0, 0, 100, 100)),
    ("longe", (60, 60, 90, 90)),
]:
    print(f"{nome:<10} IoU {iou(certa, c):.2f}")
```

```text
igual      IoU 1.00
deslocada  IoU 0.39
enorme     IoU 0.16
longe      IoU 0.00
```

A deslocada parece boa no olho e tem só 0,39. A “enorme” contém o objeto inteiro e tira 0,16: caixa folgada não ganha ponto. Um corte comum é aceitar com **IoU ≥ 0,5**.

Com o corte definido, volta a velha dupla [precisão e recall](/conceitos/matriz-de-confusao-precisao-e-recall). A **AP** (*average precision*) percorre as detecções da mais confiante para a menos e resume a curva em um número. O **mAP** é a média da AP entre as classes.

```py
def ap(deteccoes, verdade, corte=0.5):  # deteccoes: (confiança, caixa)
    usadas, acertos, pontos = set(), 0, []
    for n, (conf, caixa) in enumerate(sorted(deteccoes, reverse=True), 1):
        k = max(range(len(verdade)), key=lambda j: iou(caixa, verdade[j]))
        if iou(caixa, verdade[k]) >= corte and k not in usadas:
            usadas.add(k)
            acertos += 1
        pontos.append((acertos / len(verdade), acertos / n))  # recall, precisão
    area, antes = 0, 0
    for i, (r, _) in enumerate(pontos):
        area += (r - antes) * max(p for _, p in pontos[i:])
        antes = r
    return area

gatos = [(10, 10, 50, 50), (60, 60, 90, 90)]
achados = [
    (0.95, (12, 11, 52, 49)),
    (0.90, (11, 10, 50, 52)),
    (0.60, (58, 62, 91, 90)),
    (0.30, (0, 70, 20, 90)),
]
print("AP dos gatos:", round(ap(achados, gatos), 3))
print("sem a caixa repetida:", round(ap([achados[0], *achados[2:]], gatos), 3))
```

```text
AP dos gatos: 0.833
sem a caixa repetida: 1.0
```

A segunda detecção caiu em cima de um gato **já encontrado** e contou como erro. Por isso os detectores limpam caixas repetidas com a **supressão de não máximos** (*NMS*): entre caixas muito sobrepostas, fica só a mais confiante. Alguns modelos novos aprendem a não repetir e dispensam essa etapa.

Leia sempre o corte junto da nota. **mAP@50** aceita IoU de 0,5. **mAP@50:95** é a média de cortes de 0,5 a 0,95, e sai bem menor para o mesmo modelo.

## Segmentação e Dice

A **segmentação** pinta: cada pixel recebe uma classe. A resposta é uma **máscara** do tamanho da imagem. O **Dice** mede a sobreposição:

```text
Dice = 2 × pixels em comum ÷ (pixels da máscara A + pixels da máscara B)
```

```py
verdade = torch.zeros(100, 100)
verdade[40:50, 40:50] = 1  # tumor pequeno: 100 de 10.000 pixels
boa = torch.zeros(100, 100)
boa[41:51, 41:51] = 1
nada = torch.zeros(100, 100)
dice = lambda a, b: (2 * (a * b).sum() / (a.sum() + b.sum())).item()
for nome, m in [("quase certa", boa), ("não achou nada", nada)]:
    print(
        f"{nome:<15} acerto de pixels {(m == verdade).float().mean():.1%} | Dice {dice(m, verdade):.2f}"
    )
```

```text
quase certa     acerto de pixels 99.6% | Dice 0.81
não achou nada  acerto de pixels 99.0% | Dice 0.00
```

Quem **não achou nada** acertou 99% dos pixels, porque quase tudo é fundo. O Dice dá zero para ele. É a mesma armadilha das [classes desbalanceadas](/conceitos/classes-desbalanceadas).

| Tarefa | Saída | Medida |
| --- | --- | --- |
| Classificação | Uma etiqueta | Acerto, F1 |
| Recuperação | Lista ordenada | Recall nos k primeiros |
| Detecção | Caixas com classe e confiança | mAP, dizendo o corte de IoU |
| Segmentação | Uma máscara | Dice ou IoU por classe |

> [!sim] Peça a tarefa mais barata que resolve
>
> Contar carros no pátio pede detecção. Saber se **há** um carro pede só classificação. Rotular máscaras à mão custa muito mais que rotular caixas, e caixas custam mais que etiquetas.

> [!atencao] Dice e IoU contam a mesma história
>
> Um vira o outro: Dice = 2 × IoU ÷ (1 + IoU). O Dice sai sempre maior ou igual. Antes de comparar dois trabalhos, veja **qual** dos dois cada um publicou.
