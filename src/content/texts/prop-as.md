> [!analogia] A mesma roupa em outra pessoa
>
> O terno é igual, mas quem veste muda: advogado, noivo, garçom. O `as` troca **quem veste**, e a função de cada um continua diferente.

```tsx-vivo
import styled from "styled-components";

const Botao = styled.button`
  display: inline-block;
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  background: #0b7a5b;
  color: white;
  font: inherit;
  text-decoration: none;
`;

export function Exemplo() {
  return (
    <>
      <Botao>Sou um botão</Botao>{" "}
      <Botao as="a" href="#planos">Sou um link</Botao>
    </>
  );
}
```
```html-oculto
<button class="sc-bdnzsD kduqQa">Sou um botão</button> <a href="#planos" class="sc-bdnzsD kduqQa">Sou um link</a>
```

```css-oculto
.kduqQa{display:inline-block;padding:10px 20px;border:none;border-radius:6px;background:#0b7a5b;color:white;font:inherit;text-decoration:none;}
```

Iguais na tela. No HTML, um `<button>` e um `<a>`, cada um com o seu comportamento.

## Títulos com o nível certo

```tsx
<Titulo as="h1">Nome da página</Titulo>
<Titulo as="h2">Nome da seção</Titulo>
```

O tamanho visual não precisa seguir o nível do título. O nível é para a [estrutura da página](/conceitos/elementos-de-secao).

> [!nao] `as` para fugir da tag certa
>
> `<Botao as="div" onClick={...}>` perde o teclado, o foco e o anúncio do leitor de tela. Se é clicável, é botão ou link.

> [!atencao] E o `forwardedAs`?
>
> Em `styled(MeuBotao)`, o `as` troca o próprio `MeuBotao`. Se a intenção é que **ele** receba o `as`, escreva `forwardedAs="a"`.
