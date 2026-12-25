Em um projeto grande, o reset, a biblioteca e os seus componentes disputam os mesmos elementos. Sem camadas, vence quem tem o seletor mais pesado, e começa a corrida por peso.

> [!definicao]
>
> `@layer` agrupa regras em **camadas com prioridade definida por você**. A camada é comparada **antes** da especificidade.

```css-vivo
@layer base, componentes;     /* a última vence */

@layer base {
  #comprar { background: crimson; }       /* pesa mais… */
}

@layer componentes {
  .botao { background: #0f766e; }         /* …mas esta vence */
}
```

```html-vivo
<button id="comprar" class="botao">Comprar</button>
```

```css-oculto
button { font: inherit; color: #fff; border: 0; border-radius: 8px; padding: 10px 16px; }
```

## Uma ordem que costuma funcionar

```css
@layer reset, terceiros, base, componentes, utilitarios;

@import url("biblioteca.css") layer(terceiros);
```

Declare a ordem **na primeira linha**. Depois disso, tanto faz em que ordem os blocos aparecem.

- **`reset`:** zera diferenças entre navegadores.
- **`terceiros`:** bibliotecas de fora. Qualquer regra sua vence.
- **`base`:** estilos das tags, como títulos e links.
- **`componentes`:** botões, cartões e menus.
- **`utilitarios`:** classes de uma função só, que devem ganhar das outras.

> [!atencao] Regras fora de camadas vencem todas
>
> Ao adotar `@layer` aos poucos, comece pelo reset e pelas bibliotecas. O seu CSS antigo, fora de camadas, continua ganhando.

> [!atencao] O !important inverte a ordem
>
> Entre regras importantes, vence a **primeira** camada, e as que estão em camadas vencem as de fora. Assim, um reset consegue proteger o que é essencial.

Funciona em todos os navegadores principais desde março de 2022.
