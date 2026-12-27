> [!definicao]
>
> **Variável de ambiente** é um valor que fica **fora do código**: endereço do banco, chave de API, senha. O Next.js lê esses valores dos arquivos `.env` e os entrega em `process.env`.

> [!analogia] O bilhete na geladeira e o cartaz na vitrine
>
> A senha do cofre fica num bilhete **dentro da cozinha**. O telefone do restaurante fica num **cartaz na vitrine**, para quem passar. O prefixo `NEXT_PUBLIC_` é o ato de colar na vitrine. Ninguém cola a senha do cofre ali, a não ser por distração.

```animacao
bilhete-e-vitrine-nextjs
```

## Crie o arquivo

Na raiz do projeto, ao lado do `package.json`:

```properties .env.local
SENHA_DO_COFRE=1234-segredo
NEXT_PUBLIC_TELEFONE=(81) 3333-0000
```

O servidor lê as duas:

```tsx app/page.tsx
import { Rodape } from "./rodape";

export default function Page() {
  const temSenha = Boolean(process.env.SENHA_DO_COFRE);

  return (
    <>
      <p>A cozinha conhece a senha: {temSenha ? "sim" : "não"}</p>
      <Rodape />
    </>
  );
}
```

O navegador só recebe a que tem o prefixo:

```tsx app/rodape.tsx
"use client";

export function Rodape() {
  console.log("No navegador:", process.env.SENHA_DO_COFRE);

  return <footer>Ligue: {process.env.NEXT_PUBLIC_TELEFONE}</footer>;
}
```

No console do navegador aparece `No navegador: undefined`. Não é defeito: é a proteção.

## Público quer dizer colado no código

No `next build`, o Next.js **troca o texto** `process.env.NEXT_PUBLIC_TELEFONE` pelo valor. Procure nos arquivos enviados ao navegador:

```bash
grep -rlo "3333-0000" .next/static | wc -l
grep -rlo "1234-segredo" .next/static | wc -l
```

```text
1
0
```

O telefone está em um arquivo. A senha, em nenhum. Daí saem três regras:

1. **Mudou, faça o build de novo.** Trocar a variável no servidor não altera o que já foi escrito.
2. **Escreva o nome inteiro.** `process.env[nome]`, com o nome numa variável, não é trocado e chega `undefined` ao navegador.
3. **Nunca é segredo.** Qualquer visitante pode ler.

## Qual arquivo vence

Se a mesma variável está em vários lugares, vale a **primeira** encontrada nesta ordem:

| Ordem | Onde | Uso |
| --- | --- | --- |
| 1 | A variável já definida no sistema | Produção, contêiner, CI |
| 2 | `.env.development.local` ou `.env.production.local` | Só neste computador e nesse modo |
| 3 | `.env.local` | Só neste computador |
| 4 | `.env.development` ou `.env.production` | O padrão de cada modo |
| 5 | `.env` | O padrão geral |

`next dev` usa o modo `development`. `next build` e `next start` usam `production`.

> [!sim] Um .env.example no Git
>
> O `.gitignore` do projeto deixa todos os `.env` de fora. Crie um `.env.example` com os **nomes** e sem os valores, e libere só ele com a linha `!.env.example`. Quem chega ao time sabe o que preencher.

## O mesmo build em dois ambientes

Uma variável **sem** prefixo pode ser lida na hora do pedido, com o valor de onde o servidor está rodando. Basta avisar que ali é preciso esperar um visitante, com [`connection()`](/conceitos/connection-e-io). Assim, uma só imagem Docker serve para homologação e produção.

> [!atencao] Reinicie depois de mexer?
>
> Com `next dev`, o Next.js percebe a mudança no `.env` e recarrega sozinho. Com `next start`, não: ele leu tudo ao ligar. Reinicie o processo e, se a variável for pública, refaça o build antes.
