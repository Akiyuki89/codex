> [!definicao]
>
> O painel ouve o servidor por **Server-Sent Events**, SSE: uma resposta HTTP que nunca termina, por onde as notícias vão chegando. É mais simples que o WebSocket e basta quando **quase tudo desce** do servidor. O difícil é o que acontece quando ela para.

> [!analogia] Os capítulos da novela
>
> Você viajou e perdeu a novela. Liga para a sua tia e diz: “**parei no capítulo 40**”. Ela conta do 41 em diante. Se você sumiu por seis meses, ela não lembra de tudo, e então faz **um resumo** de como as coisas estão. Com qualquer um dos dois, amanhã você assiste sem se perder.

```animacao
capitulos-da-novela-angular
```

## Três jeitos de cair

| Como cai | O navegador avisa? | O que fazemos |
| --- | --- | --- |
| O servidor fecha a conexão | Sim, na hora | Religamos |
| O cabo é puxado, o wi-fi some | **Não, às vezes por muitos minutos** | Contamos o silêncio |
| A sessão venceu | Só um erro sem motivo | Perguntamos quem somos, e um 401 leva ao login |

O segundo é o perigoso. Para o navegador, a conexão continua aberta, só que calada. O **pulso** resolve: se o servidor promete falar a cada cinco segundos, doze de silêncio querem dizer que algo quebrou.

## O lado do painel

```ts src/infra/linha-direta.ts
import type { Linha, Recado } from '../aplicacao/portas.ts'

const SILENCIO = 12_000 // o servidor dá um pulso a cada cinco segundos

/** Server-Sent Events: uma resposta HTTP que não termina, por onde o servidor vai falando. */
export function linhaDireta(): Linha {
  return {
    ligar({ desdeOnde, receber, mudou }) {
      let fonte: EventSource | undefined
      let relogio: ReturnType<typeof setTimeout> | undefined
      let espera = 500
      let desligada = false

      function abrir() {
        fonte = new EventSource(`/api/eventos?desde=${encodeURIComponent(desdeOnde())}`)
        fonte.onmessage = ({ data }) => {
          espera = 500
          mudou('ao-vivo')
          vigiar()
          receber(JSON.parse(data) as Recado)
        }
        fonte.onerror = cair
        vigiar()
      }
      /** Um cabo puxado não avisa ninguém. Se o servidor calou, consideramos que caiu. */
      function vigiar() {
        clearTimeout(relogio)
        relogio = setTimeout(cair, SILENCIO)
      }
      async function cair() {
        fonte?.close()
        clearTimeout(relogio)
        mudou('sem-sinal')
        const res = await fetch('/api/eu').catch(() => null)
        if (desligada) return
        if (res?.status === 401) return mudou('sem-login')
        // Espera cada vez mais, com sorteio: se o servidor voltar, as centrais não batem todas juntas.
        relogio = setTimeout(abrir, espera * (0.5 + Math.random()))
        espera = Math.min(espera * 2, 15_000)
      }

      abrir()
      return () => {
        desligada = true
        fonte?.close()
        clearTimeout(relogio)
      }
    },
  }
}
```

A espera começa em meio segundo e dobra até quinze. O sorteio importa: se o servidor reinicia com duzentos painéis ligados, sem ele os duzentos voltariam **no mesmo instante** e o derrubariam de novo.

O aviso na tela diz “Sem conexão. Os dados podem estar velhos.” Os chamados continuam visíveis: um dado velho e **marcado como velho** ajuda mais que uma tela vazia.

## O lado do servidor

