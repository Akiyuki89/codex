> [!analogia] O laço do presente
>
> O laço enfeita a caixa, mas não está na lista do que você comprou. O `::before` e o `::after` são laços: aparecem, e o HTML não sabe deles.

```tsx-vivo
import styled from "styled-components";

const Faixa = styled.div`
  position: relative;
  isolation: isolate;
  padding: 32px;
  border-radius: 8px;
  background: #0b7a5b;
  color: white;
  text-align: center;

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    background: linear-gradient(90deg, rgb(255 255 255 / 0.25), transparent);
  }
`;

const Obrigatorio = styled.label`
  &::after { content: " *"; color: #b3261e; }
`;

export function Exemplo() {
  return (
    <>
      <Faixa>Texto por cima do brilho</Faixa>
      <p>
        <Obrigatorio htmlFor="email">E-mail</Obrigatorio>{" "}
        <input id="email" type="email" required />
      </p>
    </>
  );
}
```
```html-oculto
<div class="sc-bdnzsD czZmHW">Texto por cima do brilho</div><p><label for="email" class="sc-gtstiM iBA-DD">E-mail</label> <input id="email" type="email" required=""/></p>
```

```css-oculto
.czZmHW{position:relative;isolation:isolate;padding:32px;border-radius:8px;background:#0b7a5b;color:white;text-align:center;}
.czZmHW::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;background:linear-gradient(90deg, rgb(255 255 255 / 0.25), transparent);}
.iBA-DD::after{content:" *";color:#b3261e;}
```

> [!atencao] A camada que apaga o texto
>
> Um `::before` com `position: absolute` e fundo **fica por cima** do conteúdo e deixa o texto lavado. O par `isolation: isolate` no componente e `z-index: -1` no pseudo-elemento o coloca atrás do texto, sem escapar da caixa.

## Outros úteis

| Escreva | Para |
| --- | --- |
| `&::placeholder` | O texto de exemplo do campo |
| `&::selection` | O texto selecionado |
| `&::marker` | O marcador da lista |
| `&::file-selector-button` | O botão do campo de arquivo |

> [!nao] Informação só no `content`
>
> O asterisco é um lembrete visual. Quem diz de verdade que o campo é obrigatório é o atributo `required`.
