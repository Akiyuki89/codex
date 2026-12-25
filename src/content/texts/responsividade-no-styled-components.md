> [!analogia] A mesa que abre
>
> A mesa dobrável já traz no próprio corpo o jeito de aumentar. Você não chama um marceneiro quando chega visita. O componente leva junto as próprias regras de tamanho.

## Media queries com nome

```tsx-vivo redimensionar
import styled from "styled-components";

const tela = {
  media: "@media (width >= 480px)",
  grande: "@media (width >= 640px)",
};

const Grade = styled.div`
  display: grid;
  gap: 8px;

  ${tela.media} { grid-template-columns: 1fr 1fr; }
  ${tela.grande} { grid-template-columns: repeat(4, 1fr); }
`;

const Item = styled.div`
  padding: 16px;
  border-radius: 6px;
  background: #0b7a5b;
  color: white;
  text-align: center;
`;

export function Exemplo() {
  return (
    <Grade>
      <Item>1</Item><Item>2</Item><Item>3</Item><Item>4</Item>
    </Grade>
  );
}
```
```html-oculto
<div class="sc-bdnzsD jxoZhX"><div class="sc-gtstiM bwLZXp">1</div><div class="sc-gtstiM bwLZXp">2</div><div class="sc-gtstiM bwLZXp">3</div><div class="sc-gtstiM bwLZXp">4</div></div>
```

```css-oculto
.jxoZhX{display:grid;gap:8px;}
@media (width >= 480px){.jxoZhX{grid-template-columns:1fr 1fr;}}
@media (width >= 640px){.jxoZhX{grid-template-columns:repeat(4, 1fr);}}
.bwLZXp{padding:16px;border-radius:6px;background:#0b7a5b;color:white;text-align:center;}
```

Troque a largura do resultado e veja as colunas. Os valores são pequenos para caber no exemplo: em um projeto, use algo como 768 e 1024.

> [!nao] `window.innerWidth` para escolher o estilo
>
> No servidor não existe janela, e a página pode abrir com o layout errado e pular. Além disso, o React renderiza a cada mudança de tamanho. Deixe com o CSS.

> [!sim] O componente aparece em lugares de tamanhos diferentes?
>
> `@container` também funciona aqui dentro, e reage ao espaço do componente, e não à tela. Veja [Container queries](/conceitos/container-queries).
