> [!definicao]
>
> **Arquitetura limpa** costuma falar de código. Num site, traduzimos a ideia assim: **o conteúdo fica no centro**, o HTML dá significado a ele, o CSS dá aparência e o JavaScript dá conforto. Cada camada funciona sem a que está por fora.

> [!analogia] O boneco de papel
>
> Você recorta o boneco. Depois veste uma camisa, um casaco, um chapéu. Tirou o chapéu? **O boneco continua de pé**, porque nenhuma roupa segura as pernas dele. Página em que nada aparece sem JavaScript é um chapéu sem boneco.

```animacao
boneco-de-papel-html
```

## Quem pode conhecer quem

| Camada | Onde está | Pode conhecer | Sem ela… |
| --- | --- | --- | --- |
| Conteúdo | `noticias.json`, `regras/` | Ninguém | Não há site |
| Significado | `moldes/` | O conteúdo | Não há página |
| Aparência | `estilo.css` | O HTML | A página fica feia e **legível** |
| Conforto | `melhorias.js` | O HTML | Some um contador de letras |

É uma tradução, e não a receita original. O teste é o mesmo: apague a camada de fora e veja se a de dentro continua funcionando.

## Moldes com lacunas

Um molde é um arquivo `.html` comum, com lacunas entre chaves:

| No molde | O que faz |
| --- | --- |
| `{{titulo}}` | Escreve o valor, trocando os caracteres perigosos |
| `{{#noticias}} … {{/noticias}}` | Repete para cada item, ou some se estiver vazio |
| `{{^principal}} … {{/principal}}` | Aparece só quando **não** há valor |
| `{{>foto}}` | Encaixa outra parte |
| `{{{estilo}}}` | Escreve sem trocar nada: só para o que nós escrevemos |

O estilo é o do Mustache, conhecido em várias linguagens. O nosso preenchedor cabe em um arquivo:

```js src/moldes.js
import { readFileSync, readdirSync } from 'node:fs'
import { basename, join } from 'node:path'

const TROCAS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const escapar = (texto) => String(texto).replace(/[&<>"']/g, (c) => TROCAS[c])

// {{nome}}  {{{cru}}}  {{#lista ou condição}} … {{/fim}}  {{^se não houver}}  {{>parte}}
const MARCA = /\{\{([#^/>{]?)([\w.]+)\}?\}\}/

/** Lê a pasta de moldes e devolve uma função que preenche uma página. */
export function abrirMoldes(pasta) {
  const ler = (sub) => readdirSync(join(pasta, sub)).map((f) => [basename(f, '.html'), readFileSync(join(pasta, sub, f), 'utf8')])
  const partes = {}
  for (const [nome, texto] of ler('partes')) partes[nome] = compilar(texto, partes)
  const paginas = Object.fromEntries(ler('paginas').map(([nome, texto]) => [nome, compilar(texto, partes)]))
  return (nome, dados) => paginas[nome]([dados])
}

function compilar(texto, partes) {
  const pedacos = texto.split(MARCA) // texto, sinal, nome, texto, sinal, nome…
  let i = 0

  function bloco(fecha) {
    const passos = []
    for (;;) {
      const fixo = pedacos[i++]
      passos.push(() => fixo)
      if (i >= pedacos.length) {
        if (fecha) throw new Error(`Faltou fechar ${fecha}`)
        break
      }
      const [sinal, nome] = [pedacos[i++], pedacos[i++]]
      if (sinal === '/') {
        if (nome !== fecha) throw new Error(`Esperava fechar ${fecha}, e veio ${nome}`)
        break
      }
      if (sinal === '>') passos.push((niveis) => partes[nome](niveis))
      else if (sinal === '{') passos.push((niveis) => buscar(niveis, nome) ?? '')
      else if (sinal === '') passos.push((niveis) => escapar(buscar(niveis, nome) ?? ''))
      else passos.push(repetir(nome, sinal === '^', bloco(nome)))
    }
    return (niveis) => passos.map((passo) => passo(niveis)).join('')
  }
  return bloco()
}

/** Lista repete, valor vazio some, e objeto vira o contexto do que está dentro. */
function repetir(nome, invertido, dentro) {
  return (niveis) => {
    const valor = buscar(niveis, nome)
    const vazio = !valor || valor.length === 0
    if (invertido) return vazio ? dentro(niveis) : ''
    if (vazio) return ''
    return (Array.isArray(valor) ? valor : [valor]).map((item) => dentro(item === true ? niveis : [item, ...niveis])).join('')
  }
}

function buscar(niveis, nome) {
  if (nome === '.') return niveis[0]
  return niveis.find((n) => typeof n === 'object' && nome in n)?.[nome]
}
```

O que olhar neste arquivo:

- **`escapar` é o padrão.** `<` vira `&lt;`, e o navegador mostra o sinal em vez de abrir uma etiqueta. Para fugir disso é preciso escrever três chaves, e três chaves saltam aos olhos numa revisão.
- **O molde é lido uma vez**, na partida. Depois, preencher é só chamar funções.
- **O valor nunca volta a ser molde.** Se alguém comentar `{{estilo}}`, aparece `{{estilo}}` na tela. Preenchedores que trocam texto por texto, em várias passadas, caem nessa.
- **Fechou errado, não liga.** Um `{{/noticia}}` no lugar de `{{/noticias}}` derruba a partida com uma mensagem, e não a página do leitor.

