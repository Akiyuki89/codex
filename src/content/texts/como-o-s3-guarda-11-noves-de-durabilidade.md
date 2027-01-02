> [!definicao]
>
> O S3 promete **99,999999999%** de durabilidade por ano: onze noves. Em palavras da própria AWS, quem guarda dez milhões de arquivos pode esperar perder **um** a cada dez mil anos, em média. Discos morrem todos os dias. O segredo está em como os pedaços são espalhados e em quão rápido se conserta.

> [!analogia] O quebra-cabeça com peças extras
>
> Você quer guardar uma receita com nove vizinhos. Dar a receita **inteira** a cada um gasta muito papel. Em vez disso, você a transforma em nove bilhetes, de um jeito esperto: **quaisquer cinco** reconstroem a receita. Quatro vizinhos podem se mudar, e você ainda cozinha. E, quando um se muda, você faz um bilhete novo **no mesmo dia**.

```animacao
bilhetes-com-vizinhos-aws
```

## Durável e disponível são coisas diferentes

| | Pergunta | S3 Standard |
|---|---|---|
| **Durabilidade** | o arquivo ainda existe? | 99,999999999% ao ano |
| **Disponibilidade** | consigo ler agora? | projetado para 99,99% ao ano |

Uma queda de duas horas fere a segunda, e não a primeira.

## Pedaços, em vez de cópias

Três cópias ocupam o triplo e aguentam perder duas. A técnica dos bilhetes chama-se **código de apagamento** (*erasure coding*). Este programa a faz de verdade, com nove pedaços dos quais cinco servem:

```py pedacos.py
import itertools, random
P = 257                                        # contas com resto, em um mundo de 257 números

def em(pontos, x):                             # a curva que passa pelos pontos, lida em x
    total = 0
    for i, (xi, yi) in enumerate(pontos):
        cima = baixo = 1
        for j, (xj, _) in enumerate(pontos):
            if i != j: cima = cima * (x - xj) % P; baixo = baixo * (xi - xj) % P
        total += yi * cima * pow(baixo, -1, P)
    return total % P

def espalhar(dados, k=5, n=9):
    blocos = [dados[i:i + k].ljust(k, b"\0") for i in range(0, len(dados), k)]
    return {x: [em(list(enumerate(b)), x) for b in blocos] for x in range(n)}

def juntar(pedacos, tamanho, k=5):
    usados = list(pedacos.items())[:k]
    saida = bytearray()
    for i in range(len(usados[0][1])):
        pontos = [(x, p[i]) for x, p in usados]
        saida += bytes(em(pontos, x) for x in range(k))
    return bytes(saida[:tamanho])

receita = "cesta da Jandira: 6 bananas, 2 maçãs e 1 mamão".encode()
pedacos = espalhar(receita)
print("tamanho original:", len(receita), "| cada pedaço:", len(pedacos[0]), "| soma:", sum(map(len, pedacos.values())))

certos = sum(juntar({x: pedacos[x] for x in range(9) if x not in fora}, len(receita)) == receita
             for fora in itertools.combinations(range(9), 4))
print("jeitos de perder 4 dos 9 pedaços:", len(list(itertools.combinations(range(9), 4))), "| recuperou em:", certos)
```

O resultado:

```text saída
tamanho original: 49 | cada pedaço: 10 | soma: 90
jeitos de perder 4 dos 9 pedaços: 126 | recuperou em: 126
```

Os nove pedaços somam menos que o **dobro** do original e aguentam quatro perdas. Três cópias ocupariam o triplo, e aguentariam duas. O número de pedaços do S3 não é público, e varia; cinco de nove é um exemplo.

## O tempo de conserto decide

Perder quatro pedaços não é fatal. Fatal é perder o quinto **antes** de refazer os outros. Veja como a velocidade do conserto pesa:

```py perda.py
from math import comb
FALHA_ANO = 0.02                               # 2% dos discos morrem por ano, suposto
def risco(n, k, horas):
    q = FALHA_ANO * horas / 8760               # chance de um disco morrer na janela
    janelas = 8760 / horas
    return janelas * sum(comb(n, i) * q**i * (1 - q)**(n - i) for i in range(n - k + 1, n + 1))

print(f"{'conserto em':>12}{'3 cópias':>12}{'5 de 9':>12}")
for h in (720, 24, 3):
    print(f"{h:>10} h{risco(3, 1, h):>12.0e}{risco(9, 5, h):>12.0e}")
```

```text chance de perder um arquivo por ano, modelo simplificado
 conserto em    3 cópias      5 de 9
       720 h       5e-08       2e-11
        24 h       6e-11       2e-17
         3 h       9e-13       6e-21
```

O modelo supõe discos que falham **sem relação** entre si. Na vida real, um lote com defeito ou uma sala sem energia derruba vários juntos. Por isso os pedaços ficam em discos, armários e zonas diferentes: o S3 Standard usa pelo menos **três zonas**.

## O que trabalha enquanto você dorme

**Uma gravação e a vida depois dela**

```fluxo
Gravar | só responde "ok" quando os pedaços necessários estão no disco
Conferir | cada pedaço tem uma soma de verificação
Patrulhar | programas releem tudo, sem parar, à procura de bits trocados
Consertar | pedaço ruim ou disco morto: refaz em outro lugar
```

A terceira linha pega o pior defeito: o disco que **mente**, devolvendo um dado trocado sem avisar. Sem releitura, ele só aparece no dia em que você precisa do arquivo.

Você pode participar: envie a soma de verificação junto com o arquivo, e o S3 recusa o que chegar diferente.

## O que os onze noves não cobrem

```ramos
Como arquivos somem de verdade?
Alguém apagou, ou um programa com defeito -> versionamento, e trava de exclusão
A regra de ciclo de vida apagou antes da hora -> revise, e teste em uma pasta
Uma conta foi invadida -> cópia em outra conta
Uma zona foi destruída, e você usava uma classe de zona única -> não guarde ali o que não dá para refazer
```

Na prática, o risco é **você**, e não o disco.

> [!atencao] Durável não é o mesmo que backup
>
> O S3 guarda com perfeição a planilha que você sobrescreveu errado. Backup é poder voltar a **ontem**. Ligue o versionamento, e deixe uma cópia onde a sua credencial do dia a dia não consegue apagar.
