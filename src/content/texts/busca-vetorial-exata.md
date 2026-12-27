> [!definicao]
>
> A **busca vetorial exata** calcula a distância entre a pergunta e **cada** linha da tabela, ordena e devolve as mais próximas. No PostgreSQL, quem faz isso é a extensão [pgvector](/conceitos/pgvector).

> [!analogia] Os potes e as tampas
>
> Você tem um pote de plástico e uma gaveta com quarenta tampas. O método garantido é experimentar **todas** e ficar com a que melhor encaixa. Demora, e você **nunca** vai deixar a tampa certa para trás. Com quarenta, compensa. Com quarenta mil, você começa a pensar em organizar a gaveta.

```animacao
potes-e-tampas-ml
```

## Preparar a tabela

Para acompanhar, suba um PostgreSQL com a extensão já instalada:

```bash
docker run -d --name aula-pg -e POSTGRES_PASSWORD=aula \
  -p 127.0.0.1:5432:5432 pgvector/pgvector:pg18
docker exec -it aula-pg psql -U postgres
```

Os vetores aqui têm só **três** números, escolhidos à mão: quanto o texto fala de dinheiro, de prazo e de máquina. Dá para conferir com lápis.

```sql
CREATE EXTENSION vector;
CREATE TABLE trechos (
  id int PRIMARY KEY, tenant text NOT NULL, grupo text NOT NULL,
  texto text NOT NULL, embedding vector(3) NOT NULL
);
INSERT INTO trechos VALUES
  (1, 'aurora', 'loja',     'Reembolso em até 30 dias',    '[0.9, 0.8, 0.0]'),
  (2, 'aurora', 'loja',     'Troca em até 7 dias',         '[0.2, 0.9, 0.0]'),
  (3, 'aurora', 'loja',     'Etiquetas da impressora',     '[0.0, 0.1, 0.9]'),
  (4, 'aurora', 'gerencia', 'Comissão paga no dia 5',      '[0.9, 0.6, 0.0]'),
  (5, 'boreal', 'loja',     'Reembolso só em 10 dias',     '[0.9, 0.7, 0.0]'),
  (6, 'aurora', 'loja',     'Tabela completa de reembolso', '[1.8, 1.6, 0.0]');
```

## Varredura e vizinhos exatos

A pergunta “quando recebo meu dinheiro?” vira, digamos, `[0.9, 0.8, 0.1]`:

```sql
SELECT id, texto, round((embedding <=> '[0.9, 0.8, 0.1]')::numeric, 3) AS distancia
FROM trechos
ORDER BY embedding <=> '[0.9, 0.8, 0.1]', id
LIMIT 4;
```

```text
 id |            texto             | distancia
----+------------------------------+-----------
  1 | Reembolso em até 30 dias     |     0.003
  6 | Tabela completa de reembolso |     0.003
  5 | Reembolso só em 10 dias      |     0.006
  4 | Comissão paga no dia 5       |     0.013
```

O `<=>` é a **distância de cosseno**: 0 quer dizer mesma direção. As linhas 1 e 6 empatam, porque `[1.8, 1.6, 0]` é `[0.9, 0.8, 0]` com o dobro do tamanho, e o cosseno só olha a direção. O `id` no fim do `ORDER BY` desempata, e a resposta sai sempre na mesma ordem.

E há dois problemas à vista: a linha 5 é de **outro cliente**, e a 4 é só da **gerência**. Já chegamos lá.

## Operadores e classes de índice

| Operador | Distância | Classe do índice |
| --- | --- | --- |
| `<=>` | Cosseno: só a direção | `vector_cosine_ops` |
| `<->` | Euclidiana (L2): a régua comum | `vector_l2_ops` |
| `<#>` | Produto interno, com sinal **trocado** | `vector_ip_ops` |
| `<+>` | Soma das diferenças (L1) | `vector_l1_ops` |

O sinal trocado do `<#>` existe porque o PostgreSQL só percorre esses índices do menor para o maior.

A **classe** entra na criação do índice e diz para qual operador ele serve. Um índice `vector_l2_ops` não ajuda uma consulta com `<=>`: ela funciona, devagar, e ninguém avisa. Veja como a régua muda a ordem:

```sql
SELECT id, texto,
       round((embedding <-> '[0.9, 0.8, 0.1]')::numeric, 3) AS euclidiana,
       round((embedding <=> '[0.9, 0.8, 0.1]')::numeric, 3) AS cosseno
FROM trechos WHERE tenant = 'aurora' ORDER BY euclidiana, id;
```

```text
 id |            texto             | euclidiana | cosseno
----+------------------------------+------------+---------
  1 | Reembolso em até 30 dias     |      0.100 |   0.003
  4 | Comissão paga no dia 5       |      0.224 |   0.013
  2 | Troca em até 7 dias          |      0.714 |   0.192
  6 | Tabela completa de reembolso |      1.208 |   0.003
  3 | Etiquetas da impressora      |      1.393 |   0.845
```

A linha 6 era a primeira, empatada, no cosseno, e foi para o **fim** na euclidiana. Se os seus vetores já são [normalizados](/conceitos/codificar-textos-em-lote), as três primeiras medidas dão a mesma ordem. Na dúvida, siga a ficha do modelo.

## Limites e filtros de acesso

O filtro vai no `WHERE`. O banco **primeiro** separa as linhas que a pessoa pode ver e **só então** ordena por distância:

```sql
SELECT id, texto
FROM trechos
WHERE tenant = 'aurora' AND grupo = ANY (ARRAY['loja'])
ORDER BY embedding <=> '[0.9, 0.8, 0.1]', id
LIMIT 3;
```

```text
 id |            texto
----+------------------------------
  1 | Reembolso em até 30 dias
  6 | Tabela completa de reembolso
  2 | Troca em até 7 dias
```

O caminho errado é pedir os 4 mais próximos e descartar os proibidos no programa. Daquela primeira consulta sobrariam dois, e os dados do outro cliente já teriam **passeado pela memória** do seu serviço.

## Quando a exata basta

- O filtro deixa poucos milhares de linhas. Um índice comum em `tenant` acha essas linhas, e medir a distância de todas é rápido.
- Você precisa da **resposta de referência**, para saber quanto um índice aproximado perde.
- Errar um vizinho é inaceitável.

> [!nao] Criar índice vetorial no primeiro dia
>
> Com 3 mil trechos, ele acrescenta memória, escrita mais lenta e respostas aproximadas para resolver um problema que não existe.

> [!atencao] `LIMIT` sempre devolve algo
>
> Se nada no acervo fala do assunto, a busca traz os “menos distantes” mesmo assim. Vizinho mais próximo não quer dizer **próximo**. Decidir se serve é trabalho da [abstenção](/conceitos/abstencao-no-rag).
