> [!definicao]
>
> No Next.js, a propriedade `action` do `<form>` aceita uma **função** do servidor. Quando a pessoa envia, a função recebe um **FormData**: um pacote com o valor de cada campo.

> [!analogia] Ficha de matrícula
>
> Na secretaria da escola, você preenche uma ficha. Cada linha tem uma **etiqueta impressa**: nome, série, turno. A secretária não olha a ordem das linhas, ela procura pela etiqueta. Linha sem etiqueta não entra no sistema. E antes de entregar a ficha a você, ela já **carimbou** o número da escola. Você não preencheu, mas ele vai junto.

```animacao
ficha-de-matricula-nextjs
```

## Ler os campos

O `name` é a etiqueta. Cada tipo de campo se lê de um jeito:

```tsx app/reserva/page.tsx
import { reservar } from "./actions";

export default function Page() {
  return (
    <form action={reservar}>
      <input name="nome" aria-label="Nome" />
      <input name="pessoas" type="number" defaultValue={2} aria-label="Pessoas" />
      <label><input name="varanda" type="checkbox" /> Varanda</label>
      <label><input name="restricao" type="checkbox" value="gluten" /> Glúten</label>
      <label><input name="restricao" type="checkbox" value="leite" /> Leite</label>
      <button>Reservar</button>
    </form>
  );
}
```

```ts app/reserva/actions.ts
"use server";

export async function reservar(formData: FormData) {
  const reserva = {
    nome: String(formData.get("nome")),
    pessoas: Number(formData.get("pessoas")),
    varanda: formData.get("varanda") === "on",
    restricoes: formData.getAll("restricao"),
  };
  console.log(reserva);
}
```

Uma reserva para quatro, com a varanda e as duas restrições marcadas, aparece assim no terminal do servidor:

```text
{
  nome: 'Ana',
  pessoas: 4,
  varanda: true,
  restricoes: [ 'gluten', 'leite' ]
}
```

| Campo | Como chega |
| --- | --- |
| Texto, data, número | Sempre texto. Converta com `Number` |
| `checkbox` marcado | `"on"`, ou o `value` que você deu |
| `checkbox` desmarcado | Não chega: `get` devolve `null` |
| Vários com o mesmo `name` | Use `getAll` |

## Mandar um dado que não está na tela

Uma lista tem um botão “Cancelar” por linha. Qual pedido cancelar? Use o `bind`, que **prende** um valor na função antes de entregá-la:

```tsx app/pedidos/page.tsx
import { cancelar } from "./actions";

const pedidos = [
  { id: 7, prato: "Moqueca" },
  { id: 8, prato: "Tapioca" },
];

export default function Page() {
  return (
    <ul>
      {pedidos.map((pedido) => (
        <li key={pedido.id}>
          {pedido.prato}
          <form action={cancelar.bind(null, pedido.id)}>
            <button aria-label={`Cancelar ${pedido.prato}`}>Cancelar</button>
          </form>
        </li>
      ))}
    </ul>
  );
}
```

```ts app/pedidos/actions.ts
"use server";

export async function cancelar(id: number, formData: FormData) {
  console.log("cancelar o pedido", id, typeof id);
}
```

Clicando no segundo:

```text
cancelar o pedido 8 number
```

O valor preso vem **primeiro**, e o `FormData` por último. O número continuou número.

> [!atencao] bind não é proteção
>
> O `bind` não esconde nem protege o valor. Uma pessoa mal-intencionada troca o 8 por 9. Dentro da ação, confira se o pedido é **dela**.

## Dois botões, duas ações

O mesmo texto pode ser publicado ou guardado como rascunho. `formAction` troca a ação daquele botão:

```tsx app/receitas/nova/page.tsx
import { publicar, salvarRascunho } from "./actions";

export default function Page() {
  return (
    <form action={publicar}>
      <textarea name="texto" aria-label="Receita" />
      <button>Publicar</button>
      <button formAction={salvarRascunho}>Salvar rascunho</button>
    </form>
  );
}
```

## Formulário de busca é outra coisa

Buscar não muda nada, então não precisa de ação. Dê um **endereço** ao `<Form>` do `next/form`: os campos viram parâmetros da URL, a página troca sem recarregar e o link pode ser copiado.

```tsx app/busca-de-pratos.tsx
import Form from "next/form";

export function BuscaDePratos() {
  return (
    <Form action="/pratos">
      <input name="q" aria-label="Buscar prato" />
      <button>Buscar</button>
    </Form>
  );
}
```

> [!atencao] O formulário se limpa sozinho
>
> Quando a ação termina, o React volta os campos ao valor inicial. É bom num comentário e irritante num cadastro com erro.
>
> Em [validação](/conceitos/validacao-no-nextjs) você vê como devolver o que a pessoa digitou.
