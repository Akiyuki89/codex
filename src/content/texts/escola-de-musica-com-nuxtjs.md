> [!definicao]
>
> A **Escola de música** vende cursos on-line. Quem chega da rua vê 120 cursos e a agenda ao vivo. Quem se matriculou entra, assiste às aulas e acompanha quanto já viu. São **duas casas no mesmo endereço**: uma aberta a todos, outra com porta e chave.

> [!analogia] O concerto na praça
>
> Na praça, a música é uma só, e **mil pessoas ouvem de uma vez**. Já a aula particular acontece numa sala fechada, para uma pessoa, com o nome dela na porta. Tocar o concerto de novo para cada um que passa seria loucura. Deixar a sala aberta também.

```animacao
concerto-na-praca-nuxtjs
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Movimento | Cada visita monta a mesma página do zero | O catálogo fica pronto no *build* |
| Mistura de alunos | Um cache mal configurado entrega a página da Ana para a Bia | Uma regra de cache para cada tipo de página |
| Vídeo copiado | O endereço do vídeo vai parar num grupo | Link assinado, que vence em dois minutos |
| Progresso perdido | A aba fecha, ou dois aparelhos se atropelam | Guardamos os trechos vistos, e eles se somam |
| Abuso | Um robô testa mil senhas por minuto | Limite de pedidos por aluno e por endereço |

## O caminho de uma aula

**Do catálogo ao último minuto**

```fluxo
A página inicial chega pronta, sem trabalho do servidor
A Ana entra, e recebe um cookie que nenhum script lê
A aula abre se a matrícula vale e a anterior terminou
O servidor entrega um link de vídeo com hora para vencer
A cada dez segundos, o tocador conta o que ela assistiu
Com 90% visto, a próxima aula destranca
```

## As pastas

```arvore
escola-de-musica/
├── nuxt.config.ts
├── package.json
├── tsconfig.json
├── semear.ts  # cria a escola de mentira
├── shared/dominio/  # regras, usadas nos dois lados
├── server/
│   ├── aplicacao/  # o que a escola faz
│   ├── infra/  # banco, senhas, arquivos
│   ├── utils/escola.ts  # encaixa as peças
│   ├── middleware/  # o porteiro
│   ├── api/  # as rotas da API
│   └── routes/video/  # a entrega do vídeo
├── app/  # páginas e componentes
├── testes/
└── medir/  # a versão ingênua e a medição
```

## Preparar

Você precisa do Node.js 24 ou mais novo, que já traz o SQLite. Crie as pastas e estes dois arquivos:

```json package.json
{
  "name": "escola-de-musica",
  "private": true,
  "type": "module",
  "engines": {
    "node": ">=24"
  },
  "scripts": {
    "semear": "node semear.ts",
    "dev": "nuxt dev",
    "build": "nuxt build",
    "start": "node .output/server/index.mjs",
    "test": "node --test 'testes/*.test.ts'",
    "medir": "node semear.ts && nuxt build && nuxt build medir/ingenua && node medir/medir.ts",
    "tipos": "nuxt typecheck"
  },
  "dependencies": {
    "nuxt": "^4.7.1",
    "vue": "^3.5.48",
    "vue-router": "^5.7.7"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "playwright": "^1.66.1",
    "typescript": "~6.0.3",
    "vue-tsc": "^3.4.5"
  }
}
```

```json tsconfig.json
{
  "files": [],
  "references": [
    { "path": "./.nuxt/tsconfig.app.json" },
    { "path": "./.nuxt/tsconfig.server.json" },
    { "path": "./.nuxt/tsconfig.shared.json" },
    { "path": "./.nuxt/tsconfig.node.json" }
  ]
}
```

As bibliotecas são só o **Nuxt e o Vue**. Banco, criptografia e arquivos vêm do próprio Node.js.

## A escola de mentira

Este programa cria 120 cursos, três alunos e as aulas. Gravar vídeos de verdade não cabe aqui, então ele **toca escalas e salva em WAV**, que a etiqueta `<video>` também reproduz. Com um `.mp4` seu, o caminho é o mesmo.

```ts semear.ts
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { abrirBanco } from './server/infra/banco.ts'
import { guardarSenha } from './server/infra/segredos.ts'

const pasta = process.env.NUXT_PASTA ?? 'dados'
rmSync(pasta, { recursive: true, force: true })
mkdirSync(`${pasta}/videos`, { recursive: true })
abrirBanco(`${pasta}/escola.db`).fechar() // cria as tabelas
const db = new DatabaseSync(`${pasta}/escola.db`)

