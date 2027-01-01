> [!definicao]
>
> O TypeScript aceita um objeto que tenha **mais** campos do que o pedido. Há uma exceção: quando você escreve o objeto **ali mesmo**, entre chaves, um campo desconhecido é recusado. Essa exceção se chama **checagem de propriedades a mais**.

> [!analogia] O formulário novo e a caixa que já existia
>
> Se alguém preenche um formulário **agora**, na frente do conferente, e inventa um campo "cor do laço", ele pergunta: "isso não existe aqui; não seria outro campo?". Mas, se chega uma **caixa pronta** de outro depósito, com uma etiqueta extra colada, ele confere o que precisa e ignora o resto.

```animacao
campo-inventado-ts
```

## O mesmo objeto, duas respostas

```ts laco.ts
type Caixa = { peso: number; destino?: string }

function despachar(caixa: Caixa) {
  console.log('peso', caixa.peso)
}

const pronta = { peso: 2, laco: 'azul' }
despachar(pronta)

despachar({ peso: 2, laco: 'azul' })
```

O resultado:

```text saída
laco.ts:10:22 - error TS2353: Object literal may only specify known properties, and 'laco' does not exist in type 'Caixa'.

10 despachar({ peso: 2, laco: 'azul' })
                        ~~~~
```

A primeira chamada passou, a segunda não. O valor é igual. O que muda é **quem está olhando**: na segunda, o objeto só existe para aquela chamada. Se ninguém vai ler `laco`, escrevê-lo só pode ser engano.

## O engano que ela pega

O motivo real são os campos opcionais. Um erro de digitação neles não faria falta a ninguém:

```ts digitacao.ts
type Caixa = { peso: number; destino?: string }

const caixa: Caixa = { peso: 2, destno: 'Recife' }
```

O resultado:

```text saída
digitacao.ts:3:33 - error TS2561: Object literal may only specify known properties, but 'destno' does not exist in type 'Caixa'. Did you mean to write 'destino'?

3 const caixa: Caixa = { peso: 2, destno: 'Recife' }
                                  ~~~~~~
```

Sem a regra, a caixa ficaria **sem destino** em silêncio, porque `destino` pode faltar. Com ela, ainda vem a sugestão do nome certo.

## Quando você quer o campo a mais

| Situação | O que fazer |
| --- | --- |
| O campo faz parte do negócio | Acrescente ao tipo, com `?` se puder faltar |
| Chaves livres, como em um dicionário | Use uma assinatura de índice |
| Só naquela chamada, e você sabe por quê | Guarde em uma variável antes |

Evite calar com `as Caixa`: ele esconde também os outros erros do objeto.

## Aceito não quer dizer removido

O TypeScript não mexe nos valores. O campo extra continua lá:

```ts continua.ts
type Publico = { nome: string }

const usuario = { nome: 'Lia', senha: 'segredo' }
const publico: Publico = usuario

console.log(JSON.stringify(publico))
```

O resultado:

```text saída
{"nome":"Lia","senha":"segredo"}
```

O tipo `Publico` só fala de `nome`, e a senha **foi junto**. Para enviar só o permitido, monte o objeto campo a campo: `{ nome: usuario.nome }`.

## Por que não proibir sempre

Porque aceitar campos a mais é o que torna as funções reaproveitáveis. Uma função que pede `{ nome: string }` serve para pessoa, empresa e cidade. Isso é a tipagem estrutural: vale o formato, e não o nome.

> [!atencao] Em uniões, ela é mais mansa
>
> Se o tipo é `A | B`, um objeto com campos misturados dos dois pode passar. Para separar de verdade, use uma união discriminada, com um campo que diz qual é o caso.
