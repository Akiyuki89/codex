> [!definicao]
>
> A **memória** de um agente é tudo o que o programa guarda e põe de volta no prompt. Há três tipos: o **estado** da tarefa, o **histórico** da conversa e a **memória persistente**, que atravessa conversas.

> [!analogia] A caderneta do mercadinho
>
> Seu Zé atende dezenas de fregueses. O que está em cima do balcão agora é o **pedido** em andamento. O que vocês falaram há cinco minutos, ele lembra. O resto vai para a **caderneta**: “Dona Rosa, café sem açúcar”. Ela sabe que está anotado, pode pedir para riscar, e uma anotação de dez anos atrás já não deveria decidir nada.

```animacao
caderneta-do-mercadinho-ml
```

## Estado da tarefa e histórico curto

O **estado** responde “em que pé estamos?”: qual job, qual etapa, o que já foi feito. Guarde-o em campos com nome, fora da conversa. O **histórico** são as últimas mensagens. Ele cresce, e a janela do modelo não.

O corte mais comum mantém as últimas mensagens que cabem. Veja o que se perde:

```py
def tokens(texto):
    return len(texto.split())  # aproximação: uma palavra, um token

conversa = [
    "usuário: sou alérgico a amendoim",
    "agente: anotado, vou evitar",
    "usuário: quero uma receita para o jantar",
    "agente: prefere massa ou arroz?",
    "usuário: arroz, para quatro pessoas",
    "agente: com frango ou legumes?",
    "usuário: frango, por favor",
]

def janela(mensagens, limite, fixos=()):
    usado, ficam = sum(map(tokens, fixos)), []
    for m in reversed(mensagens):
        if usado + tokens(m) > limite:
            break
        ficam.insert(0, m)
        usado += tokens(m)
    return [*fixos, *ficam]

for nome, fixos in (("só as últimas", ()), ("com fato fixo", ["FATO: alergia a amendoim"])):
    print(nome)
    print("\n".join("   " + m for m in janela(conversa, 22, fixos)))
```

```text
só as últimas
   agente: prefere massa ou arroz?
   usuário: arroz, para quatro pessoas
   agente: com frango ou legumes?
   usuário: frango, por favor
com fato fixo
   FATO: alergia a amendoim
   usuário: arroz, para quatro pessoas
   agente: com frango ou legumes?
   usuário: frango, por favor
```

A primeira versão esqueceu a **alergia**. O fato mais importante era o mais antigo. O que não pode sumir sai da conversa e vira um campo fixo, que vai em toda chamada.

## Resumo, memória persistente e consentimento

Outra saída é **resumir** o trecho antigo, com o próprio modelo. O resumo economiza espaço e tem dois riscos: perder um detalhe e **criar** outro. Um resumo do resumo do resumo se afasta cada vez mais. Guarde o original, e resuma sempre a partir dele.

A **memória persistente** sobrevive à conversa. Por guardar algo sobre uma pessoa, ela pede mais cuidado:

- **Consentimento**: pergunte antes de guardar, e mostre a frase exata que ficará.
- **Origem**: quando e de onde veio. Dito pela pessoa é diferente de deduzido pelo modelo.
- **Dono**: a memória de um usuário nunca entra na conversa de outro.
- **O mínimo**: saúde, documentos e senhas não entram sem um motivo muito claro.

```py
import sqlite3
from datetime import date, timedelta

banco = sqlite3.connect(":memory:")
banco.execute(
    """CREATE TABLE memoria (id INTEGER PRIMARY KEY, usuario TEXT, chave TEXT, valor TEXT,
                 origem TEXT, criada DATE, expira DATE, UNIQUE (usuario, chave))"""
)

def guardar(usuario, chave, valor, origem, hoje, dias, consentiu):
    if not consentiu:
        return "não guardado: sem consentimento"
    banco.execute(
        """INSERT INTO memoria (usuario, chave, valor, origem, criada, expira) VALUES (?, ?, ?, ?, ?, ?)
                     ON CONFLICT (usuario, chave) DO UPDATE SET valor = excluded.valor, origem = excluded.origem,
                     criada = excluded.criada, expira = excluded.expira""",
        (usuario, chave, valor, origem, str(hoje), str(hoje + timedelta(days=dias))),
    )
    return f"guardado: {chave} = {valor}"

def lembrar(usuario, hoje):
    return dict(
        banco.execute(
            "SELECT chave, valor FROM memoria WHERE usuario = ? AND expira > ?",
            (usuario, str(hoje)),
        )
    )

dia = date(2026, 1, 10)
print(guardar("lia", "porções", "4 pessoas", "dito pela usuária", dia, 365, consentiu=True))
print(
    guardar(
        "lia", "viagem", "está de dieta até março", "dito pela usuária", dia, 60, consentiu=True
    )
)
print(guardar("lia", "renda", "parece alta", "deduzido pelo modelo", dia, 365, consentiu=False))
print("Lia:", lembrar("lia", dia), "| Rui:", lembrar("rui", dia))
```

```text
guardado: porções = 4 pessoas
guardado: viagem = está de dieta até março
não guardado: sem consentimento
Lia: {'porções': '4 pessoas', 'viagem': 'está de dieta até março'} | Rui: {}
```

A dedução sobre a renda nem entrou. Deduções sobre pessoas costumam estar erradas, e ninguém gosta de descobri-las.

## Validade, correção e exclusão

Toda lembrança tem um dia em que deixa de valer. A pessoa também muda, e tem o direito de corrigir e de apagar:

```py
print("em abril:", lembrar("lia", date(2026, 4, 1)))  # a dieta venceu
print(
    guardar(
        "lia",
        "porções",
        "2 pessoas",
        "corrigido pela usuária",
        date(2026, 4, 1),
        365,
        consentiu=True,
    )
)

def esquecer(usuario, chave=None):
    n = banco.execute(
        "DELETE FROM memoria WHERE usuario = ? AND (? IS NULL OR chave = ?)",
        (usuario, chave, chave),
    ).rowcount
    return f"{n} lembrança(s) apagada(s)"

print(esquecer("lia"), "| sobrou:", lembrar("lia", date(2026, 4, 1)))
```

```text
em abril: {'porções': '4 pessoas'}
guardado: porções = 2 pessoas
2 lembrança(s) apagada(s) | sobrou: {}
```

Apagar a linha é metade do trabalho. A mesma frase pode estar no **resumo** da conversa, no **índice de busca**, no **registro** de chamadas e no **backup**. Faça uma lista das cópias e trate cada uma, como em [privacidade de dados](/conceitos/privacidade-de-dados-em-ml).

| Tipo | Vive em | Dura |
| --- | --- | --- |
| Estado da tarefa | Banco, em campos | Até a tarefa acabar |
| Histórico curto | Prompt | Até sair da janela |
| Resumo | Prompt e banco | A conversa |
| Memória persistente | Banco, por usuário | Até vencer ou ser apagada |

> [!sim] Dê à pessoa uma tela com o que está guardado
>
> Com botões de corrigir e apagar. É mais honesto, e ela corrige os erros por você.

> [!nao] Guardar tudo “porque pode ser útil”
>
> Mais lembranças é mais texto no prompt, mais chance de usar a errada e mais dado pessoal para proteger.

> [!atencao] Memória também pode ser envenenada
>
> Se o agente grava o que leu numa página, um texto malicioso pode plantar uma “preferência” que volta em toda conversa futura. Grave só o que a própria pessoa confirmou.