/** Faz o papel do vídeo: três minutos de escala tocada, em WAV. Troque por um .mp4 seu e nada mais muda. */
function gravar(nome: string, notas: number[]) {
  const [TAXA, SEGUNDOS] = [22_050, 180]
  const som = Buffer.alloc(44 + TAXA * SEGUNDOS * 2)
  som.write('RIFF', 0)
  som.writeUInt32LE(som.length - 8, 4)
  som.write('WAVEfmt ', 8)
  som.writeUInt32LE(16, 16)
  for (const [i, v] of [1, 1].entries()) som.writeUInt16LE(v, 20 + i * 2)
  som.writeUInt32LE(TAXA, 24)
  som.writeUInt32LE(TAXA * 2, 28)
  for (const [i, v] of [2, 16].entries()) som.writeUInt16LE(v, 32 + i * 2)
  som.write('data', 36)
  som.writeUInt32LE(som.length - 44, 40)
  for (let i = 0; i < TAXA * SEGUNDOS; i++) {
    const t = i / TAXA
    const nota = notas[Math.floor(t * 2) % notas.length]!
    som.writeInt16LE(9_000 * Math.exp(-3 * (t % 0.5)) * Math.sin(2 * Math.PI * nota * t), 44 + i * 2)
  }
  writeFileSync(`${pasta}/videos/${nome}`, som)
}
gravar('escala-de-do.wav', [262, 294, 330, 349, 392, 440, 494, 523])
gravar('escala-de-la.wav', [220, 247, 262, 294, 330, 349, 415, 440])

const INSTRUMENTOS = ['Violão', 'Piano', 'Canto', 'Bateria', 'Violino', 'Flauta', 'Baixo', 'Ukulele', 'Cavaquinho', 'Teclado', 'Saxofone', 'Pandeiro']
const TEMAS = ['Primeiras notas', 'Ritmo', 'Escalas', 'Acordes', 'Samba', 'Choro', 'Bossa nova', 'Improviso', 'Leitura', 'Palco']
const AULAS = ['Boas-vindas', 'Postura', 'O som', 'Contando o tempo', 'Mão esquerda', 'Mão direita', 'Juntando tudo', 'Primeira música', 'Dinâmica', 'Repertório', 'Ensaio', 'Apresentação']
const slug = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll(' ', '-')

db.exec('BEGIN')
for (const instrumento of INSTRUMENTOS) {
  for (const [nivel, tema] of TEMAS.entries()) {
    const curso = slug(`${instrumento} ${tema}`)
    const descricao = `${tema} para quem toca ${instrumento.toLowerCase()}, com exercícios curtos e uma música por semana. `.repeat(8)
    db.prepare('INSERT INTO cursos VALUES (?, ?, ?, ?, ?, ?, ?)').run(curso, `${instrumento}: ${tema.toLowerCase()}`, instrumento, nivel + 1, 90 + nivel * 15, `${AULAS.length} aulas de ${instrumento.toLowerCase()}, no seu ritmo.`, descricao)
    for (const [i, titulo] of AULAS.entries()) {
      const arquivo = i % 2 ? 'escala-de-la.wav' : 'escala-de-do.wav'
      db.prepare('INSERT INTO aulas VALUES (?, ?, ?, ?, ?, ?)').run(`${curso}-${i + 1}`, curso, i + 1, titulo, 180, arquivo)
    }
    if (nivel === 0) db.prepare('INSERT INTO aoVivo VALUES (?, ?, ?)').run(curso, Date.now() + (INSTRUMENTOS.indexOf(instrumento) + 1) * 86_400_000, 12)
  }
}
const senha = await guardarSenha('musica123')
const ano = Date.now() + 365 * 86_400_000
for (const [id, nome, ate] of [['ana', 'Ana', ano], ['bia', 'Bia', ano], ['caio', 'Caio', 1]] as const) {
  db.prepare('INSERT INTO alunos VALUES (?, ?, ?, ?)').run(id, `${id}@escola.test`, nome, senha)
  for (const curso of id === 'bia' ? ['piano-choro'] : ['violao-samba', 'canto-ritmo']) db.prepare('INSERT INTO matriculas VALUES (?, ?, ?)').run(id, curso, ate)
}
db.exec('COMMIT')
console.log(`Pronto em ${pasta}/: ${INSTRUMENTOS.length * TEMAS.length} cursos. Entre com ana@escola.test e musica123.`)
```

```bash
npm install
npm run semear
NUXT_SEGREDO=troque-por-32-letras-sorteadas-ok npm run dev
```

A Ana e a Bia têm matrículas em dia. A do Caio venceu, para você ver a recusa.

## Aonde queremos chegar

| Situação | Ingênua | Rápida |
| --- | --- | --- |
| Página inicial, entregas por segundo | cerca de 120 | mais de 11 mil |
| As mais lentas, com 20 visitantes juntos | cerca de 200 ms | cerca de 5 ms |
| Baixado na primeira visita | 445 KB | 84 KB |
| Avisos de progresso em 20 segundos | 77 | 2 |

[No último artigo](/conceitos/escola-de-musica-com-nuxtjs-desempenho-e-entrega) você repete a medição, e vê também o que quase não mudou.

> [!nao] Uma regra só para o site inteiro
>
> “Põe cache em tudo” mistura alunos. “Não põe cache em nada” derruba o servidor no dia da promoção. A pergunta certa é feita página por página: **para quem ela é igual, e por quanto tempo?**

> [!atencao] Leia na ordem
>
> Cada artigo mostra os arquivos inteiros. O `npm run dev` só abre tudo quando todos estiverem no lugar.
