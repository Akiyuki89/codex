> [!definicao]
>
> O **catálogo** é a parte mais lida da loja. Ele fica rápido com três camadas: o CloudFront guarda as imagens, o Valkey guarda as listas, e o Aurora responde o resto com o índice certo.

> [!analogia] O marcador de página
>
> Para achar a página 500 de um livro sem numeração, você conta 499 folhas. Com um **marcador**, abre direto. A vitrine que "pula 12 mil produtos" conta folhas toda vez. A que diz "continue depois deste" usa o marcador.

```animacao
marcador-de-pagina-aws
```

## A tabela e os índices

```sql sql/001-loja.sql, produtos
CREATE TABLE produtos (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text NOT NULL,
  categoria text NOT NULL,
  preco_centavos int NOT NULL CHECK (preco_centavos > 0),
  ativo boolean NOT NULL DEFAULT true,
  busca tsvector GENERATED ALWAYS AS (to_tsvector('portuguese', nome || ' ' || categoria)) STORED
);
CREATE INDEX produtos_busca ON produtos USING gin (busca);
CREATE INDEX produtos_vitrine ON produtos (categoria, preco_centavos, id) WHERE ativo;
```

O segundo índice tem a categoria, depois o preço, depois o número: **a mesma ordem da tela**. O banco lê 24 linhas seguidas e para. O `WHERE ativo` deixa de fora os produtos desligados, e o índice fica menor.

## Pular ou continuar

As duas consultas trazem a mesma página, com 200 mil produtos:

```text O trabalho do banco
pular 12.000 (OFFSET)          12024 linhas lidas   12094 blocos
continuar de onde parou           24 linhas lidas      27 blocos
```

Com o `OFFSET`, a página 2 é rápida e a 500 é lenta. Continuando, todas custam igual. Robôs de busca adoram a página 500.

```js api/catalogo.js
// a vitrine: da mais barata para a mais cara, 24 por vez, a partir de onde a pessoa parou
export function vitrine(categoria, depois = { preco: 0, id: 0 }) {
  return comCache(`vitrine:${categoria}:${depois.preco}:${depois.id}`, 60, async () =>
    (await leitor.query(
      `SELECT id, nome, preco_centavos FROM produtos
       WHERE ativo AND categoria = $1 AND (preco_centavos, id) > ($2, $3)
       ORDER BY preco_centavos, id LIMIT 24`, [categoria, depois.preco, depois.id])).rows);
}
```

## Uma busca que entende português

O PostgreSQL reduz as palavras ao radical:

```text "Cestas de mangas maduras" e a pergunta "cesta com manga"
'cest':1 'madur':4 'mang':3
'cest' & 'mang'
```

Plural e singular se encontram, e "de" e "com" somem. Procurar um nome raro nos 200 mil:

```text O trabalho do banco
procurar letra por letra           0 linhas lidas    3218 blocos
busca com índice                   1 linhas lidas      12 blocos
```

Isso cobre uma loja pequena ou média. Quando pedirem correção de digitação, sinônimos e filtros com contagem, entra o [OpenSearch](/conceitos/busca-em-texto-no-opensearch-service), com outro servidor para pagar e dados para manter em dia.

## Aurora: escrever em um, ler no outro

```hcl infra/aurora.tf
resource "aws_rds_cluster" "loja" {
  cluster_identifier          = "loja"
  engine                      = "aurora-postgresql"
  engine_version              = "17"
  database_name               = "loja"
  master_username             = "dona"
  manage_master_user_password = true
  storage_encrypted           = true
  backup_retention_period     = 14
  deletion_protection         = true
  final_snapshot_identifier   = "loja-final"
  db_subnet_group_name        = aws_db_subnet_group.loja.name
  vpc_security_group_ids      = [var.porta_do_banco]
  serverlessv2_scaling_configuration {
    min_capacity = 1
    max_capacity = 32
  }
}

# a primeira escreve; a segunda lê e assume se a primeira cair
resource "aws_rds_cluster_instance" "loja" {
  count                        = 2
  identifier                   = "loja-${count.index}"
  cluster_identifier           = aws_rds_cluster.loja.id
  engine                       = aws_rds_cluster.loja.engine
  engine_version               = aws_rds_cluster.loja.engine_version
  instance_class               = "db.serverless"
  promotion_tier               = count.index
  performance_insights_enabled = true
}
```

O cluster entrega dois endereços: o de **escrita** aponta sempre para quem escreve, e o de **leitura** para as cópias. Se a principal cair, a segunda assume, e os endereços continuam os mesmos.

Os números de capacidade são **ACU**, com cerca de 2 GB de memória cada. Entre 1 e 32, o banco cresce na promoção e encolhe de madrugada.

## Quando a cópia não serve

A cópia fica alguns milissegundos atrás. Para mostrar a vitrine, tanto faz. Para **fechar o pedido**, não:

```js api/catalogo.js, o preço que vale
// o preço que vale é lido no escritor, na hora de fechar: a cópia pode estar atrasada
export async function precoValido(id) {
  const { rows } = await escritor.query("SELECT preco_centavos FROM produtos WHERE id = $1 AND ativo", [id]);
  return rows[0]?.preco_centavos;
}
```

Regra para levar: **mostrar** pode vir do cache ou da cópia. **Cobrar** e **baixar estoque** só no escritor.

## Imagens

São o maior peso da página. Ficam no S3, com o CloudFront na frente, em AVIF ou WebP e em três larguras. Nome com código do conteúdo, e cache de um ano. Nenhuma imagem passa pela API.

A seguir, [carrinho e estoque](/conceitos/loja-na-aws-carrinho-estoque-e-reserva).

> [!atencao] Guardar busca livre sem limite
>
> Cada texto digitado vira uma chave no cache. Um robô digitando palavras aleatórias enche a memória e expulsa o que era útil. O código corta o texto em 60 letras e guarda por um minuto. Vigie também o número de chaves.
