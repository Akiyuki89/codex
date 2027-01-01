> [!definicao]
>
> **Autocompletar** é a lista de sugestões que aparece enquanto você digita. **Refatorar** é reorganizar o código sem mudar o que ele faz, como trocar um nome ruim por um bom. Os dois ficam confiáveis quando o editor conhece os tipos.

> [!analogia] O ajudante que conhece as prateleiras
>
> O Téo pergunta: "o que temos na caixa 12?". Um ajudante novo responde "não sei, vou abrir". O ajudante que **lê as etiquetas** responde na hora: peso, destino e se é frágil. E se o Téo decide que "destino" agora se chama "cidade", ele troca a etiqueta certa em cada caixa, sem mexer no livro cujo título é "Destino".

```animacao
ajudante-le-etiquetas-ts
```

## O ponto que abre a lista

Você cria um objeto e, na linha de baixo, digita só `caixa` e um ponto:

```ts caixa.ts
const caixa = { peso: 2, destino: 'Recife', fragil: true }

caixa.
```

O editor mostra:

```text saída
peso
destino
fragil
```

São os três campos do objeto, e nada mais. Você não precisa decorar nomes nem abrir outro arquivo. Essa lista veio do **mesmo serviço** que o VS Code consulta.

Com um texto, a lista é outra. Estas são dez das opções para `caixa.destino.`:

```text saída
toString, charAt, charCodeAt, concat, indexOf, lastIndexOf, localeCompare, match, replace, search
```

## O mouse que explica

Pare o mouse em cima de um nome. O editor diz o tipo, mesmo que você não tenha escrito nenhum:

```ts mouse.ts
const pesos = [2, 5, 9]
//    ^?

const maior = Math.max(...pesos)
//    ^?
```

O sinal `^?` é só uma marca usada nesta trilha para dizer "o mouse está aqui". Em cada marca, o editor responde:

```text saída
const pesos: number[]
const maior: number
```

## Renomear sem medo

Veja um arquivo em que a palavra `peso` aparece com três sentidos:

```ts renomear.ts
const caixa = { peso: 2 }
const aviso = 'o peso vale até 30 kg'
const peso = 99

console.log(caixa.peso * 3)
console.log(aviso, peso)
```

Com "Renomear símbolo" (tecla **F2** no VS Code) no `peso` da caixa, para `pesoEmKg`, o editor muda só estas linhas:

```text saída
renomear.ts:1   const caixa = { peso: 2 }
renomear.ts:5   console.log(caixa.peso * 3)
```

A frase do aviso e a variável `peso` ficaram em paz. Um "localizar e substituir" teria trocado tudo.

| Ferramenta | O que ela enxerga | Resultado |
| --- | --- | --- |
| Localizar e substituir | As letras `p-e-s-o` | Troca até dentro de frases |
| Renomear símbolo | O campo `peso` **desta** caixa | Troca só os usos reais, em todos os arquivos |

## Mudar e deixar a lista guiar

Nem toda mudança tem um botão. Para trocar um texto por um objeto, por exemplo, o jeito é:

**Refatorar seguindo os erros**

```fluxo
Mude a peça principal | O tipo, a função ou o campo
Rode o conferente | Ele lista quem ficou para trás
Conserte um por um | Na ordem da lista
Lista vazia | Agora rode os testes
```

> [!atencao] O nome em texto escapa
>
> Se alguém usa o campo por meio de um texto solto, como `dados['pe' + 'so']`, ou se ele vem de um arquivo JSON, o editor não sabe que são a mesma coisa. Depois de renomear, procure também por usos assim.
