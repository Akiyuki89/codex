> [!definicao]
>
> Uma **lista dinâmica** é a parte do formulário em que a pessoa **inclui e remove linhas**: telefones, convidados, itens de um pedido.

> [!analogia] O crachá da festa
>
> Na fila de convidados, chamar por “o terceiro da fila” dá confusão: alguém sai, e o terceiro passa a ser outro. Com **um crachá com nome**, você sabe quem é quem em qualquer posição. Cada linha do formulário precisa do seu crachá.

```animacao
cracha-na-fila-react
```

## O exemplo

A biblioteca é o [React Hook Form](/conceitos/react-hook-form), e a validação é do Zod:

```ts convite.ts
import { z } from "zod";

export const conviteSchema = z.object({
  convidados: z
    .array(z.object({ nome: z.string().trim().min(1, "Escreva o nome.") }))
    .min(1, "Convide pelo menos uma pessoa.")
    .max(5, "No máximo cinco pessoas."),
});

export type Convite = z.infer<typeof conviteSchema>;
```

```tsx Convidados.tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { conviteSchema, type Convite } from "./convite";

export function Convidados({ aoSalvar }: { aoSalvar: (dados: Convite) => void }) {
  const { control, register, handleSubmit, formState: { errors } } = useForm<Convite>({
    resolver: zodResolver(conviteSchema),
    defaultValues: { convidados: [{ nome: "" }] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "convidados" });

  return (
    <form onSubmit={handleSubmit((dados) => aoSalvar(dados))} noValidate>
      {fields.map((field, indice) => (
        <div key={field.id}>
          <label>
            Convidado {indice + 1}
            <input {...register(`convidados.${indice}.nome`)} />
          </label>
          <button type="button" onClick={() => remove(indice)}>
            Remover convidado {indice + 1}
          </button>
          <p role="alert">{errors.convidados?.[indice]?.nome?.message}</p>
        </div>
      ))}

      <button type="button" onClick={() => append({ nome: "" })}>
        Incluir pessoa
      </button>
      <p role="alert">{errors.convidados?.root?.message ?? errors.convidados?.message}</p>
      <button>Salvar</button>
    </form>
  );
}
```

O que sai no `aoSalvar` já é uma lista:

```json
{ "convidados": [{ "nome": "Ana" }, { "nome": "Bia" }] }
```

## O índice serve para uma coisa e não para outra

| Uso | Índice | `field.id` |
| --- | --- | --- |
| Nome do campo, `convidados.0.nome` | **Sim** | Não |
| Mostrar “Convidado 1” | **Sim** | Não |
| A `key` da linha | Não | **Sim** |

O `field.id` é gerado pelo `useFieldArray` e acompanha a linha em qualquer posição. É o crachá. Com `key={indice}`, ao remover a primeira linha, o React tira a **última** do HTML, e o texto e o foco ficam na linha errada. O motivo está em [listas e chaves](/conceitos/listas-e-chaves).

## O que mais ele faz

- **`append`** põe no fim, e **`prepend`**, no começo. Os dois já levam o foco para o campo novo.
- **`insert(2, valor)`** põe no meio.
- **`move(0, 2)`** e **`swap(0, 1)`** mudam a ordem.
- **`replace([])`** troca a lista toda.

Passe sempre a linha **completa**, com todos os campos: `append({ nome: "" })`, e não `append({})`.

## Acessibilidade em duas linhas

Três botões chamados “Remover” são iguais para quem ouve a tela. Diga o que cada um remove, como no exemplo. E quando uma linha sai, o foco pode se perder: leve-o para o botão de incluir ou para a linha vizinha.

## Sem biblioteca

Para uma lista pequena, um estado com ids resolve:

```tsx Telefones.tsx
import { useState } from "react";

const novaLinha = () => ({ id: crypto.randomUUID(), numero: "" });

export function Telefones() {
  const [linhas, setLinhas] = useState(() => [novaLinha()]);

  return (
    <>
      {linhas.map((linha, indice) => (
        <div key={linha.id}>
          <input name="telefone" aria-label={`Telefone ${indice + 1}`} />
          <button
            type="button"
            onClick={() => setLinhas((l) => l.filter((x) => x.id !== linha.id))}
          >
            Remover telefone {indice + 1}
          </button>
        </div>
      ))}
      <button type="button" onClick={() => setLinhas((l) => [...l, novaLinha()])}>
        Incluir telefone
      </button>
    </>
  );
}
```

Todos os campos têm o mesmo `name`. No envio, `dados.getAll("telefone")` devolve a lista.

> [!nao] Esquecer o type="button"
>
> Um `<button>` dentro de um formulário **envia o formulário** por padrão. “Incluir pessoa” sem o `type` salva tudo antes da hora.

> [!atencao] Limite dos dois lados
>
> O máximo de cinco no Zod protege a tela. O servidor precisa do mesmo limite: quem fala direto com a sua API pode mandar cem mil linhas.
