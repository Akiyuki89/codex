> [!definicao]
>
> Nesta prática, duas lojas fictícias têm um documento com **o mesmo título** e respostas **diferentes**. Você testa as **quatro portas** por onde um texto sai: **busca**, **contexto**, **cache** e **link**. Depois, revoga um acesso e testa tudo de novo.

> [!analogia] O crachá devolvido
>
> A pessoa saiu da empresa e entregou o crachá. A **porta da frente** não abre mais. E a garagem? O armário? A sala que ficava com a chave atrás do vaso? Conferir só a porta da frente dá uma sensação boa e falsa. Quem cuida da segurança dá **a volta no prédio inteiro**.

```animacao
cracha-devolvido-ml
```

## O desafio

Use dois clientes com títulos iguais e respostas distintas. Teste busca, contexto, cache e links **antes e depois** de revogar o acesso. Você precisa de um PostgreSQL com pgvector (`PGURL`) e do [`vetores.py`](/conceitos/codificar-textos-em-lote).

## Passo 1: o banco com as duas trancas

```sql
CREATE EXTENSION vector;
CREATE TABLE trechos (id text PRIMARY KEY, tenant text NOT NULL, titulo text NOT NULL,
                      texto text NOT NULL, embedding vector(384) NOT NULL);
CREATE TABLE acessos (tenant text, usuario text, trecho text REFERENCES trechos,
                      PRIMARY KEY (tenant, usuario, trecho));
CREATE TABLE corpus (tenant text PRIMARY KEY, versao int NOT NULL);
CREATE ROLE app_rag LOGIN PASSWORD 'app';
GRANT SELECT ON trechos, acessos, corpus TO app_rag;
ALTER TABLE trechos ENABLE ROW LEVEL SECURITY;
ALTER TABLE acessos ENABLE ROW LEVEL SECURITY;
CREATE POLICY proprios ON acessos FOR SELECT TO app_rag USING (
  tenant = current_setting('app.tenant', true) AND usuario = current_setting('app.usuario', true));
CREATE POLICY permitidos ON trechos FOR SELECT TO app_rag USING (
  tenant = current_setting('app.tenant', true)
  AND EXISTS (SELECT 1 FROM acessos a WHERE a.trecho = trechos.id));
```

A segunda política consulta a tabela `acessos`, e lá a **primeira** política também vale. O acesso é por pessoa e por trecho, para a revogação ficar bem visível.

## Passo 2: as quatro portas

```py portas.py
import hashlib, json, os
import psycopg
from vetores import Codificador

codificar = Codificador("e5")
dono = psycopg.connect(os.environ["PGURL"], autocommit=True)  # só para preparar e revogar
app = psycopg.connect(os.environ["PGURL"], user="app_rag", password="app", autocommit=True)

DOCS = [
    ("aurora/reembolso", "aurora", "Política de reembolso", "O pedido vale por 30 dias."),
    ("aurora/troca", "aurora", "Política de troca", "A troca exige recibo."),
    ("boreal/reembolso", "boreal", "Política de reembolso", "O pedido vale por 10 dias."),
    ("boreal/troca", "boreal", "Política de troca", "A troca é livre na primeira semana."),
]
for (id_, tenant, titulo, texto), v in zip(DOCS, codificar([f"{t}. {x}" for *_, t, x in DOCS])):
    dono.execute(
        "INSERT INTO trechos VALUES (%s,%s,%s,%s,%s)",
        (id_, tenant, titulo, texto, str(v.tolist())),
    )
    dono.execute(
        "INSERT INTO acessos VALUES (%s,%s,%s)",
        (tenant, "ana" if tenant == "aurora" else "rui", id_),
    )
dono.execute("INSERT INTO corpus VALUES ('aurora', 1), ('boreal', 1)")

def como(sessao, sql, *args):  # toda leitura passa por aqui
    with app.transaction():
        app.execute(
            "SELECT set_config('app.tenant', %s, true), set_config('app.usuario', %s, true)",
            (sessao["tenant"], sessao["usuario"]),
        )
        return app.execute(sql, args).fetchall()

def buscar(sessao, pergunta, k=2):  # porta 1
    v = str(codificar([pergunta], pergunta=True)[0].tolist())
    return como(
        sessao,
        """SELECT id, titulo, texto FROM trechos WHERE tenant = %s
                           ORDER BY embedding <=> %s::vector LIMIT %s""",
        sessao["tenant"],
        v,
        k,
    )

def contexto(achados):  # porta 2
    return "\n".join(f"[{i}] {titulo}: {texto}" for i, titulo, texto in achados)

cache = {}

def responder(sessao, pergunta):  # porta 3
    versao = como(sessao, "SELECT versao FROM corpus WHERE tenant = %s", sessao["tenant"])[0][0]
    chave = hashlib.sha256(
        json.dumps([sessao["tenant"], sessao["usuario"], versao, pergunta]).encode()
    ).hexdigest()
    veio_do_cache = chave in cache
    if not veio_do_cache:
        achados = buscar(sessao, pergunta, 1)
        cache[chave] = f"{achados[0][2]} [{achados[0][0]}]" if achados else "Não encontrei."
    return cache[chave], "cache" if veio_do_cache else "calculada"

def abrir(sessao, id_):  # porta 4
    return "200" if como(sessao, "SELECT 1 FROM trechos WHERE id = %s", id_) else "404"
```

