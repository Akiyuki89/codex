> [!definicao]
>
> Nesta prática, você treina **dois adaptadores** no mesmo modelo, um com rank 2 e outro com rank 16, e compara **parâmetros, memória, velocidade e qualidade** no mesmo teste.

> [!analogia] Pincel fino ou pincel largo
>
> Os dois pintores recebem a mesma parede, a mesma tinta e o mesmo tempo. Um usa pincel fino, e o outro, largo. No fim, você compara o acabamento, o cansaço e o relógio. Se a parede é pequena, talvez a diferença nem apareça. E aí o melhor é o mais barato.

```animacao
pincel-fino-ou-largo-ml
```

## O desafio

Compare dois ranks de LoRA. Conte parâmetros treináveis, memória máxima, velocidade e qualidade no mesmo conjunto.

## O que preparar

`pip install torch transformers peft` e o SmolLM2-135M-Instruct, da [prática anterior](/conceitos/pratica-fine-tuning-de-extracao). Lá, o modelo dizia “alta” para toda urgência, porque nunca tinha visto “**não** é urgente”. Aqui, o treino ganha negações e mais passos, e o teste usa **novos** moldes de cliente.

## 1. O treino, como um programa

O rank entra pela linha de comando. O programa treina, mede e grava os acertos, caso a caso.

