> [!analogia] Chamar pelo nome, e não pela cor da camisa
>
> "Ei, você de azul" falha se alguém trocar de roupa. "Ei, **Ana**" acha a pessoa certa sempre. O `${Icone}` chama pelo nome.

## A seta que anda com o link

```tsx-vivo
import styled from "styled-components";

const Link = styled.a`
  display: inline-flex;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid #0b7a5b;
  border-radius: 6px;
  color: #0b7a5b;
  text-decoration: none;
`;

const Seta = styled.span`
  transition: translate 200ms;

  ${Link}:hover & {
    translate: 6px 0;
  }
`;

export function Exemplo() {
  return (
    <Link href="#planos">
      Ver planos <Seta aria-hidden="true">→</Seta>
    </Link>
  );
}
```
```html-oculto
<a href="#planos" class="sc-bdnzsD cLKYRd">Ver planos <span aria-hidden="true" class="sc-gtstiM fKmKKU">→</span></a>
```

```css-oculto
.cLKYRd{display:inline-flex;gap:8px;padding:10px 16px;border:1px solid #0b7a5b;border-radius:6px;color:#0b7a5b;text-decoration:none;}
.fKmKKU{transition:translate 200ms;}
.sc-bdnzsD:hover .fKmKKU{translate:6px 0;}
```

Passe o mouse em qualquer parte do link: a seta anda. A regra está **na Seta**, que é quem muda.

> [!sim] Regra no lugar certo
>
> Quem lê `Seta` vê tudo o que acontece com ela. Se a regra estivesse no `Link`, seria preciso abrir os dois para entender.

> [!nao] Um componente comum
>
> `${MeuIcone}`, com `function MeuIcone()`, não é um seletor. A biblioteca avisa no console. Envolva com `styled(MeuIcone)` e garanta que ele repasse o `className`.
