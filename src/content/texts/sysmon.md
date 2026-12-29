> [!definicao]
>
> O **Sysmon** é um serviço da Microsoft que grava no log do Windows **detalhes** que o sistema não conta sozinho: que programa iniciou, com que linha de comando, chamado por quem, e com quem conversou.

> [!analogia] O narrador do jogo
>
> Quem ouve o jogo no **rádio** não vê nada. O **narrador** conta: “fulano pega a bola, **passa** para sicrano, que **chuta**”. Dá para entender a jogada inteira, com quem começou e quem terminou. Ele não apita, não entra em campo e não impede gol. E, se narrasse também cada passarinho e cada pipoqueiro, ninguém acharia o **gol** no meio da falação.

```animacao
narrador-do-jogo-cy
```

## Agora vem no Windows

Durante anos foi preciso baixar. Em 2026, ele passou a existir como [recurso opcional](https://learn.microsoft.com/en-us/windows/security/operating-system-security/sysmon/overview) do Windows 11 e do Windows Server 2025. Vem **desligado**. Em um PowerShell de administrador:

```text PowerShell de administrador
Enable-WindowsOptionalFeature -Online -FeatureName Sysmon
sysmon -i C:\Sysmon\sysmonconfig.xml
```

A primeira linha instala, e a segunda começa a registrar com a **sua** configuração. As duas versões não convivem: remova a baixada antes de ligar a nativa.

Os eventos ficam no Visualizador, em *Logs de Aplicativos e Serviços > Microsoft > Windows > Sysmon > Operational*.

Não temos um Windows no laboratório. Este artigo segue a documentação da Microsoft, e o exemplo de evento abaixo foi montado para explicar.

## Os eventos que mais contam

| Evento | Conta | Ajuda a perceber |
| --- | --- | --- |
| **1** | Programa iniciado, com pai e linha de comando | Documento que abre um interpretador |
| **3** | Conexão de rede. Desligado de fábrica | Programa estranho falando com fora |
| **10** | Um programa abriu a memória de outro | Tentativa de ler senhas |
| **11** | Arquivo criado | Executável na pasta temporária |
| **13** | Registro alterado | Programa que quer iniciar sozinho |
| **22** | Consulta de DNS, com o programa que fez | Domínio novo, vindo de um lugar curioso |
| **25** | Imagem do processo trocada | Programa disfarçado |

## Um evento 1, lido em voz alta

```text evento-1.txt
UtcTime:            2026-12-29 01:12:40.118
ProcessGuid:        {6f1c...}
Image:              C:\Windows\System32\cmd.exe
CommandLine:        cmd.exe /c relatorio.bat
User:               ESCOLA\rui
Hashes:             SHA256=9a0c...
ParentImage:        C:\Program Files\Editor\editor.exe
ParentCommandLine:  editor.exe fatura.docx
```

“À 1h12 no horário universal, 22h12 em Brasília, o **editor**, com o arquivo *fatura.docx* aberto, chamou o **interpretador de comandos**, na conta do Rui.”

A linha do **pai** é o que transforma um evento comum em uma pista. O `ProcessGuid` liga este evento aos outros do mesmo programa.

## A configuração é o trabalho de verdade

Sem filtro, uma máquina gera uma enxurrada. Com filtro demais, fica cega.

```xml trecho-da-configuracao.xml
<RuleGroup groupRelation="or">
  <NetworkConnect onmatch="include">
    <Image condition="begin with">C:\Users</Image>
    <Image condition="image">powershell.exe</Image>
  </NetworkConnect>
</RuleGroup>
```

Esta parte registra conexões só de programas na pasta dos **usuários** e do PowerShell. O navegador, que faz milhares, fica fora.

Não comece do zero. Dois projetos públicos servem de base: o do [SwiftOnSecurity](https://github.com/SwiftOnSecurity/sysmon-config), comentado, e o [sysmon-modular](https://github.com/olafhartong/sysmon-modular), dividido por técnica.

## Pôr para funcionar

**Sem derrubar ninguém**

```fluxo
Uma máquina de teste, uma semana
Quantos eventos por dia? Quais são inúteis?
Ajuste a configuração
Dez máquinas de setores diferentes
Mande para o log central
Todas, com a configuração guardada no Git
```

- [ ] Os eventos **saem** da máquina na hora
- [ ] Há alerta se o serviço parar
- [ ] Sei a versão da configuração em cada máquina
- [ ] Escrevi o motivo de cada exclusão
- [ ] Comparei com o que o [EDR](/conceitos/edr-e-xdr) já registra, para não pagar duas vezes

> [!nao] Instalar e não olhar
>
> O Sysmon **não avisa** ninguém. Sem mandar para um lugar central e sem regra, ele escreve um diário que só será lido depois do estrago.

> [!atencao] Quem entra como administrador pode calar o narrador
>
> Um invasor com poder total consegue parar o serviço ou trocar a configuração. Por isso o silêncio de uma máquina precisa ser um alerta, e o registro deve estar em outro lugar.