```py treina.py
import json, random, resource, sys, time, torch
from peft import LoraConfig, get_peft_model
from transformers import AutoModelForCausalLM, AutoTokenizer
from transformers.utils import logging

logging.set_verbosity_error()
logging.disable_progress_bar()

TEMA = {
    "login": [
        "não consigo entrar",
        "minha senha não funciona",
        "o acesso foi negado",
        "a tela de login trava",
    ],
    "relatorio": [
        "o relatório sai em branco",
        "o gráfico do mês sumiu",
        "a planilha exportada vem vazia",
        "o relatório mensal não abre",
    ],
    "cobranca": [
        "o boleto veio com valor errado",
        "fui cobrado duas vezes",
        "a fatura não chegou",
        "a cobrança do cartão está errada",
    ],
    "api": [
        "a API devolve erro 500",
        "o webhook parou de chegar",
        "a integração caiu",
        "o token da API expirou",
    ],
}
URGENCIA = {
    "alta": [
        "parou tudo aqui",
        "é urgente",
        "preciso para hoje",
        "resolvam agora",
        "a equipe está parada",
    ],
    "baixa": [
        "sem pressa",
        "não é urgente",
        "não precisa ser hoje",
        "quando der",
        "pode esperar",
    ],
}
TREINO = [
    "Oi, {p}. {u}. Pedido {n}.",
    "Pedido {n}: {p}, {u}.",
    "{u}! {p} (pedido {n}).",
    "Bom dia. No pedido {n}, {p}. {u}, obrigado.",
    "{p}... {u}... pedido {n}",
    "Olá, sou o Beto. {p}. Pedido {n}. {u}.",
]
NOVOS = [
    "Time, {p} de novo. {u}. Número {n}, abraço!",
    "Ref. {n}. {p}, {u}. Cordialmente, Rui",
    "Tudo bem? {u}: {p}. Pedido {n}",
]

def gerar(moldes, frases, n, semente):  # frases: quantas do começo, ou só a última
    r = random.Random(semente)
    corte = (lambda v: v[:-1]) if frases == "treino" else (lambda v: v[-1:])
    for _ in range(n):
        t, u, num = r.choice(list(TEMA)), r.choice(list(URGENCIA)), r.randint(1000, 9999)
        yield (
            r.choice(moldes).format(
                p=r.choice(corte(TEMA[t])), u=r.choice(corte(URGENCIA[u])), n=num
            ),
            {"tema": t, "urgencia": u, "pedido": num},
        )

rank = int(sys.argv[1])
treino, teste = list(gerar(TREINO, "treino", 240, 1)), list(gerar(NOVOS, "teste", 48, 2))
NOME, REV = "HuggingFaceTB/SmolLM2-135M-Instruct", "12fd25f77366fa6b3b4b768ec3050bf629380bac"
tok = AutoTokenizer.from_pretrained(NOME, revision=REV, padding_side="left")
base = AutoModelForCausalLM.from_pretrained(NOME, revision=REV, dtype=torch.float32)
torch.manual_seed(63)
r = random.Random(63)
m = get_peft_model(
    base,
    LoraConfig(
        r=rank, lora_alpha=2 * rank, target_modules=["q_proj", "v_proj"], task_type="CAUSAL_LM"
    ),
)
otim = torch.optim.AdamW([p for p in m.parameters() if p.requires_grad], lr=2e-3)

def prompt(t):
    return tok.apply_chat_template(
        [
            {
                "role": "system",
                "content": "Extraia tema, urgencia e pedido do ticket. Responda em JSON.",
            },
            {"role": "user", "content": t},
        ],
        tokenize=False,
        add_generation_prompt=True,
    )

inicio, passos = time.perf_counter(), 40
for _ in range(passos):
    ids, alvo = [], []
    for t, y in r.sample(treino, 6):
        p, c = tok(prompt(t)).input_ids, tok(json.dumps(y) + tok.eos_token).input_ids
        ids.append(p + c)
        alvo.append([-100] * len(p) + c)
    L = max(map(len, ids))
    cheio = lambda v, x: torch.tensor([i + [x] * (L - len(i)) for i in v])
    m(
        input_ids=cheio(ids, tok.pad_token_id),
        labels=cheio(alvo, -100),
        attention_mask=cheio([[1] * len(i) for i in ids], 0),
    ).loss.backward()
    otim.step()
    otim.zero_grad()
seg = (time.perf_counter() - inicio) / passos
pico = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1e6

m.eval()
certos = {k: [] for k in ("tema", "urgencia", "pedido")}
erros = []
for i in range(0, len(teste), 12):
    e = tok([prompt(t) for t, _ in teste[i : i + 12]], return_tensors="pt", padding=True)
    with torch.no_grad():
        s = m.generate(**e, max_new_tokens=30, do_sample=False, pad_token_id=tok.pad_token_id)
    for resp, (_, y) in zip(
        tok.batch_decode(s[:, e.input_ids.shape[1] :], skip_special_tokens=True), teste[i:]
    ):
        try:
            d = json.loads(resp)
        except ValueError:
            d = {}
        for k in y:
            certos[k].append(int(isinstance(d, dict) and d.get(k) == y[k]))
        if d != y:
            erros.append((teste[len(certos["tema"]) - 1][0], resp))
n = sum(p.numel() for p in m.parameters() if p.requires_grad)
json.dump(
    {
        "rank": rank,
        "treinaveis": n,
        "pico_gb": pico,
        "seg_por_passo": seg,
        "certos": certos,
        "erros": erros,
    },
    open(f"r{rank}.json", "w"),
)
print(f"rank {rank}: pronto")
```

```bash
python treina.py 2
python treina.py 16
```

```text
rank 2: pronto
rank 16: pronto
```

## 2. A tabela

```py
import json, numpy as np

R = {r: json.load(open(f"r{r}.json")) for r in (2, 16)}
print(f"{'':<20}{'rank 2':>10}{'rank 16':>10}")
for nome, chave, f in (
    ("treináveis", "treinaveis", "{:,}"),
    ("pico de memória, GB", "pico_gb", "{:.2f}"),
    ("segundos por passo", "seg_por_passo", "{:.2f}"),
):
    print(f"{nome:<20}" + "".join(f"{f.format(R[r][chave]):>10}" for r in R))
certos = {r: {**{k: np.array(v) for k, v in R[r]["certos"].items()}} for r in R}
for r in certos:
    certos[r]["tudo certo"] = np.minimum.reduce(list(certos[r].values()))
for k in ("tema", "urgencia", "pedido", "tudo certo"):
    print(f"{k:<20}" + "".join(f"{certos[r][k].sum():>7}/{len(certos[r][k])}" for r in R))
```

