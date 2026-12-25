É comum várias regras pegarem o mesmo elemento. Se elas mudam propriedades diferentes, todas valem. Se mudam **a mesma**, há um conflito.

> [!definicao]
>
> **Cascata** é a sequência de critérios que o navegador usa para escolher **um** valor vencedor.

## A ordem dos critérios

Ele testa um de cada vez e **para no primeiro que desempata**.

```fluxo
Origem e !important
Estilo inline (atributo style)
Camadas (@layer)
Especificidade
Proximidade (@scope)
Ordem no código: vence a última
```

- **Origem:** as suas regras vencem as do navegador. Com `!important`, a ordem se inverte.
- **Camadas:** a declarada por último vence, e o que está fora de camadas vence todas.
- **Especificidade:** só conta quando os critérios de cima empatam.

```animacao
quem-vence-na-cascata
```

## Na prática

```css-vivo
.texto { color: blue; }
p      { color: red; }      /* vem depois, mas pesa menos */
.texto { font-weight: bold; }
.nota  { color: green; }    /* mesmo peso de .texto, e vem depois: vence */
```

```html-vivo
<p class="texto nota">Verde e em negrito.</p>
```

A cor teve conflito, e `.nota` venceu por vir por último. O negrito não teve conflito, então valeu também.

> [!atencao] A ordem que conta é a do CSS
>
> `class="texto nota"` e `class="nota texto"` dão o mesmo resultado. O que importa é a ordem das regras na folha de estilos.

## E se nenhuma regra definir o valor?

Aí entra a [herança](/conceitos/heranca-no-css): o elemento usa o valor do pai, se a propriedade for do tipo que herda. Se não for, usa o valor inicial.
