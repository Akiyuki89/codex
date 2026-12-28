> [!definicao]
>
> **Medir inferência** é responder a três perguntas com números: quanto a pessoa **espera**, quantos pedidos o serviço **aguenta** e quanto **custa** cada resposta que serviu.

> [!analogia] O bebedouro da escola
>
> No recreio, dá para medir três coisas. Quanto você espera até sair a **primeira gota**. Com que força a água **corre** depois. E quantos alunos bebem **por minuto**. Um bebedouro pode ser rápido para um aluno só e terrível com a turma inteira. E o copo que derrubou no chão gastou água e não matou a sede de ninguém.

```animacao
bebedouro-da-escola-ml
```

## TTFT e latência entre tokens

Em uma resposta que aparece aos poucos, a pessoa sente dois tempos:

- **TTFT** (*time to first token*): do clique até a primeira palavra. Inclui a fila e a leitura da pergunta.
- **Latência entre tokens**: o ritmo das palavras seguintes. Se for mais rápida que a leitura de uma pessoa, ninguém reclama.

O tempo total é quase isto: `TTFT + (tokens − 1) × latência entre tokens`. Trinta pedidos com perguntas de tamanhos variados:

```py
import time, numpy as np, torch
from transformers import AutoModelForCausalLM
from transformers.utils import logging

logging.set_verbosity_error()
logging.disable_progress_bar()

NOME, REV = "HuggingFaceTB/SmolLM2-135M-Instruct", "12fd25f77366fa6b3b4b768ec3050bf629380bac"
modelo = AutoModelForCausalLM.from_pretrained(NOME, revision=REV, dtype=torch.float32).eval()
r = np.random.default_rng(70)
torch.manual_seed(70)

@torch.inference_mode()
def pedido(n_pergunta, n_resposta):
    entrada, cache, marcas = (
        torch.randint(100, 40000, (1, n_pergunta)),
        None,
        [time.perf_counter()],
    )
    for _ in range(n_resposta):
        s = modelo(entrada, cache=cache, use_cache=True, logits_to_keep=1)
        cache = s.cache
        entrada = s.logits[:, -1].argmax(-1, keepdim=True)
        marcas.append(time.perf_counter())
    return np.diff(marcas) * 1000

pedido(16, 2)
perguntas = r.choice([50, 100, 200, 800], 30, p=[0.4, 0.3, 0.2, 0.1])
medidas = [pedido(int(n), 15) for n in perguntas]
ttft, entre = np.array([m[0] for m in medidas]), np.concatenate([m[1:] for m in medidas])
print(
    f"TTFT          | metade em {np.median(ttft):>4.0f} ms | pior {ttft.max():>4.0f} ms (pergunta de {perguntas[ttft.argmax()]} tokens)"
)
print(
    f"entre tokens  | metade em {np.median(entre):>4.0f} ms | cerca de {1000 / np.median(entre):.0f} tokens por segundo"
)
```

```text
TTFT          | metade em   96 ms | pior 1098 ms (pergunta de 800 tokens)
entre tokens  | metade em   28 ms | cerca de 36 tokens por segundo
```

As perguntas são tokens sorteados: para medir tempo, o assunto não importa. O pior TTFT é o da pergunta comprida, como o [prefill](/conceitos/batching-e-kv-cache) previa. Uma média única misturaria os dois tempos e não diria qual consertar.

## Vazão, p50, p95 e p99

A **vazão** (*throughput*) é quantos pedidos terminam por segundo. O **p95** é o tempo que 95% dos pedidos não ultrapassam. O p50 é o do meio. Por que não usar a média?

```py
t = np.concatenate(
    [r.normal(200, 20, 1900), r.normal(2000, 200, 100)]
)  # 5% dos pedidos caem em um caso lento
print(
    f"média {t.mean():.0f} ms |",
    " | ".join(f"p{q} {np.percentile(t, q):.0f} ms" for q in (50, 95, 99)),
)
paginas = r.choice(t, (5000, 10)).max(1)  # uma tela que faz 10 pedidos
print(f"telas com 10 pedidos que pegam ao menos um lento: {(paginas > 1000).mean():.0%}")
for n in (30, 300, 3000):
    p99 = [np.percentile(r.choice(t, n), 99) for _ in range(500)]
    print(
        f"p99 medido com {n:>4} pedidos varia de {np.percentile(p99, 5):>4.0f} a {np.percentile(p99, 95):.0f} ms"
    )
```

