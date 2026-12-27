> [!definicao]
>
> Um **tensor** é um bloco de números com qualquer quantidade de eixos: uma lista, uma tabela, uma pilha de tabelas. É o [array do NumPy](/conceitos/arrays-no-numpy) com duas novidades: pode morar na **placa de vídeo** e sabe **lembrar as contas** para calcular gradientes.

> [!analogia] A barra de chocolate
>
> Uma barra tem 12 quadradinhos em fila de fábrica. Você pode olhar para ela como **3 fileiras de 4** ou **2 fileiras de 6**. Ninguém mexeu no chocolate: mudou o jeito de contar. Só que, se alguém **girar** a barra, a ordem de leitura muda, e aí pode ser preciso recortar e montar de novo.

```animacao
barra-de-chocolate-ml
```

## Construção, dtype e device

Todo tensor responde a três perguntas: qual a **forma** (*shape*), qual o **tipo** (*dtype*) e onde **mora** (*device*).

```py
import torch

precos = torch.tensor([[10.0, 12.5], [8.0, 9.9], [7.5, 6.0]])
print(precos.shape, precos.dtype, precos.device)

print(torch.tensor([1, 2, 3]).dtype, "| inteiros viram int64")
print(torch.zeros(2, 3).shape, torch.arange(6).tolist())
print("memória:", precos.element_size() * precos.numel(), "bytes")
```

```text
torch.Size([3, 2]) torch.float32 cpu
torch.int64 | inteiros viram int64
torch.Size([2, 3]) [0, 1, 2, 3, 4, 5]
memória: 24 bytes
```

- **`float32`** é o padrão para pesos e entradas. Ocupa metade do `float64` do NumPy.
- **`int64`** é o tipo dos rótulos de classe e dos IDs de palavras.
- **`cpu`** ou **`cuda`** dizem em que memória os números estão. Dois tensores só se encontram em uma conta se morarem no **mesmo lugar**.

O padrão que funciona com e sem placa de vídeo:

```py
device = "cuda" if torch.cuda.is_available() else "cpu"
precos = precos.to(device)
print("vou usar:", device)
```

```text
vou usar: cpu
```

Misturar tipos é um tropeço comum. O erro é este:

```py
pesos = torch.randn(2, 4)
torch.tensor([[1, 2]]) @ pesos
```

```text
RuntimeError: expected m1 and m2 to have the same dtype, but got: long int != float
```

A cura é converter: `torch.tensor([[1, 2]]).float() @ pesos`.

## View, reshape, permute e contiguidade

Na memória, os números ficam em **fila única**. A forma é só a instrução de leitura.

```py
barra = torch.arange(12)
tabela = barra.view(3, 4)
print(tabela)
print("2 x 6:", barra.view(2, -1).shape, "| -1 quer dizer: descubra você")
tabela[0, 0] = 99
print("a barra viu a mudança?", barra[0].item())
```

```text
tensor([[ 0,  1,  2,  3],
        [ 4,  5,  6,  7],
        [ 8,  9, 10, 11]])
2 x 6: torch.Size([2, 6]) | -1 quer dizer: descubra você
a barra viu a mudança? 99
```

O **`view`** não copia nada. Mexer em um mexe no outro.

O **`permute`** troca a ordem dos eixos. É o que se faz com fotos: muitas bibliotecas entregam altura × largura × cor, e o PyTorch espera cor primeiro.

```py
foto = torch.zeros(32, 48, 3)               # altura, largura, cor
print(foto.permute(2, 0, 1).shape)          # cor, altura, largura
```

```text
torch.Size([3, 32, 48])
```

Agora a pegadinha. Depois do `permute`, a ordem de leitura pula de um lado para o outro na memória. O tensor deixa de ser **contíguo**, e o `view` se recusa:

```py
girada = tabela.permute(1, 0)
print("contíguo?", girada.is_contiguous())
girada.view(12)
```

```text
contíguo? False
RuntimeError: view size is not compatible with input tensor's size and stride (at least one dimension spans across two contiguous subspaces). Use .reshape(...) instead.
```

A mensagem já traz a saída: use `reshape`. Ele tenta não copiar e, se não der, **copia** na ordem nova.

```py
print(girada.reshape(12))
print("view(4, 3) seria outra coisa:")
print(tabela.view(4, 3)[0], "contra", girada[0])
```

```text
tensor([99,  4,  8,  1,  5,  9,  2,  6, 10,  3,  7, 11])
view(4, 3) seria outra coisa:
tensor([99,  1,  2]) contra tensor([99,  4,  8])
```

> [!nao] Usar view para virar uma tabela
>
> `view(4, 3)` e `permute(1, 0)` dão a **mesma forma** e conteúdos diferentes. O primeiro lê os números em sequência; o segundo troca linhas por colunas. Forma certa com número errado não dá erro nenhum. Confira uma linha com os olhos.

## Conversão NumPy e cópias

```py
import numpy as np

a = np.array([1.0, 2.0, 3.0])
dividido = torch.from_numpy(a)              # mesma memória
copia = torch.tensor(a)                     # memória nova
a[0] = 100
print("dividido:", dividido)
print("cópia:   ", copia)
print("de volta:", type(dividido.numpy()).__name__)
```

```text
dividido: tensor([100.,   2.,   3.], dtype=torch.float64)
cópia:    tensor([1., 2., 3.], dtype=torch.float64)
de volta: ndarray
```

| Quero | Use | Copia? |
| --- | --- | --- |
| Aproveitar um array grande sem gastar memória | `torch.from_numpy(a)` | Não |
| Um tensor independente | `torch.tensor(a)` | Sim |
| Duplicar um tensor | `t.clone()` | Sim |
| Um número comum do Python | `t.item()` | Sim, e só com 1 elemento |

Veja o `float64` na saída: o NumPy trabalha com ele por padrão, e a rede espera `float32`. Converta com `.float()` logo na entrada.

> [!atencao] A forma é a sua melhor ferramenta de depuração
>
> Escreva a forma esperada em um comentário ao lado de cada linha, como `# (lote, tempo, canais)`. Boa parte dos erros de quem começa com PyTorch aparece ali, antes de rodar.
