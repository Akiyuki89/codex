> [!definicao]
>
> Uma **loja** (*store*) é um objeto fora do React que guarda o estado. Os componentes **assinam** um pedaço dela e são avisados quando aquele pedaço muda.

> [!analogia] O mapa e o papel vegetal
>
> O arquiteto não risca a planta aprovada. Ele põe um **papel vegetal** por cima e desenha ali. Quem olha vê tudo junto. A prefeitura aprovou? O traço passa para a planta. Recusou? Ele tira a folha, e a planta está **intacta** embaixo.

```animacao
papel-vegetal-react
```

## Dois mapas em vez de um

| Nome no código | Na analogia | Quem muda |
| --- | --- | --- |
| `confirmados` | A planta aprovada | Só o servidor |
| `pendentes` | As folhas por cima | A pessoa |
| `visiveis` | O que se enxerga | A conta: um mais o outro |

Muita gente guarda um valor só e tenta “lembrar o anterior” para voltar. Com três mudanças em voo e a segunda recusada, qual é o anterior? Aqui não há essa pergunta: tiramos a segunda da fila e **refazemos a conta**.

## A loja

```ts src/aplicacao/loja.ts
import { aplicar, COLUNAS, igual, inverter, lugarEntre, porLugar } from '../dominio/quadro.ts'
import type { Cartao, Coluna, Operacao, Resposta } from '../dominio/quadro.ts'
import type { Aviso, NovoId, Novidades } from './portas.ts'

type Pecas = {
  novoId: NovoId
  /** Termina quando a mudança já está guardada no aparelho. */
  anotar: (op: Operacao) => Promise<void>
}

/** Guarda o quadro fora do React e avisa só quem olha para o pedaço que mudou. */
export function criarLoja({ novoId, anotar }: Pecas) {
  const confirmados = new Map<string, Cartao>() // o que o servidor garantiu
  const visiveis = new Map<string, Cartao>() // confirmados + o que ainda está na fila
  const colunas = Object.fromEntries(COLUNAS.map((c) => [c, []])) as unknown as Record<Coluna, string[]>
  let pendentes: Operacao[] = []
  let feitas: Operacao[] = []
  let desfeitas: Operacao[] = []
  let versao = 0
  let anotando = 0
  let avisos: Aviso[] = []
  let resumo = { anotando: false, pendentes: 0, desfazer: false, refazer: false }

  const ouvintes = new Map<string, Set<() => void>>()
  const tocar = (assunto: string) => ouvintes.get(assunto)?.forEach((avisa) => avisa())

  function avisar(aviso: Aviso) {
    avisos = [...avisos.slice(-2), aviso]
    tocar('avisos')
  }

  function recalcular(ids: Iterable<string>) {
    const mexidas = new Map<Coluna, string[]>()
    for (const id of ids) {
      const base = confirmados.get(id)
      if (!base) continue
      const antes = visiveis.get(id)
      const agora = pendentes.filter((op) => op.cartao === id).reduce(aplicar, base)
      visiveis.set(id, agora)
      if (!antes || !igual(antes.lugar, agora.lugar)) {
        if (antes && !mexidas.has(antes.lugar.coluna)) mexidas.set(antes.lugar.coluna, [])
        const chegaram = mexidas.get(agora.lugar.coluna) ?? []
        mexidas.set(agora.lugar.coluna, [...chegaram, id])
      }
      tocar(id)
    }
    for (const [coluna, chegaram] of mexidas) {
      colunas[coluna] = [...new Set([...colunas[coluna], ...chegaram])]
        .map((id) => visiveis.get(id)!)
        .filter((cartao) => cartao.lugar.coluna === coluna)
        .sort(porLugar)
        .map((cartao) => cartao.id)
      tocar(coluna)
    }
    resumir()
  }

  function resumir() {
    resumo = {
      anotando: anotando > 0,
      pendentes: pendentes.length,
      desfazer: feitas.length > 0,
      refazer: desfeitas.length > 0,
    }
    tocar('resumo')
  }

  function executar(op: Operacao) {
    pendentes = [...pendentes, op]
    anotando++
    recalcular([op.cartao])
    void anotar(op).finally(() => {
      anotando--
      resumir()
    })
  }

  function agir(op: Operacao) {
    if (igual(op.antes, op.depois)) return
    feitas = [...feitas.slice(-99), op]
    desfeitas = []
    executar(op)
  }

  /** Desfazer é uma mudança nova, ao contrário. Assim ela também passa pela fila e pelo servidor. */
  function voltar(op: Operacao): Operacao[] {
    if (igual(visiveis.get(op.cartao)![op.campo], op.depois)) {
      const contraria = inverter(op, novoId())
      executar(contraria)
      return [contraria]
    }
    avisar({ texto: 'Outra pessoa já mexeu nesse cartão, então a mudança dela ficou.' })
    return []
  }

  return {
    avisar,
    fecharAviso(aviso: Aviso) {
      avisos = avisos.filter((outro) => outro !== aviso)
      tocar('avisos')
    },
    assinar(assunto: string, avisa: () => void) {
      const grupo = ouvintes.get(assunto) ?? new Set()
      ouvintes.set(assunto, grupo.add(avisa))
      return () => {
        grupo.delete(avisa)
        if (grupo.size === 0) ouvintes.delete(assunto)
      }
    },
    coluna: (coluna: Coluna) => colunas[coluna],
    cartao: (id: string) => visiveis.get(id)!,
    resumo: () => resumo,
    avisos: () => avisos,
    pendentes: () => pendentes,
    versao: () => versao,
    confirmados: (ids: string[]) => ids.flatMap((id) => confirmados.get(id) ?? []),

    mover(id: string, coluna: Coluna, indice: number) {
      const vizinhos = colunas[coluna].filter((outro) => outro !== id)
      const [acima, abaixo] = [visiveis.get(vizinhos[indice - 1]), visiveis.get(vizinhos[indice])]
      const depois = lugarEntre(coluna, acima, abaixo)
      agir({ id: novoId(), cartao: id, campo: 'lugar', antes: visiveis.get(id)!.lugar, depois })
    },
    /** `antes` é o nome que a pessoa viu ao começar a digitar, e não o que está lá agora. */
    renomear(id: string, antes: string, depois: string) {
      agir({ id: novoId(), cartao: id, campo: 'titulo', antes, depois: depois.trim() })
    },
    desfazer() {
      const op = feitas.at(-1)
      if (!op) return
      feitas = feitas.slice(0, -1)
      desfeitas = [...desfeitas, ...voltar(op)]
      resumir()
    },
    refazer() {
      const op = desfeitas.at(-1)
      if (!op) return
      desfeitas = desfeitas.slice(0, -1)
      feitas = [...feitas, ...voltar(op)]
      resumir()
    },

    retomar(fila: Operacao[]) {
      pendentes = [...fila, ...pendentes]
      recalcular(fila.map((op) => op.cartao))
    },
    receber(novidades: Novidades) {
      const novos = novidades.cartoes.filter((c) => c.versao > (confirmados.get(c.id)?.versao ?? -1))
      for (const cartao of novos) confirmados.set(cartao.id, cartao)
      versao = Math.max(versao, novidades.versao)
      recalcular(novos.map((cartao) => cartao.id))
    },
    /** Tira da fila o que o servidor respondeu. Se ele recusou, o cartão volta sozinho ao valor confirmado. */
    resolver(respostas: Resposta[]) {
      const porId = new Map(respostas.map((r) => [r.op, r]))
      const respondidas = pendentes.filter((op) => porId.has(op.id))
      const recusadas = new Map<string, Operacao>()
      for (const op of respondidas) {
        const { situacao, cartao } = porId.get(op.id)!
        if (situacao !== 'aceita') recusadas.set(`${op.cartao} ${op.campo}`, op)
        if (cartao && cartao.versao >= (confirmados.get(cartao.id)?.versao ?? 0)) confirmados.set(cartao.id, cartao)
      }
      pendentes = pendentes.filter((op) => !porId.has(op.id))
      recalcular(new Set(respondidas.map((op) => op.cartao)))
      for (const op of recusadas.values()) {
        const agora = () => visiveis.get(op.cartao)!
        avisar({
          texto: `“${agora().titulo}” foi mudado por outra pessoa enquanto você mexia nele.`,
          tentar: () => agir({ ...op, id: novoId(), antes: agora()[op.campo] } as Operacao),
        })
      }
    },
  }
}

export type Loja = ReturnType<typeof criarLoja>
```

