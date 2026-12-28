> [!definicao]
>
> **Privacidade** em ML é tratar dados de pessoas com um motivo claro, pelo menor tempo, e conseguir **apagar** quando for preciso. O difícil é que o dado se espalha: cada etapa cria uma cópia.

> [!analogia] O xerox do documento
>
> Para alugar um salão, você deixa um xerox da identidade. Pediram só para conferir a idade: bastava **olhar**. Agora há uma cópia na gaveta, outra que alguém fotografou e uma terceira que foi parar em um arquivo morto. Quando você pede “apaguem”, rasgam a da gaveta. As outras duas ninguém lembra que existem, porque ninguém anotou quem copiou.

```animacao
xerox-do-documento-ml
```

Este artigo explica técnica e cita a lei brasileira. **Não é orientação jurídica**: a decisão sobre o seu caso é de quem cuida disso na empresa.

## Minimização e retenção

A [LGPD, Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm), traz a ideia no princípio da **necessidade** (art. 6º, III): “limitação do tratamento ao mínimo necessário para a realização de suas finalidades”. E, terminado o tratamento, os dados devem ser eliminados, com exceções que a própria lei lista (arts. 15 e 16).

Na prática, isso vira uma tabela que o código obedece. Coluna sem motivo e prazo **não entra**:

```py
import datetime as dt, sqlite3

PERMITIDO = {
    "conta": ("chave", 365),
    "dias_sem_acesso": ("prever inatividade", 365),
    "ticket": ("classificar o assunto", 90),
}

def entrar(linha):
    fora = sorted(set(linha) - set(PERMITIDO))
    return {k: v for k, v in linha.items() if k in PERMITIDO}, fora

print(
    entrar(
        {
            "conta": 7,
            "dias_sem_acesso": 12,
            "ticket": "não abre",
            "cpf": "...",
            "religiao": "...",
        }
    )
)

db, hoje = sqlite3.connect(":memory:"), dt.date(2026, 3, 1)
db.execute("create table tickets(conta, texto, criado)")
db.executemany(
    "insert into tickets values(?,?,?)",
    [(i, "texto", str(hoje - dt.timedelta(days=30 * i))) for i in range(8)],
)
corte = hoje - dt.timedelta(days=PERMITIDO["ticket"][1])
print(
    "apagados pela retenção:",
    db.execute("delete from tickets where criado < ?", (str(corte),)).rowcount,
    "| ficaram:",
    db.execute("select count(*) from tickets").fetchone()[0],
)
```

```text
({'conta': 7, 'dias_sem_acesso': 12, 'ticket': 'não abre'}, ['cpf', 'religiao'])
apagados pela retenção: 4 | ficaram: 4
```

A coluna de religião seria um **dado sensível** (art. 5º, II), categoria com regras mais duras. A melhor proteção é nunca ter coletado. E o prazo precisa de um **job** que rode e avise quando falhar. Uma política que ninguém executa é um texto.

## Redação de dados pessoais e segregação

**Redação** é cobrir o que identifica antes de guardar ou enviar. Dados com formato fixo saem com regras, e o dígito verificador evita cobrir qualquer número de onze casas:

```py
import re

def cpf_valido(t):
    n = [int(c) for c in t if c.isdigit()]
    if len(n) != 11 or len(set(n)) == 1:
        return False
    return all(
        (sum(a * b for a, b in zip(n[:k], range(k + 1, 1, -1))) * 10 % 11) % 10 == n[k]
        for k in (9, 10)
    )

def cobrir(t):
    t = re.sub(
        r"\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b", lambda m: "[CPF]" if cpf_valido(m[0]) else m[0], t
    )
    t = re.sub(r"[\w.+-]+@[\w-]+\.[\w.]+\w", "[EMAIL]", t)
    return re.sub(r"\(?\b\d{2}\)?\s?9\d{4}-?\d{4}\b", "[TELEFONE]", t)

for t in (
    "Meu CPF é 529.982.247-25 e o e-mail é ana@exemplo.com",
    "Pedido 12345678901, ligar (11) 91234-5678",
    "Sou a Ana, única dentista de Vila Exemplo, e não consigo entrar",
    "cpf cinco dois nove, nove oito dois...",
):
    print(cobrir(t))
```

```text
Meu CPF é [CPF] e o e-mail é [EMAIL]
Pedido 12345678901, ligar [TELEFONE]
Sou a Ana, única dentista de Vila Exemplo, e não consigo entrar
cpf cinco dois nove, nove oito dois...
```

