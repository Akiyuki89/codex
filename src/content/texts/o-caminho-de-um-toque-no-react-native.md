> [!definicao]
>
> O **caminho de um toque** é a sequência entre o dedo no vidro e a mudança na tela. São quatro trechos: o sistema percebe, o JavaScript é avisado, o React calcula, o sistema desenha.

> [!analogia] A corrida de revezamento
>
> Quatro corredores, um bastão. O tempo da equipe **não é** o tempo do mais rápido: é a soma dos quatro, mais as três passagens. Às vezes ninguém correu devagar. O bastão é que ficou parado, porque o terceiro corredor estava **amarrando o tênis** quando o segundo chegou.

```animacao
revezamento-do-toque-rn
```

## Os quatro trechos

**Do dedo ao pixel**

```fluxo
O vidro percebe o dedo, e o sistema acha a peça que está ali
O evento entra na fila da thread do JavaScript
O React sobe a árvore, acha o onPress e roda o seu código
O estado muda, o Fabric calcula a diferença
A thread principal aplica, e o próximo quadro mostra
```

**1. Quem foi tocado.** Na thread principal, o sistema pergunta às peças “o dedo está em cima de quem?”. Isso não depende do seu código. É por isso que a rolagem funciona até com o JavaScript parado.

**2. A espera.** O evento vai para a fila do JavaScript. Se ela está vazia, sai na hora. Se há uma conta de 300 milissegundos rodando, ele **espera 300 milissegundos**. Aqui mora quase todo toque “lento”.

**3. Quem quer saber.** O evento desce da raiz até a peça tocada (**captura**) e sobe de volta (**borbulha**). Desde o React Native 0.88, esse trajeto segue o mesmo modelo dos [eventos do navegador](/conceitos/introducao-aos-eventos). O seu `onPress` é encontrado na subida, e a peça de dentro ganha da de fora.

**4. A resposta.** `setState` pede um novo cálculo. O [Fabric](/conceitos/fabric-no-react-native) compara, e a diferença aparece no quadro seguinte.

## Nem todo evento tem a mesma pressa

O React Native separa os eventos por urgência:

| Tipo | Exemplo | Tratamento |
| --- | --- | --- |
| Discreto | Encostar, soltar, digitar | Urgente, um por um |
| Contínuo | Rolar, arrastar | Muitos por segundo; pode juntar vários |
| Em segundo plano | Avisos sem efeito na tela | Quando sobrar tempo |

Se há um cálculo lento em andamento e chega um toque, o React pode **pausar** o cálculo, atender o toque e voltar. Só que ele pausa entre componentes. Um `for` de um segundo dentro do seu código não tem pausa.

## Medir

O React Native traz o `PerformanceObserver` da web, e ele funciona também em produção. Cada evento lento chega com três horários:

```ts src/toques-lentos.ts
type Toque = { nome: string; espera: number; seuCodigo: number; ateDesenhar: number };

export function observarToques(limite: number, avisar: (toque: Toque) => void) {
  const observador = new PerformanceObserver((lista) => {
    for (const evento of lista.getEntries() as PerformanceEventTiming[]) {
      avisar({
        nome: evento.name,
        espera: evento.processingStart - evento.startTime,
        seuCodigo: evento.processingEnd - evento.processingStart,
        ateDesenhar: evento.startTime + evento.duration - evento.processingEnd,
      });
    }
  });
  const opcoes = { type: 'event', durationThreshold: limite };
  observador.observe(opcoes);
  return () => observador.disconnect();
}
```

Os três números dizem o que consertar:

- **`espera` alta**: outra coisa ocupava a fila. O culpado **não é** o seu `onPress`. Procure o que rodava antes.
- **`seuCodigo` alto**: o `onPress` faz demais. Mude a tela primeiro e [adie o resto](/conceitos/adiar-o-que-nao-e-urgente-no-react-native).
- **`ateDesenhar` alto**: a mudança é grande. São [componentes demais](/conceitos/renderizacoes-desnecessarias-no-react-native) recalculados.

Se você não disser um limite, só chegam eventos de 104 milissegundos para cima, como na web.

## Responder antes de terminar

A pessoa aceita que o pedido demore. Ela não aceita **dúvida** se tocou. Mostre que sentiu, depois trabalhe:

```tsx botao-de-reserva.tsx
import { useState } from 'react';
import { Pressable, Text } from 'react-native';

export function BotaoDeReserva({ reservar }: { reservar: () => Promise<void> }) {
  const [enviando, setEnviando] = useState(false);

  const tocar = async () => {
    setEnviando(true);
    try {
      await reservar();
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Pressable
      role="button"
      disabled={enviando}
      onPress={tocar}
      style={({ pressed }) => ({ opacity: pressed || enviando ? 0.6 : 1, padding: 16 })}>
      <Text>{enviando ? 'Reservando…' : 'Reservar'}</Text>
    </Pressable>
  );
}
```

O `disabled` também evita o segundo toque de quem achou que o primeiro não valeu.

## O atalho dos gestos

Arrastar um cartão pelo caminho inteiro, 60 vezes por segundo, não dá certo: qualquer atraso solta o cartão do dedo. O [Gesture Handler](/conceitos/gesture-handler-no-react-native) com o Reanimated corta os trechos 2 e 3. O gesto é tratado **na thread principal**, e o JavaScript só fica sabendo do final.

> [!nao] Pôr `setTimeout(…, 0)` no `onPress` para “destravar”
>
> Isso só manda o seu código para o fim da fila. Se a fila é o problema, ele chega ainda mais tarde.

> [!atencao] O toque é no soltar
>
> O `onPress` dispara quando o dedo **sai**, e não quando encosta. Quem mede do encostar até a tela mudar inclui o tempo do próprio dedo no vidro. Para dar sensação de velocidade, mude a aparência no `onPressIn`, que é o que o `pressed` já faz.
