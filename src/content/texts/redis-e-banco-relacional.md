> [!definicao]
>
> **Banco relacional** é aquele que guarda os dados em **tabelas**, com linhas e colunas, como PostgreSQL e MySQL. Você conversa com ele em **SQL**, uma linguagem de perguntas. O Redis guarda **nomes e valores** e responde a ordens curtas. São ferramentas para trabalhos diferentes.

> [!analogia] O livro e o quadro
>
> No **livro-caixa**, o Beto pergunta qualquer coisa: "quanto vendemos de calabresa nas sextas de chuva?". Demora, mas ele responde. No **quadro**, só dá para ler o que alguém escreveu ali. É instantâneo, só que **a pergunta já precisa estar respondida**.

```animacao
duas-perguntas-redis
```

## Lado a lado

| | Banco relacional | Redis |
| --- | --- | --- |
| Onde mora | No disco | Na memória |
| Forma dos dados | Tabelas ligadas | Chaves com tipos |
| Como se pergunta | SQL, qualquer pergunta | Pelo nome da chave |
| Regras | Colunas, chaves estrangeiras | Quase nenhuma |
| Velocidade típica | Milissegundos ou mais | Fração de milissegundo |
| Serve melhor para | A verdade completa | O que é quente e curto |

## A mesma informação, dos dois jeitos

No banco relacional, a pizzaria tem uma tabela de pedidos:

```sql pedidos.sql
SELECT sabor, COUNT(*) AS quantos
FROM pedidos
WHERE dia = '2027-01-01'
GROUP BY sabor
ORDER BY quantos DESC;
```

O banco **lê as linhas e monta** a resposta. Amanhã você troca a pergunta, sem ter se preparado.

No Redis, a contagem é feita **no momento da venda**. Cada pizza vendida soma um ponto:

```text conversa
> ZINCRBY vendas:2027-01-01 1 "calabresa"
"1"
> ZINCRBY vendas:2027-01-01 1 "mussarela"
"1"
> ZINCRBY vendas:2027-01-01 1 "calabresa"
"2"
> ZRANGE vendas:2027-01-01 0 -1 REV WITHSCORES
1) "calabresa"
2) "2"
3) "mussarela"
4) "1"
```

A resposta já está pronta quando alguém pede. Só que, se ninguém tivesse contado por bairro, essa pergunta não teria resposta aqui.

## Quem é o dono da verdade

Em um sistema com os dois, decida quem manda quando eles discordam. O costume é este:

- O **banco relacional** tem a versão oficial.
- O **Redis** tem uma cópia rápida, que pode ser apagada e refeita.

**Um pedido na pizzaria**

```fluxo
Anotar no livro-caixa | Oficial, no banco relacional
Escrever no quadro | Cópia rápida, no Redis
Atender o salão | Todo mundo lê do quadro
```

## Como escolher

```ramos
O que você vai guardar?
Dinheiro, notas fiscais, cadastro -> Banco relacional
Resposta pronta que demorou para calcular -> Redis, com prazo de validade
Quem está logado agora -> Redis
Relatórios com perguntas novas -> Banco relacional
Ranking ao vivo, contadores, filas -> Redis
```

> [!nao] E o Redis como banco principal?
>
> É possível: ele grava em disco e tem cópias em outras máquinas. Há sistemas assim. O preço é pagar memória por tudo e escrever no seu programa as regras que o SQL já oferece.

> [!atencao] Evite guardar só no Redis o que não pode sumir
>
> Antes de fazer isso, leia sobre [persistência](/conceitos/persistencia-opcional-no-redis) e escolha quanto você aceita perder em uma queda.
