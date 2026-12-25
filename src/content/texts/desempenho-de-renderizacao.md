## Como a tela é desenhada

```fluxo
Estilo: quais regras valem
Layout: tamanho e posição
Pintura: cores, textos e sombras
Composição: junta as camadas
```

Mudar um valor refaz a etapa dele e **todas as seguintes**.

```animacao
etapas-da-renderizacao
```

| Você muda | O que é refeito |
| --- | --- |
| `width`, `top`, `font-size` | Layout, pintura e composição |
| `background`, `color` | Pintura e composição |
| `transform`, `opacity` | Em geral, só a composição |

Por isso, anime `translate` em vez de `left`, e `scale` em vez de `width`.

## content-visibility — pular o que não aparece

Em uma página longa, o navegador calcula tudo, até o rodapé que ninguém viu. Com `auto`, ele deixa para depois as seções fora da tela.

```css
.secao {
  content-visibility: auto;
  contain-intrinsic-size: auto 600px;   /* altura estimada até ser desenhada */
}
```

Sem a altura estimada, cada seção teria zero de altura, e a barra de rolagem ficaria pulando. O `auto` antes do número faz o navegador lembrar o tamanho real depois da primeira vez.

- **Continua acessível:** a busca na página, o Tab e os leitores de tela encontram o conteúdo.
- **Onde vale a pena:** comentários, listas longas, artigos extensos.
- **Onde evitar:** no que aparece logo ao abrir.

Funciona em todos os navegadores principais desde setembro de 2025. Nos antigos, a página só não ganha a melhoria.

## O que mais pesa

- **CSS que ninguém usa:** a página espera o arquivo chegar para aparecer. A aba Cobertura do DevTools mostra a sobra.
- **`@import` em cadeia:** um arquivo só descobre o outro depois de baixado. Use `<link>` ou junte na compilação.
- **Fontes demais:** dois pesos ou uma fonte variável.
- **Imagem sem tamanho:** o texto pula quando ela chega. Escreva `width` e `height`.

> [!nao] will-change em tudo
>
> Ele avisa que o elemento vai mudar e reserva memória. Em muitos elementos, deixa a página mais lenta. Use só em um problema medido, e tire depois.

> [!atencao] Seletor lento quase nunca é o motivo
>
> Trocar `div p` por uma classe não resolve uma página lenta. Meça primeiro, na aba Desempenho.
