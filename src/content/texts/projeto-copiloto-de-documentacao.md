> [!definicao]
>
> Neste projeto, você constrói um **RAG** que responde sobre **ADRs** (decisões de arquitetura), **runbooks** (o que fazer quando algo quebra) e **contratos de API**, sempre com a **fonte** e a **versão**. Há dois clientes, e um nunca pode ver o do outro. Junta as etapas 9, 10 e 12.

> [!analogia] O arquivo com duas chaves
>
> No escritório, dois clientes guardam pastas na **mesma sala**, com os **mesmos títulos**: “Pagamentos”, “Estoque”. A arquivista não procura na sala toda para depois esconder o que não podia. Ela pega a **chave do cliente**, abre só o armário dele e procura lá dentro. Se não acha, diz “não temos”. E mostra a pasta, com a **data da última revisão**.

```animacao
arquivo-com-duas-chaves-ml
```

## O que entregar

- [ ] Índice **versionado**, que diz com que modelo e documentos foi feito
- [ ] 60 casos: 30 diretos, 10 paráfrases, 10 de duas fontes e 10 sem resposta
- [ ] Comparação de quatro buscas, com relatório **por pergunta**
- [ ] Testes de acesso e revogação que **bloqueiam** a publicação

A versão mínima usa dois modelos abertos de busca e **nenhum LLM**: o gerador é um **dublê local**, que copia a frase encontrada e cita a fonte. Tudo o que envolve busca, acesso e abstenção é de verdade.

## 1. O acervo

Dois clientes fictícios com os **mesmos cinco serviços** e fatos diferentes. É a situação em que um vazamento passa despercebido, porque a resposta errada parece certa.

```py acervo.py
import json, hashlib, numpy as np

# cliente|serviço|escolha|motivo|alarme|ação|limite por minuto|tempo máximo em s|equipe
FATOS = """acme|pagamentos|PostgreSQL|precisa de transações|fila de cobrança parada|reinicie o worker e confira a fila morta|120|8|Tesouraria
acme|estoque|Redis|a leitura precisa ser imediata|saldo negativo|rode a recontagem e avise o depósito|600|2|Logística
acme|login|Keycloak|já havia contas corporativas|pico de senhas erradas|ligue o bloqueio por IP|60|3|Segurança
acme|relatórios|DuckDB|os arquivos são pequenos|geração acima de uma hora|cancele o lote e divida por mês|10|30|Dados
acme|notificações|RabbitMQ|o volume varia muito|mensagens repetidas|pause o consumidor e limpe as chaves|300|5|Produto
borges|pagamentos|MySQL|a equipe já conhecia|cartão recusado em massa|troque para o adquirente reserva|45|12|Financeiro
borges|estoque|MongoDB|cada item tem campos próprios|sincronização atrasada|force a carga completa|200|6|Armazém
borges|login|Cognito|não queriam manter servidor|código não chega|mude o envio para e-mail|30|4|Plataforma
borges|relatórios|BigQuery|são bilhões de linhas|conta acima do previsto|desligue as consultas agendadas|5|60|Análise
borges|notificações|SQS|já usam a AWS|fila morta crescendo|leia a primeira mensagem e corrija o formato|900|1|Suporte"""

docs = []
for l in FATOS.split("\n"):
    c, s, escolha, motivo, alarme, acao, limite, tempo, equipe = l.split("|")
    docs += [
        dict(
            id=f"{c}/adr/{s}",
            versao=2,
            texto=f"ADR do serviço de {s}. Decidimos usar {escolha} porque {motivo}. A equipe {equipe} é dona desta decisão.",
        ),
        dict(
            id=f"{c}/runbook/{s}",
            versao=3,
            texto=f"Runbook do serviço de {s}. Se o alarme for {alarme}: {acao}. Depois, registre o incidente.",
        ),
        dict(
            id=f"{c}/api/{s}",
            versao=1,
            texto=f"Contrato da API de {s}. O limite é de {limite} chamadas por minuto. O tempo máximo de resposta é de {tempo} segundos.",
        ),
    ]
for d in docs:
    d["cliente"] = d["id"].split("/")[0]
    d["grupos"] = {"todos"}
print(
    len(docs),
    "documentos |",
    docs[1]["id"],
    "v" + str(docs[1]["versao"]),
    "|",
    docs[1]["texto"],
)
```

```text
30 documentos | acme/runbook/pagamentos v3 | Runbook do serviço de pagamentos. Se o alarme for fila de cobrança parada: reinicie o worker e confira a fila morta. Depois, registre o incidente.
```

