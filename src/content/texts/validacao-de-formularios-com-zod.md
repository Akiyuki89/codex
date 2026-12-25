## Três camadas

### No navegador

`required`, `type="email"`, `maxLength`. Resposta na hora e sem código, mas simples.

### No seu código

Regras próprias e mensagens claras, com o **Zod** ou à mão.

### No servidor

A única que protege de verdade. As outras duas podem ser puladas por qualquer pessoa.

---

> [!atencao] Validar na tela é conforto, não segurança
>
> Quem quiser envia o pedido direto para a API, sem abrir a sua página. O servidor confere **tudo** de novo.

## Um esquema, uma verdade

> [!definicao]
>
> O **Zod** descreve o formato de um dado e confere se um valor o respeita. O tipo do TypeScript sai do próprio esquema.

```bash
npm install zod @hookform/resolvers
```

```ts cadastro.schema.ts
import { z } from "zod";

export const cadastroSchema = z
  .object({
    nome: z.string().trim().min(2, "Use pelo menos 2 letras."),
    email: z.email("Digite um e-mail válido."),
    idade: z.coerce.number("Informe a idade.").min(18, "É preciso ter 18 anos."),
    senha: z.string().min(12, "Use pelo menos 12 caracteres."),
    confirmacao: z.string(),
  })
  .refine((dados) => dados.senha === dados.confirmacao, {
    message: "As senhas não são iguais.",
    path: ["confirmacao"], // em qual campo mostrar
  });

export type CadastroEntrada = z.input<typeof cadastroSchema>;
export type Cadastro = z.output<typeof cadastroSchema>;
```

```tsx Cadastro.tsx
import { zodResolver } from "@hookform/resolvers/zod";

const { register, handleSubmit, formState: { errors } } = useForm<
  CadastroEntrada,
  unknown,
  Cadastro
>({
  resolver: zodResolver(cadastroSchema),
});
```

São dois tipos porque o esquema **transforma**: o campo entrega `"20"`, e a sua função recebe `20`.

O mesmo arquivo pode ser usado no servidor, com `cadastroSchema.safeParse(corpo)`.

## Com a action do React 19

```ts
async function cadastrar(_anterior: Estado, dados: FormData) {
  const resultado = cadastroSchema.safeParse(Object.fromEntries(dados));

  if (!resultado.success) {
    return { erros: z.flattenError(resultado.error).fieldErrors };
  }

  await criarConta(resultado.data);
  return { erros: {} };
}
```

## Erros que todos percebem

```tsx
<input
  id="email"
  aria-invalid={Boolean(erro)}
  aria-describedby="erro-email"
/>
<p id="erro-email" role="alert">{erro}</p>
```

- **Perto do campo:** quem errou vê na hora onde. Só no topo da página não basta.
- **Em texto:** a borda vermelha sozinha não chega a quem não distingue a cor.
- **Dizendo como resolver:** “Use pelo menos 12 caracteres”, e não “Senha inválida”.
- **Na hora certa:** ao sair do campo ou ao enviar. Apontar erro na primeira letra irrita.

> [!nao] Limpar tudo quando dá erro
>
> Nunca faça a pessoa digitar de novo o que já estava certo.
