> [!definicao]
>
> ***Upload*** é enviar um arquivo do computador da pessoa para o servidor. O arquivo é bem maior que um texto, e por isso o **caminho** dele importa.

> [!analogia] A geladeira que chegou
>
> Você mora no quinto andar. Uma carta sobe com o porteiro sem problema. Uma **geladeira**, não: ela ocupa o elevador e ninguém mais sobe. O prédio resolve assim: para coisa grande, o porteiro entrega um **passe com hora marcada**, e o caminhão descarrega direto no depósito. O porteiro só anota onde ficou.

```animacao
geladeira-no-elevador-nextjs
```

## Arquivo pequeno: pela ação

Uma foto de perfil passa pela Server Action. O campo é um `input` do tipo `file`:

```tsx app/perfil/page.tsx
import { enviarFoto } from "./actions";

export default function Page() {
  return (
    <form action={enviarFoto}>
      <input name="foto" type="file" accept="image/png,image/jpeg" aria-label="Foto" />
      <button>Enviar</button>
    </form>
  );
}
```

```ts app/perfil/actions.ts
"use server";

import { randomUUID } from "node:crypto";
import { guardar } from "@/lib/deposito";
import { tipoDaImagem } from "@/lib/tipo-da-imagem";

export async function enviarFoto(formData: FormData) {
  const foto = formData.get("foto");
  if (!(foto instanceof File) || foto.size === 0) throw new Error("Nenhum arquivo");

  const bytes = new Uint8Array(await foto.arrayBuffer());
  const tipo = tipoDaImagem(bytes);
  if (!tipo) throw new Error("Só aceitamos PNG e JPEG");

  const nome = `${randomUUID()}.${tipo}`; // o nome é nosso, não o da pessoa
  await guardar(nome, bytes);
  console.log(`veio "${foto.name}" (${foto.type}), ficou .${tipo} com ${bytes.length} bytes`);
}
```

## Conferir o que chegou

Na ação acima, os erros são lançados para o exemplo ficar curto. Num site, devolva um [recado ao formulário](/conceitos/erros-em-server-actions).

O nome e o tipo vêm do navegador, e são fáceis de falsificar. Uma imagem de verdade começa sempre com os mesmos bytes. Confira **eles**:

```ts lib/tipo-da-imagem.ts
const INICIOS = {
  png: [0x89, 0x50, 0x4e, 0x47],
  jpg: [0xff, 0xd8, 0xff],
};

export function tipoDaImagem(bytes: Uint8Array) {
  for (const [tipo, inicio] of Object.entries(INICIOS)) {
    if (inicio.every((byte, i) => bytes[i] === byte)) return tipo;
  }
  return null;
}
```

Enviamos um PNG e, depois, um HTML disfarçado de `foto.png`:

```text
veio "praia.png" (image/png), ficou .png com 2048 bytes
⨯ Error: Só aceitamos PNG e JPEG
```

## O limite de 1 MB

Uma ação aceita até **1 MB** por padrão. Acima disso, o Next.js recusa antes de chamar a sua função:

```text
⨯ [Error]: Body exceeded 1 MB limit.
  statusCode: 413
```

Para aumentar um pouco:

```ts next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
```

Não aumente para 500 MB. O arquivo inteiro fica na **memória** do servidor, e poucas pessoas ao mesmo tempo derrubam a máquina.

## Arquivo grande: direto ao depósito

Serviços como Amazon S3, Google Cloud Storage e Azure Blob Storage criam uma **URL assinada**: um endereço que vale por poucos minutos e só para aquele arquivo.

**Vídeo de 300 MB**

```fluxo
A tela pede uma vaga à Server Action
A ação confere quem é a pessoa e cria a URL assinada
O navegador envia o arquivo direto a essa URL
A tela avisa a ação, que anota no banco
```

O arquivo nunca passa pelo Next.js. O depósito precisa aceitar pedidos vindos do seu site, e isso se liga nele, nas regras de [CORS](/conceitos/cors-no-nextjs).

## Onde não guardar

> [!nao] Na pasta public
>
> O `next start` só entrega o que já estava em `public` quando ele começou. O arquivo enviado depois não aparece.

> [!nao] No disco do servidor, em nuvem
>
> Em muitas hospedagens o disco é temporário, e cada cópia do site tem o seu. A foto some, ou aparece só às vezes.

> [!atencao] Ao devolver o arquivo
>
> Se a pessoa pode baixar o que outra enviou, responda com `Content-Disposition: attachment`. O navegador baixa em vez de abrir, e um HTML malicioso não roda dentro do seu site.
