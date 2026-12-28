> [!definicao]
>
> O **bytecode** é o seu JavaScript já traduzido para instruções que o motor **Hermes** executa direto. A tradução é feita no computador, na hora de gerar o aplicativo. O **carregamento tardio** é deixar para rodar cada parte só quando ela for usada.

> [!analogia] Os volumes da enciclopédia
>
> A enciclopédia chega à escola **impressa**: ninguém precisa datilografar os textos de novo. Isso é o bytecode. Mesmo assim, o aluno que quer saber de “abelha” não lê do volume A ao Z antes. Ele tira **um volume** da estante. Os outros ficam ali, prontos, sem ocupar a mesa.

```animacao
enciclopedia-rn
```

## O que o Hermes já faz

**No computador, ao gerar o aplicativo**

```fluxo
O Metro junta os arquivos em um só
O minificador encurta
O Hermes traduz para bytecode
```

No celular, o motor lê o arquivo `.hbc` aos poucos, conforme precisa, sem a etapa de entender texto. Isso já vem ligado em modo de produção. Quem é o Hermes está em [Hermes, o motor](/conceitos/hermes-no-react-native).

Um detalhe que surpreende: o bytecode é **maior** que o texto. O mesmo aplicativo pequeno, exportado para Android dos dois jeitos:

| | Tamanho | Com gzip |
| --- | --- | --- |
| JavaScript reduzido | 1,88 MB | 0,47 MB |
| Bytecode do Hermes | 2,87 MB | 1,25 MB |

Você troca cerca de um megabyte, neste caso, por uma abertura mais rápida. Para o aplicativo instalado, compensa. Lembre desse número ao pensar no tamanho das atualizações pela rede.

## Carregar não é rodar

O pacote tem centenas de módulos. Módulo é um arquivo: o seu ou o de uma biblioteca. Um `import` no topo faz o módulo **rodar** na hora em que o de cima roda. A primeira tela importa a segunda, que importa o gráfico, que importa a biblioteca de gráficos. Tudo roda antes do primeiro desenho.

## Uma tela para depois

```tsx src/telas/relatorio.tsx
import { lazy, Suspense, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

const Grafico = lazy(() => import('../componentes/grafico'));

export function Relatorio() {
  const [aberto, setAberto] = useState(false);

  return (
    <View>
      <Pressable role="button" onPress={() => setAberto(true)}>
        <Text>Ver gráfico</Text>
      </Pressable>
      {aberto ? (
        <Suspense fallback={<ActivityIndicator accessibilityLabel="Carregando gráfico" />}>
          <Grafico />
        </Suspense>
      ) : null}
    </View>
  );
}
```

```tsx src/componentes/grafico.tsx
import { Text } from 'react-native';

export default function Grafico() {
  return <Text>Vendas da semana</Text>;
}
```

O módulo do gráfico só roda quando a pessoa toca. O `Suspense` mostra algo enquanto isso. O `lazy` exige que o componente seja o `export default`.

Diferença importante para quem vem da web: no celular, o arquivo **continua um só**. Exportamos para Android e procuramos o texto do gráfico: ele está dentro do mesmo `.hbc`. O `lazy` não economiza download. Economiza **trabalho na abertura**.

## Automático

O Metro pode empurrar cada `import` para o lugar do primeiro uso:

```js metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.transformer.getTransformOptions = async () => ({
  transform: { inlineRequires: true },
});

module.exports = config;
```

No React Native puro, isso já vem ligado. **No Expo, vem desligado.** Contamos quantos módulos rodam ao abrir o mesmo aplicativo pequeno, na versão web:

| `inlineRequires` | Módulos que rodaram na abertura |
| --- | --- |
| Desligado, o padrão do Expo | 777 |
| Ligado | 435 |

O preço é mudar a **ordem** em que os módulos rodam. Um arquivo que faz algo só por ser importado pode rodar tarde, ou nunca. A documentação do Expo recomenda ligar junto com a remoção de código sem uso, que ainda é experimental. Ligue, teste o aplicativo inteiro em produção e compare a abertura. Sem ganho medido, desligue.

## Módulo que age sozinho

```ts src/precos/tabela.ts
export type Preco = { produto: string; centavos: number };

function montarTabela(): Map<string, Preco> {
  const linhas = Array.from({ length: 5000 }, (_, i) => ({ produto: `p${i}`, centavos: i * 10 }));
  return new Map(linhas.map((p) => [p.produto, p]));
}

let tabela: Map<string, Preco> | undefined;

export function precoDe(produto: string): Preco | undefined {
  tabela ??= montarTabela();
  return tabela.get(produto);
}
```

Se a tabela fosse montada no topo do arquivo, todo mundo pagaria por ela na abertura. Guardada em uma função, só paga quem pergunta, e uma vez só. O `??=` quer dizer “se ainda não existe, crie”.

No topo dos arquivos, evite: contas, leitura de armazenamento, criação de conexões, `JSON.parse` grande.

## O que não vale mais

Textos antigos ensinam **RAM bundles**, um formato que divide o pacote. Ele não se aplica ao Hermes, que já lê o arquivo aos pedaços.

> [!sim] Comece pelas telas raras
>
> Relatórios, mapa, edição de foto, ajuda. São pesadas e poucos abrem. A primeira tela, ao contrário, nunca deve ser tardia: seria só um atraso a mais.

> [!atencao] O primeiro toque paga
>
> O trabalho não sumiu, mudou de hora. Se a tela tardia demorar a abrir, prepare-a quando [sobrar tempo](/conceitos/adiar-o-que-nao-e-urgente-no-react-native), chamando o mesmo `import()` antes.
