> [!definicao]
>
> **Adiar** é responder primeiro ao que a pessoa acabou de fazer e deixar o resto para o próximo momento livre. O total de trabalho não diminui. Muda a **ordem**, e é a ordem que a pessoa sente.

> [!analogia] A triagem do pronto-socorro
>
> Quem chega não é atendido por ordem de chegada. A enfermeira olha e decide: dor no peito entra **agora**, unha encravada **espera**. O médico é o mesmo, e as horas também. E, se chegar um caso grave no meio de um curativo, o curativo **para** e continua depois.

```animacao
triagem-rn
```

## A busca que engasga

A pessoa digita “tomate”. A cada letra, a tela filtra e redesenha a lista. O campo só mostra a letra **depois** que tudo termina.

```tsx src/componentes/lista-filtrada.tsx
import { memo } from 'react';
import { Text, View } from 'react-native';

type Props = { nomes: string[]; termo: string };

export const ListaFiltrada = memo(function ListaFiltrada({ nomes, termo }: Props) {
  const procurado = termo.trim().toLowerCase();
  const achados = nomes.filter((nome) => nome.toLowerCase().includes(procurado));

  return (
    <View>
      <Text>{`${achados.length} produtos`}</Text>
      {achados.slice(0, 50).map((nome) => (
        <Text key={nome}>{nome}</Text>
      ))}
    </View>
  );
});
```

```tsx src/telas/busca.tsx
import { useDeferredValue, useState } from 'react';
import { TextInput, View } from 'react-native';
import { ListaFiltrada } from '../componentes/lista-filtrada';

export function Busca({ nomes }: { nomes: string[] }) {
  const [termo, setTermo] = useState('');
  const termoDaLista = useDeferredValue(termo);
  const atrasada = termo !== termoDaLista;

  return (
    <View>
      <TextInput accessibilityLabel="Buscar produto" value={termo} onChangeText={setTermo} />
      <View style={{ opacity: atrasada ? 0.5 : 1 }}>
        <ListaFiltrada nomes={nomes} termo={termoDaLista} />
      </View>
    </View>
  );
}
```

O campo usa `termo`, que muda na hora. A lista usa `termoDaLista`, que o React atualiza quando sobra tempo. Chegou outra letra no meio? Ele **abandona** o desenho velho e começa o novo.

O `memo` é obrigatório: sem ele, a lista redesenha junto com a tela, e o adiamento não adianta.

## O quanto muda

Medimos no Chromium uma versão exagerada, com 3.000 nomes e sem o corte de 50. O tempo vai da tecla até o campo mostrar a letra. O processador foi freado em 6 vezes:

| Letra | Direto | Com `useDeferredValue` |
| --- | --- | --- |
| 1ª | 145 ms | 70 ms |
| 2ª | 55 ms | 49 ms |
| 3ª à 6ª | 40 a 46 ms | 26 a 29 ms |

Melhorou, e **não fez milagre**. A primeira letra ainda levou 70 ms. O React só pode parar **entre** componentes, e colocar milhares de peças na tela de uma vez é um passo único. Cortar a lista ajuda mais do que adiar. Faça os dois.

## Qual usar

| Ferramenta | Use quando |
| --- | --- |
| `useDeferredValue` | O valor chega pronto, por prop ou por outro estado |
| `startTransition` | Você está na função que muda o estado: trocar de aba, aplicar filtro |
| `requestIdleCallback` | O trabalho não é de tela: gravar, registrar, preparar |

Os dois primeiros são do React e estão em [useDeferredValue](/conceitos/use-deferred-value) e [useTransition](/conceitos/use-transition).

## Quando a thread estiver livre

```ts src/desempenho/quando-sobrar-tempo.ts
export function quandoSobrarTempo(tarefas: (() => void)[]): () => void {
  let pedido = requestIdleCallback(atender);

  function atender(folga: IdleDeadline) {
    while (tarefas.length > 0 && (folga.timeRemaining() > 0 || folga.didTimeout)) {
      tarefas.shift()!();
    }
    if (tarefas.length > 0) pedido = requestIdleCallback(atender);
  }

  return () => cancelIdleCallback(pedido);
}
```

O sistema avisa quando há folga e diz **quanto** dela resta. A função faz uma tarefa por vez enquanto houver tempo, e pede outra vez se sobrou serviço. Na Feirinha, isso prepara a aba “Minhas compras” depois que o mapa abriu.

## E o InteractionManager?

Muitos textos ensinam `InteractionManager.runAfterInteractions`. Ele **não existe mais** no React Native 0.88. Em desenvolvimento, acessá-lo dá um erro que manda usar `requestIdleCallback`. Se aparecer em uma biblioteca, atualize a biblioteca.

> [!nao] Adiar o que a pessoa pediu
>
> Tocou em “Pagar” e nada mudou por 300 ms? Ela toca de novo. A resposta ao toque é **sempre** urgente. Adia-se o que ela não está esperando.

> [!atencao] Folga pode não chegar
>
> Em uma tela com animação sem fim, a thread nunca descansa. Se a tarefa **precisa** acontecer, passe um prazo: `requestIdleCallback(atender, { timeout: 2000 })`. Vencido o prazo, ela roda de qualquer jeito.
