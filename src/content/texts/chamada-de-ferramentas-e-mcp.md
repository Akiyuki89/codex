> [!definicao]
>
> **Chamada de ferramenta** (*tool calling* ou *function calling*) é o modelo responder com um **pedido**: “execute esta função, com estes argumentos”. O seu programa decide, executa e devolve o resultado para ele continuar.

> [!analogia] A comanda da lanchonete
>
> O garçom não cozinha. Ele escreve a **comanda** com os itens do cardápio e pendura na janela da cozinha. O cozinheiro lê, confere se o prato existe, prepara e devolve. Se a comanda diz “pizza de sushi”, ele recusa. O modelo é o garçom, o cardápio é a lista de ferramentas, e a cozinha é o seu código.

```animacao
comanda-da-lanchonete-ml
```

## Chamada de função e schema tipado

Cada ferramenta tem **nome**, **descrição** e um **schema**: a lista dos argumentos, com tipo e limites, em *JSON Schema*. A descrição é lida pelo modelo, então escreva-a como quem explica a um colega **quando** usar.

O “modelo” abaixo é um dublê com duas respostas prontas. O ciclo em volta dele é o de verdade:

```py
import json
from pydantic import BaseModel, Field

class ConsultarJob(BaseModel):
    """Mostra o estado de um job. Use quando perguntarem se algo terminou ou falhou."""

    job: str = Field(pattern=r"^job-\d{4}$", description="código, como job-0042")

JOBS = {"job-0042": {"estado": "falhou", "tentativas": 3}}
FERRAMENTAS = {
    "consultar_job": (ConsultarJob, lambda a: JOBS.get(a.job, {"erro": "job não encontrado"}))
}

def modelo(mensagens):  # dublê
    if mensagens[-1]["role"] == "tool":
        r = json.loads(mensagens[-1]["content"])
        return {"texto": f"O job {r['estado']} após {r['tentativas']} tentativas."}
    return {"ferramenta": "consultar_job", "argumentos": {"job": "job-0042"}}

print("schema:", json.dumps(ConsultarJob.model_json_schema()["properties"], ensure_ascii=False))
mensagens = [{"role": "user", "content": "O job-0042 terminou?"}]
while "ferramenta" in (r := modelo(mensagens)):
    print("modelo pede:", r)
    contrato, funcao = FERRAMENTAS[r["ferramenta"]]  # só o que está no cardápio
    resultado = funcao(contrato(**r["argumentos"]))  # valida e executa
    print("programa devolve:", resultado)
    mensagens.append({"role": "tool", "content": json.dumps(resultado)})
print("modelo responde:", r["texto"])
```

```text
schema: {"job": {"description": "código, como job-0042", "pattern": "^job-\\d{4}$", "title": "Job", "type": "string"}}
modelo pede: {'ferramenta': 'consultar_job', 'argumentos': {'job': 'job-0042'}}
programa devolve: {'estado': 'falhou', 'tentativas': 3}
modelo responde: O job falhou após 3 tentativas.
```

São duas idas ao modelo: uma para pedir, outra para ler o resultado e responder. O `while` permite que ele peça várias ferramentas em sequência. Falta um limite de voltas, assunto do [controle de agentes](/conceitos/controle-de-agentes-de-ia).

## Ferramentas, recursos e prompts no MCP

Com dez aplicativos e dez sistemas, cada par precisaria da própria integração. O **MCP** (*Model Context Protocol*) é um padrão aberto para isso: quem tem o sistema escreve **um** servidor, e qualquer aplicativo compatível o usa.

Um servidor oferece três coisas. A diferença está em **quem decide** usar:

| | O que é | Quem decide |
| --- | --- | --- |
| **Ferramenta** (*tool*) | Uma ação ou consulta com argumentos | O **modelo** |
| **Recurso** (*resource*) | Um conteúdo com endereço, como um arquivo | O **aplicativo** |
| **Prompt** | Um modelo de pedido pronto | O **usuário**, por um botão ou menu |

Com o SDK oficial para Python, cada um é uma função decorada. O schema sai dos tipos:

