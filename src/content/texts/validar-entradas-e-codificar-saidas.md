> [!definicao]
>
> **Validar** é conferir se um dado tem a forma e o valor esperados, **na chegada**. **Codificar** é escrever o dado de modo que o destino o trate como **texto**, e não como instrução, **na saída**. São duas proteções, em dois lugares.

> [!analogia] A carta e o envelope
>
> Na entrada do correio, conferem: tem CEP? Cabe na caixa? Se não, volta. Isso é validar. Já o **endereço** se escreve de um jeito em cada lugar: na etiqueta, no telegrama, em inglês. Uma carta que diz “vire à esquerda” não faz o carteiro virar. Está **dentro** do envelope.

```animacao
carta-e-o-envelope
```

## Na entrada

Diga o que **pode**, e não o que não pode. Uma lista de proibidos sempre esquece um.

```py valida.py
import re
from datetime import date

class Recusado(ValueError):
    pass

def lancar_nota(dados):
    sobra = set(dados) - {"aluno", "nota", "data"}
    if sobra:
        raise Recusado(f"campo desconhecido: {', '.join(sorted(sobra))}")
    if not re.fullmatch(r"[0-9]{1,6}", str(dados.get("aluno", ""))):
        raise Recusado("aluno: use de 1 a 6 números")
    try:
        nota = float(dados["nota"])
        dia = date.fromisoformat(dados["data"])
    except (KeyError, ValueError):
        raise Recusado("nota ou data em formato errado") from None
    if not 0 <= nota <= 10:
        raise Recusado("nota: de 0 a 10")
    if not date(2026, 2, 1) <= dia <= date(2026, 12, 20):
        raise Recusado("data: fora do ano letivo")
    return {"aluno": int(dados["aluno"]), "nota": nota, "data": dia}

for tentativa in (
    {"aluno": "41", "nota": "8.5", "data": "2026-11-03"},
    {"aluno": "41", "nota": "85", "data": "2026-11-03"},
    {"aluno": "41 OU OUTRO", "nota": "8", "data": "2026-11-03"},
    {"aluno": "41", "nota": "nan", "data": "2026-11-03"},
    {"aluno": "41", "nota": "8", "data": "2026-11-03", "aprovado": "sim"},
):
    try:
        print("aceito  ", lancar_nota(tentativa)["nota"])
    except Recusado as e:
        print("recusado", e)
```

O resultado:

```text saída
aceito   8.5
recusado nota: de 0 a 10
recusado aluno: use de 1 a 6 números
recusado nota: de 0 a 10
recusado campo desconhecido: aprovado
```

Quatro camadas, da mais simples à que exige conhecer o assunto:

1. **Forma**: são números? É uma data?
2. **Tamanho**: até 6 algarismos.
3. **Faixa**: de 0 a 10. O curioso `nan` (“não é número”) é um `float` válido em Python, e a comparação o barrou.
4. **Regra**: dentro do ano letivo.

O campo a mais, `aprovado`, também foi recusado. Aceitar campos extras e gravá-los direto no banco é uma falha conhecida, o *mass assignment*.

## Recuse, não conserte

Tirar “as partes perigosas” e seguir em frente dá errado: ao remover um pedaço, os que sobram podem se juntar e formar outra coisa. Recuse, diga o motivo e deixe a pessoa corrigir.

A exceção é a limpeza sem risco: espaços nas pontas, maiúsculas no e-mail.

## Nomes de gente não têm formato

`O'Neill`, `D'Ávila`, `Ng`, `José María`. Se a sua validação recusa o nome de alguém, ela está errada. Para texto livre, limite o **tamanho** e proteja na **saída**.

## Na saída

O mesmo texto, seguro em um lugar, é instrução em outro:

```py saidas.py
import html
import json
import shlex
from urllib.parse import quote

nome = "Ana & <b>Cia</b> d'Ávila"

print("HTML :", f"<p>{html.escape(nome)}</p>")
print("URL  :", f"/busca?q={quote(nome)}")
print("JSON :", json.dumps({"nome": nome}, ensure_ascii=False))
print("SHELL:", f"echo {shlex.quote(nome)}")
```

O resultado:

```text saída
HTML : <p>Ana &amp; &lt;b&gt;Cia&lt;/b&gt; d&#x27;Ávila</p>
URL  : /busca?q=Ana%20%26%20%3Cb%3ECia%3C/b%3E%20d%27%C3%81vila
JSON : {"nome": "Ana & <b>Cia</b> d'Ávila"}
SHELL: echo 'Ana & <b>Cia</b> d'"'"'Ávila'
```

Quatro destinos, quatro jeitos. É por isso que não dá para “limpar uma vez na entrada e pronto”: na entrada, você **não sabe** para onde o dado vai.

| Destino | Use |
| --- | --- |
| página | modelo que codifica sozinho (React, Jinja, Blade) |
| banco | [parâmetros](/conceitos/consultas-preparadas-contra-injecao-de-sql) |
| comando do sistema | lista de argumentos, sem shell |
| endereço | `quote`, `encodeURIComponent` |
| planilha CSV | texto que começa com `=`, `+`, `-` ou `@` precisa de cuidado, porque o Excel lê como fórmula |

A última linha surpreende: um nome digitado no portal vira fórmula na planilha **da secretaria**.

## E se precisar aceitar HTML?

Um editor de avisos com negrito e links precisa. Não escreva o filtro à mão. Use uma biblioteca feita para isso, como o **DOMPurify**, com lista curta de marcas permitidas, e uma [CSP](/conceitos/content-security-policy) como segunda barreira.

## Onde validar

- **No servidor**: sempre. É a que vale.
- **No navegador**: para ajudar quem digita. Qualquer um a contorna com um `curl`.
- **Entre serviços**: também. O outro sistema da casa pode ter errado, ou ter sido invadido.

- [ ] Lista do que pode, com tamanho e faixa
- [ ] Campos extras recusados
- [ ] Mensagem que ajuda, sem detalhe interno
- [ ] Cada saída com a codificação do destino
- [ ] Teste com apóstrofo, acento e emoji

> [!nao] “Bloqueamos a palavra SELECT”
>
> Um aluno chamado Select não existe, mas a redação sobre “select” no inglês, sim. Bloquear palavras incomoda gente honesta e não segura quem quer entrar.

> [!atencao] Um esquema, dois usos
>
> Zod, Pydantic e JSON Schema descrevem o formato uma vez. O mesmo arquivo valida, gera o tipo e vira documentação.
