> [!definicao]
>
> `<audio>` toca um arquivo de som **sem plugin nem biblioteca**. Com o atributo `controls`, o navegador mostra o player.

```html-vivo
<audio controls src="/exemplos/sino.wav"></audio>
```

São três notas curtas. Aperte o play.

## Mais de um formato

```html
<audio controls>
  <source src="episodio.opus" type="audio/ogg; codecs=opus">
  <source src="episodio.mp3" type="audio/mpeg">
  <a href="episodio.mp3">Baixar o episódio (MP3, 12 MB)</a>
</audio>
```

O navegador usa o **primeiro** que consegue tocar. O `type` evita que ele baixe um arquivo só para descobrir que não serve. O link no final aparece apenas em navegadores que não conhecem o `<audio>`.

- **MP3:** toca em todos. Na dúvida, use só ele.
- **AAC (`.m4a`):** toca em todos e soa melhor no mesmo tamanho.
- **Opus:** o mais eficiente, ótimo para voz.
- **WAV:** sem compressão. Um minuto passa de 10 MB.

## Atributos

- **`controls`:** mostra os botões. Sem ele, o player fica **invisível**.
- **`loop`:** recomeça quando termina.
- **`muted`:** começa sem som.
- **`preload`:** `none` não baixa nada até o play, `metadata` baixa só a duração, e `auto` deixa o navegador decidir.

> [!nao] autoplay
>
> Som que começa sozinho assusta e atrapalha quem usa leitor de tela. Os navegadores **bloqueiam** o som até a pessoa interagir com a página.

> [!sim] Transcrição
>
> Coloque o texto do áudio na página ou em um link logo abaixo. Quem não ouve consegue ler, e o buscador encontra o conteúdo.
