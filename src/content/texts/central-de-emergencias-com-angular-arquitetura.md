> [!definicao]
>
> **Arquitetura limpa** é manter as decisões do negócio longe das ferramentas. “Este chamado já é urgente?” e “a Dora pode encerrar isto?” têm a mesma resposta na tela, no servidor e no teste. Então existe **uma função** para cada pergunta, e não três.

> [!analogia] Os passos da dança
>
> Um casal aprende os passos do forró. Os passos são os mesmos na sala de casa, no salão e na praça, com sanfona ou com caixa de som. **O lugar muda, os passos não.** O domínio são os passos. O Angular é um dos salões.

```animacao
passos-da-danca-angular
```

## Quem conhece quem

| Pasta | Pergunta que responde | Pode conhecer |
| --- | --- | --- |
| `dominio` | Quão urgente? Quem pode? | Ninguém |
| `aplicacao` | O que fazer com cada notícia? | O domínio, e os signals do Angular |
| `infra` e `ui` | Com que rede, com que tela? | As duas de cima |
| `servidor` | Quem chegou primeiro? | O domínio |

Há uma concessão, e ela é de propósito. A `aplicacao` usa `signal` e `computed`. Eles são uma biblioteca de valores que avisam quando mudam, e funcionam no Node.js sem navegador. Escondê-los atrás de mais uma camada custaria código e não traria nada.

## A urgência

```ts src/dominio/chamado.ts
/** 4 é risco de morte. O número só sobe. */
export type Nivel = 1 | 2 | 3 | 4
export type Situacao = 'aberto' | 'assumido' | 'a-caminho' | 'encerrado'
export type Chamado = {
  id: string
  gravidade: Nivel
  bairro: string
  resumo: string
  telefone: string | null
  abertoEm: number
  situacao: Situacao
  responsavel: string | null
  versao: number
}

const MINUTO = 60_000
/** Quanto um chamado sem viatura espera em cada nível antes de subir para o próximo. */
const PACIENCIA: Record<Nivel, number> = { 1: 40 * MINUTO, 2: 20 * MINUTO, 3: 8 * MINUTO, 4: Infinity }

/** O nível de agora e a hora exata em que ele muda sozinho. Infinito quer dizer “não muda mais”. */
export function prioridade(c: Chamado, agora: number): { nivel: Nivel; mudaEm: number } {
  let nivel = c.gravidade
  if (c.situacao === 'a-caminho' || c.situacao === 'encerrado') return { nivel, mudaEm: Infinity }
  let mudaEm = c.abertoEm + PACIENCIA[nivel]
  while (mudaEm <= agora) {
    nivel = (nivel + 1) as Nivel
    mudaEm += PACIENCIA[nivel]
  }
  return { nivel, mudaEm }
}
```

`prioridade` devolve **duas** respostas: o nível de agora e **a hora exata em que ele muda**. A segunda é a ideia central do projeto, e o [próximo artigo](/conceitos/central-de-emergencias-com-angular-prioridades) vive dela.

## Quem pode o quê

```ts src/dominio/acoes.ts
import type { Chamado, Nivel } from './chamado.ts'

export type Papel = 'telao' | 'despachante' | 'supervisor'
export type Pessoa = { nome: string; papel: Papel }
export type Acao = { tipo: 'assumir' } | { tipo: 'enviar-viatura' } | { tipo: 'encerrar' } | { tipo: 'reclassificar'; gravidade: Nivel }
export type Motivo = 'sem-permissao' | 'ja-tem-dono' | 'fora-de-hora'

const QUEM_PODE: Record<Acao['tipo'], Papel[]> = {
  assumir: ['despachante', 'supervisor'],
  'enviar-viatura': ['despachante', 'supervisor'],
  encerrar: ['despachante', 'supervisor'],
  reclassificar: ['supervisor'],
}

/** A tela pergunta para saber que botões mostrar. O servidor pergunta de novo, e é ele quem manda. */
export function impedimento(c: Chamado, acao: Acao['tipo'], quem: Pessoa): Motivo | null {
  if (!QUEM_PODE[acao]?.includes(quem.papel)) return 'sem-permissao'
  if (c.situacao === 'encerrado') return 'fora-de-hora'
  if (acao === 'reclassificar') return null
  if (acao === 'assumir') {
    if (c.situacao === 'aberto') return null
    return c.responsavel === quem.nome ? 'fora-de-hora' : 'ja-tem-dono'
  }
  if (c.situacao === 'aberto') return 'fora-de-hora'
  if (c.responsavel !== quem.nome && quem.papel !== 'supervisor') return 'ja-tem-dono'
  return acao === 'enviar-viatura' && c.situacao !== 'assumido' ? 'fora-de-hora' : null
}

export function agir(c: Chamado, acao: Acao, quem: Pessoa): Chamado {
  const versao = c.versao + 1
  switch (acao.tipo) {
    case 'assumir':
      return { ...c, versao, situacao: 'assumido', responsavel: quem.nome }
    case 'enviar-viatura':
      return { ...c, versao, situacao: 'a-caminho' }
    case 'encerrar':
      return { ...c, versao, situacao: 'encerrado' }
    case 'reclassificar':
      return { ...c, versao, gravidade: acao.gravidade }
  }
}

/** O telefone de quem ligou só chega a quem precisa ligar de volta. */
export const verComo = (papel: Papel, c: Chamado): Chamado => (papel === 'telao' && c.telefone ? { ...c, telefone: null } : c)
```

