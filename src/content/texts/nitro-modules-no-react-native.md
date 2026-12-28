> [!definicao]
>
> O **Nitro** é uma biblioteca para escrever módulos nativos. O contrato fica em TypeScript, e o gerador **Nitrogen** produz as classes em Swift, Kotlin e C++ que você preenche. O resultado é um ***hybrid object***: um objeto que mora no lado nativo e que o JavaScript usa como se fosse seu.

> [!analogia] A etiqueta do pedágio
>
> Na cabine, todo carro para, abre o vidro, procura o dinheiro e espera o troco. Leva uns segundos. Em uma viagem por ano, tanto faz. Para um caminhão que passa ali cinquenta vezes ao dia, esses segundos viram horas no fim do mês. A **etiqueta** no vidro faz a cancela abrir sem parar. O destino e a estrada são os mesmos. O que muda é o custo de **cada passagem**.

```animacao
pedagio-rn
```

## Quanto custa uma passagem

O autor do Nitro publica uma medida: chamar cem mil vezes uma função que soma dois números. Os valores são da documentação do projeto:

| | 100.000 chamadas |
| --- | --- |
| Expo Modules | 434,85 ms |
| TurboModules | 115,86 ms |
| Nitro | 7,27 ms |

Faça a divisão antes de se animar. Na linha mais lenta, **uma** chamada custa cerca de 4 milésimos de milissegundo. Se você lê a bateria uma vez por minuto, os três são iguais. A própria página avisa que a medida não representa o uso real.

O custo pesa quando há **muitas** chamadas por segundo: ler cada quadro da câmera, processar áudio, consultar um valor guardado centenas de vezes na mesma tela.

## O contrato

```ts src/balanca.nitro.ts
import type { HybridObject } from 'react-native-nitro-modules';

export interface Leitura {
  gramas: number;
  estavel: boolean;
}

export interface Balanca extends HybridObject<{ ios: 'swift'; android: 'kotlin' }> {
  readonly modelo: string;
  zerar(): void;
  pesar(tempoLimite: number): Promise<Leitura>;
  aoMudar(ouvinte: (leitura: Leitura) => void): () => void;
}
```

Compare com o [TurboModule](/conceitos/turbomodules-e-codegen-no-react-native) da mesma balança. Aqui há uma **propriedade** (`modelo`) e um método que recebe uma função e **devolve outra**, a de cancelar. É TypeScript comum.

## O gerador

```bash
npx nitrogen
```

Rodamos com esse contrato, e saíram 32 arquivos. O que interessa para o Android é uma classe abstrata em Kotlin:

```kotlin HybridBalancaSpec.kt (gerado, trecho)
abstract class HybridBalancaSpec : HybridObject() {
  abstract val modelo: String
  abstract fun zerar(): Unit
  abstract fun pesar(tempoLimite: Double): Promise<Leitura>
  abstract fun aoMudar(ouvinte: (leitura: Leitura) -> Unit): () -> Unit
}
```

Você herda e preenche:

```kotlin HybridBalanca.kt
package com.margelo.nitro.balanca

import com.margelo.nitro.core.Promise

class HybridBalanca : HybridBalancaSpec() {
  private val porta = PortaDaBalanca()

  override val modelo get() = porta.modelo

  override fun zerar() = porta.zerar()

  override fun pesar(tempoLimite: Double): Promise<Leitura> = Promise.async {
    val (gramas, estavel) = porta.esperarLeitura(tempoLimite.toLong())
    Leitura(gramas, estavel)
  }

  override fun aoMudar(ouvinte: (Leitura) -> Unit): () -> Unit {
    val inscricao = porta.ouvir { gramas, estavel -> ouvinte(Leitura(gramas, estavel)) }
    return { inscricao.cancelar() }
  }
}
```

`Leitura` virou uma classe de verdade em Kotlin. Não há mapa com chaves em texto, e um nome errado não compila.

## Usar

```ts src/abrir-balanca.ts
import { NitroModules } from 'react-native-nitro-modules';
import type { Balanca } from './balanca.nitro';

export function abrirBalanca(): Balanca {
  return NitroModules.createHybridObject<Balanca>('Balanca');
}
```

Chame duas vezes e terá **duas balanças**, cada uma com o seu estado. Nos outros dois jeitos, o módulo costuma ser um só para o aplicativo inteiro.

## Qual dos três

| Você quer | Comece por |
| --- | --- |
| Um recurso do aparelho no seu aplicativo | [Expo Modules](/conceitos/modulos-nativos-com-expo-modules) |
| Uma biblioteca sem dependências, no padrão do React Native | TurboModule |
| Chamadas em massa, ou muitos objetos nativos | Nitro |

O Nitro é instalado à parte, e quem usa a sua biblioteca precisa instalá-lo também.

> [!sim] Usar sem escrever
>
> O [MMKV](/conceitos/asyncstorage-e-mmkv-no-react-native) é feito com Nitro. Por isso ele pede o pacote `react-native-nitro-modules` ao lado.

> [!nao] Trocar de ferramenta para ficar mais rápido
>
> Meça primeiro. Se a tela trava, o culpado costuma ser [desenhar demais](/conceitos/renderizacoes-desnecessarias-no-react-native), e não o custo de atravessar para o lado nativo.

> [!atencao] A documentação está adiante
>
> Em dezembro de 2026, o npm entrega a versão 0.37, e o site já mostra a sintaxe da futura 1.0, com `declare class`. Os exemplos do site não funcionam com o gerador do npm. Leia os documentos da **etiqueta da sua versão** no repositório.
