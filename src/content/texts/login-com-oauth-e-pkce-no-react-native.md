> [!definicao]
>
> **OAuth** é o acordo que permite entrar com a conta de outro serviço **sem entregar a senha** ao aplicativo. **PKCE**, que se lê “píxi”, é a parte que prova que quem pede os tokens é **o mesmo aplicativo** que começou o login.

> [!analogia] O bilhete rasgado ao meio
>
> Você deixa a mala no guarda-volumes. O funcionário precisa saber, depois, que é você. Então você **rasga um bilhete ao meio**, entrega uma metade e guarda a outra no bolso. Na volta, as metades têm de encaixar. Quem ouviu o número da mala no corredor não leva nada: falta a **outra metade**.

```animacao
bilhete-rasgado-rn
```

## O caminho

**Entrar sem ver a senha**

```fluxo
O aplicativo cria um segredo | code_verifier, guardado na memória
Abre o navegador com o embaralhado dele | code_challenge
A pessoa entra no site do serviço
O serviço volta ao aplicativo com um código
O aplicativo manda o código e o segredo
O serviço confere e entrega os tokens
```

O código volta por um [deep link](/conceitos/deep-links-e-links-universais-no-react-native). Outro aplicativo mal-intencionado poderia interceptar essa volta. Com o PKCE, o código sozinho **não vale nada**.

## As duas metades

```ts src/conta/pkce.ts
import * as Crypto from 'expo-crypto';

const paraUrl = (base64: string) =>
  base64.replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

export async function embaralhar(segredo: string): Promise<string> {
  const resumo = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, segredo, {
    encoding: Crypto.CryptoEncoding.BASE64,
  });
  return paraUrl(resumo);
}
```

O SHA-256 é uma via de mão única. Do segredo se chega ao embaralhado, e nunca o contrário. Testamos com o exemplo da norma, a RFC 7636, e o resultado bateu.

Você **não precisa escrever isso**. O `expo-auth-session` faz sozinho, e o trecho está aqui para você saber o que acontece.

## No aplicativo

```tsx src/conta/botao-entrar.tsx
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useEffect } from 'react';
import { Pressable, Text } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

const clientId = 'feirinha-app';
const redirectUri = AuthSession.makeRedirectUri({ scheme: 'feirinha', path: 'entrar' });

type Props = { aoEntrar: (tokens: AuthSession.TokenResponse) => void; aoFalhar: () => void };

export function BotaoEntrar({ aoEntrar, aoFalhar }: Props) {
  const servico = AuthSession.useAutoDiscovery('https://contas.exemplo.com.br');
  const [pedido, resposta, abrir] = AuthSession.useAuthRequest(
    { clientId, redirectUri, scopes: ['openid', 'profile', 'offline_access'] },
    servico,
  );

  useEffect(() => {
    if (resposta?.type === 'error') aoFalhar();
    if (resposta?.type !== 'success' || !pedido?.codeVerifier || !servico) return;

    AuthSession.exchangeCodeAsync(
      {
        clientId,
        redirectUri,
        code: resposta.params.code!,
        extraParams: { code_verifier: pedido.codeVerifier },
      },
      servico,
    ).then(aoEntrar, aoFalhar);
  }, [resposta]);

  return (
    <Pressable role="button" disabled={!pedido} onPress={() => abrir()}>
      <Text>Entrar com a minha conta</Text>
    </Pressable>
  );
}
```

- **`useAutoDiscovery`** lê do serviço os endereços de login e de troca.
- **`scopes`** é a lista do que você pede. Peça o mínimo. O `offline_access` é o que costuma trazer o token de renovação.
- **`resposta`** muda quando o navegador volta. Se a pessoa desistiu, o tipo é `cancel` ou `dismiss`. Isso não é erro: fique na tela.

O PKCE vem ligado. A biblioteca também confere o `state`, um número que evita misturar a resposta de um login com o pedido de outro.

## Por que no navegador

A norma para aplicativos, a RFC 8252, manda usar o navegador do sistema e não uma tela embutida (`WebView`). Três motivos:

- Em uma `WebView`, o aplicativo **poderia ler** a senha. A pessoa não tem como saber se lê.
- No navegador, ela confere o endereço e usa o gerenciador de senhas.
- Quem já entrou no navegador não digita de novo.

## O que não fazer

| Tentação | Por que não |
| --- | --- |
| Pedir usuário e senha do outro serviço em uma tela sua | A RFC 9700 proíbe esse formato de login |
| Pôr o `clientSecret` no aplicativo | Ele é extraído do pacote: veja [chaves no aplicativo](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-no-react-native) |
| Aceitar qualquer endereço de volta | Registre no serviço o endereço exato |

Há serviço que exige o `clientSecret` mesmo assim. Nesse caso, a troca do código é feita no **seu servidor**. O aplicativo manda o código para ele, e ele guarda o segredo.

## Testar

O Expo Go não serve: o endereço `feirinha://` é do seu aplicativo, e não dele. Use uma [build de desenvolvimento](/conceitos/expo-go-e-development-build). Conferimos os tipos e o cálculo do PKCE. O login completo pede um serviço com conta, e **não foi executado**.

Lembre também da regra 4.8 da App Store. Quem oferece entrar com conta de terceiros, como Google ou Facebook, precisa oferecer outra opção que colete só nome e e-mail e deixe esconder o e-mail. Há exceções, então leia a regra antes de publicar.

> [!sim] Saia de verdade
>
> Ao tocar em “Sair”, apague os tokens do aparelho **e** peça ao serviço que os cancele. Só apagar deixa a sessão viva do outro lado.

> [!atencao] Entrar não é ter permissão
>
> O login diz **quem** é a pessoa. O que ela **pode fazer** é o seu servidor que decide, a cada pedido.
