> [!definicao]
>
> Um **TurboModule** é um pedaço de código nativo que o JavaScript usa como se fosse um módulo comum. O **Codegen** é o programa que lê o **contrato** dele, escrito em TypeScript, e gera a parte repetitiva dos dois lados.

> [!analogia] O formulário em três vias
>
> No balcão antigo, você preenchia a ficha **uma vez**, com papel-carbono embaixo. Saíam três folhas iguais: a sua, a do caixa, a do estoque. Ninguém recopiava, e por isso ninguém errava ao recopiar. O contrato em TypeScript é a folha de cima. O Codegen é o carbono. O Android e o iPhone recebem a via deles.

```animacao
tres-vias-rn
```

## O problema que ele resolve

A Feirinha quer ler a balança ligada ao tablet da barraca. Sem contrato, o JavaScript chama `pesar(3000)`, o lado nativo espera um texto, e a diferença aparece com o aplicativo aberto na mão do cliente. Pior: aparece **só no iPhone**, porque o do Android estava certo.

## O contrato

```ts specs/NativeBalanca.ts
import { type CodegenTypes, type TurboModule, TurboModuleRegistry } from 'react-native';

export type Leitura = { gramas: number; estavel: boolean };

export interface Spec extends TurboModule {
  modelo(): string;
  zerar(): void;
  pesar(tempoLimite: number): Promise<Leitura>;
  readonly aoMudarPeso: CodegenTypes.EventEmitter<Leitura>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('Balanca');
```

O nome do arquivo **precisa** começar com `Native`. É assim que o Codegen o encontra. Os três métodos mostram os três tipos de conversa:

| Forma | Quando usar |
| --- | --- |
| Devolve o valor | Resposta imediata. Roda na sua thread, então precisa ser rápida |
| `Promise` | Demora ou pode falhar |
| `EventEmitter` | O nativo avisa quando quiser |

Falta dizer onde procurar:

```json package.json (trecho)
{
  "codegenConfig": {
    "name": "BalancaSpec",
    "type": "modules",
    "jsSrcsDir": "specs",
    "android": { "javaPackageName": "app.feirinha.balanca" }
  }
}
```

## O que sai do carbono

O Codegen roda sozinho a cada montagem. Rodamos à mão, com o contrato acima. Para o Android, ele escreveu uma classe Java que diz o que falta fazer:

```java NativeBalancaSpec.java (gerado, trecho)
@ReactMethod(isBlockingSynchronousMethod = true)
@DoNotStrip
public abstract String modelo();

@ReactMethod
@DoNotStrip
public abstract void zerar();

@ReactMethod
@DoNotStrip
public abstract void pesar(double tempoLimite, Promise promise);
```

Para o iPhone, a mesma via em Objective-C:

```text BalancaSpec.h (gerado, trecho)
@protocol NativeBalancaSpec <RCTBridgeModule, RCTTurboModule>
- (NSString *)modelo;
- (void)zerar;
- (void)pesar:(double)tempoLimite
      resolve:(RCTPromiseResolveBlock)resolve
       reject:(RCTPromiseRejectBlock)reject;
@end
```

Além disso, saíram os arquivos em C++ que ligam tudo ao [JSI](/conceitos/jsi-no-react-native). Você não lê nem edita nenhum: na próxima montagem eles são refeitos.

## A sua parte

Você herda da classe gerada e preenche. No Android, em Kotlin:

```kotlin BalancaModule.kt
package app.feirinha.balanca

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext

class BalancaModule(contexto: ReactApplicationContext) : NativeBalancaSpec(contexto) {
  private val porta = PortaDaBalanca()

  override fun modelo() = porta.modelo

  override fun zerar() = porta.zerar()

  override fun pesar(tempoLimite: Double, promise: Promise) {
    porta.ler(tempoLimite.toLong()) { gramas ->
      if (gramas == null) {
        promise.reject("SEM_RESPOSTA", "A balança não respondeu.")
      } else {
        promise.resolve(Arguments.createMap().apply {
          putDouble("gramas", gramas)
          putBoolean("estavel", true)
        })
      }
    }
  }
}
```

Tire o método `zerar` e o Kotlin **se recusa a compilar**: a classe gerada diz que ele é obrigatório. O erro saiu da mão do cliente e foi para o seu terminal.

No iPhone, a classe é escrita em Objective-C++, que pode chamar Swift. O TurboModule não fala Swift direto.

## Quem usa não percebe

```ts src/usar-balanca.ts
import Balanca, { type Leitura } from '../specs/NativeBalanca';

export async function pesarProduto(): Promise<Leitura> {
  const leitura = await Balanca.pesar(3000);
  if (!leitura.estavel) throw new Error('Espere a balança parar.');
  return leitura;
}
```

- **`getEnforcing`** lança um erro se o módulo não estiver no aplicativo instalado. É aquele *native module cannot be null* de quem [instalou e não montou de novo](/conceitos/expo-go-e-development-build).
- **`get`** devolve `null` no lugar. Use quando o recurso é opcional.

O “turbo” do nome está em **quando** ele nasce. Antes, todos os módulos eram criados na abertura, usados ou não. Agora, só na primeira chamada.

## Escrever um ou não

> [!sim] Você publica uma biblioteca para qualquer projeto React Native
>
> O TurboModule não pede dependência nenhuma além do próprio React Native.

> [!sim] O código é em C++ e serve aos dois sistemas
>
> Há um tipo de TurboModule só para isso.

> [!nao] É um recurso do seu aplicativo, e você já usa Expo
>
> [Expo Modules](/conceitos/modulos-nativos-com-expo-modules) dá o mesmo resultado em Kotlin e Swift, com menos arquivos.

> [!atencao] Todo número é `double`
>
> O JavaScript só tem um tipo de número, e o contrato respeita isso: `number` vira `double`. O identificador de um pedido, com 19 dígitos, **perde os últimos** no caminho. Mande identificador grande sempre como texto.
