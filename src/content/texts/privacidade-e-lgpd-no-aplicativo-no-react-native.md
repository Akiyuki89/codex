> [!definicao]
>
> A **LGPD**, a lei brasileira de proteção de dados, vale para qualquer informação que **identifique uma pessoa**: nome, telefone, localização, identificador do aparelho. Ela pede um **motivo** para cada dado, clareza, segurança e um caminho para a pessoa ver, corrigir e apagar.

> [!analogia] A ficha do dentista
>
> O dentista pergunta sobre **alergia a anestesia**, e você responde sem pensar: faz sentido. Se ele perguntar o seu salário, você estranha. Ele guarda a ficha **trancada**, não a deixa no balcão. Não mostra ao vizinho. E, se você mudar de dentista, pode pedir a sua ficha. Um aplicativo decente trata dados como esse consultório.

```animacao
ficha-rn
```

## A pergunta antes do código

Para cada dado, responda em uma linha:

| Dado | Para quê | Até quando | Precisa mesmo? |
| --- | --- | --- | --- |
| Telefone | Avisar que o pedido está pronto | 30 dias depois da compra | Sim |
| Localização | Mostrar feiras por perto | Não guardar | Só na hora, aproximada |
| Data de nascimento | “Pode ser útil” | Ninguém sabe | **Não colete** |

A última linha é a que mais evita problema. A lei chama isso de princípio da **necessidade**: o mínimo para o que você se propôs.

Alguns dados são **sensíveis** e têm regra mais dura: saúde, biometria, religião, opinião política, entre outros. Atenção ao cardápio: “sem glúten por doença celíaca” é dado de saúde.

## Nem tudo é consentimento

A lei lista **dez** motivos. Entregar a compra que a pessoa fez é cumprir um **contrato**: não precisa de caixinha. Mandar oferta e medir o uso para propaganda pede, em geral, **consentimento**. Qual motivo vale para cada caso é decisão de quem entende da lei. Este artigo ensina o código, e não substitui um advogado.

O consentimento tem de ser específico, e a lei dá a **você** o dever de provar que ele existiu. Por isso, guarde mais do que um `true`:

```ts src/privacidade/consentimento.ts
export type Finalidade = 'ofertas' | 'estatisticas';

export type Registro = {
  finalidade: Finalidade;
  aceitou: boolean;
  versaoDoTexto: string;
  quando: string;
};

export function registrar(
  historico: readonly Registro[],
  escolha: Omit<Registro, 'quando'>,
  agora = new Date(),
): Registro[] {
  return [...historico, { ...escolha, quando: agora.toISOString() }];
}

export function permite(
  historico: readonly Registro[],
  finalidade: Finalidade,
  versaoAtual: string,
): boolean {
  const ultimo = historico.findLast((r) => r.finalidade === finalidade);
  return ultimo !== undefined && ultimo.aceitou && ultimo.versaoDoTexto === versaoAtual;
}
```

- **Uma escolha por finalidade.** Autorização genérica é **nula**, diz a lei.
- **Sem registro, a resposta é não.** Nada começa ligado.
- **O texto mudou?** A versão deixa de bater, e a pergunta volta.
- **Desistir** é um registro novo, com `aceitou: false`. O histórico fica, como prova.

```tsx src/telas/privacidade.tsx
import { useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { permite, registrar, type Finalidade, type Registro } from '../privacidade/consentimento';

const VERSAO = '2026-12';
const OPCOES: { finalidade: Finalidade; texto: string }[] = [
  { finalidade: 'ofertas', texto: 'Receber ofertas das bancas que sigo' },
  { finalidade: 'estatisticas', texto: 'Enviar dados de uso para melhorar o aplicativo' },
];

export function Privacidade({ aoMudar }: { aoMudar: (historico: Registro[]) => void }) {
  const [historico, setHistorico] = useState<Registro[]>([]);

  return (
    <View>
      {OPCOES.map(({ finalidade, texto }) => (
        <View key={finalidade} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Text style={{ flex: 1 }}>{texto}</Text>
          <Switch
            accessibilityLabel={texto}
            value={permite(historico, finalidade, VERSAO)}
            onValueChange={(aceitou) => {
              const novo = registrar(historico, { finalidade, aceitou, versaoDoTexto: VERSAO });
              setHistorico(novo);
              aoMudar(novo);
            }}
          />
        </View>
      ))}
    </View>
  );
}
```

Desligar custa **o mesmo toque** que ligar. Na versão real, o histórico vai ao servidor, ligado à conta.

## Apagar a conta

As duas lojas exigem. Se dá para **criar** conta no aplicativo:

| | App Store | Google Play |
| --- | --- | --- |
| Apagar dentro do aplicativo | Obrigatório | Obrigatório |
| Endereço na web para pedir | Não exige | **Obrigatório** |
| Só desativar | Não basta | Não basta |

O pedido na web existe para quem já desinstalou. Diga antes o que **não** será apagado e por quê, como a nota fiscal que a lei manda guardar.

Apagar no servidor não limpa o aparelho. Limpe também o banco local, os arquivos e o [cofre](/conceitos/dados-sensiveis-com-securestore-no-react-native).

## O que você declara

- **Google Play**: o formulário “Segurança dos dados”.
- **App Store**: a ficha de privacidade do aplicativo.
- **iPhone, no projeto**: o *privacy manifest*, um arquivo que diz por que o código usa certas funções do sistema. No Expo, ele fica em `ios.privacyManifests`, no `app.json`.

Você responde também pelo que as **bibliotecas** coletam. Uma de relatório de erros pode mandar o modelo do aparelho e o endereço de rede. Leia a página de privacidade de cada uma antes de preencher.

Para seguir a pessoa em **outros** aplicativos e sites, o iPhone exige perguntar com uma janela do próprio sistema, antes de começar.

## Vazamentos discretos

| Onde | O que escapa |
| --- | --- |
| Registro de erro | Corpo do pedido, com nome e endereço |
| Notificação | “Seu exame está pronto”, na tela bloqueada |
| Endereço da tela | `/pedidos?email=…` nas estatísticas |
| Área de transferência | Documento copiado |

> [!sim] Peça na hora em que faz sentido
>
> “Podemos usar a sua localização?” na primeira abertura recebe um não. Depois do toque em “Feiras perto de mim”, recebe um sim, porque o motivo está na frente. Veja [permissões](/conceitos/permissoes-no-react-native).

> [!atencao] Houve um vazamento
>
> A lei manda comunicar a autoridade e as pessoas quando o caso pode causar risco ou dano relevante. Isso inclui dizer **quais dados** e o que foi feito. Quem não sabe o que coleta não consegue responder. A tabela do começo deste artigo é a primeira coisa que vão pedir.
