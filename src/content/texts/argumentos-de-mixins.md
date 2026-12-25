> [!analogia] O pedido na lanchonete
>
> "Um hambúrguer" já vem com o pão da casa: é o **padrão**. "Com pão integral" muda só aquilo: é o argumento **pelo nome**. "E mais isso, isso e isso" é a lista com **reticências**.

## Padrão e nome

```scss
@mixin caixa($espaco: 16px, $raio: 6px, $fundo: white) {
  padding: $espaco;
  border-radius: $raio;
  background: $fundo;
}

.a { @include caixa; }
.b { @include caixa(24px); }
.c { @include caixa($fundo: ivory); }     // só este muda
```
```css
.a {
  padding: 16px;
  border-radius: 6px;
  background: white;
}

.b {
  padding: 24px;
  border-radius: 6px;
  background: white;
}

.c {
  padding: 16px;
  border-radius: 6px;
  background: ivory;
}
```

> [!sim] Prefira chamar pelo nome
>
> `caixa(24px, 6px, ivory)` obriga a decorar a ordem. `caixa($fundo: ivory)` se explica sozinho.

## Quantos vierem

```scss
@mixin suavizar($propriedades...) {
  transition-property: $propriedades;
  transition-duration: 200ms;
}

.botao { @include suavizar(background-color, color, transform); }
```
```css
.botao {
  transition-property: background-color, color, transform;
  transition-duration: 200ms;
}
```

## Espalhar uma lista ou um mapa

As reticências também fazem o contrário: abrem um valor já pronto na chamada.

```scss
@mixin caixa($espaco: 16px, $raio: 6px) {
  padding: $espaco;
  border-radius: $raio;
}

$grande: (espaco: 32px, raio: 12px);

.painel { @include caixa($grande...); }
```
```css
.painel {
  padding: 32px;
  border-radius: 12px;
}
```

> [!atencao] A ordem no `@mixin`
>
> Primeiro os obrigatórios, depois os com padrão, e as reticências por último.
