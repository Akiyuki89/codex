> [!definicao]
>
> **Componentes compostos** são um conjunto de peças que funcionam **juntas**, com um estado escondido entre elas. A tela decide **quais** usar e **em que ordem**. A ideia é a mesma dos [compound components na web](/conceitos/compound-components); aqui ela resolve um contador de quantidade.

> [!analogia] Montar o próprio sanduíche
>
> No balcão, você escolhe: pão, queijo, salada, sem cebola. O balconista não tem um botão “sanduíche número 47 sem cebola com molho à parte”. Tem **as partes** e uma regra que você nem percebe: tudo vai no **mesmo pão**. O pão é o contexto. As partes são suas para arrumar.

```animacao
montar-o-sanduiche-rn
```

## O problema: a prop que nunca acaba

O contador de quantidade nasceu simples. Depois, uma tela quis o preço embaixo, outra quis esconder o botão de menos, outra quis um texto no meio:

```tsx antes.tsx
<Quantidade valor={2} aoMudar={mudar} mostrarPreco precoEmbaixo esconderMenos textoNoMeio="caixas" />
```

Cada pedido vira uma prop, e cada prop, uma condição lá dentro. Ninguém mais sabe o que acontece com todas ligadas.

## Em partes

```tsx quantidade.tsx
import { createContext, use, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Contagem = { valor: number; maximo: number; mudar: (novo: number) => void };

const Contexto = createContext<Contagem | null>(null);

function useContagem() {
  const contagem = use(Contexto);
  if (!contagem) throw new Error('Use esta peça dentro de <Quantidade>.');
  return contagem;
}

type Props = { valor: number; aoMudar: (novo: number) => void; maximo?: number; children: ReactNode };

export function Quantidade({ valor, aoMudar, maximo = 99, children }: Props) {
  return (
    <Contexto value={{ valor, maximo, mudar: aoMudar }}>
      <View style={estilos.linha}>{children}</View>
    </Contexto>
  );
}

function Menos() {
  const { valor, mudar } = useContagem();
  return <Passo sinal="−" rotulo="Diminuir" travado={valor <= 0} aoTocar={() => mudar(valor - 1)} />;
}

function Mais() {
  const { valor, maximo, mudar } = useContagem();
  return <Passo sinal="+" rotulo="Aumentar" travado={valor >= maximo} aoTocar={() => mudar(valor + 1)} />;
}

function Valor({ unidade }: { unidade?: string }) {
  const { valor } = useContagem();
  return <Text aria-live="polite">{unidade ? `${valor} ${unidade}` : valor}</Text>;
}

type PassoProps = { sinal: string; rotulo: string; travado: boolean; aoTocar: () => void };

function Passo({ sinal, rotulo, travado, aoTocar }: PassoProps) {
  return (
    <Pressable role="button" accessibilityLabel={rotulo} disabled={travado} onPress={aoTocar} style={estilos.passo}>
      <Text style={{ opacity: travado ? 0.3 : 1 }}>{sinal}</Text>
    </Pressable>
  );
}

Quantidade.Menos = Menos;
Quantidade.Mais = Mais;
Quantidade.Valor = Valor;

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  passo: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24, borderWidth: 1 },
});
```

- **`Quantidade`** é o pão: recebe o valor e o coloca em um [contexto](/conceitos/introducao-ao-contexto) que só estas peças conhecem.
- **`Menos`**, **`Mais`** e **`Valor`** leem dali. Ninguém passa o número de mão em mão.
- Os **limites** moram em um lugar só. Nenhuma tela consegue passar do máximo.
- O **`aria-live="polite"`** faz o leitor de tela dizer o número novo quando ele muda.

## Cada tela monta a sua

```tsx usos.tsx
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Quantidade } from './quantidade';

export function NaSacola() {
  const [caixas, setCaixas] = useState(1);

  return (
    <Quantidade valor={caixas} aoMudar={setCaixas} maximo={3}>
      <Quantidade.Menos />
      <Quantidade.Valor unidade="cx" />
      <Quantidade.Mais />
    </Quantidade>
  );
}

export function NoCatalogo() {
  const [caixas, setCaixas] = useState(0);

  return (
    <Quantidade valor={caixas} aoMudar={setCaixas}>
      <View>
        <Text>Morango</Text>
        <Quantidade.Valor unidade="na sacola" />
      </View>
      <Quantidade.Mais />
    </Quantidade>
  );
}
```

O catálogo não tem o botão de menos e pôs o nome no meio. Nenhuma prop nova foi criada. A peça que faltava simplesmente **não foi escrita**.

## Quando a peça está fora do lugar

Um `<Quantidade.Mais />` sozinho não tem o que aumentar. Sem o teste do `useContagem`, o erro seria `Cannot read property 'valor' of null`, que não ajuda ninguém. Com ele:

```text O erro
Use esta peça dentro de <Quantidade>.
```

## Vale o trabalho?

| Sinal | Escolha |
| --- | --- |
| Uma aparência, poucas variações | [Props e variantes](/conceitos/componentes-proprios-e-props-no-react-native) |
| Só o miolo muda | `children` |
| Dois ou três lugares para encaixar coisas | Props que recebem peças: `topo={<Foto />}` |
| Ordem livre e estado dividido entre as partes | Componentes compostos |

> [!sim] Use nos blocos que toda tela remonta
>
> Cartão, linha de lista, campo com rótulo e erro, abas.

> [!nao] Compor tudo
>
> Um botão em quatro peças obriga cada tela a escrever quatro linhas e a lembrar da ordem certa. Quando só existe uma ordem boa, entregue-a pronta.

> [!atencao] O contexto renderiza todo mundo
>
> Quando o valor muda, **todas** as peças que o leem renderizam. Aqui são três, e tudo bem. Em uma lista com duzentos contadores, cada um tem o seu contexto, e só o tocado se mexe. O problema aparece quando alguém põe um contexto só em volta da lista inteira.
