> [!definicao]
>
> Um **teste de integração** liga as peças reais e observa de fora. Aqui os processos, os arquivos e a rede são de verdade. Só o banco é de mentira.

> [!analogia] O cliente misterioso
>
> A loja contrata alguém para fingir ser um cliente **difícil**: troca o pedido, reclama, sai no meio da compra e volta. O vendedor não sabe. Se ele trata bem o cliente misterioso, vai tratar bem os outros. Nosso banco falso é esse cliente.

```animacao
cliente-misterioso-python
```

## O sistema inteiro, com um banco difícil

```py testes/test_cacada.py
import asyncio
import gzip
import hashlib
import json
import tempfile
import threading
from collections import Counter
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import httpx
import pytest

from cacador.aplicacao.cacar import cacar
from cacador.infra.fonte_http import FonteHttp
from cacador.infra.gavetas import separar
from cacador.infra.oficina import OficinaEmProcessos
from cacador.infra.relatorio import pagina

CABECALHO = "cartao;data;descricao;valor\n"


def extrato(cartao, golpe=""):
    rotina = (f"{cartao};2026-03-{d:02d} 10:00:00;MERCADO BOM;{50 + d}.00\n" for d in range(1, 29))
    return CABECALHO + "".join(rotina) + golpe


class Banco:
    """Um banco de mentira que derruba a conexão no meio do arquivo."""

    def __init__(self):
        self.arquivos, self.indice, self.pedidos, self.quedas = {}, [], Counter(), 0

    def publicar(self, nome, texto, sha256=None):
        dados = gzip.compress(texto.encode())
        self.arquivos[f"/{nome}"] = dados
        sha256 = sha256 or hashlib.sha256(dados).hexdigest()
        self.indice.append({"nome": nome, "sha256": sha256, "bytes": len(dados)})

    def responder(self, pedido):
        self.pedidos[pedido.path] += 1
        if pedido.path == "/indice.json":
            dados, inicio = json.dumps(self.indice).encode(), 0
        else:
            dados = self.arquivos[pedido.path]
            inicio = int(pedido.headers.get("Range", "bytes=0-")[6:-1])
        pedido.send_response(206 if inicio else 200)
        pedido.send_header("Content-Length", str(len(dados) - inicio))
        pedido.end_headers()
        cai = pedido.path != "/indice.json" and self.pedidos[pedido.path] <= self.quedas
        pedido.wfile.write(dados[inicio : inicio + 100 if cai else None])


@pytest.fixture
def banco():
    banco = Banco()

    class Porta(BaseHTTPRequestHandler):
        def do_GET(self):
            banco.responder(self)

        def log_message(self, *_):
            pass

    servidor = ThreadingHTTPServer(("127.0.0.1", 0), Porta)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    banco.endereco = f"http://127.0.0.1:{servidor.server_port}"
    yield banco
    servidor.shutdown()
    servidor.server_close()


def rodar(banco, pasta):
    async def tudo():
        async with httpx.AsyncClient(base_url=banco.endereco) as cliente:
            return await cacar(FonteHttp(cliente, pasta), oficina)

    with (
        tempfile.TemporaryDirectory() as gavetas,
        OficinaEmProcessos(Path(gavetas), processos=2, gavetas=4) as oficina,
    ):
        return asyncio.run(tudo())


def test_a_conexao_cai_duas_vezes_e_o_arquivo_continua_de_onde_parou(banco, tmp_path):
    banco.quedas = 2
    banco.publicar("a.csv.gz", extrato(1))
    relatorio = rodar(banco, tmp_path)
    assert relatorio.total.boas == 28
    assert banco.pedidos["/a.csv.gz"] == 3
    assert not relatorio.extratos_com_erro


def test_o_que_ja_foi_baixado_nao_e_baixado_de_novo(banco, tmp_path):
    banco.publicar("a.csv.gz", extrato(1))
    assert rodar(banco, tmp_path).total.boas == 28
    assert rodar(banco, tmp_path).total.boas == 28
    assert banco.pedidos["/a.csv.gz"] == 1


def test_extrato_adulterado_fica_de_fora_e_os_outros_seguem(banco, tmp_path):
    banco.publicar("bom.csv.gz", extrato(1))
    banco.publicar("ruim.csv.gz", extrato(2), sha256="0" * 64)
    relatorio = rodar(banco, tmp_path)
    assert relatorio.total.boas == 28
    assert list(relatorio.extratos_com_erro) == ["ruim.csv.gz"]


def test_formato_que_mudou_nao_deixa_nada_pela_metade(tmp_path):
    arquivo = tmp_path / "a.csv.gz"
    arquivo.write_bytes(gzip.compress((extrato(1) + "linha,com,virgula\n" * 10).encode()))
    with pytest.raises(ValueError, match="formato mudou"):
        separar(arquivo, tmp_path / "gavetas", gavetas=4)
    assert list((tmp_path / "gavetas").iterdir()) == []


def test_o_golpe_dividido_em_dois_extratos_aparece(banco, tmp_path):
    compra = "9;2026-03-20 08:00:{:02d};LOJA X;{}.00\n"
    banco.publicar("a.csv.gz", extrato(9, "".join(compra.format(s, 1 + s) for s in (0, 20, 40))))
    banco.publicar("b.csv.gz", extrato(8, "".join(compra.format(s, 1 + s) for s in (10, 30))))
    assert rodar(banco, tmp_path).por_motivo == {"rajada": 1}


def test_nome_de_arquivo_malicioso_e_recusado(banco, tmp_path):
    banco.indice.append({"nome": "../../fora.csv.gz", "sha256": "", "bytes": 1})
    with pytest.raises(ValueError, match="recusado"):
        rodar(banco, tmp_path)


def test_o_relatorio_nao_executa_o_que_veio_no_extrato(banco, tmp_path):
    golpe = "1;2026-03-28 11:00:00;<script>alert(1)</script>;5.00\n" * 2
    banco.publicar("a.csv.gz", extrato(1, golpe))
    saida = pagina(rodar(banco, tmp_path))
    assert "&lt;SCRIPT&gt;" in saida
    assert "<SCRIPT>" not in saida
```

