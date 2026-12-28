> [!definicao]
>
> Um **componente** é uma peça que funciona em qualquer lugar. Ele tem uma parte pública, que os outros podem mexer, e uma parte de dentro, que ninguém precisa conhecer.

> [!analogia] O rádio do carro
>
> Por fora há três botões: volume, estação, liga. Por dentro, centenas de peças. Você troca de estação sem abrir o painel, e a fábrica troca o miolo **sem mudar os botões**. Um componente que deixa mexer em tudo é um rádio com os fios para fora.

```animacao
botoes-do-radio-css
```

## O botão

```css estilos/componentes/botao.css
.botao {
  --_cor: var(--botao-cor, var(--marca));

  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-block-size: 2.75rem;
  padding: 0.5rem 1rem;
  border: 2px solid var(--_cor);
  border-radius: var(--raio);
  background: var(--_cor);
  color: var(--sobre-marca);
  font-weight: 650;
  cursor: pointer;
  transition: transform var(--rapido), opacity var(--rapido);

  &:hover { opacity: 0.88; }
  &:active { transform: scale(0.97); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }

  &[data-tipo='vazado'] {
    background: transparent;
    color: var(--_cor);
  }
}
```

A primeira linha é o segredo da peça:

| Pedaço | Leitura |
| --- | --- |
| `--botao-cor` | A regulagem **pública**. Quem usa pode definir |
| `var(--marca)` | O que vale se ninguém mexer |
| `--_cor` | O resultado, de uso interno. O traço baixo avisa: não toque |

Com isso, `--botao-cor: var(--alerta)` em **qualquer** elemento em volta muda a cor do botão e, no tipo vazado, também a do texto. Quem pede não precisa saber quantas propriedades usam a cor.

## A etiqueta

```css estilos/componentes/etiqueta.css
.etiqueta {
  --_cor: var(--etiqueta-cor, var(--texto-suave));

  display: inline-block;
  padding: 0.1rem 0.6rem;
  border: var(--traco) solid currentColor;
  border-radius: 999px;
  color: var(--_cor);
  font-size: 0.875rem;
  font-weight: 650;
  white-space: nowrap;
}
```

`currentColor` faz a borda acompanhar o texto. Uma decisão a menos para manter igual.

## O medidor

```css estilos/componentes/medidor.css
/* --nivel vai de 0 a 1 e vem do HTML: style="--nivel: 0.4" */
.medidor {
  block-size: 0.6rem;
  border-radius: 999px;
  overflow: hidden;
  background: var(--borda);

  &::before {
    content: '';
    display: block;
    block-size: 100%;
    background: var(--medidor-cor, var(--informe));
    transform: scaleX(var(--nivel, 0));
    transform-origin: 0 50%;
    transition: transform var(--calmo) ease-out;
  }

  &:dir(rtl)::before { transform-origin: 100% 50%; }
}
```

`--nivel` é um **dado**, e por isso vem do HTML. O CSS cuida de como mostrá-lo. A barra usa `transform`, e não `width`, por um motivo que aparece no [artigo do movimento](/conceitos/muitos-temas-em-css-movimento).

## O campo

```css estilos/componentes/campo.css
.campo {
  display: grid;
  gap: 0.25rem;
  font-weight: 600;

  & > :is(input, select) {
    min-block-size: 2.75rem;
    padding-inline: 0.75rem;
    border: var(--traco) solid var(--texto-suave);
    border-radius: var(--raio);
    background: var(--superficie);
    font-weight: 400;
  }

  /* O campo reage ao que está dentro dele, sem ninguém pôr uma classe. */
  &:has(:user-invalid) {
    color: var(--alerta);

    & > :is(input, select) { border-color: currentColor; border-width: 2px; }
  }
}
```

- **`:has(:user-invalid)`** lê: “se dentro de mim houver um campo errado”. O rótulo e a borda mudam juntos, sem script e sem classe extra.
- **`:user-invalid`** espera a pessoa mexer. O antigo `:invalid` já nasce vermelho, e ninguém gosta de levar bronca antes de começar.

## Estado mora no HTML

| Em vez de | Use | Por quê |
| --- | --- | --- |
| `.botao--desativado` | `:disabled` | O teclado e o leitor de tela também ficam sabendo |
| `.vaso--seco` | `[data-estado='seco']` | Um estado por vez: não dá para ter dois sem querer |
| `.janela--aberta` | `[open]` | O navegador já põe e tira |

Assim o CSS não inventa um estado que o resto da página desconhece.

## O que não está aqui

Nenhuma peça tem `margin` por fora, `position` nem largura fixa. **Onde** ela fica é assunto do leiaute. É por isso que o mesmo botão serve no vaso, no topo e na janela.

O conferente do projeto lê estes arquivos e recusa um token que não seja uma decisão nem tenha o nome da peça. Escreva `var(--espacco)`, e ele avisa: “usa --espacco, que não existe”. O navegador ficaria calado.

> [!nao] Uma regulagem para tudo
>
> `--botao-borda-superior-direita-raio` não é flexibilidade, é transferir o trabalho. Se três páginas pedem o mesmo ajuste, ele virou um **tipo** do botão, como `data-tipo="vazado"`, e merece nome.

> [!atencao] E o `@scope`?
>
> Ele limita regras a um pedaço da página e resolve bem o caso de um estilo que não deve descer até um conteúdo de terceiros. Aqui, nomes próprios por peça já evitam a colisão, então ele ficou de fora.
