> [!definicao]
>
> No HTTPS, o celular confia em qualquer certificado assinado por uma das **autoridades** que o sistema conhece. O **certificate pinning** aperta isso: o aplicativo só aceita o servidor que apresentar **uma chave que ele já traz anotada**.

> [!analogia] A voz conhecida
>
> Alguém liga dizendo ser do banco e mostra um crachá bonito. Você confia em crachá? Quase sempre, sim. Mas quando é a **sua mãe**, você não pede crachá: reconhece a **voz**. Funciona muito bem, até o dia em que ela fica rouca. Aí você desliga na cara da própria mãe. Por isso, combine antes uma segunda forma de reconhecer.

```animacao
voz-conhecida-rn
```

## Você precisa?

A própria documentação do Android **desaconselha** para a maioria dos aplicativos. Uma troca de certificado no servidor pode deixar o aplicativo sem conexão até a pessoa atualizar.

```ramos
Decidir
Dados que o aplicativo troca
├── Catálogo, notícias, compras comuns: HTTPS basta
├── Banco, saúde, governo: pense a sério
└── Você não controla a troca do certificado: não use
```

O que ele evita: uma autoridade enganada, ou um certificado instalado no aparelho para espionar a pessoa **sem ela saber**.

O que ele **não** evita: o dono do aparelho, de propósito, mexer no aplicativo para ver o tráfego. Pinning protege o usuário. Não protege as suas [chaves](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-no-react-native).

## Fixar a chave, não o certificado

O certificado tem prazo, e o prazo está encurtando. As autoridades combinaram baixar o máximo de 398 dias para **47 até março de 2029**. Se você fixar o certificado, o aplicativo para a cada renovação.

A **chave pública** pode continuar a mesma. Fizemos o teste com o `openssl`:

| | Impressão do certificado | Código da chave (pin) |
| --- | --- | --- |
| Certificado original | `69:D4:6A…` | `qr4XZJpq…` |
| Renovado, com a mesma chave | `13:D1:0F…` | `qr4XZJpq…` |
| Emitido com outra chave | outra | `wjH861nR…` |

Muitas ferramentas de renovação **criam uma chave nova** a cada vez. Confira a sua antes de começar, ou o pinning vai quebrar na primeira renovação.

Para obter o código da chave de um certificado:

```bash
openssl x509 -in certificado.pem -pubkey -noout \
  | openssl pkey -pubin -outform der \
  | openssl dgst -sha256 -binary \
  | openssl base64
```

## No aplicativo

```ts src/rede/fixar-chaves.ts
import {
  addSslPinningErrorListener,
  initializeSslPinning,
  isSslPinningAvailable,
} from 'react-native-ssl-public-key-pinning';

export async function fixarChaves(avisar: (servidor: string) => void): Promise<void> {
  if (!isSslPinningAvailable()) return;

  await initializeSslPinning({
    'api.exemplo.com.br': {
      includeSubdomains: true,
      publicKeyHashes: [
        'qr4XZJpqbPZO3LkNJQYZyoQd9OuLLVBPSgsSiwgfI/8=',
        'wjH861nRPoWn1MQ+55UsCyOC5JV1Ao0cY/vC5EfXtj8=',
      ],
      expirationDate: '2027-12-01',
    },
  });

  addSslPinningErrorListener((erro) => avisar(erro.serverHostname));
}
```

- **O primeiro** é a chave em uso.
- **O segundo** é a **reserva**: uma chave já criada, guardada fora do servidor, e que ainda não está em uso. A biblioteca exige duas no iPhone.
- **`expirationDate`** desliga o pinning naquela data. Salva quem nunca atualiza. Mas a documentação do Android lembra que um atacante também pode se aproveitar do prazo vencido.

Chame antes do primeiro pedido de rede. A biblioteca tem código nativo, então não funciona no Expo Go: ali, o `isSslPinningAvailable` devolve `false`.

> [!nao] Confiar que todo pedido passa por ali
>
> A biblioteca age sobre a rede comum do React Native. Um módulo nativo com rede própria fica de fora. **Teste cada caminho**, um por um, com uma chave errada de propósito: o pedido tem de falhar.

## Só no Android, sem biblioteca

O sistema aceita um arquivo de configuração:

```text res/xml/network_security_config.xml
<network-security-config>
  <domain-config>
    <domain includeSubdomains="true">api.exemplo.com.br</domain>
    <pin-set expiration="2027-12-01">
      <pin digest="SHA-256">qr4XZJpqbPZO3LkNJQYZyoQd9OuLLVBPSgsSiwgfI/8=</pin>
      <pin digest="SHA-256">wjH861nRPoWn1MQ+55UsCyOC5JV1Ao0cY/vC5EfXtj8=</pin>
    </pin-set>
  </domain-config>
</network-security-config>
```

Em um projeto Expo, ele entra por um [config plugin](/conceitos/config-plugins-e-prebuild-no-react-native).

## O plano de troca

**Trocar a chave sem derrubar ninguém**

```fluxo
Publique o aplicativo com a atual e a reserva
Espere a maioria atualizar
Passe o servidor para a reserva
Crie outra reserva
Publique de novo
```

Conferimos os tipos e geramos os códigos. A recusa de verdade só aparece em um aparelho, e **não foi testada** aqui.

> [!sim] Aviso antes de bloqueio
>
> Ligue o aviso de erro a um painel e publique para poucas pessoas primeiro. Se começar a chover aviso, você descobre com 1% dos usuários, e não com todos.

> [!atencao] A atualização pela rede também passa pela rede
>
> Com o pinning errado, o aplicativo não consegue nem **baixar o conserto**, se ele vier do mesmo servidor. Sobra a loja, que pode levar dias. Este é o recurso que mais castiga quem não ensaiou a troca.
