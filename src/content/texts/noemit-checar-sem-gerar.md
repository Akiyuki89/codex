> [!definicao]
>
> **`noEmit`** quer dizer "não emita", ou seja, não escreva arquivos. Com ela, o `tsc` faz só metade do trabalho: confere os tipos, mostra os erros e termina.

> [!analogia] Só conferir, sem despachar
>
> Em alguns galpões, o despacho é de outra empresa, com uma esteira muito rápida. O conferente do Téo não precisa carregar nada. Ele anda pelo corredor, lê as etiquetas e entrega **a prancheta**. Se a prancheta estiver limpa, a outra empresa despacha.

```animacao
so-a-prancheta-ts
```

## Na linha de comando

```ts caixa.ts
const destino: string = 'Natal'
console.log(destino.toUpperCase())
```

```bash
npx tsc --noEmit caixa.ts
ls
```

```text saída
caixa.ts
errado.ts
package.json
```

Nenhum `.js` apareceu. Só há o arquivo que você escreveu.

## No tsconfig.json

Se o projeto sempre usa outra ferramenta para gerar, deixe fixo:

```json
{
  "compilerOptions": {
    "noEmit": true,
    "strict": true
  }
}
```

Agora `npx tsc`, sozinho, já é só conferência.

## Quem gera, então?

| Você usa | Quem apaga os tipos e roda | O papel do `tsc` |
| --- | --- | --- |
| Node.js direto no `.ts` | O próprio Node.js | Só conferir |
| Vite, Next.js, Astro | A ferramenta | Só conferir |
| tsx | O tsx | Só conferir |
| Uma biblioteca publicada no npm | O `tsc` | Conferir e gerar |

Essas ferramentas são rápidas porque **pulam a conferência**. Veja uma delas aceitando um erro sem piscar:

```ts errado.ts
const peso: number = 'dois quilos'
console.log(peso)
```

```bash
npx esbuild errado.ts
```

```text saída
const peso = "dois quilos";
console.log(peso);
```

O esbuild tirou a etiqueta e seguiu em frente. Sem o `tsc --noEmit`, esse erro iria para o ar.

## O script typecheck

Dê um nome ao comando no `package.json`:

```json package.json
{
  "scripts": {
    "typecheck": "tsc --noEmit errado.ts"
  }
}
```

Em um projeto com `tsconfig.json`, o comando seria só `tsc --noEmit`. Rodando:

```bash
npm run typecheck
```

```text saída
errado.ts(1,7): error TS2322: Type 'string' is not assignable to type 'number'.
```

O `npm` termina com falha. É isso que você quer na publicação automática:

**Antes de publicar**

```fluxo
npm run typecheck | Os tipos combinam?
npm test | O programa faz o que deve?
npm run build | Gera os arquivos finais
Publica | Só se os três passaram
```

> [!atencao] "O build passou" não quer dizer "os tipos estão certos"
>
> Algumas ferramentas conferem durante o build, e outras não. Não conte com isso. Deixe o `typecheck` como um passo separado, com o nome à vista.
