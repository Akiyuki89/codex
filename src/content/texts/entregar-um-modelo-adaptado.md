> [!definicao]
>
> **Entregar** um modelo adaptado é decidir em que forma ele viaja: base mais **adaptador**, tudo **fundido**, **quantizado** ou **destilado** em um menor. E é garantir que as peças combinam.

> [!analogia] O adaptador de tomada
>
> Na viagem, você pode levar um **adaptador**: leve, serve para vários aparelhos, e é mais uma peça para esquecer. Ou pode mandar **trocar o plugue** do secador, e aí não há peça solta, nem volta fácil. Nos dois casos, uma coisa não muda: adaptador feito para outro país não encaixa, ou encaixa e queima o aparelho.

```animacao
adaptador-de-tomada-ml
```

## Adaptador separado e fusão quando suportada

O modelo de brinquedo dos artigos anteriores aprende a tarefa “próxima letra” com LoRA, e é salvo:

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

class Bloco(nn.Module):
    def __init__(self, d):
        super().__init__()
        self.q, self.k, self.v, self.o = (nn.Linear(d, d) for _ in range(4))
        self.n1, self.n2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.mlp = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))

    def forward(self, x):
        h = self.n1(x)
        q, k, v = (
            f(h).unflatten(-1, (4, -1)).transpose(1, 2) for f in (self.q, self.k, self.v)
        )
        x = x + self.o(
            F.scaled_dot_product_attention(q, k, v, is_causal=True).transpose(1, 2).flatten(2)
        )
        return x + self.mlp(self.n2(x))

class MiniLM(nn.Module):
    def __init__(self, d=64, camadas=2):
        super().__init__()
        self.tok, self.pos = nn.Embedding(len(VOCAB), d), nn.Embedding(16, d)
        self.blocos = nn.Sequential(*(Bloco(d) for _ in range(camadas)))
        self.saida = nn.Linear(d, len(VOCAB))

    def forward(self, x):
        return self.saida(self.blocos(self.tok(x) + self.pos(torch.arange(x.size(1)))))

def lote(tarefas, n, g):
    linhas = []
    for i, letras in enumerate(torch.randint(0, 10, (n, 4), generator=g)):
        s = "".join(A[k] for k in letras)
        t = tarefas[i % len(tarefas)]
        linhas.append(t + s + ">" + TAREFAS[t](s) + ".")
    return torch.tensor([[ID[c] for c in linha] for linha in linhas])

def treinar(modelo, tarefas, passos, lr, g):
    otim = torch.optim.AdamW([p for p in modelo.parameters() if p.requires_grad], lr=lr)
    for _ in range(passos):
        x = lote(tarefas, 128, g)
        y = x[:, 1:].clone()
        y[:, :5] = -100
        perda = F.cross_entropy(modelo(x[:, :-1]).flatten(0, 1), y.flatten())
        otim.zero_grad()
        perda.backward()
        otim.step()

@torch.no_grad()
def nota(modelo, tarefa, g, n=300):
    x = lote([tarefa], n, g)
    y = x[:, :6]
    for _ in range(4):
        y = torch.cat([y, modelo(y)[:, -1].argmax(-1, keepdim=True)], 1)
    return (y[:, 6:10] == x[:, 6:10]).all(1).float().mean().item()
```

```py
import copy, os
from mini import *
from peft import LoraConfig, PeftModel, get_peft_model

torch.manual_seed(63)
g = torch.Generator().manual_seed(63)
base = MiniLM()
treinar(base, "CI", 400, 3e-3, g)
torch.save(base.state_dict(), "base.pt")
adaptado = get_peft_model(
    copy.deepcopy(base), LoraConfig(r=4, lora_alpha=8, target_modules=["q", "v"])
)
treinar(adaptado, "P", 150, 1e-2, g)
adaptado.save_pretrained("adaptador")

print(sorted(f for f in os.listdir("adaptador") if f != "README.md"))
kb = lambda f: os.path.getsize(f) / 1024
print(
    f"base: {kb('base.pt'):.0f} KB | adaptador: {kb('adaptador/adapter_model.safetensors'):.0f} KB"
)

x = lote("P", 200, g)
fundido = copy.deepcopy(adaptado).merge_and_unload()  # soma a correção aos pesos
print("maior diferença nas saídas:", f"{(adaptado(x) - fundido(x)).abs().max().item():.0e}")
print("mesmas respostas:", torch.equal(adaptado(x).argmax(-1), fundido(x).argmax(-1)))
```

```text
['adapter_config.json', 'adapter_model.safetensors']
base: 411 KB | adaptador: 9 KB
maior diferença nas saídas: 1e-05
mesmas respostas: True
```

| | Separado | Fundido |
| --- | --- | --- |
| Tamanho | Uma base e vários adaptadores pequenos | Uma cópia inteira por tarefa |
| Trocar de tarefa ou voltar atrás | Troca a peça | Troca o modelo todo |
| Velocidade | Uma conta a mais por camada | A do modelo original |
| Compatível com | Servidores que aceitam LoRA | Qualquer um que aceite a base |

“Quando suportada” é um aviso real. Fundir em uma base de **4 bits** obriga a arredondar o resultado de novo. O caminho mais seguro é carregar a base em 16 bits, fundir e só então quantizar.

## Quantização pós-treino e destilação

**Quantizar depois do treino** é trocar os pesos prontos por versões com menos bits. Até onde dá para ir? Meça:

```py
def quantizado(modelo, bits):
    m = copy.deepcopy(modelo)
    niveis = 2 ** (bits - 1) - 1
    with torch.no_grad():
        for p in m.parameters():
            if p.ndim == 2:  # só as matrizes, uma escala por linha
                escala = p.abs().amax(1, keepdim=True) / niveis
                p.copy_((p / escala).round() * escala)
    return m

