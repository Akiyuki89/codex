> [!definicao]
>
> `<video>` mostra um vídeo com o **player do próprio navegador**. Funciona como o `<audio>`, com tamanho e capa.

```html-vivo
<video controls width="480" height="270" preload="metadata">
  <source src="/exemplos/amanhecer.webm" type="video/webm">
  <a href="/exemplos/amanhecer.webm">Baixar o vídeo (WebM)</a>
</video>
```

```css-vivo
video { max-width: 100%; height: auto; }
```

## Formatos

```html
<video controls width="1280" height="720" poster="capa.jpg">
  <source src="aula.webm" type="video/webm">
  <source src="aula.mp4" type="video/mp4">
</video>
```

- **MP4 com H.264:** toca em todos os navegadores e aparelhos. É a reserva obrigatória.
- **WebM com VP9 ou AV1:** arquivos menores com a mesma qualidade.

O formato do arquivo é só a **embalagem**. O que importa para tocar é o **codec** que está dentro, como H.264 ou AV1.

## Atributos

- **`poster`:** a imagem mostrada antes do play.
- **`width` e `height`:** reservam o espaço, como nas imagens.
- **`preload="metadata"`:** baixa só a duração e o tamanho até a pessoa dar o play.
- **`loop`:** repete sem parar.

## Vídeo de fundo — as quatro palavras

```html
<video autoplay muted loop playsinline src="fundo.mp4"></video>
```

Sem `muted`, o navegador **bloqueia** o `autoplay`. Sem `playsinline`, o iPhone abre o vídeo em tela cheia.

> [!atencao] Movimento sem fim
>
> Se o vídeo toca sozinho por mais de cinco segundos, dê um jeito de pausar. Respeite também quem ativou “reduzir movimento” no sistema.

> [!nao] Hospedar vídeos longos no seu servidor
>
> Um vídeo de uma hora em um arquivo só não se adapta à internet de cada pessoa. Serviços como YouTube, Vimeo ou Cloudflare Stream entregam em pedaços e ajustam a qualidade na hora.
