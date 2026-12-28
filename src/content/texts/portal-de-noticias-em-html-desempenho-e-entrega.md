> [!definicao]
>
> Medimos **peso**, **LCP** (quando a maior parte da tela aparece) e **CLS** (quanto a página pula). E contamos o que um cronômetro não vê: dá para chegar à notícia sem mouse?

> [!analogia] A bicicleta emprestada
>
> O fabricante testa a bicicleta na pista lisa, com um atleta. Empreste-a a quem vai usar: na **ladeira de paralelepípedos, com chuva e uma sacola no guidão**. O computador de quem programa é a pista lisa. O celular simples no ônibus é a ladeira.

```animacao
ladeira-de-paralelepipedos-html
```

## A versão comum

As mesmas notícias, com erros que você já viu em sites de verdade:

```js medir/ingenua.js
import { readFileSync } from 'node:fs'

/** A mesma capa, com as mesmas notícias, do jeito que muita página é escrita. */
export function capaIngenua(noticias) {
  const cartao = (n) => `
    <div class="cartao" onclick="location.href='/noticia/${n.slug}'">
      <img src="/originais/${n.foto.nome}.jpg">
      <div class="editoria">${n.editoria}</div>
      <div class="titulo">${n.titulo}</div>
      <div>${n.resumo}</div>
    </div>`
  return `<!doctype html>
<html>
<head>
  <title>Portal</title>
  <meta name="viewport" content="width=device-width">
  <link rel="stylesheet" href="/ingenua.css">
</head>
<body>
  <div class="topo">
    <div class="marca" onclick="location.href='/'">Portal do Bairro</div>
    <input placeholder="Buscar"><div class="botao">Buscar</div>
  </div>
  <div class="grade">${noticias.map(cartao).join('')}</div>
  <script>
    // O aviso urgente chega de outro servidor, um segundo depois, e empurra a página.
    setTimeout(() => {
      const aviso = document.createElement('div')
      aviso.className = 'urgente'
      aviso.innerHTML = 'Urgente: Chuva forte deve durar até sexta'
      document.querySelector('.grade').before(aviso)
    }, 1000)
  </script>
</body>
</html>`
}

export function extrasDaIngenua() {
  const noticias = JSON.parse(readFileSync('conteudo/noticias.json', 'utf8'))
  const extras = {
    '/ingenua': { tipo: 'text/html; charset=utf-8', corpo: capaIngenua(noticias) },
    '/ingenua.css': { tipo: 'text/css', corpo: `${readFileSync('publico/estilo.css', 'utf8')}.titulo { font-size: 1.25rem; font-weight: 700 }` },
  }
  for (const { foto } of noticias) extras[`/originais/${foto.nome}.jpg`] = { tipo: 'image/jpeg', corpo: readFileSync(`originais/${foto.nome}.jpg`) }
  return extras
}
```

## Quem mede

```js medir/medir.js
import { once } from 'node:events'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { montar } from '../src/servidor.js'
import { extrasDaIngenua } from './ingenua.js'

const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const servidor = montar({ arquivoDeComentarios: join(tmpdir(), 'portal-medir.jsonl'), extras: extrasDaIngenua() })
servidor.listen(0, '127.0.0.1')
await once(servidor, 'listening')
const raiz = `http://127.0.0.1:${servidor.address().port}`
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })

/** Um celular simples numa rede 4G ruim: 1,6 Mb por segundo e 150 ms de ida e volta. */
async function abrirNoCelular(caminho) {
  const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, bypassCSP: true })
  const pagina = await contexto.newPage()
  const cdp = await contexto.newCDPSession(pagina)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6e6 / 8), uploadThroughput: (0.75e6 / 8) })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  const rede = { bytes: 0, pedidos: 0 }
  cdp.on('Network.loadingFinished', (e) => {
    rede.bytes += e.encodedDataLength
    rede.pedidos++
  })
  await pagina.addInitScript(() => {
    window.medidas = { lcp: 0, cls: 0 }
    new PerformanceObserver((l) => (window.medidas.lcp = l.getEntries().at(-1).startTime)).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((l) => l.getEntries().forEach((e) => e.hadRecentInput || (window.medidas.cls += e.value))).observe({ type: 'layout-shift', buffered: true })
  })
  await pagina.goto(raiz + caminho, { timeout: 100_000 })
  await pagina.waitForTimeout(1500)
  return { contexto, pagina, rede }
}

async function medir(caminho) {
  const { contexto, pagina, rede } = await abrirNoCelular(caminho)
  const { lcp, cls } = await pagina.evaluate(() => window.medidas)
  const abrir = { ...rede }
  let tabs = 0
  do {
    await pagina.keyboard.press('Tab')
    tabs++
  } while (tabs < 40 && !(await pagina.evaluate(() => document.activeElement.matches('.grade a'))))
  await pagina.addScriptTag({ path: axe })
  const falhas = await pagina.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id} (${v.nodes.length})`))
  await contexto.close()
  return {
    'KB para abrir': Math.round(abrir.bytes / 1024),
    pedidos: abrir.pedidos,
    'LCP (s)': +(lcp / 1000).toFixed(2),
    CLS: +cls.toFixed(3),
    'Tab até a 1ª notícia': tabs < 40 ? tabs : 'nunca',
    falhas: falhas.join(', ') || 'nenhuma',
  }
}

console.log({ ingênua: await medir('/ingenua'), otimizada: await medir('/') })
await navegador.close()
servidor.close()
servidor.closeAllConnections()
```

