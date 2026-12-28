> [!definicao]
>
> **Avaliar** um ajuste é comparar o modelo novo com o de antes, em duas listas: a tarefa **nova**, que devia melhorar, e as **antigas**, que não podiam piorar. Perder as antigas chama-se **esquecimento catastrófico**.

> [!analogia] A fita cassete regravada
>
> Você queria gravar a música nova do rádio. Pegou uma fita, apertou o botão, e ficou ótimo. Só depois percebeu que ali estava a voz do seu avô. A fita tem espaço limitado, e gravar por cima **apaga**. Quem quer ficar com os dois copia um pedaço do antigo junto com o novo.

```animacao
fita-cassete-ml
```

## Modelo base com mesmo prompt

O modelo ajustado acertou 90%. Isso é bom? Depende de quanto o **base** acertava. Compare três concorrentes, nas mesmas perguntas:

| Concorrente | Responde a |
| --- | --- |
| Base, com o **mesmo** prompt do ajustado | O treino mudou alguma coisa? |
| Base, com o **melhor** prompt e exemplos | O treino era necessário? |
| Ajustado | Quanto ganhei no total? |

O segundo é o que mais incomoda, e o que mais economiza dinheiro. Mantenha iguais a temperatura, o limite de tokens e o código que corrige.

## Esquecimento catastrófico e regressões

Vamos provocar o problema. O modelo minúsculo (o mesmo de [treinar só a resposta](/conceitos/treinar-um-fine-tuning)) sabe **copiar** e **inverter** quatro letras. O ajuste ensina a trocar cada letra pela **próxima**:

```py mini.py
import torch, torch.nn as nn, torch.nn.functional as F

A = "abcdefghij"
VOCAB = A + "CIP>."
ID = {c: i for i, c in enumerate(VOCAB)}
TAREFAS = {
    "C": lambda s: s,
    "I": lambda s: s[::-1],
    "P": lambda s: "".join(A[(A.index(c) + 1) % 10] for c in s),
}

class MiniLM(nn.Module):
    def __init__(self, d=64, camadas=2, contexto=64):
        super().__init__()
        self.tok, self.pos = nn.Embedding(len(VOCAB), d), nn.Embedding(contexto, d)
        bloco = nn.TransformerEncoderLayer(
            d, 4, 4 * d, dropout=0.0, batch_first=True, norm_first=True
        )
        self.corpo = nn.TransformerEncoder(bloco, camadas, enable_nested_tensor=False)
        self.saida = nn.Linear(d, len(VOCAB))

    def forward(self, x):
        t = x.size(1)
        futuro = torch.triu(torch.full((t, t), float("-inf")), 1)
        return self.saida(
            self.corpo(self.tok(x) + self.pos(torch.arange(t)), mask=futuro, is_causal=True)
        )

def lote(tarefas, n, g):
    linhas = []
    for i, letras in enumerate(torch.randint(0, 10, (n, 4), generator=g)):
        s = "".join(A[k] for k in letras)
        t = tarefas[i % len(tarefas)]
        linhas.append(t + s + ">" + TAREFAS[t](s) + ".")
    return torch.tensor([[ID[c] for c in linha] for linha in linhas])

def treinar(modelo, tarefas, passos, lr, g):
    otim = torch.optim.AdamW(modelo.parameters(), lr=lr)
    for _ in range(passos):
        x = lote(tarefas, 128, g)
        y = x[:, 1:].clone()
        y[:, :5] = -100
        perda = F.cross_entropy(modelo(x[:, :-1]).flatten(0, 1), y.flatten())
        otim.zero_grad()
        perda.backward()
        otim.step()

@torch.no_grad()
def acertos(modelo, tarefa, g, n=300):
    x = lote([tarefa], n, g)
    y = x[:, :6]
    for _ in range(4):
        y = torch.cat([y, modelo(y)[:, -1].argmax(-1, keepdim=True)], 1)
    return (y[:, 6:10] == x[:, 6:10]).all(1)
```

