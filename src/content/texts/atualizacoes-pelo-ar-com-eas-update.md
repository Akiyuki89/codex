> [!definicao]
>
> Uma **atualização pelo ar** (*over the air*, OTA) entrega um JavaScript novo direto do seu servidor para o aplicativo já instalado. O **EAS Update** é o serviço da Expo que guarda e entrega; a biblioteca `expo-updates`, dentro do aplicativo, busca e troca.

> [!analogia] Cartaz novo na mesma moldura
>
> Na parede do cinema há uma **moldura** de ferro, parafusada, com vidro e luz. Toda semana um funcionário abre o vidro e troca o papel. Leva um minuto e não precisa de pedreiro. Mas o papel tem de ser **do tamanho** da moldura. Um cartaz maior não entra, por mais bonito que seja: para ele, só trocando a moldura inteira.

```animacao
moldura-rn
```

## A moldura e o papel

| Vai pelo ar | Precisa de pacote novo |
| --- | --- |
| Telas, textos, cores, regras em JavaScript | Biblioteca com código nativo |
| Imagens e fontes importadas no código | Permissão nova |
| Biblioteca só de JavaScript | Ícone, nome e tela de abertura |
| | Versão do Expo ou do React Native |

## Como a atualização acha o aplicativo

Três coisas precisam bater:

- **Plataforma**: Android com Android.
- **Canal** (*channel*): o nome gravado no pacote pelo perfil do `eas.json`, como `production`.
- **Versão de execução** (*runtime version*): o tamanho da moldura.

A versão de execução é o que evita o desastre. Imagine publicar uma tela que usa a câmera para quem tem um pacote **sem** a câmera. O aplicativo chamaria um código que não existe ali. Com a versão certa, ele nem baixa.

```json app.json (trecho)
{
  "expo": {
    "version": "1.4.0",
    "runtimeVersion": { "policy": "appVersion" },
    "updates": {
      "url": "https://u.expo.dev/ID-DO-PROJETO",
      "checkAutomatically": "ON_LOAD",
      "fallbackToCacheTimeout": 0
    }
  }
}
```

| Política | A versão de execução é | Cuidado |
| --- | --- | --- |
| `appVersion` | A `version` do aplicativo | Você precisa subir a `version` sempre que mexer na parte nativa |
| `fingerprint` | Um resumo calculado da parte nativa | Pede pacote novo com mais frequência |

Em dezembro de 2026, a documentação ainda recomenda a `appVersion` e chama a outra de experimental. O arquivo de cima é escrito pelo comando `eas update:configure`.

Um tropeço da `appVersion`: você sobe a versão para `1.5.0` e publica pelo ar. Ninguém recebe. Os celulares têm a `1.4.0`, e a atualização foi endereçada a uma versão que **não está em nenhum aparelho**. Subiu a `version`, mande um pacote.

## Publicar

```bash
eas update --channel preview --environment preview --message "Corrige o total com desconto"
eas update --channel production --environment production --rollout-percentage 10 --message "Corrige o total com desconto"
eas update:edit --rollout-percentage 100
```

Primeiro para a equipe, depois para 10% do público, depois para todos. O `--environment` é obrigatório desde o SDK 55. Ele escolhe as variáveis guardadas na Expo. O `APP_ENV` do nosso [`app.config.ts`](/conceitos/ambientes-desenvolvimento-homologacao-e-producao-no-react-native) precisa estar lá, porque o `env` do perfil de montagem não vale aqui.

Os comandos pedem conta. Conferimos as opções com `--help` e não publicamos nada.

## Quanto viaja

O `eas update` roda o mesmo empacotamento do `expo export`. Exportamos o aplicativo mínimo, trocamos “da feira” por “da sua feira” em uma tela e exportamos de novo:

| | Tamanho |
| --- | --- |
| Pacote de JavaScript inteiro | 2.804.759 bytes |
| O mesmo, comprimido | 1.233.077 bytes |
| Só a diferença, com o algoritmo `bsdiff` | 2.969 bytes |

