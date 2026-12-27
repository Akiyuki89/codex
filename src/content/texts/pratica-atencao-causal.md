> [!definicao]
>
> Nesta prática, você implementa a **atenção causal** e escreve um teste: muda o **último token** e confere se as saídas das posições **anteriores** continuam iguais. Se alguma mudar, há **vazamento do futuro**.

> [!analogia] A prova grampeada
>
> O professor entrega a prova com as folhas seguintes **grampeadas**. Enquanto faz a questão 3, você não pode ver a 4, porque ela traz a resposta da 3 no enunciado. Como o professor confere se o grampo funciona? Troca a folha 4 por outra. Se a sua resposta da 3 **mudar**, você estava espiando.

```animacao
prova-grampeada-ml
```

## O desafio

Implemente atenção causal em PyTorch. Altere o último token e teste se as saídas das posições anteriores permanecem iguais.

## 1. A atenção causal

```py causal.py
import torch
from torch import nn

class AtencaoCausal(nn.Module):
    def __init__(self, n, cabecas, diagonal=0):
        super().__init__()
        assert n % cabecas == 0, "a largura precisa ser divisível pelas cabeças"
        self.cabecas, self.diagonal = cabecas, diagonal
        self.qkv, self.saida = nn.Linear(n, 3 * n), nn.Linear(n, n)

    def forward(self, x):
        lote, tempo, n = x.shape
        q, k, v = self.qkv(x).chunk(3, dim=-1)
        q, k, v = (
            t.view(lote, tempo, self.cabecas, n // self.cabecas).transpose(1, 2)
            for t in (q, k, v)
        )
        notas = q @ k.transpose(-2, -1) / (n // self.cabecas) ** 0.5
        pode = torch.ones(tempo, tempo, dtype=torch.bool).tril(
            self.diagonal
        )  # linha olha para coluna
        pesos = notas.masked_fill(~pode, float("-inf")).softmax(-1)
        return self.saida((pesos @ v).transpose(1, 2).reshape(lote, tempo, n))

torch.manual_seed(46)
at = AtencaoCausal(32, 4).eval()
print(tuple(at(torch.randn(2, 6, 32)).shape))
```

```text
(2, 6, 32)
```

O `tril` guarda o triângulo de baixo: a linha 2 pode ver as colunas 0, 1 e 2.

## 2. O teste pedido

```py causal.py
x = torch.randn(1, 6, 32)
y = x.clone()
y[:, -1] = torch.randn(32)  # só o último token é outro
with torch.no_grad():
    dif = (at(x) - at(y)).abs().amax(dim=(0, 2))
print("maior diferença por posição:", [f"{d:.1e}" for d in dif.tolist()])
```

```text
maior diferença por posição: ['0.0e+00', '0.0e+00', '0.0e+00', '0.0e+00', '0.0e+00', '1.8e-01']
```

As cinco primeiras posições deram **zero**. A última mudou, como devia: ela vê o token trocado. Se nem ela mudasse, o teste estaria quebrado.

## 3. Um teste mais duro

Trocar só o último token deixa passar alguns erros. Vamos trocar **cada** posição e exigir duas coisas: o passado não muda, e a própria posição muda.

```py causal.py
def verificar(modelo, tempo=8, n=32, tolerancia=1e-6):
    """Devolve None se está tudo certo ou a descrição do primeiro problema."""
    x = torch.randn(1, tempo, n)
    with torch.no_grad():
        base = modelo(x)
        for t in range(tempo):
            y = x.clone()
            y[:, t] = torch.randn(n)
            dif = (modelo(y) - base).abs().amax(dim=(0, 2))
            if (dif[:t] > tolerancia).any():
                return f"VAZOU: trocar a posição {t} mudou a {int((dif[:t] > tolerancia).nonzero()[0])}"
            if dif[t] <= tolerancia:
                return f"a posição {t} ignora o próprio token"
    return None

class SemMascara(AtencaoCausal):
    def __init__(self, n, c):
        super().__init__(n, c, diagonal=10_000)

casos = {
    "correta": AtencaoCausal(32, 4),
    "sem máscara": SemMascara(32, 4),
    "uma casa a mais": AtencaoCausal(32, 4, diagonal=1),
    "duas camadas": nn.Sequential(AtencaoCausal(32, 4), nn.LayerNorm(32), AtencaoCausal(32, 4)),
}
for nome, m in casos.items():
    print(f"{nome:<16} {verificar(m.eval()) or 'passou'}")
```

