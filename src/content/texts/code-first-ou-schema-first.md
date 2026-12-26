> [!definicao]
>
> Os dois caminhos chegam ao mesmo lugar: um **schema** e o código que o atende. Muda **qual dos dois você escreve à mão**.

> [!analogia] Planta ou maquete
>
> No **schema-first**, você desenha a planta e depois constrói. No **code-first**, constrói com peças que **desenham a planta** sozinhas.

## Lado a lado

```graphql livro.graphql
type Livro {
  id: ID!
  titulo: String!
  paginas: Int
}
```

```ts livro.ts
import { Field, ID, Int, ObjectType } from "@nestjs/graphql";

@ObjectType()
export class Livro {
  @Field(() => ID)
  id: string;

  @Field()
  titulo: string;

  @Field(() => Int, { nullable: true })
  paginas?: number;
}
```

| | Schema-first | Code-first |
| --- | --- | --- |
| Você escreve | `.graphql` | Classes ou funções |
| É gerado | Os tipos do TypeScript | O `.graphql` |
| Bom para | Front e back combinarem antes | Time de TypeScript, mudanças rápidas |
| Risco | Esquecer de gerar os tipos | Mudar o contrato **sem perceber** |
| Ferramentas | GraphQL Code Generator | NestJS, Pothos |

> [!sim] O schema vai para o Git
>
> No code-first também. Assim, a mudança no contrato aparece na **revisão** do pull request, e não na tela quebrada de alguém.

> [!atencao] Não misture
>
> Metade em `.graphql` e metade em classes deixa duas verdades. Escolha uma por projeto.
