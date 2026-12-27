> [!definicao]
>
> Nesta prática, você compara o **top 10 aproximado** com o **top 10 exato** dentro do **mesmo cliente** e mede a **interseção** e a **latência p95**, separando filtros comuns e raros.

> [!analogia] A contagem do estoque
>
> Na contagem **completa**, alguém tira tudo da prateleira. Na **rápida**, olha por cima e anota. Para saber se dá para confiar na rápida, faça as duas **no mesmo corredor** e compare. E faça também no corredor pequeno, do fundo: é lá que a rápida costuma pular uma caixa.

```animacao
contagem-do-estoque-ml
```

## O desafio

Compare os dois tops dentro do mesmo tenant. Meça a interseção e o p95, separando clientes grandes e pequenos.

Você precisa de um PostgreSQL com pgvector, da variável `PGURL` e do [`carga.py`](/conceitos/hnsw-e-ivfflat).

## Passo 1: preparar os dois lados

São 40 mil vetores e três clientes. O índice vetorial é compartilhado, e há um índice comum em `tenant`.

```py medir_pg.py
import time
import numpy as np
from carga import conectar, carregar, gerar_perguntas, literal

con = conectar()
vetores, donos = carregar(con)
con.execute("CREATE INDEX trechos_hnsw ON trechos USING hnsw (embedding vector_cosine_ops)")
con.execute("CREATE INDEX trechos_tenant ON trechos (tenant)")
con.execute("ANALYZE trechos")
Q = [literal(q) for q in gerar_perguntas(200)]
SQL = "SELECT id FROM trechos WHERE tenant = %s ORDER BY embedding <=> %s::vector LIMIT 10"
```

## Passo 2: obrigar cada caminho

O banco escolhe o plano sozinho. Para comparar, precisamos **forçar** cada um. Desligar tipos de leitura serve para experimento, e nunca para produção.

```py medir_pg.py
CAMINHOS = {
    "exato":              ["enable_indexscan = off"],
    "hnsw sem iterar":    ["enable_bitmapscan = off", "enable_seqscan = off", "enable_sort = off",
                           "hnsw.iterative_scan = off"],
    "hnsw iterando":      ["enable_bitmapscan = off", "enable_seqscan = off", "enable_sort = off"],
    "o banco escolhe":    [],
}

def rodar(tenant, ajustes):
    con.execute("RESET ALL")
    for a in ajustes: con.execute("SET " + a)
    for q in Q[:20]: con.execute(SQL, (tenant, q)).fetchall()          # aquecer
    respostas, tempos = [], []
    for q in Q:
        t = time.perf_counter()
        linhas = con.execute(SQL, (tenant, q)).fetchall()
        tempos.append((time.perf_counter() - t) * 1000)
        respostas.append({l[0] for l in linhas})
    return respostas, np.percentile(tempos, 95)

def plano(tenant, ajustes):
    con.execute("RESET ALL")
    for a in ajustes: con.execute("SET " + a)
    texto = "\n".join(l[0] for l in con.execute("EXPLAIN " + SQL, (tenant, Q[0])))
    return "hnsw" if "trechos_hnsw" in texto else "exato"
```

## Passo 3: medir

```py medir_pg.py
for tenant in ("grande", "medio", "raro"):
    total = int((donos == tenant).sum())
    print(f"{tenant}: {total} trechos")
    gabarito, _ = rodar(tenant, CAMINHOS["exato"])
    for nome, ajustes in CAMINHOS.items():
        respostas, p95 = rodar(tenant, ajustes)
        comum = np.mean([len(r & g) / 10 for r, g in zip(respostas, gabarito)])
        vieram = np.mean([len(r) for r in respostas])
        print(f"   {nome:<16} plano {plano(tenant, ajustes):<5} | vieram {vieram:>4.1f} | "
              f"interseção {comum:.2f} | p95 {p95:>5.1f} ms")
```

```text
grande: 35995 trechos
   exato            plano exato | vieram 10.0 | interseção 1.00 | p95   7.1 ms
   hnsw sem iterar  plano hnsw  | vieram 10.0 | interseção 0.87 | p95   0.8 ms
   hnsw iterando    plano hnsw  | vieram 10.0 | interseção 0.87 | p95   0.9 ms
   o banco escolhe  plano hnsw  | vieram 10.0 | interseção 0.87 | p95   0.9 ms
medio: 3811 trechos
   exato            plano exato | vieram 10.0 | interseção 1.00 | p95   2.1 ms
   hnsw sem iterar  plano hnsw  | vieram  3.7 | interseção 0.37 | p95   1.0 ms
   hnsw iterando    plano hnsw  | vieram 10.0 | interseção 0.73 | p95   3.2 ms
   o banco escolhe  plano hnsw  | vieram 10.0 | interseção 0.73 | p95   2.4 ms
raro: 194 trechos
   exato            plano exato | vieram 10.0 | interseção 1.00 | p95   0.5 ms
   hnsw sem iterar  plano hnsw  | vieram  0.2 | interseção 0.02 | p95   1.1 ms
   hnsw iterando    plano hnsw  | vieram 10.0 | interseção 0.88 | p95  20.8 ms
   o banco escolhe  plano exato | vieram 10.0 | interseção 1.00 | p95   0.9 ms
```

## O que concluir

- No cliente **grande**, o índice foi umas oito vezes mais rápido e trouxe 87% dos vizinhos certos. É a troca clássica, e o `ef_search` regula.
- No **médio**, sem iterar, vieram menos de 4 dos 10 pedidos. Iterando, vieram os 10, com 73% de acerto e **sem ganho de tempo** sobre a busca exata. Aqui o índice vetorial não se paga.
- No **raro**, iterar custou 20 ms para achar o que a busca exata achou em meio milissegundo.
- O banco escolheu bem nos extremos e **mal no meio**: preferiu o HNSW para o cliente médio, onde a exata acerta tudo em tempo parecido. Ele estima custo, e não sabe quanto acerto você perdeu.
- Um resultado só, somando os três, diria “interseção alta, p95 ótimo”. O cliente médio discordaria.

> [!atencao] O experimento que se engana sozinho
>
> Na primeira versão deste teste, todos os caminhos deram interseção 1,00 e o mesmo tempo. Bonito demais. O programa cliente estava reaproveitando um **comando preparado**: o plano da primeira medição valia para todas. Por isso o `carga.py` usa `prepare_threshold=None`. Quando quatro coisas diferentes medem igual, desconfie da medida.

## Limitação

Os vetores são sintéticos, com 64 dimensões e grupos bem comportados, e um só programa consulta por vez. A máquina é um computador pessoal. Com vetores reais, mais dimensões e dezenas de consultas juntas, os números mudam. O que fica é o **método**: mesmo cliente, mesmo filtro, gabarito exato e resultado separado por tamanho.

## Vá além

1. Suba o `hnsw.ef_search` para 200 no cliente grande. Quanto a interseção melhora, e a que preço?
2. Crie um índice HNSW **parcial**, só para o cliente `medio` (`WHERE tenant = 'medio'`), e meça de novo.
3. Apague metade dos trechos do cliente `raro` e repita. O que o banco escolhe agora?