```ts servidor/plantao.ts
import { randomUUID } from 'node:crypto'
import { agir, impedimento, verComo, type Acao, type Papel, type Pessoa } from '../src/dominio/acoes.ts'
import type { Chamado, Nivel } from '../src/dominio/chamado.ts'
import type { Recado } from '../src/aplicacao/portas.ts'

export type Ouvinte = { papel: Papel; dizer(texto: string): void }

const BAIRROS = ['Centro', 'Vila Nova', 'Jardim das Flores', 'Porto', 'Alto da Serra', 'Lagoa']
const RESUMOS = ['Queda em casa', 'Batida entre dois carros', 'Falta de ar', 'Princípio de incêndio', 'Dor no peito', 'Árvore na rua', 'Pessoa perdida']

/** Guarda os chamados e conta as mudanças a quem está ouvindo. Sem HTTP. */
export function criarPlantao({ quantos, lembrar = 5_000 }: { quantos: number; lembrar?: number }) {
  const epoca = randomUUID().slice(0, 8) // muda a cada partida do servidor
  const chamados = new Map<string, Chamado>()
  const historia: { numero: number; chamado: Chamado }[] = []
  const ouvintes = new Set<Ouvinte>()
  let numero = 0
  let novidades: Chamado[] = []
  let criados = 0

  const sortear = <T>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)]
  const paraTodos = (montar: (papel: Papel) => Recado) => {
    // O texto é montado uma vez por papel, e não uma vez por pessoa.
    const prontos = new Map<Papel, string>()
    for (const { papel, dizer } of ouvintes) {
      if (!prontos.has(papel)) prontos.set(papel, JSON.stringify(montar(papel)))
      dizer(prontos.get(papel)!)
    }
  }
  function mudou(c: Chamado) {
    if (c.situacao === 'encerrado') chamados.delete(c.id)
    else chamados.set(c.id, c)
    historia.push({ numero: ++numero, chamado: c })
    if (historia.length > lembrar) historia.shift()
    novidades.push(c)
  }
  function abrir(minutosAtras: number) {
    const gravidade = sortear<Nivel>([1, 1, 1, 1, 2, 2, 2, 3, 3, 4])
    const c: Chamado = {
      id: `${epoca}-${++criados}`, gravidade, bairro: sortear(BAIRROS), resumo: sortear(RESUMOS),
      telefone: `(11) 5550-${String(criados % 10_000).padStart(4, '0')}`,
      abertoEm: Date.now() - minutosAtras * 60_000, situacao: 'aberto', responsavel: null, versao: 1,
    }
    mudou(c)
    return c
  }
  for (let i = 0; i < quantos; i++) abrir(Math.random() * 45)
  novidades = []

  const relogios = [
    // Juntar vinte por segundo já parece instantâneo e poupa a rede.
    setInterval(() => {
      if (novidades.length === 0) return
      const lote = novidades
      novidades = []
      paraTodos((papel) => ({ tipo: 'mudou', marca: `${epoca}:${numero}`, chamados: lote.map((c) => verComo(papel, c)) }))
    }, 50),
    setInterval(() => paraTodos(() => ({ tipo: 'pulso', agora: Date.now() })), 5_000),
  ]

  return {
    abrir,
    /** Se lembramos do que a pessoa perdeu, contamos só isso. Senão, vai a fotografia inteira. */
    ouvir(ouvinte: Ouvinte, desde: string) {
      const [deQual, ate] = desde.split(':')
      const marca = `${epoca}:${numero}`
      const lembramos = deQual === epoca && Number(ate) >= (historia[0]?.numero ?? 0) - 1
      const perdidos = lembramos ? historia.filter((h) => h.numero > Number(ate)).map((h) => h.chamado) : [...chamados.values()]
      const vistos = perdidos.map((c) => verComo(ouvinte.papel, c))
      ouvinte.dizer(JSON.stringify(lembramos ? { tipo: 'mudou', marca, chamados: vistos } : { tipo: 'fotografia', marca, agora: Date.now(), chamados: vistos }))
      ouvintes.add(ouvinte)
      return () => ouvintes.delete(ouvinte)
    },
    /** Duas pessoas clicam juntas: a primeira muda o chamado, e a segunda já encontra outro dono. */
    agir(id: string, acao: Acao, quem: Pessoa) {
      const c = chamados.get(id)
      if (!c) return null
      const recusa = impedimento(c, acao.tipo, quem)
      const depois = recusa ? c : agir(c, acao, quem)
      if (!recusa) mudou(depois)
      return { chamado: verComo(quem.papel, depois), recusa }
    },
    /** Faz de conta que a cidade está agitada. */
    agitar(porSegundo: number) {
      relogios.push(
        setInterval(() => {
          for (let i = 0; i < porSegundo / 20; i++) {
            const c = chamados.get(`${epoca}-${1 + Math.floor(Math.random() * criados)}`)
            if (!c) continue
            const robo: Pessoa = { nome: 'Robô', papel: 'supervisor' }
            const passo = c.situacao === 'aberto' ? 'assumir' : c.situacao === 'assumido' ? 'enviar-viatura' : 'encerrar'
            mudou(agir(c, { tipo: passo }, robo))
            if (passo === 'encerrar') abrir(0)
          }
        }, 50),
      )
    },
    fechar: () => relogios.forEach(clearInterval),
  }
}
export type Plantao = ReturnType<typeof criarPlantao>
```

A marca tem duas partes, como `a1b2c3d4:1870`:

- **O número** conta as mudanças. Ele diz em que capítulo a pessoa parou.
- **A época** é sorteada quando o servidor liga. Se ele reiniciou, o número recomeça do zero. Sem a época, “parei no 1870” pareceria um pedido do futuro, e o painel ficaria sem notícias.

Note também que o texto de cada notícia é montado **uma vez por papel**, e não uma vez por pessoa. Com duzentos despachantes, é uma montagem em vez de duzentas.

## Os testes que provocam

O silêncio, com um relógio de mentira, sem esperar doze segundos de verdade:

```ts testes/regras.test.ts
t.mock.timers.tick(11_999)
assert.equal(abertas[0].fechada, false)
t.mock.timers.tick(1)
assert.equal(abertas[0].fechada, true)
await new Promise(setImmediate)
t.mock.timers.tick(500)
assert.equal(abertas.length, 2)
assert.match(abertas[1].url, /desde=a%3A7/)
assert.deepEqual(sinais, ['ao-vivo', 'sem-sinal'])
```

E a queda inteira, num navegador de verdade. O servidor some, um chamado entra enquanto ninguém ouve, e o servidor volta:

```ts testes/navegador.test.ts
test('o servidor cai e volta, e o que mudou no meio aparece', async () => {
  const pagina = await entrar('dora')
  const antes = await total(pagina)
  servidor.close()
  servidor.closeAllConnections()
  await pagina.getByText('Sem conexão').waitFor()
  plantao.abrir(0)
  assert.equal(await total(pagina), antes)
  servidor.listen(porta, '127.0.0.1')
  await pagina.getByText('Ao vivo').waitFor()
  await pagina.waitForFunction((t) => document.querySelector('.filtros output')!.textContent !== t, antes)
```

> [!nao] Confiar na religação automática
>
> O `EventSource` religa sozinho, e parece que não há nada a fazer. Mas ele não percebe o silêncio, e volta sem o que se perdeu no meio se ninguém pedir. O painel ficaria **errado para sempre**, com cara de certo.

> [!atencao] SSE ou WebSocket
>
> Se a tela também mandasse muita coisa, como posições de um mapa sendo arrastado, o WebSocket valeria a pena. Aqui ela manda um clique de vez em quando, e um `POST` comum resolve. O SSE ainda passa por proxies comuns sem configuração especial, desde que eles não guardem a resposta.
