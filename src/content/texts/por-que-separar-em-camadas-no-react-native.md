> [!definicao]
>
> **Separar em camadas** é dividir o código pelo **motivo que o faz mudar**. O desenho da tela muda porque alguém quis outra cor. A regra muda porque a feira mudou. A busca muda porque o servidor mudou. Se as três coisas moram no mesmo arquivo, mexer em uma põe as outras em risco.

> [!analogia] Os fios atrás da televisão
>
> Atrás do móvel há um bolo de fios: TV, som, internet, luminária. Funciona. Um dia você precisa tirar o som para consertar. Puxa um fio, e a internet cai. Ninguém fez aquilo por mal. Cada fio foi ligado com pressa, no lugar mais perto. Separar em camadas é passar **cada fio por uma canaleta**, com etiqueta. Não deixa a TV melhor. Deixa você mexer no som sem medo.

```animacao
fios-rn
```

## A tela que faz tudo

Esta é a sacola da Feirinha na primeira versão. Leia com calma e conte quantos assuntos há:

```tsx tela-da-sacola-antes.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Alert, Button, Text, View } from 'react-native';

type Linha = { nome: string; preco: number; qtd: number };

export function TelaDaSacola({ barracaId }: { barracaId: string }) {
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [fechaAs, setFechaAs] = useState(13);

  useEffect(() => {
    AsyncStorage.getItem('sacola').then((texto) => setLinhas(texto ? JSON.parse(texto) : []));
    fetch(`https://api.feirinha.app/barracas/${barracaId}`)
      .then((resposta) => resposta.json())
      .then((barraca) => setFechaAs(barraca.fecha_as));
  }, [barracaId]);

  const total = linhas.reduce((soma, l) => soma + l.preco * l.qtd, 0);

  const fechar = async () => {
    if (total < 10) return Alert.alert('O mínimo é R$ 10,00');
    if (new Date().getHours() >= fechaAs) return Alert.alert('A barraca já fechou');
    await fetch('https://api.feirinha.app/encomendas', {
      method: 'POST',
      body: JSON.stringify({ barracaId, linhas }),
    });
    await AsyncStorage.removeItem('sacola');
    setLinhas([]);
    Alert.alert('Encomenda feita!');
  };

  return (
    <View>
      {linhas.map((l) => <Text key={l.nome}>{l.qtd} × {l.nome}</Text>)}
      <Text>Total: R$ {total.toFixed(2)}</Text>
      <Button title="Fechar encomenda" onPress={fechar} />
    </View>
  );
}
```

São **seis**: ler do aparelho, buscar na rede, somar, decidir se pode, enviar e desenhar. Em 45 linhas ainda dá para acompanhar. Telas reais assim passam de mil.

## Três perguntas difíceis

**“O mínimo é dez reais em todo lugar?”** Não dá para saber sem procurar `10` no projeto inteiro. O carrinho rápido da tela inicial pode ter outro número.

**“A barraca fecha às 13h. E às 13h em ponto?”** A resposta está escondida em um `>=` no meio de uma função de toque.

**“O que acontece se o servidor recusar?”** Olhe de novo. O código não confere a resposta. Com um erro 500, ele **apaga a sacola** e diz “Encomenda feita!”. O defeito está à vista, e mesmo assim passa despercebido, porque há cinco outros assuntos em volta.

## Quanto custa testar

Queremos provar uma coisa só: às 13h não pode. Com a regra dentro da tela, o teste precisa fingir o armazenamento, a rede, o relógio e o alerta, desenhar a tela, esperar e tocar no botão. Com a regra fora, é uma função:

```ts regra-do-fechamento.ts
type Sacola = { totalEmCentavos: number };
type Barraca = { fechaAs: number; minimoEmCentavos: number };

export type Impedimento = 'abaixo-do-minimo' | 'barraca-fechada' | null;

export function impedimento(sacola: Sacola, barraca: Barraca, agora: Date): Impedimento {
  if (sacola.totalEmCentavos < barraca.minimoEmCentavos) return 'abaixo-do-minimo';
  if (agora.getHours() >= barraca.fechaAs) return 'barraca-fechada';
  return null;
}
```

```ts regra-do-fechamento.test.ts
import { impedimento } from './regra-do-fechamento';

const barraca = { fechaAs: 13, minimoEmCentavos: 1000 };
const as = (hora: number, minuto = 0) => new Date(2026, 11, 28, hora, minuto);

test.each([
  ['12h59', 1000, as(12, 59), null],
  ['13h em ponto', 1000, as(13), 'barraca-fechada'],
  ['faltando um centavo', 999, as(9), 'abaixo-do-minimo'],
])('%s', (_, totalEmCentavos, agora, esperado) => {
  expect(impedimento({ totalEmCentavos }, barraca, agora)).toBe(esperado);
});
```

Escrevemos as duas versões do teste e rodamos:

| | Pela tela | Pela função |
| --- | --- | --- |
| Peças de mentira | 4 | 0 |
| Linhas para um caso | cerca de 10 | 1 |
| Tempo de um caso | cerca de 3 ms | cerca de 0,02 ms |

O tempo é a mediana de vinte repetições, sem contar a partida do Jest. Repare que três milissegundos são pouco: a fama de que teste de tela é sempre lento não se confirmou aqui. O ganho está na linha do meio. Testar o próximo caso custa **uma** linha, e por isso alguém vai testar.

## O que muda de lugar

**Seis assuntos, quatro lugares**

```fluxo
Desenhar: fica na tela
Fechar a encomenda, passo a passo: vai para a aplicação
Somar e decidir se pode: vão para o domínio
Ler, buscar e enviar: vão para os dados
```

Os nomes desses lugares são assunto do [próximo artigo](/conceitos/dominio-aplicacao-dados-e-tela-no-react-native).

## Quando não vale

> [!sim] A regra tem consequência
>
> Dinheiro, prazo, permissão, estoque. Erro ali custa caro, e o teste paga por si.

> [!sim] Mais de uma tela usa a mesma regra
>
> Ou mais de uma pessoa mexe no projeto.

> [!nao] Um aplicativo de lista e detalhe
>
> Se a tela só busca e mostra, camadas seriam arquivos que repassam a mesma coisa adiante. O [TanStack Query](/conceitos/tanstack-query-no-react-native) dentro da tela basta.

> [!atencao] Separar não é multiplicar arquivos
>
> A pergunta certa não é “quantas camadas tenho?”. É “consigo mudar o horário de fechamento abrindo **um** arquivo?”. Se a resposta for não, há fio embolado. Se for sim, pare por aí.
