> [!definicao]
>
> Um **input** agrupa os dados que entram. A validação acontece em **três camadas**, e o GraphQL só cuida da primeira.

> [!analogia] A portaria
>
> O **porteiro** vê se você tem crachá (o tipo). A **recepção** vê se ele está preenchido direito (o formato). Só o **setor** sabe se você pode entrar naquela sala hoje (a regra).

## As três camadas

| Camada | Pergunta | Quem confere |
| --- | --- | --- |
| **Tipo** | É texto? Veio o obrigatório? | O GraphQL, sozinho |
| **Formato** (sintática) | Parece um e-mail? Tem 3 letras? | Zod, class-validator, [scalar](/conceitos/scalars-personalizados) |
| **Regra** (semântica) | O e-mail já existe? Há estoque? | O serviço, com o banco |

```ts criar-usuario.ts
import { GraphQLError } from "graphql";
import { z } from "zod";

const CriarUsuario = z.object({
  nome: z.string().trim().min(3).max(80),
  email: z.email(),
});

export function validar(dados: unknown) {
  const resultado = CriarUsuario.safeParse(dados);
  if (resultado.success) return resultado.data;

  throw new GraphQLError("Dados inválidos", {
    extensions: {
      code: "BAD_USER_INPUT",
      campos: z.flattenError(resultado.error).fieldErrors,
    },
  });
}
```

## Um input por mutation

```graphql
type Mutation {
  criarUsuario(dados: CriarUsuarioInput!): Usuario!
  atualizarUsuario(id: ID!, dados: AtualizarUsuarioInput!): Usuario!
}
```

Reaproveitar o mesmo input para criar e atualizar parece economia, mas um exige campos que o outro não pode exigir.

## Ausente não é nulo

| O cliente manda | Quer dizer |
| --- | --- |
| `{ nome: "Ana" }` | Mude só o nome |
| `{ nome: "Ana", telefone: null }` | Mude o nome e **apague** o telefone |

Confira com `"telefone" in dados`, e não com `dados.telefone ?? antigo`, que ignora o pedido de apagar.

> [!nao] Gravar o input inteiro
>
> `banco.usuario.update({ data: dados })` grava **o que vier**. Se amanhã alguém colocar `papel` no input, qualquer pessoa vira administradora. Isso se chama *mass assignment*. Escolha os campos um a um.