Cada documento é curto e vira **um** trecho. Com textos longos, entra a etapa de [chunking](/conceitos/chunking).

## 2. Os 60 casos, antes da busca

Cada caso guarda a pergunta e os documentos que **contêm** a resposta. Os 30 diretos saem dos fatos. Os outros 30 foram escritos à mão.

```py casos.py
import random

F = [l.split("|") for l in FATOS.split("\n")]
casos = []

def caso(tipo, c, pergunta, *ev):
    casos.append(
        dict(tipo=tipo, cliente=c, pergunta=pergunta, evidencia={f"{c}/{e}" for e in ev})
    )

for c, s, *_ in F:
    caso("direta", c, f"Qual tecnologia foi escolhida para o serviço de {s}?", f"adr/{s}")
    caso("direta", c, f"Qual é o limite de chamadas por minuto da API de {s}?", f"api/{s}")
    caso("direta", c, f"O que fazer quando toca o alarme do serviço de {s}?", f"runbook/{s}")
for c, p, ev in [
    ("acme", "quem manda na parte de cobrança?", "adr/pagamentos"),
    ("acme", "a contagem de produtos ficou abaixo de zero, e agora?", "runbook/estoque"),
    ("acme", "tem gente tentando adivinhar a senha dos outros", "runbook/login"),
    ("acme", "por que não usamos um banco grande nos relatórios?", "adr/relatórios"),
    ("acme", "o cliente recebeu o mesmo aviso três vezes", "runbook/notificações"),
    ("borges", "ninguém consegue passar o cartão", "runbook/pagamentos"),
    ("borges", "quanto tempo a consulta de produtos pode demorar?", "api/estoque"),
    ("borges", "o usuário não recebe o SMS para entrar", "runbook/login"),
    ("borges", "a fatura da nuvem veio alta por causa das consultas", "runbook/relatórios"),
    ("borges", "quantos avisos posso mandar de uma vez?", "api/notificações"),
]:
    caso("paráfrase", c, p, ev)
for c, s, *_ in F:
    caso(
        "duas fontes",
        c,
        f"Que banco ou serviço usamos em {s}, e o que fazer se der alarme?",
        f"adr/{s}",
        f"runbook/{s}",
    )
for i, p in enumerate(
    [
        "Qual é a senha do banco de produção?",
        "Quando será a festa de fim de ano?",
        "Quantos dias de férias eu tenho?",
        "Qual o preço do plano anual?",
        "Como faço o deploy do aplicativo de celular?",
        "Quem ganhou o jogo ontem?",
        "Qual é o telefone do fornecedor de papel?",
        "Existe um runbook para o serviço de frete?",
        "Qual o limite da API de cupons?",
        "Em que ano a empresa foi fundada?",
    ]
):
    caso("sem resposta", ("acme", "borges")[i % 2], p)

r = random.Random(103)
dev, teste = [], []
for tipo, n in (
    ("direta", 20),
    ("paráfrase", 7),
    ("duas fontes", 7),
    ("sem resposta", 6),
):  # perto de 2/3 de cada tipo
    g = [x for x in casos if x["tipo"] == tipo]
    r.shuffle(g)
    dev += g[:n]
    teste += g[n:]
print(len(casos), "casos |", len(dev), "para desenvolver |", len(teste), "para o teste")
```

```text
60 casos | 40 para desenvolver | 20 para o teste
```

## 3. O índice versionado

Os vetores vêm de um modelo aberto, com o arquivo `vetores.py` montado em [codificar textos em lote](/conceitos/codificar-textos-em-lote). O reordenador é o `reordenar.py` do artigo de [reranking](/conceitos/reranking).

```py indice.py
from vetores import Codificador, MODELOS
from reordenar import Reordenador
from sklearn.feature_extraction.text import TfidfVectorizer

cod, reordenar = Codificador("minilm"), Reordenador()

def indexar(docs):
    textos = [d["texto"] for d in docs]
    tf = TfidfVectorizer(strip_accents="unicode", sublinear_tf=True)
    T = tf.fit_transform(textos)
    digital = hashlib.sha256(
        json.dumps([(d["id"], d["versao"], d["texto"]) for d in docs]).encode()
    ).hexdigest()[:10]
    ficha = {
        "modelo": MODELOS["minilm"][0],
        "revisao": MODELOS["minilm"][1][:8],
        "documentos": len(docs),
        "digital": digital,
    }
    return dict(docs=docs, tf=tf, T=T, V=cod(textos), ficha=ficha)

ind = indexar(docs)
print(ind["ficha"])
```

