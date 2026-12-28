> [!definicao]
>
> O **`expo-secure-store`** guarda textos curtos no **cofre do próprio aparelho**: o Keychain do iPhone e o Keystore do Android. O conteúdo fica cifrado, e outro aplicativo não o lê.

> [!analogia] O cofre do hotel
>
> No quarto há um cofre pequeno. Cabem o passaporte, o cartão e a chave do carro. A **mala** não cabe, e ninguém tenta. O que é grande e valioso vai para o depósito, trancado, e **a chave do depósito** fica no cofre. Se você muda de quarto, o cofre não vai junto. E convém conferir se o hóspede anterior não esqueceu algo dentro.

```animacao
cofre-do-hotel-rn
```

## O que vai no cofre

| Dado | Onde |
| --- | --- |
| Token que renova a sessão | Cofre |
| Chave que cifra outro arquivo | Cofre |
| Tema, última tela | [AsyncStorage](/conceitos/asyncstorage-e-mmkv-no-react-native) |
| Lista de pedidos | [SQLite](/conceitos/sqlite-no-expo) |
| Senha digitada pela pessoa | **Nenhum lugar.** Troque por um token |
| Chave secreta de um serviço seu | **Nenhum lugar.** [Fica no servidor](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-no-react-native) |

## Usar

```bash
npx expo install expo-secure-store
```

```ts src/cofre.ts
import * as SecureStore from 'expo-secure-store';

const CHAVE = 'renovacao';
const opcoes: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

export const guardar = (token: string) => SecureStore.setItemAsync(CHAVE, token, opcoes);

export async function ler() {
  try {
    return await SecureStore.getItemAsync(CHAVE, opcoes);
  } catch {
    await SecureStore.deleteItemAsync(CHAVE, opcoes);
    return null;
  }
}

export const apagar = () => SecureStore.deleteItemAsync(CHAVE, opcoes);
```

O **`keychainAccessible`** diz **quando** o iPhone abre o cofre:

- **`WHEN_UNLOCKED`**, o padrão: só com o aparelho desbloqueado. Uma [tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-no-react-native), à noite, não conseguiria ler.
- **`AFTER_FIRST_UNLOCK`**: depois do primeiro desbloqueio desde que ligou. Serve para sincronizar com a tela apagada.
- **`…THIS_DEVICE_ONLY`**: não vai para outro aparelho na cópia de segurança. Bom para sessão: celular novo, login novo.

O **`catch`** trata uma chave que não abre mais, como depois de uma restauração. Apagar e pedir o login é melhor do que travar.

## O hóspede anterior

No Android, desinstalar leva tudo. No iPhone, **não**: o Keychain costuma guardar o item, e quem reinstala meses depois encontra o token antigo. Pode ser outra pessoa, em um celular emprestado.

O AsyncStorage some com o aplicativo. Então ele serve de marca:

```ts src/primeira-abertura.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apagar } from '@/cofre';

export async function limparNaPrimeiraAbertura() {
  if ((await AsyncStorage.getItem('instalado')) !== null) return;
  await apagar();
  await AsyncStorage.setItem('instalado', '1');
}
```

Rode antes de ler a sessão. Sem marca e com token no cofre, é uma instalação nova.

## A mala não cabe

O cofre foi feito para textos curtos. Versões antigas do iOS recusavam acima de uns **2 KB**, e um token com muitos dados dentro passa disso. A documentação pede que você trate o erro ao gravar.

Para algo grande, como a ficha de um paciente, cifre o arquivo e guarde **a chave** no cofre:

```ts src/arquivo-cifrado.ts
import { AESEncryptionKey, AESSealedData, aesDecryptAsync, aesEncryptAsync } from 'expo-crypto';
import { File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';

const arquivo = () => new File(Paths.document, 'ficha.bin');

async function chaveDoArquivo() {
  const guardada = await SecureStore.getItemAsync('chave-da-ficha');
  if (guardada) return AESEncryptionKey.import(guardada, 'hex');

  const nova = await AESEncryptionKey.generate();
  await SecureStore.setItemAsync('chave-da-ficha', await nova.encoded('hex'));
  return nova;
}

export async function gravarFicha(ficha: object) {
  const texto = new TextEncoder().encode(JSON.stringify(ficha));
  const lacrado = await aesEncryptAsync(texto, await chaveDoArquivo());
  await arquivo().write(await lacrado.combined());
}

export async function lerFicha(): Promise<unknown> {
  if (!arquivo().exists) return null;
  const lacrado = AESSealedData.fromCombined(await arquivo().bytes());
  const texto = await aesDecryptAsync(lacrado, await chaveDoArquivo());
  return JSON.parse(new TextDecoder().decode(texto));
}
```

A chave é sorteada **no aparelho**, uma por instalação. Uma chave escrita no código seria a mesma para todos, e qualquer um a leria.

## Pedir o rosto para abrir

Com **`requireAuthentication: true`**, o sistema pede a digital ou o rosto a cada leitura. É mais forte do que perguntar antes e ler depois, porque quem segura a porta é o cofre. Um aviso: se a pessoa cadastra **outra digital**, o item fica ilegível para sempre. Tenha sempre o caminho do login comum. O assunto continua em [biometria](/conceitos/biometria-no-react-native).

> [!sim] Guarde o mínimo
>
> O que não está no aparelho não vaza dele.

> [!nao] `console.log(token)`
>
> O registro do aparelho e o relatório de falhas guardam o que você imprimiu.

> [!atencao] Cofre não é invencível
>
> Em um celular adulterado, com acesso total, um programa pode ler a memória **enquanto** o aplicativo usa o token. Por isso o token vence logo, e o servidor sabe cancelar um. O cofre protege contra o aparelho perdido e o aplicativo curioso, que são os casos comuns.
