## Criar

```tsx
import styled, { createGlobalStyle, css, keyframes, ThemeProvider } from "styled-components";

const Caixa = styled.div`padding: 16px;`;                                // elemento
const Destaque = styled(Caixa)`border: 2px solid gold;`;                 // estender
const LinkMenu = styled(Link)`color: inherit;`;                          // de biblioteca
const Campo = styled.input.attrs({ type: "email" })`padding: 8px;`;      // com atributo
const Botao = styled.button<{ $largo?: boolean }>`
  width: ${({ $largo }) => ($largo ? "100%" : "auto")};                  // por prop
`;
```

## Dentro das crases

| Escreva | Significa |
| --- | --- |
| `&:hover` | O componente, com o mouse em cima |
| `&::before` | Um pseudo-elemento dele |
| `& + &` | Ele, depois de outro igual |
| `.escuro &` | Ele, dentro de `.escuro` |
| `&&` | Ele, com mais especificidade |
| `${Outro}:hover &` | Ele, quando o `Outro` ao redor recebe o mouse |
| `@media (width >= 768px) { }` | Em telas largas |
| `${({ theme }) => theme.cores.marca}` | Um valor do tema |

## Usar

| Escreva | Para |
| --- | --- |
| `<Botao $largo>` | Prop só de estilo |
| `<Botao as="a" href="/">` | Trocar a tag |
| `<Botao className="extra">` | Somar uma classe |
| `<Botao style={{ "--x": "10px" }}>` | Passar uma variável CSS |

## Tema e global

```tsx
const Global = createGlobalStyle`body { margin: 0; }`;

<ThemeProvider theme={tema}>
  <Global />
  <App />
</ThemeProvider>

const tema = useTheme();                       // fora do CSS
const t = createTheme({ cores: { marca } });   // com variáveis CSS, desde a 6.4
```

## Animação

```tsx
const surgir = keyframes`from { opacity: 0; }`;

const Aviso = styled.p`
  animation: ${surgir} 300ms ease-out;
`;
```

## Regras de ouro

- [ ] Declare os componentes fora de outros componentes
- [ ] Ponha `$` nas props que são só de estilo
- [ ] Escreva `&` antes de `:hover`, `:focus` e parecidos
- [ ] Use variável CSS para valores que mudam muito
- [ ] Repasse o `className` nos componentes que serão estilizados
- [ ] Nunca coloque texto de usuário dentro do CSS

## Configuração

| Onde | O quê |
| --- | --- |
| Next.js | `compiler: { styledComponents: true }` e o registro no layout |
| Vite | `@swc/plugin-styled-components`, opcional |
| TypeScript | `styled.d.ts` com o `DefaultTheme` |
| Testes | `jest-styled-components` no `setupFiles` |
| Editor | Extensão `vscode-styled-components` |
