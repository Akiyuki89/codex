> [!definicao]
>
> O **pacote JavaScript** é o arquivo único com o seu código e o das bibliotecas. **Analisar** é abri-lo e ver quem ocupa espaço. Pacote maior demora mais a baixar, a carregar e a rodar.

> [!analogia] A planta do loteamento
>
> De longe, o bairro parece todo de casas iguais. Na **planta vista de cima**, aparece a surpresa: um galpão ocupa um terço do terreno, e só uma sala dele é usada. Ninguém discute com a planta. Ela mostra o tamanho de cada lote, e a conversa vai direto ao galpão.

```animacao
loteamento-rn
```

## Tirar a planta

```bash
EXPO_ATLAS=true npx expo export --platform android
npx expo-atlas .expo/atlas.jsonl
```

O primeiro comando gera o pacote de produção e grava os dados. O segundo abre um mapa no navegador: cada retângulo é um pacote, e o tamanho do retângulo é o peso dele. Clique para entrar.

> [!nao] Mandar o atlas.jsonl a qualquer um
>
> O arquivo contém **o código-fonte** do aplicativo inteiro, e também os valores das variáveis `EXPO_PUBLIC_`. Trate-o como o próprio código.

## O que há em um aplicativo vazio

Somamos os módulos de um aplicativo com duas telas, exportado para Android. Eram 1.306 módulos. Os maiores:

| Pacote | Código antes de reduzir |
| --- | --- |
| `react-native` | 1.550 KB |
| `expo-router` | 1.247 KB |
| `@expo/ui` | 240 KB |
| `react-native-worklets` | 231 KB |
| `expo` | 187 KB |

O arquivo final tinha 2,87 MB em bytecode. É o **piso**: quase nada disso era nosso. Quando medir o seu, compare com o piso, e não com zero.

## O galpão escondido

Queríamos uma data por extenso, “segunda-feira, 28 de dezembro de 2026”. Escrevemos a mesma tela de quatro jeitos e pesamos o pacote:

| Como | Peso a mais que o `Intl` |
| --- | --- |
| `Intl.DateTimeFormat`, que já vem no motor | zero |
| `date-fns`, importando de `date-fns/locale/pt-BR` | 56 KB |
| `date-fns`, com `import { ptBR } from 'date-fns/locale'` | **1.217 KB** |
| `date-fns`, com `import * as locais` | 1.218 KB |

Olhe as duas do meio. A diferença está em **um pedaço de caminho**. Quem escreve `{ ptBR }` entre chaves acha que trouxe só o português. Trouxe os idiomas todos: o arquivo de índice puxa cada um deles.

```ts src/datas/por-extenso.ts
const formato = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeZone: 'America/Sao_Paulo' });

export function porExtenso(data: Date): string {
  return formato.format(data);
}
```

O caso dos ícones é ainda maior, e pesa em **arquivos**, e não em código:

| Importação | Fontes e imagens no pacote |
| --- | --- |
| `import { Ionicons } from '@expo/vector-icons'` | 5,08 MB |
| `import Ionicons from '@expo/vector-icons/Ionicons'` | 1,39 MB |

O primeiro leva a fonte de **todas** as famílias de ícones, mesmo usando uma.

## A remoção automática

O *tree shaking* é o empacotador jogar fora o que ninguém usa. No Expo SDK 58, uma parte já vem ligada: some o código de outra plataforma e o que está dentro de `__DEV__`. A remoção **entre módulos** ainda é experimental e precisa ser ligada:

```bash
EXPO_UNSTABLE_METRO_OPTIMIZE_GRAPH=1 EXPO_UNSTABLE_TREE_SHAKING=1 npx expo export --platform android
```

Com ela, a tela do `{ ptBR }` caiu de 4,08 para 2,87 MB. O problema sumiu sem mudar uma linha. Mas a própria documentação avisa que muda a forma de empacotar. Se for usar, teste o aplicativo inteiro.

## Antes de instalar

```ramos
Preciso desta biblioteca?
A tarefa nova
├── O motor já faz? Data, número, moeda: Intl
├── O Expo já tem? Imagem, arquivo, câmera
├── São dez linhas minhas? Escreva e teste
└── Vale instalar: meça o pacote antes e depois
```

O pacote de dados também conta. Um JSON de 2 MB importado no código entra no pacote. Leve-o como arquivo e leia quando precisar, ou ponha no [banco](/conceitos/sqlite-no-expo).

> [!sim] Pese a cada biblioteca nova
>
> Uma linha na revisão basta: “o pacote foi de 3,1 para 3,3 MB”. Quem decide passa a saber o preço. Como automatizar está em [orçamento de performance](/conceitos/orcamento-de-performance-no-celular-no-react-native).

> [!atencao] O tamanho no Atlas não é o final
>
> Ele mede o código antes de encurtar e de virar bytecode. Serve para **comparar** pacotes entre si. O número que a pessoa recebe é o do arquivo `.hbc`.
