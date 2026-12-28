> [!definicao]
>
> Testar 3D não é comparar imagens ponto a ponto. É conferir **o que a página promete**: a foto vem antes, a venda continua quando algo falha, e nada fica guardado sem necessidade.

> [!analogia] O eletricista e o gerador
>
> O hospital tem um gerador para quando faltar luz. O eletricista não olha para ele e diz “parece bom”. Uma vez por mês, ele **desliga a chave geral** e conta os segundos até a luz voltar. Gerador que nunca foi ligado é só um móvel pesado.

```animacao
chave-geral-do-hospital-threejs
```

## Sem navegador

```ts testes/nucleo.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Mesh, Vector3 } from 'three'
import { detalhes, luminaria } from '../ferramentas/luminaria.ts'
import { criarNitidez } from '../src/nucleo/nitidez.ts'
import { aproximar, chegou, frente, mover } from '../src/nucleo/orbita.ts'

test('a câmera nunca passa do chão, do teto nem de dentro da peça', () => {
  let olhar = frente
  for (let i = 0; i < 200; i++) olhar = mover(olhar, { altura: -0.3, zoom: 0.8 })
  assert.deepEqual([olhar.altura, olhar.distancia], [0.05, 1])
})

test('o giro dura o mesmo tempo a 30 e a 120 quadros por segundo, e termina', () => {
  const alvo = mover(frente, { giro: 1 })
  const depois = (quadros: number, porSegundo: number) => {
    let olhar = frente
    for (let i = 0; i < quadros; i++) olhar = aproximar(olhar, alvo, 1 / porSegundo)
    return olhar
  }
  assert.ok(Math.abs(depois(6, 30).giro - depois(24, 120).giro) < 1e-9)
  assert.ok(chegou(depois(60, 60), alvo))
})

test('a nitidez baixa com quadros lentos e não fica indo e voltando', () => {
  const nitidez = criarNitidez(2)
  const mandar = (ms: number, vezes: number) => Array.from({ length: vezes }, () => nitidez.quadro(ms)).filter((n) => n !== null)
  assert.deepEqual(mandar(40, 8), [1.5])
  assert.deepEqual(mandar(8, 1000), [], 'subir de novo traria a lentidão de volta')
})

test('nenhuma parte da luminária está do avesso', () => {
  for (const voltas of Object.values(detalhes)) {
    for (const parte of luminaria(voltas).children as Mesh[]) {
      const pontos = parte.geometry.getAttribute('position')
      const indice = parte.geometry.index!
      const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()]
      let volume = 0 // numa peça virada para fora, a soma dá positivo
      for (let i = 0; i < indice.count; i += 3) {
        a.fromBufferAttribute(pontos, indice.getX(i))
        b.fromBufferAttribute(pontos, indice.getX(i + 1))
        c.fromBufferAttribute(pontos, indice.getX(i + 2))
        volume += a.dot(b.cross(c)) / 6
      }
      assert.ok(volume > 0, `${parte.name} com ${voltas} voltas`)
    }
  }
})
```

O último teste é filho daquele defeito da peça do avesso. Ele soma o volume de cada parte, nos três níveis.

## Com navegador

