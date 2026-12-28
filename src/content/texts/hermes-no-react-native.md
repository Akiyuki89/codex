> [!definicao]
>
> O **Hermes** é o **motor** do React Native: o programa que executa JavaScript dentro do seu aplicativo. No navegador esse papel é do V8 ou do JavaScriptCore. O Hermes foi feito para abrir depressa e gastar pouca memória.

> [!analogia] Os legumes cortados na véspera
>
> Um restaurante pode receber cenoura com terra e descascar com o cliente sentado. Ou pode **lavar, cortar e separar na véspera**. Na hora do pedido, é só ir ao fogo. O trabalho total é parecido. O que muda é **quando** ele acontece: longe dos olhos de quem está com fome.

```animacao
legumes-na-vespera-rn
```

## O que vem cortado

Um motor de navegador recebe **texto**. Antes de executar, precisa ler letra por letra, entender a gramática e montar instruções. Em um pacote de alguns megabytes, isso pesa bem na abertura.

O Hermes faz essa parte no **seu computador**, quando você gera a versão de publicação. O que viaja no celular é o **bytecode**: a lista de instruções prontas.

Dá para ver. O compilador se chama `hermesc` e vem com o projeto:

```js total.js
function total(itens) {
  return itens.reduce((soma, item) => soma + item.preco * item.quantos, 0);
}
```

```text hermesc -O -dump-bytecode total.js (trecho: a função de dentro)
LoadParam         r0, 2
GetByIdShort      r1, r0, 0, "preco"
GetByIdShort      r0, r0, 1, "quantos"
Mul               r1, r1, r0
LoadParam         r0, 1
Add               r0, r0, r1
Ret               r0
```

Leia em voz alta: pega o segundo parâmetro, pega o preço, pega a quantidade, multiplica, pega a soma, soma, devolve. O `r0` e o `r1` são gavetas de rascunho. Não sobrou nada para interpretar.

## Por que não o motor do navegador

| | V8 (Chrome) | Hermes |
| --- | --- | --- |
| Recebe | Texto | Bytecode |
| Aposta | Ficar muito rápido depois de aquecer | Começar rápido |
| Truque principal | Traduzir para código de máquina enquanto roda | Chegar com o trabalho feito |
| Bom para | Página que fica horas aberta | Aplicativo que abre trinta vezes por dia |

O bytecode também é lido **do arquivo, aos pedaços**, à medida que as funções são usadas. Código que ninguém chamou quase não ocupa memória. Há mais em [bytecode e carregamento tardio](/conceitos/bytecode-do-hermes-e-carregamento-tardio-no-react-native).

## Hermes V1

O motor foi refeito e virou padrão no React Native 0.84, em 2026. Você não liga nada. Para saber qual está rodando:

```ts qual-motor.ts
type Hermes = { getRuntimeProperties(): Record<string, string> };

export function qualMotor() {
  const { HermesInternal } = globalThis as { HermesInternal?: Hermes };
  if (!HermesInternal) return 'outro motor';
  return `Hermes ${HermesInternal.getRuntimeProperties()['OSS Release Version'] ?? ''}`.trim();
}
```

Esse mesmo teste mostra “outro motor” quando o código roda na web ou no Jest, que usa o Node. É uma lição por si: **o teste não roda no motor do celular**.

## Onde ele difere

O Hermes cobre o JavaScript moderno: classes com campos privados, `async`, geradores, `BigInt`, expressões regulares com nomes. O que fica de fora é antigo ou raro. Pedimos ao compilador:

```text O que o hermesc responde
with (a) { b }    error: with statement is not supported
eval("1")         warning: Direct call to eval(), but lexical scope is not supported
```

Ninguém escreve `with`. Mas uma biblioteca velha pode trazer, e aí a mensagem aparece só na hora de gerar a versão de publicação.

> [!nao] Conferir velocidade em desenvolvimento
>
> Nesse modo o celular recebe texto pela rede, com avisos ligados. O bytecode otimizado só entra na [versão de produção](/conceitos/medir-em-aparelho-fraco-e-em-modo-de-producao-no-react-native).

> [!sim] Guarde os mapas do código
>
> Um erro em produção aponta para uma posição no bytecode, e não para a sua linha. O **mapa** (*source map*) gerado junto traduz de volta. Sem ele, o [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-no-react-native) é ilegível.

> [!atencao] Bytecode não é segredo
>
> Ele parece cifrado, mas existem ferramentas que o transformam de volta em algo legível, e os textos ficam inteiros lá dentro. No nosso exemplo, `"preco"` e `"quantos"` aparecem com todas as letras. Uma [chave secreta](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-no-react-native) no código é uma chave pública.
