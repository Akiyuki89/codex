> [!definicao]
>
> O **`NgOptimizedImage`** é uma diretiva para o `<img>`. Você troca `src` por **`ngSrc`**, e ela cuida do que quase todo mundo esquece: adiar as fotos de baixo, apressar a principal e reservar o espaço.

> [!analogia] O fotógrafo da festa
>
> Ele não entrega o mesmo pôster gigante para todos. Para a carteira, uma **3 por 4**; para a parede, a grande. A foto dos noivos sai **primeiro**; as da mesa do fundo podem esperar. E a moldura já está pendurada, com o tamanho certo.

```animacao
fotografo-da-festa-angular
```

## Trocar uma palavra

```ts galeria.ts
import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-galeria',
  imports: [NgOptimizedImage],
  template: `
    <img ngSrc="/fotos/clinica.jpg" width="1200" height="600" priority alt="Fachada da clínica" />
    <img ngSrc="/fotos/pipoca.jpg" width="400" height="300" alt="Pipoca no sofá" />
  `,
  styles: `
    img {
      max-width: 100%;
      height: auto;
    }
  `,
})
export class Galeria {}
```

O que cada uma ganhou no HTML:

| Atributo | A primeira, com `priority` | A segunda |
| --- | --- | --- |
| `loading` | `eager`: agora | `lazy`: quando chegar perto |
| `fetchpriority` | `high` | `auto` |

O **`priority`** é para a imagem que domina a primeira tela. Em desenvolvimento, o Angular avisa no console se você esqueceu dela.

> [!nao] `priority` em todas
>
> Quando tudo é urgente, nada é. Use em uma, ou duas.

## Largura e altura

Os números são o tamanho **do arquivo**, ou pelo menos a mesma proporção. Com eles, o navegador guarda o lugar antes de a foto chegar, e o texto não pula. Sem eles, vem o erro `NG02954`, e a mensagem diz o que falta. O `height: auto` no CSS deixa a foto encolher sem distorcer.

Não sabe o tamanho? Use `fill`, e a foto preenche o elemento de fora:

```html
<div style="position: relative; height: 240px">
  <img ngSrc="/fotos/pipoca.jpg" fill style="object-fit: cover" alt="Pipoca no sofá" />
</div>
```

O elemento de fora precisa de `position`, porque a foto se prende nele.

## O tamanho certo para cada tela

Sem ajuda, um celular baixa a mesma foto de 1200 pixels. Um **serviço de imagens** corta sob demanda, e o **loader** ensina o Angular a pedir:

```ts app.config.ts
import { IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';
import { ApplicationConfig } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [
    {
      provide: IMAGE_LOADER,
      useValue: ({ src, width }: ImageLoaderConfig) =>
        `https://imagens.bichobom.example/${src}${width ? `?w=${width}` : ''}`,
    },
  ],
};
```

```ts foto.ts
import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-foto',
  imports: [NgOptimizedImage],
  template: `<img ngSrc="mingau.jpg" width="200" height="200" alt="Mingau" />`,
})
export class Foto {}
```

O HTML sai com um [`srcset`](/conceitos/imagens-responsivas), a lista de tamanhos para o navegador escolher:

```text srcset
https://imagens.bichobom.example/mingau.jpg?w=200 1x, https://imagens.bichobom.example/mingau.jpg?w=400 2x
```

Há loaders prontos para Cloudflare, Cloudinary, ImageKit, Imgix e Netlify, como `provideNetlifyLoader()`.

> [!sim] Foto que muda de largura com a tela
>
> Diga quanto ela ocupa: `sizes="(max-width: 700px) 100vw, 50vw"`. Sem o `sizes`, ela é tratada como tamanho fixo.

## O que ele não faz

> [!nao] Achar que ele comprime o arquivo
>
> Sem loader, a foto de 5 MB continua com 5 MB. A diretiva muda **quando** e **como** pedir. Exporte em WebP ou AVIF, ou use um serviço.

> [!atencao] Ícone e desenho
>
> Para um logo em SVG pequeno, o `<img src>` comum basta. A diretiva vale para foto.
