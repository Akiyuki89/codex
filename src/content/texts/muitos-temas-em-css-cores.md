> [!definicao]
>
> Um **tema** é um conjunto de decisões: qual tinta serve de fundo, de texto, de alerta. As peças perguntam pela **função** (“a cor do alerta”), e nunca pela tinta (“o vermelho 45”).

> [!analogia] As placas do teatro
>
> No camarim, as roupas estão etiquetadas pelo papel: **“vilão”, “rainha”, “guarda”**. Se amanhã a peça se passar no futuro, a figurinista troca as roupas nos cabides. As etiquetas ficam. O ator procura “rainha” e veste o que estiver lá.

```animacao
cabides-do-teatro-css
```

## As tintas

```css estilos/tokens/paleta.css
/* Matéria-prima. Só temas.css pode usar o que está aqui. */
:root {
  --folha-20: oklch(0.28 0.06 150);
  --folha-45: oklch(0.45 0.11 150);
  --folha-80: oklch(0.82 0.12 150);
  --barro-20: oklch(0.29 0.06 45);
  --barro-45: oklch(0.47 0.12 45);
  --barro-80: oklch(0.82 0.1 55);
  --cinza-0: oklch(1 0 0);
  --cinza-5: oklch(0.965 0.004 130);
  --cinza-35: oklch(0.86 0.01 130);
  --cinza-60: oklch(0.47 0.015 130);
  --cinza-70: oklch(0.74 0.012 130);
  --cinza-85: oklch(0.31 0.012 130);
  --cinza-90: oklch(0.25 0.012 130);
  --cinza-95: oklch(0.18 0.01 130);
  --sede-45: oklch(0.5 0.17 30);
  --sede-80: oklch(0.81 0.1 35);
  --agua-45: oklch(0.49 0.11 240);
  --agua-80: oklch(0.82 0.08 235);
}
```

`oklch` descreve a cor por três números que fazem sentido para o olho: **claridade**, força e tom. Duas cores com a mesma claridade parecem igualmente claras, mesmo que uma seja verde e a outra laranja. Isso ajuda a trocar de marca sem estragar a leitura.

## As decisões

```css estilos/tokens/temas.css
/* Decisões. Os componentes só conhecem os nomes daqui. */
:root {
  color-scheme: light dark;

  --marca-clara: var(--folha-45);
  --marca-escura: var(--folha-80);

  --fundo: light-dark(var(--cinza-5), var(--cinza-95));
  --superficie: light-dark(var(--cinza-0), var(--cinza-90));
  --texto: light-dark(var(--cinza-95), var(--cinza-5));
  --texto-suave: light-dark(var(--cinza-60), var(--cinza-70));
  --borda: light-dark(var(--cinza-35), var(--cinza-85));
  --marca: light-dark(var(--marca-clara), var(--marca-escura));
  --sobre-marca: light-dark(var(--cinza-0), var(--cinza-95));
  --alerta: light-dark(var(--sede-45), var(--sede-80));
  --informe: light-dark(var(--agua-45), var(--agua-80));
  --foco: var(--informe);

  --espaco: 1rem;
  --raio: 0.75rem;
  --traco: 1px;
  --rapido: 160ms;
  --calmo: 420ms;
}

[data-tema='claro'] { color-scheme: light; }
[data-tema='escuro'] { color-scheme: dark; }

[data-marca='barro'] {
  --marca-clara: var(--barro-45);
  --marca-escura: var(--barro-80);
  --marca: light-dark(var(--marca-clara), var(--marca-escura));
  --raio: 0.25rem;
}

@media (prefers-contrast: more) {
  :root {
    --texto-suave: var(--texto);
    --borda: var(--texto);
    --marca-clara: var(--folha-20);
    --traco: 2px;
  }
  [data-marca='barro'] { --marca-clara: var(--barro-20); }
}

@media (prefers-reduced-motion: reduce) {
  :root { --rapido: 0.01ms; --calmo: 0.01ms; }
}
```

Acompanhe um botão:

**De onde vem a cor**

```fluxo
.botao pede --marca
--marca diz: light-dark(clara, escura)
O navegador olha color-scheme e escolhe a clara
--marca-clara aponta para --folha-45
--folha-45 é uma tinta em oklch
```

**`color-scheme: light dark`** manda seguir o aparelho. Pôr `data-tema="escuro"` no `<html>` muda só o `color-scheme`, e todas as linhas com `light-dark()` viram de uma vez. De brinde, barras de rolagem e campos do navegador também escurecem.

## Uma marca nova

A segunda marca cabe em um bloco: duas tintas e um canto mais reto. A linha `--marca: light-dark(…)` aparece de novo por um motivo. Uma propriedade que usa `var()` é resolvida **no elemento em que foi escrita** e desce pronta para os filhos. Com a repetição, `data-marca` funciona também num pedaço da página, e não só no `<html>`.

## Contraste reforçado

`prefers-contrast: more` chega quando a pessoa ligou isso no aparelho. Não criamos um terceiro desenho. Trocamos três decisões: texto suave vira texto forte, a borda aparece mais e a marca usa a tinta mais escura.

## Contas, e não olhômetro

Para texto comum, a recomendação mais usada (WCAG, nível AA) pede razão de contraste de pelo menos **4,5**. São dois temas, duas marcas e dois níveis de contraste: oito combinações, com oito pares de cores em cada uma. Ninguém confere 64 pares a olho a cada mudança.

O teste pinta cada cor num ponto de `canvas`, lê os valores que o navegador realmente usou e faz a conta:

```text
✔ todo texto se lê, em toda combinação de tema, marca e contraste
```

O programa está no [último artigo](/conceitos/muitos-temas-em-css-testes-e-entrega). Se alguém clarear uma tinta, ele diz qual par ficou ruim e em qual tema.

> [!nao] Dar nome pela cor
>
> `--verde` parece claro até a marca virar laranja, e aí `--verde: orange` fica no código para sempre. `--marca` continua verdadeiro com qualquer tinta.

> [!atencao] Quantas decisões?
>
> Temos dez cores com função. Sistemas grandes chegam a centenas, com nomes como `--cor-borda-botao-secundario-foco`, e ninguém lembra qual usar. Crie um token quando **duas** peças precisarem mudar juntas. Antes disso, é só um valor.
