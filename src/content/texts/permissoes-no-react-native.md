> [!definicao]
>
> Uma **permissão** é a autorização da pessoa para o aplicativo usar algo sensível: câmera, microfone, localização, contatos. Quem pergunta é o **sistema**, com uma janela que você não controla. Quem responde pode mudar de ideia quando quiser.

> [!analogia] A visita que pede licença
>
> Uma visita educada **bate** na porta, diz por que veio e espera. Se logo na entrada ela pergunta “posso ver o seu quarto, a sua carteira e o seu celular?”, a resposta é não. Pedindo a cozinha na hora de lavar um copo, é sim. E há casas em que, depois do **segundo não**, a campainha é desligada: agora só o dono, por dentro, abre.

```animacao
visita-que-pede-licenca-rn
```

## Os quatro estados

| Estado | O que houve | O que fazer |
| --- | --- | --- |
| `undetermined` | Nunca perguntaram | Explicar e pedir |
| `granted` | Pode | Usar |
| `denied`, com `canAskAgain` | Disse não uma vez, no Android | Explicar melhor e pedir de novo |
| `denied`, sem `canAskAgain` | A campainha foi desligada | Levar às configurações |

No **iPhone**, a janela aparece **uma vez** na vida. No **Android**, em geral, duas. Depois disso, pedir de novo não mostra nada: a função responde “não” na hora, e o botão parece quebrado.

## Escrever o motivo

O texto da janela do iPhone vem do `app.json`:

```json app.json (dentro de expo)
{
  "plugins": [
    [
      "expo-camera",
      { "cameraPermission": "A Feirinha usa a câmera para ler o código da sua retirada." }
    ]
  ]
}
```

Diga **para quê**, com as palavras da pessoa. “Este aplicativo precisa da câmera” não diz nada, e a Apple recusa na revisão. Se a frase não existir, o iPhone **fecha o aplicativo** no momento do pedido.

Mudar essa frase é mudar a parte nativa: pede um build novo.

## Uma tela que serve para todas

As bibliotecas do Expo trazem um hook por permissão, todos com o mesmo formato. Dá para tratar os quatro estados uma vez só:

```tsx src/com-permissao.tsx
import type { PermissionResponse } from 'expo';
import { useEffect, type ReactNode } from 'react';
import { AppState, Linking, Pressable, Text, View } from 'react-native';

type Props = {
  permissao: [PermissionResponse | null, () => Promise<unknown>, () => Promise<unknown>];
  motivo: string;
  children: ReactNode;
};

export function ComPermissao({ permissao: [estado, pedir, conferir], motivo, children }: Props) {
  useEffect(() => {
    const escuta = AppState.addEventListener('change', (agora) => {
      if (agora === 'active') void conferir();
    });
    return () => escuta.remove();
  }, [conferir]);

  if (!estado) return null;
  if (estado.granted) return children;

  const bloqueada = !estado.canAskAgain;

  return (
    <View style={{ gap: 12, padding: 24 }}>
      <Text>{motivo}</Text>
      {bloqueada && <Text>A permissão está desligada nas configurações do celular.</Text>}
      <Pressable role="button" onPress={() => void (bloqueada ? Linking.openSettings() : pedir())}>
        <Text>{bloqueada ? 'Abrir configurações' : 'Continuar'}</Text>
      </Pressable>
    </View>
  );
}
```

```tsx ler-retirada.tsx
import { CameraView, useCameraPermissions } from 'expo-camera';
import { ComPermissao } from '@/com-permissao';

export function LerRetirada() {
  return (
    <ComPermissao permissao={useCameraPermissions()} motivo="Com a câmera, você confirma a retirada sem digitar o código.">
      <CameraView style={{ flex: 1 }} />
    </ComPermissao>
  );
}
```

- A **frase sua vem antes** da janela do sistema. Quem não quer, sai aqui, e a sua única chance no iPhone continua guardada.
- O botão diz **“Continuar”**, e não “Permitir”. A Apple não aceita uma tela que imite a dela.
- O **`AppState`** confere de novo quando a pessoa volta das configurações. Sem isso, ela liga a permissão, volta e encontra a mesma tela.

## O sim com asterisco

Um `granted` pode vir pela metade:

- **Fotos:** a pessoa libera só **algumas**. O campo `accessPrivileges` vale `'limited'`.
- **Localização:** aproximada, com erro de quilômetros, em vez de precisa.
- **“Só desta vez”**, no Android: na próxima abertura, volta a perguntar.
- **Tempo sem uso:** o Android retira sozinho as permissões de um aplicativo esquecido.

Por isso, confira **a cada uso**. Nunca grave “já tem permissão” no aparelho.

> [!sim] Prefira o que não precisa pedir
>
> O seletor de fotos, o de contatos e o de documentos entregam **só o que a pessoa escolheu**, sem janela nenhuma.

> [!nao] Pedir três permissões na abertura
>
> A pessoa ainda não sabe o que o aplicativo faz. É o jeito mais rápido de ouvir três nãos.

> [!nao] Bloquear o aplicativo inteiro
>
> Negou a localização? Ofereça digitar o bairro. As lojas recusam quem trava por isso.

## O que o seu aplicativo declara

No Android, cada biblioteca acrescenta as permissões dela, e todas aparecem na página da loja. Às vezes vem uma de que você não precisa: o seletor de fotos traz a do **microfone**, por causa dos vídeos. Tire com `"microphonePermission": false` na configuração do plugin, ou liste em `android.blockedPermissions`.

> [!atencao] O seu celular já disse sim
>
> Você aceitou tudo no primeiro dia, e nunca mais viu a tela do “não”. Teste de propósito: negue uma vez, negue duas, libere pela metade, ligue e desligue nas configurações com o aplicativo aberto. No iPhone, desligar uma permissão **reinicia** o aplicativo, e isso é normal.
