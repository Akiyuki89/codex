> [!definicao]
>
> Uma **convolução** passa um **filtro pequeno** por toda a imagem e anota, em cada posição, o quanto aquele pedaço **se parece com o que o filtro procura**. O resultado é um **mapa de ativação**: um mapa de onde o padrão apareceu.

> [!analogia] A lanterna na parede escura
>
> A sala está escura, e há um desenho enorme na parede. A sua lanterna ilumina **um palmo por vez**. Você varre da esquerda para a direita, de cima para baixo, procurando **quinas**, e marca num papel onde achou. A lanterna é sempre a mesma, em todo canto. O papel marcado é o mapa.

```animacao
lanterna-na-parede-ml
```

## Canais, resolução e normalização

Cada ponto da foto (*pixel*) é um número de 0 a 255 por **canal** de cor: vermelho, verde e azul. A **resolução** é a quantidade de pontos: altura × largura.

```py
import torch
from torch import nn

torch.manual_seed(41)
fotos = torch.randint(0, 256, (16, 3, 32, 48))  # lote, canais, altura, largura
print(fotos.shape, "|", fotos[0].numel(), "números por foto")

x = fotos.float() / 255  # de 0 a 1
media, desvio = x.mean((0, 2, 3)), x.std((0, 2, 3))  # um valor por canal, só do treino
x = (x - media[:, None, None]) / desvio[:, None, None]
print(
    "média por canal:",
    [f"{abs(v):.2f}" for v in x.mean((0, 2, 3)).tolist()],
    "| desvio:",
    [f"{v:.2f}" for v in x.std((0, 2, 3)).tolist()],
)
```

```text
torch.Size([16, 3, 32, 48]) | 4608 números por foto
média por canal: ['0.00', '0.00', '0.00'] | desvio: ['1.00', '1.00', '1.00']
```

Dobrar a resolução em cada lado **quadruplica** os números. Comece com imagem pequena e aumente só se o detalhe fizer falta.

Por que não usar uma [rede densa](/conceitos/rede-neural-densa)? Uma foto de 224 × 224 colorida tem 150.528 números. Uma única camada com mil neurônios teria 150 milhões de pesos. E um gato no canto esquerdo teria de ser aprendido de novo no canto direito.

## Convolução, stride, padding e pooling

O filtro (*kernel*) é uma tabelinha. Em cada posição, multiplique casa com casa e some. Este procura a **borda** entre escuro, à esquerda, e claro, à direita:

```py
imagem = torch.tensor([[0, 0, 0, 9, 9, 9]] * 4).float()
filtro = torch.tensor([[-1.0, 0, 1]] * 3)
mapa = nn.functional.conv2d(imagem[None, None], filtro[None, None])[0, 0]
print(imagem.int().tolist()[0], "x 4 linhas")
print(mapa.int().tolist())
```

```text
[0, 0, 0, 9, 9, 9] x 4 linhas
[[0, 27, 27, 0], [0, 27, 27, 0]]
```

O mapa deu zero onde a imagem é lisa e 27 onde o claro começa. Este filtro foi escrito à mão. Na rede, os números do filtro são **pesos**: o treino descobre o que vale a pena procurar.

O tamanho da saída segue uma conta, com divisão arredondada para baixo:

```text
saída = (entrada + 2 × padding − filtro) ÷ stride + 1
```

```py
x = torch.randn(1, 3, 32, 32)
for nome, camada in [
    ("filtro 3", nn.Conv2d(3, 8, 3)),
    ("filtro 3, padding 1", nn.Conv2d(3, 8, 3, padding=1)),
    ("filtro 3, padding 1, stride 2", nn.Conv2d(3, 8, 3, padding=1, stride=2)),
    ("max pooling 2", nn.MaxPool2d(2)),
]:
    print(
        f"{nome:<30} {tuple(camada(x).shape)} | {sum(p.numel() for p in camada.parameters())} pesos"
    )
```

```text
filtro 3                       (1, 8, 30, 30) | 224 pesos
filtro 3, padding 1            (1, 8, 32, 32) | 224 pesos
filtro 3, padding 1, stride 2  (1, 8, 16, 16) | 224 pesos
max pooling 2                  (1, 3, 16, 16) | 0 pesos
```

- **Padding**: uma moldura de zeros em volta, para a borda também ser vista e o tamanho não encolher.
- **Stride**: o passo da lanterna. Com 2, ela pula uma casa, e o mapa sai com metade do lado.
- **Pooling**: resume cada quadradinho em um número. O **máximo** responde “o padrão apareceu por aqui?”, sem ligar para a posição exata.

Repare nos pesos: 224, para qualquer tamanho de imagem. São 8 filtros de 3 × 3 × 3 mais 8 biases.

## Campo receptivo e mapas de ativação

**Campo receptivo** é o pedaço da foto que influencia **um** ponto do mapa. Dá para medir: peça o gradiente de um ponto da saída e veja quais pixels ele alcança.

```py
def campo(*camadas):
    rede = nn.Sequential(*camadas).double()
    x = torch.randn(1, 1, 41, 41, dtype=torch.double, requires_grad=True)
    s = rede(x)
    s[0, 0, s.shape[2] // 2, s.shape[3] // 2].backward()
    linhas = (x.grad[0, 0].abs().sum(1) > 0).sum().item()
    return f"{linhas} x {linhas}"

conv = lambda **k: nn.Conv2d(1, 1, 3, padding=1, **k)
print("1 convolução:              ", campo(conv()))
print("3 convoluções:             ", campo(conv(), conv(), conv()))
print("3 convoluções com stride 2:", campo(conv(stride=2), conv(stride=2), conv(stride=2)))
```

```text
1 convolução:               3 x 3
3 convoluções:              7 x 7
3 convoluções com stride 2: 15 x 15
```

Um ponto da primeira camada vê 3 × 3 pixels: dá para achar uma quina, e não um gato. As camadas seguintes juntam quinas em formas, e formas em objetos. Se o objeto é maior que o campo receptivo, nenhum neurônio o vê por inteiro.

Olhar os **mapas de ativação** ajuda a investigar. Se o mapa de um classificador de cachorro acende na **grama**, ele aprendeu o cenário, e não o bicho.

> [!nao] Normalizar com números de outro lugar
>
> Modelo pronto espera a mesma média e o mesmo desvio com que foi treinado. Usar os seus é entregar uma foto com a cor errada. A documentação do modelo traz os valores.

> [!atencao] No código, é uma correlação
>
> Na matemática, a convolução vira o filtro de cabeça para baixo antes de multiplicar. As bibliotecas de rede não viram. Como os pesos são aprendidos, tanto faz. Só importa se você copiar um filtro de um livro de processamento de sinais.