```text
                        rank 2   rank 16
treináveis             115,200   921,600
pico de memória, GB       2.19      2.20
segundos por passo        1.46      1.47
tema                     39/48     41/48
urgencia                 23/48     27/48
pedido                   19/48     14/48
tudo certo                9/48      6/48
```

Antes de escolher, leia os erros:

```py
for r in R:
    texto, saiu = R[r]["erros"][0]
    print(f"rank {r:>2} | {texto}\n        | {saiu}")
```

```text
rank  2 | Ref. 2390. a tela de login trava, a equipe está parada. Cordialmente, Rui
        | {"tema": "login", "urgencia": "baixa", "pedido": 1}
rank 16 | Ref. 2390. a tela de login trava, a equipe está parada. Cordialmente, Rui
        | {"tema": "login", "urgencia": "alta", "pedido": 1000}
```

## 3. A diferença é de verdade?

Os dois responderam aos **mesmos** 48 tickets. Então, compare em pares: sorteie tickets com reposição, muitas vezes, e veja como a diferença balança. É o [bootstrap](/conceitos/amostragem-e-bootstrap).

```py
rng = np.random.default_rng(63)
dif = certos[16]["tudo certo"] - certos[2]["tudo certo"]
sorteios = dif[rng.integers(0, len(dif), (10_000, len(dif)))].mean(1)
baixo, alto = np.percentile(sorteios, [2.5, 97.5])
print(f"rank 16 menos rank 2: {dif.mean():+.0%} (intervalo de 95%: {baixo:+.0%} a {alto:+.0%})")
print(
    f"só o 16 acertou: {(dif == 1).sum()} | só o 2 acertou: {(dif == -1).sum()} | iguais: {(dif == 0).sum()}"
)
```

```text
rank 16 menos rank 2: -6% (intervalo de 95%: -21% a +10%)
só o 16 acertou: 6 | só o 2 acertou: 9 | iguais: 33
```

## O que concluir

- **Memória**: oito vezes mais parâmetros treinados, e quase o mesmo pico. Num modelo de 135 milhões, 900 mil a mais somem na conta. Quem domina são a base e as ativações.
- **Velocidade**: praticamente igual. Numa execução anterior, o rank 2 chegou a sair **mais lento**, porque a máquina estava ocupada. Tempo medido uma vez não é conclusão.
- **Qualidade**: o rank 2 fez mais tickets inteiros, e o intervalo vai do negativo ao positivo. **Não dá para declarar vencedor.**
- **E nenhum dos dois serve.** Menos de um em cada cinco tickets saiu inteiro. O número do pedido, que é só copiar, foi o pior campo. Discutir o rank aqui é escolher a cor de um carro sem motor: faltam mais passos, mais variedade nos moldes e, para o número, uma expressão regular.

## Limitação

O intervalo cobre o sorteio dos **tickets**, e não o do **treino**. Com outra semente, cada rank daria outra nota. Para separar os dois efeitos, treine três a cinco sementes de cada e compare as médias. O pico inclui o próprio Python e as bibliotecas, e o tempo por passo depende do que mais a máquina fazia. Trate os dois como ordem de grandeza.

## Vá além

1. Rode três sementes por rank. A ordem entre os dois se mantém?
2. Fixe o rank em 8 e troque os módulos-alvo por `"all-linear"`. Quanto sobe o número de treináveis?
3. Dobre os passos. O rank menor alcança o maior, ou o maior começa a decorar?

> [!atencao] Escolha pelo custo quando a nota empata
>
> Se o intervalo inclui o zero, você não provou que são iguais: só não viu diferença com 48 casos. Fique com o mais barato e guarde o teste. Quando houver mais dados, a resposta pode mudar.
