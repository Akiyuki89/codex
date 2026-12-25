## O que é?

> [!definicao]
>
> O **Styled Components** cria componentes React que já nascem com estilo. O CSS é escrito em um template string, ao lado do código.

```bash
npm install styled-components
```

## Sintaxe básica

```tsx
import styled from "styled-components";

const Botao = styled.button`
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  background: #0b7a5b;
  color: white;

  &:hover {
    background: #08634a;
  }
`;

export function Pagina() {
  return <Botao onClick={salvar}>Salvar</Botao>;
}
```

`styled.button` vira um `<button>` comum: aceita as mesmas props e eventos. A biblioteca gera a classe.

> [!nao] Criar dentro do componente
>
> Declare sempre **fora**. Dentro, um componente novo nasce a cada renderização, e um campo ali perde o foco e o que foi digitado.

## Interpolação — estilo por props

```tsx
const Botao = styled.button<{ $principal?: boolean }>`
  background: ${(props) => (props.$principal ? "#0b7a5b" : "white")};
  color: ${(props) => (props.$principal ? "white" : "#0b7a5b")};
`;

<Botao $principal>Salvar</Botao>
<Botao>Cancelar</Botao>
```

> [!atencao] Por que o cifrão?
>
> Uma prop com `$` serve só para o estilo e não chega ao HTML. Sem ele, o React recebe um atributo que não existe em `<button>` e avisa no console. Exemplos antigos usam `primary` direto.

## Estilizar um componente seu

O componente precisa **aceitar e repassar** o `className`:

```tsx
function Cartao({ className, children }: CartaoProps) {
  return <article className={className}>{children}</article>;
}

const CartaoDestaque = styled(Cartao)`
  border: 2px solid gold;
`;
```

Vale igual para componentes de classe, usando `this.props.className`. Para partir de outro já estilizado, use `styled(Botao)`.

## Temas

```tsx
import styled, { ThemeProvider } from "styled-components";

const tema = {
  cores: { principal: "#0b7a5b", perigo: "#b3261e" },
};

const Botao = styled.button`
  background: ${({ theme }) => theme.cores.principal};
`;

<ThemeProvider theme={tema}>
  <Botao>Salvar</Botao>
</ThemeProvider>
```

> [!atencao] Com TypeScript
>
> O tipo de `theme` começa vazio. Declare o formato do seu tema em um arquivo `styled.d.ts`, estendendo a interface `DefaultTheme` da biblioteca. Sem isso, `theme.cores` aparece como erro.

## Estilos globais e animações

```tsx
import styled, { createGlobalStyle, keyframes } from "styled-components";

const Global = createGlobalStyle`
  body { margin: 0; font-family: system-ui, sans-serif; }
`;

const surgir = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
`;

const Aviso = styled.p`
  animation: ${surgir} 200ms ease-out;
  transition: opacity 150ms;

  &::before { content: "• "; }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;
```

O `<Global />` é colocado uma vez, na raiz da aplicação.

> [!sim] Valor que muda o tempo todo
>
> Cada combinação de valores gera uma classe nova. Para algo contínuo, como a posição do mouse, passe uma variável CSS pelo `style` e leia com `var(--x)`.

O CODEX tem uma trilha só de Styled Components, com mais detalhes.
