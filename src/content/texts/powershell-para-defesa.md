> [!definicao]
>
> O **PowerShell** é o terminal e a linguagem de automação do Windows. Os comandos se chamam **cmdlets** e têm nome de verbo e substantivo: `Get-Process`, `Stop-Service`. Para quem defende, ele serve a dois fins: **investigar** a máquina e **anotar** o que os outros fizeram com ele.

> [!analogia] O carro da autoescola
>
> O carro da autoescola é um carro de verdade: anda, vira e bate. Ninguém pensa em proibir carros porque alguém dirige mal. O que a escola faz é pôr um **segundo freio** e uma **câmera** no painel. A câmera não impede a barbeiragem. Mas mostra quem dirigia, por onde foi e o que fez um segundo antes. O PowerShell merece os dois: o freio e a câmera.

```animacao
carro-da-autoescola-cy
```

## Investigar em cinco perguntas

O PowerShell não devolve texto. Devolve **objetos**, com campos. Por isso dá para filtrar pelo campo, sem recortar linhas:

```text PowerShell, como administrador
# 1. quais programas estão com conexão aberta para fora?
Get-NetTCPConnection -State Established |
  Select-Object RemoteAddress, RemotePort,
    @{ n = 'Programa'; e = { (Get-Process -Id $_.OwningProcess).Path } }

# 2. quem é o pai de cada processo, e qual foi o comando?
Get-CimInstance Win32_Process | Select-Object ProcessId, ParentProcessId, Name, CommandLine

# 3. este arquivo é assinado por quem diz ser?
Get-AuthenticodeSignature 'C:\Loja\servidor.exe' | Select-Object Status, SignerCertificate

# 4. qual é a impressão digital dele, para comparar com o site do fabricante?
Get-FileHash 'C:\Loja\servidor.exe' -Algorithm SHA256

# 5. quais programas novos apareceram na última semana?
Get-ChildItem C:\Users -Recurse -Include *.exe, *.dll, *.ps1 -ErrorAction SilentlyContinue |
  Where-Object CreationTime -gt (Get-Date).AddDays(-7) | Select-Object CreationTime, FullName
```

Todas só leem. Rodar isso uma vez em um dia normal, e guardar, vale mais que saber de cor.

## Ligar a câmera

O **registro de blocos de script** anota o conteúdo de cada script executado. Mesmo que o texto chegue embaralhado, o que fica anotado é o que o PowerShell recebeu para executar, já montado. No editor de política de grupo:

*Modelos Administrativos → Componentes do Windows → Windows PowerShell → Ativar Registro de Bloco de Script*

A partir daí, cada bloco vira um evento **4104**. O Windows tem dois PowerShells, e cada um escreve em um lugar:

| Versão | Onde o 4104 aparece |
| --- | --- |
| Windows PowerShell 5.1, que vem no Windows | `Microsoft-Windows-PowerShell/Operational` |
| PowerShell 7, instalado à parte | `PowerShellCore/Operational` |

O 7 tem uma política própria e só escreve no log depois de registrado com o `RegisterManifest.ps1`, que vem junto dele. Quem liga só o do 5.1 deixa o 7 sem câmera.

```text PowerShell, como administrador
Get-WinEvent -FilterHashtable @{ LogName = 'Microsoft-Windows-PowerShell/Operational'; Id = 4104 } `
  -MaxEvents 20 | Select-Object TimeCreated, Message
```

## O que chama a atenção

- PowerShell aberto pelo **Word**, pelo Excel ou pelo leitor de PDF. Documento não precisa de terminal.
- Comando em Base64 com centenas de letras, no parâmetro `-EncodedCommand`. Há uso legítimo em ferramentas de administração: confira quais são as suas.
- Janela escondida, com `-WindowStyle Hidden`, em computador de quem não programa.
- Script que baixa algo da internet e executa em seguida.

Sozinho, nenhum prova nada. Junte com a **conta**, a **hora** e o **processo pai**.

## O freio

| Recurso | O que faz |
| --- | --- |
| **AMSI** | O PowerShell mostra o script ao antivírus antes de rodar, mesmo que ele nunca tenha tocado o disco |
| **Modo de linguagem restrita** | Com o controle de aplicativos ligado, só scripts confiáveis usam a linguagem inteira |
| **Assinatura** | A empresa assina os seus scripts, e mudança de uma letra invalida |
| **Tirar o PowerShell 2.0** | Versão antiga, sem câmera. A Microsoft já a descontinuou |

> [!nao] Tratar a política de execução como segurança
>
> O `RemoteSigned` evita que você abra um script por engano. A própria Microsoft diz que ela **não é uma barreira de segurança**: quem está na máquina passa por ela. Use, mas não conte com ela.

> [!atencao] Proibir empurra para o escuro
>
> Bloquear o PowerShell atrapalha a equipe de suporte, e quem ataca usa outra ferramenta, que talvez não tenha registro nenhum. Um PowerShell **bem anotado** é um dos melhores informantes da sua rede.
