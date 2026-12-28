> [!definicao]
>
> Um **índice aproximado** (*ANN*, de vizinhos mais próximos aproximados) acha quase todos os vizinhos sem comparar com todos. O **HNSW** segue um mapa de ligações. O **IVFFlat** abre só algumas gavetas.

> [!analogia] Avião, ônibus e a pé
>
> Para visitar uma tia em outra cidade, você não passa de porta em porta pelo país. Vai de **avião** até a região, de **ônibus** até o bairro e **a pé** até a casa. Cada etapa tem passos menores. Às vezes, você para numa casa parecida, na rua ao lado. Quem anda um pouco mais pelo bairro **antes de desistir** erra menos.

```animacao
aviao-onibus-a-pe-ml
```

## A tabela do teste

Este `carga.py` cria 40 mil vetores sintéticos, de 200 “assuntos”, e distribui entre três clientes de tamanhos bem diferentes. Ele lê o endereço do banco na variável `PGURL`. Instale com `pip install "psycopg[binary]" numpy`.

```py carga.py
import os
import numpy as np
import psycopg

DIM = 64
RUIDO = 1.5

def conectar():
    # sem comandos preparados: cada consulta é planejada de novo, o que importa ao medir
    return psycopg.connect(os.environ["PGURL"], autocommit=True, prepare_threshold=None)

CENTROS = np.random.default_rng(53).normal(size=(200, DIM))  # 200 assuntos

def sortear(r, n):
    v = CENTROS[r.integers(200, size=n)] + r.normal(scale=RUIDO, size=(n, DIM))
    return (v / np.linalg.norm(v, axis=1, keepdims=True)).astype(np.float32)

def gerar(n):
    r = np.random.default_rng(1)
    donos = r.choice(["grande", "medio", "raro"], size=n, p=[0.9, 0.095, 0.005])
    return sortear(r, n), donos

def gerar_perguntas(n):
    return sortear(np.random.default_rng(2), n)

def literal(vetor):
    return "[" + ",".join(f"{x:.5f}" for x in vetor) + "]"

def carregar(con, n=40_000):
    con.execute("CREATE EXTENSION IF NOT EXISTS vector")
    con.execute("DROP TABLE IF EXISTS trechos")
    con.execute(
        f"CREATE TABLE trechos (id int PRIMARY KEY, tenant text NOT NULL, embedding vector({DIM}))"
    )
    vetores, donos = gerar(n)
    with con.cursor().copy("COPY trechos FROM STDIN") as copia:
        for i, (v, d) in enumerate(zip(vetores, donos)):
            copia.write_row((i, d, literal(v)))
    con.execute("ANALYZE trechos")
    return vetores, donos
```

A régua é o **recall em 10**: dos 10 vizinhos verdadeiros, quantos o índice trouxe? O gabarito é calculado pela busca exata, em NumPy.

```py aproximada.py
import time
import numpy as np
from carga import conectar, carregar, gerar_perguntas, literal

con = conectar()
vetores, donos = carregar(con)
Q = gerar_perguntas(100)
exato = np.argsort(-(Q @ vetores.T), axis=1)[:, :10]

def medir():
    acertos, tempos = 0, []
    for q, certo in zip(Q, exato):
        t = time.perf_counter()
        linhas = con.execute("SELECT id FROM trechos ORDER BY embedding <=> %s::vector LIMIT 10",
                             (literal(q),)).fetchall()
        tempos.append(time.perf_counter() - t)
        acertos += len({l[0] for l in linhas} & set(certo.tolist()))
    return f"recall {acertos / 1000:.2f} | mediana {np.median(tempos) * 1000:.1f} ms"

print("sem índice:", medir())
```

```text
sem índice: recall 1.00 | mediana 6.4 ms
```

## HNSW: o mapa em andares

O **HNSW** liga cada vetor a alguns vizinhos. O andar de cima tem poucos pontos e ligações longas, o avião. O de baixo tem todos, o caminho a pé. Três botões:

| Botão | O que é | Quando se escolhe |
| --- | --- | --- |
| `m` | Ligações por ponto (padrão 16) | Na criação |
| `ef_construction` | Quantos candidatos examinar ao ligar cada ponto (padrão 64) | Na criação |
| `hnsw.ef_search` | Quantos candidatos manter na busca (padrão 40) | A cada consulta |

