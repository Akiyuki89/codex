> [!definicao]
>
> Programação **assíncrona** é usar o tempo de espera de uma tarefa para cuidar de outra. O Python faz isso com `async` e `await`, e quem organiza a vez de cada uma é o `asyncio`.

> [!analogia] O pintor e as quatro paredes
>
> O pintor passa tinta na primeira parede. Enquanto ela seca, **pinta a segunda**. Se acabar a luz no meio, amanhã ele continua **da marca onde parou**. Não raspa a parede para começar de novo. E não abre vinte latas ao mesmo tempo: quatro bastam.

```animacao
pintor-e-as-paredes-python
```

## A fonte

```py cacador/infra/fonte_http.py
import asyncio
import hashlib
import random
import re
from collections.abc import Sequence
from pathlib import Path

import httpx

from cacador.aplicacao.portas import Extrato

NOME_SEGURO = re.compile(r"[\w-]+\.csv\.gz", re.ASCII)
TENTATIVAS = 5


class FonteHttp:
    def __init__(self, cliente: httpx.AsyncClient, pasta: Path, juntos: int = 4) -> None:
        self._cliente = cliente
        self._pasta = pasta
        self._vaga = asyncio.Semaphore(juntos)

    async def listar(self) -> Sequence[Extrato]:
        resposta = (await self._cliente.get("/indice.json")).raise_for_status()
        extratos = [Extrato(**item) for item in resposta.json()]
        for extrato in extratos:
            if not NOME_SEGURO.fullmatch(extrato.nome):
                raise ValueError(f"nome de arquivo recusado: {extrato.nome!r}")
        return extratos

    async def trazer(self, extrato: Extrato) -> Path:
        pronto = self._pasta / extrato.nome
        if pronto.exists() and await asyncio.to_thread(impressao, pronto) == extrato.sha256:
            return pronto
        parcial = pronto.with_suffix(".parcial")
        parcial.unlink(missing_ok=True)
        async with self._vaga:
            for tentativa in range(TENTATIVAS):
                try:
                    await self._continuar(extrato, parcial)
                    break
                except httpx.HTTPError as erro:
                    if tentativa == TENTATIVAS - 1:
                        raise OSError(f"desistimos depois de {TENTATIVAS} tentativas") from erro
                    await asyncio.sleep(random.uniform(0, 0.2 * 2**tentativa))
        if await asyncio.to_thread(impressao, parcial) != extrato.sha256:
            parcial.unlink()
            raise OSError("o arquivo chegou diferente do que o banco anunciou")
        return parcial.rename(pronto)

    async def _continuar(self, extrato: Extrato, parcial: Path) -> None:
        tem = parcial.stat().st_size if parcial.exists() else 0
        if tem == extrato.bytes:
            return
        pedido = {"Range": f"bytes={tem}-"} if tem else {}
        async with self._cliente.stream("GET", f"/{extrato.nome}", headers=pedido) as resposta:
            resposta.raise_for_status()
            # 206 continua de onde parou. 200 quer dizer que veio tudo de novo.
            with open(parcial, "ab" if resposta.status_code == 206 else "wb") as saida:
                async for pedaco in resposta.aiter_raw(256 * 1024):
                    saida.write(pedaco)


def impressao(arquivo: Path) -> str:
    with open(arquivo, "rb") as conteudo:
        return hashlib.file_digest(conteudo, "sha256").hexdigest()
```

O banco publica um `indice.json` com o nome, o tamanho e a **impressão digital** (`sha256`) de cada arquivo. A impressão é um número calculado do conteúdo: um byte diferente muda tudo.

**Um download que caiu no meio**

```fluxo
Pedir banco-3.csv.gz
A conexão cai com 100 bytes recebidos
Esperar um tempo sorteado
Pedir de novo com Range: bytes=100-
Receber o resto e acrescentar ao arquivo .parcial
Conferir a impressão digital
Trocar o nome para banco-3.csv.gz
```

O que observar no código:

