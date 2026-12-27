> [!definicao]
>
> **Autorizar** é decidir se a pessoa, já [identificada](/conceitos/login-no-express), **pode** fazer aquilo. São duas perguntas: o **papel** dela permite essa ação? E **aquela coisa** é dela?

> [!analogia] As chaves do prédio
>
> A **portaria** sabe que você é morador: isso é autenticação. O **papel** de síndico abre a casa de máquinas. Mas nem o síndico entra no apartamento **dos outros**. Morar no prédio não abre todas as portas, e o número na chave importa tanto quanto o crachá.

```animacao
chaves-do-predio-express
```

## Pelo papel

```ts permissoes.ts
import type { RequestHandler } from 'express'

export type Papel = 'leitor' | 'bibliotecaria'

declare global {
  namespace Express {
    interface Locals {
      usuario?: { id: number; papel: Papel }
    }
  }
}

export function exigirPapel(...papeis: Papel[]): RequestHandler {
  return (req, res, next) => {
    const { usuario } = res.locals
    if (!usuario) {
      res.status(401).json({ erro: 'Entre para continuar' })
      return
    }
    if (!papeis.includes(usuario.papel)) {
      res.status(403).json({ erro: 'Você não tem permissão para isso' })
      return
    }
    next()
  }
}
```

| Status | Quer dizer | O cliente deve |
| --- | --- | --- |
| `401` | Não sei quem você é | Mandar para o login |
| `403` | Sei, e você não pode | Avisar |

## Pelo dono

Este é o defeito mais comum em APIs: a rota confere o login e **esquece** de conferir o dono. A Ana troca o número no endereço e lê o empréstimo do Bruno.

```ts emprestimos.ts
import { DatabaseSync } from 'node:sqlite'

const banco = new DatabaseSync(':memory:')
banco.exec(`
  CREATE TABLE emprestimos (id INTEGER PRIMARY KEY, leitor_id INTEGER, livro TEXT) STRICT;
  INSERT INTO emprestimos VALUES (1, 7, 'Torto Arado'), (2, 8, 'Vidas Secas');
`)

const doLeitor = banco.prepare(
  'SELECT id, livro FROM emprestimos WHERE id = ? AND leitor_id = ?',
)

export function buscarDoLeitor(id: number, leitorId: number) {
  return doLeitor.get(id, leitorId)
}
```

O dono está **dentro da consulta**. Não há como esquecer um `if` depois.

```ts app.ts
app.use((req, res, next) => {
  // só para o exemplo: viria da sessão ou do token
  const [id, papel] = (req.get('X-Teste') ?? '').split(':')
  if (id) res.locals.usuario = { id: Number(id), papel: papel as Papel }
  next()
})

app.get('/emprestimos/:id', exigirPapel('leitor', 'bibliotecaria'), (req, res) => {
  const emprestimo = buscarDoLeitor(Number(req.params.id), res.locals.usuario!.id)
  if (!emprestimo) {
    res.status(404).json({ erro: 'Empréstimo não encontrado' })
    return
  }
  res.json(emprestimo)
})

app.delete('/livros/:id', exigirPapel('bibliotecaria'), (req, res) => {
  res.sendStatus(204)
})
```

A Ana é a leitora 7. O empréstimo 2 não é dela:

```bash
curl http://localhost:3000/emprestimos/1 -H 'X-Teste: 7:leitor'
curl http://localhost:3000/emprestimos/2 -H 'X-Teste: 7:leitor'
curl -X DELETE http://localhost:3000/livros/1 -H 'X-Teste: 7:leitor'
```

```json Resposta
{"id":1,"livro":"Torto Arado"}
{"erro":"Empréstimo não encontrado"}
{"erro":"Você não tem permissão para isso"}
```

Para o empréstimo alheio, a resposta foi **404**, e não 403. Um 403 confirmaria que o empréstimo 2 **existe**. Quando a existência já é informação, prefira o 404.

## Negar por padrão

```ts Um grupo inteiro
rotasDeAdmin.use(exigirPapel('bibliotecaria'))
```

Uma rota nova nesse [Router](/conceitos/router-do-express) já nasce protegida. No sentido contrário, em que tudo é aberto e você lembra de fechar, basta **um** esquecimento.

## Quando o papel não basta

Regras como “a professora renova os livros da **turma dela**” dependem do assunto, e não de um cargo. Escreva uma função que responde sim ou não, e chame-a no [serviço](/conceitos/camadas-no-express):

```ts regras.ts
interface Pessoa { id: number; papel: 'leitor' | 'professora' }
interface Emprestimo { leitorId: number; turmaDe: number }

export function podeRenovar(pessoa: Pessoa, emprestimo: Emprestimo): boolean {
  if (emprestimo.leitorId === pessoa.id) return true
  return pessoa.papel === 'professora' && emprestimo.turmaDe === pessoa.id
}
```

Por ser uma função pura, o teste dela tem uma linha.

> [!nao] Esconder o botão e parar por aí
>
> A tela sem o botão “Apagar” ajuda quem usa. O endereço continua aberto para quem tem `curl`. A decisão que vale é a do servidor.

> [!atencao] Teste o que **não** pode
>
> Para cada rota protegida, escreva um [teste](/conceitos/testes-de-login-no-express) com a pessoa errada. É o teste que ninguém lembra, e o que pega a falha mais cara.
