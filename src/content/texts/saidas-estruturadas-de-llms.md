> [!definicao]
>
> **Saída estruturada** é a resposta do modelo em um **formato combinado**, em geral JSON, que o seu programa consegue ler. O **contrato** é o esquema com os campos e as regras. Quem confere é o **seu código**.

> [!analogia] O balcão do cartório
>
> O formulário tem campos fixos: nome, CPF, data. A atendente devolve se faltar algo: “**falta a data**, corrija aqui”. Você arruma e volta. Na terceira vez, ela chama o supervisor. E um detalhe: o formulário **bem preenchido** pode conter mentira. Para isso ela pede o **documento** e compara.

```animacao
balcao-do-cartorio-ml
```

## JSON Schema e validação com Pydantic

Com **Pydantic**, você descreve o contrato uma vez, em Python:

```py contrato.py
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, ValidationError

class Chamado(BaseModel):
    model_config = ConfigDict(extra="forbid")  # campo inventado é erro
    setor: Literal["cobrança", "acesso", "entrega", "outro"]
    codigo: str | None = Field(
        pattern=r"^ERR_\d{3}$", description="Código citado no texto, ou null"
    )
    valor: float | None = Field(ge=0, description="Valor em reais, ou null")

import json

print(json.dumps(Chamado.model_json_schema()["properties"]["codigo"], ensure_ascii=False))
```

```text
{"anyOf": [{"pattern": "^ERR_\\d{3}$", "type": "string"}, {"type": "null"}], "description": "Código citado no texto, ou null", "title": "Codigo"}
```

Aquilo é **JSON Schema**, um padrão que outras linguagens e serviços entendem. Vários provedores aceitam o esquema no pedido e **forçam** a geração a segui-lo: a cada token, só entram no sorteio os que mantêm o formato possível.

Repare que `codigo` aceita `null` e é **obrigatório**. Assim, o modelo precisa dizer “não há”, em vez de esquecer o campo.

```py contrato.py
respostas = {"boa": '{"setor": "acesso", "codigo": "ERR_042", "valor": null}',
             "setor inventado": '{"setor": "financeiro", "codigo": null, "valor": 10}',
             "campo faltando": '{"setor": "acesso", "codigo": null}',
             "cortada no meio": '{"setor": "acesso", "codigo": "ERR_0'}
for nome, r in respostas.items():
    try:
        print(f"{nome}: {Chamado.model_validate_json(r)}")
    except ValidationError as e:
        print(f"{nome}: {[(x['loc'], x['type']) for x in e.errors()]}")
```

```text
boa: setor='acesso' codigo='ERR_042' valor=None
setor inventado: [(('setor',), 'literal_error')]
campo faltando: [(('valor',), 'missing')]
cortada no meio: [((), 'json_invalid')]
```

## Tratar formato inválido

O modelo às vezes embrulha o JSON em conversa ou erra um campo. Um caminho com poucos passos resolve quase tudo:

**Quando a resposta chega**

```fluxo
Verifique por que a geração parou: se foi o limite, a resposta está cortada
Separe o JSON do resto do texto
Valide com o esquema
Falhou? Peça de novo mostrando o erro, uma ou duas vezes
Falhou de novo? Mande para a fila de revisão
```

```py contrato.py
def separar(texto):
    a, b = texto.find("{"), texto.rfind("}")
    return texto[a : b + 1] if a >= 0 and b > a else texto

def extrair(perguntar, texto, tentativas=2):
    pedido = f"Extraia os campos do chamado:\n{texto}"
    for n in range(1, tentativas + 1):
        resposta = perguntar(pedido)
        try:
            return Chamado.model_validate_json(separar(resposta)), n
        except ValidationError as e:
            erros = "; ".join(
                f"{'.'.join(map(str, x['loc'])) or 'json'}: {x['msg']}" for x in e.errors()
            )
            pedido += f"\n\nSua resposta anterior foi recusada. Erros: {erros}. Responda só com o JSON corrigido."
    return None, n

falas = iter(
    [
        'Claro! Aqui está:\n{"setor": "suporte", "codigo": "ERR_042", "valor": null}',
        '{"setor": "acesso", "codigo": "ERR_042", "valor": null}',
    ]
)
print(extrair(lambda pedido: next(falas), "Não entro, aparece ERR_042"))
print(extrair(lambda pedido: "Desculpe, não posso ajudar.", "???"))
```

```text
(Chamado(setor='acesso', codigo='ERR_042', valor=None), 2)
(None, 2)
```

As respostas acima foram **escritas à mão**, para testar o caminho sem chamar um modelo. É um bom hábito: o tratamento de erros merece testes próprios.

Ponha um **teto** nas tentativas. Cada uma custa tempo e dinheiro, e um texto impossível continuaria impossível na décima.

## Abstenção, revisão e critérios por tarefa

O formato passou. E o **conteúdo**? A conferência mais barata que existe: o valor extraído **aparece** no texto?

```py contrato.py
import re

def conferir(texto, c):
    duvidas = []
    if c.codigo and c.codigo not in texto:
        duvidas.append(f"código {c.codigo} não está no texto")
    if c.valor is not None and c.valor not in [
        float(v.replace(".", "").replace(",", "."))
        for v in re.findall(r"\d[\d.]*(?:,\d+)?", texto)
    ]:
        duvidas.append(f"valor {c.valor} não está no texto")
    if c.codigo is None and re.search(r"ERR_\d{3}", texto):
        duvidas.append("há um código no texto que não foi extraído")
    return duvidas or "ok"

texto = "Cobraram R$ 1.250,90 e aparece ERR_042."
print(conferir(texto, Chamado(setor="cobrança", codigo="ERR_042", valor=1250.90)))
print(conferir(texto, Chamado(setor="cobrança", codigo="ERR_024", valor=1250.0)))
print(conferir(texto, Chamado(setor="cobrança", codigo=None, valor=1250.90)))
```

```text
ok
['código ERR_024 não está no texto', 'valor 1250.0 não está no texto']
['há um código no texto que não foi extraído']
```

**Abster-se** é responder “não sei”. O esquema precisa **permitir** isso (`null`, `outro`), e o prompt precisa dizer quando usar. Sem a saída, o modelo preenche com algo plausível.

O que vai para uma pessoa depende do **custo do erro** de cada tarefa:

| Tarefa | Aceita sozinho quando | Vai para revisão quando |
| --- | --- | --- |
| Etiquetar assunto | O formato passou | Quase nunca; confira uma amostra |
| Ler valor de nota | O valor está no texto | Não bate, ou passa de um limite |
| Cancelar conta | Nunca | Sempre: uma pessoa confirma |

> [!nao] Perguntar ao modelo se ele tem certeza
>
> O campo `"confianca": 0.95` é mais um texto gerado. Pode ajudar, e pode ser sempre alto. Antes de usá-lo como corte, meça nos seus casos: quando ele diz 0,95, acerta quantas vezes?

> [!atencao] Peça a prova junto
>
> Um campo `trecho`, com a frase **copiada** do texto que sustenta a resposta, dá para conferir por código: ou a frase está lá, ou não está. E mostra à pessoa que revisa onde olhar.
