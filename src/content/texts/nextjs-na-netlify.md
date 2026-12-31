> [!definicao]
>
> O **Next.js** mistura páginas prontas e páginas feitas na hora, em um servidor. Na Netlify, um **adaptador** chamado OpenNext traduz essas partes para arquivos e funções.

> [!analogia] A tomada do outro país
>
> O aparelho é o mesmo, e a tomada da parede é diferente. Um **adaptador** pequeno resolve, e o aparelho nem percebe.

```animacao
tomada-do-outro-pais-netlify
```

## Dois Next.js diferentes

Descubra qual é o seu antes de publicar:

| | Exportado | Com servidor |
| --- | --- | --- |
| No `next.config` | `output: "export"` | nada |
| Resultado do build | Pasta `out` | Pasta `.next` |
| Precisa executar código? | Não | Sim |
| Server Actions, páginas por pedido | Não | Sim |
| O que publicar | `out` | Deixe a Netlify escolher |

## Passo a passo

1. Conecte o repositório, como em [deploy do front](/conceitos/deploy-do-front-na-netlify).
2. Confira se a Netlify reconheceu **Next.js** na tela de configuração.
3. Deixe `npm run build` como comando.
4. Se o projeto é exportado, use `out` como pasta de publicação.
5. Cadastre as variáveis de ambiente e publique.

O adaptador cobre App Router, renderização no servidor, revalidação, Server Actions, streaming e o componente de imagem. A tabela de suporte está na documentação da Netlify, e recursos experimentais podem demorar a chegar.

## O que muda na conta

```ramos
Alguém abre uma página
A página já estava pronta -> só tráfego
A página é feita na hora -> tráfego e computação da função
```

Página que não muda por visitante deve ficar **pronta** no build. É mais rápida e mais barata nas duas plataformas.

> [!sim] Fixe a versão do Next.js
>
> Um `package-lock.json` no Git garante que o build de lá use a mesma versão testada aqui.

> [!nao] Copiar a regra `/* → /index.html`
>
> Ela é de app de página única. Em Next.js, passa por cima das rotas do próprio framework.

> [!atencao] Compare com calma
>
> O artigo [Onde hospedar um projeto Next.js](/conceitos/hospedar-nextjs) mostra os quatro caminhos, incluindo servidor próprio.
