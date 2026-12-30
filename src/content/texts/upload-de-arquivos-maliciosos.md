> [!definicao]
>
> Aceitar arquivos é receber algo de um desconhecido e guardar em casa. O risco se chama **CWE-434**: um arquivo de tipo perigoso que o servidor, ou outra pessoa, acaba **executando ou abrindo**.

> [!analogia] O pote de sorvete com feijão
>
> Está escrito “napolitano”, tem foto na tampa, está no congelador. Quem mora na casa já sabe: antes de prometer sobremesa, abre-se o pote.

```animacao
pote-de-sorvete
```

## O que pode dar errado

| Arquivo | Efeito |
| --- | --- |
| programa que o servidor executa (`.php`, `.jsp`) | alguém passa a mandar no servidor (*webshell*) |
| HTML ou SVG servido pelo seu domínio | [XSS](/conceitos/cross-site-scripting-xss) |
| imagem gigante ao abrir | memória esgotada |
| ZIP com nomes que saem da pasta | [grava fora do lugar](/conceitos/path-traversal) |
| documento com macro | infecta quem baixar |
| mil arquivos enormes | disco cheio |

## Quem diz o tipo?

Três coisas chegam com o arquivo: o nome, a extensão e o `Content-Type`. As **três** são escolhidas por quem envia. O conteúdo é o que sobra para conferir. Muitos formatos começam com bytes fixos, chamados de assinatura.

```py recebe.py
import secrets
from pathlib import Path

ASSINATURA = {b"\x89PNG\r\n\x1a\n": ".png", b"\xff\xd8\xff": ".jpg", b"%PDF-": ".pdf"}
LIMITE = 2_000_000

def recebe(caminho):
    p = Path(caminho)
    if p.stat().st_size > LIMITE:
        return "recusado: grande demais"
    inicio = p.read_bytes()[:16]
    tipo = next((ext for a, ext in ASSINATURA.items() if inicio.startswith(a)), None)
    if tipo is None:
        return "recusado: conteúdo não é PNG, JPG nem PDF"
    if p.suffix.lower() != tipo:
        return f"recusado: diz {p.suffix}, mas é {tipo}"
    return f"aceito como {secrets.token_hex(8)}{tipo}"

for a in ["foto.png", "trabalho.pdf", "nota.png", "desenho.svg", "grande.png"]:
    print(f"{a:<14} {recebe(a)}")
```

O resultado:

```text saída
foto.png       aceito como 0873b173163a456f.png
trabalho.pdf   aceito como 5f7d560234cfaccc.pdf
nota.png       recusado: conteúdo não é PNG, JPG nem PDF
desenho.svg    recusado: conteúdo não é PNG, JPG nem PDF
grande.png     recusado: grande demais
```

O nome novo é **gerado**. O original vai para uma coluna do banco, só para mostrar na tela, com escape. Isso elimina de uma vez extensão dupla, nome com `..` e um arquivo pisando no outro.

No servidor real, o limite de tamanho precisa valer **durante** o recebimento, e não depois de gravar.

## A assinatura também engana

Um arquivo pode começar como imagem e carregar outra coisa no fim. Por isso existem mais barreiras:

1. **Refazer.** Abrir a imagem com uma biblioteca e salvar de novo. O que não é imagem fica para trás, inclusive a [localização da foto](/conceitos/o-que-a-internet-ja-sabe-sobre-voce).
2. **Guardar onde nada executa.** Fora da pasta do site, ou em armazenamento de objetos.
3. **Servir como anexo**, de outro domínio.
4. **Passar no antivírus**, quando outras pessoas vão baixar.

## Servir de volta

```text
Content-Type: application/pdf
Content-Disposition: attachment; filename="trabalho.pdf"
X-Content-Type-Options: nosniff
Content-Security-Policy: sandbox
```

O `nosniff` impede o navegador de adivinhar outro tipo. O `sandbox` tira os poderes, caso algo vire página.

E a permissão: o arquivo de Ana só abre para quem pode ver Ana. [Endereço difícil não é permissão](/conceitos/quebra-de-controle-de-acesso-e-idor).

## No Nginx

```text
location /arquivos/ {
    internal;                 # só a aplicação libera, depois de conferir
    root /srv/enviados;
}
```

Nenhuma regra que entregue `/arquivos/` a um interpretador como o PHP. É a combinação mais comum nas invasões por upload.

## Reconhecer

- arquivo novo com extensão de programa dentro da pasta de envios;
- pedido **direto** a um arquivo enviado, com parâmetros no endereço;
- servidor web [abrindo um shell](/conceitos/injecao-de-comandos) logo depois de um envio.

```bash
mkdir -p envios && touch envios/a1b2.png envios/c3d4.pdf envios/tema.php
find envios -type f ! -name '*.png' ! -name '*.jpg' ! -name '*.pdf'
```

```text saída
envios/tema.php
```

A pasta de envios só deveria ter três extensões. Qualquer outra merece explicação. Achou? Siga [servidor web invadido](/conceitos/servidor-web-invadido), sem apagar.

- [ ] Lista curta de tipos aceitos.
- [ ] Conteúdo conferido, nome gerado, tamanho limitado.
- [ ] Pasta fora do site, sem execução.
- [ ] Permissão conferida ao baixar.
- [ ] Limite de quantidade por pessoa.

> [!nao] Arquivos vazios de perigo
>
> Os arquivos do teste têm só a assinatura e enchimento, e o `tema.php` está vazio. Não há exemplo de código malicioso. O teste desse tipo de falha tem laboratórios na PortSwigger.

> [!atencao] Tire o SVG da lista
>
> Parece imagem e é um documento que aceita código. Se ninguém precisa enviar SVG, a decisão mais segura leva um segundo.

## Fontes

- [OWASP: upload de arquivos](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
- [CWE-434](https://cwe.mitre.org/data/definitions/434.html)
