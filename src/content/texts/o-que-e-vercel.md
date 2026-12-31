> [!definicao]
>
> A **Vercel** é uma plataforma para publicar front e back. Ela lê o seu repositório, descobre qual ferramenta você usa, constrói e entrega.

> [!analogia] O estúdio de fotos com arquivo
>
> Cada vez que você posa, o estúdio tira uma **foto numerada** e guarda. Na vitrine fica uma só, a escolhida. Quer trocar? Põe outra da gaveta. As fotos nunca se misturam.

```animacao
estudio-de-fotos-vercel
```

## As peças

| Peça | O que é |
| --- | --- |
| **Project** | O seu app dentro do painel |
| **Deployment** | Uma versão construída, com endereço próprio e imutável |
| **Production** | O deployment que está na vitrine, no domínio principal |
| **Preview** | Os outros: um por branch ou por comando |
| **Functions** | O seu back, rodando por pedido |
| **Team** | O dono dos projetos. Conta grátis é um time de uma pessoa |

## O que muda em relação à Netlify

As duas publicam front por Git, com preview e volta atrás. As diferenças que pesam:

| | Vercel | Netlify |
| --- | --- | --- |
| Next.js | Nativo | Por adaptador |
| Express e NestJS | Reconhecidos sozinhos | Embrulhados à mão |
| Tempo máximo grátis por função | 300 s | 60 s |
| Uso comercial no plano grátis | **Não** | Os termos não trazem essa proibição |
| Formulário sem back | Não tem | Tem |

## Função que atende vários

Na Vercel, uma mesma cópia da função pode cuidar de **vários pedidos ao mesmo tempo**. O nome disso é *Fluid compute*, e vem ligado. Se um pedido está esperando o banco, a cópia aproveita para atender outro.

O resto da regra de função continua: memória não é lugar para guardar dado.

## Bom para × ruim para

| Vai bem | Pense duas vezes |
| --- | --- |
| Next.js de qualquer tamanho | Loja no plano grátis: a regra não permite |
| Front com uma API | Programa que nunca para, como um robô |
| Time que revisa por preview | Conta que precisa de custo fixo garantido |

> [!sim] Entre com o GitHub
>
> Você já sai com os repositórios à mão para importar.

> [!nao] Achar que só serve para Next.js
>
> Vite, Astro, Nuxt, SvelteKit, HTML puro e várias APIs entram pelo mesmo botão.

> [!atencao] O primeiro deploy é produção
>
> Mesmo sem `--prod` e mesmo de uma branch de teste. Cadastre as variáveis antes de clicar em Deploy.
