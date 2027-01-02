> [!definicao]
>
> Um banco de grafos compensa quando o **valor está nas ligações** e a pergunta dá **vários passos**. Para um ou dois passos, o banco relacional que você já tem responde bem. Este artigo mostra onde a coisa muda, com medidas.

> [!analogia] O amigo do primo do amigo
>
> "Conhece um encanador?" Você pergunta aos seus **amigos**: dez telefonemas. Não achou? Pergunta aos amigos **dos amigos**: cem. Mais um passo, e são mil. Não é que a pergunta ficou difícil. É que **cada passo multiplica**. Quem tem só uma lista telefônica sofre. Quem tem o mapa de quem conhece quem, menos.

```animacao
amigo-do-primo-aws
```

## Medir no PostgreSQL

Cinco mil pessoas, cada uma ligada a outras dez, e uma pergunta: **quantas pessoas existem a até N passos da pessoa 1?**

```sql passos.sql
WITH RECURSIVE caminho(id, passo) AS (
    SELECT 1, 0
  UNION
    SELECT l.para, c.passo + 1
    FROM caminho c JOIN ligacoes l ON l.de = c.id
    WHERE c.passo < :n
)
SELECT :n AS passos, count(DISTINCT id) - 1 AS pessoas, count(*) AS linhas_no_caminho
FROM caminho;
```

`WITH RECURSIVE` é o jeito do SQL de repetir um passo até acabar. Ele está explicado em [CTE recursiva](/conceitos/cte-recursiva).

```text saída
passos   pessoas  linhas no caminho      tempo
     1        10                 11     0.2 ms
     2       104                107     0.6 ms
     3       951                990     2.9 ms
     4      4236               5100    10.7 ms
     6      4999              15100    84.2 ms
```

Dois passos saem em menos de um milissegundo. A partir daí, cada passo multiplica o trabalho por quase dez, até que **todo mundo** já foi alcançado. Daí para a frente, o banco volta a passar por quem já conhece.

Com cinco mil pessoas, tudo isso ainda é rápido. Com cinquenta milhões e cem ligações por pessoa, o terceiro passo já é um milhão de linhas. É aí que um banco de grafos ganha, por guardar cada ponto **ao lado** das suas ligações.

Mas ele não faz mágica: a vizinhança continua crescendo. Limite os passos em qualquer banco.

## Um caso em que o desenho é a resposta

Contas falsas costumam parecer normais uma a uma. O que as entrega é **o que elas dividem**: o mesmo telefone, o mesmo cartão, o mesmo endereço.

```py golpe.py
import networkx as nx

g = nx.Graph()
g.add_edges_from([
    ("conta 101", "cel 9001"), ("conta 102", "cel 9001"),
    ("conta 102", "cartão 77"), ("conta 103", "cartão 77"),
    ("conta 103", "rua B, 12"), ("conta 104", "rua B, 12"),
    ("conta 200", "cel 9555"), ("conta 200", "cartão 31"),
    ("conta 300", "cel 9777"),
])

for grupo in nx.connected_components(g):
    contas = sorted(x for x in grupo if x.startswith("conta"))
    aviso = "  <- olhar de perto" if len(contas) >= 3 else ""
    print(len(contas), "conta(s):", ", ".join(contas) + aviso)

print("o elo entre 101 e 104:", " -> ".join(nx.shortest_path(g, "conta 101", "conta 104")))
```

O resultado:

```text saída
4 conta(s): conta 101, conta 102, conta 103, conta 104  <- olhar de perto
1 conta(s): conta 200
1 conta(s): conta 300
o elo entre 101 e 104: conta 101 -> cel 9001 -> conta 102 -> cartão 77 -> conta 103 -> rua B, 12 -> conta 104
```

A conta 101 e a 104 não têm **nada** em comum. Mesmo assim, estão no mesmo grupo, a seis passos uma da outra. Uma consulta que procura "contas com o mesmo telefone" nunca as juntaria. (Os dois testes rodaram em um computador comum, e não no Neptune.)

Grupo não é prova. Uma família também divide telefone e endereço. O resultado serve para **alguém olhar**, e não para bloquear sozinho.

## Sinais a favor e contra

| A favor do grafo | Contra |
|---|---|
| o número de passos varia ou passa de três | um ou dois passos, sempre iguais |
| "qual é o caminho entre A e B?" | "quanto vendi em maio?" |
| tipos novos de ligação surgem toda hora | o desenho das tabelas é estável |
| a ligação tem dados próprios que importam | a ligação é só uma chave |

Casos comuns: fraude, redes sociais, permissões que herdam de grupos dentro de grupos, peças dentro de peças e mapas de servidores.

## Antes de criar um Neptune

1. Escreva as **três perguntas** mais importantes em português. Conte os passos.
2. Faça no PostgreSQL, com `WITH RECURSIVE` e um limite de passos.
3. Meça com a quantidade de dados que você espera ter em **dois anos**.
4. Só então compare com o Neptune.

Se for usar os dois, o PostgreSQL continua sendo o dono dos pedidos, e o grafo recebe uma **cópia** das ligações, por [eventos](/conceitos/outbox-com-dynamodb-streams).

Além da [hora do servidor](https://aws.amazon.com/neptune/pricing/), mais um banco traz mais um backup, mais um alarme e mais uma língua para a equipe aprender.

> [!atencao] O ponto que todos conhecem
>
> Em quase todo grafo há um **supernó**: o produto que todo mundo comprou, o endereço de um prédio com mil moradores. Passar por ele puxa o grafo inteiro. Deixe-o de fora da consulta ou limite quantas ligações ela segue.
