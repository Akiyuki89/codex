> [!definicao]
>
> **Candidatos** são os trechos que passam da primeira triagem. Na **busca híbrida**, eles vêm de duas fontes: a **lexical**, que compara palavras, e a **densa**, que compara [vetores](/conceitos/embeddings).

> [!analogia] Dois amigos e o nome do filme
>
> “Aquele do barco que afunda”, diz um: ele lembra da **história**. “Começa com *Tita*”, diz o outro: ele lembra da **palavra**. Sozinho, cada um às vezes empaca. Juntos na locadora, saem com o filme certo quase sempre. E, se os dois apontam para a **mesma caixa**, ela só vai uma vez para a sacola.

```animacao
dois-amigos-e-o-filme-ml
```

## Texto no PostgreSQL

O PostgreSQL já sabe buscar palavras. O `to_tsvector` reduz cada uma ao radical (“vendas” e “venda” viram `vend`) e joga fora as muito comuns. O `ts_rank_cd` dá a nota.

```sql
CREATE TABLE ajuda (id text PRIMARY KEY, texto text,
  busca tsvector GENERATED ALWAYS AS (to_tsvector('portuguese', texto)) STORED);
CREATE INDEX ON ajuda USING gin (busca);
INSERT INTO ajuda (id, texto) VALUES
  ('a31', 'O erro E-417 aparece quando o código da carta não existe na edição.'),
  ('a32', 'O erro E-503 indica manutenção em andamento.'),
  ('a10', 'O reembolso pode ser pedido em até 30 dias depois da cobrança.'),
  ('a22', 'A nota fiscal sai ao concluir a venda.');

SELECT id, round(ts_rank_cd(busca, q)::numeric, 2) AS nota, texto
FROM ajuda, websearch_to_tsquery('portuguese', 'erro E-417') AS q
WHERE busca @@ q ORDER BY nota DESC;

SELECT count(*) AS achados
FROM ajuda, websearch_to_tsquery('portuguese', 'quero meu dinheiro de volta') AS q
WHERE busca @@ q;
```

```text
 id  | nota |                                texto
-----+------+---------------------------------------------------------------------
 a31 | 0.05 | O erro E-417 aparece quando o código da carta não existe na edição.

 achados
---------
       0
```

O código foi certeiro. A segunda busca voltou **vazia**: ninguém escreveu “dinheiro” no texto do reembolso. O `websearch_to_tsquery` também exige **todas** as palavras, o que é severo para perguntas longas. Muita gente troca o “e” por “ou” e deixa a nota ordenar.

Há outro limite. O `ts_rank_cd` olha só para o próprio texto. Ele não sabe que “E-417” é raro no acervo e “erro” é comum. Mais detalhes em [busca textual](/conceitos/busca-textual-e-pg-trgm).

## BM25: a palavra rara vale mais

O [BM25](/conceitos/bag-of-words-tf-idf-e-bm25) usa a raridade no **acervo inteiro**. Ele é o padrão de motores como Elasticsearch, OpenSearch e Lucene. No PostgreSQL, aparece em extensões de terceiros. Para o nosso acervo de 48 textos, 25 linhas de Python bastam:

```py bm25.py
import math, re, unicodedata
from collections import Counter

def palavras(texto):
    sem_acento = "".join(c for c in unicodedata.normalize("NFD", texto.lower())
                         if not unicodedata.combining(c))
    return re.findall(r"[a-z0-9]+(?:-[a-z0-9]+)*", sem_acento)        # "E-417" fica inteiro

class BM25:
    def __init__(self, textos, k1=1.2, b=0.75):
        self.docs = [Counter(palavras(t)) for t in textos]
        self.tam = [sum(d.values()) for d in self.docs]
        self.medio, self.k1, self.b = sum(self.tam) / len(textos), k1, b
        self.em_quantos = Counter(p for d in self.docs for p in d)

    def notas(self, pergunta):
        saida = []
        for d, tam in zip(self.docs, self.tam):
            nota = 0
            for p in palavras(pergunta):
                n = self.em_quantos[p]
                raridade = math.log(1 + (len(self.docs) - n + 0.5) / (n + 0.5))
                freio = self.k1 * (1 - self.b + self.b * tam / self.medio)
                nota += raridade * d[p] * (self.k1 + 1) / (d[p] + freio)
            saida.append(nota)
        return saida
```

## Busca densa e união por ID

Agora, as duas buscas sobre o mesmo acervo. Os arquivos `acervo.csv` e `acervo.py` estão na [prática dos dois modelos](/conceitos/pratica-dois-modelos-de-embedding).

```py candidatos.py
import numpy as np
from acervo import ACERVO, IDS, TEXTOS
from bm25 import BM25
from vetores import Codificador

codificar = Codificador("e5")
V = codificar(TEXTOS)
lexical = BM25(TEXTOS)
titulo = {a["id"]: a["titulo"] for a in ACERVO}

def buscar_lexical(pergunta, k):
    notas = np.array(lexical.notas(pergunta))
    return [IDS[i] for i in np.argsort(-notas, kind="stable")[:k] if notas[i] > 0]

def buscar_densa(pergunta, k):
    notas = V @ codificar([pergunta], pergunta=True)[0]
    return [IDS[i] for i in np.argsort(-notas, kind="stable")[:k]]

def candidatos(pergunta, k=3):
    origem = {}  # id -> quem achou
    for nome, busca in (("lexical", buscar_lexical), ("densa", buscar_densa)):
        for id_ in busca(pergunta, k):
            origem.setdefault(id_, []).append(nome)
    return origem

for pergunta in ("o que significa E-417?", "dá para deixar a tela preta?"):
    print(pergunta)
    for id_, quem in candidatos(pergunta).items():
        print("  ", id_, titulo[id_], "<-", " + ".join(quem))
```

```text
o que significa E-417?
   a31 Erro E-417 <- lexical + densa
   a33 Ambiente de testes <- lexical
   a44 Modo escuro <- lexical
   a32 Erro E-503 <- densa
   a47 Pedir uma melhoria <- densa
dá para deixar a tela preta?
   a13 Nota fiscal da assinatura (NFS-e) <- lexical
   a24 Pagamento por Pix <- lexical
   a14 Cadastrar carta por foto <- lexical
   a44 Modo escuro <- densa
   a11 Cancelar a assinatura <- densa
   a38 Pedidos da LGPD <- densa
```

No código, as duas acertam. Na tela preta, só a densa achou o **modo escuro**: a lexical se agarrou a palavras soltas. A união por `id` leva os dois mundos adiante e anota **quem achou**, o que ajuda muito na hora de investigar.

Pegue **mais** candidatos do que vai usar: 20 ou 50 de cada lado, para no fim ficar com 5. A próxima etapa, a [fusão](/conceitos/reciprocal-rank-fusion), decide a ordem.

| Pergunta com | Quem costuma ajudar |
| --- | --- |
| Código, sigla, nome de produto | Lexical |
| Paráfrase, gíria, outro idioma | Densa |
| Nome próprio **e** descrição | As duas |

> [!nao] Filtrar o acesso só de um lado
>
> As duas buscas precisam do **mesmo** filtro de cliente e de grupo. Se só a densa filtra, a lexical traz o documento proibido pela outra porta.

> [!atencao] O separador de palavras decide
>
> Se o programa quebra “E-417” em “E” e “417”, a busca por código enfraquece. Teste o separador com os **seus** códigos, siglas e nomes com número antes de culpar a nota.