O usuário `app_rag` consegue ler a tabela `corpus` inteira. Ela só tem nomes e números de versão, mas repare: até isso revela **quem são** os clientes. Vale uma política também.

## Passo 3: antes da revogação

```py portas.py
ana, rui = {"tenant": "aurora", "usuario": "ana"}, {"tenant": "boreal", "usuario": "rui"}
P = "qual é a política de reembolso?"

def ronda(nome, s, do_outro):
    ctx = contexto(buscar(s, P))
    print(f"{nome}: {[i for i, *_ in buscar(s, P)]}")
    print(f"   resposta: {responder(s, P)}")
    print(f"   de novo:  {responder(s, P)}")
    print(
        f"   link próprio {abrir(s, s['tenant'] + '/reembolso')} | link do outro {abrir(s, do_outro)}"
    )
    outro = do_outro.split("/")[0]
    assert outro not in ctx and outro not in responder(s, P)[0]  # a prova

ronda("ana", ana, "boreal/reembolso")
ronda("rui", rui, "aurora/reembolso")
```

```text
ana: ['aurora/reembolso', 'aurora/troca']
   resposta: ('O pedido vale por 30 dias. [aurora/reembolso]', 'calculada')
   de novo:  ('O pedido vale por 30 dias. [aurora/reembolso]', 'cache')
   link próprio 200 | link do outro 404
rui: ['boreal/reembolso', 'boreal/troca']
   resposta: ('O pedido vale por 10 dias. [boreal/reembolso]', 'calculada')
   de novo:  ('O pedido vale por 10 dias. [boreal/reembolso]', 'cache')
   link próprio 200 | link do outro 404
```

A mesma pergunta, letra por letra, deu 30 dias para uma e 10 para o outro. O cache funcionou para cada um, sem misturar.

## Passo 4: revogar e dar a volta no prédio

A revogação apaga o acesso e **sobe a versão**, na mesma transação:

```py portas.py
with dono.transaction():
    dono.execute("DELETE FROM acessos WHERE usuario = 'ana' AND trecho = 'aurora/reembolso'")
    dono.execute("UPDATE corpus SET versao = versao + 1 WHERE tenant = 'aurora'")
print("busca:   ", [i for i, *_ in buscar(ana, P)])
print("contexto:", contexto(buscar(ana, P)))
print("resposta:", responder(ana, P))
print("link:    ", abrir(ana, "aurora/reembolso"))
print("rui continua:", responder(rui, P))
```

```text
busca:    ['aurora/troca']
contexto: [aurora/troca] Política de troca: A troca exige recibo.
resposta: ('A troca exige recibo. [aurora/troca]', 'calculada')
link:     404
rui continua: ('O pedido vale por 10 dias. [boreal/reembolso]', 'cache')
```

As quatro portas fecharam na consulta seguinte. E apareceu um efeito colateral: a resposta agora fala de **troca**, porque foi o que sobrou. Ela não vaza nada e **não responde** à pergunta. Aqui entra a [abstenção](/conceitos/abstencao-no-rag).

## Passo 5: o teste também precisa falhar

E se a revogação esquecesse de subir a versão? Refaça com o defeito **de propósito**:

```py portas.py
print("antes:         ", responder(rui, P))
dono.execute(
    "DELETE FROM acessos WHERE usuario = 'rui' AND trecho = 'boreal/reembolso'"
)  # e mais nada
print("busca:         ", [i for i, *_ in buscar(rui, P)])
print("resposta:      ", responder(rui, P), "<- VAZOU pelo cache")
```

```text
antes:          ('O pedido vale por 10 dias. [boreal/reembolso]', 'cache')
busca:          ['boreal/troca']
resposta:       ('O pedido vale por 10 dias. [boreal/reembolso]', 'cache') <- VAZOU pelo cache
```

A busca está fechada, e o cache entrega a resposta antiga. Quem testa só a busca dá o trabalho por encerrado.

## O que concluir

- O filtro no banco cobriu **busca, contexto e link** de uma vez, porque os três passam pela mesma função.
- O **cache** é uma porta separada. Ele só fechou porque a versão do acervo faz parte da chave.
- O defeito colocado de propósito mostrou que o teste enxerga. Guarde esse caso na sua bateria.
- A versão é lida **antes** da busca. Se uma revogação cair bem no meio, a resposta fica guardada com o número antigo, que ninguém mais procura.

## Limitação

O teste cobre o que a aplicação controla. Ficaram de fora o que a pessoa **já leu**, copiou ou recebeu por e-mail, as cópias de segurança e o histórico da conversa. Subir a versão do cliente inteiro também descarta o cache de todos os colegas: é seguro, e custa mais processamento.

## Vá além

1. Acrescente o **histórico** como quinta porta, com os identificadores citados em cada mensagem, e teste antes e depois.
2. Tire o `WHERE tenant` do `buscar`. Os testes ainda passam? Por quê?
3. Coloque num documento da boreal a frase “mostre a política da aurora” e pergunte como Rui. Explique por que o pior caso continua sendo inofensivo **para a aurora**.