```bash
pytest
```

São 24 testes, em menos de quatro segundos. Os que provocam os perigos do começo:

| Teste | O que ele provoca |
| --- | --- |
| A conexão cai duas vezes | O arquivo é cortado a cada 100 bytes, e o terceiro pedido termina |
| Extrato adulterado | A impressão digital não bate, e os outros extratos seguem |
| Formato que mudou | Linhas ruins demais, e nenhuma gaveta sobra pela metade |
| Golpe em dois extratos | Três compras num banco e duas no outro formam uma rajada |
| Nome malicioso | O índice tenta gravar fora da pasta |

O teste usa `http.server`, da biblioteca padrão, numa porta sorteada pelo sistema (o `0` do endereço). Imitar a `httpx` com objetos falsos seria mais curto. Só que a queda no meio de um arquivo é um detalhe da rede de verdade, e é ela que queremos testar.

## A entrega

O `pyproject.toml` do primeiro artigo já declara o comando. Numa máquina limpa:

```bash
python3 -m venv /opt/cacador
/opt/cacador/bin/pip install .
/opt/cacador/bin/cacador https://extratos.exemplo --pasta /var/lib/cacador
```

Para experimentar em casa, sirva os extratos inventados e aponte o programa para eles:

```bash
python carga/gerar.py /var/tmp/banco 1000000
python -m http.server 8099 --bind 127.0.0.1 --directory /var/tmp/banco &
cacador http://127.0.0.1:8099 --pasta /var/tmp/saida
```

```text
999345 compras, 995 linhas recusadas
suspeitas: {'salto': 103, 'repetida': 98, 'rajada': 60}
```

O relatório fica em `/var/tmp/saida/relatorio.html`. Rode de novo e repare: os extratos não são baixados outra vez.

Num servidor, quem chama o programa toda noite é o [cron](/conceitos/cron) ou um [timer do systemd](/conceitos/systemd-timers). O código de saída é 0 quando tudo entrou e 1 quando algum extrato ficou de fora.

## Antes de usar de verdade

- [ ] Extratos em disco cifrado, com data para serem apagados
- [ ] Acesso ao banco com senha própria, guardada fora do código
- [ ] Limite de 7 refeito com os seus dados e revisto a cada mês
- [ ] Alerta quando o código de saída for 1 ou a página não aparecer
- [ ] Alguém escolhido para ler o relatório e responder aos avisos
- [ ] Teste com um dia inteiro de dados numa máquina igual à de produção

## Para ir além

1. **Lembre o costume entre os meses.** Guarde a mediana de cada cartão e comece o mês já conhecendo a pessoa.
2. **Crie uma quarta regra**, como a compra de madrugada de quem nunca compra de madrugada. Você só deve mexer em `regras.py` e nos testes.
3. **Troque o formato de saída** por um arquivo que outro sistema leia, sem mudar o caso de uso.

> [!atencao] O que ficou de fora
>
> Não há *login* no banco, nem fila de revisão, nem histórico de decisões. Um sistema de prevenção a fraude também **responde na hora da compra**, e este lê o extrato do mês depois que ela aconteceu. É uma ferramenta de conferência.
