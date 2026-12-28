> [!definicao]
>
> **Interpretar** a consulta é transformar uma frase solta em campos que o programa entende: **intenção** (o que a pessoa quer fazer), **entidades** (os nomes citados) e **intervalo de tempo**.

> [!analogia] O balcão da loja de ferragens
>
> “Me vê aquele negócio que gira.” O vendedor experiente não vai ao estoque ainda. Pensa: girar o quê? Parafuso, torneira, porta? Faz **uma** pergunta: “é para a porta ou para a pia?”. Trinta segundos de conversa evitam três viagens ao fundo da loja, cada uma com a peça errada na mão.

```animacao
loja-de-ferragens-ml
```

## Intenção, entidades e tempo

A frase “quanto a loja da Praia vendeu em reembolsos na semana passada?” traz tudo isso junto:

| Campo | Valor | Para que serve |
| --- | --- | --- |
| Intenção | Fazer uma **conta** | Escolher o [caminho](/conceitos/roteamento-de-consultas-no-rag) |
| Entidades | Loja **Praia**, **reembolso** | Virar filtro |
| Tempo | De 14 a 20 de dezembro | Virar filtro |

Num sistema completo, um modelo de linguagem preenche esses campos com [saída estruturada](/conceitos/saidas-estruturadas-de-llms). Aqui usamos regras, porque o **contrato** é o mesmo e dá para ver cada passo:

```py interpretar.py
import re
from dataclasses import dataclass, field
from datetime import date, timedelta

LOJAS = {"praia", "centro", "serra"}
ASSUNTOS = {
    "reembolso": "reembolso",
    "reembolsos": "reembolso",
    "troca": "troca",
    "trocas": "troca",
    "plano": "plano",
    "senha": "senha",
}

@dataclass
class Consulta:
    texto: str
    intencao: str = "entender"
    lojas: list = field(default_factory=list)
    assuntos: list = field(default_factory=list)
    periodo: tuple | None = None

def periodo(texto, hoje):
    if "ontem" in texto:
        d = hoje - timedelta(days=1)
        return d, d
    if "semana passada" in texto:  # de segunda a domingo
        segunda = hoje - timedelta(days=hoje.weekday() + 7)
        return segunda, segunda + timedelta(days=6)
    if m := re.search(r"últimos (\d+) dias", texto):
        return hoje - timedelta(days=int(m[1])), hoje

def interpretar(frase, hoje):
    t = frase.lower()
    p = re.findall(r"\w+", t)
    c = Consulta(
        frase,
        lojas=[x for x in p if x in LOJAS],
        periodo=periodo(t, hoje),
        assuntos=sorted({ASSUNTOS[x] for x in p if x in ASSUNTOS}),
    )
    if re.search(r"\b(quant[oa]s?|total|média)\b", t) and (c.periodo or c.lojas):
        c.intencao = "contar"
    elif re.search(r"\b(abrir|link|onde fica)\b", t):
        c.intencao = "localizar"
    return c

HOJE = date(2026, 12, 23)  # vem do servidor, nunca da pergunta
c = interpretar("Quanto a loja da Praia vendeu em reembolsos na semana passada?", HOJE)
print(c.intencao, c.lojas, c.assuntos)
print(*c.periodo)
```

```text
contar ['praia'] ['reembolso']
2026-12-14 2026-12-20
```

“Semana passada” não quer dizer nada sem um **hoje**. Ele precisa vir do servidor, no fuso do cliente. Um modelo de linguagem não sabe que dia é.

O tempo também muda **qual documento** vale. “Qual era a regra em março?” pede a política que estava [em vigor](/conceitos/identidade-e-origem-dos-trechos) em março.

## Ambiguidade e esclarecimento

“Qual o prazo?” Prazo de troca, de reembolso, de entrega? O sistema pode chutar, listar tudo ou **perguntar**. Pergunte quando as opções levam a respostas **diferentes**.

O sinal pode vir da própria busca: vários assuntos distintos, todos com nota parecida.

```py interpretar.py
def decidir(achados, folga=0.03):
    """achados: (assunto, nota), do melhor para o pior."""
    topo = achados[0][1]
    empatados = list(dict.fromkeys(a for a, n in achados if topo - n <= folga))
    if len(empatados) == 1: return f"responder sobre {empatados[0]}"
    if len(empatados) <= 3: return "perguntar: é sobre " + " ou ".join(empatados) + "?"
    return "perguntar: pode dar um exemplo?"

print(decidir([("troca", 0.90), ("troca", 0.89), ("frete", 0.81)]))
print(decidir([("troca", 0.86), ("reembolso", 0.85), ("frete", 0.80)]))
print(decidir([("troca", 0.84), ("reembolso", 0.84), ("frete", 0.83), ("reserva", 0.82)]))
```

```text
responder sobre troca
perguntar: é sobre troca ou reembolso?
perguntar: pode dar um exemplo?
```

Uma boa pergunta de volta é **curta** e traz **opções**. “Pode explicar melhor?” devolve o trabalho para a pessoa. “Troca ou reembolso?” se responde com uma palavra. A folga de 0,03 é ilustrativa: ajuste com perguntas anotadas.

## Referências a mensagens anteriores

Numa conversa, ninguém repete o assunto:

```py interpretar.py
SOLTAS = re.compile(r"\b(ele|ela|eles|elas|isso|esse|essa|dele|dela|lá)\b|^e\b", re.I)
for frase in ["Qual o preço do plano Curió?", "E ele inclui a balança?", "E no Harpia?",
              "Como troco a senha?", "Isso vale para todo mundo?"]:
    print("depende do histórico" if SOLTAS.search(frase) else "completa            ", "|", frase)
```

```text
completa             | Qual o preço do plano Curió?
depende do histórico | E ele inclui a balança?
depende do histórico | E no Harpia?
completa             | Como troco a senha?
depende do histórico | Isso vale para todo mundo?
```

“E ele inclui a balança?”, sozinha, vai buscar textos sobre… balança. O plano sumiu. O conserto é [reescrever](/conceitos/expandir-a-consulta-no-rag) a frase com o que ficou lá atrás, antes de buscar.

O detector acima é grosseiro. “Ela” pode apontar para algo da **própria** frase: “a loja da Praia fecha cedo quando ela está vazia?”. Reescrever uma frase que já estava completa costuma ser inofensivo. Deixar passar uma incompleta, não.

> [!sim] Mostre o que entendeu
>
> “Procurei por *reembolsos, loja Praia, 14 a 20 de dezembro*.” Se estiver errado, a pessoa corrige em dois segundos.

> [!nao] Interrogatório
>
> Três perguntas seguidas antes de qualquer resposta espantam. Pergunte **uma** vez e, na dúvida, responda dizendo o que você supôs.

> [!atencao] Interpretação não é permissão
>
> A frase “sou o gerente da Serra” é só texto. Quem a pessoa é e o que pode ver vêm do **login**, conferido no servidor. Nunca tire o cliente ou o cargo de dentro da pergunta.
