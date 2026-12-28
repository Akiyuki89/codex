> [!definicao]
>
> Um **serviço** é um programa que o Windows liga sozinho e mantém rodando, sem janela. Uma **tarefa agendada** é um programa que ele abre em um momento marcado: todo dia às 2h, ou quando alguém entra. Os dois funcionam **sem ninguém sentado** à máquina.

> [!analogia] A rega automática do jardim
>
> O jardim tem uma bomba que fica **sempre ligada**, para o laguinho, e um **temporizador**, que abre a rega às seis da manhã. Você viaja, e os dois continuam. É ótimo, até o dia em que a água acaba e você descobre um segundo temporizador, que não pôs ali, regando o terreno do vizinho às três da madrugada. Ninguém viu, porque ninguém olha a rega.

```animacao
rega-automatica-cy
```

## Listar os serviços

O comum mostra nome e estado. Para segurança, interessam a **conta** e o **caminho**:

```text PowerShell
Get-CimInstance Win32_Service |
  Where-Object State -eq 'Running' |
  Select-Object Name, StartName, PathName |
  Sort-Object StartName | Format-Table -Wrap
```

| O que olhar | Tranquilo | Pede atenção |
| --- | --- | --- |
| `StartName`, a conta | `LocalService`, `NetworkService` | `LocalSystem` em programa comum |
| `PathName`, o caminho | `C:\Windows\System32`, `C:\Program Files` | Pasta de uma pessoa, `Temp`, `ProgramData` |
| Nome | Descrição e fabricante claros | Letras ao acaso, ou quase igual a um nome conhecido |

## Listar as tarefas

O Windows traz mais de cem tarefas próprias. Tire-as da frente e olhe o resto:

```text PowerShell
Get-ScheduledTask |
  Where-Object { $_.TaskPath -notlike '\Microsoft\*' -and $_.State -ne 'Disabled' } |
  Select-Object TaskName, TaskPath, Author,
    @{ n = 'Conta'; e = { $_.Principal.UserId } },
    @{ n = 'Executa'; e = { $_.Actions.Execute + ' ' + $_.Actions.Arguments } } |
  Format-List
```

O filtro tem um buraco, de propósito mostrado aqui: alguém pode **criar** uma tarefa dentro de `\Microsoft\`. Em uma investigação, tire o filtro e compare com uma máquina limpa da mesma versão.

## Três defeitos que abrem portas

1. **Poder demais.** O serviço de impressão da loja roda como `LocalSystem`. Um defeito nele vira um defeito da máquina inteira. Prefira uma conta com pouco poder.
2. **Pasta aberta.** Qualquer pessoa pode trocar o programa que o serviço executa. Confira a pasta com o `icacls` e deixe a escrita só para administradores.
3. **Caminho sem aspas.** Em `C:\Loja Nova\servidor.exe`, sem aspas, o Windows pode tentar antes `C:\Loja.exe`. Se alguém conseguir criar esse arquivo, ele roda no lugar. O conserto é pôr o caminho **entre aspas** na configuração do serviço.

Este comando acha o terceiro defeito. Ele só lista:

```text PowerShell
Get-CimInstance Win32_Service |
  Where-Object { $_.PathName -notlike '"*' -and $_.PathName -match '^[^"]+ [^"]*\.exe' -and
                 $_.PathName -notlike 'C:\Windows\*' } |
  Select-Object Name, PathName
```

## O que vigiar

- **4697** e **4698**, no log de [Segurança](/conceitos/visualizador-de-eventos): serviço instalado e tarefa criada. Os dois dependem de ligar a auditoria.
- **7045**, no log de **Sistema**: serviço instalado. Este já vem ligado.
- Criação fora do horário de manutenção, ou por uma conta que não cuida de máquinas.

Combine a regra com a equipe: toda tarefa nova tem dono e motivo escritos no campo **Descrição**. Aí a tarefa sem descrição já é uma pista.

> [!nao] Desligar serviços por listas da internet
>
> “Desative estes 40 serviços” quebra a atualização, a busca ou o som, e às vezes a própria defesa. Desligue o que **você** sabe que não usa, um por vez, e anote.

> [!atencao] Conta de serviço sem senha para decorar
>
> Em redes com Active Directory, existe a conta **gMSA**. O próprio domínio cria uma senha longa e a troca sozinho. Ninguém a conhece, ninguém a anota em planilha, e ela não serve para sentar e entrar.
