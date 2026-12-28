> [!definicao]
>
> **Arquitetura limpa** é guardar a regra no centro e pôr as ferramentas em volta. “Quanto vale `B3`?” não depende da tela. Então o arquivo que responde não conhece a tela.

> [!analogia] A receita e o fogão
>
> A receita de bolo diz “asse por quarenta minutos”. Ela não diz se o forno é a gás, elétrico ou de barro. A avó que troca de fogão **não reescreve o caderno**. O domínio é o caderno, e o navegador é o fogão da vez.

```animacao
receita-e-fogao-javascript
```

## Quem conhece quem

| Camada | Pergunta que responde | Pode conhecer |
| --- | --- | --- |
| `dominio` | Quanto vale esta célula? | Ninguém |
| `aplicacao` | O que acontece ao digitar e desfazer? | O domínio |
| `infra` e `ui` | Com que ferramenta? | As duas de cima |
| `main.js` e `motor.worker.js` | Quem se liga a quem? | Todos |

O ganho aparece logo: o mesmo domínio roda no worker, na versão ingênua e nos testes do Node.js, onde nem existe página.

## Um endereço é um número

`B3` é bom para gente. Para a máquina, um número é melhor: ocupa pouco, compara rápido e serve de posição numa lista.

```js src/dominio/endereco.js
export const LINHAS = 100_000
export const COLUNAS = 26

/** Cada célula é um número. As linhas de uma mesma coluna ficam vizinhas. */
export const celula = (linha, coluna) => coluna * LINHAS + linha
export const linhaDe = (c) => c % LINHAS
export const colunaDe = (c) => Math.floor(c / LINHAS)

export const letraDe = (coluna) => String.fromCharCode(65 + coluna)
export const nomeDe = (c) => letraDe(colunaDe(c)) + (linhaDe(c) + 1)

/** 'B3' ou '$B$3' vira número. Fora da planilha, vira undefined. */
export function lerNome(nome) {
  const [, letra, numero] = /^\$?([A-Z])\$?(\d+)$/.exec(nome) ?? []
  const linha = Number(numero) - 1
  if (letra && linha >= 0 && linha < LINHAS) return celula(linha, letra.charCodeAt(0) - 65)
}
```

A conta `coluna * LINHAS + linha` põe as células da **mesma coluna** lado a lado. Uma soma quase sempre desce uma coluna, e ler memória vizinha é o que o processador faz de melhor.

## A planilha

