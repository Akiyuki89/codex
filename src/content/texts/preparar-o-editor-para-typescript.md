> [!definicao]
>
> O **servidor de linguagem** é um programa que fica aberto ao lado do editor, lendo o seu código enquanto você digita. É ele quem responde às perguntas do editor: "que tipo é este?", "o que posso escrever aqui?", "há algo errado?".

> [!analogia] O conferente com um rádio
>
> Em vez de esperar o fim do dia, o conferente agora tem um **rádio**. Você pega uma caixa, e ele já fala no seu ouvido: "essa vai para Recife", "falta a etiqueta". O editor é o rádio. Quem sabe das coisas continua sendo o conferente, do outro lado.

```animacao
conferente-no-radio-ts
```

## O que vem pronto

O **VS Code** já traz suporte a TypeScript. Abra a pasta do projeto inteira (menu Arquivo, Abrir Pasta), e não só um arquivo solto. Assim ele acha o `tsconfig.json`.

Outros editores, como WebStorm, Neovim e Zed, também funcionam: usam o mesmo servidor ou um próprio.

## Os sinais na tela

| Sinal | Quer dizer |
| --- | --- |
| Sublinhado vermelho | Erro de tipo ou de escrita |
| Nome apagado, quase transparente | Nunca foi usado |
| Nome riscado | Está em desuso, procure o substituto |
| Lâmpada ao lado da linha | Há uma correção automática |

Por baixo, o editor faz perguntas ao servidor. Fizemos as mesmas perguntas sobre este arquivo:

```ts balcao.ts
const caixa = { peso: 2, destino: 'Recife' }

console.log(caixa.pesso)
```

O servidor respondeu com o erro:

```text saída
linha 3: Property 'pesso' does not exist on type '{ peso: number; destino: string; }'. Did you mean 'peso'?
```

É esse texto que aparece quando você para o mouse no sublinhado.

## Os atalhos que valem decorar

| Ação | Windows e Linux | Mac |
| --- | --- | --- |
| Ver sugestões | `Ctrl + Espaço` | `Ctrl + Espaço` |
| Corrigir automaticamente | `Ctrl + .` | `Cmd + .` |
| Ir para a definição | `F12` | `F12` |
| Ver quem usa | `Shift + F12` | `Shift + F12` |
| Renomear em todo o projeto | `F2` | `F2` |
| Lista de problemas | `Ctrl + Shift + M` | `Cmd + Shift + M` |

Comece por dois: **Ctrl + Espaço** e **Ctrl + ponto**.

## A mesma versão do projeto

O editor tem um TypeScript próprio, que pode ser mais novo ou mais velho que o do projeto. Aí surge a cena clássica: o editor diz que está tudo certo, e o terminal acusa erro.

Com um arquivo `.ts` aberto, aperte `Ctrl + Shift + P` e procure por **TypeScript: Select TypeScript Version**. Escolha a opção que usa a versão do projeto. Os nomes dos menus podem variar conforme a versão do editor; não os testamos nesta trilha, que roda tudo no terminal.

## Quando o erro não some

Você corrigiu, e o sublinhado continua. Siga esta ordem:

**Destravar o editor**

```fluxo
Salve todos os arquivos | O erro pode estar em outro
Reinicie o servidor | Ctrl + Shift + P, Restart TS Server
Rode npx tsc --noEmit | O terminal dá a palavra final
Ainda discordam? | Confira a versão usada pelo editor
```

Instalou um pacote novo e o editor diz que ele não existe? Quase sempre reiniciar o servidor resolve.

> [!nao] Extensões que combinam
>
> Duas são comuns: **ESLint**, que aponta hábitos ruins além dos tipos, e **Prettier**, que arruma espaços e quebras de linha. Nenhuma das duas é necessária para começar.

> [!atencao] O editor só olha o que está aberto
>
> Por padrão, a lista de problemas mostra os arquivos abertos. Você pode quebrar um arquivo fechado sem ver nada vermelho. Antes de enviar o código, rode `npx tsc --noEmit`, que lê o projeto inteiro.
