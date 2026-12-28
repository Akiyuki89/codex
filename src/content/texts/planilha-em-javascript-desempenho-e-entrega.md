> [!definicao]
>
> Medimos **o que a pessoa sente**: o tempo entre apertar Enter e ver o número novo pintado na tela. A conta é só uma parte desse caminho.

> [!analogia] O teste do elevador de carga
>
> O fabricante não confia no desenho. Ele carrega a cabine com sacos de areia, aperta o botão e cronometra **até a porta abrir no andar**. Contar só o tempo do motor esconderia a porta lenta. E os sacos são os mesmos para os dois modelos.

```animacao
sacos-de-areia-javascript
```

## A versão ingênua

O programa dela está no artigo das [dependências](/conceitos/planilha-em-javascript-dependencias). Falta a página:

```html medir/ingenua.html
<!doctype html>
<html lang="pt-BR">
  <meta charset="utf-8">
  <title>Planilha ingênua</title>
  <link rel="stylesheet" href="../estilo.css">
  <script type="module" src="ingenua.js"></script>
  <header>
    <input id="barra" aria-label="Conteúdo da célula">
    <form id="ir"><input id="destino" aria-label="Ir para"></form>
  </header>
  <main style="overflow: auto"><table id="tabela"></table></main>
</html>
```

## Quem mede

```js medir/medir.js
import { once } from 'node:events'
import { chromium } from 'playwright'
import { servidor } from '../servidor.js'

servidor.listen(0, '127.0.0.1')
await once(servidor, 'listening')
const raiz = `http://127.0.0.1:${servidor.address().port}`
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })

/** Roda dentro da página: conta o tempo do Enter até a célula observada mudar e ser pintada. */
function cronometrar(seletor) {
  const texto = () => document.querySelector(seletor).textContent
  const antes = texto()
  let inicio
  addEventListener('keydown', () => (inicio = performance.now()), { capture: true, once: true })
  window.resultado = new Promise((pronto) => {
    new MutationObserver((_, eu) => {
      if (texto() === antes) return
      eu.disconnect()
      requestAnimationFrame(() => setTimeout(() => pronto(performance.now() - inicio)))
    }).observe(document.querySelector('main'), { childList: true, subtree: true, characterData: true })
  })
}

const meio = (lista) => lista.sort((a, b) => a - b)[Math.floor(lista.length / 2)]

async function medir(caminho, linhas) {
  const pagina = await navegador.newPage()
  await pagina.addInitScript(() => {
    window.paradas = [0]
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.paradas.push(e.duration))).observe({ type: 'longtask', buffered: true })
  })
  const vista = (linha, coluna) => `[data-linha="${linha}"] [aria-colindex="${coluna}"]`

  await pagina.goto(`${raiz}${caminho}?linhas=${linhas}`)
  await pagina.waitForFunction((s) => document.querySelector(s)?.textContent, vista(5, 9), { polling: 'raf', timeout: 60_000 })
  const abrir = await pagina.evaluate(() => performance.now())

  async function editar(destino, textos, observada) {
    const tempos = []
    for (const texto of textos) {
      await pagina.fill('#destino', destino)
      await pagina.press('#destino', 'Enter')
      await pagina.fill('#barra', texto)
      await pagina.evaluate(cronometrar, observada)
      await pagina.press('#barra', 'Enter')
      tempos.push(await pagina.evaluate(() => window.resultado))
    }
    return meio(tempos)
  }
  const uma = await editar('B5', ['1', '2', '3', '4', '5'], vista(5, 9))
  const taxa = await editar('L1', ['0,2', '0,3', '0,4', '0,5', '0,6'], vista(1, 10))
  const [nos, parada] = await pagina.evaluate(() => [document.querySelectorAll('*').length, Math.max(...window.paradas)])
  await pagina.close()
  return {
    'abrir (ms)': Math.round(abrir),
    'mudar uma célula (ms)': Math.round(uma),
    'mudar a taxa (ms)': Math.round(taxa),
    'maior parada da tela (ms)': Math.round(parada),
    'elementos na página': nos,
  }
}

