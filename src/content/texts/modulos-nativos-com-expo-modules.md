> [!definicao]
>
> Um **módulo nativo** é um pedaço de Kotlin e de Swift que o seu TypeScript chama como função comum. A **Expo Modules API** é o jeito do Expo de escrevê-los: você descreve o módulo em uma **lista** (nome, funções, eventos), e ela cuida da ligação com o [JSI](/conceitos/jsi-no-react-native).

> [!analogia] A torneira nova
>
> A água já chega à sua rua. O cano passa atrás da parede. Falta uma **torneira** no quintal. Você não constrói uma represa: abre um ponto no cano e rosqueia a torneira. O aparelho já sabe se está quente, se há rede, quanta bateria resta. O módulo nativo é a torneira que traz esse dado até a sua tela.

```animacao
torneira-rn
```

## O que falta

No verão, o tablet da barraca fica ao sol. Quando esquenta demais, o sistema reduz a velocidade. A Feirinha quer saber disso para desligar animações. Os dois sistemas têm a informação, mas ela não está entre as funções do React Native. Vamos abrir a torneira.

```bash
npx create-expo-module@latest calor --local --platform android apple
```

```arvore
modules/calor
├── expo-module.config.json   # diz quais classes registrar
├── android/…/CalorModule.kt
├── ios/CalorModule.swift
└── src/CalorModule.ts        # o que o aplicativo importa
```

## Em Kotlin

```kotlin CalorModule.kt
package expo.modules.calor

import android.content.Context
import android.os.Build
import android.os.PowerManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class CalorModule : Module() {
  private val energia: PowerManager?
    get() = appContext.reactContext?.getSystemService(Context.POWER_SERVICE) as? PowerManager

  private var ouvinte: PowerManager.OnThermalStatusChangedListener? = null

  override fun definition() = ModuleDefinition {
    Name("Calor")
    Events("aoMudar")

    Function("nivelAtual") {
      if (Build.VERSION.SDK_INT < 29) "desconhecido" else nome(energia?.currentThermalStatus)
    }

    OnStartObserving("aoMudar") {
      if (Build.VERSION.SDK_INT >= 29) {
        val novo = PowerManager.OnThermalStatusChangedListener { grau ->
          sendEvent("aoMudar", mapOf("nivel" to nome(grau)))
        }
        energia?.addThermalStatusListener(novo)
        ouvinte = novo
      }
    }

    OnStopObserving("aoMudar") {
      if (Build.VERSION.SDK_INT >= 29) ouvinte?.let { energia?.removeThermalStatusListener(it) }
      ouvinte = null
    }
  }

  private fun nome(grau: Int?) = when (grau) {
    null -> "desconhecido"
    PowerManager.THERMAL_STATUS_NONE -> "normal"
    PowerManager.THERMAL_STATUS_LIGHT, PowerManager.THERMAL_STATUS_MODERATE -> "morno"
    PowerManager.THERMAL_STATUS_SEVERE -> "quente"
    else -> "critico"
  }
}
```

Leia a `definition` como um cardápio:

| Item | O que oferece |
| --- | --- |
| `Name` | O nome pelo qual o JavaScript procura |
| `Function` | Responde na hora, e a sua thread espera |
| `AsyncFunction` | Roda em outra thread e devolve uma `Promise` |
| `Events` | Avisos que saem do lado nativo |
| `OnStartObserving` | O primeiro ouvinte chegou: ligue o sensor |
| `OnStopObserving` | O último saiu: desligue |

## Em Swift

O mesmo cardápio, com os nomes do iPhone:

```text CalorModule.swift
import ExpoModulesCore

public class CalorModule: Module {
  public func definition() -> ModuleDefinition {
    Name("Calor")
    Events("aoMudar")

    Function("nivelAtual") { self.nome(ProcessInfo.processInfo.thermalState) }

    OnStartObserving("aoMudar") {
      NotificationCenter.default.addObserver(
        self,
        selector: #selector(self.mudou),
        name: ProcessInfo.thermalStateDidChangeNotification,
        object: nil
      )
    }

    OnStopObserving("aoMudar") {
      NotificationCenter.default.removeObserver(self)
    }
  }

  @objc private func mudou() {
    sendEvent("aoMudar", ["nivel": nome(ProcessInfo.processInfo.thermalState)])
  }

  private func nome(_ estado: ProcessInfo.ThermalState) -> String {
    switch estado {
    case .nominal: return "normal"
    case .fair: return "morno"
    case .serious: return "quente"
    case .critical: return "critico"
    @unknown default: return "desconhecido"
    }
  }
}
```

Os dois devolvem as **mesmas palavras**. O tradutor fica aqui embaixo, e a tela não precisa saber de que sistema veio.

## Do lado do TypeScript

```ts modules/calor/src/CalorModule.ts
import { NativeModule, requireNativeModule } from 'expo';

export type Nivel = 'normal' | 'morno' | 'quente' | 'critico' | 'desconhecido';

declare class CalorModule extends NativeModule<{ aoMudar(aviso: { nivel: Nivel }): void }> {
  nivelAtual(): Nivel;
}

export default requireNativeModule<CalorModule>('Calor');
```

```tsx src/tela/aviso-de-calor.tsx
import { useEvent } from 'expo';
import { Text } from 'react-native';
import Calor from '../../modules/calor/src/CalorModule';

export function AvisoDeCalor() {
  const { nivel } = useEvent(Calor, 'aoMudar', { nivel: Calor.nivelAtual() });

  if (nivel !== 'quente' && nivel !== 'critico') return null;
  return <Text accessibilityRole="alert">O aparelho está quente. Ponha-o na sombra.</Text>;
}
```

O `useEvent` guarda o último aviso, redesenha quando chega outro e para de ouvir quando o componente some.

> [!nao] Acreditar no tipo
>
> O `declare class` é uma **promessa sua**. Nada confere se o Kotlin cumpre. Se ele devolver `"critical"`, o TypeScript continua feliz. É a maior diferença para o [TurboModule](/conceitos/turbomodules-e-codegen-no-react-native) e o [Nitro](/conceitos/nitro-modules-no-react-native), que geram o código a partir do contrato.

> [!sim] Deixar o módulo fino
>
> Só leia o sensor e traduza. A decisão “desligar animações acima de tal nível” é regra, e fica em TypeScript, onde o teste é rápido.

> [!atencao] Há uma API nova chegando
>
> A documentação já mostra a versão 2, em que as marcas `@ExpoModule` e `@JS` tomam o lugar da lista. Ela pede o SDK 59. No SDK 58, o `create-expo-module` cai na versão mostrada aqui. Se o exemplo que você achou tem `@JS`, confira a sua versão antes de copiar.
