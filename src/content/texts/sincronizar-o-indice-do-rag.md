> [!definicao]
>
> **Sincronizar** é fazer o índice refletir a fonte: o que **entrou**, o que **mudou**, o que **saiu** e o que mudou **de dono**. Um índice atrasado responde com segurança o que já não é verdade.

> [!analogia] A troca do cardápio
>
> O restaurante mudou três pratos. Não reimprime o cardápio inteiro: troca **as folhas** dos três. O prato que **saiu** precisa sumir de todas as mesas, ou alguém vai pedi-lo. E, quando o cardápio muda por completo, a pilha nova fica pronta no balcão, e a troca acontece **de uma vez**, antes de abrir. A pilha velha fica guardada por uma semana.

```animacao
troca-do-cardapio-ml
```

## Indexação incremental e idempotente

***Incremental*** é mexer só na diferença. **Idempotente** é poder repetir sem estragar. As duas saem da mesma comparação: o *hash* de cada trecho na fonte contra o do índice.

O exemplo usa a variável `PGURL`, com o endereço de um PostgreSQL.

```py sincronizar.py
import hashlib, os
import psycopg

con = psycopg.connect(os.environ["PGURL"], autocommit=True)
con.execute(
    """CREATE TABLE trechos (tenant text, id text, texto text NOT NULL, hash text NOT NULL,
                                     grupos text[] NOT NULL, PRIMARY KEY (tenant, id))"""
)
con.execute("CREATE TABLE corpus (tenant text PRIMARY KEY, versao int NOT NULL)")
digital = lambda t: hashlib.sha256(t.encode()).hexdigest()[:12]

def sincronizar(tenant, fonte):  # fonte: {id: (texto, grupos)}
    conta = dict(novos=0, mudou_texto=0, mudou_acesso=0, removidos=0, vetores=0)
    with con.transaction():  # tudo ou nada
        con.execute("SELECT pg_advisory_xact_lock(hashtext(%s))", (tenant,))  # um de cada vez
        atual = {
            i: (h, set(g))
            for i, h, g in con.execute(
                "SELECT id, hash, grupos FROM trechos WHERE tenant = %s", (tenant,)
            )
        }
        for id_, (texto, grupos) in fonte.items():
            h = digital(texto)
            if id_ in atual and atual[id_] == (h, set(grupos)):
                continue  # igual: nada a fazer
            if id_ not in atual:
                conta["novos"] += 1
            elif atual[id_][0] != h:
                conta["mudou_texto"] += 1
            else:
                conta["mudou_acesso"] += 1
            if id_ not in atual or atual[id_][0] != h:
                conta["vetores"] += 1  # só aqui se codifica
            con.execute(
                """INSERT INTO trechos VALUES (%s, %s, %s, %s, %s) 
                ON CONFLICT (tenant, id) DO UPDATE
                SET texto = EXCLUDED.texto, hash = EXCLUDED.hash, grupos = EXCLUDED.grupos""",
                (tenant, id_, texto, h, list(grupos)),
            )
        sumiram = [i for i in atual if i not in fonte]
        con.execute("DELETE FROM trechos WHERE tenant = %s AND id = ANY(%s)", (tenant, sumiram))
        conta["removidos"] = len(sumiram)
        if any(conta.values()):  # mudou algo: a versão sobe junto
            con.execute(
                """INSERT INTO corpus VALUES (%s, 1) ON CONFLICT (tenant)
                           DO UPDATE SET versao = corpus.versao + 1""",
                (tenant,),
            )
    return conta

def versao(tenant):
    return con.execute("SELECT versao FROM corpus WHERE tenant = %s", (tenant,)).fetchone()[0]

fonte = {
    "a/troca": ("Troca em 7 dias.", ["loja"]),
    "a/frete": ("Frete pelo peso.", ["loja"]),
    "a/comissao": ("Comissão de 3%.", ["loja"]),
}

def rodar(nome):
    conta = sincronizar("aurora", fonte)
    print(
        f"{nome}:", " ".join(f"{k}={v}" for k, v in conta.items()), "| versão", versao("aurora")
    )

rodar("primeira")
rodar("repetir ")
```

```text
primeira: novos=3 mudou_texto=0 mudou_acesso=0 removidos=0 vetores=3 | versão 1
repetir : novos=0 mudou_texto=0 mudou_acesso=0 removidos=0 vetores=0 | versão 1
```

Na segunda vez, tudo zero, e a versão **não subiu**. O teste de idempotência é só isso: rodar de novo e conferir os zeros.

A chave da tabela é `(tenant, id)`, com o cliente dentro. Se fosse só o `id`, dois clientes com um documento de mesmo nome gravariam **um por cima do outro**.

