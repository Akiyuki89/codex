> [!definicao]
>
> O elemento `<track>` liga ao vídeo um arquivo de **legendas** no formato **WebVTT**. O botão de legendas aparece nos controles do player.

```html-vivo
<video controls width="480" height="270">
  <source src="/exemplos/amanhecer.webm" type="video/webm">
  <track kind="captions" src="/exemplos/legendas.vtt" srclang="pt-BR"
         label="Português" default>
</video>
```

```css-oculto
video { max-width: 100%; height: auto; }
```

Dê o play: a legenda aparece na parte de baixo.

## O arquivo WebVTT

É um texto simples, com o tempo de cada fala:

```text legendas.vtt
WEBVTT

00:00.000 --> 00:01.400
O sol nasce atrás da montanha.

00:01.400 --> 00:03.000
E sobe até o alto do céu.
```

A primeira linha é sempre `WEBVTT`, e há uma **linha em branco** entre os blocos. O ponto separa os milésimos, e não a vírgula.

## Os atributos do track

- **`kind`:** o tipo do texto.
- **`src`:** o caminho do arquivo `.vtt`.
- **`srclang`:** o idioma, como `pt-BR` ou `en`.
- **`label`:** o nome que aparece no menu do player.
- **`default`:** começa ligado.

| `kind` | Para que serve |
| --- | --- |
| `captions` | Falas **e sons**: “[porta bate]”. Para quem não ouve |
| `subtitles` | Tradução das falas. Para quem ouve, mas não entende o idioma |
| `chapters` | Títulos dos capítulos |
| `descriptions` | Descrição do que acontece na tela |

> [!atencao] A legenda não aparece?
>
> - Se o arquivo está em outro domínio, o vídeo precisa de `crossorigin` e o servidor precisa permitir.
> - Abrindo a página com `file://`, o navegador bloqueia o arquivo. Use um servidor local.

> [!sim] Revise a legenda automática
>
> Ela é um bom começo, mas erra nomes, siglas e pontuação. Uma legenda errada confunde mais do que ajuda.