```text
correta          passou
sem máscara      VAZOU: trocar a posição 1 mudou a 0
uma casa a mais  VAZOU: trocar a posição 1 mudou a 0
duas camadas     passou
```

“Uma casa a mais” é o erro de quem escreve `tril(1)`. Parece detalhe, e entrega **exatamente** o token que o modelo deveria adivinhar.

## 4. O estrago no treino

O que acontece se ninguém testar? Vamos treinar dois modelos minúsculos em uma sequência **sorteada**, em que é impossível prever o próximo:

```py causal.py
class Mini(nn.Module):
    def __init__(self, diagonal):
        super().__init__()
        self.emb, self.at, self.saida = (
            nn.Embedding(10, 32),
            AtencaoCausal(32, 4, diagonal),
            nn.Linear(32, 10),
        )
        self.pos = nn.Parameter(torch.randn(1, 16, 32) * 0.1)

    def forward(self, ids):
        h = self.emb(ids) + self.pos[:, : ids.shape[1]]
        return self.saida(h + self.at(h))

for nome, diagonal in [("máscara certa", 0), ("uma casa a mais", 1)]:
    torch.manual_seed(0)
    m = Mini(diagonal)
    otim = torch.optim.Adam(m.parameters(), lr=3e-3)
    for _ in range(1500):
        ids = torch.randint(0, 10, (64, 17))
        perda = nn.functional.cross_entropy(m(ids[:, :-1]).flatten(0, 1), ids[:, 1:].flatten())
        otim.zero_grad()
        perda.backward()
        otim.step()
    print(f"{nome:<16} perda {perda.item():.3f}")
print(f"impossível ficar abaixo de ln(10) = {torch.log(torch.tensor(10.0)):.3f} sem espiar")
```

```text
máscara certa    perda 2.300
uma casa a mais  perda 0.143
impossível ficar abaixo de ln(10) = 2.303 sem espiar
```

A perda do segundo despencou em uma sequência **sorteada**. Não é inteligência: ele está lendo a resposta. O primeiro ficou em torno de 2,303, que é o melhor possível sem espiar. Na hora de **gerar** texto, o futuro ainda não existe, e o modelo que aprendeu a espiar não sabe fazer mais nada.

## O que concluir

- O teste é curto, roda em milissegundos e pega o erro que a perda **esconde**.
- Um resultado melhor que o possível é sintoma de [vazamento](/conceitos/vazamento-de-dados-em-ml), e não de talento.
- Teste o modelo **inteiro**, e não só a atenção: a posição, uma normalização pelo lote ou uma convolução também podem misturar o futuro.

## Limitação

O teste usa sorteios. Ele prova a presença de um vazamento quando o encontra, e a ausência só para as entradas testadas. Como a máscara não depende dos valores, a confiança é alta aqui. Com dropout ligado, o teste falharia por outro motivo: rode sempre em `eval()`.

## Vá além

1. Troque a atenção por `scaled_dot_product_attention(..., is_causal=True)` e passe pelo mesmo teste.
2. Acrescente a máscara de [enchimento](/conceitos/sequencias-mascaras-e-padding) e teste também que mudar um `<pad>` não muda nada.
3. Ponha uma `BatchNorm1d` no meio, em modo `train()`. O teste acusa? Por quê?