const tabela = {}
for (const linhas of [2_000, 10_000]) tabela[`ingênua, ${linhas * 10} células`] = await medir('/medir/ingenua.html', linhas)
for (const linhas of [2_000, 10_000, 100_000]) tabela[`rápida, ${linhas * 10} células`] = await medir('/', linhas)
console.log(tabela)
await navegador.close()
servidor.close()
```

O `MutationObserver` avisa quando a célula muda. Depois esperamos mais um quadro, para contar também a pintura. A “parada” vem das *long tasks*: trechos em que a página ficou mais de 50 ms sem atender ninguém.

## O resultado

Uma de três rodadas, num computador com 16 processadores lógicos, Node.js 26 e Chromium 159. As outras ficaram próximas. Cada edição é o valor do meio de cinco.

| Medida | Ingênua, 20 mil | Rápida, 20 mil | Ingênua, 100 mil | Rápida, 100 mil | Rápida, 1 milhão |
| --- | --- | --- | --- | --- | --- |
| Abrir | 390 ms | 108 ms | 1.423 ms | 158 ms | 807 ms |
| Mudar uma célula | 240 ms | 35 ms | 1.194 ms | 36 ms | 36 ms |
| Mudar a taxa | 256 ms | 36 ms | 1.271 ms | 36 ms | 70 ms |
| Maior parada | 298 ms | nenhuma | 1.235 ms | nenhuma | nenhuma |
| Elementos | 54.014 | 437 | 270.014 | 437 | 437 |

Não medimos a ingênua com um milhão: seriam 2,7 milhões de elementos na página.

| O que mudou | Efeito |
| --- | --- |
| Grafo de dependências | Cinco fórmulas refeitas no lugar de duzentas mil fórmulas |
| Tela virtualizada | O número de elementos deixou de depender das linhas |
| Fórmula compilada | Refazer cem mil fórmulas leva perto de 55 ms no motor |
| Worker | Nenhuma parada acima de 50 ms na página |

**O que quase não melhora:** os 35 ms. A conta de uma célula leva uns 4 ms. O resto é espera por quadros da tela, que chegam a cada 16 ms. Com uma planilha de vinte linhas, a ingênua seria tão boa quanto esta.

## Os testes

```bash
npm test
npm run medir
```

```text
✔ digitar, somar, desfazer e refazer só com o teclado
✔ a última linha aparece, e a página continua com poucos elementos
✔ duas abas: a mudança aparece na outra e sobrevive a fechar tudo
✔ o motor quebra no meio, liga de novo e nada do que foi guardado se perde
✔ contas, textos, faixas e erros
✔ mudar uma célula refaz só quem depende dela
✔ o ciclo é avisado, e some quando alguém o quebra
✔ uma corrente de cem mil fórmulas não estoura a pilha
✔ refazer só o necessário dá o mesmo resultado que refazer tudo
✔ desfazer não apaga o que a outra aba escreveu depois
✔ mudanças fora de ordem e repetidas terminam iguais nas duas abas
```

Os quatro primeiros usam um navegador de verdade. O do tombo joga um erro dentro do worker:

```js testes/navegador.test.js
test('o motor quebra no meio, liga de novo e nada do que foi guardado se perde', async () => {
  const pagina = await navegador.newPage()
  await pagina.goto(endereco)
  await escrever(pagina, 'A1', 'vivo')
  await espera(valor(pagina, 1, 1), 'vivo')
  await pagina.workers()[0].evaluate(() => void setTimeout(() => isto.naoExiste))
  await pagina.waitForFunction(() => document.getElementById('aviso').textContent.includes('religado'))
  await escrever(pagina, 'A2', '=A1&"!"')
  await espera(valor(pagina, 2, 1), 'vivo!')
  await pagina.context().close()
})
```

## A entrega

São arquivos parados: `index.html`, `estilo.css` e a pasta `src`. Qualquer hospedagem estática serve. A publicação não foi feita aqui; rodamos com o `servidor.js`.

- [ ] HTTPS, exigido por `crypto.randomUUID` fora do computador local
- [ ] O cabeçalho `Content-Security-Policy` do `servidor.js` repetido na hospedagem
- [ ] Cache curto ou nome com versão nos módulos, para não misturar arquivos velhos e novos
- [ ] Um botão de exportar, porque limpar os dados do navegador apaga tudo
- [ ] Teste no navegador mais lento que o seu público usa

## Para ir além

1. Mostre quais células uma fórmula lê, pintando-as ao editar. O `compilar` já devolve a lista.
2. Copie uma fórmula para baixo ajustando os endereços, e respeite o `$`.
3. Divida um recálculo longo em fatias, para o worker responder à rolagem no meio dele.

> [!nao] Medir só a função
>
> Um `console.time` em volta da conta mostraria 4 ms e uma medalha. A pessoa esperaria os mesmos 240 ms, porque a demora estava em redesenhar. Cronometre de ponta a ponta e só depois procure a parte lenta.

> [!atencao] O que ficou de fora
>
> Largura de coluna, seleção de várias células, cópia para fora, importação de arquivos e uso confortável no celular. Recarregar a página guarda os dados e esquece o histórico de desfazer. Também não há servidor: a planilha existe só neste navegador.