```ts testes/pagina.test.ts
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright'
import { servir } from '../ferramentas/servir.ts'

let site: Awaited<ReturnType<typeof servir>>
let navegador: Browser
const abrirNavegador = (args: string[]) => chromium.launch({ executablePath: process.env.CHROMIUM, args })
before(async () => {
  site = await servir()
  navegador = await abrirNavegador(['--enable-unsafe-swiftshader'])
})
after(async () => {
  await navegador.close()
  site.fechar()
})

/** Conta os desenhos e o que está guardado na placa, sem que a página precise saber do teste. */
const espiar = () => {
  const conta = { desenhos: 0, guardados: 0 }
  const gl = WebGL2RenderingContext.prototype as unknown as Record<string, (...a: unknown[]) => unknown>
  const contar = (nome: string, qual: keyof typeof conta, quanto: number) => {
    const original = gl[nome]!
    gl[nome] = function (this: unknown, ...a) {
      conta[qual] += quanto
      return original.apply(this, a)
    }
  }
  contar('drawElements', 'desenhos', 1)
  for (const nome of ['Buffer', 'Texture']) {
    contar(`create${nome}`, 'guardados', 1)
    contar(`delete${nome}`, 'guardados', -1)
  }
  Object.assign(globalThis, { conta })
}
const conta = (aba: Page) => aba.evaluate(() => ({ ...(globalThis as unknown as { conta: { desenhos: number; guardados: number } }).conta }))

async function abrir({ onde = navegador, falha = '', ...opcoes }: BrowserContextOptions & { onde?: Browser; falha?: string } = {}) {
  const aba = await (await onde.newContext(opcoes)).newPage()
  const pedidos: string[] = []
  const erros: string[] = []
  aba.on('request', (pedido) => pedidos.push(new URL(pedido.url()).pathname))
  aba.on('pageerror', (erro) => erros.push(erro.message))
  await aba.addInitScript(espiar)
  if (falha) await aba.route(falha, (rota) => rota.abort())
  await aba.goto(site.endereco)
  return { aba, pedidos, erros }
}
const no3d = (aba: Page) => aba.locator('body[data-modo="3d"]').waitFor({ timeout: 30_000 })
/** Espera a página ficar 400 ms sem desenhar. Se ela nunca para, isso é um defeito. */
const parar = async (aba: Page) => {
  await aba.waitForLoadState('networkidle')
  const fim = Date.now() + 15_000
  for (let antes = -1, agora = 0; antes !== agora; ) {
    assert.ok(Date.now() < fim, 'a página não para de desenhar')
    antes = agora
    await aba.waitForTimeout(400)
    agora = (await conta(aba)).desenhos
  }
}

test('a foto vem primeiro, e a peça simples antes da completa', async () => {
  const { aba, pedidos } = await abrir()
  await no3d(aba)
  await parar(aba)
  const ordem = ['/fotos/barro-fosco.webp', '/vitrine3d.js', '/modelos/simples.glb', '/modelos/completa.glb'].map((p) => pedidos.indexOf(p))
  assert.ok(ordem.every((lugar, i) => lugar > (ordem[i - 1] ?? -1)), pedidos.join(' '))
})

test('se a completa não chega, a simples continua servindo', async () => {
  const { aba, erros } = await abrir({ falha: '**/completa.glb' })
  await no3d(aba)
  await parar(aba)
  assert.equal(await aba.locator('body').getAttribute('data-modo'), '3d')
  assert.deepEqual(erros, [])
})

test('se nenhum modelo chega, a foto fica e a compra segue', async () => {
  const { aba, erros } = await abrir({ falha: '**/*.glb' })
  await aba.getByText('Este aparelho não mostra 3D').waitFor()
  await aba.getByLabel('Noite').check()
  assert.match((await aba.locator('#foto').getAttribute('src'))!, /noite-fosco/)
  assert.deepEqual(erros, [])
})

test('num navegador sem WebGL, as fotos têm todas as opções', async () => {
  const sem = await abrirNavegador(['--disable-3d-apis'])
  const { aba } = await abrir({ onde: sem })
  await aba.getByText('Este aparelho não mostra 3D').waitFor()
  for (const cor of ['Barro', 'Musgo', 'Noite']) {
    for (const acabamento of ['Fosco', 'Metálico']) {
      await aba.getByLabel(cor).check()
      await aba.getByLabel(acabamento).check()
      await aba.waitForFunction(() => {
        const foto = document.querySelector<HTMLImageElement>('#foto')!
        return foto.complete && foto.naturalWidth > 0
      })
    }
  }
  await sem.close()
})

test('quem pede menos movimento decide se quer o 3D, e nele nada desliza', async () => {
  const { aba, pedidos } = await abrir({ reducedMotion: 'reduce' })
  await aba.waitForLoadState('networkidle')
  assert.ok(!pedidos.includes('/vitrine3d.js'), 'nem baixou o 3D')
  await aba.getByRole('button', { name: 'Ver em 3D' }).click()
  await no3d(aba)
  await parar(aba)
  const porTecla = async () => {
    const antes = (await conta(aba)).desenhos
    await aba.locator('#palco').press('ArrowRight')
    await parar(aba)
    return (await conta(aba)).desenhos - antes
  }
  const umQuadro = 9 // quatro partes na cena, quatro na sombra e o chão
  assert.ok((await porTecla()) <= umQuadro)
})

test('o teclado gira a peça, e parada ela não desenha nada', async () => {
  const { aba } = await abrir()
  await no3d(aba)
  await parar(aba)
  const antes = await aba.locator('#palco').screenshot()
  await aba.locator('#palco').press('ArrowLeft')
  await parar(aba)
  assert.ok(!antes.equals(await aba.locator('#palco').screenshot()))
  const { desenhos } = await conta(aba)
  await aba.waitForTimeout(1500)
  assert.equal((await conta(aba)).desenhos, desenhos)
})

test('trocar de cor sessenta vezes não guarda nada novo na placa', async () => {
  const { aba } = await abrir()
  await no3d(aba)
  await aba.getByLabel('Metálico').check()
  await parar(aba)
  const { guardados } = await conta(aba)
  for (let i = 0; i < 20; i++) for (const cor of ['Barro', 'Musgo', 'Noite']) await aba.getByLabel(cor).check()
  await parar(aba)
  assert.equal((await conta(aba)).guardados, guardados)
})

test('se o sistema toma a placa de vídeo, a foto volta com a mesma escolha', async () => {
  const { aba, erros } = await abrir()
  await no3d(aba)
  await aba.getByLabel('Musgo').check()
  await aba.evaluate(() => document.querySelector<HTMLCanvasElement>('#palco')!.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext())
  await aba.getByText('O 3D parou').waitFor()
  assert.match((await aba.locator('#foto').getAttribute('src'))!, /musgo-fosco/)
  await aba.getByLabel('Noite').check()
  assert.deepEqual(erros, [])
})
```