O Chromium finge uma rede de 1,6 Mb por segundo com 150 ms de ida e volta, e um processador quatro vezes mais lento.

```bash
npm run medir
```

Uma de três rodadas, com Node.js 26 e Chromium 159. As outras deram praticamente os mesmos valores.

| Medida | Comum | Este projeto |
| --- | --- | --- |
| Peso para abrir | 8.522 KB | 174 KB |
| Pedidos ao servidor | 10 | 6 |
| LCP | 31,99 s | 1,13 s |
| CLS | 0,071 | 0 |
| Tab até a primeira notícia | nunca | 11 |
| Falhas do verificador | 5 tipos | nenhuma |

## De onde veio cada ganho

| Mudança | Efeito |
| --- | --- |
| Foto no tamanho da tela | De cerca de 1 MB para 40 KB cada uma |
| `loading="lazy"` | Quatro das oito fotos nem foram pedidas |
| `fetchpriority="high"` | A foto principal não divide a rede em partes iguais |
| Estilo dentro da página | Uma viagem de 150 ms a menos antes de pintar |
| Aviso urgente no HTML | Nada empurra a página depois |

**O que surpreendeu:** esperávamos um CLS bem pior na versão comum, por faltarem as medidas das fotos. Neste teste, o navegador soube a altura delas antes da primeira pintura, e o pulo veio só do aviso urgente. O valor 0,071 fica até dentro do que o Google chama de bom, que é 0,1. Com as fotos em outro servidor, mais lento para começar a responder, a história seria outra. Reservar o espaço custa dois atributos e tira a sorte da conta.

**O que quase não ajuda:** minificar o HTML. A capa comprimida tem 3 KB. Tirar espaços pouparia algumas dezenas de bytes.

## Os testes

```text
✔ o HTML das páginas é válido
✔ o verificador de acessibilidade não acha falha, nem nos dois temas
✔ sem JavaScript: buscar, errar, corrigir e comentar
✔ só com o teclado: pular o menu, compartilhar e fechar
✔ comentário com código aparece como texto, e o robô é ignorado
```

O terceiro desliga o JavaScript e faz o caminho inteiro de uma leitora:

```js testes/portal.test.js
test('sem JavaScript: buscar, errar, corrigir e comentar', () =>
  comPagina({ javaScriptEnabled: false }, async (pagina) => {
    await pagina.goto(raiz)
    await pagina.getByLabel('Buscar notícias').fill('onibus')
    await pagina.getByRole('button', { name: 'Buscar' }).click()
    await pagina.getByRole('link', { name: /ônibus elétricos/ }).click()

    await pagina.getByLabel('Seu nome').fill('Teresa')
    await pagina.getByLabel('Comentário', { exact: true }).fill('Bom')
    const [resposta] = await Promise.all([pagina.waitForNavigation(), pagina.getByRole('button', { name: 'Publicar' }).click()])
    assert.equal(resposta.status(), 422)
    assert.match(await pagina.title(), /^Erro: /)
    assert.equal(await pagina.evaluate(() => document.activeElement.className), 'resumo-erros') // o leitor de tela começa daqui
    assert.equal(await pagina.getByLabel('Seu nome').inputValue(), 'Teresa') // nada se perdeu
    const campo = pagina.getByLabel('Comentário', { exact: true })
    assert.match(await campo.evaluate((c) => c.getAttribute('aria-describedby')), /mensagem-erro/)

    await campo.fill('Muito mais silencioso que o antigo.')
    await pagina.getByRole('button', { name: 'Publicar' }).click()
    await pagina.getByRole('heading', { name: 'Comentários (1)' }).waitFor()
    await pagina.reload()
    await pagina.getByRole('heading', { name: 'Comentários (1)' }).waitFor() // recarregar não repetiu o envio
  }))
```

Ele procura os campos pelo **rótulo** e os botões pelo **nome**, como faz um leitor de tela. Se alguém trocar o `<label>` por um `<span>`, o teste não encontra o campo e falha.

## A entrega

- [ ] Fotos de verdade em `originais/`, com o `alt` escrito por quem as conhece
- [ ] HTTPS na frente do servidor
- [ ] O valor de `site`, em `montar`, com o endereço público
- [ ] Uma volta completa pela página com o leitor de tela do seu aparelho
- [ ] A letra do navegador em 200%, sem nada cortado
- [ ] Limite de comentários por pessoa e alguém para moderar
- [ ] Cópia de segurança do `comentarios.jsonl`

A publicação não foi feita aqui; rodamos com o `npm start`.

## Para ir além

1. Gere todas as páginas como arquivos `.html` prontos. O que muda em `portal.js`? E nos comentários?
2. Acrescente um vídeo com legendas e transcrição, e uma regra que recuse vídeo sem legenda.
3. Crie um arquivo RSS usando os mesmos dados e o mesmo preenchedor de moldes.

> [!nao] “O verificador deu zero, então é acessível”
>
> Ele confere o que dá para conferir sozinho: contraste, rótulo ausente, etiqueta fora do lugar. Não sabe se o `alt` **descreve** a foto certa, nem se a ordem faz sentido. Zero falhas é o ponto de partida.

> [!atencao] O que ficou de fora
>
> Paginação, assinatura, anúncios e um painel para a redação escrever. Anúncios merecem aviso: são a causa mais comum de página que pula. Se um dia entrarem, reserve o espaço deles antes.