As duas primeiras funcionaram, e o número do pedido foi preservado. As duas últimas passaram **inteiras**. “A única dentista da cidade” identifica alguém sem nenhum número. Modelos que reconhecem nomes ajudam, e também erram. Trate a redação como uma camada, e meça quanto ela deixa passar em uma amostra revisada.

Trocar o CPF por um código ainda permite voltar à pessoa, para quem tem a chave:

```py
import hashlib, hmac

chave = b"fica-no-cofre-e-nao-no-codigo"

def codigo(cpf, cliente):
    return hmac.new(chave, f"{cliente}:{cpf}".encode(), hashlib.sha256).hexdigest()[:12]

print(
    "mesmo CPF, mesmo cliente: ", codigo("52998224725", "acme") == codigo("52998224725", "acme")
)
print(
    "mesmo CPF, outro cliente: ", codigo("52998224725", "acme") == codigo("52998224725", "beta")
)
```

```text
mesmo CPF, mesmo cliente:  True
mesmo CPF, outro cliente:  False
```

Isso é **pseudonimizar**. Na LGPD, o dado só deixa de ser pessoal quando é **anonimizado**, sem volta por esforços razoáveis (art. 12). Um hash simples do CPF é pior ainda: são poucos números possíveis, e dá para testar todos.

A **segregação** separa os dados de cada cliente. O filtro fica no banco ou na camada de dados, e não na boa vontade de cada consulta. Veja [autorização no RAG](/conceitos/autorizacao-no-rag) e [banco com vários clientes](/conceitos/multi-tenant-no-postgresql).

## Rastreabilidade de exclusão nas cópias derivadas

Um ticket vira trecho, embedding, cache, linha de dataset e exemplo de treino. O art. 18 dá ao titular direitos sobre os dados, entre eles pedir a eliminação em certos casos. Para cumprir, você precisa saber **onde estão as cópias**. Anote cada uma quando ela nasce:

```py
derivados = {}  # de onde veio -> o que nasceu dali

def nasceu(origem, copia):
    derivados.setdefault(origem, []).append(copia)

for origem, copia in (
    ("ticket:7", "trecho:7-a"),
    ("trecho:7-a", "embedding:7-a"),
    ("trecho:7-a", "cache:resposta-91"),
    ("ticket:7", "dataset:v3#1204"),
    ("dataset:v3#1204", "modelo:clf-8"),
):
    nasceu(origem, copia)

def alcance(item):
    return [item] + [x for d in derivados.get(item, []) for x in alcance(d)]

guardado = {x: "conteúdo" for x in alcance("ticket:7")}
guardado["ticket:8"] = "conteúdo"

def excluir(item):
    recibo = {}
    for x in alcance(item):
        if x.startswith("modelo:"):
            recibo[x] = (
                "não dá para apagar uma linha: fora do próximo treino, decidir sobre este"
            )
        else:
            guardado.pop(x, None)
            recibo[x] = "apagado"
    return recibo

for x, o_que in excluir("ticket:7").items():
    print(f"{x:<20} {o_que}")
print("sobrou:", sorted(guardado))
```

```text
ticket:7             apagado
trecho:7-a           apagado
embedding:7-a        apagado
cache:resposta-91    apagado
dataset:v3#1204      apagado
modelo:clf-8         não dá para apagar uma linha: fora do próximo treino, decidir sobre este
sobrou: ['modelo:clf-8', 'ticket:8']
```

O modelo é o caso difícil. Ele não guarda linhas, só que pode **decorar** trechos, principalmente os raros e repetidos. Não há um “delete” simples para isso. As saídas são retreinar sem o exemplo, retirar o modelo de uso ou justificar por que o risco é baixo. Essa decisão é da empresa, com o jurídico, e fica registrada.

E as cópias de segurança? Elas voltam. Guarde uma lista de exclusões e **reaplique** depois de restaurar um backup.

> [!sim] Teste a exclusão como se fosse funcionalidade
>
> Crie uma pessoa inventada, espalhe os dados dela, apague e procure em todos os lugares. Automatize e rode toda semana.

> [!nao] Copiar a produção para o notebook
>
> A planilha “só para testar” é uma cópia fora da lista. Use dados sintéticos ou já cobertos.

> [!atencao] O log é a cópia esquecida
>
> O prompt inteiro gravado “para depurar” tem o CPF, o endereço e a história do cliente, com prazo de anos. Aplique ao log a mesma redação e o mesmo prazo.