Três ideias valem para qualquer página com 3D:

- **Contar por fora.** A função `espiar` envolve os comandos do WebGL antes de a página carregar. Cada `create` soma e cada `delete` subtrai.
- **Esperar o silêncio.** A função `parar` aguarda 400 milissegundos sem desenho. Se a página nunca descansa, isso já é o defeito.
- **Derrubar de verdade.** A extensão `WEBGL_lose_context` existe para isto: simular a perda da placa. E a opção `--disable-3d-apis` abre um navegador sem WebGL nenhum.

```text npm test
✔ a câmera nunca passa do chão, do teto nem de dentro da peça
✔ o giro dura o mesmo tempo a 30 e a 120 quadros por segundo, e termina
✔ a nitidez baixa com quadros lentos e não fica indo e voltando
✔ nenhuma parte da luminária está do avesso
✔ a foto vem primeiro, e a peça simples antes da completa
✔ se a completa não chega, a simples continua servindo
✔ se nenhum modelo chega, a foto fica e a compra segue
✔ num navegador sem WebGL, as fotos têm todas as opções
✔ quem pede menos movimento decide se quer o 3D, e nele nada desliza
✔ o teclado gira a peça, e parada ela não desenha nada
✔ trocar de cor sessenta vezes não guarda nada novo na placa
✔ se o sistema toma a placa de vídeo, a foto volta com a mesma escolha
ℹ tests 12
ℹ pass 12
```

## Quem testa os testes

| Defeito plantado | Quem acusou |
| --- | --- |
| Ignorar o pedido de menos movimento | O teste das teclas sem deslize |
| Desenhar sem parar | O limite de espera do `parar` |
| Não tratar a falha da peça completa | O teste do modelo que não chega |
| Esquecer de avisar a perda da placa | O teste do contexto perdido |
| Guardar uma forma nova a cada troca de cor | O contador de memória |
| Virar o perfil da peça | O teste do volume |

## Antes de publicar

A pasta `dist/` é um site comum, só com arquivos. Qualquer hospedagem serve.

- [ ] `npm run tipos` e `npm test` passam.
- [ ] As fotos mostram o modelo atual.
- [ ] O servidor entrega `.glb` com o tipo `model/gltf-binary`.
- [ ] Arquivos `.js` e `.css` saem comprimidos.
- [ ] A página foi aberta num celular comum, com a rede do celular.
- [ ] A página foi usada só com o teclado.
- [ ] Preço, medidas e botão de compra estão em texto, fora do `canvas`.

## Para ir além

1. **Fio e tomada.** Modele o fio com `TubeGeometry` e faça-o encostar no chão.
2. **Duas distâncias.** Implemente a folga entre níveis na loja e escreva o teste que faz a câmera tremer na divisa.
3. **Na sua mesa.** Muitos celulares abrem um `.glb` em realidade aumentada. Pesquise o elemento `model-viewer` e coloque o botão.

> [!atencao] O que ficou de fora
>
> Não publicamos o site nem o testamos em celular, no Firefox ou no Safari. Não medimos numa placa de vídeo de verdade, e a pinça com dois dedos não tem teste. O carrinho e o pagamento também não estão aqui: a vitrine termina na escolha.

> [!atencao] O que levar daqui
>
> Mostre a foto primeiro, a peça simples depois e a completa por último. Desenhe só quando algo muda, devolva o que pegou da placa e teste a queda de propósito.
