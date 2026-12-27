> [!definicao]
>
> `JSONB` é um tipo de coluna que guarda um **documento JSON** já interpretado: objetos, listas, textos e números. O irmão `JSON` guarda só o **texto** como chegou.

> [!analogia] A mala desfeita
>
> `JSON` é guardar a **mala fechada**: para achar a meia, abra e revire tudo, toda vez. `JSONB` é desfazer a mala e pôr cada coisa na **gaveta com etiqueta**. Demora um pouco mais na chegada, e depois a meia aparece na hora.

```animacao
mala-desfeita
```

## JSON ou JSONB?

| | `JSON` | `JSONB` |
| --- | --- | --- |
| Guarda | O texto exato | O conteúdo interpretado |
| Espaços e ordem dos campos | Mantém | Descarta |
| Campo repetido | Mantém todos | Fica o último |
| Aceita índice | Não | **Sim** |

```sql
SELECT '{"b": 1, "a": 2, "a": 3}'::json AS como_json, '{"b": 1, "a": 2, "a": 3}'::jsonb AS como_jsonb;
```

| como_json | como_jsonb |
| --- | --- |
| {"b": 1, "a": 2, "a": 3} | {"a": 3, "b": 1} |

Use `JSONB`, a não ser que precise do texto idêntico ao original.

## Ler

```sql
CREATE TABLE perfis (id INTEGER PRIMARY KEY, dados JSONB NOT NULL);
INSERT INTO perfis VALUES
  (1, '{"nome": "Ana", "tema": "escuro", "redes": {"github": "ana"}, "tags": ["dev", "sql"]}'),
  (2, '{"nome": "Bia", "tema": "claro", "tags": []}');

SELECT dados ->> 'nome' AS nome,
       dados -> 'redes' ->> 'github' AS github,
       dados -> 'tags' ->> 0 AS primeira_tag
FROM perfis ORDER BY id;
```

| nome | github | primeira_tag |
| --- | --- | --- |
| Ana | ana | dev |
| Bia | NULL | NULL |

- **`->`** — entra e devolve **JSONB**. Serve para continuar entrando.
- **`->>`** — entra e devolve **TEXT**. Serve no fim do caminho.

A Bia não tem `redes`. Deu `NULL`, e não erro.

## Mudar um pedaço

```sql
UPDATE perfis SET dados = jsonb_set(dados, '{redes,github}', '"ana-lima"') WHERE id = 1;
UPDATE perfis SET dados = dados || '{"idioma": "pt-BR"}' WHERE id = 1;
UPDATE perfis SET dados = dados - 'tema' WHERE id = 1;

SELECT dados FROM perfis WHERE id = 1;
```

| dados |
| --- |
| {"nome": "Ana", "tags": ["dev", "sql"], "redes": {"github": "ana-lima"}, "idioma": "pt-BR"} |

- **`jsonb_set`** troca um caminho.
- **`||`** junta. Campo igual, vence o da direita.
- **`-`** remove um campo.

> [!nao] Comparar com o tipo errado
>
> `dados -> 'nome' = 'Ana'` dá erro: do lado esquerdo há JSON. Use `->>`. E número precisa de conversão: `(dados ->> 'idade')::int > 18`.

> [!atencao] O documento inteiro é regravado
>
> Mudar um campo de um JSON de 1 MB grava 1 MB de novo. Contador que muda a cada segundo não deve morar dentro de um documento grande.
