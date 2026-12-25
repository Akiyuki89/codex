> [!analogia] O endereço
>
> "Rua, número, apartamento" sempre na mesma ordem. Aprendida a ordem, você lê qualquer endereço, até de uma cidade onde nunca esteve.

```animacao
tw-nome-da-classe
```

## As partes

```text
md : hover : bg - sky - 700 / 50
│     │      │     │     │    └─ transparência: 50%
│     │      │     │     └────── tom: 700
│     │      │     └──────────── cor: sky
│     │      └────────────────── o quê: fundo
│     └───────────────────────── quando: mouse em cima
└─────────────────────────────── quando: tela média ou maior
```

## Lados e eixos

| Letra | Lado | Exemplo |
| --- | --- | --- |
| `t` `b` `l` `r` | Cima, baixo, esquerda, direita | `mt-4`, `pl-2` |
| `x` `y` | Os dois lados, em cima e embaixo | `px-4`, `py-2` |
| `s` `e` | Início e fim da leitura | `ps-4`, `me-2` |

## As abreviações mais comuns

| Classe | Propriedade |
| --- | --- |
| `p-` `m-` | `padding`, `margin` |
| `w-` `h-` `size-` | Largura, altura, as duas |
| `bg-` `text-` `border-` | Fundo, texto, borda |
| `font-` `leading-` `tracking-` | Peso ou família, altura da linha, espaço entre letras |
| `rounded-` `shadow-` | Cantos, sombra |
| `z-` `top-` `inset-` | Empilhamento e posição |

## Sinais especiais

```html
<div class="-mt-2">          <!-- valor negativo -->
<div class="w-[327px]">      <!-- valor livre -->
<div class="bg-(--minha-cor)"> <!-- uma variável CSS -->
<div class="p-4!">           <!-- força, com !important -->
```

> [!dominio] `text-` faz duas coisas
>
> `text-lg` é tamanho e `text-red-600` é cor. O Tailwind separa pelo que vem depois do traço.
