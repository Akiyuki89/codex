> [!analogia] A lacuna do formulário
>
> "Eu, _______, declaro que…". O texto é fixo, e a lacuna recebe o nome de cada pessoa. O `#{ }` é essa lacuna.

## Onde ela é obrigatória

```scss
$lado: left;
$nome: destaque;
$marca: #0b7a5b;

.cartao-#{$nome} {           // no seletor
  margin-#{$lado}: 16px;     // no nome da propriedade
  --cor: #{$marca};          // no valor de uma variável CSS
}
```
```css
.cartao-destaque {
  margin-left: 16px;
  --cor: #0b7a5b;
}
```

> [!atencao] O esquecimento clássico
>
> ```scss
> :root { --cor: $marca; }     // vai para o navegador assim, com o cifrão
> ```
>
> Em variáveis CSS, o Sass **não** troca o valor sozinho, porque ali quase qualquer texto é válido. Não há erro: a cor só não aparece.

## Onde ela sobra

```scss
$espaco: 16px;

.caixa {
  padding: $espaco;                        // basta isso
  width: calc(100% - #{$espaco * 2});      // funciona
  height: calc(100% - $espaco * 2);        // também, e é mais limpo
}
```
```css
.caixa {
  padding: 16px;
  width: calc(100% - 32px);
  height: calc(100% - 32px);
}
```

> [!nao] Montar unidade com texto
>
> `#{$n}px` parece `10px`, mas é um **texto**. A próxima conta falha. Multiplique: `$n * 1px`.
