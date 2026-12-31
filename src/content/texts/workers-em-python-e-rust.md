> [!definicao]
>
> Além de JavaScript e TypeScript, dá para escrever um Worker em **Python** ou em **Rust**. Os dois usam **WebAssembly**, um formato que o motor dos Workers executa com segurança. As regras do Worker continuam as mesmas: recebe um pedido, devolve uma resposta.

> [!analogia] O intérprete e o livro traduzido
>
> Um palestrante japonês fala, e um **intérprete** ao lado traduz frase a frase: é o Python. Outro mandou **o livro já traduzido** para a editora: é o Rust. A plateia entende os dois. O livro sai mais rápido na hora e deu mais trabalho antes.

```animacao
interprete-e-livro-cloudflare
```

## Um Worker em Python

```py main.py
from datetime import date
from urllib.parse import urlparse, parse_qs
from workers import Response, WorkerEntrypoint

class Default(WorkerEntrypoint):
    async def fetch(self, request):
        busca = parse_qs(urlparse(request.url).query)
        try:
            notas = [float(n) for n in busca.get("notas", [""])[0].split(",")]
        except ValueError:
            return Response.json({"erro": "mande ?notas=7,8,9"}, status=400)

        media = sum(notas) / len(notas)
        await self.env.DIARIO.put("ultima", str(media))
        return Response.json({
            "media": round(media, 1),
            "situacao": "aprovado" if media >= 6 else "recuperação",
            "guardado": await self.env.DIARIO.get("ultima"),
            "ano_bissexto_2028": (date(2028, 3, 1) - date(2028, 2, 1)).days == 29,
        })
```

```json wrangler.jsonc
{
  "name": "notas",
  "main": "main.py",
  "compatibility_date": "2026-12-01",
  "compatibility_flags": ["python_workers", "disable_python_external_sdk"],
  "kv_namespaces": [{ "binding": "DIARIO" }]
}
```

```text Python rodando no motor dos Workers, no nosso computador
{"media": 8.2, "situacao": "aprovado", "guardado": "8.166666666666666", "ano_bissexto_2028": true}
{"erro": "mande ?notas=7,8,9"}
```

Repare no `self.env.DIARIO`: é o mesmo [KV](/conceitos/workers-kv) de qualquer Worker. O Python enxerga os objetos do JavaScript por uma ponte.

A opção `disable_python_external_sdk` foi usada aqui para rodar só com o Wrangler. Num projeto de verdade, o caminho oficial é o **pywrangler**, que cuida também dos pacotes.

## O projeto de verdade em Python

Pela documentação de dezembro de 2026, instale o `uv` e o Node, e então:

```text no terminal
uvx --from workers-py pywrangler init
uv run pywrangler dev
uv run pywrangler deploy
```

Os pacotes ficam no `pyproject.toml`. FastAPI, Pydantic e LangChain estão entre os citados como compatíveis. Pacotes que dependem de um programa nativo sem versão para WebAssembly não funcionam.

## Um Worker em Rust

Este trecho vem da documentação e não foi executado aqui:

```rust src/lib.rs
use worker::*;

#[event(fetch)]
async fn main(req: Request, env: Env, ctx: Context) -> Result<Response> {
    Response::ok("Olá, mundo!")
}
```

**Do Rust ao ar**

```fluxo
rustup target add wasm32-unknown-unknown
cargo generate cloudflare/workers-rs cria a pasta
npx wrangler dev compila e roda
npx wrangler deploy publica
```

Também dá para usar Rust **só numa parte**: um módulo WebAssembly que faz a conta pesada, chamado por um Worker em TypeScript. É um bom meio-termo.

## Comparando

| | JavaScript e TypeScript | Python | Rust |
| --- | --- | --- | --- |
| Partida | A mais rápida | Mais lenta | Rápida |
| Conta pesada | Boa | A mais lenta | **A melhor** |
| Exemplos e pacotes | Muitos | Crescendo | Poucos |
| Dificuldade para começar | Baixa | Baixa | Alta |
| Ferramenta | Wrangler | pywrangler | Wrangler e Cargo |

```ramos
Qual linguagem escolher?
Pense na equipe antes da máquina
A equipe já sabe JavaScript -> TypeScript
A equipe vive em Python e a API é leve -> Python Worker
Tenho um programa Python grande, com pacotes nativos -> Containers
Preciso de uma conta muito rápida -> Rust, só naquela parte
```

> [!nao] E as outras linguagens?
>
> Qualquer linguagem que gere WebAssembly pode entrar, como C, Go ou Kotlin. A diferença está no suporte: para Python e Rust existem bibliotecas mantidas pela Cloudflare, e para as outras você monta as peças.

> [!atencao] O relógio de 10 ms é o mesmo
>
> No plano grátis, o tempo de processamento é curto, e o Python gasta mais dele para a mesma tarefa. Meça com um caso real antes de decidir. Uma planilha com pandas a cada pedido não é trabalho para um Worker.
