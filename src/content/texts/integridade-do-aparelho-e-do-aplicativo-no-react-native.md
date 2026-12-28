> [!definicao]
>
> Verificar a **integridade** é o servidor perguntar ao **Google** ou à **Apple** se aquele pedido veio do seu aplicativo original, em um aparelho confiável. O atestado é assinado por eles, e quem confere é o **servidor**.

> [!analogia] O atestado médico
>
> O aluno faltou e traz um bilhete escrito **por ele mesmo**: “eu estava doente”. A escola não aceita. O atestado que vale vem assinado **pelo médico**, com a data daquele dia, e a secretaria pode ligar para a clínica. Quem chega sem atestado não é expulso: talvez tenha só esquecido em casa. Pedem que a mãe venha explicar.

```animacao
atestado-rn
```

## Por que não basta perguntar ao aplicativo

```ts nao-faca.ts
declare function aparelhoTemRoot(): boolean;

export const cabecalhos = { 'X-Aparelho-Seguro': String(!aparelhoTemRoot()) };
```

Quem controla o aparelho muda essa função para responder o que quiser. Nem precisa do aplicativo: basta mandar o pedido com o cabeçalho certo. A resposta tem de vir de alguém que o atacante **não** controla.

## O caminho

**Um atestado para um pedido**

```fluxo
O aplicativo monta o pedido
Calcula o resumo dele | hash
Pede ao sistema um atestado com esse resumo
Manda os dois ao servidor
O servidor confere com o Google ou a Apple
O servidor decide
```

## No aplicativo

O pacote `@expo/app-integrity` cobre os dois sistemas. No Android:

```ts src/seguranca/atestar.ts
import * as AppIntegrity from '@expo/app-integrity';
import * as Crypto from 'expo-crypto';

const PROJETO = '123456789012';
let preparado: Promise<void> | undefined;

export async function atestarNoAndroid(corpo: string): Promise<string> {
  preparado ??= AppIntegrity.prepareIntegrityTokenProviderAsync(PROJETO);
  await preparado;
  const resumo = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, corpo);
  try {
    return await AppIntegrity.requestIntegrityCheckAsync(resumo);
  } catch (erro) {
    preparado = undefined;
    throw erro;
  }
}
```

- **Preparar** demora mais e é feito uma vez.
- **Pedir** é rápido e leva o **resumo do pedido**. Assim, o atestado de “ver bancas” não serve para “resgatar cupom”.
- A preparação **vence**. Ao falhar, a função a descarta, para a próxima tentativa preparar de novo.

No iPhone, o desenho é outro: o aplicativo cria uma **chave** no chip de segurança, a Apple atesta essa chave uma vez, e depois ele assina cada pedido importante com ela. O servidor manda antes um número de uso único. A chave não sobrevive à reinstalação. E o App Attest não funciona no simulador: confira o `AppIntegrity.isSupported`.

## No servidor

```ts servidor/decidir.ts
export type Veredito = {
  requestDetails: { requestPackageName: string; requestHash: string; timestampMillis: string };
  appIntegrity: { appRecognitionVerdict: string };
  deviceIntegrity: { deviceRecognitionVerdict?: string[] };
};

export type Decisao = 'aceitar' | 'conferir' | 'recusar';

export function decidir(v: Veredito, resumoEsperado: string, agora = Date.now()): Decisao {
  const { requestPackageName, requestHash, timestampMillis } = v.requestDetails;
  const recente = agora - Number(timestampMillis) < 2 * 60_000;

  if (requestPackageName !== 'br.com.exemplo.feirinha') return 'recusar';
  if (requestHash !== resumoEsperado || !recente) return 'recusar';

  const original = v.appIntegrity.appRecognitionVerdict === 'PLAY_RECOGNIZED';
  const aparelho = v.deviceIntegrity.deviceRecognitionVerdict ?? [];
  return original && aparelho.includes('MEETS_DEVICE_INTEGRITY') ? 'aceitar' : 'conferir';
}
```

O servidor recebe o atestado cifrado, pede ao Google que o abra e olha três coisas:

| Pergunta | Campo |
| --- | --- |
| É para **este** pedido, e é recente? | `requestHash`, `timestampMillis` |
| É o aplicativo publicado por mim? | `appRecognitionVerdict` |
| O aparelho é confiável? | `deviceRecognitionVerdict` |

## Três respostas, não duas

Repare no `conferir`. Quem cai ali pode ser um robô. Também pode ser alguém com um sistema alternativo no celular, um aparelho sem os serviços do Google, ou a sua própria equipe com uma versão de teste.

| Decisão | O que fazer |
| --- | --- |
| Aceitar | Segue |
| Conferir | Pedir uma prova a mais: código por e-mail, limite menor |
| Recusar | Pedido repetido ou adulterado: negar |

Trancar o aplicativo inteiro na abertura expulsa gente honesta e não segura quem tem tempo.

## Quando usar

- Resgate de cupom, saldo, programa de pontos.
- Criação de conta, quando há robôs.
- Rotas que gastam dinheiro, como as de [chave no servidor](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-no-react-native).

Em leitura de catálogo, não compensa. O Google Play dá **10 mil pedidos por dia** de início; acima disso, é preciso pedir aumento.

Testamos a função de decisão. O atestado de verdade exige aplicativo na loja, projeto no Google Cloud e conta na Apple: **não foi executado**. Textos que citam **SafetyNet** são antigos: a Play Integrity ficou no lugar.

> [!sim] Observe antes de barrar
>
> Por duas semanas, só **registre** a decisão, sem mudar nada. Você descobre quantos clientes bons cairiam em “conferir” antes de incomodar o primeiro.

> [!atencao] Atestado não substitui regra
>
> Mesmo com tudo aprovado, a pessoa pode pedir o que não deve. O servidor continua conferindo dono, saldo e limite em **cada** pedido.
