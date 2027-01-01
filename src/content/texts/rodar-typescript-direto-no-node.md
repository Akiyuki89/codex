> [!definicao]
>
> O Node.js consegue executar um arquivo `.ts` por conta própria. Ele apaga o que é tipo e roda o que sobra. Isso se chama **type stripping**, "retirada de tipos". Não há pasta `dist` nem passo de compilação.

> [!analogia] Ler por cima do papel
>
> O motorista aprendeu a **ignorar as etiquetas**. Antes, alguém tinha de arrancar todas antes da viagem. Agora ele carrega as caixas com etiqueta e tudo, e não lê nenhuma. A viagem sai na hora. Mas repare: ele também não percebe se uma etiqueta estiver errada.

```animacao
motorista-ignora-etiqueta-ts
```

## Funciona assim

```ts frete.ts
type Caixa = { peso: number; destino: string }

export function calcularFrete(caixa: Caixa): number {
  return caixa.peso * 3
}
```

```ts principal.ts
import { calcularFrete } from './frete.ts'

const valor = calcularFrete({ peso: 6, destino: 'Olinda' })
console.log(`Frete: ${valor} reais`)
```

```bash
node principal.ts
```

```text saída
Frete: 18 reais
```

Note o `./frete.ts`: aqui a extensão é a do arquivo **que existe**. Não há compilação, então não há `.js`.

## As quatro regras

**1. Ele não confere.** Um erro de tipo passa direto:

```ts errado.ts
const peso: number = 'seis'
console.log('Peso:', peso)
```

O resultado:

```text saída
Peso: seis
```

**2. A extensão é obrigatória.** Sem ela:

```ts sem-extensao.ts
import { calcularFrete } from './frete'
console.log(calcularFrete({ peso: 1, destino: 'Natal' }))
```

O resultado:

```text saída
Error [ERR_MODULE_NOT_FOUND]: Cannot find module 'frete' imported from sem-extensao.ts
```

**3. Tipo importado leva `type`.** Escreva `import { type Caixa } from './frete.ts'` ou `import type { Caixa } from './frete.ts'`.

**4. Só o que dá para apagar.** `enum`, `namespace` com código e campos criados no construtor são recusados. Uma opção antiga do Node.js chegou a transformá-los, mas o Node.js 26, usado aqui, não a tem mais. Arquivos `.tsx` também não rodam.

## Avise o conferente

Por padrão, o TypeScript estranha um `import` terminado em `.ts`. Este `tsconfig.json` deixa os dois de acordo:

```json tsconfig.json
{
  "compilerOptions": {
    "noEmit": true,
    "module": "nodenext",
    "target": "esnext",
    "strict": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true
  },
  "files": ["principal.ts"]
}
```

```bash
npx tsc && node principal.ts
```

```text saída
Frete: 18 reais
```

Primeiro confere, depois roda. O `&&` quer dizer "só continue se deu certo".

## O tsconfig não manda no Node.js

O Node.js **nem abre** o `tsconfig.json`. Apelidos de `paths` não funcionam, e o `target` não muda nada. Se você precisa deles, use o tsx ou compile.

## Onde vale a pena

| Situação | Serve? |
| --- | --- |
| Scripts, automações, estudo | Sim |
| Servidor do qual você cuida | Sim, com `tsc --noEmit` antes de publicar |
| Biblioteca publicada no npm | Não: dentro de `node_modules`, o Node.js se recusa a apagar tipos |
| Código para o navegador | Não, o navegador não entende `.ts` |

> [!nao] Desde quando?
>
> O recurso apareceu no Node.js 22, primeiro atrás de uma opção. Nas versões atuais já vem ligado. Em um Node.js antigo, `node arquivo.ts` mostra um erro de extensão desconhecida: atualize ou use o tsx.

> [!atencao] "Rodou, então está certo"
>
> Aqui rodar não prova nada sobre os tipos. Mantenha o hábito: `npx tsc --noEmit` antes de enviar o código.