A tela usa `impedimento` para esconder botões. O servidor usa a mesma função para **recusar**. Se a regra mudar, muda nos dois lados junto.

## As portas

```ts src/aplicacao/portas.ts
import type { Acao, Motivo } from '../dominio/acoes.ts'
import type { Chamado } from '../dominio/chamado.ts'

/** A `marca` diz até onde a história foi contada. Com ela, quem caiu pede só o que perdeu. */
export type Recado =
  | { tipo: 'fotografia'; marca: string; agora: number; chamados: Chamado[] }
  | { tipo: 'mudou'; marca: string; chamados: Chamado[] }
  | { tipo: 'pulso'; agora: number }

export type Sinal = 'ligando' | 'ao-vivo' | 'sem-sinal' | 'sem-login'

export interface Linha {
  /** Mantém a conversa aberta e religa sozinha. Devolve a função que desliga. */
  ligar(ouvinte: { desdeOnde(): string; receber(recado: Recado): void; mudou(sinal: Sinal): void }): () => void
}

export interface Despacho {
  /** Devolve o chamado como ficou. Se houve recusa, também: ele mostra quem chegou antes. */
  agir(id: string, acao: Acao): Promise<{ chamado: Chamado; recusa: Motivo | null }>
}

export interface Tempo {
  agora(): number
  /** Chama no próximo quadro da tela, ou em até um segundo se a aba estiver escondida. */
  noProximoQuadro(fazer: () => void): void
  /** Chama uma vez, naquela hora. Devolve a função que cancela. */
  acordar(quando: number, fazer: () => void): () => void
}
```

Repare no `Tempo`. Relógio parece detalhe, mas aqui quase tudo depende dele. Como vem de fora, o teste faz oito minutos passarem num instante.

## A montagem

```ts src/ui/pecas.ts
import { inject, InjectionToken, signal } from '@angular/core'
import type { Central } from '../aplicacao/central.ts'
import type { Pessoa } from '../dominio/acoes.ts'

/** A porta de entrada da aplicação para os componentes. Quem fabrica é o main.ts. */
export const CENTRAL = new InjectionToken<Central>('central')
export const usarCentral = () => inject(CENTRAL)

/** Quem está sentado nesta mesa. Nulo quando ninguém entrou. */
export const pessoa = signal<Pessoa | null>(null)
```

```ts src/main.ts
import { provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core'
import { bootstrapApplication } from '@angular/platform-browser'
import { provideRouter } from '@angular/router'
import { criarCentral } from './aplicacao/central.ts'
import { linhaDireta } from './infra/linha-direta.ts'
import { despachoPelaRede, tempoDoNavegador } from './infra/navegador.ts'
import { CENTRAL, pessoa } from './ui/pecas.ts'
import { Raiz } from './ui/raiz.ts'
import { rotas } from './ui/rotas.ts'

// O único arquivo que conhece todas as peças.
bootstrapApplication(Raiz, {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: CENTRAL, useFactory: () => criarCentral({ linha: linhaDireta(), despacho: despachoPelaRede, tempo: tempoDoNavegador }) },
    // Antes da primeira tela, perguntamos quem está aí.
    provideAppInitializer(async () => {
      const res = await fetch('/api/eu').catch(() => null)
      if (res?.ok) pessoa.set(await res.json())
    }),
    provideRouter(rotas),
  ],
}).catch(console.error)
```

O `InjectionToken` é uma etiqueta. O componente pede “a `CENTRAL`”, e o Angular entrega o que o `main.ts` pôs ali. O `provideAppInitializer` segura a primeira tela até sabermos se alguém já está logado. Sem isso, a tela de entrada piscaria a cada recarga.

## Uma tela que não decide

A tela de entrada mostra bem a divisão. Ela pergunta ao servidor, guarda a resposta e muda de página:

```ts src/ui/entrar.ts
import { Component, inject, signal } from '@angular/core'
import { Router } from '@angular/router'
import { pessoa } from './pecas.ts'

@Component({
  selector: 'app-entrar',
  template: `
    <form (submit)="$event.preventDefault(); entrar(nome.value, senha.value)">
      <label>Nome <input #nome autocomplete="username" required /></label>
      <label>Senha <input #senha type="password" autocomplete="current-password" required /></label>
      <button>Entrar</button>
      <p role="alert">{{ aviso() }}</p>
    </form>
  `,
})
export class Entrar {
  readonly aviso = signal('')
  readonly #rotas = inject(Router)

  async entrar(nome: string, senha: string) {
    this.aviso.set('')
    const res = await fetch('/api/entrar', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ nome, senha }),
    }).catch(() => null)
    if (!res?.ok) return this.aviso.set(res?.status === 401 ? 'Nome ou senha não conferem.' : 'O servidor não respondeu.')
    pessoa.set(await res.json())
    await this.#rotas.navigateByUrl('/')
  }
}
```

> [!nao] Serviço que faz tudo
>
> Um `ChamadosService` com `fetch`, `setInterval`, ordenação e regra de permissão começa pequeno e chega a mil linhas. Para testar a ordenação, você precisa fingir a rede. Separe o que **decide** do que **conversa com o mundo**.

> [!atencao] O servidor importar do src
>
> Dividir o domínio entre tela e servidor é ótimo enquanto os dois são publicados juntos. Se um dia forem de equipes diferentes, a pasta `dominio` vira um pacote com versão.
