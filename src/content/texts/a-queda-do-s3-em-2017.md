> [!definicao]
>
> Em **28 de fevereiro de 2017**, o S3 da região da Virgínia (us-east-1) parou por cerca de **quatro horas**. Como muitos sites guardam ali as suas imagens e arquivos, uma parte grande da internet sentiu. Este artigo usa só o que a AWS contou no comunicado oficial.

> [!analogia] O disjuntor do prédio
>
> O zelador vai desligar a luz do **depósito**. No quadro há uma fileira de chaves iguais. A mão escorrega e leva as do **prédio inteiro**. Religar deveria ser rápido. Mas o elevador e as bombas precisam passar por uma verificação antes de voltar, e a última vez que alguém fez isso foi **há muitos anos**.

```animacao
disjuntor-do-predio-aws
```

## O que aconteceu

A equipe investigava uma lentidão no sistema de **cobrança** do S3. Um funcionário autorizado, seguindo um procedimento conhecido, rodou um comando para tirar **alguns** servidores de um subsistema. Um dos parâmetros foi digitado errado. Saíram **muito mais** servidores do que o previsto.

Os que saíram a mais sustentavam duas peças centrais:

- o subsistema de **índice**, que sabe onde está cada objeto, e sem o qual não há leitura, listagem, gravação nem remoção;
- o subsistema de **colocação**, que escolhe onde guardar um objeto novo, e que depende do índice.

Os dois perderam tanta capacidade que precisaram ser **reiniciados por completo**.

## A linha do tempo

| Pacífico | Brasília | Fato |
|---|---|---|
| 9h37 | 14h37 | o comando roda com o parâmetro errado |
| 11h37 | 16h37 | o painel público de estado volta a poder ser atualizado |
| 12h26 | 17h26 | índice com capacidade para começar a atender leituras, listagens e remoções |
| 13h18 | 18h18 | índice recuperado por completo |
| 13h54 | 18h54 | gravações normais; S3 de volta |

Alguns serviços que dependem do S3 levaram mais tempo, porque tinham trabalho acumulado. O comunicado cita o console do S3, a criação de máquinas no EC2, volumes do EBS que precisavam de um snapshot, e a Lambda.

## Por que demorou tanto

O S3 foi feito para perder servidores sem que ninguém note. Tirar e repor capacidade é rotina. Mas a AWS conta que **não reiniciava por completo** esses subsistemas, nas regiões maiores, havia muitos anos. Nesse tempo, o S3 cresceu demais. Religar tudo e conferir a integridade dos dados sobre os objetos demorou mais do que o esperado.

É um padrão que se repete fora da AWS: o que **nunca** é exercitado deixa de funcionar no tempo que todos imaginam.

## O painel que não avisava

Durante as primeiras duas horas, a AWS não conseguia atualizar o estado de cada serviço no painel público. A ferramenta de administração do painel **dependia do S3**. Os avisos saíram pelo Twitter e por uma faixa de texto na página.

## O que a AWS mudou

1. A ferramenta passou a tirar capacidade **mais devagar**.
2. Ela se recusa a tirar servidores se algum subsistema for ficar abaixo do **mínimo**.
3. As outras ferramentas de operação foram auditadas atrás da mesma falta.
4. A divisão do índice em partes menores, as [células](/conceitos/celulas-e-shuffle-sharding-na-aws), foi adiantada.
5. A administração do painel passou a rodar em **várias regiões**.

Repare no que **não** está na lista: "treinar melhor o funcionário". O conserto foi na ferramenta.

## O conserto, em vinte linhas

Esta é uma imitação nossa, para entender a ideia. Os números são inventados:

```py ferramenta.py
frota = {"cobranca": (40, 10), "indice": (300, 240), "colocacao": (120, 90)}   # tem agora, mínimo

def antiga(tirar):
    for nome, (tem, minimo) in frota.items():
        fica = tem - tirar.get(nome, 0)
        print(f"  {nome:10} {tem:>4} -> {fica:>4}   {'ok' if fica >= minimo else 'PAROU: o mínimo é ' + str(minimo)}")

def nova(tirar, por_vez=5):
    for nome, quantos in tirar.items():
        tem, minimo = frota[nome]
        if tem - quantos < minimo:
            return print(f"  recusado: {nome} ficaria com {tem - quantos}, e o mínimo é {minimo}")
    for nome, quantos in tirar.items():
        print(f"  {nome}: {quantos} servidores, em {-(-quantos // por_vez)} etapas, conferindo a saúde entre elas")

certo = {"cobranca": 8}
errado = {"cobranca": 8, "indice": 180, "colocacao": 70}

print("ferramenta antiga, pedido errado"); antiga(errado)
print("ferramenta nova, pedido errado"); nova(errado)
print("ferramenta nova, pedido certo"); nova(certo)
```

O resultado:

```text saída
ferramenta antiga, pedido errado
  cobranca     40 ->   32   ok
  indice      300 ->  120   PAROU: o mínimo é 240
  colocacao   120 ->   50   PAROU: o mínimo é 90
ferramenta nova, pedido errado
  recusado: indice ficaria com 120, e o mínimo é 240
ferramenta nova, pedido certo
  cobranca: 8 servidores, em 2 etapas, conferindo a saúde entre elas
```

As duas travas são diferentes. O **mínimo** impede o desastre. A **lentidão** dá tempo de perceber e apertar o cancelar.

## Traga para o seu tamanho

```ramos
Você tem alguma destas?
Um script que apaga "os recursos de teste" -> faça-o listar e pedir confirmação acima de um número
Um terraform apply sem ler o plano -> barre a publicação se o plano destrói um banco
Um backup nunca restaurado -> marque uma restauração por trimestre, com cronômetro
Uma página de estado no mesmo servidor do site -> ponha em outro lugar
```

No terminal da AWS, a menor versão disso é usar `--dry-run` onde existe, e no S3 rodar `aws s3 rm --recursive --dryrun` antes do comando de verdade.

> [!atencao] "Foi erro humano"
>
> A frase encerra a conversa cedo demais. Pessoas erram um número todos os dias. Se um número errado derruba a empresa, quem está com defeito é a ferramenta que aceitou. Trocar a pessoa deixa a armadilha armada para a próxima.
