> [!definicao]
>
> O **histórico** responde a perguntas que se repetem: as últimas falas da sala, as 30 anteriores, o que chegou enquanto eu estava sem sinal. No DynamoDB, a tabela é desenhada a partir **dessas perguntas**.

> [!analogia] O caderno da portaria
>
> O porteiro tem **um caderno por prédio**. Cada recado começa com data e hora, sempre na linha seguinte. "Os últimos recados?" É abrir no fim. "O que chegou depois das 14h?" É achar 14h e ler dali em diante. Ninguém procura folha por folha, porque a ordem do caderno já é a ordem da pergunta.

```animacao
caderno-do-porteiro-aws
```

## As perguntas e as chaves

| A tela pergunta | `pk` | `sk` |
|---|---|---|
| Quais as últimas falas? | `SALA#receitas` | `FALA#hora-sorteio`, do fim para o começo |
| O que perdi desde a fala X? | `SALA#receitas` | `FALA#` maior que X |
| Quem está ligado agora? | `SALA#receitas` | `LIGACAO#...` |
| Esta pessoa pode entrar? | `SALA#receitas` | `PESSOA#bia` |
| Este envio já chegou? | `SALA#receitas` | `ENVIO#chave` |

Tudo mora na mesma tabela, porque tudo pertence à sala. O começo do `sk` separa os assuntos, como divisórias de um fichário.

## Gravar uma vez só

O celular mandou, a rede caiu antes da resposta, e ele manda de novo. Sem cuidado, a sala lê a frase duas vezes.

```py funcoes/conversas.py, gravar
def numero(agora_ms=None):
    """Hora em milissegundos e um sorteio: ordena por chegada e não se repete."""
    return f"{agora_ms or time.time_ns() // 1_000_000:013d}-{secrets.token_hex(4)}"

def falar(sala, pessoa, texto, chave):
    """`chave` é sorteada pelo celular: se ele mandar de novo, nada duplica."""
    texto = texto.strip()[:2000]
    if not texto:
        raise ValueError("mensagem vazia")
    n = numero()
    try:
        recurso.meta.client.transact_write_items(TransactItems=[
            {"Put": {"TableName": tabela.name, "Item": {"pk": f"SALA#{sala}", "sk": f"ENVIO#{chave}", "numero": n, "vence": int(time.time()) + 86400},
                     "ConditionExpression": "attribute_not_exists(pk)"}},
            {"Put": {"TableName": tabela.name, "Item": {"pk": f"SALA#{sala}", "sk": f"FALA#{n}", "pessoa": pessoa, "texto": texto}}},
        ])
    except recurso.meta.client.exceptions.TransactionCanceledException:
        return tabela.get_item(Key={"pk": f"SALA#{sala}", "sk": f"ENVIO#{chave}"})["Item"]["numero"]
    return n
```

O aparelho sorteia a `chave` **antes** do primeiro envio e a repete nas tentativas. A transação grava o recibo e a fala juntos. Se o recibo já existe, nada entra, e a função devolve o número da primeira vez.

```text saída
mandou duas vezes, é a mesma fala: sim
```

O recibo vence em um dia. Uma tentativa mais velha que isso é uma pessoa digitando de novo.

## Ler para trás, em páginas

```py funcoes/conversas.py, ler
def historico(sala, antes_de=None, quantas=30):
    """As últimas, da mais nova para a mais antiga; `antes_de` continua para trás."""
    ate = f"FALA#{antes_de}" if antes_de else "FALA#~"
    r = tabela.query(KeyConditionExpression=Key("pk").eq(f"SALA#{sala}") & Key("sk").between("FALA#", ate), ScanIndexForward=False, Limit=quantas + 1)
    falas = [i for i in r["Items"] if i["sk"] != ate][:quantas]
    return [{"numero": i["sk"][5:], "pessoa": i["pessoa"], "texto": i["texto"]} for i in falas]

def perdidas(sala, depois_de):
    """O que chegou enquanto a pessoa estava sem sinal."""
    r = tabela.query(KeyConditionExpression=Key("pk").eq(f"SALA#{sala}") & Key("sk").between(f"FALA#{depois_de}~", "FALA#~"), Limit=200)
    return [i["texto"] for i in r["Items"]]
```

```text Seis falas na sala, lidas de três em três
as 3 últimas:        ['resposta 5', 'resposta 4', 'resposta 3']
as 3 antes dessas:   ['resposta 2', 'resposta 1', 'alguém tem a do bolo?']
perdidas desde a 3:  ['resposta 4', 'resposta 5']
```

`ScanIndexForward=False` lê do fim. A segunda página começa na fala mais antiga da primeira, e não em "pule 30": se alguém falar no meio da leitura, nada se repete nem some.

## A ordem é a de quem?

O número começa com a hora em que o **servidor** recebeu. A hora do celular não serve: um relógio atrasado poria a resposta antes da pergunta.

Duas falas no mesmo milissegundo ficam na ordem do sorteio. É uma ordem arbitrária, e igual para todos. Para um chat, serve. Para um livro-caixa, não: lá a conta exige um contador, com uma escrita por vez.

## Quanto cabe em uma sala

Uma sala é uma [partição](/conceitos/particao-quente-e-como-espalhar-no-dynamodb) lógica, e uma partição aceita mil unidades de escrita por segundo. Cada fala gasta quatro: duas gravações, em dobro por serem transação. São cerca de **250 falas por segundo** em uma única sala. Ninguém lê nesse ritmo, então a sala pode limitar a fala de cada pessoa a uma por segundo.

```text Guardar 1,5 milhão de falas por mês
falas e recibos, em transação  6.000.000 escritas  US$      5,62
abrir salas                    3.000.000 leituras  US$      0,56
um ano de conversas                         12 GB  US$      4,50
----------------------------------------------------------------
Total do mês                                       US$     10,69
```

## Apagar

Três regras diferentes costumam aparecer juntas:

- **A pessoa apagou a fala**: troque o texto por "mensagem apagada" e mantenha o item, para a ordem não mudar.
- **Prazo da empresa**: ponha `vence` também nas falas.
- **Pedido de exclusão pela [LGPD](/conceitos/lgpd)**: é preciso achar tudo de uma pessoa. Sem um índice por pessoa, isso vira uma leitura da tabela inteira. Crie o índice no primeiro dia.

A seguir, [entregar para milhares](/conceitos/chat-na-aws-entregar-para-milhares-ao-mesmo-tempo).

> [!atencao] Uma lista de falas dentro do item da sala
>
> `sala.falas = [...]` parece natural e funciona na demonstração. Um item do DynamoDB aceita **400 KB**, e cada fala nova regrava e cobra o item inteiro. A sala movimentada é a primeira a parar.
