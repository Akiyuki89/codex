> [!definicao]
>
> Medir **nos aparelhos dos usuários** é registrar, com o aplicativo publicado, quanto tempo os momentos importantes levaram **de verdade**: em celulares velhos, com pouca bateria e rede ruim. O laboratório mostra o possível. Isto mostra o que acontece.

> [!analogia] A chegada da maratona
>
> O repórter filma o campeão e diz que a prova durou duas horas. Mas a organização só desmonta a rua quando chega **quase todo mundo**, e isso leva cinco. Quem decide a hora de liberar o trânsito não olha o primeiro, nem a média. Olha quando passou o **90º de cada cem**.

```animacao
maratona-rn
```

## Comece pelo que já existe

Sem escrever uma linha, você já tem:

- **Android vitals**, no Play Console: aberturas lentas, quadros perdidos, travamentos e quedas, por modelo de aparelho.
- **Xcode Organizer**, para o iPhone: tempo de abertura, travadas e memória, por versão.

O Google usa esses números para decidir se mostra o seu aplicativo. Os limites publicados, em dezembro de 2026:

| Medida | No geral | Em um modelo de aparelho |
| --- | --- | --- |
| Pessoas que viram uma queda | 1,09% | 8% |
| Pessoas que viram um travamento (ANR) | 0,47% | 8% |

Um **ANR** é o aplicativo que não responde ao toque por 5 segundos. A partir de **fevereiro de 2027**, o uso de memória também entra nessa conta.

## A média engana

```ts src/desempenho/percentil.ts
export function percentil(medidas: readonly number[], p: number): number {
  if (medidas.length === 0) throw new Error('Sem medidas');
  const ordem = [...medidas].sort((a, b) => a - b);
  const posicao = Math.ceil((p / 100) * ordem.length) - 1;
  return ordem[Math.max(0, posicao)]!;
}
```

```ts src/desempenho/percentil.test.ts
import { percentil } from './percentil';

test('a média esconde quem sofre', () => {
  const aberturas = [1.1, 1.2, 1.2, 1.3, 1.3, 1.4, 1.5, 1.6, 6.8, 7.2];
  const media = aberturas.reduce((a, b) => a + b) / aberturas.length;

  expect(media).toBeCloseTo(2.46);
  expect(percentil(aberturas, 50)).toBe(1.3);
  expect(percentil(aberturas, 90)).toBe(6.8);
});
```

Dez pessoas. A média de 2,5 segundos não descreve **ninguém**. O percentil 50 diz que metade abre em até 1,3. O percentil 90 mostra o problema: há gente esperando quase 7. Acompanhe os dois.

## Medir a abertura até poder tocar

As lojas medem até a primeira tela. Só o seu código sabe quando ela ficou **útil**. O Expo tem uma biblioteca para isso, a `expo-observe`:

```tsx src/app/_layout.tsx
import { Stack } from 'expo-router';
import { Observe, ObserveRoot } from 'expo-observe';

Observe.configure({ environment: 'producao', sampleRate: 0.1, errorSampleRate: 1 });

function Raiz() {
  return <Stack />;
}

export default ObserveRoot.wrap(Raiz);
```

```tsx src/app/index.tsx
import { ObserveInteractiveMarker } from 'expo-observe';
import { Text, View } from 'react-native';
import { useBancas } from '../dados/use-bancas';

export default function Inicio() {
  const bancas = useBancas();
  if (!bancas) return <Text>Carregando…</Text>;

  return (
    <View>
      {bancas.map((nome) => (
        <Text key={nome}>{nome}</Text>
      ))}
      <ObserveInteractiveMarker />
    </View>
  );
}
```

```ts src/dados/use-bancas.ts
import { useEffect, useState } from 'react';

export function useBancas(): string[] | undefined {
  const [bancas, setBancas] = useState<string[]>();
  useEffect(() => {
    const relogio = setTimeout(() => setBancas(['Banca da Cida', 'Banca do João']), 0);
    return () => clearTimeout(relogio);
  }, []);
  return bancas;
}
```

- O **`ObserveRoot`** mede sozinho até o primeiro desenho.
- O **`ObserveInteractiveMarker`** marca o momento útil. Ele só aparece **depois** dos dados, e essa é a graça.
- O **`sampleRate: 0.1`** manda medidas de um aparelho em cada dez. O `errorSampleRate: 1` manda os erros de todos.

As metas que o Expo recomenda: primeiro desenho em menos de 2 segundos e uso em menos de 3, contando a abertura a frio.

O serviço exige conta no Expo e não funciona no Expo Go. A documentação cita 100 mil eventos por mês no plano grátis. A biblioteca também envia para outros serviços que aceitam o padrão OpenTelemetry. Só conferimos os tipos do código: **não criamos conta nem enviamos medidas**.

## Um momento seu

Para “apertou Pagar até ver o comprovante”, use a mesma `performance` do [DevTools](/conceitos/medir-com-o-react-native-devtools). E dá para escutar travadas longas do JavaScript:

```ts src/desempenho/escutar-travadas.ts
export function escutarTravadas(aoTravar: (ms: number) => void, minimoMs = 200): () => void {
  if (!PerformanceObserver.supportedEntryTypes.includes('longtask')) return () => {};

  const observador = new PerformanceObserver((lista) => {
    for (const tarefa of lista.getEntries()) {
      if (tarefa.duration >= minimoMs) aoTravar(Math.round(tarefa.duration));
    }
  });
  observador.observe({ entryTypes: ['longtask'] });
  return () => observador.disconnect();
}
```

O `PerformanceObserver` é parte do React Native e funciona em produção. Mande **resumos**, e não cada ocorrência: “três travadas nesta sessão, a maior de 420 ms”.

## O que anexar, e o que não

| Mande | Não mande |
| --- | --- |
| Versão do aplicativo e do sistema | Nome, e-mail, documento |
| Modelo do aparelho | O texto digitado na busca |
| Tipo de rede, economia de energia | Localização |
| Nome da tela | Endereço com `id` do pedido |

Mesmo sem nome, o conjunto pode apontar para uma pessoa. As regras estão em [privacidade e LGPD](/conceitos/privacidade-e-lgpd-no-aplicativo-no-react-native).

> [!sim] Compare versões, não dias
>
> Publicou a 2.4? Ponha o percentil 90 dela ao lado do da 2.3, no mesmo modelo de aparelho. Assim o feriado e a promoção não confundem a leitura.

> [!atencao] Quem desistiu não aparece
>
> A pessoa que cansou de esperar fechou o aplicativo, e a medida dela não chegou. O número real é **pior** que o do painel. Compare quantos **começaram** a abrir com quantos **terminaram**.
