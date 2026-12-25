> [!analogia] A banda que anunciou a pausa
>
> Saiu a notícia de que ia parar, e muita gente deu por encerrada. Um ano depois, disco novo. Quem leu só a primeira manchete ainda acha que acabou.

## A linha do tempo

| Quando | O que aconteceu |
| --- | --- |
| Outubro de 2016 | Primeira versão |
| Junho de 2023 | Versão 6, reescrita em TypeScript |
| Março de 2025 | Anunciado o modo de manutenção |
| Abril de 2026 | Versão 6.4: `createTheme`, melhor suporte a Server Components e mais desempenho |
| Maio de 2026 | Anunciada a versão 7, em alpha |

O mantenedor contou essa história no texto [Celebrating a Decade](https://styled-components.com/blog/celebrating-a-decade-of-styled-components).

> [!atencao] O que pesar
>
> O projeto está ativo, mas depende muito de **uma pessoa**, que pede apoio financeiro. Para um projeto novo e longo, isso entra na conta.

## Da versão 5 para a 6

```bash
npm install styled-components@6
npm uninstall @types/styled-components
```

- **Props de estilo:** ponha o `$`. O filtro automático saiu.
- **Estados:** `:hover` sozinho mira um filho. Escreva `&:hover`.
- **Prefixos de navegador:** não são mais colocados. Quase ninguém precisa.
- **Tipos:** já vêm no pacote.

## O que muda na 7

- **React 19** no mínimo.
- **`defaultProps`** deixa de valer: use `attrs`.
- **Next.js:** o registro passa a envolver o `<html>`, e o problema do `:first-child` acaba.
- **Plugins:** mudam de lugar, para `styled-components/plugins`.
- **CSS mais novo:** um leitor próprio, que entende recursos recentes.

> [!nao] Alpha em produção
>
> Fique na 6 até a 7 sair do teste. Para experimentar em um projeto à parte: `npm install styled-components@test`.
