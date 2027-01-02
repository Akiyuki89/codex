> [!definicao]
>
> O DynamoDB guarda os dados em várias **partições**, que são pedaços em máquinas diferentes. A **partition key** decide em qual pedaço cada item cai. Escolher bem é cumprir duas exigências ao mesmo tempo: a chave **responde à pergunta** mais comum, e o movimento fica **espalhado**.

> [!analogia] As filas do posto de vacinação
>
> O posto abre dez filas. Se a regra for "fila pela **cidade** onde mora", nove ficam vazias e uma dá a volta no quarteirão, porque quase todo mundo é dali. Se a regra for "pelo **último número do documento**", as dez andam iguais. O número de atendentes é o mesmo. O que mudou foi a pergunta na porta.

```animacao
filas-da-vacina-aws
```

## Do nome à partição

**Onde vai parar o pedido da Ana?**

```fluxo
Chave | cliente = ana
Embaralha | uma conta transforma o texto em um número grande
Partição | cada pedaço cuida de uma faixa desses números
Disco | o item é gravado em três zonas
```

Como a conta embaralha, `ana` e `anabela` vão para lugares sem relação. Mas **todos** os itens com `cliente = ana` ficam juntos, ordenados pela sort key.

Cada partição tem um teto fixo, em qualquer modo de cobrança: **3.000 unidades de leitura e 1.000 de gravação por segundo**. A tabela toda pode ter milhares de partições, e uma chave só não passa do teto da sua.

## Medindo três candidatas

Vamos simular 20 mil pedidos de um dia em dez partições, com três escolhas de chave:

```py candidatas.py
import hashlib, random
from collections import Counter

random.seed(7)
cidades = ["São Paulo"] * 62 + ["Campinas"] * 20 + ["Santos"] * 12 + ["Bauru"] * 6

def particao(chave):
    return int(hashlib.md5(chave.encode()).hexdigest(), 16) % 10

pedidos = [{"cidade": random.choice(cidades), "dia": "2027-01-02",
            "cliente": f"cliente-{random.randint(1, 6000)}"} for _ in range(20_000)]

for campo in ("dia", "cidade", "cliente"):
    uso = Counter(particao(p[campo]) for p in pedidos)
    print(f"{campo:8} valores: {len({p[campo] for p in pedidos}):5}   "
          f"partições usadas: {len(uso):2}   a mais cheia: {max(uso.values()) / 200:5.1f}%")
```

O resultado:

```text saída
dia      valores:     1   partições usadas:  1   a mais cheia: 100.0%
cidade   valores:     4   partições usadas:  2   a mais cheia:  88.0%
cliente  valores:  5791   partições usadas: 10   a mais cheia:  10.8%
```

Com `dia`, todo o movimento de hoje cai em **uma** partição, e as outras guardam o passado, paradas. Com `cliente`, cada uma leva perto de 10%. É uma simulação: a conta interna do DynamoDB é outra, mas o efeito é este.

## As candidatas de sempre

| Chave | Espalha? | Veredito |
|---|---|---|
| Número do pedido (UUID) | muito | boa, se você sempre busca pelo número |
| Cliente | bem | boa para "meus pedidos" |
| Cliente da empresa grande | depende | um cliente pode ter metade do movimento |
| Dia ou hora | não | tudo no mesmo lugar, sempre no dia atual |
| Status (`aberto`, `pago`) | não | três valores, três gavetas lotadas |
| Número que só cresce | sim, sozinho | espalha, mas não serve para listar em ordem |

Status e dia não são inúteis: eles ficam bem na **sort key** ou em um [índice](/conceitos/indices-gsi-e-lsi-no-dynamodb).

## A sort key que responde a várias perguntas

Dentro da gaveta, a ordem é de texto. Monte a chave do geral para o específico, com um separador:

```text Uma sort key em camadas
ENTREGA#SP#campinas#2027-01-02#812
ENTREGA#SP#campinas#2027-01-03#840
ENTREGA#SP#santos#2027-01-02#815
```

Com um "começa com", a mesma chave atende três telas: `ENTREGA#SP#`, `ENTREGA#SP#campinas#` e `ENTREGA#SP#campinas#2027-01-02`. O que ela **não** atende é pular uma camada: "todas do dia 2, em qualquer cidade" pede outro índice.

Três cuidados com a ordem de texto:

- datas no formato `2027-01-02`, com o ano na frente;
- números com zeros à esquerda: `00042`, porque `9` vem depois de `10`;
- maiúsculas e minúsculas são letras diferentes: escolha uma.

## O checklist

1. Qual é a pergunta que acontece **mais vezes por segundo**? A resposta dela tem um campo que sempre se conhece?
2. Esse campo tem milhares de valores?
3. O maior deles, no pior dia, fica abaixo de 1.000 gravações por segundo?
4. As outras perguntas cabem na sort key ou em um índice?

Se a 3 falhar, leia [partição quente](/conceitos/particao-quente-e-como-espalhar-no-dynamodb) antes de criar a tabela.

> [!atencao] Espalhar tanto que ninguém acha
>
> Usar um UUID como chave espalha de forma perfeita. Se a tela mais usada é "meus pedidos", cada abertura vira uma busca na tabela inteira. Espalhamento serve à **pergunta**, e não o contrário.
