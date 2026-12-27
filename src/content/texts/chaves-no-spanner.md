> [!definicao]
>
> No Spanner, a **chave primária** não serve só para identificar. Ela define **onde** a linha é guardada, porque as fatias da tabela seguem a ordem das chaves.

> [!analogia] A fila do último guichê
>
> Um banco tem vinte guichês, divididos por **ordem de senha**. As senhas novas são sempre as maiores: caem todas no **último guichê**. Dezenove funcionários olham para o teto. Senha **sorteada** espalha as pessoas.

```animacao
ultimo-guiche
```

## Escolher a chave

| Chave | Resultado |
| --- | --- |
| Data e hora | **Ruim**: tudo no fim |
| 1, 2, 3, 4… | **Ruim**: tudo no fim |
| UUID versão 1 ou 7 | **Ruim**: começa pelo tempo |
| UUID versão **4** | Bom: sorteado |
| Sequência com **bits invertidos** | Bom: número curto e espalhado |
| Cliente, depois a data | Bom, se há muitos clientes |

```sql esquema.sql
CREATE TABLE Clientes (
  ClienteId STRING(36) DEFAULT (GENERATE_UUID()),
  Nome      STRING(200) NOT NULL,
) PRIMARY KEY (ClienteId);

-- os pedidos moram junto do cliente deles
CREATE TABLE Pedidos (
  ClienteId STRING(36) NOT NULL,
  PedidoId  STRING(36) DEFAULT (GENERATE_UUID()),
  CriadoEm  TIMESTAMP NOT NULL OPTIONS (allow_commit_timestamp = true),
  Total     NUMERIC NOT NULL,
) PRIMARY KEY (ClienteId, PedidoId),
  INTERLEAVE IN PARENT Clientes ON DELETE CASCADE;
```

## Tabelas intercaladas

`INTERLEAVE IN PARENT` guarda cada pedido **fisicamente ao lado** do cliente. Ler o cliente com os pedidos vira uma leitura de um lugar só, sem junção entre máquinas.

Use quando os filhos são quase sempre lidos com o pai. Evite quando um pai pode ter milhões de filhos.

## O índice também tem fila

Um índice em `CriadoEm` é outra tabela, ordenada por data. O problema volta. A saída é **espalhar** com uma primeira coluna calculada:

```sql indice.sql
ALTER TABLE Pedidos ADD COLUMN Balde INT64
  AS (ABS(MOD(FARM_FINGERPRINT(PedidoId), 16))) STORED;

CREATE INDEX PedidosPorData ON Pedidos (Balde, CriadoEm DESC);

-- a consulta pede os 16 baldes, e o banco junta
SELECT PedidoId, CriadoEm FROM Pedidos@{FORCE_INDEX=PedidosPorData}
WHERE Balde BETWEEN 0 AND 15
  AND CriadoEm > TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 HOUR)
ORDER BY CriadoEm DESC LIMIT 50;
```

> [!atencao] O teste nunca mostra
>
> Com cem gravações por segundo, qualquer chave funciona, porque tudo cabe em uma máquina. O problema aparece no dia do lançamento. O **Key Visualizer** mostra as faixas quentes em um mapa de calor: olhe **antes**, no teste de carga.

> [!sim] Aqueça antes do grande dia
>
> O Spanner divide as fatias conforme a carga aparece, e isso leva alguns minutos. Antes de um lançamento, suba a carga aos poucos ou crie os pontos de divisão com antecedência.

> [!dominio]
>
> Trocar a chave primária de uma tabela **não existe**: cria-se outra, copia-se tudo e muda-se a aplicação. É a decisão mais cara de desfazer neste banco. Gaste uma tarde nela, com as dez consultas mais comuns escritas em um papel ao lado.