## Remoções, revogação e invalidação

Agora, três coisas acontecem na fonte: um texto muda, um documento é apagado e a comissão passa a ser só da gerência.

```py sincronizar.py
fonte["a/troca"] = ("Troca em 10 dias.", ["loja"])
del fonte["a/frete"]
fonte["a/comissao"] = ("Comissão de 3%.", ["gerencia"])
rodar("mudanças")
print(con.execute("SELECT id, texto, grupos FROM trechos ORDER BY id").fetchall())
```

```text
mudanças: novos=0 mudou_texto=1 mudou_acesso=1 removidos=1 vetores=1 | versão 2
[('a/comissao', 'Comissão de 3%.', ['gerencia']), ('a/troca', 'Troca em 10 dias.', ['loja'])]
```

Repare em `vetores=1`. Mudar o **acesso** não refaz o vetor: é uma atualização barata. Não há desculpa para demorar.

E ela **não deve** esperar. Uma indexação que roda de hora em hora deixaria uma hora de acesso indevido. Trate a revogação como caminho próprio: a tela que tira a permissão grava no banco **na mesma transação**, e a próxima consulta já respeita.

A versão do corpus subiu junto. Como ela está na [chave do cache](/conceitos/isolamento-de-cache-e-historico-no-rag), as respostas antigas deixam de ser encontradas. Isso é a **invalidação**. As entradas velhas continuam ocupando espaço até vencerem: dê a elas um prazo curto.

Um cuidado com remoções: se o conector falhar e devolver uma lista **vazia**, este programa apagaria tudo. Ponha uma trava.

```py sincronizar.py
def seguro(tenant, fonte, limite=0.3):
    total = con.execute("SELECT count(*) FROM trechos WHERE tenant = %s", (tenant,)).fetchone()[0]
    existentes = {i for (i,) in con.execute("SELECT id FROM trechos WHERE tenant = %s", (tenant,))}
    saem = len(existentes - set(fonte))
    if total and saem / total > limite: return f"PARADO: apagaria {saem} de {total}"
    return sincronizar(tenant, fonte)
print(seguro("aurora", {}))
```

```text
PARADO: apagaria 2 de 2
```

## Índice paralelo, troca e volta

Trocar o corte ou o [modelo de embedding](/conceitos/trocar-o-modelo-de-embedding) mexe em **todos** os trechos. Faça ao lado, e troque um ponteiro. No PostgreSQL, uma *view* resolve:

```sql
CREATE TABLE indice_v1 (id int PRIMARY KEY, texto text);
INSERT INTO indice_v1 VALUES (1, 'corte antigo');
CREATE VIEW indice AS SELECT * FROM indice_v1;      -- a aplicação só conhece este nome

CREATE TABLE indice_v2 (id int PRIMARY KEY, texto text);
INSERT INTO indice_v2 VALUES (1, 'corte novo, parte 1'), (2, 'corte novo, parte 2');

SELECT 'antes' AS quando, count(*) FROM indice;
CREATE OR REPLACE VIEW indice AS SELECT * FROM indice_v2;   -- a troca
SELECT 'depois' AS quando, count(*) FROM indice;
CREATE OR REPLACE VIEW indice AS SELECT * FROM indice_v1;   -- a volta (rollback)
SELECT 'voltou' AS quando, count(*) FROM indice;
```

```text
 quando | count
--------+-------
 antes  |     1

 quando | count
--------+-------
 depois |     2

 quando | count
--------+-------
 voltou |     1
```

Antes da troca, confira a contagem, rode o [conjunto de avaliação](/conceitos/conjunto-de-avaliacao-para-rag) no índice novo e **refaça os testes de isolamento**. Uma *view* roda com as permissões do dono: numa tabela com [política por linha](/conceitos/autorizacao-no-rag), crie-a com `security_invoker = true`, ou a segunda tranca deixa de valer.

E a volta tem uma pegadinha. Entre a troca e o arrependimento, houve **revogações**. Se elas foram só para o v2, voltar ao v1 devolve o acesso a quem perdeu. Enquanto o antigo existir, grave remoções e revogações **nos dois**.

> [!sim] Uma varredura por dia
>
> Mesmo com avisos a cada mudança, compare a fonte e o índice por inteiro, uma vez por dia. Avisos se perdem.

> [!nao] Apagar e recriar tudo toda noite
>
> Paga todos os vetores de novo, deixa a busca vazia no meio do caminho e esconde o que realmente mudou.

> [!atencao] Meça o atraso
>
> Guarde a hora em que o documento mudou e a hora em que ele ficou buscável. “O índice está 40 minutos atrasado” é informação. “Às vezes demora” é reclamação.
