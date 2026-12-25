> [!definicao]
>
> Imagem responsiva é aquela em que o navegador **escolhe o arquivo** mais adequado à tela. O celular baixa um pequeno, e o monitor, um grande.

```animacao
escolha-do-srcset
```

## Mesma imagem, vários tamanhos

```html-vivo redimensionar
<img
  src="/exemplos/paisagem-800.svg"
  srcset="/exemplos/paisagem-400.svg 400w, /exemplos/paisagem-800.svg 800w"
  sizes="100vw"
  alt="Lago entre montanhas" width="800" height="533">
```

```css-oculto
img { max-width: 100%; height: auto; }
```

- **`srcset`:** os arquivos e a **largura real** de cada um. `400w` significa 400 pixels de largura.
- **`sizes`:** quanto espaço a imagem vai ocupar. `100vw` é a largura inteira da tela.
- **`src`:** a reserva para navegadores antigos.

Você dá as opções, e o navegador decide. Ele considera o tamanho e a densidade da tela: em um celular 3x, uma imagem de 300 pixels pede um arquivo de 900.

> [!atencao] Reduzi a janela e o arquivo não mudou
>
> Se o maior já foi baixado, o navegador continua com ele. Isso é bom: baixar um menor seria desperdício.

### Quando a imagem não ocupa a tela toda

Aqui ela usa a tela inteira no celular e 400 pixels no computador:

```html
<img src="foto-800.avif"
     srcset="foto-400.avif 400w, foto-800.avif 800w, foto-1600.avif 1600w"
     sizes="(max-width: 600px) 100vw, 400px"
     alt="Pão sendo cortado" width="1600" height="1067">
```

O navegador precisa do `sizes` porque ele escolhe a imagem **antes** de ler o CSS.

---

## Outro formato ou outro corte — com picture

```html-vivo redimensionar
<picture>
  <source media="(max-width: 400px)" srcset="/exemplos/paisagem-vertical.svg"
          width="300" height="400">
  <img src="/exemplos/paisagem.svg" alt="Lago entre montanhas"
       width="600" height="400">
</picture>
```

```css-oculto
img { max-width: 100%; height: auto; }
```

Escolha **Celular** acima: a imagem troca para uma versão vertical, em que a montanha continua visível. Isso se chama **direção de arte**.

O mesmo elemento oferece formatos em ordem de preferência:

```html
<picture>
  <source srcset="foto.avif" type="image/avif">
  <source srcset="foto.webp" type="image/webp">
  <img src="foto.jpg" alt="Pão sendo cortado" width="800" height="533">
</picture>
```

O navegador usa o **primeiro** `<source>` que ele entende.

> [!nao] picture sem img
>
> O `<picture>` só escolhe o arquivo. Quem aparece na página é o `<img>` de dentro, e é nele que ficam o `alt` e as medidas.

> [!sim] Precisa fazer isso à mão?
>
> Não em um projeto grande. Ferramentas como o componente `Image` do Next.js geram os tamanhos e escrevem o `srcset`.
