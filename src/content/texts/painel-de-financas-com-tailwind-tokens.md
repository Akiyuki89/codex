> [!definicao]
>
> Um **token** é uma decisão com nome. No Tailwind 4, cada token do bloco `@theme` vira uma família de classes: `--color-placa` cria `bg-placa`, `text-placa`, `border-placa`, `fill-placa`.

> [!analogia] Camisa um e camisa dois
>
> O time joga em casa de azul e fora de branco. O **número 10 continua sendo o 10**. O técnico não refaz a tática porque a camisa mudou. `bg-placa` é o número nas costas. Claro e escuro são os dois jogos de camisa.

```animacao
camisa-um-camisa-dois-tailwind
```

## O único CSS escrito à mão

```css src/estilo.css
@import 'tailwindcss' source('.');
@source '../index.html';

/* As decisões. Só aqui existe a palavra "escuro". */
:root {
  color-scheme: light;
  --fundo: #f4f6f9;
  --placa: #ffffff;
  --tinta: #17202c;
  --tinta-suave: #526072;
  --contorno: #d5dce5;
  --marca: #0f5f73;
  --sobre-marca: #ffffff;
  --entrou: #1f6fd0;
  --saiu: #c2570c;
  --estourou: #b42318;
}
:root[data-tema='escuro'] {
  color-scheme: dark;
  --fundo: #0c1118;
  --placa: #141a24;
  --tinta: #eaf0f7;
  --tinta-suave: #a3b1c2;
  --contorno: #2c3645;
  --marca: #6cc7dc;
  --sobre-marca: #06222a;
  --entrou: #5b9df0;
  --saiu: #e08340;
  --estourou: #ff8a7a;
}

/* As decisões viram classes: bg-placa, text-tinta-suave, fill-entrou... */
@theme inline {
  --color-*: initial;
  --color-transparent: transparent;
  --color-fundo: var(--fundo);
  --color-placa: var(--placa);
  --color-tinta: var(--tinta);
  --color-tinta-suave: var(--tinta-suave);
  --color-contorno: var(--contorno);
  --color-marca: var(--marca);
  --color-sobre-marca: var(--sobre-marca);
  --color-entrou: var(--entrou);
  --color-saiu: var(--saiu);
  --color-estourou: var(--estourou);
}

/* Um anel de foco só, para tudo que se alcança pelo teclado. */
@utility foco {
  &:focus-visible {
    outline: 3px solid var(--tinta);
    outline-offset: 2px;
  }
}
```

São três andares:

| Andar | Exemplo | Quem mexe |
| --- | --- | --- |
| Valor do tema | `--placa: #141a24` | Quem escolhe as cores |
| Token | `--color-placa: var(--placa)` | Quase ninguém |
| Classe | `bg-placa` | Todo mundo |

## Por que `inline`

Sem `inline`, o Tailwind criaria uma variável no topo da página com o valor já resolvido. Com ele, `bg-placa` escreve `var(--placa)` direto na regra. Assim, um pedaço da página pode ter outro tema.

## Por que apagar a paleta

`--color-*: initial` joga fora as cores de fábrica. `bg-red-500` deixa de existir neste projeto.

Isso parece duro e resolve uma discussão que se repete toda semana. Com a paleta inteira à mão, cada pessoa escolhe um cinza, e em seis meses há catorze. Com dez nomes, a pergunta muda de “qual cinza?” para “isto é texto suave ou contorno?”.

`transparent` precisou ser devolvida, porque também sumiu.

## Tema escuro sem `dark:`

O jeito mais visto é escrever as duas cores em cada elemento:

```html
<section class="border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
```

Funciona, e deixa cada peça responsável por lembrar do escuro. Aqui a peça escreve `border-contorno bg-placa`, e o tema troca os valores num lugar só.

As cores escuras foram **escolhidas**, e não invertidas. O azul das entradas é mais claro no escuro, para se destacar do fundo do mesmo jeito.

## Um anel de foco

`@utility foco` cria a classe `foco`, que todo elemento clicável usa. Se a cor do anel mudar, muda numa linha.

## O fundo que sumiu

Na primeira versão, o painel abriu com o **fundo errado**: um cinza do navegador no lugar do nosso. A classe `bg-fundo` estava no `<body>`, escrita certinha.

O Tailwind só gera o que **encontra lendo os arquivos**. Tínhamos escrito `source('.')`, que significa “olhe a pasta `src`”. O `index.html` fica fora dela. Nenhum erro, nenhum aviso.

```css
@import 'tailwindcss' source('.');
@source '../index.html';
```

A segunda linha resolveu. O [último artigo](/conceitos/painel-de-financas-com-tailwind-testes-e-entrega) tem um teste que acha esse tipo de sumiço sozinho.

> [!nao] Token com nome de cor
>
> `--color-azul` obriga a mentir no dia em que as entradas virarem verdes. `--color-entrou` continua verdade.

> [!atencao] Dez são poucos?
>
> Para este painel, bastaram. Acrescente um token quando **duas** peças precisarem mudar juntas. Token usado uma vez só é um valor com crachá.
