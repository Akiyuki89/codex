> [!definicao]
>
> **Orquestrar** é decidir a ordem dos passos de uma tarefa. Num **fluxo** (*workflow*), quem decide é o código. Num **agente**, o modelo escolhe o próximo passo olhando o que já aconteceu.

> [!analogia] Visita guiada ou passeio livre
>
> No museu, a **visita guiada** passa pelas mesmas salas, na mesma ordem, em uma hora. Ótima para quem quer o principal. No **passeio livre**, você entra onde a curiosidade manda. Pode achar uma joia escondida, ou se perder no subsolo até o museu fechar. Há um meio-termo: um balcão que pergunta “pintura ou escultura?” e aponta o corredor.

```animacao
visita-guiada-ml
```

## Fluxo determinístico e roteadores

**Determinístico** quer dizer: a mesma entrada segue sempre o mesmo caminho. O modelo entra em alguns passos, como resumir ou classificar, e nunca escolhe a ordem. Dá para testar, prever o custo e explicar.

Um **roteador** lê o pedido e escolhe **uma** rota, entre poucas. Comece com regras, deixe o modelo para o que elas não resolvem, e tenha uma saída para a dúvida:

```py
import re

def modelo_classifica(texto):  # dublê: devolve rota e confiança
    return ("cobranca", 0.93) if "fatura" in texto else ("cobranca", 0.41)

def rotear(texto):
    if re.search(r"job-\d{4}", texto):
        return "diagnostico", "regra"
    if re.search(r"cancelar|apagar", texto):
        return "humano", "regra"
    rota, confianca = modelo_classifica(texto)
    return (rota, "modelo") if confianca >= 0.7 else ("humano", "dúvida")

for t in (
    "o job-0042 travou",
    "minha fatura veio errada",
    "quero cancelar tudo",
    "então, sobre aquilo",
):
    print(f"{t:<26} -> {' por '.join(rotear(t))}")
```

```text
o job-0042 travou          -> diagnostico por regra
minha fatura veio errada   -> cobranca por modelo
quero cancelar tudo        -> humano por regra
então, sobre aquilo        -> humano por dúvida
```

| | Fluxo fixo | Roteador | Agente |
| --- | --- | --- | --- |
| Quem decide o próximo passo | Código | Código e modelo, uma vez | Modelo, a cada volta |
| Custo por tarefa | Conhecido | Quase conhecido | Varia muito |
| Bom para | Passos sempre iguais | Tipos diferentes de pedido | Caminho que só se descobre andando |

## Planejamento e execução com ferramentas

Um agente é um laço: o modelo olha a situação, escolhe uma ferramenta, recebe o resultado e decide de novo. Uma variação separa os papéis: primeiro o modelo escreve o **plano** inteiro, e depois o código o executa. A vantagem é poder **conferir o plano** antes de gastar:

```py
PERMITIDAS = {
    "ler_estado": set(),
    "ler_log": {"ler_estado"},
    "sugerir": {"ler_log"},
}  # o que cada uma exige antes

def conferir(plano, maximo=5):
    if len(plano) > maximo:
        return "longo demais"
    feitos = set()
    for passo in plano:
        if passo not in PERMITIDAS:
            return f"ferramenta proibida: {passo}"
        if not PERMITIDAS[passo] <= feitos:
            return f"{passo} antes de {sorted(PERMITIDAS[passo] - feitos)[0]}"
        feitos.add(passo)
    return "ok"

for plano in (
    ["ler_estado", "ler_log", "sugerir"],
    ["ler_log", "sugerir"],
    ["ler_estado", "reiniciar_servidor"],
):
    print(conferir(plano), "|", " > ".join(plano))
```

```text
ok | ler_estado > ler_log > sugerir
ler_log antes de ler_estado | ler_log > sugerir
ferramenta proibida: reiniciar_servidor | ler_estado > reiniciar_servidor
```

O plano envelhece no caminho: o log pode mostrar algo que ninguém esperava. Deixe o modelo **replanejar**, com um limite de vezes, e confira o plano novo do mesmo jeito.

## Máquina de estados e checkpoints

Uma tarefa longa pode cair no meio: o servidor reinicia, o serviço some. A **máquina de estados** lista em que situações a tarefa pode estar e para onde pode ir. O **checkpoint** grava a situação a cada passo. Ao voltar, a tarefa continua dali:

```py
import json, sqlite3

banco = sqlite3.connect(":memory:")
banco.execute("CREATE TABLE tarefas (id TEXT PRIMARY KEY, estado TEXT, dados TEXT)")
PROXIMO = {
    "inicio": "log_lido",
    "log_lido": "causa_achada",
    "causa_achada": "avisado",
    "avisado": None,
}
contagem = {"ler_log": 0, "avisar": 0}

def passo(estado, dados):
    if estado == "inicio":
        contagem["ler_log"] += 1
        return {**dados, "log": "falta de memória"}
    if estado == "log_lido":
        return {**dados, "causa": "lote grande demais"}
    contagem["avisar"] += 1
    return {**dados, "aviso": "enviado"}

def rodar(id, cair_em=None):
    linha = banco.execute("SELECT estado, dados FROM tarefas WHERE id = ?", (id,)).fetchone()
    estado, dados = (linha[0], json.loads(linha[1])) if linha else ("inicio", {})
    print("começa em:", estado)
    while PROXIMO[estado]:
        if estado == cair_em:
            raise ConnectionError("servidor reiniciou")
        dados = passo(estado, dados)
        estado = PROXIMO[estado]
        banco.execute(
            "INSERT OR REPLACE INTO tarefas VALUES (?, ?, ?)", (id, estado, json.dumps(dados))
        )
        banco.commit()
    print("terminou em:", estado, "|", dados["causa"])

try:
    rodar("t1", cair_em="causa_achada")
except ConnectionError as e:
    print("caiu:", e)
rodar("t1")
rodar("t1")
print(contagem)
```

```text
começa em: inicio
caiu: servidor reiniciou
começa em: causa_achada
terminou em: avisado | lote grande demais
começa em: avisado
terminou em: avisado | lote grande demais
{'ler_log': 1, 'avisar': 1}
```

Rodou três vezes, leu o log uma vez e avisou uma vez. Resta uma fresta: se cair **depois** de avisar e **antes** de gravar, o aviso sai de novo. Por isso, passos com efeito externo levam também uma [chave de idempotência](/conceitos/execucao-segura-de-ferramentas).

Existem bibliotecas prontas para isso, chamadas de *execução durável*. A ideia por dentro é essa tabela.

> [!sim] Comece pelo fluxo e meça onde ele falha
>
> Só troque por agente o trecho em que o caminho muda de caso para caso. O resto continua fixo.

> [!nao] Vários agentes conversando entre si, logo de cara
>
> Cada conversa soma custo, espera e chance de mal-entendido. Um agente com boas ferramentas costuma chegar antes.

> [!atencao] “Agente” é uma questão de grau
>
> Um fluxo com um único passo em que o modelo escolhe entre três ferramentas já tem um pouco de agente. A pergunta útil não é o nome, e sim quantas decisões você entregou ao modelo e o que acontece quando ele erra uma.
