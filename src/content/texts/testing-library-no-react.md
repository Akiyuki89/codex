> [!definicao]
>
> A **Testing Library** coloca o componente na tela e oferece formas de **encontrar** e **usar** o que está nela, do jeito que uma pessoa faria.

> [!analogia] O cliente oculto
>
> A rede de lojas contrata alguém para comprar como um cliente qualquer. Ele entra pela porta, procura a placa “Caixa” e paga. Ele não entra no estoque nem lê o contrato do vendedor. Se a placa sumir, ele **não acha o caixa**, e isso já é um resultado importante.

```animacao
cliente-oculto-react
```

## Encontrar

O teste procura pelo que a pessoa percebe. Nesta ordem de preferência:

| Busca | Acha por | Exemplo |
| --- | --- | --- |
| **`getByRole`** | Papel e nome | `getByRole("button", { name: "Salvar" })` |
| `getByLabelText` | Rótulo do campo | `getByLabelText("E-mail")` |
| `getByText` | Texto comum | `getByText("Pedido enviado")` |
| `getByTestId` | Um código só para teste | Último recurso |

Os papéis mais usados são `button`, `link`, `heading`, `textbox`, `checkbox`, `combobox` (o `<select>`), `list`, `listitem`, `dialog` e `alert`. Eles vêm do próprio HTML: um `<button>` já tem o papel `button`.

## get, query ou find?

| Começa com | Se não achar | Quando usar |
| --- | --- | --- |
| `getBy` | Erro na hora | Deve estar na tela **agora** |
| `queryBy` | Devolve `null` | Conferir que **não** está |
| `findBy` | Espera até 1 segundo | Vai **aparecer daqui a pouco** |

Para vários itens, use o plural: `getAllByRole("listitem")`.

## Um exemplo completo

```tsx Tarefas.tsx
import { useState } from "react";

export function Tarefas({ salvar }: { salvar: (texto: string) => Promise<void> }) {
  const [tarefas, setTarefas] = useState<string[]>([]);

  async function adicionar(dados: FormData) {
    const texto = String(dados.get("texto"));
    await salvar(texto);
    setTarefas((atuais) => [...atuais, texto]);
  }

  return (
    <>
      <form action={adicionar}>
        <label htmlFor="texto">Nova tarefa</label>
        <input id="texto" name="texto" />
        <button>Adicionar</button>
      </form>
      {tarefas.length === 0 && <p>Nada por aqui.</p>}
      <ul>{tarefas.map((tarefa) => <li key={tarefa}>{tarefa}</li>)}</ul>
    </>
  );
}
```

```tsx Tarefas.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Tarefas } from "./Tarefas";

test("adiciona uma tarefa", async () => {
  const pessoa = userEvent.setup();
  const salvar = vi.fn(async () => {});
  render(<Tarefas salvar={salvar} />);

  await pessoa.type(screen.getByLabelText("Nova tarefa"), "Regar as plantas");
  await pessoa.click(screen.getByRole("button", { name: "Adicionar" }));

  expect(await screen.findByRole("listitem")).toHaveTextContent("Regar as plantas");
  expect(screen.queryByText("Nada por aqui.")).not.toBeInTheDocument();
  expect(salvar).toHaveBeenCalledWith("Regar as plantas");
});
```

- **`vi.fn`** cria uma função de mentira que anota como foi chamada.
- **`findByRole`** espera, porque o item só entra depois do `await salvar`.
- **`queryByText`** confere a ausência. Com `getByText`, o teste pararia com erro antes de conferir.

## user-event ou fireEvent?

O `fireEvent.click` dispara **um** evento. O `userEvent.click` faz o que o mouse faz: passa por cima, aperta, dá foco, solta e clica. E ele **não clica** em um botão desligado. Prefira sempre o `userEvent`, com `await`.

## Quando não achar

O erro já mostra o HTML inteiro e os papéis que existem. Se precisar de mais:

```ts No meio do teste
screen.debug(); // imprime a tela
screen.logTestingPlaygroundURL(); // um link que sugere a melhor busca
```

> [!nao] Procurar por classe ou id
>
> `container.querySelector(".btn-primary")` quebra quando alguém troca o CSS e continua passando quando o botão perde o texto. Está testando a etiqueta do estoque.

## O aviso do act

```text
An update to Tarefas inside a test was not wrapped in act(...)
```

Ele quer dizer: “algo mudou na tela **depois** que o seu teste parou de olhar”. Quase sempre, faltou um `await` ou um `findBy` para esperar o resultado. Não embrulhe o código em `act` só para calar o aviso.

> [!atencao] O teste que também confere a acessibilidade
>
> Se `getByRole("button", { name: "Fechar" })` não encontra o seu X, é porque ele não tem nome: o leitor de tela anuncia só “botão”. Em vez de trocar a busca por um `data-testid`, ponha o `aria-label`. Você conserta o teste **e** a tela.
