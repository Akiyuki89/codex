> [!analogia] "Eu mesmo"
>
> O `&` é o componente dizendo "eu". `&:hover` é "eu, com o mouse em cima". `.escuro &` é "eu, dentro de um lugar escuro".

```animacao
sass-e-comercial
```

## Os quatro usos

```scss
.botao {
  background: teal;

  &:hover { background: darkslategray; }    // estado
  &.ativo { outline: 2px solid gold; }      // junto com outra classe
  &--grande { padding: 16px 32px; }         // nome novo
  .escuro & { background: aquamarine; }     // dentro de outro
}
```
```css
.botao {
  background: teal;
}
.botao:hover {
  background: darkslategray;
}
.botao.ativo {
  outline: 2px solid gold;
}
.botao--grande {
  padding: 16px 32px;
}
.escuro .botao {
  background: aquamarine;
}
```

## Com e sem o &

| Você escreve | Vira | Significa |
| --- | --- | --- |
| `&:hover` | `.botao:hover` | O próprio botão com o mouse em cima |
| `:hover` | `.botao :hover` | Um **filho** do botão com o mouse em cima |
| `& + &` | `.botao + .botao` | Um botão logo depois de outro |
| `&__icone` | `.botao__icone` | Outra classe, com o nome continuado |

> [!atencao] O espaço que muda tudo
>
> `.botao :hover` tem um espaço. É a causa mais comum de "o hover não funciona no Sass". Escreva o `&`.

> [!dominio] A busca fica difícil
>
> Com `&__icone`, procurar por `botao__icone` no projeto não encontra nada. Em arquivos longos, escrever a classe inteira pode valer mais do que economizar cinco letras.
