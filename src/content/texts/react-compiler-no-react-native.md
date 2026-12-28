> [!definicao]
>
> O **React Compiler** é um passo da tradução do código. Ele lê os seus componentes e acrescenta, sozinho, as anotações que você faria à mão com `useMemo`, `useCallback` e `memo`: “se nada mudou, use o resultado de antes”.

> [!analogia] As contas anotadas na margem
>
> O aluno esperto resolve uma conta longa e anota **na margem**: “com 12 e 7, deu 84”. Na próxima vez que precisa, olha os números. São 12 e 7? Copia o 84. Mudou um? Refaz só aquela conta. O React Compiler é esse aluno, e escreve na margem de **todas** as contas, inclusive das que você teria preguiça de anotar.

```animacao
contas-na-margem-rn
```

O [artigo do React](/conceitos/react-compiler) explica o mecanismo. Aqui fica o que interessa no celular.

## Ligar no Expo

O projeto criado pelo Expo SDK 58 já traz:

```json app.json (trecho)
{
  "expo": {
    "experiments": { "reactCompiler": true }
  }
}
```

A tradução acontece no [Metro](/conceitos/metro-o-empacotador-no-react-native) e vale para o **seu** código. As bibliotecas em `node_modules` ficam como vieram. Depois de mudar a opção, ligue com `npx expo start --clear`.

## O que ele poupa

Uma tela com 200 produtos, uma busca e um botão que abre os filtros:

```tsx tela-da-feira.tsx
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Linha, type Produto } from './linha';

export function TelaDaFeira({ produtos }: { produtos: Produto[] }) {
  const [busca, setBusca] = useState('');
  const [filtros, setFiltros] = useState(false);
  const achados = produtos.filter((p) => p.nome.toLowerCase().includes(busca.toLowerCase()));
  const linhas = achados.map((p) => <Linha key={p.id} produto={p} />);

  return (
    <View>
      <TextInput aria-label="Buscar" value={busca} onChangeText={setBusca} />
      <Pressable role="button" onPress={() => setFiltros(!filtros)}>
        <Text>{filtros ? 'Fechar filtros' : 'Filtros'}</Text>
      </Pressable>
      {linhas}
    </View>
  );
}
```

```tsx linha.tsx
import { Text } from 'react-native';

export type Produto = { id: string; nome: string; preco: number };

export function Linha({ produto }: { produto: Produto }) {
  return <Text>{`${produto.nome}: R$ ${(produto.preco / 100).toFixed(2)}`}</Text>;
}
```

Abrir os filtros não muda produto nenhum. Contamos quantas linhas rodaram de novo com esse toque:

```text Um toque em “Filtros”, com 200 produtos
sem o compilador:  200
com o compilador:    0
```

Ninguém escreveu `memo`. O compilador viu que `linhas` depende de `achados`, e que `achados` depende de `produtos` e `busca`. Nenhum dos dois mudou.

## O lugar da conta importa

Na primeira versão deste artigo, o `map` estava **dentro** do `return`, como quase todo mundo escreve:

```tsx a-primeira-versao.tsx
return (
  <View>
    {/* busca e botão */}
    {achados.map((p) => <Linha key={p.id} produto={p} />)}
  </View>
);
```

O compilador aceitou, sem aviso, e o toque em “Filtros” refez as **200** linhas. Olhamos o código gerado: ele não tem certeza de que o `filter` devolve algo que ninguém mais altera, então guarda tudo **em um bloco só**, da conta até o último uso. Como o botão ficou no meio, mudar `filtros` refaz o bloco inteiro.

Pôr o resultado em uma variável, **antes** do `return`, separou os blocos. Tirar a lista para um componente próprio, que recebe `achados` pronto, também ajuda quem lê. A lição é maior do que o truque: “o compilador está ligado” não prova nada. Quem prova é a [medida](/conceitos/medir-com-o-react-native-devtools).

## O descuido que ele não perdoa

O aluno olha **se os números são os mesmos**. Para uma lista, ele olha se é **a mesma lista**, e não o que há dentro:

```tsx sacola-alterada-no-lugar.tsx
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { Nomes } from './nomes';

export function SacolaErrada() {
  const [itens] = useState(['Tomate']);
  const [, desenhar] = useState(0);

  const adicionar = () => {
    itens.push('Uva');
    desenhar((n) => n + 1);
  };

  return (
    <Pressable role="button" onPress={adicionar}>
      <Text>Adicionar uva</Text>
      <Nomes itens={itens} />
    </Pressable>
  );
}
```

```tsx nomes.tsx
import { Text } from 'react-native';

export const Nomes = ({ itens }: { itens: string[] }) => <Text>{itens.join(', ')}</Text>;
```

O `push` põe a uva na **mesma** lista. Sem o compilador, isso funciona por sorte, porque tudo é refeito sempre. Com ele, a tela continua em “Tomate”. Testamos os dois:

```text Depois de tocar em “Adicionar uva”
sem o compilador:  Tomate, Uva
com o compilador:  Tomate
```

O certo sempre foi criar uma lista nova: `setItens([...itens, 'Uva'])`. Veja [atualizar objetos e listas no estado](/conceitos/atualizar-objetos-e-listas-no-estado).

## Quando ele pula um componente

O compilador só mexe no que consegue provar que é seguro. Ler um `ref` durante o desenho ou chamar um Hook dentro de um `if` faz com que ele **deixe o componente como está**. O aplicativo funciona, e você não ganha nada ali. Quem avisa é o lint:

```bash
npx expo lint
```

```text Saída (trecho)
13:3  error  Error: Cannot access refs during render   react-hooks/refs
19:20 error  React Hook "useState" is called conditionally
```

> [!nao] Confiar que o lint pega tudo
>
> Testamos um `produtos.sort(…)` no meio do componente, que embaralha a lista de quem a emprestou. O lint não reclamou, e o compilador aceitou. Use `toSorted`, que devolve uma lista nova.

> [!sim] Desligar em um lugar só
>
> Um componente estranho depois de ligar o compilador? Ponha `'use no memo';` na primeira linha dele. Se consertar, você achou uma regra quebrada. Arrume a regra e tire a linha.

## E o `useMemo` que já existe?

Pode ficar. O compilador entende os seus e os respeita. Em código novo, escreva sem. Os casos em que ainda vale fazer à mão estão em [memo, useMemo e useCallback](/conceitos/memo-usememo-e-usecallback-no-react-native).

> [!atencao] O teste não enxerga
>
> O Jest do Expo traduz o código **sem** o React Compiler. O defeito da uva passa em todos os testes e aparece no aplicativo. Se a sua tela “não atualiza” e o teste jura que sim, procure um `push`, um `sort` ou um `item.quantidade++`.
