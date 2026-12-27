> [!definicao]
>
> Um **teste automatizado** é um código que **usa o seu código** e confere se o resultado é o esperado. Ele roda sozinho, quantas vezes você quiser.

> [!analogia] A lista do piloto
>
> Antes de cada decolagem, o piloto confere combustível, flaps e portas, item por item, **mesmo tendo mil horas de voo**. A lista não existe porque ele é ruim. Ela existe porque um dia ele estará cansado. O teste é a sua lista antes de publicar.

```animacao
lista-do-piloto-react
```

## Os três ajudantes

| Peça | Papel |
| --- | --- |
| **Vitest** | Encontra os testes, roda e mostra o resultado |
| **jsdom** | Imita um navegador dentro do Node |
| **Testing Library** | Coloca o componente na tela e o usa como uma pessoa |

O **Jest** faz o mesmo papel do Vitest e aparece em muitos projetos antigos. A escrita é quase igual. Em um projeto com Vite, o Vitest aproveita a configuração que já existe.

## Preparar

```bash
npm install -D vitest jsdom @testing-library/react @testing-library/dom \
  @testing-library/user-event @testing-library/jest-dom
```

```ts vite.config.ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/preparar-testes.ts",
  },
});
```

```ts src/preparar-testes.ts
import "@testing-library/jest-dom/vitest"; // conferências como toBeVisible
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => cleanup()); // tira a tela de um teste antes do próximo
```

## O primeiro teste

```tsx src/Contador.tsx
import { useState } from "react";

export function Contador() {
  const [total, setTotal] = useState(0);
  return <button onClick={() => setTotal(total + 1)}>Cliques: {total}</button>;
}
```

```tsx src/Contador.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { Contador } from "./Contador";

test("soma um a cada clique", async () => {
  render(<Contador />); // 1. prepara

  await userEvent.click(screen.getByRole("button")); // 2. age

  expect(screen.getByRole("button")).toHaveTextContent("Cliques: 1"); // 3. confere
});
```

Os três passos se repetem em todo teste: **preparar, agir, conferir**.

```bash
npx vitest
```

```text
 ✓ src/Contador.test.tsx (1 test) 65ms

 Test Files  1 passed (1)
      Tests  1 passed (1)
```

O comando fica ligado e roda de novo a cada arquivo salvo. Para rodar uma vez só, como no servidor de integração, use `npx vitest run`.

## O que testar

Faça a pergunta: **se isto quebrar, a pessoa percebe?**

> [!sim] Teste
>
> “Ao enviar vazio, aparece a mensagem.” “Ao clicar em remover, o item some.” “Com erro na API, há um botão de tentar de novo.”

> [!nao] Não teste
>
> O nome do estado, quantas vezes renderizou, se o `useEffect` foi chamado, se a classe CSS é `btn-2`. Isso muda sem que nada tenha quebrado, e o teste grita à toa.

Um bom teste **sobrevive a uma reforma**. Você troca `useState` por `useReducer`, e ele continua passando, porque a tela faz o mesmo.

## Tire as contas da tela

Regra de negócio não precisa de componente. Em uma função comum, o teste fica minúsculo:

```ts src/frete.ts
export function frete(total: number) {
  return total >= 200 ? 0 : 25;
}
```

```ts src/frete.test.ts
import { expect, test } from "vitest";
import { frete } from "./frete";

test.each([
  [199.99, 25],
  [200, 0],
])("compra de R$ %s paga R$ %s de frete", (total, esperado) => {
  expect(frete(total)).toBe(esperado);
});
```

Repare nos valores: **em volta do limite**, onde os erros moram.

## Por onde começar em um projeto sem testes

1. O caminho que dá dinheiro: comprar, cadastrar, entrar.
2. O defeito que você acabou de consertar. Escreva o teste **antes** do conserto, e veja-o falhar.
3. As funções com contas e regras.

> [!atencao] Desconfie do teste que nunca falhou
>
> Quebre o código de propósito e veja se o teste percebe. Se ele continua verde com o botão apagado, não está conferindo nada. O exagero contrário também existe: 100% de cobertura diz que as linhas **rodaram**, e não que alguém conferiu o resultado.
