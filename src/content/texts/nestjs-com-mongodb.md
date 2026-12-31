> [!definicao]
>
> O pacote **`@nestjs/mongoose`** integra o [Mongoose](/conceitos/mongoose-esquema-e-modelo) ao NestJS: conexão, esquemas e modelos entram na injeção de dependências.

> [!analogia] Cozinha de hotel
>
> O cozinheiro não sai para comprar panela. Ele **pede**, e a panela certa aparece na bancada. Quem cuida do depósito é outro. Se amanhã a panela mudar de marca, a receita é a mesma.

```animacao
cozinha-de-hotel-mongodb
```

## Instalar

```bash instalar
npm install @nestjs/mongoose mongoose
```

## A ficha como classe

```ts produto.schema.ts
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import type { HydratedDocument } from "mongoose";

@Schema({ timestamps: true })
export class Produto {
  @Prop({ required: true, trim: true })
  nome: string;

  @Prop({ required: true, min: 0 })
  preco: number;

  @Prop({ type: [String], default: [] })
  tags: string[];
}

export type ProdutoDocument = HydratedDocument<Produto>;
export const ProdutoSchema = SchemaFactory.createForClass(Produto);
ProdutoSchema.index({ tags: 1, preco: 1 });
```

## O serviço

```ts produtos.service.ts
import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Produto } from "./produto.schema.js";

@Injectable()
export class ProdutosService {
  constructor(@InjectModel(Produto.name) private readonly produtos: Model<Produto>) {}

  criar(dados: { nome: string; preco: number; tags?: string[] }) {
    return this.produtos.create(dados);
  }

  baratos(ate: number) {
    return this.produtos.find({ preco: { $lte: ate } }).select("nome preco -_id").sort({ preco: 1 }).lean().exec();
  }

  async umPorNome(nome: string) {
    const produto = await this.produtos.findOne({ nome }).lean().exec();
    if (!produto) throw new NotFoundException(`não há ${nome}`);
    return produto;
  }
}
```

## Os módulos

```ts app.module.ts
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Produto, ProdutoSchema } from "./produto.schema.js";
import { ProdutosService } from "./produtos.service.js";

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: () => ({ uri: process.env.MONGODB_URI, serverSelectionTimeoutMS: 5000 }),
    }),
    MongooseModule.forFeature([{ name: Produto.name, schema: ProdutoSchema }]),
  ],
  providers: [ProdutosService],
})
export class AppModule {}
```

Em um sistema de verdade, o `forRootAsync` fica no módulo principal, e cada assunto tem o seu `forFeature`.

## Usar

```ts main.ts
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { ProdutosService } from "./produtos.service.js";

const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
const produtos = app.get(ProdutosService);
await produtos.criar({ nome: "Caneca", preco: 30 });
await produtos.criar({ nome: "TV", preco: 2100 });
console.log(await produtos.baratos(100));
await produtos.umPorNome("Boné").catch((e) => console.log(e.getStatus(), e.message));
await app.close();
```

```bash
npx tsc && node dist/main.js
```

```text saída
[ { nome: 'Caneca', preco: 30 } ]
404 não há Boné
```

O `NotFoundException` vira uma resposta 404 sozinho, quando há um controlador na frente.

## Fechar direito

`app.enableShutdownHooks()` faz o Nest fechar as conexões quando o servidor recebe a ordem de parar. Sem isso, as conexões ficam penduradas a cada publicação.

> [!nao] "Nest can't resolve dependencies of the ProdutosService (?)"
>
> Falta o `forFeature` no módulo **onde o serviço está**, ou o nome usado no `@InjectModel` é outro. Use sempre `Produto.name`, e não um texto.

> [!atencao] Validação é em dois lugares
>
> O DTO, com `class-validator`, confere o que chega pela API e dá a mensagem boa. O esquema confere o que vai para o banco. Um não substitui o outro.
