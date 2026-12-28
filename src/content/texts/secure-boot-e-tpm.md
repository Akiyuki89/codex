> [!definicao]
>
> O **Secure Boot** é uma regra da placa: na hora de ligar, só roda programa **assinado** por quem ela confia. O **TPM** é um chip, ou uma área do processador, que guarda chaves e anota como foi a partida. O primeiro **barra**. O segundo **lembra** e guarda o segredo.

> [!analogia] A corrida de revezamento
>
> No revezamento, cada corredor só entrega o bastão a quem ele **reconhece**: olha o uniforme e o número. Se aparece um estranho na pista, o bastão não anda, e a corrida para ali. Ao lado, um **juiz** com uma prancheta anota quem passou por onde. O prêmio está em um cofre, e só o juiz abre. Se a prancheta mostra uma troca esquisita, o cofre continua fechado.

```animacao
revezamento-do-bastao-cy
```

## O problema: quem chega antes

Antes do Windows ou do Linux, rodam vários programas pequenos: o da placa, o que escolhe o sistema, o que carrega o kernel. Se um deles for trocado, ele liga **antes** de qualquer defesa. Pode então mentir para tudo o que vier depois. Programas assim se chamam *bootkits*, e reinstalar o antivírus não resolve.

## A corrente da confiança

```fluxo
A placa confere a assinatura do carregador do sistema
O carregador confere o kernel
O kernel confere os drivers
O antivírus sobe cedo e olha o resto
```

Cada elo confere o **seguinte**. A placa guarda quatro listas para isso:

| Lista | O que guarda |
| --- | --- |
| `PK` | A chave do fabricante da placa, a dona de tudo |
| `KEK` | Quem pode atualizar as listas abaixo |
| `DB` | Quem é aceito |
| `DBX` | Quem **foi** aceito e não é mais, porque se descobriu um defeito |

A última lista cresce com o tempo. Ela chega por atualização do sistema, e é mais um motivo para não adiá-las.

## O TPM: memória e cofre

Durante a partida, cada peça é **medida**: calcula-se uma impressão digital dela, que vai para o TPM. Ninguém consegue escrever o valor que quiser: só dá para somar medidas. No fim, o TPM tem um resumo de tudo o que rodou.

Aí entra o cofre. A chave da [criptografia de disco](/conceitos/criptografia-de-disco) pode ficar presa a esse resumo: “só entregue se a partida foi **igual** à de sempre”. Trocaram o carregador? O resumo muda, o TPM não entrega, e o sistema pede a chave de recuperação.

## Conferir na sua máquina

```text PowerShell, como administrador
Confirm-SecureBootUEFI        # True quer dizer ligado
Get-Tpm | Select-Object TpmPresent, TpmReady
```

```bash
mokutil --sb-state            # Linux: SecureBoot enabled
ls /sys/class/tpm             # tpm0 aparece se há um TPM
```

O Windows 11 pede TPM 2.0 e uma placa **capaz** de Secure Boot. Capaz não quer dizer ligado: vale conferir.

## O vencimento de 2026

A placa confia em certificados que a Microsoft emitiu em **2011**. Eles começaram a vencer em **junho de 2026**, e há substitutos de 2023. O que acontece com quem não recebeu os novos, segundo a Microsoft:

- O computador **continua ligando**, e as atualizações comuns continuam chegando.
- Ele deixa de receber **novas proteções da partida**: o carregador atualizado e as listas de revogação.

A maioria dos computadores recebe a troca sozinha, pelo Windows Update. Máquinas sem internet, servidores antigos e placas fora de linha merecem uma conferência. Às vezes é preciso atualizar a própria placa, no site do fabricante.

## E no Linux?

Ubuntu, Fedora, Debian e outros funcionam com o Secure Boot ligado. O carregador deles tem uma assinatura aceita pela placa. O atrito comum é um **driver compilado na sua máquina**, como o de algumas placas de vídeo: ele precisa ser assinado com uma chave sua, que você cadastra uma vez. O instalador costuma guiar.

> [!nao] Desligar o Secure Boot para resolver um driver
>
> O computador passa a aceitar qualquer coisa na partida, e quase ninguém se lembra de religar. Assine o driver, ou use a versão que a distribuição já entrega assinada.

> [!atencao] Suspenda antes de mexer na placa
>
> Vai atualizar o programa da placa? No Windows, **suspenda** o BitLocker antes, para uma reinicialização. A medida vai mudar, e sem isso o TPM vai achar, com razão, que algo está diferente. E tenha a chave de recuperação à mão.
