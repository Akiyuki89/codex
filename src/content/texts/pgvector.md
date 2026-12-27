> [!definicao]
>
> O **pgvector** é uma [extensão](/conceitos/extensoes-do-postgresql) que guarda **vetores**, listas de números que representam o **sentido** de um texto ou de uma imagem, e acha os mais próximos.

> [!analogia] As cadeiras da festa
>
> Imagine uma sala onde cada pessoa se senta **perto de quem tem gosto parecido**. Os do futebol num canto, os da música no outro. Chega alguém que gosta de violão: basta ver **onde** ela se sentaria e olhar quem está **ao lado**. Ninguém comparou palavras.

```animacao
cadeiras-da-festa
```

## Um exemplo que cabe na tela

Vetores de verdade têm centenas de números, criados por um modelo de inteligência artificial. Aqui, três, que poderiam ser “comida”, “forno” e “tecnologia”:

```sql
CREATE EXTENSION vector;

CREATE TABLE livros (id INTEGER PRIMARY KEY, titulo TEXT, sentido vector(3));
INSERT INTO livros VALUES
  (1, 'Receitas de bolo', '[0.9, 0.1, 0.0]'),
  (2, 'Pães caseiros',    '[0.8, 0.2, 0.1]'),
  (3, 'Aprenda SQL',      '[0.0, 0.1, 0.9]');

SELECT titulo, round((sentido <=> '[0.9, 0.1, 0.02]')::numeric, 3) AS distancia
FROM livros
ORDER BY sentido <=> '[0.9, 0.1, 0.02]'
LIMIT 2;
```

| titulo | distancia |
| --- | --- |
| Receitas de bolo | 0.000 |
| Pães caseiros | 0.014 |

`<=>` é a **distância do cosseno**: quanto menor, mais parecido.

## O índice

Comparar com um milhão de vetores, um a um, é lento. O **HNSW** monta um mapa de atalhos entre vizinhos:

```sql
CREATE INDEX livros_sentido_idx ON livros USING hnsw (sentido vector_cosine_ops);
```

Ele é **aproximado**: de vez em quando deixa passar um vizinho, em troca de muita velocidade. `SET hnsw.ef_search = 100;` procura com mais cuidado.

## O fluxo completo

**Perguntar aos seus documentos**

```fluxo
Quebrar os textos em trechos
Pedir ao modelo o vetor de cada trecho
Gravar texto e vetor na mesma linha
Transformar a pergunta em vetor, com o mesmo modelo
Buscar os trechos mais próximos
Entregar os trechos ao modelo, para ele responder
```

## A vantagem de estar no PostgreSQL

O vetor mora **ao lado** dos outros dados. Dá para filtrar por cliente, data e permissão na mesma consulta, com a mesma transação e o mesmo backup.

> [!nao] Misturar modelos
>
> Vetores de modelos diferentes não se comparam: são salas com cadeiras em outra arrumação. Trocou o modelo, recalcule **todos**.

> [!atencao] Filtro e índice brigam
>
> Com `WHERE cliente_id = 7`, o HNSW acha os vizinhos primeiro e filtra **depois**: podem sobrar poucos. Use `SET hnsw.iterative_scan = strict_order`, que continua procurando, ou particione por cliente.
