> [!definicao]
>
> Uma [Server Action](/conceitos/use-server) parece uma função comum do seu projeto. Na prática, ela é um **endereço público**: qualquer pessoa na internet pode enviar um pedido a ela, com os valores que quiser.

> [!analogia] A porta dos fundos
>
> O restaurante tem um segurança na porta da frente. Só que a cozinha tem uma **porta dos fundos**, por onde chegam as entregas. Um dia alguém percebe que ela abre para qualquer um. Proteger a página e esquecer a ação é isso. Cada porta precisa do seu próprio “quem é você?”.

```animacao
porta-dos-fundos-nextjs
```

## Uma ação perigosa

```ts app/perigo.ts
"use server";

import { pedidos } from "@/lib/banco";

export async function cancelarSemConferir(id: number) {
  pedidos.delete(id); // de quem é este pedido? ninguém perguntou
}
```

Você só mostra o botão “Cancelar” nos pedidos da própria pessoa. Isso não protege nada. Basta alterar o número no pedido que o navegador envia.

## As três perguntas

```ts app/actions.ts
"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { lerSessao } from "@/lib/sessao";
import { pedidos } from "@/lib/banco";

export async function cancelar(idRecebido: unknown) {
  // 1. quem é?
  const sessao = await lerSessao();
  if (!sessao) return { erro: "Entre na sua conta" };

  // 2. o valor faz sentido?
  const id = z.number().int().positive().safeParse(idRecebido);
  if (!id.success) return { erro: "Pedido inválido" };

  // 3. é seu?
  const pedido = pedidos.get(id.data);
  if (pedido?.usuarioId !== sessao.usuarioId) return { erro: "Pedido não encontrado" };

  pedidos.delete(id.data);
  refresh();
  return { ok: true };
}
```

- O tipo do parâmetro é `unknown`. O TypeScript confere o **seu** código, e não o que chega pela rede.
- “Não encontrado” serve para os dois casos: não existe ou não é seu.

Rui, com a sessão dele, tenta cancelar o pedido 1, de Ana. Ele troca o número em cada ação:

```text
pedidos: 1, 2
cancelar(1)             {"erro":"Pedido não encontrado"}
cancelar("1 ou 1=1")    {"erro":"Pedido inválido"}
pedidos: 1, 2
cancelarSemConferir(1)
pedidos: 2
```

O nome desse ataque é **IDOR**: trocar o número e mexer no que é de outro.

## O que o Next.js já faz

| Proteção | O que ela evita |
| --- | --- |
| Compara a origem do pedido com o seu domínio | Outro site enviar o formulário em nome da pessoa (CSRF) |
| Limita o corpo a 1 MB | Alguém encher a memória do servidor |
| Troca o nome da função por um código | Descobrir suas ações lendo o JavaScript |
| Remove do build as ações que ninguém usa | Porta esquecida |
| Cifra as variáveis capturadas | Ler um valor que a ação guardou no desenho |

Um pedido vindo de outro site é recusado antes de chegar à função:

```text
`x-forwarded-host` header with value `127.0.0.1:4310` does not match `origin` header
with value `golpe.com` from a forwarded Server Actions request. Aborting the action.
⨯ Error: Invalid Server Actions request.
```

Seu site fica atrás de um proxy com outro domínio? Então pedidos verdadeiros também são recusados. Libere o domínio certo em `experimental.serverActions.allowedOrigins`.

## O que nunca aceitar do formulário

> [!nao] Preço, dono, papel
>
> `<input type="hidden" name="preco" value="62">` pode chegar como `0.01`. Receba só o **id** do produto e busque o resto no banco.

> [!nao] Espalhar o FormData no banco
>
> `atualizar({ ...Object.fromEntries(formData) })` grava qualquer campo que a pessoa inventar, inclusive `papel=admin`. Escreva os campos um a um, ou use o que saiu do Zod.

> [!nao] Devolver a linha inteira
>
> O retorno da ação vai para o navegador. `return usuario` leva junto o hash da senha.

## Variáveis capturadas

Uma ação escrita dentro do componente consegue usar as variáveis dele. Para isso, o valor viaja até o navegador e volta, **cifrado**. É prático para um número de versão. Para um segredo, não conte com isso: leia-o de novo dentro da ação.

> [!atencao] Vários servidores
>
> A chave que cifra é criada a cada build. Se duas máquinas têm builds diferentes, uma não entende a outra, e a ação falha. Defina `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` com o mesmo valor nas duas. O artigo sobre [várias instâncias](/conceitos/varias-instancias-do-nextjs) mostra como.
