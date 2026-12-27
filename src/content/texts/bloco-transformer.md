> [!definicao]
>
> Um **Transformer** é uma pilha de **blocos iguais** na forma. Cada bloco faz duas coisas: os tokens **conversam** pela [atenção](/conceitos/atencao-em-transformers), e depois cada um **pensa sozinho** em uma pequena rede densa.

> [!analogia] O documento e as anotações na margem
>
> Um contrato passa de mesa em mesa. Ninguém **reescreve** o contrato: cada setor acrescenta uma **nota na margem** e passa adiante. O último da fila lê o texto original **e** todas as notas. Se cada mesa entregasse uma versão nova, um detalhe da página 1 sumiria na terceira mesa.

```animacao
anotacoes-na-margem-ml
```

## Projeções, MLP e conexões residuais

```py bloco.py
import torch
from torch import nn

class Atencao(nn.Module):
    def __init__(self, n, cabecas):
        super().__init__()
        self.cabecas, self.qkv, self.saida = cabecas, nn.Linear(n, 3 * n), nn.Linear(n, n)

    def forward(self, x):
        lote, tempo, n = x.shape
        q, k, v = (
            t.view(lote, tempo, self.cabecas, -1).transpose(1, 2)
            for t in self.qkv(x).chunk(3, -1)
        )
        y = nn.functional.scaled_dot_product_attention(q, k, v, is_causal=True)
        return self.saida(y.transpose(1, 2).reshape(lote, tempo, n))

class Bloco(nn.Module):
    def __init__(self, n, cabecas):
        super().__init__()
        self.norma1, self.atencao = nn.LayerNorm(n), Atencao(n, cabecas)
        self.norma2, self.mlp = nn.LayerNorm(n), nn.Sequential(
            nn.Linear(n, 4 * n), nn.GELU(), nn.Linear(4 * n, n)
        )

    def forward(self, x):  # x: (lote, tempo, n)
        x = x + self.atencao(self.norma1(x))  # conversar, e anotar na margem
        return x + self.mlp(self.norma2(x))  # pensar sozinho, e anotar de novo

b = Bloco(64, 4)
print("saída:", tuple(b(torch.randn(2, 10, 64)).shape))
print({nome: sum(p.numel() for p in m.parameters()) for nome, m in b.named_children()})
```

```text
saída: (2, 10, 64)
{'norma1': 128, 'atencao': 16640, 'norma2': 128, 'mlp': 33088}
```

- As **projeções** são as matrizes que criam Q, K, V e a saída.
- A **MLP** alarga o vetor, passa por uma ativação e volta ao tamanho. Ela trata cada token **separado**, com os mesmos pesos, e guarda cerca de dois terços dos pesos do bloco.
- O `x +` é a [conexão residual](/conceitos/rede-neural-densa).
- Entra e sai a **mesma forma**, e por isso dá para empilhar quantos blocos quiser.

## Normalizar antes ou depois

O artigo original, de 2017, normalizava **depois** da soma (*post-norm*). Muitos modelos posteriores normalizam **antes** de cada parte (*pre-norm*), como no código acima.

```text
post-norm:   x = norma( x + parte(x) )          a normalização fica no caminho principal
pre-norm:    x = x + parte( norma(x) )          o caminho principal fica livre
```

Isso muda alguma coisa? Treine os dois na mesma tarefa: ler 8 números sorteados e **repeti-los**.

```py bloco.py
class BlocoDepois(Bloco):
    def forward(self, x):
        x = self.norma1(x + self.atencao(x))
        return self.norma2(x + self.mlp(x))

class Repetidor(nn.Module):
    def __init__(self, tipo, camadas, n=48):
        super().__init__()
        self.emb, self.pos = nn.Embedding(20, n), nn.Parameter(torch.randn(1, 16, n) * 0.02)
        self.blocos, self.saida = nn.Sequential(
            *[tipo(n, 4) for _ in range(camadas)]
        ), nn.Sequential(nn.LayerNorm(n), nn.Linear(n, 20))

    def forward(self, ids):
        return self.saida(self.blocos(self.emb(ids) + self.pos[:, : ids.shape[1]]))

for camadas in (2, 20):
    for nome, tipo in [("depois", BlocoDepois), ("antes", Bloco)]:
        torch.manual_seed(0)
        m = Repetidor(tipo, camadas)
        otim = torch.optim.Adam(m.parameters(), lr=3e-3)
        ultimas = []
        for _ in range(200):
            a = torch.randint(0, 20, (64, 8))
            ids = torch.cat([a, a], 1)
            perda = nn.functional.cross_entropy(
                m(ids[:, :-1])[:, 7:].flatten(0, 1), ids[:, 8:].flatten()
            )
            otim.zero_grad()
            perda.backward()
            otim.step()
            ultimas.append(perda.item())
        print(f"{camadas:2} blocos, normaliza {nome:<6}: perda {sum(ultimas[-10:]) / 10:.3f}")
```