```py aproximada.py
def criar(sql):
    con.execute("DROP INDEX IF EXISTS idx")
    t = time.perf_counter()
    con.execute("CREATE INDEX idx ON trechos USING " + sql)
    mb = con.execute("SELECT pg_relation_size('idx') / 1048576").fetchone()[0]
    return f"criado em {time.perf_counter() - t:.1f} s, {mb} MB"

for m, efc in ((4, 16), (16, 64)):
    print(
        f"m={m} ef_construction={efc}:",
        criar(f"hnsw (embedding vector_cosine_ops) WITH (m = {m}, ef_construction = {efc})"),
    )
    for ef in (10, 40, 200):
        con.execute(f"SET hnsw.ef_search = {ef}")
        print(f"   ef_search={ef:<3}", medir())
```

```text
m=4 ef_construction=16: criado em 0.7 s, 16 MB
   ef_search=10  recall 0.14 | mediana 0.7 ms
   ef_search=40  recall 0.33 | mediana 0.7 ms
   ef_search=200 recall 0.59 | mediana 1.1 ms
m=16 ef_construction=64: criado em 3.8 s, 21 MB
   ef_search=10  recall 0.75 | mediana 0.6 ms
   ef_search=40  recall 0.91 | mediana 0.9 ms
   ef_search=200 recall 0.99 | mediana 3.1 ms
```

O mapa pobre, com `m=4`, nunca alcança o rico, por mais que se procure. E o `ef_search` compra acerto com tempo, **sem refazer** o índice. O valor precisa ser pelo menos o tamanho do seu `LIMIT`.

## IVFFlat: as gavetas

O **IVFFlat** agrupa os vetores em **listas** (`lists`), cada uma com um centro. A busca acha os centros mais próximos e abre só `probes` listas. É como procurar a tia apenas nos dois bairros mais prováveis.

```py aproximada.py
print("lists=100:", criar("ivfflat (embedding vector_cosine_ops) WITH (lists = 100)"))
for probes in (1, 10, 40):
    con.execute(f"SET ivfflat.probes = {probes}")
    print(f"   probes={probes:<3}", medir())
```

```text
lists=100: criado em 0.4 s, 11 MB
   probes=1   recall 0.62 | mediana 0.6 ms
   probes=10  recall 0.84 | mediana 0.8 ms
   probes=40  recall 0.97 | mediana 1.4 ms
```

Os centros são calculados com os dados **que existem na hora da criação**. Índice criado com a tabela vazia, ou antes de o acervo mudar de assunto, tem gavetas que não combinam com o conteúdo. A documentação sugere começar com `linhas / 1000` listas até 1 milhão de linhas. A partir da versão 1.0 do pgvector, o padrão de `probes` é a raiz quadrada de `lists`. Antes, era 1.

## Memória, escrita e recall

| | HNSW | IVFFlat |
| --- | --- | --- |
| Criação | Mais lenta | Mais rápida |
| Tamanho | Maior: guarda as ligações | Menor |
| Tabela vazia | Pode criar | Espere ter dados |
| Inserir uma linha | Mais caro: acha vizinhos e liga | Mais barato: acha a gaveta |
| Acerto pela mesma espera | Em geral, melhor | Em geral, pior |

A última linha é a tendência que a documentação descreve. No nosso teste pequeno, os dois ficaram **perto**, e o IVFFlat com 40 listas abertas até passou na frente do HNSW padrão. No **seu** acervo, meça. O HNSW se constrói bem mais rápido quando cabe em `maintenance_work_mem`, e responde melhor quando cabe na memória do banco.

> [!sim] Comece pelo padrão
>
> HNSW com `m=16` e `ef_construction=64`. Mexa primeiro no `ef_search`, que não exige recriar nada.

> [!nao] Confundir os dois recalls
>
> Recall **aproximado** 1,00 quer dizer “igual à busca exata”. Se o modelo de embedding acha o texto errado, o índice perfeito devolve o texto errado bem depressa.

> [!atencao] O índice falha calado
>
> Um vizinho perdido não gera erro. A única forma de saber é rodar as mesmas perguntas sem índice, de tempos em tempos, e comparar.