```py servidor.py
from typing import Annotated, Literal
from pydantic import BaseModel, Field
from mcp.server import MCPServer  # pip install mcp
from mcp.types import ToolAnnotations

class Estado(BaseModel):
    job: str
    estado: Literal["rodando", "concluido", "falhou"]
    tentativas: int

servidor = MCPServer("jobs", version="1.0.0")

@servidor.tool(annotations=ToolAnnotations(readOnlyHint=True))
def consultar_job(
    job: Annotated[str, Field(pattern=r"^job-\d{4}$", description="código, como job-0042")],
) -> Estado:
    """Mostra o estado de um job. Use quando perguntarem se algo terminou ou falhou."""
    return Estado(job=job, estado="falhou", tentativas=3)

@servidor.resource("docs://runbook-de-jobs", mime_type="text/plain")
def runbook() -> str:
    """O que fazer quando um job falha."""
    return "1. Leia o log. 2. Se for falta de memória, reduza o lote."

@servidor.prompt()
def diagnosticar(job: str) -> str:
    """Pede um diagnóstico de um job."""
    return f"Descubra por que o {job} falhou. Cite o passo do runbook."

if __name__ == "__main__":
    servidor.run()  # conversa pela entrada e saída padrão
```

O `readOnlyHint` avisa que a ferramenta só lê. É uma **dica**, escrita por quem fez o servidor. A especificação manda não confiar nela se o servidor não for de confiança.

## Cliente, servidor e negociação de capacidades

São três papéis:

```ramos
Aplicativo (host): fala com o modelo e com a pessoa
Cliente MCP 1 -> servidor de jobs
Cliente MCP 2 -> servidor de arquivos
```

O **host** é o aplicativo. Ele cria um **cliente** para cada **servidor**, e um servidor não enxerga os outros nem a conversa inteira. O transporte pode ser **stdio**, com o servidor rodando como um processo local, ou **HTTP**, para servidores remotos. Este cliente inicia o servidor acima como processo e conversa com ele:

```py
import asyncio, sys
from mcp import Client, StdioServerParameters

async def conversar():
    async with Client(StdioServerParameters(command=sys.executable, args=["servidor.py"])) as c:
        print(
            "protocolo:",
            c.protocol_version,
            "| servidor:",
            c.server_info.name,
            c.server_info.version,
        )
        print("capacidades:", sorted(c.server_capabilities.model_dump(exclude_none=True)))
        print("ferramentas:", [t.name for t in (await c.list_tools()).tools])
        certo = await c.call_tool("consultar_job", {"job": "job-0042"})
        print("resposta:", certo.structured_content)
        torto = await c.call_tool("consultar_job", {"job": "o de ontem"})
        print(
            "argumento torto:",
            "erro" if torto.is_error else "passou",
            "|",
            torto.content[0].text.splitlines()[2].split(" [")[0].strip(),
        )
        print("recurso:", (await c.read_resource("docs://runbook-de-jobs")).contents[0].text)

asyncio.run(conversar())
```

```text
protocolo: 2026-07-28 | servidor: jobs 1.0.0
capacidades: ['prompts', 'resources', 'tools']
ferramentas: ['consultar_job']
resposta: {'job': 'job-0042', 'estado': 'falhou', 'tentativas': 3}
argumento torto: erro | String should match pattern '^job-\d{4}$'
recurso: 1. Leia o log. 2. Se for falta de memória, reduza o lote.
```

**Capacidades** são o que cada lado sabe fazer. O servidor diz se oferece ferramentas, recursos e prompts. O cliente diz se sabe, por exemplo, perguntar algo à pessoa no meio de uma chamada. Cada um só usa o que o outro declarou.

Muito material na internet mostra a conversa começando com um pedido `initialize`. Desde a versão **2026-07-28** do protocolo, esse aperto de mãos **não existe mais**: cada pedido leva consigo a versão e as capacidades do cliente, e o servidor responde a `server/discover` para quem quiser saber antes o que ele oferece. O SDK cuida disso, e ainda fala com servidores antigos.

> [!sim] Poucas ferramentas, bem descritas
>
> O modelo escolhe pelo texto. Dez ferramentas com nomes parecidos confundem mais do que ajudam. Diga também quando **não** usar.

> [!nao] Uma ferramenta que executa qualquer SQL
>
> É cômoda e entrega o banco inteiro. Prefira operações pequenas e com nome: `consultar_job`, `listar_falhas`.

> [!atencao] Schema válido não é pedido correto
>
> O modelo pode pedir o job **errado** com o formato certo. O schema garante a forma. Se o pedido faz sentido, e se aquela pessoa pode fazê-lo, é com o [seu código](/conceitos/execucao-segura-de-ferramentas).
