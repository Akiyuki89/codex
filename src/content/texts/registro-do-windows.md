> [!definicao]
>
> O **registro** do Windows é um banco de ajustes. Ali ficam a configuração do sistema, dos serviços e de boa parte dos programas. Ele é organizado como pastas: as pastas se chamam **chaves**, e dentro delas há **valores**, cada um com nome, tipo e conteúdo.

> [!analogia] O painel de disjuntores
>
> Atrás de uma portinha fica o **painel de disjuntores** da casa. Cada chavinha controla uma parte: cozinha, chuveiro, portão. Ninguém olha para ele no dia a dia. Mas quem quiser que uma luz acenda sozinha toda noite só precisa mexer **ali**, e a sala continua com a mesma cara. Se algo estranho acontece na casa, abra a portinha. E, antes de mexer, fotografe.

```animacao
painel-de-disjuntores-cy
```

## As grandes divisões

| Nome | Abreviação | Guarda |
| --- | --- | --- |
| `HKEY_LOCAL_MACHINE` | `HKLM` | Ajustes da **máquina**. Mudar exige administrador |
| `HKEY_CURRENT_USER` | `HKCU` | Ajustes da **pessoa** que entrou. Ela mesma pode mudar |
| `HKEY_USERS` | `HKU` | Os ajustes de cada pessoa com sessão aberta |
| `HKEY_CLASSES_ROOT` | `HKCR` | Qual programa abre cada tipo de arquivo |

A diferença entre as duas primeiras importa muito. Um programa ruim **sem** poder de administrador não altera `HKLM`. Mas altera `HKCU` à vontade.

## O que abre junto com você

Há quatro chaves que fazem programas abrirem quando alguém entra. `Run` abre sempre. `RunOnce` abre uma vez e se apaga:

```text
HKLM\Software\Microsoft\Windows\CurrentVersion\Run
HKLM\Software\Microsoft\Windows\CurrentVersion\RunOnce
HKCU\Software\Microsoft\Windows\CurrentVersion\Run
HKCU\Software\Microsoft\Windows\CurrentVersion\RunOnce
```

É um recurso legítimo: o seu programa de mensagens usa. Por isso mesmo é o esconderijo mais comum. Leia o que há nelas:

```text PowerShell
$chaves = 'HKLM:', 'HKCU:' | ForEach-Object {
  "$_\Software\Microsoft\Windows\CurrentVersion\Run"
  "$_\Software\Microsoft\Windows\CurrentVersion\RunOnce"
}
Get-ItemProperty -Path $chaves -ErrorAction SilentlyContinue |
  Select-Object * -ExcludeProperty PSParentPath, PSChildName, PSDrive, PSProvider
```

Para cada linha, pergunte: conheço o programa? O caminho é uma pasta de programas, ou uma pasta **temporária**? O comando é curto e legível, ou uma sopa de letras?

## Achar o que mudou

A pergunta “isto é estranho?” é difícil. A pergunta “isto é **novo**?” é fácil. Guarde a lista de um dia bom e compare:

```text PowerShell
$hoje = Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' | Out-String
$hoje | Set-Content -Path "$env:USERPROFILE\Documents\run-hoje.txt"
Compare-Object (Get-Content .\run-dia-bom.txt) (Get-Content .\run-hoje.txt)
```

A Microsoft oferece o **Autoruns**, da coleção gratuita Sysinternals. Ele mostra dezenas de lugares de início automático em uma tela só e confere a **assinatura** de cada arquivo. É a ferramenta certa para o dia a dia.

## Mudar sem quebrar

```text Prompt de comando
reg export "HKCU\Software\MinhaLoja" backup-loja.reg
```

1. Exporte a chave antes, como acima. O arquivo `.reg` desfaz a mudança com dois cliques.
2. Prefira a tela de **Configurações** ou uma política de grupo. O registro é o último caminho.
3. Nunca importe um `.reg` da internet sem abri-lo no Bloco de Notas. Ele é um texto, e dá para ler.

## Vigiar

O Windows pode anotar cada mudança em uma chave que você escolher. O **Sysmon**, outra ferramenta da Sysinternals, faz isso melhor: ele registra a alteração, o programa que a fez e a hora.

> [!nao] Usar “limpador de registro”
>
> O registro grande não deixa o Windows lento, e o limpador pode apagar o que faz falta. Alguns desses programas são eles mesmos indesejados. Se quer mais velocidade, tire programas do início.

> [!atencao] O registro mora em arquivos
>
> Cada grande parte é um arquivo, chamado *hive*, quase todos em `C:\Windows\System32\config`. O da pessoa é o `NTUSER.DAT`, na pasta dela. A perícia copia esses arquivos e lê o registro de um computador **desligado**.
