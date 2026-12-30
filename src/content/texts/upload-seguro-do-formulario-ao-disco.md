> [!definicao]
>
> **Upload seguro** é uma **linha** com etapas: receber com limite, conferir o tipo, guardar com nome novo fora do site, examinar em quarentena e só então entregar, com cabeçalhos que impeçam o navegador de executar.

> [!analogia] A doação de roupas
>
> A sacola chega fechada. Ninguém pendura direto na arara. Alguém pesa, abre em uma mesa separada, tira o que não serve, lava, põe uma etiqueta da casa e só depois expõe. O bilhete de quem doou, “tudo limpinho!”, é gentil. A lavagem acontece igual.

```animacao
doacao-de-roupas
```

## A linha

| Porta | Pergunta | Se falhar |
| --- | --- | --- |
| 1. servidor web | cabe no limite? | 413, antes do programa |
| 2. pessoa | pode enviar aqui? já enviou demais? | 403 ou 429 |
| 3. tipo | a assinatura é de um tipo aceito? | 415 |
| 4. depósito | gravou com nome sorteado, fora do site? | 500 |
| 5. exame | antivírus, tamanho aberto, conversão | recusado |
| 6. entrega | dono certo, cabeçalhos certos? | 404 |

O artigo do módulo de ataques mostra por que [cada mentira do arquivo engana](/conceitos/upload-de-arquivos-maliciosos). Aqui ele vira uma peça só:

```py linha.py
import hashlib
import os
import secrets
import zipfile
from pathlib import Path

TIPOS = {b"\x89PNG\r\n\x1a\n": ".png", b"%PDF-": ".pdf", b"PK\x03\x04": ".zip"}
MAX, MAX_ABERTO, MAX_ITENS = 5_000_000, 20_000_000, 200
QUARENTENA = Path("deposito/quarentena")
QUARENTENA.mkdir(parents=True, exist_ok=True)

def zip_cabe(caminho):
    with zipfile.ZipFile(caminho) as z:
        itens = z.infolist()
        return len(itens) <= MAX_ITENS and sum(i.file_size for i in itens) <= MAX_ABERTO

def receber(caminho):
    dados = Path(caminho).read_bytes()
    if len(dados) > MAX:
        return "recusado: grande demais"
    ext = next((e for ass, e in TIPOS.items() if dados.startswith(ass)), None)
    if not ext:
        return "recusado: o conteúdo não é de um tipo aceito"
    if ext == ".zip" and not zip_cabe(caminho):
        return "recusado: o ZIP cresce demais ao abrir"
    novo = QUARENTENA / (secrets.token_hex(8) + ext)
    fd = os.open(novo, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o640)
    with os.fdopen(fd, "wb") as f:
        f.write(dados)
    return f"em quarentena como {'?' * 6}{ext}, resumo {hashlib.sha256(dados).hexdigest()[:8]}"

for a in ("foto.png", "prova.pdf", "trabalho.png", "fotos.zip", "album.zip"):
    print(f"{a:<13} {Path(a).stat().st_size:>6} bytes  {receber(a)}")
```

O resultado:

```text saída
foto.png         308 bytes  em quarentena como ??????.png, resumo 18b64e00
prova.pdf        509 bytes  em quarentena como ??????.pdf, resumo 853f0a4d
trabalho.png      15 bytes  recusado: o conteúdo não é de um tipo aceito
fotos.zip        212 bytes  em quarentena como ??????.zip, resumo 782e943d
album.zip      58627 bytes  recusado: o ZIP cresce demais ao abrir
```

O `album.zip` tem poucos quilobytes e viraria 60 milhões de bytes. O tamanho declarado no índice do ZIP resolve o caso comum. Um arquivo mal-intencionado pode **mentir** no índice, então, ao abrir, conte também os bytes que saem e pare no limite.

O nome original vai para o banco, como texto a [escapar](/conceitos/consertar-xss-escapar-sanear-e-csp) ao mostrar. Nunca vira caminho.

## O exame

- **Antivírus**, como o ClamAV, em um serviço à parte. Pega o conhecido. Não prometa mais que isso.
- **Refazer a imagem**: abrir e salvar de novo elimina metadados e quase tudo que veio de carona. Faça em um processo **sem rede**, com tempo e memória limitados. Bibliotecas de imagem têm falhas próprias.
- **PDF e DOCX**: quando a política pedir, converta para uma versão sem scripts.
- Arquivos com [XML](/conceitos/xxe-quando-o-xml-busca-arquivos) por dentro passam por leitor com DOCTYPE recusado.

Enquanto o exame não termina, a tela diz “em análise”. Um arquivo publicado antes do exame já foi baixado.

## A entrega

Sirva de **outro domínio**, sem os cookies do portal, passando pela conferência de dono:

```http
Content-Type: image/png
X-Content-Type-Options: nosniff
Content-Disposition: attachment; filename="foto.png"
Content-Security-Policy: sandbox; default-src 'none'
```

O `nosniff` impede o navegador de adivinhar outro tipo. O `attachment` faz baixar, e não abrir. **SVG** e **HTML** de usuários só saem assim.

Na nuvem, o envio direto ao depósito, com endereço assinado, tira o peso do seu servidor. As portas 2, 3, 5 e 6 continuam sendo suas: o depósito não confere nada.

## Perceber

- um mesmo resumo enviado por muitas contas no mesmo dia;
- recusas de tipo em série, da mesma conta: é alguém procurando o que passa;
- fila de quarentena crescendo: exame parado, e a tentação de desligá-lo;
- pedido a um arquivo da pasta de envios com extensão de programa.

- [ ] Limite no servidor web **e** no programa.
- [ ] Pasta de envios fora do site, sem permissão de execução.
- [ ] Cota por pessoa e limpeza do que ninguém usa.
- [ ] Teste automático com um arquivo que mente a extensão.

A prática guiada está nos [laboratórios de upload](https://portswigger.net/web-security/file-upload).

> [!nao] Arquivos inofensivos
>
> O ZIP que cresce contém só zeros e abre em 60 MB, o bastante para o teste. O ClamAV e a conversão de imagens não rodaram aqui.

> [!atencao] Mande um texto com nome de foto
>
> Renomeie um `.txt` para `.png` e envie nos sistemas da escola. Se a resposta for “enviado com sucesso”, a porta 3 não existe.

## Fontes

- [OWASP: envio de arquivos](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
- [Python: `zipfile`](https://docs.python.org/3/library/zipfile.html)