```text
 2 blocos, normaliza depois: perda 0.079
 2 blocos, normaliza antes : perda 0.111
20 blocos, normaliza depois: perda 2.208
20 blocos, normaliza antes : perda 0.067
```

Com 2 blocos, tanto faz. Com 20, a versão que normaliza **depois** quase não saiu do lugar (o chute puro vale ln(20) ≈ 3,0), e a outra aprendeu. Repeti com três sementes, e o quadro foi o mesmo. O *post-norm* também treina fundo, com mais cuidado: aquecer a taxa de aprendizado aos poucos é o remédio clássico.

Com *pre-norm*, põe-se mais uma normalização no fim da pilha, antes da saída.

## Posições: senoidais, aprendidas e RoPE

Embaralhe a frase, e a atenção sem máscara devolve os **mesmos vetores**, embaralhados. “O cão mordeu o homem” e “o homem mordeu o cão” seriam iguais. É preciso contar a posição:

| Jeito | Como | Observação |
| --- | --- | --- |
| **Senoidal** | Soma ao vetor um padrão fixo de ondas, diferente em cada posição | Sem pesos; é o do artigo original |
| **Aprendida** | Uma tabela de vetores, um por posição, treinada junto | Não há vetor para posições além da tabela |
| **RoPE** | **Gira** Q e K em um ângulo proporcional à posição | A nota depende da **distância** entre os tokens |

O **RoPE** (*rotary position embedding*) parece estranho e a ideia cabe em um relógio. O token da posição 3 gira o ponteiro 3 passos, e o da posição 5, 5 passos. O ângulo **entre** eles é de 2 passos, tanto faz se são as posições 3 e 5 ou 103 e 105:

```py
def girar(x, posicoes, base=10000.0):
    """x: (tempo, d). Gira cada par de números em um ângulo que depende da posição."""
    d = x.shape[-1]
    velocidade = base ** (
        -torch.arange(0, d, 2, dtype=torch.double) / d
    )  # um ponteiro rápido, outros mais lentos
    ang = posicoes[:, None].double() * velocidade
    a, b = x[..., 0::2], x[..., 1::2]
    return torch.stack(
        [a * ang.cos() - b * ang.sin(), a * ang.sin() + b * ang.cos()], -1
    ).flatten(-2)

torch.manual_seed(0)
q, k = torch.randn(1, 8).double(), torch.randn(1, 8).double()
nota = lambda i, j: (girar(q, torch.tensor([i])) @ girar(k, torch.tensor([j])).T).item()
print("mesma distância: ", round(nota(3, 5), 4), round(nota(103, 105), 4))
print("outra distância: ", round(nota(3, 9), 4))
print(
    "tamanho mudou?   ",
    round(q.norm().item(), 4),
    round(girar(q, torch.tensor([7])).norm().item(), 4),
)
```

```text
mesma distância:  1.6625 1.6625
outra distância:  -0.7931
tamanho mudou?    3.3953 3.3953
```

Girar não muda o tamanho do vetor, só a direção. Nenhum peso novo foi criado.

> [!sim] Teste a ordem
>
> Troque dois tokens de lugar na entrada e veja se a saída do último muda. Se não mudar em um modelo que deveria se importar com a ordem, a posição não está chegando.

> [!atencao] Mais blocos, ou blocos mais largos?
>
> Os pesos crescem com o **quadrado** da largura e em linha reta com a quantidade de blocos. Dobrar a largura quadruplica o custo. Dobrar a altura só dobra.
