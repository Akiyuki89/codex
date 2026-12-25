> [!definicao]
>
> O formato define **como a imagem é comprimida** e o que ela suporta, como transparência e animação. A escolha certa deixa a página muito mais leve.

## Primeiro, a grande divisão

### Bitmap

Uma grade de **pixels**: JPEG, PNG, GIF, WebP e AVIF. Ampliar demais deixa a imagem borrada.

### Vetor

Uma lista de **formas**: SVG. Fica nítido em qualquer tamanho.

---

## Os formatos

| Formato | Compressão | Transparência | Animação | Bom para |
| --- | --- | --- | --- | --- |
| AVIF | com ou sem perda | sim | sim | Fotos, com o menor arquivo |
| WebP | com ou sem perda | sim | sim | Fotos e imagens em geral |
| JPEG | com perda | não | não | Fotos, como reserva |
| PNG | sem perda | sim | não | Capturas de tela e originais |
| SVG | texto | sim | sim | Ícones, logotipos, gráficos |
| GIF | sem perda, 256 cores | só total | sim | Quase nada hoje |

**Com perda** quer dizer que detalhes pouco visíveis são jogados fora. Salvar um JPEG várias vezes piora a imagem a cada vez.

## Como escolher

```ramos
O que é a imagem?
Ícone ou logotipo: SVG
Foto: AVIF ou WebP
Captura de tela ou texto nítido: PNG ou WebP sem perda
Animação longa: vídeo, e não GIF
```

AVIF e WebP funcionam em todos os navegadores atuais. Se você ainda precisa atender versões antigas, ofereça um JPEG de reserva com o elemento [`<picture>`](/conceitos/imagens-responsivas).

> [!atencao] GIF animado pesa muito
>
> Um GIF de poucos segundos pode passar de 5 MB. O mesmo trecho em vídeo fica bem menor. Use `<video autoplay muted loop playsinline>`.

> [!nao] PNG para foto
>
> Como ele não descarta nada, uma foto em PNG pode ficar várias vezes maior que em JPEG, sem diferença visível.

## Reduza antes de publicar

Uma foto de celular tem mais de 4.000 pixels de largura. Se ela aparece com 800, redimensione e comprima antes. O **Squoosh**, do Google, faz isso no navegador e mostra o antes e o depois.
