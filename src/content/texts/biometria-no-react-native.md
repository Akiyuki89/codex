> [!definicao]
>
> A **biometria** confere se quem segura o celular é alguém **cadastrado nele**, pelo rosto ou pela digital. Quem compara é o sistema, em uma parte isolada do aparelho. O aplicativo recebe **só a resposta**.

> [!analogia] O porteiro que reconhece o rosto
>
> O porteiro do seu prédio conhece você. Chega, ele acena, a porta abre. Ele não fotografa ninguém nem conta aos moradores como é o seu rosto: só diz **“pode subir”**. Mas ele conhece **o morador**, e não o **banco**. Para o gerente do banco, um aceno do porteiro não vale nada. E no dia em que você chega de gesso no rosto, ele aceita a **chave**.

```animacao
porteiro-que-reconhece-rn
```

## O que ela prova

| Pergunta | A biometria responde? |
| --- | --- |
| É alguém cadastrado neste celular? | Sim |
| É a dona da conta? | Não. Pode ser o filho, que também tem a digital cadastrada |
| O servidor pode confiar? | Não. Um “sim” vindo do aplicativo é só um texto |

Por isso ela **não substitui** o login. Ela destranca uma sessão que já existe.

## Perguntar

```bash
npx expo install expo-local-authentication
```

```ts src/confirmar.ts
import * as LocalAuthentication from 'expo-local-authentication';

export type Resposta = 'confirmado' | 'desistiu' | 'sem-biometria' | 'bloqueado' | 'falhou';

export async function confirmar(motivo: string): Promise<Resposta> {
  const nivel = await LocalAuthentication.getEnrolledLevelAsync();
  if (nivel === LocalAuthentication.SecurityLevel.NONE) return 'sem-biometria';

  const resultado = await LocalAuthentication.authenticateAsync({
    promptMessage: motivo,
    cancelLabel: 'Agora não',
  });
  if (resultado.success) return 'confirmado';

  switch (resultado.error) {
    case 'user_cancel':
    case 'system_cancel':
    case 'app_cancel':
      return 'desistiu';
    case 'lockout':
      return 'bloqueado';
    case 'not_enrolled':
    case 'not_available':
    case 'passcode_not_set':
      return 'sem-biometria';
    default:
      return 'falhou';
  }
}
```

- **`promptMessage`** aparece na janela. Diga o que ela libera: “Ver os seus pedidos”.
- Se o rosto falha, o sistema oferece a **senha do aparelho**. Isso vem ligado, e é bom: dedo molhado, óculos escuros, curativo.
- **`system_cancel`** não é culpa da pessoa. Chegou uma ligação, e a janela fechou. Não mostre erro.

O Face ID pede uma frase no `app.json`, na opção `faceIDPermission` do plugin. Sem ela, o iPhone cai direto na senha. No Expo Go, o Face ID não funciona.

## Um `if` não é uma fechadura

```ts so-parece.ts
if ((await confirmar('Ver o saldo')) === 'confirmado') mostrarSaldo(await lerToken());
```

O token está no aparelho **antes** da pergunta. Em um celular adulterado, alguém pula o `if` e lê. Serve para afastar um curioso, e não um ataque.

Para valer, o segredo precisa estar atrás da porta. O [SecureStore](/conceitos/dados-sensiveis-com-securestore-no-react-native) faz o cofre só abrir com o rosto:

```ts src/token-trancado.ts
import * as SecureStore from 'expo-secure-store';

const NOME = 'token-trancado';
const opcoes = { requireAuthentication: true, authenticationPrompt: 'Entrar na Feirinha' };

export async function trancar(token: string) {
  if (!SecureStore.canUseBiometricAuthentication()) return false;
  await SecureStore.setItemAsync(NOME, token, opcoes);
  return true;
}

export async function destrancar() {
  try {
    return await SecureStore.getItemAsync(NOME, opcoes);
  } catch {
    return null;
  }
}
```

Agora não há `if` para pular: sem o rosto, o **sistema** não entrega o texto.

Se a pessoa cadastra **outra digital**, esse item fica ilegível para sempre. É de propósito: alguém pode ter cadastrado a dele. O `null` aqui significa “faça o login de novo”.

## Onde pedir

> [!sim] Ao voltar depois de alguns minutos
>
> Bom para banco e saúde. Conte o tempo com o [AppState](/conceitos/hooks-proprios-no-react-native).

> [!sim] Antes de uma ação forte
>
> Pagar, mostrar um documento, trocar a senha.

> [!nao] A cada abertura de um aplicativo de receitas
>
> Cansa e não protege nada.

> [!nao] Ligar sem perguntar
>
> Ofereça: “Quer entrar com o rosto da próxima vez?”. E deixe o desligar fácil de achar.

E o servidor? Para que ele **confie**, o aparelho precisa assinar um desafio com uma chave que nunca sai dele. É o que fazem as **passkeys**, que usam a mesma tela do rosto. Esse “sim” vale na outra ponta.

> [!atencao] O celular que não tem
>
> Há aparelho sem leitor, pessoa sem digital legível e quem prefere não cadastrar. Se a biometria é o **único** caminho, essas pessoas ficam do lado de fora. Teste o fluxo inteiro em um celular sem nada cadastrado, nem senha de tela.
