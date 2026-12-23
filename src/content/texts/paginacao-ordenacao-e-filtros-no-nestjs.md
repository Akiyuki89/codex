> [!definicao]
>
> São os três controles de uma rota que devolve lista. **Paginação** diz quantos itens vêm, **ordenação** diz em que ordem e **filtro** diz quais.

> [!nao] Sem isso
>
> `GET /products` devolve a tabela inteira. Com 50 linhas, funciona. Com 2 milhões, derruba a API.

```text
GET /products?page=2&limit=20&sort=price&order=asc&category=livros
```

## Os dois jeitos de paginar

### Offset — pule N itens

O cliente pede a página 3, e o banco pula os 40 primeiros itens. É simples e permite ir direto para qualquer página.

### Cursor — continue daqui

O cliente manda uma referência ao último item que viu, e o banco continua a partir dele. Não pula nem repete itens.

---

| | Offset | Cursor |
| --- | --- | --- |
| **Ir para a página 7** | Sim | Não, só próxima |
| **Total de páginas** | Fácil de mostrar | Exige outra consulta |
| **Páginas distantes** | Ficam lentas | Continuam rápidas, com índice |
| **Itens novos chegando** | Pode repetir ou pular | Não afeta |
| **Bom para** | Painel e tabela administrativa | Feed, histórico, scroll infinito |

```animacao
paginacao
```

## Offset na prática

O DTO valida a query e, principalmente, **limita o que o cliente pode pedir**:

```ts list-products.dto.ts
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export const SORTABLE = ['createdAt', 'price', 'name'] as const;

export class ListProductsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  // Só aceita colunas desta lista
  @IsIn(SORTABLE)
  sort: (typeof SORTABLE)[number] = 'createdAt';

  @IsIn(['asc', 'desc'])
  order: 'asc' | 'desc' = 'desc';

  @IsOptional()
  @IsString()
  category?: string;
}
```

```ts products.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListProductsDto } from './list-products.dto';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(@InjectRepository(Product) private readonly products: Repository<Product>) {}

  async findAll({ page, limit, sort, order, category }: ListProductsDto) {
    const [data, total] = await this.products.findAndCount({
      where: category ? { category } : {},
      // O id desempata produtos com o mesmo preço ou a mesma data
      order: { [sort]: order, id: order },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }
}
```

```ts products.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { ListProductsDto } from './list-products.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll(@Query() query: ListProductsDto) {
    return this.productsService.findAll(query);
  }
}
```

A resposta traz os itens e o que o front-end precisa para desenhar a paginação:

```json
{
  "data": [{ "id": 21, "name": "Clean Code", "price": 90, "category": "livros" }],
  "meta": { "page": 2, "limit": 20, "total": 21, "totalPages": 2 }
}
```

> [!atencao] Precisa do `ValidationPipe` com `transform: true`
>
> É ele que converte `"2"` em `2` e aplica os valores padrão do DTO.

## Cursor na prática

A consulta não pula linhas: ela filtra a partir do último item visto.

```sql
SELECT id, name, created_at
FROM products
WHERE (created_at, id) < ($1, $2) -- data e id do último item visto
ORDER BY created_at DESC, id DESC
LIMIT 21; -- 20 da página + 1 para saber se há próxima
```

A API devolve o cursor pronto, e o cliente só o repassa na próxima chamada:

```json
{
  "data": [{ "id": 21, "name": "Clean Code" }],
  "meta": { "nextCursor": "eyJpZCI6MjF9", "hasMore": true }
}
```

> [!sim] Crie o índice da ordenação
>
> Com um índice em `(created_at, id)`, o banco vai direto ao ponto, na primeira página ou na milésima.

## Erros comuns

### 1. Não limitar o `limit`

Alguém pede `limit=1000000`, e a paginação não protege mais nada. O `@Max(100)` resolve.

### 2. Passar o `sort` direto para o SQL

Nome de coluna não pode ser parâmetro da consulta. Concatenado, vira SQL injection. Use sempre uma lista de colunas permitidas.

### 3. Ordenar sem desempate

Com dois itens de mesmo preço, a ordem entre eles pode mudar de uma página para outra. Inclua o `id` no fim.

### 4. Filtrar no código

Buscar tudo e usar `.filter()` traz a tabela inteira para a memória. Filtre no banco.

## Qual escolher?

Comece por **offset**, que atende à maioria das telas. Vá para **cursor** quando a lista for enorme, crescer o tempo todo ou alimentar um scroll infinito.
