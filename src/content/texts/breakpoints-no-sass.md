> [!analogia] Tamanho de camiseta
>
> Ninguém pede "uma camiseta de 54 centímetros". Pede **M**. A fábrica sabe quanto mede cada letra, e se um dia mudar, muda em um lugar só.

## O mixin

```scss-vivo redimensionar
@use "sass:map";

$telas: (sm: 340px, md: 540px);

@mixin a-partir-de($nome) {
  @if not map.has-key($telas, $nome) {
    @error "Tela \"#{$nome}\" não existe. Use: #{map.keys($telas)}.";
  }
  @media (width >= #{map.get($telas, $nome)}) {
    @content;
  }
}

.lista {
  display: grid;
  gap: 8px;

  @include a-partir-de(sm) { grid-template-columns: 1fr 1fr; }
  @include a-partir-de(md) { grid-template-columns: repeat(4, 1fr); }
}
```
```css-vivo
.lista {
  display: grid;
  gap: 8px;
}
@media (width >= 340px) {
  .lista {
    grid-template-columns: 1fr 1fr;
  }
}
@media (width >= 540px) {
  .lista {
    grid-template-columns: repeat(4, 1fr);
  }
}
```
```html-vivo
<div class="lista"><p>1</p><p>2</p><p>3</p><p>4</p></div>
```

```css-oculto
p { margin: 0; padding: 14px; background: #0b7a5b; color: white; border-radius: 6px; text-align: center; }
```

Troque a largura do resultado para ver as colunas mudarem. Os tamanhos são pequenos para caber no exemplo. Em um projeto, comece com 640, 768, 1024 e 1280.

> [!sim] Celular primeiro
>
> A regra sem `@media` é a do celular. Cada `a-partir-de` só **acrescenta** o que muda na tela maior. Veja [Mobile first](/conceitos/design-responsivo).

> [!dominio] Por que não uma variável CSS?
>
> `@media (width >= var(--md))` não funciona: media queries não leem variáveis. É um dos lugares em que o Sass ainda faz falta de verdade.

> [!atencao] Media query ou container query?
>
> Se o componente aparece em lugares largos e estreitos da mesma página, o que importa é o espaço dele, e não a tela. Use [container queries](/conceitos/container-queries).
