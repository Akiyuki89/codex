> [!analogia] As luzes do painel
>
> O painel do carro não diz "seu carro quebrou". Cada luz aponta um lugar. Os avisos desta biblioteca são assim: decorou meia dúzia, você resolve quase tudo.

## Sintoma e causa

| O que você vê | Causa | Correção |
| --- | --- | --- |
| O campo perde o foco a cada letra | Estilizado criado dentro do componente | Declare fora |
| "React does not recognize the ... prop" | Prop de estilo chegando ao HTML | Use [`$`](/conceitos/props-transientes) |
| `styled(X)` não muda nada | `X` não repassa `className` | Coloque o `className` na tag |
| `theme` vazio | Fora do `ThemeProvider`, ou Server Component | Envolva, ou use variáveis CSS |
| "Over 200 classes were generated" | Valor que muda sem parar | [Variável CSS](/conceitos/desempenho-do-styled-components) |
| A página abre sem estilo | Falta o registro no servidor | [Configurar o Next.js](/conceitos/styled-components-no-nextjs) |
| Hover parou depois de atualizar para a 6 | `:hover` sem `&` | `&:hover` |
| Aparece uma função escrita no CSS | Faltou o `css` | [Helper css](/conceitos/helper-css) |

## Segurança

O que entra em `${ }` vira CSS. Se vier de um usuário, ele escreve **no seu CSS**:

```tsx
// Perigoso: o texto pode fechar a regra e abrir outra
const Fundo = styled.div<{ $url: string }>`
  background: url(${({ $url }) => $url});
`;
```

> [!nao] Texto livre no CSS
>
> Com CSS injetado, dá para esconder partes da tela, cobrir um botão e chamar endereços externos. Aceite só valores de uma lista sua, ou valide o formato antes, como um hexadecimal de cor.

> [!dominio] Política de segurança (CSP)
>
> Se o site usa uma CSP que exige `nonce` nos estilos, passe-o para a biblioteca: `<StyleSheetManager nonce={nonce}>`, desde a versão 6.4.