## Quem monta cada página

```js src/portal.js
import { lerComentario } from './regras/comentario.js'

const LARGURAS = [400, 800, 1200]
const FORMATOS = ['avif', 'webp']
const dia = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'America/Sao_Paulo' })
const simples = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Transforma notícias em páginas. Recebe os moldes e as portas; não conhece HTTP. */
export function criarPortal({ noticias, comentarios, moldes, estilo, site }) {
  const editorias = [...new Set(noticias.map((n) => n.editoria))]

  function foto({ nome, alt }, tamanhos, principal) {
    const srcset = (tipo) => LARGURAS.map((l) => `/fotos/${nome}-${l}.${tipo} ${l}w`).join(', ')
    return {
      alt,
      tamanhos,
      principal,
      src: `/fotos/${nome}-800.jpg`,
      formatos: FORMATOS.map((f) => ({ mime: `image/${f}`, srcset: srcset(f) })),
    }
  }

  const cartao = (n, i) => ({
    ...n,
    quando: dia.format(new Date(n.publicadaEm)),
    principal: i === 0,
    foto: foto(n.foto, i === 0 ? '(min-width: 60rem) 40rem, 100vw' : '(min-width: 60rem) 20rem, (min-width: 40rem) 50vw, 100vw', i === 0),
  })

  const base = (caminho, dados) => ({ editorias, estilo, endereco: site + caminho, tipo: 'website', busca: '', ...dados })

  function dadosDaNoticia(n) {
    const dados = {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: n.titulo,
      description: n.resumo,
      image: [`${site}/fotos/${n.foto.nome}-1200.jpg`],
      datePublished: n.publicadaEm,
      author: { '@type': 'Person', name: n.autor },
      publisher: { '@type': 'Organization', name: 'Portal do Bairro' },
    }
    return JSON.stringify(dados).replaceAll('<', '\\u003c') // um </script> no título fecharia a etiqueta
  }

  function noticia(slug, formulario = {}) {
    const n = noticias.find((uma) => uma.slug === slug)
    if (!n) return null
    const { valor = {}, erros = {} } = formulario
    const lista = comentarios.de(slug)
    const caminho = `/noticia/${slug}`
    const problemas = Object.entries(erros).map(([campo, texto]) => ({ campo, texto }))
    return moldes('noticia', base(caminho, {
      ...cartao(n, 1),
      foto: foto(n.foto, '(min-width: 50rem) 46rem, 100vw', true),
      descricao: n.resumo,
      tipo: 'article',
      imagemSocial: `${site}/fotos/${n.foto.nome}-1200.jpg`,
      dadosEstruturados: dadosDaNoticia(n),
      enderecoCodificado: encodeURIComponent(site + caminho),
      tituloCodificado: encodeURIComponent(n.titulo),
      comentarios: lista,
      quantos: lista.length,
      ...valor,
      temErros: problemas.length > 0,
      erros: problemas,
      erroNome: erros.nome,
      erroMensagem: erros.mensagem,
    }))
  }

  return {
    noticia,

    capa() {
      const urgente = noticias.find((n) => n.editoria === 'Tempo')
      return moldes('capa', base('/', {
        titulo: 'Notícias de hoje',
        descricao: 'O que aconteceu hoje no bairro, escrito por quem mora aqui.',
        naCapa: true,
        urgente,
        noticias: noticias.map(cartao),
      }))
    },

    busca(pergunta) {
      const palavras = simples(pergunta).split(/\s+/).filter(Boolean)
      const achadas = noticias.filter((n) => palavras.every((p) => simples(`${n.titulo} ${n.resumo} ${n.editoria}`).includes(p)))
      const contagem = achadas.length === 0 ? 'Nada encontrado. Tente uma palavra só.' : `${achadas.length} ${achadas.length === 1 ? 'notícia' : 'notícias'}`
      return moldes('busca', base('/busca', {
        titulo: `Busca por ${pergunta}`,
        descricao: 'Resultado da busca no Portal do Bairro.',
        busca: pergunta,
        contagem,
        noticias: achadas.map((n) => cartao(n, 1)),
      }))
    },

    /** Devolve a página com os erros, ou null quando deu certo. */
    comentar(slug, campos) {
      const lido = lerComentario(campos)
      if (!lido.ok) return noticia(slug, lido)
      if (!lido.robo) comentarios.guardar(slug, lido.valor)
      return null
    },
  }
}
```

Este arquivo decide **o que** aparece: quais notícias, com qual foto, com quais erros. Ele não sabe que existe HTTP e não escreve etiqueta. Recebe `comentarios` como porta, com duas funções: `de` e `guardar`.

> [!nao] HTML dentro do conteúdo
>
> Guardar `"<b>Chuva</b> forte"` no JSON parece prático até a notícia virar título de aba, e-mail ou resultado de busca, onde `<b>` aparece escrito. Guarde o texto e o papel dele, como `subtitulo` e `citacao`.

> [!atencao] E se o site crescer?
>
> Para dezenas de páginas e uma equipe, use uma ferramenta pronta, como Astro, Eleventy ou o motor de moldes da sua linguagem. O desenho é o mesmo. Escrevemos o nosso para mostrar que o escape não é um detalhe, e sim o centro da peça.
