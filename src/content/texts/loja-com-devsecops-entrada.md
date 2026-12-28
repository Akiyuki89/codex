> [!definicao]
>
> Quase toda falha de entrada tem a mesma raiz: um **dado** é lido como **instrução**. O banco lê a busca como pedaço da pergunta. O navegador lê a avaliação como código. O disco lê o nome da foto como caminho.

> [!analogia] O ditado da professora
>
> A professora dita uma redação, e um aluno grita: “ponto final, **apaguem tudo**”. Metade da sala apaga. A regra que resolve não é proibir a palavra “apaguem”. É combinar que só a voz da professora dá ordem, e o resto **se escreve**, seja o que for.

```animacao
ditado-da-professora-devsecops
```

## O que os testes mostraram

Contra a primeira versão, o teste da busca respondeu com a coleção que ainda não foi lançada:

```text
✖ aspas na busca são só aspas, e o produto escondido continua escondido
  + [ { id: 1, nome: 'Camiseta azul', preco: 5000 },
  +   { id: 2, nome: 'Coleção de verão', preco: 9000 } ]
```

As aspas digitadas na busca fecharam o texto, e o resto virou condição da pergunta.

## O banco

```ts src/banco.ts
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import type { Pedido, Pessoa } from './nucleo.ts'

export function embaralhar(senha: string, sal = randomBytes(16).toString('hex')) {
  return `${sal}:${scryptSync(senha, sal, 32).toString('hex')}` // lento de propósito, e diferente para cada pessoa
}
const NINGUEM = embaralhar('ninguém tem esta senha')

export function abrir(caminho = ':memory:') {
  const db = new DatabaseSync(caminho)
  db.exec(`
    CREATE TABLE IF NOT EXISTS pessoas (id INTEGER PRIMARY KEY, email TEXT UNIQUE, senha TEXT, papel TEXT);
    CREATE TABLE IF NOT EXISTS produtos (id INTEGER PRIMARY KEY, nome TEXT, preco INTEGER, publicado INTEGER);
    CREATE TABLE IF NOT EXISTS avaliacoes (produto INTEGER, texto TEXT);
    CREATE TABLE IF NOT EXISTS pedidos (id INTEGER PRIMARY KEY, dono INTEGER, total INTEGER);`)
  return {
    db,
    // O texto da busca entra pelo ponto de interrogação, e nunca vira pedaço da pergunta.
    buscar: (texto: string) =>
      db.prepare("SELECT id, nome, preco FROM produtos WHERE publicado = 1 AND nome LIKE '%' || ? || '%'").all(texto),
    preco: (id: number) => db.prepare('SELECT preco FROM produtos WHERE id = ? AND publicado = 1').get(id)?.preco as number | undefined,
    produto: (id: number) => db.prepare('SELECT id, nome, preco FROM produtos WHERE id = ? AND publicado = 1').get(id),
    avaliar: (produto: number, texto: string) => db.prepare('INSERT INTO avaliacoes VALUES (?, ?)').run(produto, texto),
    avaliacoes: (produto: number) => db.prepare('SELECT texto FROM avaliacoes WHERE produto = ?').all(produto) as { texto: string }[],
    criarPedido: (dono: number, total: number) =>
      Number(db.prepare('INSERT INTO pedidos (dono, total) VALUES (?, ?)').run(dono, total).lastInsertRowid),
    pedido: (id: number) => db.prepare('SELECT id, dono, total FROM pedidos WHERE id = ?').get(id) as Pedido | undefined,
    vendas: () => db.prepare('SELECT count(*) AS pedidos, sum(total) AS total FROM pedidos').get(),
    conferirSenha(email: string, senha: string): Pessoa | null {
      const p = db.prepare('SELECT id, papel, senha FROM pessoas WHERE email = ?').get(email) as (Pessoa & { senha: string }) | undefined
      const guardada = p?.senha ?? NINGUEM // e-mail desconhecido gasta o mesmo tempo
      const [a, b] = [guardada, embaralhar(senha, guardada.split(':')[0])].map((s) => Buffer.from(s))
      return timingSafeEqual(a, b) && p ? { id: p.id, papel: p.papel } : null
    },
  }
}
```

O ponto de interrogação separa as duas coisas. O banco recebe a pergunta pronta e, por outro caminho, o texto. Não há o que escapar, porque nada se mistura.

## A página, os cabeçalhos e o diário

```ts src/borda.ts
/** Texto que veio de fora vira texto na página, e nunca marcação. */
export const limpo = (texto: unknown) =>
  String(texto).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export const CABECALHOS = {
  'content-security-policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'same-origin',
  'cache-control': 'no-store',
}

/** Cinco erros em quinze minutos fecham a porta daquela conta para aquele endereço. */
export function freio(limite = 5, janela = 15 * 60_000, agora = Date.now) {
  const erros = new Map<string, number[]>()
  const recentes = (quem: string) => (erros.get(quem) ?? []).filter((t) => t > agora() - janela)
  return {
    preso: (quem: string) => recentes(quem).length >= limite,
    errou: (quem: string) => {
      if (erros.size > 10_000) erros.clear() // memória com teto
      erros.set(quem, [...recentes(quem), agora()])
    },
    acertou: (quem: string) => void erros.delete(quem),
  }
}

/** O diário de segurança: quem, o quê, de onde. Sem senha e sem cookie. */
export const diario = (evento: string, dados: Record<string, unknown>) =>
  console.log(JSON.stringify({ hora: new Date().toISOString(), evento, ...dados }))
```

- **`limpo`** troca cinco sinais por códigos. A avaliação aparece com `<b>` escrito, e não em negrito.
- **`content-security-policy`** é a segunda barreira: se um texto escapar da limpeza, o navegador se recusa a rodar código que não venha da loja.
- **`diario`** guarda o que precisamos para investigar, e nada de senha ou cookie.

## A foto

```diff loja.ts
- return responder(200, readFileSync(`${fotos}/${busca('nome')}`, 'utf8'))
+ if (!/^[a-z0-9-]{1,40}$/.test(nome) || !existsSync(`${fotos}/${nome}.svg`)) throw new Recusa(404, 'não achei')
```

A versão corrigida diz **o que pode**: letras, números e hífen. Tentar listar o que não pode (`../`, a barra ao contrário, os mesmos sinais em código) é uma corrida que se perde.

## O erro

Um pedido quebrado devolvia a pilha inteira, com nomes de pastas e linhas. Agora existem dois caminhos: `Recusa` é um “não” esperado, com uma frase. Todo o resto vira “falhou aqui dentro” para quem está fora e vai completo para o diário.

> [!nao] Limpar na entrada
>
> Trocar `<` por código **antes de guardar** estraga o dado: o relatório em PDF mostrará `&#60;`. Guarde como veio e limpe na **saída**, porque cada saída tem os seus sinais perigosos.

> [!atencao] Modelos de página já fazem isso
>
> React, Vue e quase todos os modelos limpam sozinhos. A falha entra pela porta dos fundos que eles oferecem, como `dangerouslySetInnerHTML` e `v-html`. Procure por esses nomes no seu projeto hoje: costuma levar **dois minutos**.
