> [!analogia] A calculadora que entende receita
>
> "2 xícaras + 1 xícara" dá 3 xícaras. "2 xícaras + 3 ovos" não faz sentido, e a calculadora reclama. O Sass faz conta **com a unidade junto**.

## As quatro operações

```scss
@use "sass:math";

$largura: 100px;
$espaco: 10px;

.caixa {
  width: $largura + 20px;
  height: $largura - 30px;
  margin: $espaco * 2;
  font-size: math.div($largura, 5);
}
```
```css
.caixa {
  width: 120px;
  height: 70px;
  margin: 20px;
  font-size: 20px;
}
```

> [!atencao] A barra não divide mais
>
> Exemplos antigos escrevem `$largura / 5`. No Sass 2, isso vira o texto `100px / 5`, porque a barra é um separador do CSS, como em `font: 16px/1.5`. Use `math.div()` ou `calc()`.

```scss
$largura: 100px;

.barra { width: $largura / 5; }          // não é uma conta
.certo { width: calc($largura / 5); }    // é
```
```css
.barra {
  width: 100px / 5;
}

.certo {
  width: 20px;
}
```

## Unidades

| Conta | Resultado |
| --- | --- |
| `10px + 5` | `15px` |
| `1in + 1cm` | Converte e soma |
| `10px + 1em` | **Erro:** só o navegador sabe quanto vale 1em |
| `10px * 2px` | **Erro no CSS:** daria px ao quadrado |
| `math.div(10px, 2px)` | `5`, sem unidade |

> [!nao] Espaço faz diferença
>
> `$a - $b` é uma conta. `$a -$b` é proibido no Sass 2, por ser ambíguo. `$a-$b` procura uma variável de nome `$a-`. Escreva com espaço dos dois lados.

## Funções prontas

```scss
@use "sass:math";

$valor: 5.567;

.contas {
  --arredondado: #{math.round($valor)};
  --para-baixo: #{math.floor($valor)};
  --absoluto: #{math.abs(-$valor)};
  --porcentagem: #{math.percentage(math.div(1, 4))};
}
```
```css
.contas {
  --arredondado: 6;
  --para-baixo: 5;
  --absoluto: 5.567;
  --porcentagem: 25%;
}
```

> [!atencao] `percentage` multiplica por cem
>
> `math.percentage(0.25)` dá `25%`. Com `5.567`, daria `556.7%`.

## Sass ou `calc()`?

| A conta | Use |
| --- | --- |
| Tem todos os valores conhecidos | Sass: o CSS já recebe o resultado |
| Mistura unidades: `100% - 240px` | `calc()`: só o navegador sabe a resposta |
| Usa uma variável CSS | `calc()` |
