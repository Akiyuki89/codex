> [!analogia] O café da máquina
>
> A máquina vem ajustada para café médio. Se você não aperta nada, sai médio. Se escolhe "forte" **antes** de apertar o botão, sai forte. Depois que o café caiu no copo, não adianta mais.

## Na prática

```scss _botao.scss
$cor: gray !default;
$raio: 4px !default;

.botao {
  background: $cor;
  border-radius: $raio;
}
```

```scss main.scss
@use "botao" with ($cor: teal);
```
```css
.botao {
  background: teal;
  border-radius: 4px;
}
```

`$cor` foi trocada. `$raio` ficou no padrão.

## As regras

- **Só com `!default`:** configurar uma variável sem ele dá erro.
- **Na primeira carga:** o módulo roda uma vez só. O segundo `@use` com valores diferentes falha.
- **Nomes privados ficam de fora:** o que começa com `-` ou `_` não deve ser configurado.

> [!dominio] É assim que bibliotecas funcionam
>
> Temas do Bootstrap, por exemplo, nascem dessa ideia: a biblioteca declara tudo com `!default`, e o seu projeto passa as próprias cores antes de carregá-la.
