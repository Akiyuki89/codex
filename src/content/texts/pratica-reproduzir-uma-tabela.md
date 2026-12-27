> [!definicao]
>
> Nesta prática, você refaz parte de uma **tabela publicada**: a de Kipf e Welling, no artigo que apresentou a **GCN** ([arXiv 1609.02907](https://arxiv.org/abs/1609.02907)). Declara os **desvios**, estima a **memória** e calcula quando **outra GPU** compensaria.

> [!analogia] A maquete da ponte
>
> Ninguém constrói a ponte duas vezes para conferir o engenheiro. Faz uma **maquete**, com a mesma forma, e põe peso em cima. A maquete não diz quantos caminhões a ponte aguenta. Diz se **este desenho é mais firme que aquele**, e era essa a pergunta.

```animacao
maquete-da-ponte-ml
```

## O desafio

Reproduza uma tabela pequena de um artigo. Declare os desvios, estime memória e calcule o ganho necessário para que outra GPU compense o custo.

## 1. A tabela e o critério

O conjunto **Cora** tem 2.708 artigos científicos, ligados por citações. A tarefa é adivinhar o assunto de cada um, entre sete, com só **20 rótulos por assunto**. A Tabela 3 do artigo compara jeitos de juntar os vizinhos:

| Como a camada mistura | Fórmula | Acerto publicado no Cora |
| --- | --- | --- |
| Truque da renormalização (a GCN) | `D̃^-½ Ã D̃^-½ X Θ`, com `Ã = A + I` | 81,5% |
| Só os vizinhos | `D^-½ A D^-½ X Θ` | 80,5% |
| Um parâmetro só | `(I + D^-½ A D^-½) X Θ` | 79,2% |
| Sem ligações (rede comum) | `X Θ` | 55,1% |

**Critério, escrito antes de rodar:** (1) as três versões com vizinhos ficam pelo menos 10 pontos acima da rede comum; (2) a GCN fica a até 3 pontos de **80,1%**, que é o que o próprio artigo relata para **divisões sorteadas**.

## 2. Os desvios

| No artigo | Aqui | Por quê |
| --- | --- | --- |
| Divisão fixa, a mesma de outro trabalho | 10 divisões sorteadas, com 20 por assunto, 500 de validação e 1.000 de teste | A divisão fixa vem em arquivos *pickle*, um formato que executa código ao abrir |
| 100 inicializações | 1 por divisão, 10 no total | Tempo |
| TensorFlow, em GPU | PyTorch, em CPU | É o que temos |
| Para se a validação não melhora em 10 épocas | 200 épocas, ficando com a de menor perda na validação | Mais estável com poucas repetições |

O resto é igual: duas camadas, 16 unidades, *dropout* de 0,5, L2 de 5·10⁻⁴ na primeira camada, Adam com taxa 0,01 e linhas de `X` normalizadas.

## 3. Os dados

Dois arquivos de texto, no repositório `tkipf/pygcn`, de um dos autores. Fixamos o commit, para o arquivo não mudar:

```bash
BASE=https://raw.githubusercontent.com/tkipf/pygcn/1600b5b748b3976413d1e307540ccc62605b4d6d/data/cora
curl -sSLO $BASE/cora.content
curl -sSLO $BASE/cora.cites
```

```py cora.py
import warnings, numpy as np, torch
from torch import nn

warnings.filterwarnings("ignore", message="Sparse")  # avisos de matriz esparsa do PyTorch

linhas = [l.split() for l in open("cora.content")]
lugar = {l[0]: i for i, l in enumerate(linhas)}
X = torch.tensor(np.array([l[1:-1] for l in linhas], dtype=np.float32))
assuntos = sorted({l[-1] for l in linhas})
y = torch.tensor([assuntos.index(l[-1]) for l in linhas])
A = torch.zeros(len(X), len(X))
for l in open("cora.cites"):
    a, b = (lugar[p] for p in l.split())
    if a != b:
        A[a, b] = A[b, a] = 1  # sem direção, como no artigo
X = (
    X / X.sum(1, keepdim=True).clamp(min=1)
).to_sparse_csr()  # quase tudo é zero: guarde só o resto
print(
    f"{len(X)} artigos | {int(A.sum()) // 2} ligações | {X.shape[1]} palavras | {len(assuntos)} assuntos"
)
```

```text
2708 artigos | 5278 ligações | 1433 palavras | 7 assuntos
```

## 4. As quatro versões

```py cora.py
def normal(M):
    d = M.sum(1).clamp(min=1e-9) ** -0.5
    d[M.sum(1) == 0] = 0
    return (d[:, None] * M * d).to_sparse_csr()

def apagar(x, treinando):  # dropout nas palavras presentes
    return torch.sparse_csr_tensor(
        x.crow_indices(),
        x.col_indices(),
        nn.functional.dropout(x.values(), 0.5, treinando),
        x.shape,
    )

I = torch.eye(len(X))
MISTURA = {
    "GCN (renormalização)": normal(A + I),
    "só os vizinhos": normal(A),
    "um parâmetro só": (I + normal(A).to_dense()).to_sparse_csr(),
    "sem ligações": None,
}

class Rede(nn.Module):
    def __init__(self, P, n=16):
        super().__init__()
        self.P = P
        self.a, self.b = nn.Linear(X.shape[1], n), nn.Linear(n, len(assuntos))
        for c in (self.a, self.b):
            nn.init.xavier_uniform_(c.weight)
            nn.init.zeros_(c.bias)

    def forward(self, x):
        junta = (lambda h: self.P @ h) if self.P is not None else (lambda h: h)
        h = torch.relu(junta(apagar(x, self.training) @ self.a.weight.T + self.a.bias))
        return junta(self.b(nn.functional.dropout(h, 0.5, self.training)))

def dividir(semente):
    g = torch.Generator().manual_seed(semente)
    ordem = torch.randperm(len(X), generator=g)
    treino = torch.cat([ordem[y[ordem] == c][:20] for c in range(7)])
    resto = ordem[~torch.isin(ordem, treino)]
    return treino, resto[:500], resto[500:1500]

def treinar(P, semente):
    treino, valida, teste = dividir(semente)
    torch.manual_seed(semente)
    m = Rede(P)
    otim = torch.optim.Adam(
        [{"params": m.a.parameters(), "weight_decay": 5e-4}, {"params": m.b.parameters()}],
        lr=0.01,
    )
    melhor = (9e9, 0.0)
    for _ in range(200):
        m.train()
        otim.zero_grad()
        nn.functional.cross_entropy(m(X)[treino], y[treino]).backward()
        otim.step()
        m.eval()
        with torch.no_grad():
            s = m(X)
        v = nn.functional.cross_entropy(s[valida], y[valida]).item()
        if v < melhor[0]:
            melhor = (v, (s[teste].argmax(1) == y[teste]).float().mean().item())
    return melhor[1] * 100

r = {nome: np.array([treinar(P, s) for s in range(10)]) for nome, P in MISTURA.items()}
publicado = {
    "GCN (renormalização)": 81.5,
    "só os vizinhos": 80.5,
    "um parâmetro só": 79.2,
    "sem ligações": 55.1,
}
print(f"{'':<22}{'aqui':>6}{'erro padrão':>13}{'artigo':>8}")
for nome, v in r.items():
    print(f"{nome:<22}{v.mean():>6.1f}{v.std(ddof=1) / 10**0.5:>13.1f}{publicado[nome]:>8}")
```

```text
                        aqui  erro padrão  artigo
GCN (renormalização)    80.8          0.5    81.5
só os vizinhos          79.1          0.6    80.5
um parâmetro só         79.1          0.5    79.2
sem ligações            57.2          0.6    55.1
```

## 5. A diferença entre as três primeiras é real?

Todas usaram as **mesmas** dez divisões. Então, compare **divisão por divisão**:

```py cora.py
base = r["GCN (renormalização)"]
for nome in ("só os vizinhos", "um parâmetro só"):
    d = base - r[nome]
    print(
        f"GCN menos {nome:<16} {d.mean():+.1f} ponto | GCN ganhou em {(d > 0).sum()} de 10 divisões | erro padrão {d.std(ddof=1) / 10**0.5:.1f}"
    )
```

```text
GCN menos só os vizinhos   +1.6 ponto | GCN ganhou em 10 de 10 divisões | erro padrão 0.3
GCN menos um parâmetro só  +1.7 ponto | GCN ganhou em 10 de 10 divisões | erro padrão 0.3
```

## 6. Memória e a conta da outra GPU

```py custo.py
parametros = sum(p.numel() for p in Rede(None).parameters())
ativ = (
    len(X) * (16 + 16 + 7) * 4 / 2**20
)  # saídas das camadas; a entrada esparsa quase não pesa
print(
    f"{parametros} parâmetros x 16 bytes = {parametros * 16 / 2**20:.2f} MB | ativações, por alto: {ativ:.1f} MB"
)
print(
    f"matriz de ligações cheia: {len(X)**2 * 4 / 2**20:.0f} MB | esparsa: {(MISTURA['só os vizinhos'].values().numel() * 12) / 2**20:.2f} MB"
)

def custo(horas, preco_hora, fixo_horas=0.0):
    return (horas + fixo_horas) * preco_hora

atual, outra = 2.0, 6.0  # preços por hora INVENTADOS: ponha os seus
print(
    f"\na outra GPU custa {outra / atual:.1f}x por hora, e empata se for {outra / atual:.1f}x mais rápida"
)
for ganho in (2, 3, 5):
    h = 10 / ganho
    print(
        f"ganho de {ganho}x: {h:.1f} h, custa {custo(h, outra):.0f} contra {custo(10, atual):.0f} | com 1 h de preparo: {custo(h, outra, 1):.0f} contra {custo(10, atual, 1):.0f}"
    )
```

```text
23063 parâmetros x 16 bytes = 0.35 MB | ativações, por alto: 0.4 MB
matriz de ligações cheia: 28 MB | esparsa: 0.12 MB

a outra GPU custa 3.0x por hora, e empata se for 3.0x mais rápida
ganho de 2x: 5.0 h, custa 30 contra 20 | com 1 h de preparo: 36 contra 22
ganho de 3x: 3.3 h, custa 20 contra 20 | com 1 h de preparo: 26 contra 22
ganho de 5x: 2.0 h, custa 12 contra 20 | com 1 h de preparo: 18 contra 22
```

Um modelo que cabe em qualquer computador não precisa de outra GPU. A conta serve para o dia em que o treino levar dez horas. Repare no **tempo fixo** (baixar dados, iniciar): ele não acelera, e a máquina cara cobra por ele também.

## O que concluir

- **Critério 1, atendido.** Qualquer versão com vizinhos fica mais de 20 pontos acima da rede comum. É a mensagem principal do artigo, e ela se repete numa CPU em segundos.
- **Critério 2, atendido.** A GCN deu 80,8 ± 0,5, e o artigo relata 80,1 ± 0,5 em divisões sorteadas.
- A GCN ficou em primeiro, como na tabela. Pelas médias, os erros quase se tocam. Divisão por divisão, ela ganhou **dez de dez**: comparar aos pares enxerga melhor.
- O segundo lugar **não** se confirmou: aqui, “só os vizinhos” e “um parâmetro só” empataram. No artigo, há 1,3 ponto entre os dois. Pode ser a divisão, ou o nosso número pequeno de repetições.
- Os hiperparâmetros foram ajustados pelos autores para a **GCN**. As outras versões talvez melhorassem com ajuste próprio.

## Limitação

Reproduzimos **uma coluna** de uma tabela, com dez repetições. As divisões sorteadas são mais variadas que a divisão fixa do artigo, e os números não são comparáveis casa a casa. A escolha da época pela validação usa 500 rótulos, muito mais que os 140 do treino: é o protocolo do artigo, e um projeto real raramente teria esse luxo.

## Vá além

1. Rode 100 divisões. A ordem entre as três primeiras se firma?
2. Empilhe 2, 4 e 8 camadas. O acerto cai, como prevê a [suavização](/conceitos/redes-neurais-em-grafos)?
3. Dê à rede sem ligações mais unidades e outro *dropout*. Quanto da distância some com um baseline bem ajustado?

> [!atencao] Guarde a tabela de desvios junto do resultado
>
> Daqui a um ano, alguém vai comparar o seu 80 com o 81,5 do artigo e concluir que você errou. A tabela da seção 2 responde sozinha.
