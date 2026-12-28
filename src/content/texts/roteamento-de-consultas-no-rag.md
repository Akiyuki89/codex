> [!definicao]
>
> **Rotear** é decidir **onde procurar**: numa consulta ao banco, nos documentos, nos dois ou em nenhum. Uma **rota** é um caminho pronto, com entradas conhecidas.

> [!analogia] A central de emergência
>
> Quem liga conta uma história confusa. A atendente decide: **polícia**, **ambulância**, **bombeiros** ou dois deles ao mesmo tempo. Ela não improvisa um quarto serviço. Tem uma **ficha** com campos fixos, endereço e tipo de ocorrência. E, se ninguém atende em três tentativas, **chama o supervisor** em vez de discar a noite toda.

```animacao
central-de-emergencia-ml
```

## Consulta estruturada com parâmetros permitidos

Deixar um modelo escrever SQL livre é entregar a chave do banco a quem lê textos de estranhos. O caminho seguro inverte: **você** escreve as consultas, e o modelo só escolhe **qual** e com **que valores**, dentro de listas.

```py rotas.py
import sqlite3

banco = sqlite3.connect(":memory:")
banco.execute("CREATE TABLE vendas (tenant TEXT, loja TEXT, mes TEXT, valor REAL)")
banco.executemany(
    "INSERT INTO vendas VALUES (?,?,?,?)",
    [
        ("aurora", "praia", "2026-11", 300),
        ("aurora", "centro", "2026-11", 120),
        ("aurora", "praia", "2026-12", 90),
        ("boreal", "praia", "2026-11", 9999),
    ],
)

METRICAS = {"total": "SUM(valor)", "quantidade": "COUNT(*)", "media": "AVG(valor)"}
LOJAS = {"praia", "centro"}

def consultar(pedido, sessao):
    extras = set(pedido) - {"metrica", "loja", "mes"}
    if extras:
        raise ValueError(f"campo não permitido: {sorted(extras)}")
    if pedido["metrica"] not in METRICAS or pedido["loja"] not in LOJAS:
        raise ValueError("valor fora da lista")
    sql = f"SELECT {METRICAS[pedido['metrica']]} FROM vendas WHERE tenant = ? AND loja = ? AND mes = ?"
    return banco.execute(sql, (sessao["tenant"], pedido["loja"], pedido["mes"])).fetchone()[0]

sessao = {"usuario": "u1", "tenant": "aurora"}  # do login, nunca da pergunta
print(consultar({"metrica": "total", "loja": "praia", "mes": "2026-11"}, sessao))
for ruim in (
    {"metrica": "total", "loja": "praia", "mes": "2026-11", "tenant": "boreal"},
    {"metrica": "total); DROP TABLE vendas; --", "loja": "praia", "mes": "2026-11"},
):
    try:
        consultar(ruim, sessao)
    except ValueError as erro:
        print("recusado:", erro)
```

```text
300.0
recusado: campo não permitido: ['tenant']
recusado: valor fora da lista
```

Três camadas trabalham aqui. A **métrica** vem de um dicionário seu. Os **valores** entram por parâmetros (`?`), o que barra a [injeção de SQL](/conceitos/sql-injection). E o **tenant** vem da sessão: o modelo nem tem onde escrevê-lo.

## Busca documental ou combinação

A rota escolhida pode ter mais de uma fonte. “Ainda posso pedir reembolso da compra de ontem?” precisa da **data**, no banco, e da **regra**, no texto.

```py rotas.py
def escolher_rota(pergunta):
    """No lugar de um modelo: mesmas entradas, mesma saída, de uma lista fechada."""
    p = pergunta.lower()
    conta = any(x in p for x in ("quanto vend", "total", "média", "minha compra", "meu pedido"))
    regra = any(x in p for x in ("posso", "prazo", "como", "política", "por que"))
    return {(True, True): "ambos", (True, False): "banco", (False, True): "documentos"}.get(
        (conta, regra), "esclarecer")

for p in ("quanto vendemos na praia?", "qual o prazo de troca?",
          "ainda posso devolver minha compra de ontem?", "e aí?"):
    print(f"{escolher_rota(p):<11}", p)
```

```text
banco       quanto vendemos na praia?
documentos  qual o prazo de troca?
ambos       ainda posso devolver minha compra de ontem?
esclarecer  e aí?
```

Ter a rota **esclarecer** evita o pior caso: a pergunta sem pé nem cabeça que vira uma busca qualquer.

## Limite de etapas e condição de parada

Alguns sistemas deixam o modelo decidir se busca **de novo** com outras palavras. Ajuda em perguntas difíceis e abre a porta para o laço sem fim: busca, não gosta, reescreve, busca a mesma coisa. Todo laço precisa de **três** freios:

```py rotas.py
def pesquisar(pergunta, buscar, bastou, reescrever, max_etapas=4):
    vistos, diario, consulta = set(), [], pergunta
    for etapa in range(1, max_etapas + 1):
        achados = buscar(consulta)
        novos = [a for a in achados if a not in vistos]
        vistos.update(novos)
        diario.append((etapa, consulta, len(novos)))
        if bastou(vistos):
            return "respondeu", diario  # 1. já dá para responder
        if not novos:
            return "parou: nada novo", diario  # 2. está andando em círculos
        consulta = reescrever(consulta, etapa)
    return "parou: limite de etapas", diario  # 3. acabou o orçamento

acervo = {
    "prazo": ["troca#1"],
    "prazo de reembolso": ["reembolso#1", "troca#1"],
    "taxa": ["taxa#1"],
}
buscar = lambda c: acervo.get(c, [])
fim, diario = pesquisar(
    "prazo", buscar, lambda v: "reembolso#1" in v, lambda c, e: "prazo de reembolso"
)
print(fim, diario)
fim, diario = pesquisar("taxa", buscar, lambda v: False, lambda c, e: c)
print(fim, diario)
```

```text
respondeu [(1, 'prazo', 1), (2, 'prazo de reembolso', 1)]
parou: nada novo [(1, 'taxa', 1), (2, 'taxa', 0)]
```

O segundo caso parou na segunda etapa, porque a busca repetida não trouxe **nada novo**. Sem esse freio, gastaria as quatro.

Quando o freio aciona, a resposta deve dizer o que foi procurado e que não bastou, em vez de fingir certeza. Mais sobre isso em [controle de agentes](/conceitos/controle-de-agentes-de-ia).

> [!sim] Rota fixa primeiro
>
> Regras ou um classificador pequeno resolvem a maioria e custam quase nada. Guarde o modelo para os casos em dúvida.

> [!nao] Um usuário de banco com todos os poderes
>
> A conexão da rota de consulta deve ser **somente leitura** e enxergar só as tabelas necessárias. Se todo o resto falhar, ela é a última porta.

> [!atencao] Meça a rota separada
>
> Uma busca excelente no lugar errado dá resposta errada. Anote a rota esperada em cada pergunta de teste e acompanhe esse acerto **antes** de olhar a resposta final.