for bits in (8, 6, 4, 3, 2):
    print(f"{bits} bits: próxima letra {nota(quantizado(fundido, bits), 'P', g):.0%}")
```

```text
8 bits: próxima letra 100%
6 bits: próxima letra 100%
4 bits: próxima letra 100%
3 bits: próxima letra 98%
2 bits: próxima letra 2%
```

Não há aviso antes da queda: a nota fica igual por vários degraus e despenca. Onde ela cai depende do modelo e da tarefa, e por isso a medida é obrigatória.

**Destilar** é outra ideia: um modelo pequeno, o **aluno**, aprende com um grande, o **professor**. O aluno não copia só a resposta certa. Ele imita as **probabilidades** do professor, que contam também quais erros são quase certos.

```py
professor, conta = fundido, lambda m: sum(p.numel() for p in m.parameters())
torch.manual_seed(1)
aluno = MiniLM(d=32, camadas=1)
otim = torch.optim.AdamW(aluno.parameters(), lr=5e-3)
for passo in range(1, 401):
    x = lote("P", 128, g)[:, :-1]
    with torch.no_grad():
        alvo = F.softmax(professor(x)[:, 5:], -1)  # o que o professor diria
    perda = F.kl_div(F.log_softmax(aluno(x)[:, 5:], -1), alvo, reduction="batchmean")
    otim.zero_grad()
    perda.backward()
    otim.step()
print(f"professor: {conta(professor)} parâmetros, {nota(professor, 'P', g):.0%}")
print(f"aluno:     {conta(aluno)} parâmetros, {nota(aluno, 'P', g):.0%}")
```

```text
professor: 102927 parâmetros, 100%
aluno:     14191 parâmetros, 100%
```

O aluno serve só para aquela tarefa. É o preço do tamanho. Antes de destilar de um modelo comercial, leia os termos: vários proíbem usar as respostas para treinar outro.

## Compatibilidade de tokenizer, base e revisão

O que acontece se o adaptador for encaixado na base errada? Vamos treinar outra base, com o mesmo código e outra semente:

```py
torch.manual_seed(99)
outra = MiniLM()
treinar(outra, "CI", 400, 3e-3, torch.Generator().manual_seed(99))
certa = MiniLM()
certa.load_state_dict(torch.load("base.pt"))
for nome, b in (("base certa", certa), ("outra base", outra)):
    print(
        f"{nome}: próxima letra {nota(PeftModel.from_pretrained(b, 'adaptador'), 'P', g):.0%}"
    )
```

```text
base certa: próxima letra 100%
outra base: próxima letra 0%
```

**Nenhum erro apareceu.** Os tamanhos combinam, o programa roda, e a resposta é lixo. A defesa é registrar a identidade de cada peça e conferi-la ao carregar:

```py
import hashlib, json

def digital(modelo):
    h = hashlib.sha256()
    for nome, p in modelo.state_dict().items():
        h.update(nome.encode() + p.numpy().tobytes())
    return h.hexdigest()[:12]

ficha = {"base": digital(certa), "vocabulario": hashlib.sha256(VOCAB.encode()).hexdigest()[:12]}
json.dump(ficha, open("adaptador/ficha.json", "w"))
for nome, b in (("base certa", certa), ("outra base", outra)):
    print(
        nome,
        "->",
        "ok" if digital(b) == json.load(open("adaptador/ficha.json"))["base"] else "RECUSADA",
    )
```

```text
base certa -> ok
outra base -> RECUSADA
```

Com modelos do Hugging Face, fixe a **revisão** (o código do commit), e não só o nome: o dono pode atualizar os arquivos. O **tokenizer** também conta. Se ele mudar a numeração dos tokens, o modelo recebe palavras trocadas, e de novo ninguém avisa.

> [!sim] Rode o teste no arquivo que vai para produção
>
> Fundiu, quantizou, converteu? É outro artefato. A nota do treino não vale para ele até você medir.

> [!nao] Guardar só o adaptador
>
> Sem a base e a revisão exatas, ele é um arquivo inútil. Registre as três coisas juntas.

> [!atencao] Salve em safetensors
>
> O formato guarda só números. Arquivos no antigo formato pickle podem **executar código** ao serem abertos. Prefira safetensors, sobretudo para o que veio de fora.
