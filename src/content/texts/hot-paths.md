> [!definicao]
>
> **Hot path** é o trecho que roda **em toda requisição**, ou milhares de vezes dentro de uma. Um milissegundo ali vale mais do que um segundo em uma rotina que roda à noite.

> [!analogia] O pedágio
>
> Dez segundos a mais em uma cabine por onde passam 50 mil carros param a cidade. Dez minutos a mais na borracharia da esquina, ninguém nota.

## Os suspeitos em uma API Nest

Em uma rota que devolve listas, o banco costuma responder rápido, e a CPU vai embora **preparando** a resposta:

```animacao
resposta-que-pesa
```

Medi o mesmo trabalho com mil itens, na mesma máquina:

| Tarefa | Tempo | Comparação |
| --- | --- | --- |
| Montar a resposta com `class-transformer` | 2,5 ms | 40 vezes |
| Montar com um `map` | 0,06 ms | — |
| Validar a entrada com `class-validator` | 2,6 ms | 40 vezes |
| Validar com `zod` | 0,06 ms | — |

O seu número será outro. A **ordem de grandeza** é o que interessa: 2,5 ms de CPU por resposta limitam o processo a umas 400 por segundo, antes de qualquer outra coisa.

> [!atencao] Isso não é motivo para trocar tudo
>
> Em uma rota com **um** item, a diferença é de microssegundos. Meça com um [CPU profile](/conceitos/profiling-no-nestjs). Só mexa no que aparecer largo.

## Serialização

Do menor esforço para o maior:

### 1. Devolva menos

Pagine e selecione só as colunas que a tela usa. É o único ganho que também alivia o banco e a rede.

### 2. Troque o interceptor por uma função

Nas listas quentes, monte o objeto na mão. O contrato continua explícito, e nenhum campo novo vaza sem querer.

```ts order.presenter.ts
import type { Order } from './order.entity';

export interface OrderListItem {
  id: string;
  status: string;
  total: number;
}

// Escolher campo por campo também protege: o que não está aqui não sai
export const toListItem = (order: Order): OrderListItem => ({
  id: order.id,
  status: order.status,
  total: order.total,
});
```

```ts orders.controller.ts
import { Controller, Get } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './order.entity';
import { type OrderListItem, toListItem } from './order.presenter';

@Controller('orders')
export class OrdersController {
  constructor(@InjectRepository(Order) private readonly orders: Repository<Order>) {}

  @Get()
  async list(): Promise<OrderListItem[]> {
    const orders = await this.orders.find({
      select: { id: true, status: true, total: true }, // o banco também manda menos
      order: { id: 'DESC' },
      take: 50,
    });

    return orders.map(toListItem);
  }
}
```

## Validação

- **Limite o tamanho:** `@ArrayMaxSize(500)` impede que alguém mande 50 mil itens. É desempenho e segurança.
- **Valide uma vez, na entrada:** repetir a validação em cada camada só repete o custo.
- **Nas rotas quentes, use um schema:** um pipe com `zod` convive com os DTOs das outras rotas.

```ts import-items.dto.ts
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class ItemDto {
  @IsString()
  productId: string;

  @IsInt()
  @Min(1)
  quantity: number;
}

export class ImportItemsDto {
  @IsArray()
  @ArrayMaxSize(500, { message: 'Envie no máximo 500 itens por vez' })
  @ValidateNested({ each: true })
  @Type(() => ItemDto)
  items: ItemDto[];
}
```

O `@ArrayMaxSize` recusa a lista, mas a transformação já aconteceu. O limite de tamanho do corpo barra **antes**. Use os dois.

## Outros pontos quentes

- **Guard que consulta o banco:** roda em toda requisição. Guarde a permissão em cache por alguns segundos.
- **Provider com escopo de requisição:** é recriado a cada chamada, com tudo o que depende dele.
- **Log do objeto inteiro:** serializa de novo o que você acabou de serializar.
- **O adapter HTTP:** o Nest recomenda hoje o `@nestjs/platform-node`, mais leve que o Express. A troca só aparece em rotas muito leves. Se a rota consulta o banco, o ganho some.

## Erros comuns

### 1. Otimizar o que é bonito de otimizar

Trocar um `map` por um `for` economiza microssegundos. A consulta [N+1](/conceitos/performance-de-consultas-no-nestjs) ao lado custa 200 ms.

### 2. Medir com dez linhas

O problema aparece com mil. Teste com o volume de produção.

### 3. Tirar a validação para ganhar tempo

Troque por uma mais rápida, nunca por nenhuma.