O que olhar:

- **`recalcular`** é o coração. Ele aplica a fila sobre o valor confirmado e reordena **só as colunas mexidas**. A lista já está quase em ordem, e ordenar o que está quase pronto é rápido.
- **`tocar`** avisa por assunto: `c42`, `comprar`, `resumo`. Mover um cartão acorda três assuntos entre dez mil.
- **`voltar`** olha antes de desfazer. Se outra pessoa já mudou o cartão, desfazer apagaria o trabalho dela, então avisamos e paramos.
- **`resolver`** recebe a resposta. No conflito, a folha sai, e o botão “Usar a minha” cria uma operação nova sobre o valor atual.

## Por que não useOptimistic?

O [`useOptimistic`](/conceitos/use-optimistic) resolve o caso comum: um formulário, uma resposta em segundos. O valor dele dura enquanto a ação está em andamento. A nossa aposta pode durar **horas**, atravessar uma página fechada e conviver com outras. Ela precisa de um lugar próprio.

> [!nao] Guardar o quadro inteiro para desfazer
>
> Copiar o estado a cada passo e restaurar a cópia parece o jeito mais curto. Mas a cópia também traz de volta o que os **outros** mudaram nesse meio tempo. Guarde a operação, e desfaça só o que foi seu.

> [!atencao] O histórico morre com a página
>
> `feitas` e `desfeitas` ficam na memória. Depois de recarregar, as mudanças continuam lá, mas o botão Desfazer volta apagado. Foi escolha: poucas pessoas esperam desfazer algo de ontem.
