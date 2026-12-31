> [!definicao]
>
> O **Next.js** é um framework de React que mistura front e back. Na Vercel, cada parte do projeto vai para o lugar certo sem você configurar.

> [!analogia] O móvel feito sob medida para a sala
>
> Móvel comprado pronto pede ajuste, calço e fita métrica. Este foi feito **pelo mesmo marceneiro que fez a sala**. Encosta na parede e serve.

```animacao
movel-sob-medida-vercel
```

## Passo a passo

1. Confira se passa em casa:

```bash
npm run build
npm start
```

2. Suba para o GitHub.
3. Em `vercel.com/new`, importe o repositório. O preset **Next.js** aparece sozinho.
4. Cadastre as variáveis do seu `.env.local`.
5. **Deploy.**

## O que vira o quê

```ramos
Projeto Next.js
Página que não muda por visitante -> arquivo pronto na CDN
Página feita a cada pedido -> função
app/api/recados/route.ts -> função
Imagens com next/image -> otimizador da Vercel
```

No fim do `next build`, o Next.js mostra uma lista de rotas com um símbolo ao lado de cada uma: pronta ou feita na hora. Leia essa lista. É ela que diz onde está o seu custo.

## Uma API dentro do Next.js

```ts app/api/recados/route.ts
export async function GET() {
  return Response.json([{ id: 1, texto: "Oi, mundo!" }]);
}
```

Mesmo endereço, sem CORS e sem segundo projeto. Para uma API pequena, é o suficiente.

## Três cuidados

1. **`NEXT_PUBLIC_` é público.** O valor é escrito no JavaScript durante o build.
2. **Região.** As funções nascem em Washington (`iad1`). Com banco em São Paulo, mude para `gru1`.
3. **Migração de banco.** Rode antes do deploy, em um passo separado, e não dentro do `next build` de cada preview.

> [!sim] Use `vercel env pull`
>
> Ele traz as variáveis de desenvolvimento para o seu `.env.local`, e o time inteiro trabalha com os mesmos nomes.

> [!nao] `output: "export"` por hábito
>
> Essa opção transforma o projeto em arquivos parados. Some tudo o que depende de servidor: rotas de API, Server Actions, revalidação.

> [!atencao] Você não fica preso
>
> O mesmo projeto roda em qualquer servidor com Node. O artigo [Onde hospedar um projeto Next.js](/conceitos/hospedar-nextjs) compara os caminhos.