```text
média 290 ms | p50 202 ms | p95 331 ms | p99 2170 ms
telas com 10 pedidos que pegam ao menos um lento: 41%
p99 medido com   30 pedidos varia de  233 a 2248 ms
p99 medido com  300 pedidos varia de 2005 a 2284 ms
p99 medido com 3000 pedidos varia de 2141 a 2217 ms
```

Três lições:

- A média descreve um pedido que quase **não existe**: uns esperaram 200 ms, outros 2 segundos.
- Um caso lento em vinte parece raro. Em uma tela com dez pedidos, ele atinge boa parte das pessoas.
- O p99 precisa de **muitas** medidas. Com 30 pedidos, ele é só o pior que apareceu.

Vazão e latência puxam para lados opostos: grupos maiores aumentam a primeira e pioram a segunda. Um número sem o outro não diz nada. “Mil por segundo” com espera de vinte segundos não serve a um chat.

## Memória, custo por mil previsões e resposta útil

A memória de um LLM tem duas partes: os **pesos**, que são fixos, e o **cache**, que cresce com as conversas:

```py
c = modelo.config
pesos = sum(p.numel() for p in modelo.parameters()) * 4
por_token = 2 * c.num_hidden_layers * c.num_key_value_heads * c.head_dim * 4
for conversas, tokens in ((1, 1000), (16, 1000), (16, 8000)):
    print(
        f"{conversas:>2} conversas de {tokens} tokens: pesos {pesos / 1e9:.2f} GB + cache {por_token * conversas * tokens / 1e9:.2f} GB"
    )
```

```text
 1 conversas de 1000 tokens: pesos 0.54 GB + cache 0.05 GB
16 conversas de 1000 tokens: pesos 0.54 GB + cache 0.74 GB
16 conversas de 8000 tokens: pesos 0.54 GB + cache 5.90 GB
```

O custo sai de uma divisão: o preço da hora da máquina pelo que ela **entrega** na hora. E nem toda resposta conta. A **resposta útil** chegou no prazo e estava certa para o uso. Os valores abaixo são inventados, para mostrar a conta:

```py
def por_mil(preco_hora, por_segundo, ocupacao, uteis):
    return preco_hora / (por_segundo * 3600 * ocupacao * uteis) * 1000

for nome, a in {
    "no papel: sempre cheia, tudo útil": (12, 10, 1.0, 1.0),
    "de verdade: 25% ocupada, 80% úteis": (12, 10, 0.25, 0.8),
    "máquina com metade do preço": (6, 4, 0.60, 0.8),
}.items():
    print(f"{nome:<36} R$ {por_mil(*a):.2f} por mil respostas úteis")
```

```text
no papel: sempre cheia, tudo útil    R$ 0.33 por mil respostas úteis
de verdade: 25% ocupada, 80% úteis   R$ 1.67 por mil respostas úteis
máquina com metade do preço          R$ 0.87 por mil respostas úteis
```

A mesma máquina custa cinco vezes mais quando fica parada a maior parte do dia e erra uma em cinco. Repare na terceira linha: a máquina mais lenta e mais ocupada saiu mais barata que a segunda. Inclua na conta as chamadas repetidas, o armazenamento e as pessoas que revisam.

> [!sim] Meça de fora
>
> O tempo que vale é o do cliente, com rede e fila. O cronômetro dentro do modelo não vê a espera na porta.

> [!nao] Medir só a velocidade
>
> Um modelo quantizado que responde na metade do tempo e erra mais pode custar mais por resposta útil.

> [!atencao] Guarde a distribuição, e não só o p95 pronto
>
> Não dá para tirar a média de p95 de dez máquinas: o resultado não é o p95 de nada. Junte os histogramas e calcule depois. O [Prometheus](/conceitos/prometheus-e-grafana-com-opentelemetry) faz isso.
