> [!definicao]
>
> **`strict`** não é uma opção: é um **pacote** com várias. Um projeto antigo que o ligue de uma vez pode ver **mil erros**. A saída é ligar **uma parte por vez**, zerar os erros dela e passar à próxima.

> [!analogia] Subir a escada
>
> O galpão ganhou um segundo andar. Ninguém pula do chão para cima. Há uma **escada**, e cada degrau é firme antes do próximo. Quem parar no terceiro já está mais alto do que antes e não cai de volta, porque o degrau **ficou pronto**.

```animacao
escada-do-strict-ts
```

## Na atualização para o TypeScript 7

O `strict` agora vem **ligado** quando ninguém diz nada. Um projeto que nunca falou no assunto pode acordar com centenas de erros:

```ts antigo.ts
function rotulo(caixa) {
  return caixa.codigo
}

const achada = ['A1', 'B2'].find((codigo) => codigo === 'Z9')
console.log(achada.length)
```

O resultado:

```text saída
antigo.ts(1,17): error TS7006: Parameter 'caixa' implicitly has an 'any' type.
antigo.ts(6,13): error TS18048: 'achada' is possibly 'undefined'.
```

Para voltar a respirar, **escreva** o valor antigo:

```bash
npx tsc --noEmit --strict false antigo.ts
```

```text saída
nenhum erro
```

Não é desistência. É o ponto de partida da escada.

## A ordem dos degraus

| Degrau | Opção | Costuma dar |
| --- | --- | --- |
| 1 | `strictBindCallApply`, `noImplicitThis` | Quase nenhum erro |
| 2 | `useUnknownInCatchVariables` | Poucos, todos em `catch` |
| 3 | `strictFunctionTypes`, `strictBuiltinIteratorReturn` | Poucos, alguns difíceis |
| 4 | `noImplicitAny` | Muitos, quase todos mecânicos |
| 5 | `strictNullChecks` | Muitos, e alguns são defeitos de verdade |
| 6 | `strictPropertyInitialization` | Só em classes. Exige o 5 |

```json
{
  "compilerOptions": {
    "strict": false,
    "strictBindCallApply": true,
    "noImplicitThis": true,
    "useUnknownInCatchVariables": true
  }
}
```

Quando todos estiverem ligados, apague as linhas e deixe só `"strict": true`.

## Medir antes de ligar

Conte os erros de cada degrau **sem** mudar o tsconfig:

```bash
for opcao in noImplicitAny strictNullChecks; do
  echo "$opcao: $(npx tsc --noEmit --strict false --$opcao antigo.ts | grep -c 'error TS')"
done
```

```text saída
noImplicitAny: 1
strictNullChecks: 1
```

Com os números na mão, a equipe decide o próximo degrau.

## O degrau mais alto

`strictNullChecks` muda o projeto inteiro. Vale ir **por partes**:

**Um arquivo por vez**

```fluxo
Comece pelas folhas | Arquivos que não importam outros do projeto
Conserte os tipos, e não os usos | Se pode faltar, escreva no tipo
Marque o que não der para resolver | ts-expect-error, com o motivo
Impeça novos casos | O servidor de testes conta, e o número não pode subir
```

A marca se conserta sozinha: no dia em que o erro sumir, o comentário **vira erro** e pede para sair.

```ts marca.ts
const achada = ['A1', 'B2'].find((codigo) => codigo === 'A1')

// @ts-expect-error: pendência do strict, ver a lista da equipe
console.log(achada.length)
```

O resultado:

```text saída
2
```

## Consertos bons e ruins

| Erro | Ruim | Bom |
| --- | --- | --- |
| Pode ser `undefined` | `achada!.length` | `if (!achada) return` |
| Parâmetro sem tipo | `caixa: any` | `caixa: Caixa` ou `unknown` |
| Campo sem valor na classe | `nome!: string` | Receber no construtor |
| Valor que nunca é nulo | Espalhar `?.` | Corrigir o tipo na origem |

Cada `!` posto para calar é uma pergunta que alguém vai responder depois, com o sistema no ar.

## Depois do strict

Ainda há degraus fora do pacote, como `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes`. Use o mesmo método.

> [!atencao] Não misture a escada com mudanças de comportamento
>
> Ao ligar o `strictNullChecks`, você vai achar defeitos reais. Anote e conserte em **outro** pedido de revisão. Um pedido que muda tipos **e** regras ninguém consegue revisar direito.
