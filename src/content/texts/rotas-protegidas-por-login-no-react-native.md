> [!definicao]
>
> Uma **rota protegida** é uma tela que só existe para quem **entrou** na conta. Sem login, tentar abri-la leva para a tela de entrada. Ao sair, ela some do histórico.

> [!analogia] A pulseira do parque aquático
>
> Na entrada, você ganha uma pulseira. Com ela, o toboágua abre. Sem ela, o monitor aponta para **a bilheteria**, educado. Se a pulseira arrebenta lá dentro, você sai da fila na hora. E o monitor não decide preço nem idade: ele só **olha a pulseira**. Quem confere documento é a bilheteria, e aqui ela é o servidor.

```animacao
pulseira-do-parque-rn
```

## Três estados, e não dois

Ao abrir, o aplicativo **ainda não sabe** se há alguém dentro: precisa ler o que ficou guardado. Tratar “não sei” como “não” faz a tela de login **piscar** a cada abertura.

```tsx src/sessao.tsx
import * as SecureStore from 'expo-secure-store';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

type Estado = { fase: 'conferindo' } | { fase: 'fora' } | { fase: 'dentro'; token: string };
type Sessao = { estado: Estado; entrar: (token: string) => Promise<void>; sair: () => Promise<void> };

const Contexto = createContext<Sessao | null>(null);
const CHAVE = 'sessao';

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>({ fase: 'conferindo' });

  useEffect(() => {
    SecureStore.getItemAsync(CHAVE)
      .then((token) => setEstado(token ? { fase: 'dentro', token } : { fase: 'fora' }))
      .catch(() => setEstado({ fase: 'fora' }));
  }, []);

  const entrar = async (token: string) => {
    await SecureStore.setItemAsync(CHAVE, token);
    setEstado({ fase: 'dentro', token });
  };

  const sair = async () => {
    await SecureStore.deleteItemAsync(CHAVE);
    setEstado({ fase: 'fora' });
  };

  return <Contexto value={{ estado, entrar, sair }}>{children}</Contexto>;
}

export function useSessao() {
  const sessao = use(Contexto);
  if (!sessao) throw new Error('useSessao precisa do SessaoProvider.');
  return sessao;
}
```

O **`catch`** cobre um caso real: a chave guardada não pode mais ser lida, depois de restaurar um celular novo. Melhor pedir o login do que travar na splash.

## As cercas

```tsx src/app/_layout.tsx
import { SplashScreen, Stack } from 'expo-router';
import { useEffect } from 'react';
import { SessaoProvider, useSessao } from '@/sessao';

SplashScreen.preventAutoHideAsync();

export default function Raiz() {
  return (
    <SessaoProvider>
      <Telas />
    </SessaoProvider>
  );
}

function Telas() {
  const { fase } = useSessao().estado;
  const conferindo = fase === 'conferindo';
  const dentro = fase === 'dentro';

  useEffect(() => {
    if (!conferindo) SplashScreen.hide();
  }, [conferindo]);

  if (conferindo) return null;

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Feira' }} />
      <Stack.Protected guard={dentro} redirectTo="entrar">
        <Stack.Screen name="pagamento" />
        <Stack.Screen name="pedidos" />
      </Stack.Protected>
      <Stack.Protected guard={!dentro}>
        <Stack.Screen name="entrar" options={{ presentation: 'modal', title: 'Entrar' }} />
      </Stack.Protected>
    </Stack>
  );
}
```

- **`guard`** é a cerca. Falso, as telas de dentro ficam inalcançáveis, também por link.
- **`redirectTo`** diz para onde mandar quem tenta. Existe desde o SDK 58; antes, a navegação não acontecia.
- A segunda cerca é ao contrário: quem já entrou não vê a tela de entrar.

Com isso, estes são os caminhos que conferimos:

| Ação | A pilha |
| --- | --- |
| Fora, abre `/pagamento` | início › **entrar** |
| Entra | início |
| Dentro, abre `/pedidos` | início › pedidos |
| Sai, estando em pedidos | início › **entrar** |

Ninguém escreveu “ao sair, mostre o login”. A tela de pedidos **deixou de existir**, e a pilha se ajustou. Também não há como voltar a ela com o botão. Sem o `redirectTo`, a pessoa cairia no início.

## Voltar para onde a pessoa ia

Ela tocou em “Fechar pedido”, entrou na conta e caiu no início. Irritante. Mande o destino junto:

```tsx src/app/entrar.tsx
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { useSessao } from '@/sessao';

export default function Entrar() {
  const { depois } = useLocalSearchParams<{ depois?: string }>();
  const { entrar } = useSessao();
  const router = useRouter();

  const aoEntrar = async () => {
    await entrar('token-do-servidor');
    if (depois === '/pagamento' || depois === '/pedidos') router.navigate(depois);
  };

  return (
    <Pressable role="button" onPress={aoEntrar}>
      <Text>Entrar</Text>
    </Pressable>
  );
}
```

Quem chama é o botão: `router.push({ pathname: '/entrar', params: { depois: '/pagamento' } })`.

- É **`navigate`**, e não `replace`. A tela de entrar já saiu da pilha sozinha; um `replace` tiraria o início, e o voltar fecharia o aplicativo.
- O `if` aceita só **destinos conhecidos**. Um endereço livre ali, vindo de um link, manda a pessoa para onde o golpista quiser.

> [!sim] Peça o login na hora de pagar
>
> Quem acabou de instalar quer ver a feira. Uma tela de cadastro na abertura perde gente antes do primeiro morango.

> [!nao] Esconder o botão e achar que protegeu
>
> O código do aplicativo está no celular da pessoa, e o endereço do servidor também. **Toda** resposta com dado pessoal precisa conferir o token [no servidor](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-no-react-native).

> [!atencao] O token vence no meio do uso
>
> O servidor responde 401, e a tela mostra um erro sem saída. Trate isso em um lugar só, o [cliente de API](/conceitos/cliente-de-api-com-tipos-no-react-native): tente [renovar](/conceitos/guardar-e-renovar-tokens-no-react-native) uma vez e, se não der, chame `sair()`. As cercas fazem o resto.
