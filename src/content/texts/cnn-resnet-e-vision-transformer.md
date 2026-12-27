> [!definicao]
>
> Uma **CNN** (rede neural convolucional) empilha [convoluções](/conceitos/convolucao-e-imagens). A **ResNet** é uma CNN com atalhos. O **Vision Transformer** (ViT) corta a imagem em pedaços e deixa todos conversarem entre si. As três respondem à mesma pergunta: o que há nesta foto?

> [!analogia] O quebra-cabeça
>
> Há quem monte juntando **peças vizinhas**: um olho aqui, uma orelha ali, até sair o gato. É a CNN. Há quem espalhe **todas as peças** na mesa e olhe qualquer uma junto com qualquer outra. É o ViT. O segundo é mais livre e precisa de **muito mais prática** para saber onde olhar.

```animacao
quebra-cabeca-ml
```

## CNN e ResNet

O desenho clássico: a imagem **diminui**, e a quantidade de mapas **aumenta**. No fim, uma média por mapa e uma camada densa.

```py visao.py
import torch
from torch import nn

def bloco(entra, sai, stride=1):
    return nn.Sequential(
        nn.Conv2d(entra, sai, 3, stride=stride, padding=1, bias=False),
        nn.BatchNorm2d(sai),
        nn.ReLU(),
    )

class Residual(nn.Module):
    def __init__(self, n):
        super().__init__()
        self.caminho = nn.Sequential(
            bloco(n, n), nn.Conv2d(n, n, 3, padding=1, bias=False), nn.BatchNorm2d(n)
        )

    def forward(self, x):
        return torch.relu(x + self.caminho(x))  # o atalho

def cnn(classes=10):
    corpo = nn.Sequential(
        bloco(1, 16),
        Residual(16),
        bloco(16, 32, stride=2),
        Residual(32),
        nn.AdaptiveAvgPool2d(1),
        nn.Flatten(),
    )
    return nn.Sequential(corpo, nn.Linear(32, classes))

x, rede = torch.randn(2, 1, 8, 8), cnn()
for camada in rede[0]:
    x = camada(x)
    print(f"{type(camada).__name__:<18} {tuple(x.shape)}")
```

```text
Sequential         (2, 16, 8, 8)
Residual           (2, 16, 8, 8)
Sequential         (2, 32, 4, 4)
Residual           (2, 32, 4, 4)
AdaptiveAvgPool2d  (2, 32, 1, 1)
Flatten            (2, 32)
```

O `x + caminho(x)` é a [conexão residual](/conceitos/rede-neural-densa). Antes dela, empilhar mais camadas chegava a **piorar** até a perda de treino. O artigo da ResNet, de 2015, mostrou redes de mais de cem camadas treinando com esse atalho.

## Vision Transformer e patches

O ViT trata a foto como uma frase. Cada **patch** (quadradinho) é uma “palavra”:

```py visao.py
class ViT(nn.Module):
    def __init__(self, lado=8, patch=2, n=48, classes=10):
        super().__init__()
        self.cortar = nn.Conv2d(1, n, patch, stride=patch)  # corta e projeta de uma vez
        self.posicao = nn.Parameter(torch.randn(1, (lado // patch) ** 2, n) * 0.02)
        camada = nn.TransformerEncoderLayer(
            n, nhead=4, dim_feedforward=96, dropout=0.0, batch_first=True, norm_first=True
        )
        self.corpo = nn.TransformerEncoder(camada, num_layers=2, enable_nested_tensor=False)
        self.saida = nn.Linear(n, classes)

    def forward(self, x):
        p = self.cortar(x).flatten(2).transpose(1, 2)  # (lote, patches, n)
        return self.saida(self.corpo(p + self.posicao).mean(1))

vit = ViT()
print("patches:", vit.cortar(torch.randn(1, 1, 8, 8)).flatten(2).transpose(1, 2).shape)
print(
    "pesos: CNN",
    sum(p.numel() for p in rede.parameters()),
    "| ViT",
    sum(p.numel() for p in vit.parameters()),
)
```

```text
patches: torch.Size([1, 16, 48])
pesos: CNN 28410 | ViT 39418
```

Um truque: convolução com stride igual ao tamanho do filtro **corta** a imagem em quadrados sem sobra. O vetor de **posição** conta onde cada pedaço estava; sem ele, a foto embaralhada daria a mesma resposta. O que acontece no meio está em [atenção](/conceitos/atencao-em-transformers).

Os dois com poucos e com mais exemplos:

```py visao.py
from sklearn.datasets import load_digits

X, y = load_digits(return_X_y=True)
X, y = torch.tensor(X / 16, dtype=torch.float32).view(-1, 1, 8, 8), torch.tensor(y)
ordem = torch.randperm(len(X), generator=torch.Generator().manual_seed(0))
X, y = X[ordem], y[ordem]
Xv, yv = X[1300:], y[1300:]

def treinar(rede, Xt, yt, passos=300, grupos=None, congelado=False):
    otim = torch.optim.AdamW(grupos or rede.parameters(), lr=2e-3)
    rede.train()
    if congelado:
        rede[0].eval()  # a BatchNorm do corpo também para
    for _ in range(passos):
        i = torch.randint(0, len(Xt), (64,))
        otim.zero_grad()
        nn.functional.cross_entropy(rede(Xt[i]), yt[i]).backward()
        otim.step()
    return rede

def acerto(rede, X=Xv, y=yv):
    rede.eval()
    with torch.inference_mode():
        return (rede(X).argmax(1) == y).float().mean().item()

for n in (50, 200, 1300):
    linha = []
    for criar in (cnn, ViT):
        notas = []
        for s in range(3):
            torch.manual_seed(s)
            notas.append(acerto(treinar(criar(), X[:n], y[:n])))
        linha.append(sum(notas) / 3)
    print(f"{n:5} exemplos: CNN {linha[0]:.1%} | ViT {linha[1]:.1%}")
```

```text
   50 exemplos: CNN 70.6% | ViT 51.0%
  200 exemplos: CNN 93.5% | ViT 76.5%
 1300 exemplos: CNN 99.0% | ViT 92.3%
```

A CNN já nasce sabendo que **vizinhos importam** e que um padrão vale em qualquer canto. O ViT precisa aprender isso com exemplos. Daí a fama: com pouco dado, CNN; com dado aos montes ou modelo **pré-treinado**, o ViT disputa e passa. Aqui os dígitos são minúsculos, e o teste mostra só a primeira metade da história.

## Transfer learning e descongelamento gradual

**Transfer learning** é começar de uma rede que **já sabe enxergar**. As primeiras camadas procuram bordas e curvas, que servem para quase tudo. Troca-se só a última.

Vamos simular. A tarefa antiga tem muitos exemplos: dígitos vistos **no espelho**. A tarefa nova são os dígitos normais, com **20 imagens no total**, duas por número em média.

```py visao.py
Xn, yn = X[:20], y[:20]  # a tarefa nova
r = {"do zero": [], "só a saída": [], "gradual": []}
for s in range(5):
    torch.manual_seed(s)
    r["do zero"].append(acerto(treinar(cnn(), Xn, yn)))

    rede = treinar(cnn(), X[:1300].flip(3), y[:1300])  # a tarefa antiga: no espelho
    rede[1] = nn.Linear(32, 10)  # saída nova, corpo congelado
    for p in rede[0].parameters():
        p.requires_grad = False
    treinar(
        rede, Xn, yn, 300, grupos=[{"params": rede[1].parameters(), "lr": 1e-2}], congelado=True
    )
    r["só a saída"].append(acerto(rede))

    for p in rede[0].parameters():  # descongela, com taxa 10 vezes menor
        p.requires_grad = True
    treinar(
        rede,
        Xn,
        yn,
        100,
        grupos=[{"params": rede[0].parameters(), "lr": 2e-4}, {"params": rede[1].parameters()}],
    )
    r["gradual"].append(acerto(rede))
for nome, v in r.items():
    print(f"{nome:<11} média {sum(v) / 5:.1%} | de {min(v):.1%} a {max(v):.1%}")
```

```text
do zero     média 53.1% | de 46.7% a 58.1%
só a saída  média 65.3% | de 58.4% a 70.0%
gradual     média 70.4% | de 65.6% a 74.2%
```

Mesmo só trocando a saída, a rede que veio do espelho passou a que nasceu do zero. Soltar o corpo com taxa baixa deu mais um passo. O roteiro geral:

**Descongelamento gradual**

```fluxo
Congele o corpo e treine só a camada nova
Solte as últimas camadas do corpo, com taxa de aprendizado bem menor
Solte o resto, se a validação ainda melhorar
```

A taxa menor protege o que já foi aprendido. Soltar tudo de cara, com taxa alta, pode apagar a memória da rede nos primeiros passos.

A ajuda depende do **parentesco** entre as tarefas. Quando troquei o espelho por dígitos com as **cores invertidas**, a vantagem sumiu: as bordas que a rede sabia procurar eram outras.

> [!sim] Comece de um modelo pronto
>
> Para fotos do mundo real, uma rede pré-treinada com a última camada trocada é o primeiro experimento a fazer. Confira a **licença** dos pesos e a normalização que ela espera.

> [!atencao] BatchNorm congelada ainda se mexe
>
> `requires_grad = False` para os pesos, e as médias da [BatchNorm](/conceitos/regularizacao-em-redes-neurais) continuam sendo atualizadas em modo `train()`. Para congelar de verdade, coloque o corpo em `eval()`.