Os 27 arquivos de imagem e fonte não mudaram, e o celular não baixa de novo o que já tem. A partir do SDK 56, a Expo manda a diferença quando compensa. Medimos os arquivos no computador, com o mesmo algoritmo que a Expo cita. O serviço dela pode chegar a outro número.

## Quando a pessoa vê

**A regra padrão**

```fluxo
> Primeira abertura | Roda o que já tem e baixa o novo em segundo plano
> Segunda abertura | Roda o novo
```

O aplicativo nunca espera a rede para abrir. O preço é a demora: quem deixa o aplicativo aberto o dia todo fica na versão velha. Dá para avisar:

```tsx src/atualizacao/aviso-de-novidade.tsx
import * as Updates from 'expo-updates';
import { Pressable, Text } from 'react-native';

export function AvisoDeNovidade({ ocupado }: { ocupado: boolean }) {
  const { isUpdatePending } = Updates.useUpdates();
  if (!isUpdatePending || ocupado) return null;
  return (
    <Pressable accessibilityRole="button" onPress={() => void Updates.reloadAsync()}>
      <Text>Há uma versão nova. Toque para usar agora.</Text>
    </Pressable>
  );
}
```

```tsx src/atualizacao/aviso-de-novidade.test.tsx
import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Updates from 'expo-updates';
import { AvisoDeNovidade } from './aviso-de-novidade';

jest.mock('expo-updates', () => ({ useUpdates: jest.fn(), reloadAsync: jest.fn() }));

const pronta = (isUpdatePending: boolean) =>
  jest.mocked(Updates.useUpdates).mockReturnValue({ isUpdatePending } as ReturnType<typeof Updates.useUpdates>);

test('oferece a troca quando o download terminou', async () => {
  pronta(true);
  await render(<AvisoDeNovidade ocupado={false} />);
  await fireEvent.press(screen.getByRole('button'));
  expect(Updates.reloadAsync).toHaveBeenCalledTimes(1);
});

test('não interrompe quem está fechando a encomenda', async () => {
  pronta(true);
  await render(<AvisoDeNovidade ocupado />);
  expect(screen.queryByRole('button')).toBeNull();
});
```

O `reloadAsync` recomeça o JavaScript, e tudo que estava só na memória se perde. Por isso o `ocupado`.

## Se saiu ruim

```bash
eas update:rollback
```

Ele publica de novo a anterior ou manda voltar ao que veio dentro do pacote. Se a versão estava em 10%, use `eas update:revert-update-rollout`.

Há também uma rede de proteção dentro do aplicativo. Se a atualização quebra **antes** de desenhar a primeira tela, a `expo-updates` marca como falha e volta para a última que funcionou. Se quebra **depois**, ela não volta sozinha, porque o código novo já pode ter mexido no banco. A documentação avisa: é o último recurso, e não um plano.

## O que as lojas permitem

Lido em 28/12/2026. A regra 2.5.2 da Apple proíbe baixar código que **traga ou mude funções** do aplicativo. A do Google proíbe se atualizar por fora da loja, mas abre exceção para código interpretado, como o JavaScript, desde que ele não sirva para burlar as políticas.

Na prática: corrigir um cálculo, trocar um texto e ajustar uma tela, sim. Transformar a Feirinha em outro aplicativo, não.

> [!sim] Mande o mapa junto
>
> Cada atualização tem um JavaScript próprio. Envie o [mapa de código](/conceitos/relatorio-de-falhas-em-producao-no-react-native) dela na mesma hora, ou as falhas chegam ilegíveis.

> [!nao] Publicar direto do computador de alguém
>
> O arquivo que ficou aberto, sem salvar no Git, vai para todo mundo. Publique pela [automação](/conceitos/ci-cd-para-react-native), a partir da linha principal.

> [!atencao] O público fica espalhado
>
> No mesmo dia há gente na versão da loja, na atualização de ontem e na de hoje. O servidor precisa atender a todos.
