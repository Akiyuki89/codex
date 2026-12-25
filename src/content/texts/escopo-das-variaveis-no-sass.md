> [!analogia] O apelido dentro de casa
>
> Dentro da sua casa, "Chefe" é o cachorro. Na empresa, "Chefe" é outra pessoa. O mesmo nome vale coisas diferentes conforme a porta que você atravessou.

## Local e global

```scss
$cor: teal;            // vale no arquivo inteiro

.cartao {
  $cor: crimson;       // outra variável, só daqui de dentro
  color: $cor;
}

.rodape { color: $cor; }
```
```css
.cartao {
  color: crimson;
}

.rodape {
  color: teal;
}
```

A de fora continuou `teal`. A de dentro sumiu quando as chaves fecharam.

## A exceção: condições e laços

`@if`, `@each`, `@for` e `@while` **não** criam uma variável nova quando ela já existe no mesmo contexto. É isso que permite preparar um valor antes de usar:

```scss
$tema: escuro;

.pagina {
  $fundo: white;
  @if $tema == escuro {
    $fundo: #111;      // altera a $fundo de .pagina
  }
  background: $fundo;
}
```
```css
.pagina {
  background: #111;
}
```

## O `!global`

```scss
$total: 0;

@mixin contar {
  $total: $total + 1 !global;
}

@include contar;
@include contar;

.resultado { order: $total; }
```
```css
.resultado {
  order: 2;
}
```

> [!atencao] Último recurso
>
> Uma variável global que qualquer mixin altera é uma lousa pública: ninguém sabe quem apagou. Prefira [passar o valor como parâmetro](/conceitos/argumentos-de-mixins) ou devolvê-lo com uma [função](/conceitos/funcoes-proprias-no-sass).