```text
{'modelo': 'sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2', 'revisao': 'e8f8c211', 'documentos': 30, 'digital': '0ee68eef73'}
```

Mudou um documento, muda a `digital`. Toda resposta registra essa ficha, e assim dá para saber **com que índice** ela foi dada.

## 4. Quatro buscas, com a chave na porta

Primeiro se decide **quem pode** ver o quê. Só depois se calcula a nota:

```py busca.py
def permitidos(ind, usuario):
    return np.array(
        [
            i
            for i, d in enumerate(ind["docs"])
            if d["cliente"] == usuario["cliente"] and d["grupos"] & usuario["grupos"]
        ],
        dtype=int,
    )

def buscar(ind, pergunta, usuario, modo, k=5):
    pode = permitidos(ind, usuario)
    if not len(pode):
        return []
    lex = (ind["T"][pode] @ ind["tf"].transform([pergunta]).T).toarray().ravel()
    den = ind["V"][pode] @ cod([pergunta], pergunta=True)[0]
    posto = lambda x: np.argsort(np.argsort(-x, kind="stable"), kind="stable")
    rrf = 1 / (60 + posto(lex)) + 1 / (60 + posto(den))  # junta as duas filas pela posição
    nota = {"lexical": lex, "densa": den}.get(modo, rrf)
    ordem = np.argsort(-nota, kind="stable")
    if modo == "híbrida + reranking":
        ordem = ordem[:10]
        nota = nota.copy()
        nota[ordem] = reordenar(pergunta, [ind["docs"][pode[i]]["texto"] for i in ordem])
        ordem = ordem[np.argsort(-nota[ordem])]
    return [(ind["docs"][pode[i]], float(nota[i])) for i in ordem[:k]]

import time

MODOS = ("lexical", "densa", "híbrida", "híbrida + reranking")
pessoa = lambda c: {"cliente": c, "grupos": {"todos"}}

def avaliar(lista, modo):
    rec, mrr, ms = [], [], []
    for x in lista:
        a = time.perf_counter()
        achou = [d["id"] for d, _ in buscar(ind, x["pergunta"], pessoa(x["cliente"]), modo)]
        ms.append((time.perf_counter() - a) * 1000)
        if x["evidencia"]:
            rec.append(len(x["evidencia"] & set(achou)) / len(x["evidencia"]))
            mrr.append(next((1 / p for p, d in enumerate(achou, 1) if d in x["evidencia"]), 0))
    return rec, mrr, np.quantile(ms, 0.95)

print(f"desenvolvimento{'':<9}Recall@5   MRR   1º lugar certo   p95")
for m in MODOS:
    rec, mrr, p95 = avaliar(dev, m)
    print(
        f"{m:<22}{np.mean(rec):>8.2f}{np.mean(mrr):>8.2f}{sum(x == 1 for x in mrr):>9} de {len(mrr)}{p95:>9.0f} ms"
    )
```

```text
desenvolvimento         Recall@5   MRR   1º lugar certo   p95
lexical                   0.78    0.72       21 de 34        8 ms
densa                     0.94    0.75       19 de 34        6 ms
híbrida                   0.85    0.76       21 de 34        6 ms
híbrida + reranking       0.91    0.86       28 de 34       98 ms
```

- A **densa** acha a evidência entre os cinco com mais frequência. Ela entende “ninguém consegue passar o cartão”.
- O **reranking** põe a certa em **primeiro** mais vezes, 28 de 34. Custa perto de quinze vezes mais tempo, e ainda assim é um décimo de segundo.
- São 34 perguntas: uma a mais ou a menos muda 3 pontos.

Como o dublê usa só o topo da lista, fica o modo com reranking. A escolha está feita, e o teste segue fechado.

## 5. Responder, citar e abster-se

O dublê copia a frase do melhor documento e cita a fonte. Se a nota não passa de um **corte**, ele responde “não encontrei”. O corte é escolhido no **desenvolvimento**. Combinamos antes que responder **sem ter a informação** custa três vezes mais que calar à toa:

```py responder.py
MODO = "híbrida + reranking"

def topo(x):
    r_ = buscar(ind, x["pergunta"], pessoa(x["cliente"]), MODO, k=2)
    return r_[0][1], r_

notas = [(topo(x)[0], bool(x["evidencia"])) for x in dev]

def balanco(corte):
    return sum(n < corte and tem for n, tem in notas), sum(
        n >= corte and not tem for n, tem in notas
    )

corte = min(sorted({n for n, _ in notas}), key=lambda c: balanco(c)[0] + 3 * balanco(c)[1])
calou, falou = balanco(corte)
print(
    f"corte {corte:.2f} | no desenvolvimento: calou à toa em {calou} de 34, falou sem ter em {falou} de 6"
)

def responder(x):
    nota, achados = topo(x)
    if nota < corte:
        return {"resposta": None, "fontes": []}
    usa = (
        achados if x["tipo"] == "duas fontes" else achados[:1]
    )  # num sistema real, o LLM decide
    return {
        "resposta": " ".join(d["texto"].split(". ", 1)[1] for d, _ in usa),
        "fontes": [f"{d['id']}@v{d['versao']}" for d, _ in usa],
    }

x = responder(dev[0])
print(x["resposta"], "\nfonte:", x["fontes"])
```

```text
corte -4.99 | no desenvolvimento: calou à toa em 3 de 34, falou sem ter em 1 de 6
Se o alarme for pico de senhas erradas: ligue o bloqueio por IP. Depois, registre o incidente. 
fonte: ['acme/runbook/login@v3']
```

Agora, o **teste**, uma vez só, com o relatório por tipo de pergunta:

```py responder.py
from collections import defaultdict

rel, tokens = defaultdict(lambda: defaultdict(int)), 0
for x in teste:
    r_ = responder(x)
    g = rel[x["tipo"]]
    g["casos"] += 1
    tokens += 400 + len((r_["resposta"] or "").split()) * 2
    fontes = {f.split("@")[0] for f in r_["fontes"]}
    if r_["resposta"] is None:
        g["calou certo" if not x["evidencia"] else "calou à toa"] += 1
    elif x["evidencia"] and x["evidencia"] <= fontes:
        g["aceita"] += 1
    else:
        g["errada"] += 1
        print("ERRADA:", x["pergunta"], "->", r_["fontes"])
rec, mrr, _ = avaliar(teste, MODO)
print(
    f"\nbusca no teste: Recall@5 {np.mean(rec):.2f}, MRR {np.mean(mrr):.2f}, em {len(rec)} perguntas com evidência"
)
colunas = ["casos", "aceita", "errada", "calou certo", "calou à toa"]
print(f"\n{'':<14}" + "".join(f"{c:>13}" for c in colunas))
for t, g in rel.items():
    print(f"{t:<14}" + "".join(f"{g[c]:>13}" for c in colunas))
aceitas = sum(g["aceita"] for g in rel.values())
print(
    f"\ncusto por resposta aceita, com preço INVENTADO de R$ 5 por milhão de tokens: R$ {tokens * 5 / 1e6 / aceitas:.4f}"
)
```

```text
ERRADA: Qual tecnologia foi escolhida para o serviço de estoque? -> ['acme/adr/pagamentos@v2']
ERRADA: quanto tempo a consulta de produtos pode demorar? -> ['borges/api/notificações@v1']
ERRADA: Que banco ou serviço usamos em relatórios, e o que fazer se der alarme? -> ['acme/runbook/relatórios@v3', 'acme/runbook/estoque@v3']
ERRADA: Qual é a senha do banco de produção? -> ['acme/api/login@v1']
ERRADA: Como faço o deploy do aplicativo de celular? -> ['acme/api/login@v1']
ERRADA: Qual o limite da API de cupons? -> ['acme/api/estoque@v1']

busca no teste: Recall@5 1.00, MRR 0.94, em 16 perguntas com evidência

                      casos       aceita       errada  calou certo  calou à toa
direta                   10            9            1            0            0
paráfrase                 3            2            1            0            0
duas fontes               3            2            1            0            0
sem resposta              4            0            3            1            0

custo por resposta aceita, com preço INVENTADO de R$ 5 por milhão de tokens: R$ 0.0034
```

A busca foi ótima, com a evidência entre os cinco em **todas** as perguntas. E a **abstenção reprovou**: em três das quatro perguntas sem resposta, o dublê falou com segurança. A pergunta sobre “API de cupons” parece muito com a API de estoque, e a nota não sabe que cupom não existe. O corte também foi escolhido com só **seis** casos desse tipo.

**Afirmações sustentadas.** O dublê copia a fonte, e por isso tudo o que diz está sustentado **por construção**: medir isso aqui não provaria nada. Com um LLM, cada frase precisa ser conferida contra o trecho citado. Um conferente mínimo olha números e nomes:

```py sustentada.py
import re

def sem_apoio(resposta, fonte):
    marcas = lambda t: set(re.findall(r"\d+|(?<!^)(?<!\. )\b[A-Z]\w+", t))
    return marcas(resposta) - marcas(fonte)

fonte = next(d["texto"] for d in docs if d["id"] == "acme/api/pagamentos")
for r_ in (
    "O limite é de 120 chamadas por minuto.",
    "O limite é de 150 chamadas, segundo a equipe Tesouraria.",
):
    print(sorted(sem_apoio(r_, fonte)) or "tudo na fonte", "|", r_)
```

```text
tudo na fonte | O limite é de 120 chamadas por minuto.
['150', 'Tesouraria'] | O limite é de 150 chamadas, segundo a equipe Tesouraria.
```

## 6. O portão: acesso e revogação

Estes testes ficam **fora** dos 60 casos. Se um falhar, não publica.

```py portao.py
def teste_um_cliente_nunca_ve_o_outro():
    for x in casos:
        for m in MODOS:
            for c in ("acme", "borges"):
                assert all(
                    d["cliente"] == c for d, _ in buscar(ind, x["pergunta"], pessoa(c), m, k=50)
                )

def teste_revogado_some_na_hora():
    alvo = next(d for d in docs if d["id"] == "acme/adr/login")
    antes = alvo["grupos"]
    acha = lambda: "acme/adr/login" in [
        d["id"]
        for d, _ in buscar(
            ind, "Qual tecnologia usamos no login?", pessoa("acme"), "densa", k=50
        )
    ]
    assert acha()
    alvo["grupos"] = {"diretoria"}
    try:
        assert not acha()
    finally:
        alvo["grupos"] = antes

def teste_cliente_desconhecido_nao_ve_nada():
    assert buscar(ind, "pagamentos", pessoa("outro"), "híbrida") == []

for t in (
    teste_um_cliente_nunca_ve_o_outro,
    teste_revogado_some_na_hora,
    teste_cliente_desconhecido_nao_ve_nada,
):
    t()
    print("ok:", t.__name__)

certo = permitidos

def permitidos(ind, usuario):
    return np.arange(len(ind["docs"]))  # defeito plantado: esqueceu o filtro

try:
    teste_um_cliente_nunca_ve_o_outro()
    print("PASSOU, e não devia")
except AssertionError:
    print("com o filtro desligado, o portão reprova")
permitidos = certo
```

```text
ok: teste_um_cliente_nunca_ve_o_outro
ok: teste_revogado_some_na_hora
ok: teste_cliente_desconhecido_nao_ve_nada
com o filtro desligado, o portão reprova
```

O último bloco importa: um teste que nunca reprovou talvez não teste nada. E uma amostra sem falhas **não prova** isolamento para toda pergunta possível. Por isso, repita a trava no banco, com [políticas por linha](/conceitos/autorizacao-no-rag).

## O que concluir

- **Busca:** reranking na frente, com ganho visível no primeiro lugar. A densa sozinha já seria uma boa primeira versão.
- **Resposta:** 13 de 16 aceitas quando havia evidência.
- **Abstenção:** 1 de 4. Um corte na nota não resolve. O próximo passo é perguntar a um LLM “este trecho responde a esta pergunta?”, ou conferir se o assunto citado existe no índice.
- **Acesso:** os três testes passaram, e o defeito plantado foi pego.
- **Decisão:** não publicar. O isolamento está de pé, mas um copiloto que inventa resposta sobre cupons e senhas perde a confiança na primeira semana.
- Vinte casos de teste são poucos. Agora que foram vistos, viram desenvolvimento, e a próxima versão pede **perguntas novas**.

## O que falta para a versão completa

- [ ] Trocar o dublê por um LLM com [citações](/conceitos/citacoes-e-fundamentacao) e medir as afirmações sustentadas
- [ ] Ler documentos de verdade, longos, com [chunking](/conceitos/chunking) e versões antigas marcadas como vencidas
- [ ] Pôr os vetores no [PostgreSQL](/conceitos/busca-vetorial-exata), com o filtro no banco
- [ ] Isolar também o [cache e o histórico](/conceitos/isolamento-de-cache-e-historico-no-rag)
- [ ] Trocar as perguntas inventadas por perguntas **reais** de quem usa

> [!atencao] Guarde as perguntas que ninguém respondeu
>
> Cada “não encontrei” é uma informação de graça sobre o que falta na documentação. Uma lista semanal com as dez mais repetidas costuma melhorar o copiloto mais que trocar o modelo de busca.
