> [!definicao]
>
> No celular, cada aplicativo tem **uma pasta fechada**, só dele. O **`expo-file-system`** lê e grava ali. Para um arquivo sair, a pessoa o **compartilha**. Para entrar, ela o **escolhe**.

> [!analogia] O armário do vestiário
>
> Na academia, cada um tem o **seu armário**. Você não abre o do vizinho, nem ele o seu. Dentro do seu há duas prateleiras: a de cima, para o que **fica**, e a de baixo, que o funcionário **esvazia** quando falta espaço. Para dar algo a alguém, você entrega **em mãos**, na porta. E, se a academia troca os armários de lugar, o seu número muda, e as coisas continuam dentro.

```animacao
armario-do-vestiario-rn
```

## As duas prateleiras

| | `Paths.document` | `Paths.cache` |
| --- | --- | --- |
| Quem apaga | Só você, ou a desinstalação | O sistema, sem avisar |
| Entra na cópia de segurança | Sim | Não |
| Para | Recibo, foto na fila de envio, ingresso | O que dá para baixar de novo |

Na dúvida, pergunte: “se isto sumir agora, a pessoa perde algo?”.

## Ler e gravar

```ts src/rascunhos.ts
import { Directory, File, Paths } from 'expo-file-system';

const pasta = () => {
  const alvo = new Directory(Paths.document, 'fotos-na-fila');
  if (!alvo.exists) alvo.create({ intermediates: true });
  return alvo;
};

export async function guardarFoto(uriTemporaria: string, nome: string) {
  const origem = new File(uriTemporaria);
  const destino = new File(pasta(), nome);
  if (destino.exists) destino.delete();
  await origem.copy(destino);
  return destino.name;
}

export const abrirFoto = (nome: string) => new File(pasta(), nome);

export function ocupado() {
  return pasta()
    .list()
    .reduce((soma, item) => soma + (item instanceof File ? item.size : 0), 0);
}
```

Um `File` é um **endereço**, e não o conteúdo. Criar o objeto não cria nada no disco. Quem faz isso é o `write`, o `create` e o `copy`.

Esta é a foto da [câmera](/conceitos/camera-e-galeria-no-react-native) saindo da pasta temporária para uma que fica.

> [!nao] `readAsStringAsync`, `writeAsStringAsync`
>
> São da versão antiga. Hoje **dão erro** se importadas de `expo-file-system`. O jeito atual é `File` e `Directory`; quem precisa do antigo importa de `expo-file-system/legacy`.

## Baixar e enviar

```ts src/transferir.ts
import { File, Paths, UploadType } from 'expo-file-system';

export async function baixarRecibo(endereco: string, pedido: string) {
  const destino = new File(Paths.cache, `recibo-${pedido}.pdf`);
  if (destino.exists) return destino;
  return File.downloadFileAsync(endereco, destino);
}

export async function enviarVideo(uri: string, endereco: string, aoAndar: (parte: number) => void, sinal: AbortSignal) {
  const resposta = await new File(uri).upload(endereco, {
    uploadType: UploadType.MULTIPART,
    fieldName: 'video',
    onProgress: ({ bytesSent, totalBytes }) => aoAndar(bytesSent / totalBytes),
    signal: sinal,
  });
  if (resposta.status >= 400) throw new Error(`O servidor respondeu ${resposta.status}`);
}
```

Esses dois vão **direto do disco para a rede**, sem passar pelo JavaScript. Um vídeo de 200 MB lido com `await arquivo.bytes()` derrubaria o aplicativo por falta de memória.

O **`onProgress`** alimenta a barra. Para uma foto pequena, o [`fetch` com FormData](/conceitos/fetch-no-celular-no-react-native) basta.

## Entregar em mãos

```tsx compartilhar-recibo.tsx
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert, Pressable, Text } from 'react-native';
import { baixarRecibo } from '@/transferir';

export function CompartilharRecibo({ pedido, endereco }: { pedido: string; endereco: string }) {
  const [ocupado, setOcupado] = useState(false);

  const compartilhar = async () => {
    setOcupado(true);
    try {
      const recibo = await baixarRecibo(endereco, pedido);
      await Sharing.shareAsync(recibo.uri, { mimeType: 'application/pdf', dialogTitle: 'Enviar recibo' });
    } catch {
      Alert.alert('Não deu', 'Não conseguimos preparar o recibo.');
    } finally {
      setOcupado(false);
    }
  };

  return (
    <Pressable role="button" disabled={ocupado} onPress={compartilhar}>
      <Text>{ocupado ? 'Preparando…' : 'Compartilhar recibo'}</Text>
    </Pressable>
  );
}
```

Abre-se a folha do sistema, com WhatsApp, e-mail e “Salvar em Arquivos”. Você não sabe o que a pessoa escolheu, e não precisa. O **`mimeType`** é o tipo do arquivo: sem ele, o Android pode não oferecer os aplicativos certos.

Para compartilhar só um **texto** ou um link, não é preciso arquivo: `Share.share({ message })`, do próprio `react-native`.

Para **receber**, o `File.pickFileAsync()` abre o seletor de documentos, sem [permissão](/conceitos/permissoes-no-react-native).

## O nome, e não o endereço

O endereço completo tem este formato no iPhone, com um código no meio:

```text O caminho de um arquivo
file:///var/mobile/Containers/Data/Application/8F2A…/Documents/fotos-na-fila/7.jpg
```

Esse código **muda** quando o aplicativo é atualizado. Os arquivos continuam, e o endereço guardado no banco passa a apontar para o nada. Por isso o `guardarFoto` devolve `7.jpg`, e o `abrirFoto` monta o resto na hora.

> [!sim] Limpe o que já foi enviado
>
> A foto que o servidor confirmou pode ser apagada. Senão, em um ano, o aplicativo ocupa 3 GB e é o primeiro da lista quando o celular enche.

> [!sim] Confira o espaço antes de um arquivo grande
>
> `Paths.availableDiskSpace` diz quanto há.

> [!atencao] A cópia de segurança cheia
>
> Tudo o que está em `document` vai para a cópia do iCloud. A Apple recusa aplicativo que põe ali centenas de megabytes que poderiam ser **baixados de novo**. O catálogo de vídeos vai em `cache`. O que a pessoa **criou** vai em `document`.
