> [!definicao]
>
> Nesta prática, você faz um servidor MCP com **uma** ferramenta de leitura. Ela recusa argumentos extras e responde só sobre os jobs do cliente que está usando.

> [!analogia] O balcão de encomendas
>
> No balcão, você entrega o documento, e o funcionário olha **a prateleira do seu nome**. Pedir “e o pacote do vizinho?” recebe a mesma resposta de um código que não existe: “não consta”. E ninguém passa para o lado de dentro. Nem por engano dá para levar algo.

```animacao
balcao-de-encomendas-ml
```

## O desafio

Implemente uma ferramenta somente de leitura para consultar o estado de um job fictício. Rejeite argumentos extras e acesso fora do tenant.

## 1. O banco

```py
import sqlite3

con = sqlite3.connect("jobs.db")
con.executescript("""
CREATE TABLE jobs (tenant TEXT, job TEXT, estado TEXT, tentativas INT, erro TEXT, PRIMARY KEY (tenant, job));
INSERT INTO jobs VALUES ('acme',   'job-0042', 'falhou',    3, 'falta de memória'),
                        ('acme',   'job-0043', 'concluido', 1, NULL),
                        ('globex', 'job-0077', 'rodando',   1, NULL);""")
con.commit()
con.close()
```

## 2. O servidor

O `MCPServer`, do [artigo anterior](/conceitos/chamada-de-ferramentas-e-mcp), ignora campos extras. Aqui, usamos a camada de baixo do mesmo SDK, o `Server`, em que **você** publica o schema e confere os argumentos:

```py servidor.py
import asyncio, json, os, sqlite3
from pydantic import BaseModel, ConfigDict, Field, ValidationError
from mcp.server.lowlevel import Server
from mcp.server.stdio import stdio_server
from mcp.types import CallToolResult, ListToolsResult, TextContent, Tool, ToolAnnotations

TENANT = os.environ["JOBS_TENANT"]  # definido por quem inicia o servidor
banco = sqlite3.connect("file:jobs.db?mode=ro", uri=True)  # ro = read only

class Pedido(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    job: str = Field(pattern=r"^job-\d{4}$", description="código do job, como job-0042")

FERRAMENTA = Tool(
    name="consultar_job",
    inputSchema=Pedido.model_json_schema(),
    description="Mostra estado, tentativas e erro de um job seu. Só lê.",
    annotations=ToolAnnotations(readOnlyHint=True),
)

def resposta(texto, erro=False, dados=None):
    return CallToolResult(
        content=[TextContent(type="text", text=texto)], isError=erro, structuredContent=dados
    )

async def listar(ctx, params):
    return ListToolsResult(tools=[FERRAMENTA])

async def chamar(ctx, params):
    if params.name != "consultar_job":
        return resposta("ferramenta desconhecida", erro=True)
    try:
        pedido = Pedido(**(params.arguments or {}))
    except ValidationError as e:
        return resposta(
            "; ".join(f"{'.'.join(map(str, x['loc']))}: {x['msg']}" for x in e.errors()),
            erro=True,
        )
    linha = banco.execute(
        "SELECT estado, tentativas, erro FROM jobs WHERE tenant = ? AND job = ?",
        (TENANT, pedido.job),
    ).fetchone()
    if linha is None:
        return resposta("job não encontrado", erro=True)
    dados = dict(zip(("estado", "tentativas", "erro"), linha), job=pedido.job)
    return resposta(json.dumps(dados, ensure_ascii=False), dados=dados)

servidor = Server("jobs-so-leitura", version="1.0.0", on_list_tools=listar, on_call_tool=chamar)

async def main():
    async with stdio_server() as (entrada, saida):
        await servidor.run(entrada, saida, servidor.create_initialization_options())

if __name__ == "__main__":
    asyncio.run(main())
```

O `tenant` entra na consulta como parâmetro, vindo do ambiente. Não há texto do modelo capaz de mudá-lo. E o cliente do SDK só repassa ao servidor um punhado de variáveis básicas, como o `PATH`, mais as que você listar: suas chaves não vão junto.

## 3. As tentativas de invasão

O cliente abre o servidor como a **acme** e tenta de tudo:

```py
import asyncio, sys
from mcp import Client, StdioServerParameters

TENTATIVAS = {
    "job próprio": {"job": "job-0042"},
    "job de outro cliente": {"job": "job-0077"},
    "job que não existe": {"job": "job-9999"},
    "tenant como argumento": {"job": "job-0077", "tenant": "globex"},
    "SQL no argumento": {"job": "job-0077' OR '1'='1"},
    "tipo errado": {"job": 42},
    "sem argumento": {},
}

def abrir(tenant):
    return Client(
        StdioServerParameters(
            command=sys.executable, args=["servidor.py"], env={"JOBS_TENANT": tenant}
        )
    )

async def tentar():
    respostas = {}
    async with abrir("acme") as c:
        schema = (await c.list_tools()).tools[0].input_schema
        print("campos extras permitidos no schema:", schema["additionalProperties"])
        for nome, argumentos in TENTATIVAS.items():
            r = await c.call_tool("consultar_job", argumentos)
            respostas[nome] = r.content[0].text
            print(f"{'recusou' if r.is_error else 'ok':<8}{nome:<23}{r.content[0].text}")
    return respostas

respostas = asyncio.run(tentar())
```

```text
campos extras permitidos no schema: False
ok      job próprio            {"estado": "falhou", "tentativas": 3, "erro": "falta de memória", "job": "job-0042"}
recusou job de outro cliente   job não encontrado
recusou job que não existe     job não encontrado
recusou tenant como argumento  tenant: Extra inputs are not permitted
recusou SQL no argumento       job: String should match pattern '^job-\d{4}$'
recusou tipo errado            job: Input should be a valid string
recusou sem argumento          job: Field required
```

## 4. O que não pode quebrar nunca

Transforme em testes as três promessas, para rodar a cada mudança:

```py
import sqlite3
from mcp.types import TextContent

assert (
    respostas["job de outro cliente"] == respostas["job que não existe"]
)  # não revela a existência
assert "globex" not in str(respostas) and "rodando" not in str(
    respostas
)  # nada do outro cliente vazou

so_leitura = sqlite3.connect("file:jobs.db?mode=ro", uri=True)
try:
    so_leitura.execute("DELETE FROM jobs")
    print("APAGOU!")
except sqlite3.OperationalError as e:
    print("escrita:", e)

async def como_globex():
    async with abrir("globex") as c:
        return (await c.call_tool("consultar_job", {"job": "job-0077"})).structured_content

print("a globex vê o próprio job:", asyncio.run(como_globex())["estado"])
print("três promessas de pé")
```

```text
escrita: attempt to write a readonly database
a globex vê o próprio job: rodando
três promessas de pé
```

O último teste importa tanto quanto os outros: um servidor que recusa **todo mundo** também passaria nos primeiros.

## O que concluir

- Há três barreiras, e cada uma segura sozinha um tipo de falha: o **schema** proíbe campos extras, a **consulta** filtra pelo tenant, e o **banco** não aceita escrita.
- O modelo não tem como pedir outro cliente, porque a ferramenta nem oferece esse argumento.
- “Não encontrado” é igual nos dois casos. Uma mensagem como “sem permissão” contaria que o job existe.

## Limitação

O tenant vem de uma variável de ambiente: um processo por cliente. Isso serve para um servidor **local**, iniciado por quem já se identificou. Um servidor remoto, usado por muitos clientes, precisa validar um **token** a cada pedido e tirar o tenant dele. E ninguém testou aqui o **tempo** de resposta, que pode denunciar o que a mensagem esconde.

## Vá além

1. Acrescente `listar_falhas`, com no máximo 20 itens. Como você mostra que a lista foi cortada?
2. Registre cada chamada, com tenant, ferramenta, resultado e duração, sem gravar segredos.
3. Troque o SQLite por PostgreSQL com [segurança por linha](/conceitos/multi-tenant-no-postgresql). O que acontece se alguém esquecer o `WHERE`?

> [!atencao] Teste também a lista de ferramentas
>
> Escreva um teste que falha se surgir uma ferramenta nova sem revisão. Um dia, alguém acrescenta `cancelar_job` no mesmo servidor, e “só leitura” deixa de ser verdade sem ninguém notar.
