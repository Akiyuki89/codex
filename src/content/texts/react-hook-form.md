## O que é?

> [!definicao]
>
> O **React Hook Form** é uma biblioteca que cuida dos valores, da validação e dos erros de um formulário, quase sem renderizar enquanto a pessoa digita.

```bash
npm install react-hook-form
```

## Exemplo

```tsx
import { useForm } from "react-hook-form";

type Campos = { nome: string; email: string };

export function Cadastro() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Campos>({ defaultValues: { nome: "", email: "" } });

  async function aoEnviar(dados: Campos) {
    await criarConta(dados);
    reset();
  }

  return (
    <form onSubmit={handleSubmit(aoEnviar)} noValidate>
      <label htmlFor="nome">Nome</label>
      <input
        id="nome"
        aria-invalid={Boolean(errors.nome)}
        aria-describedby="erro-nome"
        {...register("nome", {
          required: "Informe o nome.",
          minLength: { value: 2, message: "Use pelo menos 2 letras." },
        })}
      />
      <p id="erro-nome" role="alert">{errors.nome?.message}</p>

      <label htmlFor="email">E-mail</label>
      <input id="email" type="email" {...register("email")} />

      <button disabled={isSubmitting}>
        {isSubmitting ? "Enviando…" : "Cadastrar"}
      </button>
    </form>
  );
}
```

- **`register`** liga o campo ao formulário: devolve `name`, `ref`, `onChange` e `onBlur`.
- **`handleSubmit`** valida e só chama a sua função se tudo estiver certo.
- **`errors`** traz a mensagem de cada campo.
- **`isSubmitting`** fica `true` até a sua função assíncrona terminar.

Se houver erro, o foco vai sozinho para o primeiro campo com problema.

## Por que ele é rápido?

Os campos são **não controlados**: o valor fica no navegador, e a biblioteca o lê pela ref. O componente só renderiza quando algo que você usa do `formState` muda.

> [!nao] value e onChange junto com register
>
> O `register` já cuida do campo. Adicionar um `useState` por cima cria dois donos para o mesmo valor.

## Reagir a um campo

```tsx
const entrega = useWatch({ control, name: "entrega" });

{entrega === "correio" && (
  <input {...register("cep")} aria-label="CEP" />
)}
```

O `control` também sai do `useForm`.

## Componentes prontos

Um componente que não expõe um `<input>`, como o select de uma biblioteca, usa o `Controller`:

```tsx
<Controller
  name="cidade"
  control={control}
  render={({ field }) => <SelectBonito {...field} opcoes={cidades} />}
/>
```

## Vale a pena?

> [!sim] Sim
>
> Muitos campos, regras de validação, listas que crescem ou etapas.

> [!nao] Não
>
> Um campo de busca ou um login. A `action` do React 19 ou o `useState` resolvem com menos.
