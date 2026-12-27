> [!definicao]
>
> O **`Dataset`** sabe entregar **um** exemplo pelo número. O **`DataLoader`** pega esses exemplos, **embaralha** e entrega em **lotes** (*batches*), prontos para a rede.

> [!analogia] O baralho e as mãos
>
> O baralho sabe duas coisas: **quantas cartas** tem e **qual é a carta** de cada posição. Quem embaralha e distribui é o **carteador**, cinco para cada um. Acabou o monte? Junte tudo, embaralhe de novo, e começa outra rodada. Se a mesa for grande, chame ajudantes para dar as cartas.

```animacao
baralho-e-as-maos-ml
```

## Dataset, DataLoader e collate_fn

Escrever um `Dataset` é escrever dois métodos:

```py tickets.py
import torch
from torch.utils.data import Dataset, DataLoader

class Tickets(Dataset):
    """Cada tíquete é uma lista de números de palavras, com tamanho variado."""
    def __init__(self, textos, setores):
        self.textos, self.setores = textos, setores

    def __len__(self):
        return len(self.textos)

    def __getitem__(self, i):
        return torch.tensor(self.textos[i]), self.setores[i]

dados = Tickets([[5, 2, 9], [7, 1], [3, 3, 8, 4], [6, 2], [9, 9, 1], [4]], [0, 1, 0, 1, 1, 0])
print(len(dados), "tíquetes | o de número 2:", dados[2])
```

```text
6 tíquetes | o de número 2: (tensor([3, 3, 8, 4]), 0)
```

Peça um lote, e aparece o primeiro problema:

```py
next(iter(DataLoader(dados, batch_size=3)))
```

```text
RuntimeError: stack expects each tensor to be equal size, but got [3] at entry 0 and [2] at entry 1
```

Três listas de tamanhos 3, 2 e 4 não formam uma tabela. Quem resolve é a **`collate_fn`**, a função que junta os exemplos. Ela completa os curtos com zero e devolve os tamanhos reais:

```py tickets.py
from torch.nn.utils.rnn import pad_sequence

def juntar(exemplos):
    textos, setores = zip(*exemplos)
    return (
        pad_sequence(textos, batch_first=True),
        torch.tensor([len(t) for t in textos]),
        torch.tensor(setores),
    )

textos, tamanhos, setores = next(iter(DataLoader(dados, batch_size=3, collate_fn=juntar)))
print(textos)
print("tamanhos:", tamanhos.tolist(), "| setores:", setores.tolist())
```

```text
tensor([[5, 2, 9, 0],
        [7, 1, 0, 0],
        [3, 3, 8, 4]])
tamanhos: [3, 2, 4] | setores: [0, 1, 0]
```

Esse enchimento se chama [padding](/conceitos/sequencias-mascaras-e-padding). Guarde os tamanhos: a rede precisa saber onde o texto acaba e o zero começa.

Se todos os exemplos têm a mesma forma, a junção padrão já serve, e o `TensorDataset` dispensa até a classe.

## Embaralhamento, lotes e workers

```py
gerador = torch.Generator().manual_seed(39)
carregador = DataLoader(range(10), batch_size=4, shuffle=True, generator=gerador)
for epoca in (1, 2):
    print(f"época {epoca}:", [lote.tolist() for lote in carregador])
```

```text
época 1: [[5, 8, 6, 2], [9, 4, 3, 0], [7, 1]]
época 2: [[7, 0, 8, 3], [2, 5, 9, 6], [1, 4]]
```

- **`shuffle=True`** muda a ordem a cada época. Sem isso, dados gravados por setor fariam a rede ver cem tíquetes de cobrança seguidos e esquecer os outros.
- **`batch_size`** é o tamanho da mão. Lote maior usa mais memória e dá um gradiente mais estável; lote menor dá mais passos por época.
- O **último lote** saiu menor. Com `drop_last=True`, ele é descartado.
- O **`generator`** com semente torna a ordem repetível.

**Workers** são processos que preparam lotes enquanto a rede treina. Valem a pena quando ler o exemplo é **lento**: abrir imagem, decodificar áudio. Aqui, uma pausa de 5 ms imita o disco:

```py lento.py
import time, torch
from torch.utils.data import Dataset, DataLoader

class DiscoLento(Dataset):
    def __len__(self):
        return 256

    def __getitem__(self, i):
        time.sleep(0.005)
        return torch.tensor([float(i)])

if __name__ == "__main__":
    for ajudantes in (0, 2):
        carregador = DataLoader(
            DiscoLento(), batch_size=32, num_workers=ajudantes, persistent_workers=ajudantes > 0
        )
        for _ in carregador:  # aquecimento: os processos nascem aqui
            pass
        t = time.perf_counter()
        for _ in carregador:
            pass
        print(f"{ajudantes} workers: {time.perf_counter() - t:.2f} s por época")
```

```bash
python lento.py
```

```text
0 workers: 1.33 s por época
2 workers: 0.66 s por época
```

Dois ajudantes cortaram a espera pela metade. Se os dados já estão na memória, eles **atrapalham**: criar processo e copiar dado também custa. Comece com 0, meça e só então suba.

O `if __name__ == "__main__"` é necessário: o processo ajudante importa o seu arquivo de novo, e sem essa linha começaria tudo outra vez.

## Transformações de treino e validação

Duas regras cabem aqui:

1. **O que tem sorteio só entra no treino.** Virar a foto, somar ruído: ajuda a rede a não decorar. Na validação, atrapalharia a comparação entre épocas.
2. **O que é medido nos dados vem só do treino.** A média e o desvio da validação não podem ajudar a preparar nada. Seria [vazamento](/conceitos/vazamento-de-dados-em-ml).

```py
class ComTransformacao(Dataset):
    def __init__(self, x, y, transformar):
        self.x, self.y, self.transformar = x, y, transformar
    def __len__(self):
        return len(self.x)
    def __getitem__(self, i):
        return self.transformar(self.x[i]), self.y[i]

torch.manual_seed(0)
x, y = torch.randn(100, 3) * 5 + 20, torch.randint(0, 2, (100,))
xt, xv, yt, yv = x[:80], x[80:], y[:80], y[80:]
media, desvio = xt.mean(0), xt.std(0)                    # só do treino

normalizar = lambda v: (v - media) / desvio
treino = ComTransformacao(xt, yt, lambda v: normalizar(v) + 0.1 * torch.randn(3))
validacao = ComTransformacao(xv, yv, normalizar)

torch.set_printoptions(precision=2)
print("treino, duas leituras:   ", treino[0][0], treino[0][0])
print("validação, duas leituras:", validacao[0][0], validacao[0][0])
```

```text
treino, duas leituras:    tensor([-1.22, -1.21, -0.39]) tensor([-1.23, -1.08, -0.41])
validação, duas leituras: tensor([-1.70, -1.84, -0.08]) tensor([-1.70, -1.84, -0.08])
```

O mesmo exemplo de treino sai um pouco diferente a cada leitura. O de validação é sempre igual.

> [!nao] Um Dataset só, dividido depois
>
> Com `random_split`, treino e validação dividem o **mesmo** objeto e a mesma transformação. O ruído do treino vai junto para a validação. Crie dois Datasets, cada um com a sua.

> [!atencao] Olhe um lote antes de treinar
>
> Imprima formas, tipos, mínimo, máximo e alguns rótulos do primeiro lote. Parte dos treinos que “não aprendem” tem o defeito ali: rótulo trocado, imagem de 0 a 255 em vez de 0 a 1, coluna fora de lugar.
