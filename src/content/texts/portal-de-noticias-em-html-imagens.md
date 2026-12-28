> [!definicao]
>
> Uma **imagem responsiva** é um cardápio: o HTML lista os tamanhos e formatos que existem, e o navegador pede **um**. Só ele sabe a largura da tela, a densidade dos pixels e quais formatos entende.

> [!analogia] A loja de camisetas
>
> Você não compra o tamanho GG para dobrar e usar como P. A loja tem **vários tamanhos**, e a etiqueta diz qual é qual. Mandar a foto da câmera para o celular é entregar uma barraca de acampamento a quem pediu uma camiseta: serve, e ninguém consegue carregar.

```animacao
loja-de-camisetas-html
```

## O molde

```html moldes/partes/foto.html
<picture>
  {{#formatos}}
  <source type="{{mime}}" srcset="{{srcset}}" sizes="{{tamanhos}}">
  {{/formatos}}
  <img src="{{src}}" alt="{{alt}}" width="1200" height="800"
    {{#principal}}fetchpriority="high"{{/principal}}
    {{^principal}}loading="lazy" decoding="async"{{/principal}}>
</picture>
```

Preenchido, o trecho principal fica assim:

```html
<source type="image/avif"
  srcset="/fotos/ponte-400.avif 400w, /fotos/ponte-800.avif 800w, /fotos/ponte-1200.avif 1200w"
  sizes="(min-width: 60rem) 40rem, 100vw">
```

- **`srcset`** é o cardápio: “este arquivo tem 800 pixels de largura”.
- **`sizes`** diz quanto espaço a foto ocupa: a tela toda no celular, 40rem no computador. O navegador precisa disso porque escolhe a foto **antes** de ler o CSS.
- **`<source>`** vem em ordem de preferência. Quem não entende AVIF tenta WebP. Quem não entende nenhum usa o `<img>`, em JPEG.

A conta que o navegador faz num celular de 390 pixels com tela de densidade 2: precisa de 780, então pega a de 800.

## Reservar o lugar

`width="1200" height="800"` não obriga a foto a ter esse tamanho. Junto com `height: auto` no CSS, eles informam a **proporção**. O navegador guarda um retângulo certo e pinta o texto embaixo dele. Quando a foto chega, nada se mexe.

## Quem vem primeiro

| Foto | Atributo | Por quê |
| --- | --- | --- |
| A principal | `fetchpriority="high"` | Ela é a maior coisa da tela: quando ela aparece, a página parece pronta |
| As outras | `loading="lazy"` | Só são baixadas quando a pessoa chega perto |

Usar `loading="lazy"` também na principal é um engano comum: o navegador espera calcular a página para descobrir que ela está à vista, e a foto mais importante chega atrasada.

## O gerador

```js ferramentas/imagens.js
import { mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs'
import sharp from 'sharp'

const LARGURAS = [400, 800, 1200]
const nomes = JSON.parse(readFileSync('conteudo/noticias.json', 'utf8')).map((n) => n.foto.nome)
mkdirSync('originais', { recursive: true })
mkdirSync('fotos', { recursive: true })

/** Sem fotos suas em originais/, desenha uma paisagem com grão, do peso de uma foto de celular. */
async function inventar(nome, i) {
  const cor = (graus) => `hsl(${(i * 47 + graus) % 360} 55% 45%)`
  const morros = [0, 1, 2, 3].map((m) => `<path d="M0 ${800 + m * 190} Q600 ${450 + m * 200 + i * 30} 1200 ${820 + m * 180} T2400 ${760 + m * 190} V1600 H0Z" fill="${cor(m * 25)}"/>`)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1600"><rect width="2400" height="1600" fill="${cor(180)}"/><circle cx="${500 + i * 180}" cy="400" r="170" fill="${cor(60)}"/>${morros.join('')}</svg>`
  // Texturas de três tamanhos, para que a versão pequena também tenha detalhe a comprimir.
  const camadas = await Promise.all([300, 900, 2400].map(async (largura) => {
    const ruido = { create: { width: largura, height: (largura * 2) / 3, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 26 } } }
    return { input: await sharp(ruido).resize(2400, 1600).png().toBuffer(), blend: 'soft-light' }
  }))
  await sharp(Buffer.from(svg)).composite(camadas).jpeg({ quality: 85 }).toFile(`originais/${nome}.jpg`)
}

const existentes = new Set(readdirSync('originais'))
for (const [i, nome] of nomes.entries()) {
  if (!existentes.has(`${nome}.jpg`)) await inventar(nome, i)
  for (const largura of LARGURAS) {
    const menor = sharp(`originais/${nome}.jpg`).resize(largura, Math.round((largura * 2) / 3))
    await menor.clone().avif({ quality: 50 }).toFile(`fotos/${nome}-${largura}.avif`)
    await menor.clone().webp({ quality: 70 }).toFile(`fotos/${nome}-${largura}.webp`)
    await menor.clone().jpeg({ quality: 75, mozjpeg: true }).toFile(`fotos/${nome}-${largura}.jpg`)
  }
  const kb = (arquivo) => Math.round(statSync(arquivo).size / 1024)
  console.log(nome, 'original', kb(`originais/${nome}.jpg`), 'KB | 800 px: avif', kb(`fotos/${nome}-800.avif`), 'webp', kb(`fotos/${nome}-800.webp`), 'jpg', kb(`fotos/${nome}-800.jpg`))
}
```

Ponha suas fotos em `originais/`, com o nome que está no JSON. Se não houver, o programa desenha paisagens com textura, para o projeto rodar. **Os números deste projeto vêm desses desenhos**, que têm o peso de uma foto comum.

```text
ponte original 1031 KB | 800 px: avif 41 webp 49 jpg 52
escola original 1084 KB | 800 px: avif 42 webp 52 jpg 54
```

Leia com atenção: o grande corte, de 1.031 para 52 KB, veio do **tamanho**. O formato moderno tirou mais 11 KB. Em fotos reais, a diferença entre os formatos costuma variar bastante, então meça com as suas.

## O texto alternativo

| Foto | Bom `alt` |
| --- | --- |
| Informa algo | Descreva o que importa: “Ponte de ferro sobre um rio, com barcos parados” |
| É um botão | Diga a ação: “Buscar” |
| É só enfeite | Vazio: `alt=""`, e o leitor de tela pula |

Sem o atributo, muitos leitores de tela leem o **nome do arquivo**. “I M G, vinte e três, quarenta e um” não ajuda ninguém.

> [!nao] Diminuir a foto só com CSS
>
> `width: 390px` muda o quadro, e não o arquivo. O celular baixa 1 MB, monta a imagem inteira na memória e então encolhe. Você paga o preço cheio por uma miniatura.

> [!atencao] Quantos tamanhos?
>
> Três bastam para a maioria das páginas. Cada tamanho a mais é outro arquivo para gerar, guardar e manter em cache. Se o site tem milhares de fotos por dia, passe essa tarefa para um serviço de imagens, que gera cada versão no primeiro pedido.
