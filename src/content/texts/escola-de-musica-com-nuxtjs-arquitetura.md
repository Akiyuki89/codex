> [!definicao]
>
> **Arquitetura limpa** é escrever as decisões do negócio num lugar que não sabe qual ferramenta está em volta. “Esta aluna pode abrir esta aula?” é uma pergunta da **escola**, e não do Nuxt.

> [!analogia] A mesa de som
>
> A mesa tem entradas com etiqueta: *voz*, *violão*, *bumbo*. Ela não sabe a marca do microfone que você vai ligar. No ensaio, liga-se um microfone barato. No show, o caro. **A mesa não muda.** As portas do nosso código são essas entradas com etiqueta.

```animacao
entradas-da-mesa-nuxtjs
```

## Quem conhece quem

| Pasta | Pergunta que responde | Pode conhecer |
| --- | --- | --- |
| `shared/dominio` | Está concluída? Está trancada? | Ninguém |
| `server/aplicacao` | O que acontece ao entrar, abrir, anotar? | O domínio |
| `server/infra` | Com que banco, com que senha? | As duas de cima |
| `server/api` e `app` | Como isso chega pela rede e pela tela? | A aplicação |

A pasta `shared` é do Nuxt 4 e vale para os dois lados. A regra “90% visto conclui a aula” aparece na tela na hora e é conferida no servidor, **sem cópia**.

## As palavras da escola

```ts shared/dominio/escola.ts
export type Curso = { slug: string; nome: string; instrumento: string; nivel: number; preco: number; resumo: string; descricao: string }
export type Aula = { id: string; curso: string; ordem: number; titulo: string; duracao: number; arquivo: string }
export type Aluno = { id: string; nome: string }
export type AoVivo = { curso: string; nome: string; inicio: number; vagas: number }

export type Motivo = 'nao-existe' | 'senha' | 'sem-login' | 'sem-matricula' | 'vencida' | 'trancada' | 'link' | 'dados' | 'ritmo'

/** Um “não” da escola. Quem fala HTTP decide qual número mostrar. */
export class Recusa extends Error {
  readonly motivo: Motivo
  constructor(motivo: Motivo) {
    super(motivo)
    this.motivo = motivo
  }
}

/** Cada aula abre quando a anterior termina. `ate` é o fim da matrícula, ou nulo se ela não existe. */
export function situacao(ate: number | null, aulas: Aula[], concluidas: ReadonlySet<string>, aula: Aula, agora: number): Motivo | 'livre' {
  if (ate === null) return 'sem-matricula'
  if (ate <= agora) return 'vencida'
  const anterior = aulas.find((a) => a.ordem === aula.ordem - 1)
  return anterior && !concluidas.has(anterior.id) ? 'trancada' : 'livre'
}
```

`situacao` é a regra mais importante daqui. Ela recebe tudo de que precisa, **inclusive a hora**. Por isso o teste de matrícula vencida não espera um ano.

## O que a escola faz

