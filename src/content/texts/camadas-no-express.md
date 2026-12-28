> [!definicao]
>
> Separar em **camadas** é dar um lugar a cada tipo de código. A **rota** entende de HTTP. O **serviço** entende das regras. O **repositório** entende do banco. Nenhuma faz o trabalho da outra.

> [!analogia] O restaurante
>
> O **garçom** fala com o cliente e anota. O **cozinheiro** sabe a receita. O **estoquista** sabe onde está a farinha. O cozinheiro não vai à mesa, e o garçom não mexe na panela. Troque o garçom por um aplicativo de entrega, e a **receita continua a mesma**.

```animacao
garcom-cozinha-estoque-express
```

## O problema

Uma rota que valida, consulta, decide, grava e responde tem oitenta linhas. Para testar a regra “no máximo três livros”, você precisa subir o servidor e o banco. E a rota do aplicativo, que faz quase o mesmo, **copia** o código.

## As pastas

```arvore
src/
├── servidor.ts  # liga tudo e abre a porta
├── app.ts  # monta os middlewares e as rotas
├── comum/
│   ├── erros.ts
│   └── validar.ts
├── livros/
│   ├── livros.rotas.ts
│   ├── livros.servico.ts
│   └── livros.repositorio.ts
└── emprestimos/
    ├── emprestimos.rotas.ts  # fala HTTP
    ├── emprestimos.servico.ts  # decide
    ├── emprestimos.repositorio.ts  # guarda
    └── emprestimos.test.ts
```

Uma pasta por **assunto**. Mudar o empréstimo mexe em uma pasta só. A outra forma, com uma pasta `controllers/` e outra `services/`, espalha cada mudança por três lugares.

## O repositório: guarda

```ts emprestimos/emprestimos.repositorio.ts
export interface Emprestimo {
  id: number
  leitorId: number
  livroId: number
}

export interface RepositorioDeEmprestimos {
  contarAbertos(leitorId: number): Promise<number>
  criar(leitorId: number, livroId: number): Promise<Emprestimo>
}

export function repositorioEmMemoria(): RepositorioDeEmprestimos {
  const lista: Emprestimo[] = []
  return {
    async contarAbertos(leitorId) {
      return lista.filter((e) => e.leitorId === leitorId).length
    },
    async criar(leitorId, livroId) {
      const novo = { id: lista.length + 1, leitorId, livroId }
      lista.push(novo)
      return novo
    },
  }
}
```

A **interface** diz o que ele sabe fazer, sem dizer como. Hoje é uma lista na memória. Amanhã, [um banco](/conceitos/banco-de-dados-no-express).

## O serviço: decide

```ts emprestimos/emprestimos.servico.ts
import type { RepositorioDeEmprestimos } from './emprestimos.repositorio.ts'

const LIMITE = 3

export class LimiteDeLivros extends Error {}

export function servicoDeEmprestimos(repositorio: RepositorioDeEmprestimos) {
  return {
    async emprestar(leitorId: number, livroId: number) {
      const abertos = await repositorio.contarAbertos(leitorId)
      if (abertos >= LIMITE) {
        throw new LimiteDeLivros(`O limite é de ${LIMITE} livros por leitor`)
      }
      return repositorio.criar(leitorId, livroId)
    },
  }
}

export type ServicoDeEmprestimos = ReturnType<typeof servicoDeEmprestimos>
```

Procure `req`, `res` ou `status` aqui: **não há**. Esse código serve à API, a um comando no terminal ou a uma tarefa da madrugada.

## A rota: traduz

```ts emprestimos/emprestimos.rotas.ts
import { Router } from 'express'
import { LimiteDeLivros, type ServicoDeEmprestimos } from './emprestimos.servico.ts'

export function rotasDeEmprestimos(servico: ServicoDeEmprestimos) {
  const rotas = Router()

  rotas.post('/', async (req, res) => {
    const { leitorId, livroId } = req.body // validação omitida aqui
    try {
      res.status(201).json(await servico.emprestar(leitorId, livroId))
    } catch (erro) {
      if (!(erro instanceof LimiteDeLivros)) throw erro
      res.status(409).json({ erro: erro.message })
    }
  })

  return rotas
}
```

O quarto pedido do mesmo leitor:

```bash
curl http://localhost:3000/emprestimos \
  -H 'Content-Type: application/json' -d '{"leitorId":1,"livroId":4}'
```

```json Resposta
{"erro":"O limite é de 3 livros por leitor"}
```

Em um projeto maior, essa tradução de erro vai para o [tratador central](/conceitos/formato-de-erro-no-express), e a rota fica com uma linha. Como as três peças se encontram é o assunto de [dependências](/conceitos/dependencias-no-express).

## Quando usar

> [!sim] Vale a pena
>
> Quando há **regra** além de “leia e grave”, mais de uma pessoa no projeto, ou testes.

> [!nao] Camada por obrigação
>
> Um serviço que só repassa a chamada para o repositório não protege nada. Num projeto de cinco rotas, a rota pode falar com o repositório, e tudo bem.

> [!atencao] A pergunta que resolve
>
> “Se amanhã isso virar um comando de terminal, esta linha continua?” Se sim, é do serviço. Se fala de status, cabeçalho ou JSON, é da rota.
