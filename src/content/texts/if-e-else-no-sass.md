> [!analogia] A escolha antes da viagem
>
> Você olha a previsão **em casa** e põe na mala o casaco ou a bermuda. Chegando lá, só existe o que você levou. O `@if` decide na hora de fazer a mala, e não durante o passeio.

## Na prática

```scss
$tema: escuro;

.botao {
  @if $tema == claro {
    background: #fff;
    color: #333;
  } @else if $tema == escuro {
    background: #333;
    color: #fff;
  } @else {
    background: #ccc;
    color: #000;
  }
}
```
```css
.botao {
  background: #333;
  color: #fff;
}
```

Só o trecho do tema escuro existe no CSS.

> [!atencao] Isso não é um botão de trocar tema
>
> Quem abre a página recebe o que foi decidido na compilação. Para alternar claro e escuro na tela, use [variáveis CSS](/conceitos/tema-claro-e-escuro).

## Comparar

| Operador | Significa |
| --- | --- |
| `==` e `!=` | Igual e diferente |
| `<`, `<=`, `>`, `>=` | Menor e maior, só para números |
| `and`, `or`, `not` | E, ou, negação |

**O que é falso:** só `false` e `null`. O `0`, o `""` e a lista vazia são **verdadeiros**, ao contrário do JavaScript.

## Está na lista?

Para saber se um valor existe em uma lista, use `list.index`. Ele devolve a **posição** ou `null`:

```scss
@use "sass:list";

$temas-escuros: noite, grafite;
$tema: noite;

.cartao {
  @if not list.index($temas-escuros, $tema) {
    border: 1px solid #333;
  } @else {
    border: 1px solid #ccc;
  }
}
```
```css
.cartao {
  border: 1px solid #ccc;
}
```

> [!nao] `index` não procura dentro de um texto
>
> Ele procura um **item em uma lista**. Para achar um pedaço de texto, use `string.index("modo-escuro", "escuro")`.

## Em uma linha

Para escolher só um valor, há o `if()`, com a mesma sintaxe da função do CSS:

```scss
$compacto: true;

.linha { padding: if(sass($compacto): 4px; else: 12px); }
```
```css
.linha {
  padding: 4px;
}
```

> [!atencao] A forma antiga
>
> `if($compacto, 4px, 12px)` ainda compila, com aviso, e está obsoleta desde a versão 1.95.
