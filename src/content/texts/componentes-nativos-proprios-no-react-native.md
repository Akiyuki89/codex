> [!definicao]
>
> Um **componente nativo próprio** é uma *view* que você escreve em Kotlin e em Swift e usa no React como uma tag. O React decide **onde** ela fica e de que tamanho. O que acontece **dentro** dela é com o código nativo.

> [!analogia] O aquário na estante
>
> A estante é sua: você escolhe a altura e a largura do nicho. Um dia encaixa ali um **aquário**. Por fora, é mais um objeto na prateleira. Por dentro, tem bomba, luz e peixe, e a estante não entende nada disso. Há três contatos: o botão da luz do lado de fora, o alarme que apita se faltar água, e a tampa por onde você joga ração.

```animacao
aquario-rn
```

## Quando vale

> [!sim] O sistema tem uma peça pronta
>
> Um mapa, um leitor de PDF, o botão oficial de pagamento.

> [!sim] O toque precisa de resposta imediata
>
> Desenhar com o dedo, por exemplo: o traço não pode esperar o JavaScript.

> [!nao] Só para ter um visual diferente
>
> Antes, tente [Skia](/conceitos/skia-no-react-native) ou [Reanimated](/conceitos/reanimated-e-worklets-no-react-native). É um código só para os dois sistemas.

Na Feirinha, quem recebe a encomenda **assina** na tela. O dedo desliza rápido, e o traço tem de vir colado nele.

## A peça, em Kotlin

```kotlin PainelDeAssinatura.kt
package expo.modules.assinatura

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.view.MotionEvent
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView

class PainelDeAssinatura(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  private val traco = Path()
  val caneta = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    color = Color.BLACK
    style = Paint.Style.STROKE
    strokeWidth = 3 * resources.displayMetrics.density
  }
  private val onMudar by EventDispatcher()

  init { setWillNotDraw(false) }

  override fun onDraw(tela: Canvas) = tela.drawPath(traco, caneta)

  override fun onTouchEvent(toque: MotionEvent): Boolean {
    when (toque.actionMasked) {
      MotionEvent.ACTION_DOWN -> {
        parent.requestDisallowInterceptTouchEvent(true)
        traco.moveTo(toque.x, toque.y)
      }
      MotionEvent.ACTION_MOVE -> traco.lineTo(toque.x, toque.y)
      MotionEvent.ACTION_UP -> onMudar(mapOf("vazia" to traco.isEmpty))
    }
    invalidate()
    return true
  }

  fun limpar() {
    traco.reset()
    invalidate()
    onMudar(mapOf("vazia" to true))
  }
}
```

- **`ExpoView`** é a base: já sabe receber do React a posição e o tamanho.
- **`setWillNotDraw(false)`** avisa o Android de que esta caixa pinta. Sem isso, `onDraw` nunca é chamado.
- **`requestDisallowInterceptTouchEvent`** pede à lista em volta que não role enquanto a pessoa assina.
- **`invalidate()`** diz “preciso ser pintada de novo”.

Perceba o que **não** está ali: o movimento do dedo não passa pelo JavaScript. Só o fim do traço avisa.

## O cardápio

```kotlin AssinaturaModule.kt
package expo.modules.assinatura

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class AssinaturaModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("Assinatura")

    View(PainelDeAssinatura::class) {
      Events("onMudar")

      Prop("cor") { painel: PainelDeAssinatura, cor: Int ->
        painel.caneta.color = cor
        painel.invalidate()
      }

      AsyncFunction("limpar") { painel: PainelDeAssinatura -> painel.limpar() }
    }
  }
}
```

São os três contatos do aquário: `Prop` entra, `Events` sai, `AsyncFunction` é o comando.

No iPhone, a estrutura é a mesma. A classe também herda de `ExpoView`, desenha com `UIBezierPath` em `draw(_:)` e recebe o dedo em `touchesBegan`, `touchesMoved` e `touchesEnded`. O módulo em Swift tem o mesmo cardápio.

## A tag

```tsx modules/assinatura/src/PainelDeAssinatura.tsx
import { requireNativeView } from 'expo';
import type { ComponentType, Ref } from 'react';
import type { ColorValue, NativeSyntheticEvent, ViewProps } from 'react-native';

export type ComandosDoPainel = { limpar(): Promise<void> };

type Props = ViewProps & {
  ref?: Ref<ComandosDoPainel>;
  cor?: ColorValue;
  onMudar?: (evento: NativeSyntheticEvent<{ vazia: boolean }>) => void;
};

export const PainelDeAssinatura: ComponentType<Props> = requireNativeView('Assinatura');
```

```tsx src/tela/receber-encomenda.tsx
import { useRef, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { type ComandosDoPainel, PainelDeAssinatura } from '../../modules/assinatura/src/PainelDeAssinatura';

export function ReceberEncomenda({ aoConfirmar }: { aoConfirmar: () => void }) {
  const painel = useRef<ComandosDoPainel>(null);
  const [vazia, setVazia] = useState(true);

  return (
    <View style={estilos.tela}>
      <Text>Assine com o dedo</Text>
      <PainelDeAssinatura
        ref={painel}
        style={estilos.painel}
        cor="#1a237e"
        accessibilityLabel="Área para assinar"
        onMudar={(evento) => setVazia(evento.nativeEvent.vazia)}
      />
      <Button title="Limpar" disabled={vazia} onPress={() => painel.current?.limpar()} />
      <Button title="Confirmar" disabled={vazia} onPress={aoConfirmar} />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { gap: 12, padding: 16 },
  painel: { height: 200, borderWidth: 1, borderColor: '#999', borderRadius: 8 },
});
```

O dado do evento vem dentro de `nativeEvent`, como em qualquer evento do React Native.

> [!nao] Esquecer a altura
>
> A peça nativa não conta ao React quanto conteúdo tem. Sem `height` ou `flex`, ela fica com altura zero: existe, funciona e ninguém vê.

> [!atencao] Nem todo mundo assina com o dedo
>
> Quem usa leitor de tela ou tem tremor nas mãos não consegue desenhar. Ofereça outro caminho, como confirmar com um código. E lembre que na web a tag não existe: ponha uma versão em um [arquivo `.web.tsx`](/conceitos/codigo-por-plataforma-no-react-native).
