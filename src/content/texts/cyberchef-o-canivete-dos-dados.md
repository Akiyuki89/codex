> [!definicao]
>
> O **CyberChef** é uma página, criada pelo GCHQ britânico e de código aberto, com centenas de **operações** que se encadeiam: decodificar, descompactar, extrair, converter datas, calcular resumos. O conjunto se chama **receita**.

> [!analogia] A montagem do sanduíche
>
> Pão, queijo, chapa, alface, pão. Em outra ordem é outra coisa, e alface na chapa não dá certo. Quem anota a ordem consegue repetir para a turma inteira, e outra pessoa consegue fazer igual.

```animacao
montagem-do-sanduiche
```

## Um caso

No registro do portal, um campo de recado traz isto:

```text saída
H4sIAAAAAAACAwtKzUksyS%2FKzFdISVRITswrycxLtFIoSy1SyCgpKbDS108tTs7PSdRLrUjMLchJ1S%2FSN1dIzVUwNtA3NAIAdwgIsjwAAAA%3D
```

Ilegível, e com pistas. Os `%` são codificação de endereço. O resto parece Base64. O começo `H4sI` é a marca de um **gzip** em Base64. A receita sai da leitura:

```text
URL Decode  →  From Base64  →  Gunzip  →  Extract URLs
```

No CyberChef, arraste os quatro blocos nessa ordem. Em Python, os mesmos passos:

```py receita.py
import base64
import gzip
import re
from urllib.parse import unquote

RECEITA = [
    ("URL Decode", lambda x: unquote(x.decode()).encode()),
    ("From Base64", lambda x: base64.b64decode(x, validate=True)),
    ("Gunzip", gzip.decompress),
    ("Extract URLs", lambda x: b"\n".join(re.findall(rb"https?://\S+", x))),
]
dado = open("campo.txt", "rb").read().strip()
for nome, passo in RECEITA:
    dado = passo(dado)
    mostra = dado.decode() if dado.isascii() else f"({len(dado)} bytes, começa com {dado[:3].hex(' ')})"
    print(f"{nome:<13} {mostra}")
```

O resultado:

```text saída
URL Decode    H4sIAAAAAAACAwtKzUksyS/KzFdISVRITswrycxLtFIoSy1SyCgpKbDS108tTs7PSdRLrUjMLchJ1S/SN1dIzVUwNtA3NAIAdwgIsjwAAAA=
From Base64   (80 bytes, começa com 1f 8b 08)
Gunzip        Relatorio da cantina: ver http://escola.example/r/7 em 30/12
Extract URLs  http://escola.example/r/7
```

Era só um recado compactado. A maioria dos casos termina assim. Vale saber, porque “texto estranho” assusta mais do que deveria.

## Reconhecer pela cara

| Parece com | É provavelmente |
| --- | --- |
| `SGVsbG8=` letras, números, `=` no fim | Base64 |
| `48656c6c6f` só 0-9 e a-f | hexadecimal |
| `%20`, `%3C` | codificação de endereço |
| `&lt;`, `&#39;` | HTML |
| `eyJ…` com dois pontos no meio | [JWT](/conceitos/jwt-usos-e-cuidados) |
| `H4sI…` | gzip em Base64 |
| `TVqQ…` | **programa do Windows** em Base64 |
| 64 caracteres hexadecimais | SHA-256, que não se decodifica |

As duas últimas mudam a conversa. `TVqQ` em um campo de texto merece investigação. E ninguém “decodifica” um resumo, por mais receitas que tente.

A operação **Magic** tenta adivinhar sozinha. Bom ponto de partida, e erra. Confira se o resultado faz sentido.

## Codificar não é proteger

Base64 se desfaz sem chave nenhuma. Quando encontrar uma senha “cifrada em Base64” no seu sistema, o nome correto é *senha à mostra*. Se há segredo, precisa de [chave](/conceitos/erros-comuns-ao-usar-criptografia).

## Privacidade e segurança

O CyberChef roda **inteiro no navegador**, sem enviar o conteúdo. Ainda assim:

- [ ] baixe a versão para usar sem internet, com dado sensível;
- [ ] cuidado ao compartilhar o endereço: a receita **e a entrada** podem ir dentro dele;
- [ ] desconfie de cópias em outros sites, que podem guardar o que você cola;
- [ ] amostra suspeita, só em máquina isolada. Ao decodificar, um programa inofensivo no papel volta a ser programa.

O segundo item é um vazamento clássico: a pessoa cola o link no chamado, e a senha vai junto.

## Do clique ao programa

Um caso, use a página. Mil linhas por dia, escreva em Python. A receita é a ponte: salve como texto e anexe à anotação do caso. Outra pessoa repete e chega ao mesmo lugar, e é isso que se espera de uma [evidência](/conceitos/anotar-e-documentar).

- [ ] Receita salva junto do achado.
- [ ] Entrada original guardada, sem alteração.
- [ ] Cada passo com o motivo.

> [!nao] Feito em Python
>
> A receita foi montada para a página, e quem rodou foi o Python. O CyberChef não foi aberto aqui. Os nomes das operações seguem os da ferramenta.

> [!atencao] Aprenda duas marcas
>
> `eyJ` e `TVqQ`. A primeira é um crachá digital. A segunda, um programa escondido em texto. Reconhecer as duas de olho já resolve muita triagem.

## Fontes

- [CyberChef](https://gchq.github.io/CyberChef/)
- [CyberChef: código e documentação](https://github.com/gchq/CyberChef)
