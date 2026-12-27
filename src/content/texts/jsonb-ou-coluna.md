> [!definicao]
>
> O PostgreSQL permite **misturar** colunas comuns e um documento JSONB na mesma tabela. A pergunta é o que vai em cada lugar.

> [!analogia] Formulário e espaço para observações
>
> A ficha do hospital tem campos fixos, **nome, alergia, tipo sanguíneo**, porque o médico precisa achá-los num segundo. E tem um espaço livre, “**observações**”. Alergia escrita no meio das observações pode custar uma vida.

```animacao
ficha-do-hospital
```

## A pergunta que decide

| Você vai… | Lugar |
| --- | --- |
| Filtrar ou ordenar sempre por isso | Coluna |
| Somar, tirar média | Coluna |
| Ligar com outra tabela | Coluna, com chave estrangeira |
| Exigir que exista ou que seja válido | Coluna |
| Guardar atributos que mudam por tipo de produto | JSONB |
| Guardar a resposta crua de outro sistema | JSONB |
| Guardar preferências da tela | JSONB |

## O modelo misto

```sql
CREATE TABLE anuncios (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titulo TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('carro', 'casa')),
  preco NUMERIC(12, 2) NOT NULL CHECK (preco > 0),
  detalhes JSONB NOT NULL DEFAULT '{}',
  CONSTRAINT detalhes_e_objeto CHECK (jsonb_typeof(detalhes) = 'object'),
  CONSTRAINT carro_tem_km CHECK (tipo <> 'carro' OR detalhes ? 'km')
);

INSERT INTO anuncios (titulo, tipo, preco, detalhes) VALUES
  ('Fusca 1978', 'carro', 18000, '{"km": 90000, "cor": "azul"}'),
  ('Casa com quintal', 'casa', 320000, '{"quartos": 3}');
```

Dá para cobrar um mínimo do documento:

```sql
INSERT INTO anuncios (titulo, tipo, preco, detalhes) VALUES ('Chevette', 'carro', 9000, '{"cor": "bege"}');
```

```text
ERROR: new row for relation "anuncios" violates check constraint "carro_tem_km"
DETAIL: Failing row contains (3, Chevette, carro, 9000.00, {"cor": "bege"}).
```

## Promover um campo

Seis meses depois, todo mundo filtra por `km`. Vira coluna:

```sql
ALTER TABLE anuncios ADD COLUMN km INTEGER;
UPDATE anuncios SET km = (detalhes ->> 'km')::int WHERE detalhes ? 'km';

SELECT titulo, km, detalhes FROM anuncios ORDER BY id;
```

| titulo | km | detalhes |
| --- | --- | --- |
| Fusca 1978 | 90000 | {"km": 90000, "cor": "azul"} |
| Casa com quintal | NULL | {"quartos": 3} |

O valor está nos dois lugares, de propósito. Troque o código para ler a coluna, troque a regra `carro_tem_km` e **só então** apague do JSON. É o caminho das [migrações sem parada](/conceitos/migracoes-sem-parada).

## O que você perde no JSONB

- **Tipo e obrigatoriedade.** `"km": "muitos"` entra sem reclamar.
- **Chave estrangeira.** Não existe.
- **Boas estimativas.** O banco não tem [estatísticas](/conceitos/estatisticas-do-planner) dos campos de dentro.
- **Espaço.** O nome do campo é gravado em **cada** linha.

> [!atencao] Tabela com id e dados
>
> Uma tabela de duas colunas, `id` e `dados JSONB`, para tudo: você está usando o PostgreSQL como banco de documentos, sem as facilidades de um. Se é isso mesmo que precisa, conheça o [MongoDB](/tecnologias/mongodb).
