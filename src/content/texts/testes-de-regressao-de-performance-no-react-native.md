> [!definicao]
>
> Um **teste de regressão de performance** guarda como a tela se comporta hoje e **compara** com a mudança nova. Ele não diz se está rápido. Diz se ficou **pior do que era**.

> [!analogia] O risco na parede
>
> A mãe encosta a criança no batente da porta e faz um **risco** com a data. Na visita seguinte, risca de novo. Ninguém precisa saber a altura ideal: basta comparar os riscos. Mas a criança tem de estar **descalça**, na mesma parede, com a mesma mão no lápis. De tênis, um dos riscos mente.

```animacao
risco-rn
```

## Primeiro nível: contar

Um número que não varia dá um teste que não falha à toa. Quantas vezes a linha foi desenhada?

```tsx src/componentes/linha.tsx
import { Text } from 'react-native';

export function Linha({ nome }: { nome: string }) {
  return <Text>{nome}</Text>;
}
```

```tsx src/telas/bancas-com-recado.tsx
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Linha } from '../componentes/linha';

function CampoDeRecado() {
  const [recado, setRecado] = useState('');
  return <TextInput accessibilityLabel="Recado" value={recado} onChangeText={setRecado} />;
}

export function BancasComRecado({ nomes }: { nomes: string[] }) {
  return (
    <View>
      <CampoDeRecado />
      {nomes.map((nome) => (
        <Linha key={nome} nome={nome} />
      ))}
    </View>
  );
}
```

```tsx src/telas/bancas-com-recado.test.tsx
import { fireEvent, render, screen } from '@testing-library/react-native';
import * as modulo from '../componentes/linha';
import { BancasComRecado } from './bancas-com-recado';

test('digitar o recado não redesenha as bancas', async () => {
  const desenhos = jest.spyOn(modulo, 'Linha');
  await render(<BancasComRecado nomes={['Cida', 'João', 'Rosa']} />);
  expect(desenhos).toHaveBeenCalledTimes(3);

  await fireEvent.changeText(screen.getByLabelText('Recado'), 'Tem tomate?');

  expect(desenhos).toHaveBeenCalledTimes(3);
});
```

O `spyOn` põe um contador na linha. Três desenhos na abertura, e **nenhum a mais** depois de digitar. Se alguém subir o estado para a tela, este teste quebra na hora.

Use em poucos lugares: nas telas em que você já **consertou** uma lentidão. Em toda parte, ele atrapalha quem só quer mudar o desenho.

## Segundo nível: cronometrar

O **Reassure** roda o mesmo cenário várias vezes e compara duas versões do código.

```bash
npm install --save-dev reassure
```

```tsx src/telas/bancas.perf-test.tsx
import { fireEvent, screen } from '@testing-library/react-native';
import { measureRenders } from 'reassure';
import { BancasComRecado } from './bancas-com-recado';

const nomes = Array.from({ length: 200 }, (_, i) => `Banca ${i}`);

test('digitar um recado com 200 bancas', async () => {
  const digitar = async () => {
    const campo = screen.getByLabelText('Recado');
    let texto = '';
    for (const letra of 'tomate') {
      texto += letra;
      await fireEvent.changeText(campo, texto);
    }
  };
  await measureRenders(<BancasComRecado nomes={nomes} />, { scenario: digitar });
});
```

O nome termina em `.perf-test.tsx`, para não rodar junto com os testes comuns. O uso tem duas etapas:

```bash
# Na versão atual
npx reassure --baseline

# Com a sua mudança
npx reassure
```

## Um resultado de verdade

Medimos a tela de recado com o estado no lugar errado e, depois, no lugar certo. São as duas versões de [renderizações desnecessárias](/conceitos/renderizacoes-desnecessarias-no-react-native). O Reassure 1.7.0 respondeu:

```text Saída do Reassure (trecho)
Significant changes to duration
 - digitar um recado com 200 bancas [render]: 52.0 ms → 9.2 ms (-42.9 ms, -82.4%) | 7 → 7
```

Leia da esquerda para a direita: a duração média, a diferença e a **quantidade de desenhos**. O tempo caiu 82%. E a quantidade ficou em 7, igual. Estranho?

Ele conta quantas vezes a **árvore** foi atualizada: uma na abertura e uma por letra. Não conta quantas linhas foram refeitas dentro de cada vez. Se você olhasse só para esse 7, diria que nada mudou. Por isso o primeiro nível conta o componente certo.

## Deixar a medida justa

O tempo varia. Na nossa rodada, as dez medidas da versão antiga foram de 46 a 74 ms, com o mesmo código.

- Meça as duas versões na **mesma máquina**, uma logo depois da outra.
- Feche o que estiver pesando no computador.
- Não guarde a medida de um mês atrás: a máquina mudou.
- Desconfie de diferença pequena. O Reassure separa as mudanças **significativas** das que cabem na variação.

Em um servidor de integração, meça a versão principal e a sua **no mesmo trabalho**. O tempo só avisa; a contagem pode barrar.

## O que ele não vê

| Vê | Não vê |
| --- | --- |
| Desenhos do React | Montagem das peças nativas |
| Custo do seu JavaScript, no Node | O mesmo custo, no Hermes do celular |
| Piora entre duas versões | Se a tela está boa para a pessoa |

Imagens, animações e rolagem ficam de fora. Para elas, meça no [aparelho fraco](/conceitos/medir-em-aparelho-fraco-e-em-modo-de-producao-no-react-native), a cada versão.

> [!sim] Todo conserto ganha um risco na parede
>
> Resolveu uma lentidão? Escreva o teste de contagem antes de fechar. Lentidão consertada sem teste costuma voltar com outro nome.

> [!atencao] Milissegundo de teste não é de celular
>
> Os 9 ms acima são do Node, em um computador. No aparelho serão outros. Use a **proporção** entre as versões, e nunca o número como promessa.
