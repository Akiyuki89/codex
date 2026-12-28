> [!definicao]
>
> Dois truques deixam a inferência mais barata. O **batching** processa vários pedidos juntos. O **KV cache** guarda resultados intermediários do texto já lido, para o modelo não recomeçar do zero a cada palavra.

> [!analogia] O elevador do prédio
>
> O elevador gasta quase o mesmo para levar uma pessoa ou oito. Se a porta espera **três segundos**, sobe mais gente por viagem. Se espera três minutos, todos desistem. Agora o porteiro: quem já mostrou o documento hoje passa direto, porque ele **lembrou**. Sem memória, cada passo pelo saguão pediria o documento outra vez.

```animacao
elevador-do-predio-ml
```

## Batching dinâmico e filas

Uma placa de vídeo faz mil contas iguais quase no tempo de uma. Um pedido por vez desperdiça a máquina. O **batching dinâmico** segura o primeiro pedido por alguns milissegundos e leva junto quem chegar.

A simulação usa um modelo que gasta 20 ms fixos mais 1 ms por item. Chegam 60 pedidos por segundo, e o grupo leva no máximo 16:

```py
import numpy as np

def simular(espera_ms, maximo, por_segundo=60, n=4000):
    chegada = np.cumsum(np.random.default_rng(70).exponential(1000 / por_segundo, n))  # em ms
    livre, i, tempos, grupos = 0.0, 0, [], []
    while i < n:
        comeca = max(livre, chegada[i])
        if maximo > 1:
            comeca = max(livre, chegada[i] + espera_ms)
        j = i + 1
        while j < n and j - i < maximo and chegada[j] <= comeca:
            j += 1
        if j - i == maximo:
            comeca = max(livre, chegada[j - 1])  # encheu: não precisa esperar
        livre = comeca + 20 + (j - i)
        tempos += list(livre - chegada[i:j])
        grupos.append(j - i)
        i = j
    return np.percentile(tempos, [50, 95]), np.mean(grupos)

for espera, maximo in ((0, 1), (0, 16), (10, 16), (100, 16)):
    (p50, p95), g = simular(espera, maximo)
    print(
        f"espera {espera:>3} ms, até {maximo:>2} juntos | metade em {p50:>6.0f} ms, 95% em {p95:>6.0f} ms | grupo médio {g:.1f}"
    )
```

```text
espera   0 ms, até  1 juntos | metade em   9422 ms, 95% em  18400 ms | grupo médio 1.0
espera   0 ms, até 16 juntos | metade em     31 ms, 95% em     43 ms | grupo médio 1.6
espera  10 ms, até 16 juntos | metade em     32 ms, 95% em     43 ms | grupo médio 1.8
espera 100 ms, até 16 juntos | metade em     85 ms, 95% em    128 ms | grupo médio 7.2
```

Um a um, o serviço faz 48 por segundo e chegam 60: a fila cresce sem parar. Em grupo, sobra máquina. Repare na última linha: esperar **demais** só atrasa. Aqui, nem foi preciso esperar de propósito, porque a fila já forma o grupo enquanto o anterior roda.

Em modelos de linguagem há um problema a mais: cada resposta tem um tamanho. No grupo fixo, quem terminou fica sentado até o mais lento acabar. O **batching contínuo** troca quem saiu por alguém da fila, a cada token:

```py
tamanhos = np.random.default_rng(71).choice(
    [10, 20, 30, 200], 64, p=[0.4, 0.3, 0.2, 0.1]
)  # tokens de cada resposta
fixo = sum(max(tamanhos[i : i + 8]) for i in range(0, 64, 8))
vagas, passos, fila = [], 0, list(tamanhos)
while fila or vagas:
    while fila and len(vagas) < 8:
        vagas.append(fila.pop(0))
    vagas = [t - 1 for t in vagas if t > 1]
    passos += 1
print(
    f"64 respostas, 8 vagas | grupo fixo: {fixo} passos | contínuo: {passos} passos | {fixo / passos:.1f}x menos"
)
```

```text
64 respostas, 8 vagas | grupo fixo: 1260 passos | contínuo: 420 passos | 3.0x menos
```

## Prefill, decodificação e sequência máxima

Gerar texto tem duas fases:

- **Prefill**: o modelo lê a pergunta inteira de uma vez. É o que demora até a primeira palavra.
- **Decodificação**: escreve um token por vez, e cada um depende do anterior.

Veja as duas em um modelo real e pequeno, no processador (os tempos mudam em cada máquina):

