> [!definicao]
>
> A **estrutura de pastas** é o mapa do projeto. No Next.js ela vai além da arrumação: o **nome** e o **lugar** de alguns arquivos dizem o que eles fazem.

> [!analogia] A planta da casa
>
> Numa planta, você reconhece o banheiro pelo desenho do chuveiro, mesmo sem legenda. O Next.js lê a sua planta do mesmo jeito. Viu um `page.tsx`? É uma porta para a rua. Viu um `layout.tsx`? São as paredes. O que não tem nome conhecido é móvel, e móvel não vira porta.

```animacao
planta-da-casa-nextjs
```

## O projeto recém-criado

```arvore
restaurante/
├── app/  # as rotas do site
│   ├── favicon.ico  # ícone da aba
│   ├── globals.css  # estilo que vale no site todo
│   ├── layout.tsx  # moldura de todas as páginas
│   └── page.tsx  # a página inicial
├── public/  # arquivos entregues como estão
├── next.config.ts  # configuração do Next.js
├── eslint.config.mjs  # regras do ESLint
├── tsconfig.json  # configuração do TypeScript
├── next-env.d.ts  # gerado sozinho, não edite
└── package.json  # pacotes e comandos
```

Ao rodar, surge também a `.next/`, com o resultado do trabalho. Pode apagá-la sem medo: ela é refeita.

## Os nomes que o Next.js reconhece

Dentro de `app/`, estes arquivos têm função própria:

| Arquivo | Papel |
| --- | --- |
| `page.tsx` | O conteúdo de um endereço |
| `layout.tsx` | A moldura em volta das páginas |
| `loading.tsx` | O que aparece enquanto carrega |
| `error.tsx` | O que aparece quando quebra |
| `not-found.tsx` | O que aparece quando não existe |
| `route.ts` | Um endereço que devolve dados, sem tela |
| `template.tsx` e `default.tsx` | Casos especiais das [rotas avançadas](/conceitos/rotas-paralelas) |

Fora de `app/`, na raiz do projeto, há mais dois: [`proxy.ts`](/conceitos/proxy-no-nextjs) e [`instrumentation.ts`](/conceitos/instrumentation-no-nextjs).

## Só page e route viram endereço

```arvore
app/
├── page.tsx  # responde em /
└── cardapio/
    ├── page.tsx  # responde em /cardapio
    ├── lista-de-pratos.tsx  # não responde a ninguém
    └── formatar-preco.ts  # também não
```

Você pode guardar um componente **ao lado** da página que o usa, sem que ele fique exposto. Isso se chama **colocação** (*colocation*).

## A pasta public

O que está em `public/` é servido **como está**, a partir da raiz. O arquivo `public/cardapio.pdf` responde em `/cardapio.pdf`:

```tsx app/page.tsx
export default function Page() {
  return <a href="/cardapio.pdf">Baixar o cardápio</a>;
}
```

O nome `public` não entra no endereço. E tudo ali é **público de verdade**: não coloque planilha interna nem contrato.

## Uma organização que cresce bem

O Next.js não obriga nada fora de `app/`. Esta divisão funciona em projetos pequenos e grandes:

```arvore
restaurante/
├── app/  # só rotas e o que é exclusivo delas
├── components/  # peças usadas em várias telas
├── lib/  # banco de dados, funções, regras
└── public/
```

Quem prefere separar código de configuração cria uma pasta `src/` e move `app/`, `components/` e `lib/` para dentro. O Next.js encontra `src/app` sozinho. A `public/`, o `package.json` e os `.env` **continuam na raiz**.

> [!atencao] Uma pasta app só
>
> Se existirem `app/` na raiz **e** `src/app/`, a da raiz vence e a outra é ignorada. Se a sua página nova insiste em dar 404 depois de criar a `src/`, confira se sobrou uma `app/` antiga do lado de fora.
