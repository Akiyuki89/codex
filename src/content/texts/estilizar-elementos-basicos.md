> [!analogia] Uniforme para cada função
>
> `styled.input` ainda é um campo: digita, valida, recebe foco. Você só deu a ele um uniforme.

```tsx-vivo
import styled from "styled-components";

const Caixa = styled.div`
  padding: 20px;
  background: #f0f0f0;
  border-radius: 8px;
`;

const Paragrafo = styled.p`
  margin-top: 0;
  color: #333;
`;

const Destaque = styled.span`
  font-weight: bold;
`;

const Campo = styled.input`
  padding: 10px;
  border: 1px solid #767676;
  border-radius: 6px;
  font-size: 16px;
`;

export function Exemplo() {
  return (
    <Caixa>
      <Paragrafo>
        Um parágrafo com <Destaque>um trecho em destaque</Destaque>.
      </Paragrafo>
      <Campo type="text" aria-label="Nome" placeholder="Digite seu nome" />
    </Caixa>
  );
}
```
```html-oculto
<div class="sc-bdnzsD cdeBEC"><p class="sc-gtstiM eXlZWM">Um parágrafo com <span class="sc-dlnkXd jaRbwA">um trecho em destaque</span>.</p><input type="text" aria-label="Nome" placeholder="Digite seu nome" class="sc-hKFvXS eHWoIY"/></div>
```

```css-oculto
.cdeBEC{padding:20px;background:#f0f0f0;border-radius:8px;}
.eXlZWM{margin-top:0;color:#333;}
.jaRbwA{font-weight:bold;}
.eHWoIY{padding:10px;border:1px solid #767676;border-radius:6px;font-size:16px;}
```

Repare que `type`, `aria-label` e `placeholder` chegaram ao `<input>` normalmente.

> [!nao] Declarar dentro de outro componente
>
> ```tsx
> function Tela() {
>   const Campo = styled.input`...`;   // um componente novo a cada renderização
>   return <Campo />;
> }
> ```
>
> A cada tecla, o React joga o campo fora e cria outro. **O foco e o texto somem.** Declare sempre fora.

## A tag certa

```tsx
const Menu = styled.nav`...`;
const Artigo = styled.article`...`;
const Botao = styled.button`...`;     // e não styled.div com onClick
```

Um `<button>` já funciona com o teclado e com leitores de tela. Veja [Acessibilidade no HTML](/conceitos/acessibilidade-no-html).

## Com objeto, em vez de texto

Também dá para escrever como objeto. É útil para reaproveitar estilos que já existem assim:

```tsx
const Caixa = styled.div({
  padding: "20px",
  backgroundColor: "#f0f0f0",
});
```

> [!sim] Escolha um formato
>
> O texto com crases é o mais comum, e você pode copiar CSS direto do DevTools.
