> [!definicao]
>
> Fora do grupo `strict` existem **opções extras de rigor**, desligadas por padrão. Cada uma procura um tipo específico de descuido. Você liga as que fazem sentido para a equipe.

> [!analogia] Pedidos especiais ao conferente
>
> O conferente já trabalha com atenção. Mas o Téo pode pedir extras: "avise se sobrar **caixa esquecida** no canto", "confira se **toda** rota termina em algum lugar", "se alguém pegar da prateleira, lembre que pode não haver nada ali". Cada pedido tem um custo em atenção. Por isso são escolhidos um a um.

```animacao
pedidos-extras-ao-conferente-ts
```

## As opções, uma a uma

| Opção | Avisa quando |
| --- | --- |
| `noUncheckedIndexedAccess` | Você pega um item da lista sem conferir se existe |
| `exactOptionalPropertyTypes` | Um campo opcional recebe `undefined` escrito à mão |
| `noUnusedLocals` | Uma variável foi criada e nunca usada |
| `noUnusedParameters` | Um parâmetro nunca é usado |
| `noImplicitReturns` | Um caminho da função esquece de devolver valor |
| `noFallthroughCasesInSwitch` | Um `case` escorrega para o de baixo |
| `noImplicitOverride` | Um método substitui outro sem dizer `override` |
| `noPropertyAccessFromIndexSignature` | Você usa ponto em uma chave que talvez não exista |

## Vendo quatro delas

```ts rota.ts
function prazo(regiao: string, urgente: boolean) {
  const taxa = 10

  if (regiao === 'norte') {
    return 7
  } else if (regiao === 'sul') {
    return 3
  }
}

function avisar(status: string) {
  switch (status) {
    case 'saiu':
      console.log('Saiu do galpão')
    case 'chegou':
      console.log('Chegou ao cliente')
  }
}

avisar('saiu')
console.log(prazo('leste', true))
```

Só com o padrão, nenhum aviso. E o programa diz bobagem: avisa que chegou uma caixa que só saiu.

```text saída
Saiu do galpão
Chegou ao cliente
undefined
```

Ligando as quatro:

```json tsconfig.json
{
  "compilerOptions": {
    "noEmit": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["rota.ts"]
}
```

O resultado:

```text saída
rota.ts(1,10): error TS7030: Not all code paths return a value.
rota.ts(1,32): error TS6133: 'urgente' is declared but its value is never read.
rota.ts(2,9): error TS6133: 'taxa' is declared but its value is never read.
rota.ts(13,5): error TS7029: Fallthrough case in switch.
```

Quatro avisos, quatro descuidos reais: o parâmetro `urgente` ignorado, a `taxa` esquecida, uma região sem prazo e a falta de um `break`.

## Um parâmetro que você não usa de propósito

Às vezes o parâmetro é obrigatório pela posição. Um **sublinhado** na frente do nome diz "eu sei":

```ts sublinhado.ts
const caixas = ['livros', 'vidro']

const numeradas = caixas.map((_caixa, posicao) => posicao + 1)
console.log(numeradas)
```

O resultado:

```text saída
[ 1, 2 ]
```

## Quais ligar

```ramos
O projeto é novo?
Sim -> noUncheckedIndexedAccess e as quatro do exemplo
Não, e está em TypeScript há tempos -> Uma por vez, consertando tudo antes da próxima
Usa ESLint -> Deixe as de variável sem uso para ele
```

O `npx tsc --init` da versão 7 já cria o projeto com `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes` ligadas. As outras vêm escritas ali, comentadas, esperando você decidir.

> [!nao] Por que não vão dentro do strict?
>
> Porque quebrariam muitos projetos de uma vez, e algumas são questão de gosto. Variável sem uso, por exemplo, atrapalha quem está no meio de um teste rápido.

> [!atencao] Aviso demais vira ruído
>
> Se a equipe passa o dia calando avisos com comentários, a opção está custando mais do que ajuda. Ligue o que vocês vão respeitar.
