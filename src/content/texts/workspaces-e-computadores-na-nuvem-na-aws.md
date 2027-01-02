> [!definicao]
>
> Um **computador na nuvem** é uma máquina com Windows ou Linux que roda na AWS. A pessoa enxerga a tela dela por um aplicativo, no aparelho que tiver. O serviço principal se chama **Amazon WorkSpaces**.

> [!analogia] O guarda-volumes do clube
>
> No clube, cada sócio tem um **armário**. A roupa fica lá, e não na mochila. Ele chega de ônibus ou de carro, abre o armário e encontra tudo como deixou. Se perder a mochila no caminho, não perde a roupa. Se sair do clube, a **chave** é cancelada na recepção.

```animacao
armario-do-clube-aws
```

## O problema

A quitanda contratou oito atendentes temporários para dezembro, cada um na sua casa, com o próprio notebook. Eles precisam de um programa Windows que acessa dados de clientes.

Instalar o programa em oito computadores desconhecidos significa dados de clientes em oito lugares que ninguém controla. Com o WorkSpaces, o notebook mostra só **imagem**. Terminou o contrato, apaga-se o computador, e não sobrou nada na casa de ninguém.

## Como funciona

**O que acontece ao entrar**

```fluxo
Abrir o aplicativo WorkSpaces | ou o navegador
Fazer login com segunda etapa | no diretório da empresa
A AWS liga a máquina da pessoa | dentro da sua rede privada
Só a imagem viaja, comprimida e cifrada | pelo protocolo DCV
Teclado e mouse voltam | como se a máquina estivesse ali
```

Cada máquina tem dois discos: o do sistema, que você pode refazer, e o da **pessoa**, que é preservado. Ela fica na sua [VPC](/conceitos/o-que-e-uma-vpc), então alcança o banco interno sem abrir nada para a internet.

## Mês cheio ou por hora?

Há dois modos. **AlwaysOn** cobra um valor fixo por mês. **AutoStop** cobra uma taxa pequena mais as horas de uso, e a máquina hiberna uma hora depois de a pessoa sair. Os preços são de São Paulo, na lista pública de janeiro de 2027, para Windows com 2 CPUs e 4 GB:

```py modos.py
fixo, taxa, hora = 56, 14, 0.50          # US$: AlwaysOn; AutoStop por mês e por hora

print(f"empate: {(fixo - taxa) / hora:.0f} horas por mês")
for quem, horas in [("contador, 2 dias por mês", 16), ("meio período", 80), ("atendente, dia inteiro", 176)]:
    auto = taxa + hora * horas
    print(f"{quem:26} {horas:>3} h   AutoStop US$ {auto:6.2f}   AlwaysOn US$ {fixo:6.2f}   -> {'AutoStop' if auto < fixo else 'AlwaysOn'}")
```

O resultado:

```text saída
empate: 84 horas por mês
contador, 2 dias por mês    16 h   AutoStop US$  22.00   AlwaysOn US$  56.00   -> AutoStop
meio período                80 h   AutoStop US$  54.00   AlwaysOn US$  56.00   -> AutoStop
atendente, dia inteiro     176 h   AutoStop US$ 102.00   AlwaysOn US$  56.00   -> AlwaysOn
```

Conte a **hora extra** da hibernação: a pessoa sai para almoçar, e o relógio ainda anda até completar o prazo. Dá para trocar de modo depois, uma vez que você conheça o uso.

## Criar um

```json maquinas.json
{
  "Workspaces": [
    {
      "DirectoryId": "d-9067example",
      "UserName": "ana.atendente",
      "BundleId": "wsb-exemplo123",
      "UserVolumeEncryptionEnabled": true,
      "RootVolumeEncryptionEnabled": true,
      "VolumeEncryptionKey": "alias/quitanda-workspaces",
      "WorkspaceProperties": {
        "RunningMode": "AUTO_STOP",
        "RunningModeAutoStopTimeoutInMinutes": 60,
        "RootVolumeSizeGib": 80,
        "UserVolumeSizeGib": 50,
        "ComputeTypeName": "STANDARD",
        "Protocols": ["WSP"]
      },
      "Tags": [{ "Key": "contrato", "Value": "dezembro" }]
    }
  ]
}
```

```bash exemplo para a sua conta
aws workspaces create-workspaces --cli-input-json file://maquinas.json
```

O `BundleId` escolhe sistema e tamanho. `WSP` é o nome do protocolo DCV dentro da API. A cifra dos discos só se liga **na criação**: depois, só refazendo a máquina.

## O computador ou só o programa

| | WorkSpaces Personal | WorkSpaces Applications |
|---|---|---|
| A pessoa vê | um computador inteiro, sempre o dela | uma janela com um programa |
| Ao fechar | tudo fica como estava | a máquina é descartada |
| Bom para | quem trabalha ali todo dia | um programa pesado, usado de vez em quando |
| Nome antigo | o mesmo | **AppStream 2.0** |

O WorkSpaces Applications também ganhou um uso novo: um agente de IA pode operar um programa antigo que não tem API, clicando em uma tela isolada.

## O que está saindo de linha

Esta família mudou muito em 2026. Antes de seguir um tutorial, confira esta lista, tirada da página oficial de ciclo de vida em janeiro de 2027:

| Item | Situação |
|---|---|
| WorkSpaces **Pools** | acaba em 31 de dezembro de 2027; a AWS indica o Applications |
| Protocolo **PCoIP** | acaba em 31 de outubro de 2027; use o DCV |
| **WorkSpaces Thin Client**, o aparelhinho | acaba em 31 de março de 2027 |
| **WorkSpaces Secure Browser** | fecha para clientes novos, anunciado em setembro de 2026 |
| **WorkDocs** | encerrado em abril de 2025 |
| **WorkMail**, o e-mail | acaba em 31 de março de 2027 |
| **Cloud9**, o editor no navegador | fechado para clientes novos, anunciado em julho de 2024 |

O WorkSpaces Personal segue aberto, e existe em São Paulo.

## O que pode incomodar

- **Distância.** Cada tecla vai e volta. Até uns 100 ms de ida e volta, ninguém nota. Acima disso, o texto aparece atrasado. Crie a máquina na região mais perto da **pessoa**.
- **Internet da casa.** Sem ela, não há computador. Combine antes o plano B.
- **Vídeo e chamada.** A imagem da câmera vai até a AWS e volta. Use a chamada no aparelho da pessoa, fora da máquina virtual.
- **Impressora e pendrive.** Ligar pendrive reabre a porta que você quis fechar. Deixe desligado.

## Quando não usar

```ramos
O que a pessoa precisa fazer?
Usar um sistema que abre no navegador -> Não precisa disto: login forte e Verified Access
Administrar servidores -> Session Manager, pelo navegador
Programar -> um ambiente de desenvolvimento na nuvem, ou o próprio notebook
Rodar um programa Windows com dado sensível, de casa -> WorkSpaces
Abrir um programa 3D por duas horas no mês -> WorkSpaces Applications
```

Os comandos acima seguem a documentação. Um computador com tela não roda no emulador, e nada aqui foi criado em uma conta real.

> [!atencao] O computador de quem já saiu
>
> O contrato de dezembro acabou, e em março a fatura ainda tem oito máquinas paradas pagando a taxa mensal. Ligue o fim do contrato ao apagamento. Um relatório de quem não entra há 30 dias resolve: o WorkSpaces informa a última conexão de cada máquina.