```py
import copy, time, torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from transformers.utils import logging

logging.set_verbosity_error()
logging.disable_progress_bar()

NOME, REV = "HuggingFaceTB/SmolLM2-135M-Instruct", "12fd25f77366fa6b3b4b768ec3050bf629380bac"
tok = AutoTokenizer.from_pretrained(NOME, revision=REV)
modelo = AutoModelForCausalLM.from_pretrained(NOME, revision=REV, dtype=torch.float32).eval()
regras = tok(
    "The library opens at nine and closes at six. " * 120, return_tensors="pt"
).input_ids

@torch.inference_mode()
def gerar(ids, n, usar_cache=True, cache=None):
    entrada, tudo, tempos = ids, ids, []
    for _ in range(n):
        t = time.perf_counter()
        s = modelo(
            entrada if usar_cache else tudo, cache=cache, use_cache=usar_cache, logits_to_keep=1
        )
        novo = s.logits[:, -1].argmax(-1, keepdim=True)  # o token mais provável
        cache, entrada, tudo = s.cache if usar_cache else None, novo, torch.cat([tudo, novo], 1)
        tempos.append((time.perf_counter() - t) * 1000)
    return tudo[0, ids.shape[1] :].tolist(), tempos

gerar(regras[:, :16], 2)  # aquecimento
for n in (32, 256, 1024):
    _, t = gerar(regras[:, :n], 10)
    print(
        f"pergunta de {n:>4} tokens | primeira palavra: {t[0]:>5.0f} ms | cada uma das outras: {np.mean(t[1:]):.0f} ms"
    )
```

```text
pergunta de   32 tokens | primeira palavra:    54 ms | cada uma das outras: 24 ms
pergunta de  256 tokens | primeira palavra:   260 ms | cada uma das outras: 27 ms
pergunta de 1024 tokens | primeira palavra:  1250 ms | cada uma das outras: 28 ms
```

A primeira palavra acompanha o tamanho da pergunta. As outras quase não mudam.

A **sequência máxima** é o limite de tokens que o modelo aguenta, somando pergunta e resposta. Se a pergunta ocupa quase tudo, a resposta sai cortada. Reserve o espaço dela antes de montar o texto.

## Cache de prefixos e KV cache

Na [atenção](/conceitos/atencao-em-transformers), cada token gera uma **chave** (K) e um **valor** (V), que os próximos consultam. Eles não mudam depois de prontos. O **KV cache** os guarda, e o modelo processa só o token novo:

```py
sem, t_sem = gerar(regras[:, :256], 20, usar_cache=False)
com, t_com = gerar(regras[:, :256], 20)
print(
    f"20 palavras sem cache: {sum(t_sem) / 1000:.1f} s | com cache: {sum(t_com) / 1000:.1f} s | texto igual: {sem == com}"
)

c = modelo.config
por_token = 2 * c.num_hidden_layers * c.num_key_value_heads * c.head_dim * 4  # K e V, 4 bytes
print(
    f"cada token guardado ocupa {por_token / 1024:.0f} KB | conversa de {c.max_position_embeddings} tokens: {por_token * c.max_position_embeddings / 1e6:.0f} MB"
)
print(f"os pesos do modelo: {sum(p.numel() for p in modelo.parameters()) * 4 / 1e6:.0f} MB")
```

```text
20 palavras sem cache: 5.3 s | com cache: 0.8 s | texto igual: True
cada token guardado ocupa 45 KB | conversa de 8192 tokens: 377 MB
os pesos do modelo: 538 MB
```

O mesmo texto em bem menos tempo. O preço é memória: uma única conversa no limite ocupa mais da metade do que ocupam os pesos. Por isso, em servidores de LLM, é o cache que decide **quantas conversas** cabem juntas.

O **cache de prefixo** vai além: se muitas perguntas começam com o mesmo texto (as regras do atendimento), esse começo é lido uma vez e reaproveitado:

```py
prefixo, p1 = (
    regras[:, :1000],
    tok(" Question: when does it open?", return_tensors="pt").input_ids,
)
with torch.inference_mode():
    guardado = modelo(prefixo, use_cache=True, logits_to_keep=1).cache
a, ta = gerar(torch.cat([prefixo, p1], 1), 5)
b, tb = gerar(p1, 5, cache=copy.deepcopy(guardado))
print(
    f"primeira palavra | lendo tudo: {ta[0]:.0f} ms | com o prefixo guardado: {tb[0]:.0f} ms | texto igual: {a == b}"
)
```

```text
primeira palavra | lendo tudo: 1248 ms | com o prefixo guardado: 46 ms | texto igual: True
```

> [!sim] Ponha o que é fixo no começo do prompt
>
> O reaproveitamento vale do início até a primeira diferença. Uma data ou um nome na primeira linha joga fora o cache de tudo o que vem depois.

> [!nao] Um cache para todos os clientes
>
> O tempo de resposta pode revelar que alguém já enviou aquele texto. Separe o cache por cliente quando o prefixo tiver dado privado; veja [isolamento de cache](/conceitos/isolamento-de-cache-e-historico-no-rag).

> [!atencao] O cache de prefixo só acelera a leitura
>
> A escrita segue um token por vez. Se as suas respostas são longas, o ganho total é pequeno, mesmo com o prefixo inteiro guardado.
