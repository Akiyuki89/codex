> [!definicao]
>
> Todo banco anota a mudança em um **diário** antes de mexer na tabela. É o *log*. Se a luz cai, ele relê o diário e refaz. Os engenheiros do Aurora fizeram uma pergunta: se o diário já diz tudo, por que enviar também as páginas da tabela pela rede? No Aurora, **só o diário viaja**.

> [!analogia] A receita e as correções
>
> A avó tem um livro de receitas em seis casas da família. A cada ajuste, ela podia imprimir o livro **inteiro** e mandar seis pacotes. Em vez disso, manda um bilhete: "página 12, trocar 2 ovos por 3". Cada casa cola o bilhete e arruma a própria página quando tem tempo. Quem abre a página 12 vê a versão certa.

```animacao
bilhete-da-avo-aws
```

## O que um banco comum envia

Um PostgreSQL com réplica em outra zona, para **uma** linha alterada, escreve o diário, a página inteira de 8 KB, às vezes uma cópia da página no próprio diário, e repete na outra máquina. Uma mudança de cem bytes vira dezenas de milhares.

## O que o Aurora envia

**Uma gravação**

```fluxo
Banco | monta o registro: "na página 12, posição 40, pôr 3"
Seis envios | duas cópias em cada uma das três zonas
Quatro respostas | bastam para dizer "gravado"
Depois, com calma | cada nó aplica os registros e monta a página
Leitura | o nó entrega a página já pronta
```

Não há o momento em que o banco para tudo para descarregar páginas no disco, o *checkpoint*. Esse trabalho mudou de lugar.

## Uma página feita de bilhetes

```py pagina.py
pagina = {"ovos": 2, "farinha": 300}                       # a última versão montada
diario = [(101, "ovos", 3), (102, "acucar", 50), (103, "ovos", 4), (104, "farinha", 280)]

def ler(ate):
    """A página como ela era logo depois do registro `ate`."""
    p = dict(pagina)
    for numero, campo, valor in diario:
        if numero <= ate: p[campo] = valor
    return p

for ate in (100, 102, 104):
    print(f"depois do registro {ate}:", ler(ate))
```

O resultado:

```text saída
depois do registro 100: {'ovos': 2, 'farinha': 300}
depois do registro 102: {'ovos': 3, 'farinha': 300, 'acucar': 50}
depois do registro 104: {'ovos': 4, 'farinha': 280, 'acucar': 50}
```

O mesmo diário responde a **qualquer momento**. Vem daí a volta no tempo, e também o clone que nasce em minutos: ele aponta para as páginas que já existem, e só guarda o que mudar.

## Por que quatro de seis

Perder uma zona inteira leva embora duas cópias. E, na mesma hora, um disco pode morrer em outra. O desenho aguenta isso sem perder dados:

```py quorum.py
from itertools import combinations
copias = [(z, n) for z in "abc" for n in (1, 2)]

def resta(fora): return len(copias) - len(fora)
def diz(n): return f"{'grava' if n >= 4 else 'NÃO grava':<10} {'lê e recupera' if n >= 3 else 'sem garantia'}"

zona = [c for c in copias if c[0] == "a"]
print("tudo bem            ", diz(resta([])))
print("uma zona fora       ", diz(resta(zona)))
print("uma zona e mais uma ", diz(resta(zona + [("b", 1)])))
print("duas zonas          ", diz(resta(zona + [("b", 1), ("b", 2)])))
encontro = all(set(g) & set(l) for g in combinations(copias, 4) for l in combinations(copias, 3))
print("quem lê 3 sempre encontra alguém que gravou:", "sim" if encontro else "não")
```

O resultado:

```text saída
tudo bem             grava      lê e recupera
uma zona fora        grava      lê e recupera
uma zona e mais uma  NÃO grava  lê e recupera
duas zonas           NÃO grava  sem garantia
quem lê 3 sempre encontra alguém que gravou: sim
```

A última linha é a razão dos números. Quatro mais três dá sete, e só há seis cópias: pelo menos uma está nos dois grupos. Na leitura do dia a dia, o banco nem consulta três: ele sabe quais nós estão em dia, e pede a um só.

## Consertar depressa

O volume é cortado em pedaços de **10 GB**, e cada pedaço tem as suas seis cópias. Um disco que morre leva pedaços de muitos bancos, e cada um é refeito a partir de máquinas diferentes, ao mesmo tempo. Copiar 10 GB leva pouco. Quanto menor a janela de conserto, menor a chance da segunda falha.

Das seis cópias, só parte guarda as páginas prontas; as outras guardam apenas o diário. Por isso o gasto real fica mais perto de três vezes os dados que de seis, e você paga **uma** vez o tamanho.

## O que isso muda no seu dia

| Efeito | Por quê |
|---|---|
| Réplica com atraso de milésimos | ela lê o mesmo volume, e só atualiza a memória |
| Troca de líder em dezenas de segundos | não há dados para copiar |
| Backup sem peso | o diário vai para o S3 por trás |
| Crescer o disco sem pedir | acrescentam-se pedaços |

## O que não muda

A consulta ruim continua ruim. Há **uma** instância que grava, com o limite dela. E cada `COMMIT` espera a resposta de outras zonas: mil gravações pequenas, uma por vez, são mil esperas. Junte em lotes.

> [!atencao] Armazenamento compartilhado, erro compartilhado
>
> O `DELETE` sem `WHERE` chega às seis cópias com perfeição, e todas as réplicas o enxergam na hora. Réplica não é backup. Saiba quanto tempo leva para restaurar o dia de ontem, e ensaie.
