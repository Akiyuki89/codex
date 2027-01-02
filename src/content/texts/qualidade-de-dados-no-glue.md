> [!definicao]
>
> **Qualidade de dados** é conferir se o dado está completo, sem repetição e dentro do que faz sentido. O **Glue Data Quality** roda essas conferências e dá uma nota. As regras são escritas em uma linguagem curta, a **DQDL**.

> [!analogia] A conferência da nota na doca
>
> Na doca, o Rui confere antes de assinar: a nota tem **todas** as linhas preenchidas? Veio **caixa repetida**? O peso está **dentro do normal**? E a pergunta mais esperta: "toda terça vêm umas 80 caixas; por que hoje vieram 6?". O que não passa vai para um **canto separado**, com um bilhete.

```animacao
conferencia-da-nota-aws
```

## As perguntas que pegam quase tudo

| Pergunta | Regra em DQDL |
|---|---|
| Veio alguma coisa? | `RowCount > 0` |
| Veio a quantidade de sempre? | `RowCount > avg(last(7)) * 0.6` |
| O campo está preenchido? | `IsComplete "pedido"` |
| Há repetido? | `IsUnique "pedido"` |
| O valor faz sentido? | `ColumnValues "valor" between 1 and 5000` |
| O código existe? | `ColumnValues "estado" in ["SP", "RJ", "PE"]` |
| Está quase sempre preenchido? | `Completeness "telefone" > 0.9` |
| O dado é recente? | `DataFreshness "criado_em" <= 24 hours` |

Juntas, ficam assim:

```text regras.dqdl
Rules = [
    RowCount > 0,
    IsComplete "pedido",
    IsUnique "pedido",
    ColumnValues "valor" between 1 and 5000,
    Completeness "telefone" > 0.7
]
```

## O que acontece com elas

O emulador não executa as regras. O programa abaixo faz a mesma conferência em cinco linhas de dados, para você ver o raciocínio:

```py conferir.py
dados = [
    {"pedido": 812, "valor": 49.9,  "telefone": "1"},
    {"pedido": 813, "valor": 69.9,  "telefone": None},
    {"pedido": 813, "valor": 69.9,  "telefone": "2"},
    {"pedido": 814, "valor": 69900, "telefone": "3"},
    {"pedido": 815, "valor": 89.9,  "telefone": "4"},
]
pedidos = [d["pedido"] for d in dados]
tem = sum(d["telefone"] is not None for d in dados) / len(dados)
regras = {
    "RowCount > 0": len(dados) > 0,
    'IsComplete "pedido"': None not in pedidos,
    'IsUnique "pedido"': len(set(pedidos)) == len(pedidos),
    'ColumnValues "valor" between 1 and 5000': all(1 < d["valor"] < 5000 for d in dados),
    'Completeness "telefone" > 0.7': tem > 0.7,
}
for nome, ok in regras.items():
    print("passou" if ok else "FALHOU", nome)
print(f"nota: {sum(regras.values()) / len(regras):.0%}")

ruins = [d for d in dados if not 1 < d["valor"] < 5000 or pedidos.count(d["pedido"]) > 1]
print("para o canto:", [(d["pedido"], d["valor"]) for d in ruins])
```

O resultado:

```text saída
passou RowCount > 0
passou IsComplete "pedido"
FALHOU IsUnique "pedido"
FALHOU ColumnValues "valor" between 1 and 5000
passou Completeness "telefone" > 0.7
nota: 60%
para o canto: [(813, 69.9), (813, 69.9), (814, 69900)]
```

O `69900` é um clássico: um sistema manda centavos, e o outro espera reais. A regra da faixa pega. Um humano olhando o total do mês, talvez não.

## Barrar, separar ou avisar

```ramos
A regra falhou. E agora?
Não veio nada, ou falta a chave -> Parar tudo: melhor o painel de ontem
Algumas linhas ruins -> Separar as ruins e seguir com as boas
Telefone faltando -> Seguir e avisar
```

Na etapa de qualidade de um [job do Glue](/conceitos/jobs-de-etl-no-glue), dá para escolher entre falhar o job, com ou sem gravar os dados, e receber **uma coluna a mais** dizendo quais linhas passaram. Essa coluna é o que permite separar:

```arvore
quitanda-lago/
├── tratado/vendas/ # só o que passou
└── quarentena/vendas/ # o que falhou, com o motivo
```

Quarentena que ninguém olha vira lixeira. Um aviso por dia, com a contagem, mantém viva.

## Dois lugares para rodar

| Onde | Quando age |
|---|---|
| Dentro do job | **antes** de gravar: o dado ruim nem entra |
| Sobre a tabela do [catálogo](/conceitos/catalogo-de-dados-e-crawlers-no-glue) | depois, com hora marcada: uma foto da saúde da tabela |

Não sabe por onde começar? O Glue olha uma tabela e **sugere regras**. Revise: ele propõe o que os dados são hoje, inclusive o que já está errado.

Há também a **detecção de anomalia**: em vez de você fixar "mais de 60% da média", ele aprende o sobe e desce da semana e aponta o dia estranho.

## Avisar

O resultado vira métrica no CloudWatch e evento no [EventBridge](/conceitos/event-bus-e-regras-no-eventbridge). Um [alarme](/conceitos/alarmes-do-cloudwatch) na nota leva a notícia ao canal do time **antes** de a diretora abrir o painel.

A cobrança é por DPU-hora, como um job. Regras olham a tabela inteira: em tabela grande, confira só a partição do dia.

> [!atencao] Cem regras no primeiro dia
>
> O time escreve cem regras, trinta falham por bobagem, e em uma semana todos ignoram o aviso. Comece com **cinco** por tabela, as que teriam evitado um problema que já aconteceu. Cada susto novo vira uma regra.