```js src/dominio/planilha.js
import { LINHAS, COLUNAS, celula } from './endereco.js'
import { CICLO, Erro, FORMULA, compilar } from './formula.js'
import { criarGrafo } from './grafo.js'

/** Guarda o que foi digitado, calcula e refaz só o que mudou. */
export function criarPlanilha() {
  const numeros = new Float64Array(LINHAS * COLUNAS).fill(NaN) // NaN: aqui não há número
  const textos = new Map() // resultado que é texto
  const erros = new Map() // resultado que é erro
  const formulas = new Map() // célula → { texto, calcular, celulas, faixas }
  const grafo = criarGrafo()

  function valor(c) {
    const n = numeros[c]
    return n === n ? n : (textos.get(c) ?? erros.get(c))
  }

  function escrever(c, v) {
    numeros[c] = typeof v === 'number' ? v : NaN
    if (typeof v === 'string') textos.set(c, v)
    else textos.delete(c)
    if (v instanceof Erro) erros.set(c, v)
    else erros.delete(c)
  }

  function somarFaixa(f) {
    let [soma, conta, menor, maior] = [0, 0, Infinity, -Infinity]
    let erro
    for (let coluna = f.colunaDe; coluna <= f.colunaAte; coluna++) {
      const fim = celula(f.linhaAte, coluna)
      for (let c = celula(f.linhaDe, coluna); c <= fim; c++) {
        const n = numeros[c]
        if (n === n) {
          soma += n
          conta++
          if (n < menor) menor = n
          if (n > maior) maior = n
        } else if (erros.size > 0 && erro !== CICLO) erro = erros.get(c) === CICLO ? CICLO : (erro ?? erros.get(c))
      }
    }
    return { erro, soma, conta, menor, maior }
  }

  const folha = {
    valor,
    resumo(chave) {
      const faixa = grafo.faixa(chave)
      return (faixa.resumo ??= somarFaixa(faixa))
    },
  }

  /** Quem lê um ciclo também avisa, mesmo que a conta não fosse usar aquela parte. */
  function leCiclo({ celulas, faixas }) {
    if (erros.size === 0) return false
    for (const c of celulas) if (erros.get(c) === CICLO) return true
    for (const chave of faixas.keys()) if (folha.resumo(chave).erro === CICLO) return true
    return false
  }

  function guardarFormula(c, texto) {
    let formula
    try {
      formula = compilar(texto.slice(1))
    } catch {
      formula = { calcular: () => FORMULA, celulas: new Set(), faixas: new Map() }
    }
    formulas.set(c, { ...formula, texto })
    grafo.ligar(c, formula)
  }

  return {
    valor,

    /** O que a pessoa digitou, e não o resultado. */
    texto(c) {
      return formulas.get(c)?.texto ?? String(valor(c) ?? '').replace('.', ',')
    },

    /** Recebe pares [célula, texto] e devolve quantas fórmulas refez. */
    mudar(mudancas) {
      const novas = []
      const valores = []
      for (const [c, texto] of mudancas) {
        const antiga = formulas.get(c)
        if (antiga) {
          grafo.desligar(c, antiga)
          formulas.delete(c)
        }
        if (texto.startsWith('=')) {
          guardarFormula(c, texto)
          novas.push(c)
        } else {
          escrever(c, /^-?\d+(,\d+)?$/.test(texto) ? Number(texto.replace(',', '.')) : texto || undefined)
          valores.push(c)
        }
      }

      const { prontos, presos } = grafo.ordem(novas, valores)
      let refeitas = 0
      for (const no of prontos) {
        if (typeof no !== 'number') no.resumo = null
        else {
          const formula = formulas.get(no)
          escrever(no, leCiclo(formula) ? CICLO : (formula.calcular(folha) ?? 0))
          refeitas++
        }
      }
      for (const no of presos) {
        if (typeof no !== 'number') no.resumo = null
        else escrever(no, CICLO)
      }
      return refeitas + presos.length
    },
  }
}
```

O que olhar neste arquivo:

- **`Float64Array`** é uma fila de números sem embrulho, com oito bytes cada. No Node.js 26, um milhão de números ocupou 8 MB assim e 86 MB num `Map` com um objeto por célula. Somar tudo foi de 5 a 40 vezes mais rápido, conforme a rodada.
- **`NaN` quer dizer “aqui não há número”**. Como `NaN` é o único valor diferente dele mesmo, `n === n` separa os dois casos.
- **Textos, erros e fórmulas são minoria**, e ficam em mapas próprios.
- **`mudar` recebe uma lista.** Digitar é uma lista de um; colar mil células é uma lista de mil, com um recálculo só no fim.

`leCiclo` parece exagero, e só entrou depois que um teste falhou. A história está no [artigo das dependências](/conceitos/planilha-em-javascript-dependencias).

## As portas

JavaScript puro não tem interfaces. Descrevemos o combinado com **JSDoc**, comentários que o editor de código entende e usa para completar e avisar:

```js src/aplicacao/editor.js
* O que o editor pede ao mundo (as portas):
* @typedef {{ celula: number, texto: string, vez: number, aba: string }} Mudanca
* @typedef {{ abrir(): Promise<Mudanca[]>, guardar(m: Mudanca[]): Promise<void> }} Caderno
* @typedef {{ avisar(m: Mudanca[]): void, aoReceber(fazer: (m: Mudanca[]) => void): void }} Abas
```

O editor sabe que existe *algum* caderno e *algum* canal. Nos testes, o caderno é um objeto de duas linhas, e o canal, uma lista.

> [!nao] Guardar o valor dentro do elemento da página
>
> Ler `td.textContent` para somar parece prático. Aí o valor passa a ter formato, idioma e cor, e a planilha só pode ter o tamanho da tela. A página **mostra** o estado. Ela não é o estado.

> [!atencao] Quando isso é demais
>
> Uma calculadora de gorjeta cabe em trinta linhas num arquivo só. Separe em camadas quando houver regra para testar sem tela, ou quando a mesma regra precisar rodar em dois lugares. Aqui há os dois motivos.