```py
import copy
from mini import *

torch.manual_seed(62)
g = torch.Generator().manual_seed(62)
base = MiniLM()
treinar(base, "CI", 400, 3e-3, g)

so_nova = copy.deepcopy(base)
treinar(so_nova, "P", 150, 1e-3, g)
misturado = copy.deepcopy(base)
treinar(misturado, "PPPPPPPPCI", 150, 1e-3, g)  # 20% de exemplos antigos

print(f"{'':<22}{'copiar':>8}{'inverter':>10}{'próxima':>9}{'média':>8}")
for nome, m in (
    ("base", base),
    ("só a tarefa nova", so_nova),
    ("com 20% das antigas", misturado),
):
    n = [acertos(m, t, g).float().mean().item() for t in "CIP"]
    print(f"{nome:<22}{n[0]:>8.0%}{n[1]:>10.0%}{n[2]:>9.0%}{sum(n) / 3:>8.0%}")
```

```text
                        copiar  inverter  próxima   média
base                      100%      100%       0%     67%
só a tarefa nova            0%        0%     100%     33%
com 20% das antigas        99%       94%     100%     98%
```

Olhe a segunda linha. Quem medisse **só** a tarefa nova comemoraria. O modelo desaprendeu tudo o que sabia. A terceira linha usou os mesmos 150 passos, com um em cada cinco exemplos vindo das tarefas antigas, e ficou com as três quase inteiras.

O caso é extremo porque o modelo é minúsculo. Nos grandes, a perda costuma ser parcial e **silenciosa**: ele continua fluente e passa a ignorar uma instrução que antes seguia.

Quatro proteções, da mais usada à menos:

1. Misturar exemplos antigos no treino (*rehearsal*).
2. Mudar menos: passo menor, menos passadas.
3. Congelar quase tudo e treinar um pedaço, como faz o [LoRA](/conceitos/lora).
4. Usar o ajustado só na tarefa dele, e o base no resto.

## Avaliação por habilidade e domínio

A coluna da média confunde: de 67% para 33%, parece uma piora, e houve uma **troca total**. Quebre a nota em duas direções:

- **Habilidade**: extrair, resumir, classificar, recusar, seguir formato.
- **Domínio**: cobrança, login, API; ou por cliente, por idioma, por canal.

E, para cada caso, olhe o **par**: o que mudou entre antes e depois?

```py
def pares(antes, depois, tarefa):
    a, d = (
        acertos(m, tarefa, torch.Generator().manual_seed(99)) for m in (antes, depois)
    )  # mesmas perguntas
    return (~a & d).sum().item(), (a & ~d).sum().item()

for tarefa, nome in zip("CIP", ("copiar", "inverter", "próxima")):
    ganhou, perdeu = pares(base, misturado, tarefa)
    print(f"{nome:<9} consertou {ganhou:>3} | quebrou {perdeu:>3}")
```

```text
copiar    consertou   0 | quebrou   3
inverter  consertou   0 | quebrou  23
próxima   consertou 300 | quebrou   0
```

Mesmo a versão boa quebrou alguns casos, quase todos em **inverter**. “Quebrou” é a coluna que decide a publicação. Leia esses casos um por um: costumam ter algo em comum.

> [!sim] Congele a lista do que não pode piorar
>
> Monte uma vez um conjunto com as habilidades antigas e rode-o em **toda** versão. Escreva o limite antes: “nenhuma cai mais de 2 pontos”.

> [!nao] Avaliar com os próprios dados de treino
>
> O modelo decorou aquelas respostas. Use famílias de tarefa e clientes que ele nunca viu.

> [!atencao] Confira também o que você não pediu
>
> O ajuste para extração pode deixar o modelo sem recusar pedidos indevidos, ou respondendo em JSON a um “bom dia”. Ponha na lista alguns casos de segurança e de conversa comum, mesmo que não tenham nada a ver com a tarefa.
