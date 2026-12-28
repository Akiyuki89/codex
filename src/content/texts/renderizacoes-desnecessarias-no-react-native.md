> [!definicao]
>
> **Renderizar** é o React chamar a função do componente para saber como a tela deve ficar. É **desnecessário** quando a resposta sai igual à anterior. Uma vez, não custa nada. Centenas por segundo ocupam a thread do JavaScript.

> [!analogia] Refazer a chamada da turma
>
> A professora faz a chamada dos 200 alunos do auditório. No fim, um aluno troca de lugar com o vizinho. Ela **começa a chamada de novo**, do primeiro nome. Outro espirra, e lá vai ela outra vez. Todos continuam presentes. O que faltou foi alguém perguntar: “isso muda a lista?”.

```animacao
chamada-rn
```

## A regra do React

Quando o estado de um componente muda, o React desenha de novo **esse componente e todos os que estão dentro dele**, mesmo os que receberam as mesmas props. O compilador do React muda parte disso, como você verá.

## O problema na Feirinha

A tela tem um campo de recado e a lista de bancas:

```tsx src/componentes/linha-de-banca.tsx
import { Text, View } from 'react-native';

export type Banca = { id: string; nome: string };

export function LinhaDeBanca({ banca }: { banca: Banca }) {
  return (
    <View style={{ padding: 12 }}>
      <Text>{banca.nome}</Text>
    </View>
  );
}
```

```tsx src/telas/bancas-antes.tsx
import { useState } from 'react';
import { ScrollView, TextInput } from 'react-native';
import { LinhaDeBanca, type Banca } from '../componentes/linha-de-banca';

export function BancasAntes({ bancas }: { bancas: Banca[] }) {
  const [recado, setRecado] = useState('');

  return (
    <ScrollView>
      <TextInput accessibilityLabel="Recado" value={recado} onChangeText={setRecado} />
      {bancas.map((banca) => (
        <LinhaDeBanca key={banca.id} banca={banca} />
      ))}
    </ScrollView>
  );
}
```

O recado não aparece em nenhuma linha. Mesmo assim, ele mora no componente que contém todas.

## Conserto 1: descer o estado

```tsx src/componentes/campo-de-recado.tsx
import { useState } from 'react';
import { TextInput } from 'react-native';

export function CampoDeRecado() {
  const [recado, setRecado] = useState('');
  return <TextInput accessibilityLabel="Recado" value={recado} onChangeText={setRecado} />;
}
```

```tsx src/telas/bancas-depois.tsx
import { ScrollView } from 'react-native';
import { CampoDeRecado } from '../componentes/campo-de-recado';
import { LinhaDeBanca, type Banca } from '../componentes/linha-de-banca';

export function BancasDepois({ bancas }: { bancas: Banca[] }) {
  return (
    <ScrollView>
      <CampoDeRecado />
      {bancas.map((banca) => (
        <LinhaDeBanca key={banca.id} banca={banca} />
      ))}
    </ScrollView>
  );
}
```

Contamos quantas linhas foram desenhadas ao digitar “tomate”, seis letras, com 200 bancas:

| Versão | Sem o compilador | Com o compilador |
| --- | --- | --- |
| Estado na tela | 1.200 | 0 |
| Estado no campo | 0 | 0 |

Sem o compilador, cada letra redesenhou as 200. Com ele ligado, este caso se resolveu sozinho: o compilador viu que a lista não depende do recado e a guardou. Mas não conte com isso sempre. No [próximo artigo](/conceitos/memo-usememo-e-usecallback-no-react-native) há um caso em que ele **não** salva.

Descer o estado funciona com e sem compilador, e deixa claro quem é dono do quê.

## Conserto 2: receber pronto

Às vezes o estado precisa ficar em volta. Um exemplo é um bloco que abre e fecha:

```tsx src/componentes/bloco-que-abre.tsx
import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

export function BlocoQueAbre({ titulo, children }: { titulo: string; children: ReactNode }) {
  const [destacado, setDestacado] = useState(false);

  return (
    <View style={{ backgroundColor: destacado ? '#fff4d6' : 'white' }}>
      <Pressable role="button" onPress={() => setDestacado(!destacado)}>
        <Text>{titulo}</Text>
      </Pressable>
      {children}
    </View>
  );
}
```

Quem criou o conteúdo de `children` foi a tela de fora, e ela não mudou. O React recebe exatamente o mesmo objeto de antes e pula o desenho dele. No teste, destacar o bloco redesenhou **0** das 200 linhas.

## Outras três causas

| Causa | Sinal | Caminho |
| --- | --- | --- |
| Contexto com tudo dentro | Mudou o tema, a sacola redesenhou | Dividir, em [estado local e Context](/conceitos/estado-local-e-context-no-react-native) |
| Ler a loja inteira | `useSacola()` sem escolher o campo | Seletor, em [estado global](/conceitos/zustand-no-react-native) |
| Estado que muda a cada quadro | Rolagem ou dedo guardado em `useState` | Valor fora do React, em [animações](/conceitos/animacoes-que-nao-perdem-quadros-no-react-native) |

## Quando deixar quieto

Uma tela com dez textos pode desenhar à toa o dia todo sem ninguém notar. Mexa quando as três respostas forem “sim”:

1. A gravação do [DevTools](/conceitos/medir-com-o-react-native-devtools) mostra que o componente repete?
2. Ele custa caro, sozinho ou somado?
3. A pessoa sente o atraso no [aparelho fraco](/conceitos/medir-em-aparelho-fraco-e-em-modo-de-producao-no-react-native)?

> [!sim] Mude o lugar antes de guardar
>
> Descer o estado e usar `children` não acrescentam nada para manter. Só depois pense em `memo`. Ele está no [próximo artigo](/conceitos/memo-usememo-e-usecallback-no-react-native).

> [!atencao] Renderizar não é redesenhar a tela
>
> O React compara a resposta nova com a antiga e só manda para o lado nativo **o que mudou**. O custo que você corta aqui é o de calcular e comparar, e não o de pintar.