```ts server/aplicacao/escola.ts
import { Recusa, situacao, type Aluno, type Aula } from '../../shared/dominio/escola.ts'
import { concluida, ritmoPossivel, segundos, trechosValidos, unir } from '../../shared/dominio/progresso.ts'
import type { Banco, Segredos } from './portas.ts'

const DIA = 86_400_000
type Pecas = { banco: Banco; segredos: Segredos; validadeDoLink: number; agora?: () => number }

export function criarEscola({ banco, segredos, validadeDoLink, agora = Date.now }: Pecas) {
  /** Devolve a aula só se este aluno pode abri-la agora. Toda porta da área do aluno passa por aqui. */
  function abrir(aluno: Aluno, id: string) {
    const aula = banco.aula(id)
    if (!aula) throw new Recusa('nao-existe')
    const ate = banco.matriculas(aluno.id).find((m) => m.curso === aula.curso)?.ate ?? null
    const andamentos = banco.andamentos(aluno.id, aula.curso)
    const concluidas = new Set([...andamentos].filter(([, a]) => a.concluida).map(([outra]) => outra))
    const resposta = situacao(ate, banco.aulas(aula.curso), concluidas, aula, agora())
    if (resposta !== 'livre') throw new Recusa(resposta)
    return { aula, andamento: andamentos.get(id) ?? null }
  }

  function link(aluno: Aluno, aula: Aula) {
    const ate = agora() + validadeDoLink * 1000
    const assinatura = segredos.assinar(`${aula.id} ${aluno.id} ${ate}`)
    return { ate, url: `/video/${aula.id}?${new URLSearchParams({ aluno: aluno.id, ate: String(ate), assinatura })}` }
  }

  return {
    catalogo: () => banco.cursos(),
    curso(slug: string) {
      const curso = banco.curso(slug)
      if (!curso) throw new Recusa('nao-existe')
      return { ...curso, aulas: banco.aulas(slug).map(({ id, titulo, duracao }) => ({ id, titulo, duracao })) }
    },
    agenda: () => banco.agenda(agora()),

    async entrar(email: string, senha: string) {
      const conta = banco.conta(email.trim().toLowerCase())
      // Confere uma senha mesmo sem conta, para a demora não contar quem está matriculado.
      if (!(await segredos.conferirSenha(senha, conta?.senha ?? null)) || !conta) throw new Recusa('senha')
      const chave = segredos.novaChave()
      banco.guardarSessao(segredos.resumir(chave), conta.id, agora() + 30 * DIA)
      return { chave, nome: conta.nome }
    },
    quem: (chave: string | undefined) => (chave ? banco.alunoDaSessao(segredos.resumir(chave), agora()) : null),
    sair: (chave: string) => banco.apagarSessao(segredos.resumir(chave)),

    painel(aluno: Aluno) {
      return banco.matriculas(aluno.id).map((m) => {
        const andamentos = banco.andamentos(aluno.id, m.curso)
        const concluidas = new Set([...andamentos].filter(([, a]) => a.concluida).map(([id]) => id))
        const aulas = banco.aulas(m.curso)
        return {
          ...m,
          aulas: aulas.map((a) => ({
            id: a.id,
            titulo: a.titulo,
            situacao: concluidas.has(a.id) ? ('concluida' as const) : situacao(m.ate, aulas, concluidas, a, agora()),
            parte: Math.min(1, segundos(andamentos.get(a.id)?.trechos ?? []) / a.duracao),
          })),
        }
      })
    },
    aula(aluno: Aluno, id: string) {
      const { aula, andamento } = abrir(aluno, id)
      const { titulo, duracao, curso } = aula
      // A hora em que a aula foi aberta é o começo da conta do ritmo.
      if (!andamento) banco.mudarAndamento(aluno.id, id, (atual) => atual ?? { trechos: [], vistoEm: agora(), concluida: false })
      return { id, titulo, duracao, curso, trechos: andamento?.trechos ?? [], video: link(aluno, aula) }
    },
    anotar(aluno: Aluno, id: string, novos: unknown) {
      const { aula } = abrir(aluno, id)
      if (!trechosValidos(novos, aula.duracao)) throw new Recusa('dados')
      const { trechos, concluida: pronta } = banco.mudarAndamento(aluno.id, id, (atual) => {
        const antes = atual?.trechos ?? []
        const depois = unir(antes, novos)
        if (!ritmoPossivel(antes, depois, atual ? (agora() - atual.vistoEm) / 1000 : 0)) throw new Recusa('ritmo')
        // Uma vez concluída, continua concluída.
        return { trechos: depois, vistoEm: agora(), concluida: atual?.concluida || concluida(depois, aula.duracao) }
      })
      return { segundos: Math.round(segundos(trechos)), concluida: pronta }
    },
    /** O link vale sozinho, sem login: é assim que uma rede de distribuição também conferiria. */
    video(id: string, { aluno, ate, assinatura }: Record<string, unknown>) {
      if (Number(ate) <= agora() || !segredos.assinaturaConfere(`${id} ${aluno} ${ate}`, String(assinatura))) throw new Recusa('link')
      return banco.aula(id)!.arquivo
    },
  }
}

export type Escola = ReturnType<typeof criarEscola>
```

O que observar:

1. **`abrir` é a única porta.** Ver a aula, pedir o link e anotar progresso começam por ela. Esquecer uma conferência de acesso em uma rota é uma das falhas mais comuns da internet.
2. **`entrar` demora igual** com e-mail certo ou errado. Se respondesse mais depressa para um e-mail desconhecido, contaria quem é aluno.
3. **`anotar` desconfia.** Confere o formato, confere o ritmo e só então soma.
4. **`agora` vem de fora.** Os testes adiantam o relógio em uma linha.

## Uma rota da API

Com as decisões no lugar certo, sobra isto para o Nuxt:

```ts server/api/aluno/painel.get.ts
export default atender((event) => usarEscola().painel(alunoDe(event)))
```

O nome do arquivo já diz o endereço e o método: `GET /api/aluno/painel`. As funções `atender`, `usarEscola` e `alunoDe` estão no [próximo artigo](/conceitos/escola-de-musica-com-nuxtjs-dados).

> [!nao] Conferir o acesso só na página
>
> Um `middleware` de rota leva o visitante ao login, e isso é conforto. Quem chama a API direto nunca passa por ele. A conferência que protege mora em `abrir`, **no servidor**.

> [!atencao] Nem todo projeto pede isso
>
> Um blog com Nuxt Content não precisa de portas nem de casos de uso. Aqui há dinheiro, acesso e regra que muda. Quando a rota inteira é “leia do banco e devolva”, uma linha dentro dela basta.
