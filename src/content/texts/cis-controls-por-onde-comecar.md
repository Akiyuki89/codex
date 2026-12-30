> [!definicao]
>
> Os **CIS Controls**, versão 8.1, são **18 controles**, divididos em **153 ações** (*salvaguardas*). Eles nasceram da pergunta: o que teria impedido os ataques que **de fato** aconteceram? As ações vêm em três grupos de tamanho, os **IG** (*implementation groups*).

> [!analogia] A mala da primeira viagem
>
> A lista completa do viajante tem 150 itens, com adaptador de tomada e boia de pescoço. Para o primeiro fim de semana, bastam documento, roupa, remédio e escova. Quem tenta levar tudo perde o ônibus. Quem leva o essencial viaja, e na próxima acrescenta.

```animacao
mala-da-primeira-viagem
```

## Qual é o seu grupo?

| Grupo | Para quem | Ações |
| --- | --- | --- |
| **IG1** | pequeno, pouca gente de TI, dados comuns | 56 |
| IG2 | vários setores, dados sensíveis, equipe própria | mais 74 |
| IG3 | alvo de gente especializada; fiscalizado | as 153 |

O CIS chama o IG1 de **higiene essencial**: o mínimo para qualquer um. Uma escola começa nele, mesmo que mire o IG2.

## As 56, por controle

```text ig1.csv
n,controle,acoes,feitas
1,Lista de equipamentos,2,2
2,Lista de programas,3,1
3,Proteção de dados,6,2
4,Configuração segura,7,3
5,Contas,4,4
6,Controle de acesso,5,4
7,Correção de falhas,4,3
8,Registros,3,1
9,E-mail e navegador,2,2
10,Defesa contra malware,3,3
11,Recuperação de dados,4,2
12,Equipamentos de rede,1,1
14,Conscientização,8,3
15,Fornecedores,1,0
17,Resposta a incidentes,3,2
```

(As colunas `feitas` são da nossa escola. Os controles 13, 16 e 18 não têm ação no IG1.)

```py placar.py
import csv

linhas = list(csv.DictReader(open("ig1.csv")))
total, feitas = (sum(int(l[c]) for l in linhas) for c in ("acoes", "feitas"))
print(f"IG1: {feitas} de {total} ({feitas / total:.0%})\n")
for l in linhas:
    a, f = int(l["acoes"]), int(l["feitas"])
    print(f"{l['n']:>2} {l['controle']:<24} {'■' * f}{'□' * (a - f)}")
```

O resultado:

```text saída
IG1: 33 de 56 (59%)

 1 Lista de equipamentos    ■■
 2 Lista de programas       ■□□
 3 Proteção de dados        ■■□□□□
 4 Configuração segura      ■■■□□□□
 5 Contas                   ■■■■
 6 Controle de acesso       ■■■■□
 7 Correção de falhas       ■■■□
 8 Registros                ■□□
 9 E-mail e navegador       ■■
10 Defesa contra malware    ■■■
11 Recuperação de dados     ■■□□
12 Equipamentos de rede     ■
14 Conscientização          ■■■□□□□□
15 Fornecedores             □
17 Resposta a incidentes    ■■□
```

Todo mundo entende um quadradinho vazio.

## A ordem

O número já é uma ordem, e para quem parte do zero vale este agrupamento:

| Mês | O quê | Controles |
| --- | --- | --- |
| 1 | **saber** o que há: equipamentos, programas, contas | 1, 2, 5 |
| 2 | segundo fator e tirar acesso sobrando | 6 |
| 3 | atualização automática e configuração básica | 4, 7, 10 |
| 4 | cópias de segurança, **com restauração** | 11 |
| 5 | registros e um plano de uma página | 8, 17 |
| 6 | pessoas, e-mail, dados e fornecedores | 3, 9, 14, 15 |

Por que as listas primeiro? O servidor que ninguém lembrava é o que está sem atualizar. É por ele que entram.

## Uma ação, por inteiro

O texto oficial é curto. O trabalho é traduzir para a sua casa. Exemplo com a ação **11.5**, testar a recuperação de dados:

| Pergunta | Resposta |
| --- | --- |
| O que ela pede? | testar a restauração de uma amostra, a cada trimestre ou mais |
| Quem faz? | Eva |
| Quando? | primeira terça do mês |
| Como provo? | registro com o arquivo, o tempo e quem conferiu |
| Quanto custa? | uma hora |

Só marque “feita” quando as cinco tiverem resposta.

## Junto dos outros

O [CSF](/conceitos/nist-csf-2-0-por-funcoes) dá o mapa, o CIS dá a tarefa, e a [ISO](/conceitos/iso-27001-o-caminho-da-certificacao) dá a gestão. O site do CIS mostra, para cada ação, a que item dos outros ela corresponde. Você faz uma vez e aproveita três.

Para configurar cada sistema, há os [CIS Benchmarks](/conceitos/cis-benchmarks), que são outro documento.

- [ ] Grupo escolhido e escrito
- [ ] Placar feito com prova, e não de memória
- [ ] Duas listas prontas: equipamentos e programas
- [ ] Um controle por vez, até o fim
- [ ] Placar mostrado à direção a cada trimestre

> [!nao] Pular para o 18
>
> O controle 18 é o teste de invasão. É o mais divertido, e contratá-lo antes das listas serve para pagar caro por um relatório que diz: “vocês não sabem o que têm”.

> [!atencao] Planilha primeiro
>
> O CIS oferece ferramentas gratuitas de acompanhamento. Para as 56, uma planilha com dono e data resolve no primeiro ano.

## Fontes

- [CIS Controls v8.1](https://www.cisecurity.org/controls/v8-1)
- [Grupo de implementação 1](https://www.cisecurity.org/controls/implementation-groups/ig1)
