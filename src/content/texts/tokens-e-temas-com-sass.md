> [!analogia] A planta e o interruptor
>
> O Sass é o eletricista: na obra, passa todos os fios, os da luz branca e os da amarela. As variáveis CSS são o interruptor: quem mora na casa escolhe na hora.

```animacao
sass-mapa-vira-variavel
```

## Do mapa às variáveis

```scss-vivo
$temas: (
  claro: (fundo: #ffffff, texto: #1b2430, marca: #0b7a5b),
  escuro: (fundo: #10151d, texto: #f5f7fa, marca: #67f5c5),
);

@each $tema, $cores in $temas {
  [data-tema="#{$tema}"] {
    @each $nome, $valor in $cores {
      --#{$nome}: #{$valor};
    }
  }
}

.cartao {
  background: var(--fundo);
  color: var(--texto);
  border: 2px solid var(--marca);
}
```
```css-vivo
[data-tema=claro] {
  --fundo: #ffffff;
  --texto: #1b2430;
  --marca: #0b7a5b;
}

[data-tema=escuro] {
  --fundo: #10151d;
  --texto: #f5f7fa;
  --marca: #67f5c5;
}

.cartao {
  background: var(--fundo);
  color: var(--texto);
  border: 2px solid var(--marca);
}
```
```html-vivo
<div class="cartao" data-tema="claro">Tema claro</div>
<div class="cartao" data-tema="escuro">Tema escuro</div>
```

```css-oculto
.cartao { padding: 16px; border-radius: 8px; margin-bottom: 8px; }
```

O `.cartao` foi escrito **uma vez** e funciona nos dois. No projeto, o atributo `data-tema` vai no `<html>`.

## Quem faz o quê

| | Sass | CSS |
| --- | --- | --- |
| Guardar a lista de temas | ✓ | |
| Gerar o código repetido | ✓ | |
| Falhar se um nome não existe | ✓ | |
| Trocar com a página aberta | | ✓ |
| Seguir o sistema da pessoa | | ✓ com `prefers-color-scheme` |

> [!sim] Dois níveis de nome
>
> A **paleta** diz o que é: `verde-600`. O **papel** diz para que serve: `marca`, `perigo`, `fundo`. Os componentes usam só os papéis. Assim, o tema escuro muda o papel, e a paleta fica.

> [!nao] Uma folha de estilos por tema
>
> Gerar `claro.css` e `escuro.css` com `@if $tema` duplica tudo e obriga a baixar outro arquivo na troca.
