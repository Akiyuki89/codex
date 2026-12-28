> [!definicao]
>
> O **contraste** entre duas cores vai de 1 (iguais) a 21 (preto no branco). A recomendação mais usada, a WCAG no nível AA, pede pelo menos **4,5** para texto comum. É uma conta, então uma função resolve.

> [!analogia] O giz e a lousa
>
> Giz branco na lousa verde se lê do fundo da sala. Giz amarelo na parede branca, nem da primeira fila. A professora não discute gosto: ela **olha a parede** e escolhe o giz. O Sass faz o papel da professora, em cada marca, a cada compilação.

```animacao
giz-e-lousa-sass
```

## O problema do café

O amarelo da Aurora é bonito no botão. Mas o botão de contorno e o preço usam a cor da marca como **letra**, sobre um fundo quase branco. Amarelo no branco não se lê.

Pedir à marca duas cores (“amarelo para fundo” e “amarelo para letra”) empurra a conta para quem não sabe fazê-la. Preferimos calcular.

## As funções

```scss src/nucleo/_cor.scss
@use 'sass:color';
@use 'sass:math';

/// Quanta luz a cor devolve, de 0 (preto) a 1 (branco), pela conta da WCAG.
@function -luminancia($cor) {
  $luz: color.to-space($cor, srgb-linear);
  @return 0.2126 * color.channel($luz, 'red') + 0.7152 * color.channel($luz, 'green') + 0.0722 * color.channel($luz, 'blue');
}

/// De 1 (iguais) a 21 (preto no branco).
@function contraste($a, $b) {
  $a: -luminancia($a);
  $b: -luminancia($b);
  @return math.div(math.max($a, $b) + 0.05, math.min($a, $b) + 0.05);
}

/// Preto ou branco: o que se lê melhor em cima desta cor. Um dos dois sempre passa de 4,5.
@function sobre($cor) {
  $branco: contraste($cor, #fff);
  $preto: contraste($cor, #000);
  @return if(sass($branco >= $preto): #fff; else: #000);
}

/// Volta para o rgb que toda tela mostra, com números inteiros.
@function -em-rgb($cor) {
  $cor: color.to-space(color.to-gamut($cor, $space: rgb, $method: local-minde), rgb);
  @return rgb(math.round(color.channel($cor, 'red')) math.round(color.channel($cor, 'green')) math.round(color.channel($cor, 'blue')));
}

@function -com-luz($cor, $luz) {
  @return -em-rgb(color.change($cor, $lightness: $luz, $space: oklch));
}

/// A cor mais próxima da original que ainda se lê sobre o fundo.
@function legivel($cor, $fundo, $minimo: 4.5) {
  @if contraste($cor, $fundo) >= $minimo { @return $cor; }

  // Em fundo claro a cor escurece; em fundo escuro, clareia.
  $serve: if(sass(sobre($fundo) == #000): 0%; else: 100%);
  $falha: color.channel($cor, 'lightness', $space: oklch);
  @if contraste(-com-luz($cor, $serve), $fundo) < $minimo {
    @error 'Nenhum tom de #{$cor} chega a #{$minimo} de contraste sobre #{$fundo}.';
  }
  // Corta a distância ao meio dez vezes: sobra menos de 0,1% de erro.
  @for $_ from 1 through 10 {
    $meio: math.div($serve + $falha, 2);
    @if contraste(-com-luz($cor, $meio), $fundo) >= $minimo { $serve: $meio; }
    @else { $falha: $meio; }
  }
  @return -com-luz($cor, $serve);
}

/// Um passo de luz para o lado do texto que vai em cima: o botão muda e continua legível.
@function vizinha($cor) {
  $luz: color.channel($cor, 'lightness', $space: oklch);
  $passo: if(sass(sobre($cor) == #fff): -8%; else: 8%);
  @return -com-luz($cor, math.clamp(0%, $luz + $passo, 100%));
}

/// Um fundo com 12% da cor. Clarinho o bastante para o texto comum continuar legível.
@function lavada($cor, $fundo) {
  @return -em-rgb(color.mix($cor, $fundo, 12%, $method: oklab));
}
```

| Função | Pergunta | Para a Aurora |
| --- | --- | --- |
| `contraste` | Quanto estas duas se separam? | |
| `sobre` | Letra preta ou branca em cima desta cor? | Preta sobre o amarelo |
| `legivel` | Qual é o tom mais próximo que serve de letra? | `rgb(152, 108, 0)`, um mostarda |
| `vizinha` | Como o botão fica quando o mouse passa? | Um amarelo mais claro |
| `lavada` | Que fundo suave combina? | Um creme |

## Como `legivel` procura

**Achar o tom sem tentar todos**

```fluxo
A cor original falha: ela é o limite de cima
Preto passa: ele é o limite de baixo
Tenta o meio do caminho
Passou? O meio vira o novo limite que serve
Falhou? O meio vira o novo limite que falha
Dez rodadas depois, os dois limites quase se tocam
```

É o jogo de adivinhar um número entre 1 e 1000 ouvindo “maior” ou “menor”: dez perguntas bastam. Escurecer 0,1% por vez até passar também chega lá, com centenas de contas.

A procura mexe só na **claridade**, no espaço `oklch`. Ele separa claridade, força e tom, e o mostarda continua parente do amarelo. Em `hsl`, dois tons com a mesma luz no número podem parecer bem diferentes para o olho.

`color.to-gamut` traz de volta para a tela as cores que a conta inventou e nenhum monitor `rgb` mostra.

## O defeito que o sorteio achou

A primeira versão de `sobre` escolhia entre branco e um **quase preto**, `#111`. Fica mais elegante. Os três botões passavam, e achamos que estava pronto.

O teste sorteia duzentas cores a cada execução. Numa delas, a melhor opção ficou em **4,38**. Era um tom médio: escuro demais para o `#111` e claro demais para o branco.

Com preto puro, isso não acontece. No pior tom possível, preto e branco empatam em cerca de 4,58, que ainda passa. Trocamos `#111` por `#000`, e a promessa virou verdade para **qualquer** cor.

> [!nao] Confiar no olho de quem desenhou
>
> Quem escolheu a cor já sabe o que está escrito no botão, e o cérebro completa. Seu monitor é bom, a sala tem cortina. A conta imagina o celular barato no sol do meio-dia.

> [!atencao] O que a conta não vê
>
> A WCAG 2 trata mal alguns pares, sobretudo com fundo escuro, e o contraste não diz nada sobre letra fina ou miúda. Passar em 4,5 é o **mínimo**. E quem não distingue vermelho de verde ainda precisa de um texto ou ícone ao lado da cor.
