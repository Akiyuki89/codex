> [!definicao]
>
> **Transformar** é trocar TypeScript por JavaScript, tirando as etiquetas. **Conferir** é ler as etiquetas e achar o que não combina. O `tsc` faz as duas coisas. **esbuild**, **SWC** e **tsx** fazem só a primeira.

> [!analogia] Quem arranca e quem lê
>
> Na saída do galpão trabalham duas pessoas. Uma **arranca** etiquetas, cem por minuto, sem olhar. A outra **lê** com calma. Se você demitir quem lê, a fila anda do mesmo jeito. Só que agora vidro vai embaixo de tijolo, e ninguém avisou.

```animacao
quem-arranca-e-quem-le-ts
```

## A prova

Um arquivo com um erro de tipo evidente:

```ts total.ts
type Item = { nome: string; preco: number }

const itens: Item[] = [
  { nome: 'fita', preco: 12 },
  { nome: 'lacre', preco: '8' },
]

const total = itens.reduce((soma, item) => soma + item.preco, 0)
console.log('Total:', total)
```

O **tsx** roda sem reclamar:

```bash
npx tsx total.ts
```

```text saída
Total: 128
```

`12 + '8'` virou o texto `128`. Um total de 20 reais saiu como 128. O **esbuild** também não vê nada:

```bash
npx esbuild total.ts --log-level=warning
```

```text saída
const itens = [
  { nome: "fita", preco: 12 },
  { nome: "lacre", preco: "8" }
];
const total = itens.reduce((soma, item) => soma + item.preco, 0);
```

E o **tsc**:

```text saída
total.ts:5:20 - error TS2322: Type 'string' is not assignable to type 'number'.
5   { nome: 'lacre', preco: '8' },
                     ~~~~~
  total.ts:1:29 - The expected type comes from property 'preco' which is declared here on type 'Item'
    1 type Item = { nome: string; preco: number }
                                  ~~~~~
```

Só um deles leu a etiqueta. Ele ainda mostra, no fim, **onde** a regra foi escrita.

## Quem é quem

| Ferramenta | O que faz | Confere tipos? | Aparece em |
| --- | --- | --- | --- |
| `tsc` | Confere e transforma | **Sim** | Todo projeto |
| esbuild | Transforma e junta arquivos | Não | Ferramentas de build, tsx |
| SWC | Transforma | Não | Next.js, entre outros |
| Oxc | Transforma | Não | Vite 8 |
| tsx | Roda o `.ts` na hora | Não | Scripts e servidores em desenvolvimento |
| Node.js | Apaga e roda | Não | Scripts e servidores |

O SWC não foi executado aqui. A descrição dele segue a documentação.

## Por que eles são rápidos

Para apagar uma etiqueta, só é preciso **achá-la** no texto. Para conferir, é preciso abrir todos os arquivos ligados àquele e comparar tudo com tudo. São tarefas de tamanhos diferentes. Mesmo com o compilador novo, a conferência dá mais trabalho.

## tsx ou Node.js?

Os dois rodam um `.ts` sem passo extra. O tsx aceita mais coisas:

```ts zona.ts
enum Zona {
  Norte = 'norte',
  Sul = 'sul',
}

console.log('Zona:', Zona.Sul)
```

O resultado:

```text saída
Zona: sul
```

O Node.js recusaria esse `enum`.

```ramos
Preciso rodar um arquivo .ts
Node.js recente, sem enum e sem JSX -> node arquivo.ts
Projeto com enum, JSX ou apelidos de paths -> npx tsx arquivo.ts
É um site -> A ferramenta do site já cuida
```

Nos tutoriais antigos aparece o `ts-node`, que também conferia os tipos. Hoje ele quase não recebe versões novas.

## A dupla que funciona

**Um trabalho para cada um**

```fluxo
Enquanto programa | tsx ou Vite roda na hora
No editor | O conferente sublinha o que você abre
Antes de enviar | tsc --noEmit lê tudo
No servidor | Roda o JavaScript pronto
```

> [!atencao] "tsx" tem dois sentidos
>
> `tsx` é a ferramenta que roda arquivos. `.tsx` é a terminação de arquivos com telas em JSX. Uma não depende da outra.
