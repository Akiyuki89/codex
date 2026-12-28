> [!definicao]
>
> A **nova arquitetura** é o miolo do React Native refeito: o jeito como o seu JavaScript conversa com o Android e o iPhone. Ela substituiu a **ponte** (*bridge*), por onde tudo passava em forma de texto.

> [!analogia] O malote entre dois escritórios
>
> A empresa tinha dois prédios, um em cada lado da avenida. Para perguntar “qual é a altura da mesa?”, alguém escrevia uma carta, punha no **malote** e esperava o motoboy. A resposta voltava em outra carta. Funcionava, com educação e demora. Um dia abriram **uma porta entre os dois prédios**. Agora a pessoa atravessa, olha a mesa e volta sabendo.

```animacao
malote-e-porta-rn
```

## Como era

O JavaScript e o lado nativo viviam separados. Tudo o que um queria do outro virava mensagem:

**Um botão mudando de cor, pela ponte**

```fluxo
O JavaScript monta um objeto com o pedido
O objeto vira texto, em JSON
O texto entra em uma fila e atravessa a ponte
O lado nativo lê o texto e monta o objeto de novo
O botão muda de cor
```

Três problemas nasciam daí:

1. **Traduzir custa.** Escrever e reler o JSON acontecia em cada mensagem.
2. **Só havia “depois”.** A ponte era assíncrona. O JavaScript pedia a altura de uma caixa e só recebia mais tarde, com a tela já desenhada. Era o balão de ajuda que aparecia no lugar errado e **pulava** para o certo.
3. **A fila entupia.** Rolar uma lista depressa manda centenas de avisos. A resposta do toque esperava atrás deles.

## Quanto custa a tradução

Medimos só a primeira parte, com 1.000 produtos (93 KB de texto), em um computador comum e no Node:

```text Mediana de 201 vezes
escrever e reler o JSON:    0,28 ms
entregar o próprio objeto:  0,0002 ms
```

Um terço de milissegundo parece nada. Só que um quadro da tela tem [16 milissegundos](/conceitos/os-16-milissegundos-de-cada-quadro-no-react-native), um celular barato é bem mais lento do que este computador, e a ponte fazia isso para **tudo**, o tempo todo.

## As peças novas

| Peça | Antes | Agora |
| --- | --- | --- |
| Conversa | Mensagens em JSON | [JSI](/conceitos/jsi-no-react-native): o JavaScript segura o objeto nativo |
| Recursos do aparelho | Módulos carregados todos na abertura | [TurboModules](/conceitos/turbomodules-e-codegen-no-react-native): cada um só quando é usado |
| Desenho | O *renderer* antigo, assíncrono | [Fabric](/conceitos/fabric-no-react-native): mede e desenha no mesmo quadro |
| Contrato | Combinado de boca | Codegen: os tipos geram o código dos dois lados |

As quatro se apoiam na primeira. Sem o JSI, nenhuma das outras seria possível.

## O que você ganha sem fazer nada

- **Medir antes de mostrar.** Com o `useLayoutEffect`, a medida e o ajuste saem no mesmo quadro. O balão nasce no lugar certo:

```tsx balao.tsx
import { type PropsWithChildren, useLayoutEffect, useRef, useState } from 'react';
import { Text, View, type ViewInstance } from 'react-native';

export function ComBalao({ aviso, children }: PropsWithChildren<{ aviso: string }>) {
  const alvo = useRef<ViewInstance>(null);
  const [altura, setAltura] = useState(0);

  useLayoutEffect(() => {
    alvo.current?.measure((_x, _y, _largura, medida) => setAltura(medida));
  }, []);

  return (
    <View>
      <View ref={alvo}>{children}</View>
      <Text style={{ position: 'absolute', bottom: altura + 8 }}>{aviso}</Text>
    </View>
  );
}
```

- **O React moderno inteiro.** Suspense, transições e agrupamento automático dependem de poder interromper um desenho no meio. A ponte não deixava.
- **Bibliotecas que antes não existiriam.** Processar a imagem da câmera quadro a quadro ou ler um banco sem esperar só dá certo sem a tradução.

## A linha do tempo

| Versão | O que mudou |
| --- | --- |
| 0.68 (2022) | Dá para experimentar, ligando à mão |
| 0.76 (2024) | Passa a ser o padrão |
| 0.82 (outubro de 2025) | Só existe a nova; `newArchEnabled=false` é ignorado |
| 0.84 em diante | O código antigo vai sendo apagado, versão a versão |

No Expo, o último SDK que ainda aceitava a arquitetura antiga foi o 54.

## Bibliotecas antigas

Muita coisa publicada foi escrita para a ponte. O React Native mantém **camadas de compatibilidade** (*interop layers*), que fazem boa parte delas funcionar. Não conte com isso para sempre. Antes de instalar, confira o estado dela:

```bash
npx expo-doctor
```

Ele consulta o [React Native Directory](https://reactnative.directory) e avisa sobre pacotes abandonados ou não testados. Há mais em [usar uma biblioteca nativa pronta](/conceitos/usar-uma-biblioteca-nativa-pronta-no-react-native).

> [!nao] Esperar um milagre de velocidade
>
> A arquitetura nova tira um gargalo. Se a sua lista trava porque cada linha faz uma conta pesada, ela continua travando. A própria documentação avisa disso.

> [!atencao] Como reconhecer texto velho
>
> Artigo que manda “evitar passagens pela ponte”, usar `NativeModules.MeuModulo` ou `setNativeProps` para tudo é de antes. A internet está cheia deles, e os assistentes de código aprenderam com eles. Olhe a data e a versão antes de copiar.
