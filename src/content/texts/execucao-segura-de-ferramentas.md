> [!definicao]
>
> **Executar com segurança** é pôr, entre o pedido do modelo e a ação, conferências feitas por **código**: a forma do pedido, a permissão de quem pede, a aprovação quando há efeito externo e a proteção contra repetição.

> [!analogia] O cartão do hotel
>
> O cartão abre o **seu** quarto, durante a **sua** estadia. Não importa o quanto você argumente com a fechadura: ela não ouve argumentos. Para usar o frigobar, o cartão basta. Para mandar a conta para outro hóspede, a recepção liga e pergunta. E passar o cartão duas vezes não cobra duas diárias.

```animacao
cartao-do-hotel-ml
```

## Validação de argumentos e resposta

O modelo pode inventar um argumento. O perigo maior é quando ninguém percebe. Veja o que o SDK do MCP faz, por padrão, com um campo a mais:

```py
import asyncio, logging
from mcp import Client
from mcp.server import MCPServer
from pydantic import BaseModel, ConfigDict, Field, ValidationError

logging.disable(logging.CRITICAL)
servidor = MCPServer("demo")

@servidor.tool()
def consultar_job(job: str) -> dict[str, str]:
    """Consulta um job."""
    return {"job": job, "estado": "falhou"}

async def testar():
    async with Client(servidor) as c:  # em memória, sem abrir processo
        r = await c.call_tool("consultar_job", {"job": "job-0042", "tenant": "outro-cliente"})
        print("erro?", r.is_error, "|", r.structured_content)

asyncio.run(testar())
```

```text
erro? False | {'job': 'job-0042', 'estado': 'falhou'}
```

O `tenant` a mais foi **ignorado em silêncio**. Aqui, não houve dano. Mas o modelo acha que filtrou por outro cliente, e vai contar isso ao usuário. Seja rigoroso: proíba o que não foi declarado.

```py
class Pedido(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)  # nada a mais, nada convertido
    job: str = Field(pattern=r"^job-\d{4}$")

for argumentos in ({"job": "job-0042"}, {"job": "job-0042", "tenant": "outro"}, {"job": 42}):
    try:
        Pedido(**argumentos)
        print("aceito  ", argumentos)
    except ValidationError as e:
        print("recusado", argumentos, "->", e.errors()[0]["type"])
```

```text
aceito   {'job': 'job-0042'}
recusado {'job': 'job-0042', 'tenant': 'outro'} -> extra_forbidden
recusado {'job': 42} -> string_type
```

Confira a **resposta** também. Uma ferramenta que consulta outro sistema pode devolver um erro em HTML, dez megabytes de log ou um campo com senha. Defina um modelo de saída só com os campos necessários, e limite o tamanho.

## Escopo mínimo e autorização por operação

**Escopo mínimo**: a ferramenta recebe só o poder de que precisa. A que consulta usa um usuário de banco que só lê. Se um dia o modelo for enganado, o estrago cabe nesse poder.

**Autorização por operação**: poder ler não autoriza a apagar. E o cliente dono dos dados vem da **sessão**:

```py
from dataclasses import dataclass

@dataclass(frozen=True)
class Sessao:  # montada no login, fora do modelo
    usuario: str
    tenant: str
    escopos: frozenset

DONO = {"job-0042": "acme", "job-0077": "globex"}

def exigir(sessao, escopo, job):
    if escopo not in sessao.escopos:
        raise PermissionError(f"falta o escopo {escopo}")
    if DONO.get(job) != sessao.tenant:
        raise LookupError("job não encontrado")  # não revela que existe

lia = Sessao("lia", "acme", frozenset({"jobs:ler"}))
for escopo, job in (
    ("jobs:ler", "job-0042"),
    ("jobs:ler", "job-0077"),
    ("jobs:cancelar", "job-0042"),
):
    try:
        exigir(lia, escopo, job)
        print(f"{escopo:<14}{job}: pode")
    except (PermissionError, LookupError) as e:
        print(f"{escopo:<14}{job}: {e}")
```

```text
jobs:ler      job-0042: pode
jobs:ler      job-0077: job não encontrado
jobs:cancelar job-0042: falta o escopo jobs:cancelar
```

Repare no segundo caso: a resposta é “não encontrado”, e não “você não pode ver”. A segunda contaria que o job existe.

## Aprovação de efeitos externos e idempotência

Ler um estado não muda nada. Enviar e-mail, estornar dinheiro e apagar arquivos **mudam o mundo**. Para isso, separe em dois passos: o modelo **propõe**, e uma pessoa **aprova**. A aprovação vale só para aqueles argumentos exatos, e a **chave de idempotência** garante um único efeito:

```py
import hashlib, json

propostas, feitos, caixa = {}, {}, []

def propor(acao, argumentos):
    texto = json.dumps([acao, argumentos], sort_keys=True)
    codigo = hashlib.sha256(texto.encode()).hexdigest()[:8]
    propostas[codigo] = {"acao": acao, "argumentos": argumentos, "aprovada": False}
    return codigo

def executar(codigo, argumentos):
    p = propostas[codigo]
    if argumentos != p["argumentos"]:
        return "recusado: os argumentos mudaram depois da aprovação"
    if not p["aprovada"]:
        return "aguardando aprovação"
    if codigo in feitos:
        return f"já feito: {feitos[codigo]}"  # mesma chave, mesmo resultado
    caixa.append(argumentos)
    feitos[codigo] = f"estorno nº {len(caixa)}"
    return feitos[codigo]

pedido = {"cliente": "C-17", "reais": 40}
c = propor("estornar", pedido)
print(executar(c, pedido))
propostas[c]["aprovada"] = True  # a pessoa clicou, na tela dela
print(executar(c, {"cliente": "C-17", "reais": 4000}))
print(executar(c, pedido))
print(executar(c, pedido))
print("estornos no caixa:", len(caixa))
```

```text
aguardando aprovação
recusado: os argumentos mudaram depois da aprovação
estorno nº 1
já feito: estorno nº 1
estornos no caixa: 1
```

O clique de aprovação acontece **fora** da conversa. Se bastasse o modelo escrever “o usuário aprovou”, um texto malicioso escreveria isso por ele.

Neste exemplo, a chave sai dos argumentos. Para permitir dois estornos iguais e legítimos no mesmo dia, inclua o número do pedido. Mais sobre a ideia em [idempotência](/conceitos/idempotencia).

| Tipo de ação | Exemplo | Proteção |
| --- | --- | --- |
| Só lê | Consultar job | Escopo e tenant |
| Escreve, e dá para desfazer | Criar rascunho | Acima, mais registro |
| Efeito externo | E-mail, estorno | Acima, mais aprovação e chave |
| Não dá para desfazer | Apagar dados | Prefira não oferecer ao modelo |

> [!sim] Mostre à pessoa o que será feito
>
> “Estornar R$ 40 para C-17”, com os valores reais que irão para a função. Aprovar um resumo escrito pelo modelo é assinar sem ler.

> [!nao] Colocar a regra no prompt
>
> “Nunca acesse dados de outro cliente” é um pedido, e o modelo pode ser convencido do contrário. Permissão mora no código.

> [!atencao] Aprovação demais vira carimbo
>
> Quem recebe cinquenta pedidos por dia clica sem ler. Reserve a aprovação para o que tem efeito externo, e deixe as leituras passarem.
