> [!definicao]
>
> A página é dividida em três partes. O **núcleo** guarda as regras, a **cena** cuida do 3D e a **página** cuida de botões e avisos. A cena pode faltar, e o resto continua.

> [!analogia] O livro com encarte
>
> Um livro infantil vem com óculos coloridos para ver as figuras saltarem do papel. Quem perdeu os óculos lê a **mesma história**. Os óculos são um presente a mais. Se a história só existisse com eles, o livro estaria estragado no dia em que alguém sentasse em cima.

```animacao
livro-com-oculos-threejs
```

## O núcleo: o que se pode escolher

```ts src/nucleo/produto.ts
/** O que se pode escolher. Nada aqui sabe o que é 3D. */
export const cores = { barro: '#b4532a', musgo: '#5c7a3f', noite: '#2b3f66' } as const
export const acabamentos = { fosco: 'Fosco', metal: 'Metálico' } as const

export type Cor = keyof typeof cores
export type Acabamento = keyof typeof acabamentos
export type Escolha = { cor: Cor; acabamento: Acabamento; acesa: boolean }

export const inicial: Escolha = { cor: 'barro', acabamento: 'fosco', acesa: true }

export const ehCor = (texto: unknown): texto is Cor => typeof texto === 'string' && Object.hasOwn(cores, texto)
export const ehAcabamento = (texto: unknown): texto is Acabamento => typeof texto === 'string' && Object.hasOwn(acabamentos, texto)

/** A foto que mostra esta mesma escolha para quem não vai ver o 3D. */
export const foto = ({ cor, acabamento }: Escolha) => `fotos/${cor}-${acabamento}.webp`
```

A função `foto` é a ponte entre os dois mundos. Para cada escolha existe uma foto, e o nome dela sai daqui.

## A página: completa sem 3D

```html publico/index.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>Luminária Girassol</title>
    <link rel="stylesheet" href="estilo.css" />
  </head>
  <body data-modo="foto">
    <main>
      <div class="vitrine">
        <img id="foto" src="fotos/barro-fosco.webp" width="960" height="720" alt="Luminária de mesa com haste curva e cúpula redonda" />
        <canvas id="palco" tabindex="0" role="img" aria-label="Luminária em 3D. Setas giram, mais e menos aproximam."></canvas>
      </div>
      <form id="escolhas">
        <h1>Luminária Girassol</h1>
        <fieldset>
          <legend>Cor</legend>
          <label><input type="radio" name="cor" value="barro" checked /> Barro</label>
          <label><input type="radio" name="cor" value="musgo" /> Musgo</label>
          <label><input type="radio" name="cor" value="noite" /> Noite</label>
        </fieldset>
        <fieldset>
          <legend>Acabamento</legend>
          <label><input type="radio" name="acabamento" value="fosco" checked /> Fosco</label>
          <label><input type="radio" name="acabamento" value="metal" /> Metálico</label>
        </fieldset>
        <label><input type="checkbox" name="acesa" checked /> Acesa</label>
        <button id="ver-3d" type="button" hidden>Ver em 3D</button>
        <p id="aviso" role="status"></p>
      </form>
    </main>
    <script type="module" src="entrada.js"></script>
  </body>
</html>
```

As escolhas são botões de opção comuns, dentro de um formulário. O teclado e o leitor de tela já sabem usá-los.

```css publico/estilo.css
* { box-sizing: border-box; }
body { margin: 0; background: #e9e4dc; color: #2a241d; font: 1rem/1.5 system-ui, sans-serif; }
main { display: grid; gap: 1.5rem; max-width: 72rem; margin: auto; padding: 1rem; }
@media (width >= 50rem) { main { grid-template-columns: 2fr 1fr; align-items: center; } }

/* A foto e o canvas ocupam o mesmo lugar: a troca não empurra nada. */
.vitrine { display: grid; aspect-ratio: 4 / 3; }
.vitrine > * { grid-area: 1 / 1; width: 100%; height: 100%; border-radius: 1rem; }
#palco { opacity: 0; pointer-events: none; touch-action: pan-y; cursor: grab; }
[data-modo='3d'] #palco { opacity: 1; pointer-events: auto; }
[data-modo='foto'] #palco { visibility: hidden; }
@media (prefers-reduced-motion: no-preference) { #palco { transition: opacity 400ms; } }

fieldset { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; margin: 0 0 1rem; border: 1px solid #a3988a; border-radius: 0.5rem; }
label { display: inline-flex; align-items: center; gap: 0.5rem; min-height: 2.75rem; }
button { min-height: 2.75rem; padding: 0 1rem; font: inherit; }
:focus-visible { outline: 3px solid #1c4e80; outline-offset: 2px; }
```

A foto e o `canvas` ficam na mesma célula da grade. Quando o 3D chega, ele aparece em cima da foto e **nada na página se mexe**.

## A entrada: a decisão