- **`Semaphore(4)`** é uma sala com quatro cadeiras. O quinto download espera do lado de fora.
- **Espera sorteada e crescente.** Se dez programas caíram juntos, não voltam juntos.
- **Status 206 ou 200.** O 206 quer dizer “aqui vai o resto”. O 200 quer dizer “não sei continuar, vai tudo de novo”, e aí o arquivo é reescrito do zero.
- **O nome certo só no fim.** Quem encontra `banco-3.csv.gz` sabe que ele está completo e conferido. Rodar o programa de novo não baixa o que já está pronto.
- **`asyncio.to_thread`** calcula a impressão em outra *thread*. Feita aqui, essa conta pararia todos os downloads.

## O nome do arquivo também é um perigo

O índice vem de fora. Se um dia ele trouxer `../../.bashrc.csv.gz`, um programa ingênuo gravaria **fora da pasta**. A expressão `NOME_SEGURO` aceita só letras, números, `_` e `-` antes de `.csv.gz`, e recusa o resto.

## A página

Na outra ponta, o relatório tem o mesmo problema: o nome da loja foi escrito por outra pessoa. Se alguém batizar a loja de `<script>…</script>`, o navegador de quem lê o relatório executaria o texto.

```py cacador/infra/relatorio.py
from datetime import UTC, datetime
from html import escape
from string.templatelib import Interpolation, Template

from cacador.aplicacao.cacar import Relatorio
from cacador.dominio.gasto import Suspeita
from cacador.dominio.regras import reais


def html(modelo: Template) -> str:
    """O texto fixo passa direto. Tudo o que veio de fora é escapado."""
    return "".join(
        escape(format(p.value, p.format_spec)) if isinstance(p, Interpolation) else p
        for p in modelo
    )


def linha(s: Suspeita) -> str:
    quando = datetime.fromtimestamp(s.gasto.instante, UTC).strftime("%d/%m/%Y %H:%M:%S")
    return html(
        t"<tr><td>{s.motivo}<td>final {s.gasto.cartao % 10_000:04d}<td>{quando}"
        t"<td>{s.gasto.loja}<td>{reais(s.gasto.centavos)}<td>{s.explicacao}\n"
    )


def pagina(r: Relatorio) -> str:
    recusadas = ", ".join(f"{m}: {n}" for m, n in r.total.recusadas.most_common()) or "nenhuma"
    erros = "".join(html(t"<li>{nome}: {erro}\n") for nome, erro in r.extratos_com_erro.items())
    return (
        '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Gastos estranhos</title>\n'
        + html(t"<h1>Gastos estranhos</h1><p>{r.total.boas} compras lidas.\n")
        + html(t"<p>Linhas recusadas: {recusadas}.\n")
        + (f"<h2>Extratos que ficaram de fora</h2><ul>{erros}</ul>\n" if erros else "")
        + "<table><tr><th>Motivo<th>Cartão<th>Quando<th>Loja<th>Valor<th>Por quê\n"
        + "".join(map(linha, r.piores))
        + "</table></html>\n"
    )
```

A novidade é o `t"…"`, a *t-string* do Python 3.14. Ela se escreve como a f-string, mas não vira texto na hora. Entrega as partes **separadas**: o que você escreveu e o que veio das variáveis. A função `html` deixa passar as primeiras e escapa as segundas, então `<` vira `&lt;`.

| Escrito com | O que chega ao navegador |
| --- | --- |
| `f"<td>{loja}"` | `<td><SCRIPT>…`, e o navegador executa |
| `html(t"<td>{loja}")` | `<td>&lt;SCRIPT&gt;…`, e a pessoa lê |

O cartão aparece só com os **quatro últimos números**. Relatório é o tipo de arquivo que as pessoas mandam por e-mail.

> [!nao] Tentar de novo sem limite
>
> Um `while True` em volta do download parece persistência. Com o banco fora do ar, o programa nunca termina, e ninguém fica sabendo. Aqui são cinco tentativas. Depois, o extrato entra na lista dos que ficaram de fora, com o motivo.

> [!atencao] Assíncrono não deixa conta mais rápida
>
> `async` aproveita **espera**. Limpar milhões de linhas não tem espera: é conta pura, e ocuparia a única *thread* do `asyncio` do começo ao fim. Para isso servem os processos, no [próximo artigo](/conceitos/gastos-em-python-processos).
