> [!definicao]
>
> Uma **tarefa em segundo plano** é um trecho de código que o sistema acorda para rodar, por pouco tempo, com o aplicativo **fora da tela**. Não é um relógio: é um **pedido**, atendido quando for bom para a bateria.

> [!analogia] A faxina com a casa vazia
>
> A faxineira do prédio limpa os escritórios quando **não há ninguém** e a luz está ligada. Você deixa o recado: “se puder, passe aqui de vez em quando”. Ela decide o dia. O tempo é curto, e, se alguém volta, ela **sai na hora**, no ponto em que estiver. Quem deixou a faxina pela metade precisa conseguir **continuar** depois. E quem tranca a sala por dentro não recebe ninguém.

```animacao
faxina-com-a-casa-vazia-rn
```

## O que acontece ao sair da tela

| Momento | O que o seu código pode |
| --- | --- |
| Na tela | Tudo |
| Acabou de sair | Poucos segundos para terminar algo |
| Congelado | Nada. Nem `setInterval`, nem WebSocket |
| Encerrado pelo sistema | Nada, até ser aberto ou acordado |

Muita gente se espanta com isto: o `setInterval` que sincronizava a cada minuto **para** quando a pessoa guarda o celular.

## Pedir a faxina

```bash
npx expo install expo-background-task expo-task-manager
```

O trabalho certo para isso é o [carteiro da fila](/conceitos/fila-de-acoes-pendentes-no-react-native): o que ficou por enviar sai sozinho, sem esperar a pessoa abrir.

```ts src/tarefa-da-fila.ts
import * as BackgroundTask from 'expo-background-task';
import { openDatabaseAsync } from 'expo-sqlite';
import * as TaskManager from 'expo-task-manager';
import { esvaziar } from '@/carteiro';
import { enviarAcao } from './enviar-acao';

const FILA = 'esvaziar-fila';

TaskManager.defineTask(FILA, async () => {
  try {
    const db = await openDatabaseAsync('feirinha.db');
    await esvaziar(db, enviarAcao);
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

export async function ligarTarefaDaFila() {
  if ((await BackgroundTask.getStatusAsync()) !== BackgroundTask.BackgroundTaskStatus.Available) return;
  if (await TaskManager.isTaskRegisteredAsync(FILA)) return;
  await BackgroundTask.registerTaskAsync(FILA, { minimumInterval: 60 });
}
```

```ts src/enviar-acao.ts
import type { Resultado } from '@/carteiro';
import type { Acao } from '@/fila';

export async function enviarAcao(acao: Acao): Promise<Resultado> {
  const resposta = await fetch('https://api.feirinha.app/acoes', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'idempotency-key': acao.chave },
    body: JSON.stringify({ tipo: acao.tipo, dados: JSON.parse(acao.dados) }),
    signal: AbortSignal.timeout(15_000),
  });
  if (resposta.ok) return 'aceita';
  if (resposta.status >= 500 || resposta.status === 401) return 'tentar-depois';
  return { recusada: `Erro ${resposta.status}` };
}
```

- **`defineTask` fica solto no arquivo**, fora de componente e de função. O sistema acorda o JavaScript **sem tela nenhuma**, e só o código solto roda.
- Por isso, **importe** o arquivo no layout da raiz: `import '@/tarefa-da-fila'`. Sem a importação, a tarefa chama, e ninguém atende.
- Não há `Context`, nem estado, nem login na memória. Abra o banco e leia o token do cofre ali mesmo.
- O **`minimumInterval: 60`** é o **mínimo**, em minutos. Menos que 15 não existe.

## Quando roda, de verdade

O Expo usa o **WorkManager** no Android e o **BGTaskScheduler** no iPhone. Os dois olham bateria, rede e o costume da pessoa. No iPhone, é comum rodar **de madrugada**, carregando, e em um aplicativo pouco usado pode passar dias sem rodar.

- Fechado pela pessoa, arrastando para cima no iPhone, **para** até ela abrir de novo.
- Alguns fabricantes de Android fazem o mesmo ao tirar da lista de recentes.
- Várias tarefas dividem **o mesmo** horário, e vale o intervalo da última registrada.

## Ser interrompido

O tempo pode acabar no meio. A fila aguenta isso por três motivos: cada ação sai **por inteiro**, só é apagada **depois** da confirmação, e tem uma **chave** que impede fazer duas vezes. Pense em toda tarefa assim: se cortarem agora, o que fica estragado?

> [!nao] Baixar o catálogo de 80 MB
>
> Não termina. Para arquivo grande, use a tarefa de transferência do sistema, com `createDownloadTask` e a sessão de segundo plano.

## Como testar

`BackgroundTask.triggerTaskWorkerForTestingAsync()` dispara na hora, só em desenvolvimento. O simulador do iPhone **não** tem o serviço: precisa de um aparelho.

Em produção, grave a data da última vez que rodou e mande junto dos seus números. É o único jeito de saber se ela roda na vida real.

## Talvez não seja uma tarefa

> [!sim] Precisa ser agora
>
> [Push](/conceitos/notificacoes-locais-e-push-no-react-native). O servidor sabe a hora certa.

> [!sim] Precisa ser em uma hora marcada
>
> Notificação local.

> [!sim] Precisa durar
>
> Música, rota e ligação têm serviços próprios, com aviso na tela.

> [!sim] Pode esperar a abertura
>
> Quase tudo. Sincronize quando a pessoa volta, com o `AppState`.

> [!atencao] Nunca prometa com base nela
>
> “Seus dados são salvos toda noite” é uma promessa que o sistema não deixa cumprir. Diga quando foi a **última vez** e ofereça um botão. A tarefa em segundo plano é um bônus: o aplicativo tem de estar certo se ela **nunca** rodar.
