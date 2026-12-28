> [!definicao]
>
> O **JSI** (*JavaScript Interface*) é uma camada fina, em C++, entre o motor de JavaScript e o lado nativo. Com ela, uma variável do seu código pode **ser** um objeto do C++. Chamar um método dele executa código nativo ali mesmo.

> [!analogia] O controle remoto na mão
>
> Para trocar de canal, você poderia escrever um bilhete para a televisão: “por favor, canal 5”. Alguém leria, trocaria e mandaria outro bilhete contando que trocou. Com o **controle na mão**, você aperta e o canal muda. Você não precisa saber o que há dentro da televisão. Só precisa segurar algo que está **ligado** a ela.

```animacao
controle-remoto-rn
```

## O que muda no seu código

Você já usa. Ler do [MMKV](/conceitos/asyncstorage-e-mmkv-no-react-native) é uma chamada JSI, e ler do AsyncStorage é um pedido com espera:

```ts dois-jeitos.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createMMKV } from 'react-native-mmkv';

const armario = createMMKV();

export async function comEspera() {
  return (await AsyncStorage.getItem('barraca')) ?? 'nenhuma';
}

export function naHora() {
  return armario.getString('barraca') ?? 'nenhuma';
}
```

O segundo **não tem `await`**. Ele pode ser usado dentro do primeiro desenho da tela, sem piscar uma versão vazia.

## Um objeto que mora no C++

Este é um pedaço de JSI de verdade. Ele cria uma `balanca` que o JavaScript enxerga como objeto comum:

```cpp balanca.cpp
#include <jsi/jsi.h>
#include <atomic>

using namespace facebook;

class Balanca : public jsi::HostObject {
 public:
  jsi::Value get(jsi::Runtime& rt, const jsi::PropNameID& nome) override {
    if (nome.utf8(rt) != "gramas") return jsi::Value::undefined();
    return jsi::Value(gramas_.load());
  }

 private:
  std::atomic<double> gramas_{0};
};

void instalar(jsi::Runtime& rt) {
  auto balanca = jsi::Object::createFromHostObject(rt, std::make_shared<Balanca>());
  rt.global().setProperty(rt, "balanca", balanca);
}
```

- **`jsi::Runtime`** é o motor. Tudo passa por ele.
- **`HostObject`** é um objeto cujas propriedades são respondidas pelo C++. Escreveu `balanca.gramas` no JavaScript? O método `get` roda.
- **`jsi::Value`** é qualquer valor do JavaScript: número, texto, objeto, `undefined`.
- **`instalar`** pendura o objeto no `globalThis`, e a partir daí ele existe.

Os números vão e voltam sem virar texto. Um bloco grande de bytes pode ser compartilhado **sem cópia**, em um `ArrayBuffer`. É o que permite analisar a imagem da câmera quadro a quadro.

## Direto também quer dizer: na sua fila

Uma chamada síncrona roda **na thread do JavaScript**. Enquanto o C++ trabalha, o seu código espera parado.

| O trabalho leva | Faça |
| --- | --- |
| Bem menos de 1 ms, como ler uma preferência | Síncrono |
| Alguns milissegundos ou mais | Assíncrono, em outra thread, devolvendo uma promessa |
| Tempo que você não controla (rede, disco cheio) | Sempre assíncrono |

> [!nao] Ler 5 MB de um arquivo de forma síncrona “porque é JSI”
>
> A leitura é rápida, e a tela para mesmo assim. Tirar a tradução não tira o trabalho.

## Quem escreve isso

Quase ninguém, à mão. O C++ acima não confere tipos, não trata erros e derruba o aplicativo inteiro se você tocar o motor na thread errada. Há três camadas que escrevem JSI por você:

| Camada | Você escreve | Bom para |
| --- | --- | --- |
| [Expo Modules](/conceitos/modulos-nativos-com-expo-modules) | Kotlin e Swift | Quase todo caso |
| [TurboModules](/conceitos/turbomodules-e-codegen-no-react-native) | Um contrato em TypeScript, e Java, Kotlin, Objective-C ou C++ | Bibliotecas sem depender do Expo |
| [Nitro](/conceitos/nitro-modules-no-react-native) | Um contrato em TypeScript, e Kotlin, Swift ou C++ | Milhares de chamadas por segundo |

Saber que o JSI existe serve para outra coisa: entender por que essas camadas são rápidas e o que nenhuma delas resolve.

## O motor não é fixo

O JSI não cita o Hermes. Ele descreve “um motor qualquer”, e por isso o mesmo código nativo serviria em outro. É também por ele que o [Reanimated](/conceitos/reanimated-e-worklets-no-react-native) consegue ligar **um segundo motor** na thread principal, com memória separada.

> [!atencao] O motor tem dono
>
> Um `jsi::Runtime` só pode ser tocado pela thread que o possui. Quando um sensor avisa o C++ em outra thread, ele precisa **pedir a vez** antes de chamar o seu JavaScript. Esquecer isso não dá mensagem de erro: dá um fechamento aleatório, que some quando você procura. Se uma biblioteca JSI pequena derruba o aplicativo de vez em quando, esta é a primeira suspeita.