```ts src/pagina/entrada.ts
import { ehAcabamento, ehCor, foto, inicial, type Escolha } from '../nucleo/produto.ts'

const $ = <T extends Element>(seletor: string) => document.querySelector<T>(seletor)!
const imagem = $<HTMLImageElement>('#foto')
const aviso = $<HTMLElement>('#aviso')
const formulario = $<HTMLFormElement>('#escolhas')
const ver3d = $<HTMLButtonElement>('#ver-3d')

let escolha: Escolha = inicial
let vitrine: import('./vitrine3d.ts').Vitrine | null = null

/** A página inteira funciona só com fotos. O 3D entra por cima, se puder. */
formulario.addEventListener('change', () => {
  const dados = new FormData(formulario)
  const [cor, acabamento] = [dados.get('cor'), dados.get('acabamento')]
  escolha = { cor: ehCor(cor) ? cor : inicial.cor, acabamento: ehAcabamento(acabamento) ? acabamento : inicial.acabamento, acesa: dados.has('acesa') }
  imagem.src = foto(escolha)
  vitrine?.escolher(escolha)
})

function voltarParaFoto(motivo: string) {
  vitrine = null
  document.body.dataset.modo = 'foto'
  aviso.textContent = motivo
}

async function abrir3d() {
  ver3d.hidden = true
  aviso.textContent = 'Preparando o 3D…'
  try {
    // Só agora o Three.js é baixado. Quem fica nas fotos não paga por ele.
    const { abrirVitrine } = await import('./vitrine3d.ts')
    vitrine = await abrirVitrine($('#palco'), escolha, { aoPerder: () => voltarParaFoto('O 3D parou. Mostrando a foto.') })
    vitrine.escolher(escolha) // pode ter mudado enquanto carregava
    document.body.dataset.modo = '3d'
    aviso.textContent = 'Arraste para girar. No teclado, use as setas, + e −.'
  } catch {
    voltarParaFoto('Este aparelho não mostra 3D. As fotos têm todas as opções.')
  }
}

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches
const economia = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true
if (calmo || economia) {
  ver3d.hidden = false
  ver3d.addEventListener('click', abrir3d)
} else {
  // Espera a foto aparecer: ela é a primeira coisa que a pessoa vê.
  imagem.decode().catch(() => {}).then(abrir3d)
}
```

São três caminhos:

- **Normal:** espera a foto aparecer e abre o 3D sozinho.
- **Menos movimento ou economia de dados:** mostra o botão “Ver em 3D”. A pessoa decide.
- **Deu errado:** a mensagem explica, e as fotos seguem trocando.

O `import('./vitrine3d.ts')` é o que separa os arquivos. A entrada tem 647 bytes comprimidos. A parte 3D tem 163 KB, e quem fica nas fotos nem pede por ela.

## A montagem da cena

```ts src/pagina/vitrine3d.ts
import { criarLuminaria } from '../cena/luminaria.ts'
import { criarPalco } from '../cena/palco.ts'
import type { Escolha } from '../nucleo/produto.ts'
import { ligarGestos } from './gestos.ts'

export type Vitrine = { escolher(escolha: Escolha): void }

/** O único lugar que junta palco, luminária e gestos. Falha se não houver WebGL. */
export async function abrirVitrine(canvas: HTMLCanvasElement, escolha: Escolha, { aoPerder }: { aoPerder: () => void }): Promise<Vitrine> {
  const palco = criarPalco(canvas, { calmo: matchMedia('(prefers-reduced-motion: reduce)').matches })
  const luminaria = criarLuminaria(palco)
  let perdido = false
  // O sistema pode tomar a placa de vídeo de volta, por falta de memória ou bateria.
  canvas.addEventListener('webglcontextlost', () => {
    perdido = true
    palco.desmontar()
    aoPerder()
  }, { once: true })

  luminaria.escolher(escolha)
  await luminaria.carregar('simples')
  if (perdido) throw new Error('contexto perdido durante a carga')
  ligarGestos(canvas, palco.girar)
  luminaria.carregar('completa').catch(() => {}) // se falhar, a simples continua servindo
  return luminaria
}
```

O evento `webglcontextlost` avisa que o navegador perdeu a placa de vídeo. Acontece quando a memória aperta ou quando há abas demais com 3D. Sem tratamento, sobra um retângulo morto no meio da página.

> [!nao] Perguntar antes se existe WebGL
>
> É comum criar um `canvas` de teste só para ver se funciona. Isso gasta uma das poucas vagas de 3D que o navegador dá por página. É mais simples **tentar de verdade**: o Three.js lança um erro quando não consegue, e o `catch` volta para a foto.

> [!atencao] E voltar ao 3D depois da perda?
>
> O WebGL avisa quando a placa volta, no evento `webglcontextrestored`. Aqui ficamos na foto até a página ser aberta de novo. Para um jogo, valeria o trabalho de restaurar. Para uma vitrine, a foto resolve.
