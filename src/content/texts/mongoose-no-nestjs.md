> [!definicao]
>
> O **Mongoose** coloca regras em cima do MongoDB. O banco aceita qualquer documento; o Mongoose garante que os seus tenham o formato certo.

| Peça | O que é |
| --- | --- |
| **Schema** | As regras: campos, tipos, valores padrão e índices |
| **Model** | A ferramenta que consulta e grava na coleção |
| **Document** | Um registro carregado, com métodos como `save()` |

```bash
npm i @nestjs/mongoose mongoose
```

## Schema

```ts product.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ _id: false })
export class Review {
  @Prop({ required: true })
  author: string;

  @Prop({ required: true, min: 1, max: 5 })
  rating: number;
}

const ReviewSchema = SchemaFactory.createForClass(Review);

@Schema({ timestamps: true }) // cria createdAt e updatedAt
export class Product {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true })
  sku: string;

  @Prop({ required: true, min: 0 })
  cents: number;

  // Em array, informe o tipo: o TypeScript não guarda essa informação
  @Prop({ type: [String], default: [] })
  tags: string[];

  // Documentos embutidos
  @Prop({ type: [ReviewSchema], default: [] })
  reviews: Review[];
}

export const ProductSchema = SchemaFactory.createForClass(Product);

ProductSchema.index({ tags: 1, createdAt: -1 });
```

> [!sim] Embutir ou referenciar?
>
> **Embuta** o que é lido junto e tem tamanho limitado, como o endereço do pedido. **Referencie** o que cresce sem parar ou vive sozinho, como os pedidos de um cliente.

## Model

```ts products.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from './product.schema';
import { ProductsService } from './products.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }])],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
```

```ts products.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product } from './product.schema';

@Injectable()
export class ProductsService {
  constructor(@InjectModel(Product.name) private readonly products: Model<Product>) {}

  create(data: Pick<Product, 'name' | 'sku' | 'cents'>) {
    return this.products.create(data);
  }

  // Leitura: só os campos necessários, sem o peso do Document
  findByTag(tag: string) {
    return this.products
      .find({ tags: tag })
      .select('name cents')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
  }

  // Uma operação só: não há risco de perder a mudança de outra pessoa
  addTag(sku: string, tag: string) {
    return this.products.findOneAndUpdate(
      { sku },
      { $addToSet: { tags: tag } },
      { returnDocument: 'after', runValidators: true },
    );
  }
}
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsModule } from './products.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGO_URL'),
        waitForModelInit: true, // só sobe depois de criar os índices
      }),
    }),
    ProductsModule,
  ],
})
export class AppModule {}
```

## `lean()` — leitura leve

Por padrão, cada resultado vira um `Document`, com controle de mudanças, validação e métodos. O `lean()` pula isso e devolve um objeto comum.

> [!sim] Use quando
>
> - A rota só lê e devolve JSON.
> - A lista é grande.

> [!nao] Não use quando
>
> - Você vai chamar `save()`.
> - Depende de virtuals, como o `id` em texto. Com `lean()`, só existe o `_id`.

## Discriminators — vários formatos, uma coleção

Servem quando os documentos têm uma base em comum, mas cada tipo tem os seus campos. Todos ficam na mesma coleção, e um campo diz o tipo de cada um.

```ts payment.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ discriminatorKey: 'kind' })
export class Payment {
  kind: string;

  @Prop({ required: true })
  cents: number;
}

@Schema()
export class PixPayment extends Payment {
  @Prop({ required: true })
  pixKey: string;
}

@Schema()
export class CardPayment extends Payment {
  @Prop({ required: true })
  lastDigits: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
export const PixPaymentSchema = SchemaFactory.createForClass(PixPayment);
export const CardPaymentSchema = SchemaFactory.createForClass(CardPayment);
```

```ts payments.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  CardPayment,
  CardPaymentSchema,
  Payment,
  PaymentSchema,
  PixPayment,
  PixPaymentSchema,
} from './payment.schema';
import { PaymentsService } from './payments.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Payment.name,
        schema: PaymentSchema,
        discriminators: [
          { name: PixPayment.name, schema: PixPaymentSchema },
          { name: CardPayment.name, schema: CardPaymentSchema },
        ],
      },
    ]),
  ],
  providers: [PaymentsService],
})
export class PaymentsModule {}
```

Agora `paymentModel.find()` traz todos, e `pixPaymentModel.find()` traz só os de Pix. Criar um Pix sem `pixKey` dá erro de validação.

## Erros comuns

### 1. Ler, mudar e salvar

Duas pessoas ao mesmo tempo podem se atropelar. Prefira uma operação só, com `$inc`, `$push` ou `$addToSet`.

### 2. Esquecer o `runValidators`

Nos métodos de update, as validações do schema não rodam sozinhas.

### 3. Achar que `unique` é validação

Ele só cria um índice. O erro de repetido vem do banco, com o código `11000`.

### 4. Usar `populate` como se fosse JOIN

São consultas extras. Se você precisa dele em toda leitura, talvez o dado devesse estar embutido.

## E transações?

Gravar **um** documento já é atômico, inclusive com os embutidos. Para vários documentos, o MongoDB tem transações, mas exige um replica set. Se você precisa delas o tempo todo, repense o modelo ou considere um banco relacional.
