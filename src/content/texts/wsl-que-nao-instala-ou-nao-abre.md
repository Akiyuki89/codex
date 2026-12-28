> [!definicao]
>
> O WSL 2 é uma **máquina virtual** pequena. Para abrir, ele depende de peças que ficam **fora do Linux**: a virtualização do processador, dois recursos do Windows e um arquivo de disco saudável. Quando uma delas falta, a janela abre e fecha, ou mostra um código que começa com `0x`.

> [!analogia] A máquina de lavar que não liga
>
> Chegou a máquina nova, você aperta o botão e nada. Antes de chamar a assistência, há três coisas a olhar atrás dela: está na **tomada**? A **torneira** está aberta? Tiraram a **trava de transporte**? A máquina está boa nos três casos. E não adianta apertar o botão com mais força.

```animacao
maquina-na-tomada-wsl
```

## O caminho certo de instalar

No PowerShell aberto **como administrador**:

```text PowerShell
wsl --install
```

Ele liga os recursos do Windows, baixa o WSL e instala o Ubuntu. No fim, pede para **reiniciar o computador**. Quem pula esse passo encontra os erros abaixo.

## A tomada: virtualização

A mensagem em português é esta:

```text
O WSL2 não pode ser iniciado porque a virtualização não está habilitada nesta máquina.
Verifique se o componente opcional "Plataforma da Máquina Virtual" está habilitado
e se a virtualização está ativada nas configurações de firmware do computador.
```

Em versões mais antigas, vem só o código `0x80370102`. Confira nesta ordem:

1. **Gerenciador de Tarefas > Desempenho > CPU.** Procure a linha *Virtualização*. Se estiver “Desabilitado”, o conserto é na **BIOS** (ou UEFI), a tela de ajustes da placa-mãe, que abre com uma tecla logo ao ligar. A opção costuma se chamar *Intel VT-x*, *Virtualization Technology* ou *SVM Mode*.
2. **O recurso do Windows.** Como administrador, `wsl --install --no-distribution` liga a Plataforma da Máquina Virtual sem instalar outro Linux. Reinicie.
3. **O hipervisor na partida.** Alguns jogos e programas o desligam:

```text PowerShell (administrador)
bcdedit /enum | findstr -i hypervisorlaunchtype
bcdedit /set hypervisorlaunchtype Auto
```

A primeira linha só mostra. Se ela responder `Off`, rode a segunda e reinicie. O próprio Windows é uma máquina virtual? Então quem precisa liberar a *virtualização aninhada* é o computador de fora.

## Os códigos mais comuns

| Código ou mensagem | O que é | Solução |
| --- | --- | --- |
| `0x80370102` | Virtualização desligada | Os três passos acima |
| `0x8007019e` | O recurso WSL está desligado | `wsl --install` e reiniciar |
| `0x80040154`, depois de atualizar o Windows | A atualização desligou o recurso | Religar o recurso e reiniciar |
| `0x80070003` | A distribuição está em outro disco, ou falta virtualização | Em Armazenamento, mande os aplicativos novos para o `C:` |
| `0x80040306` | O console antigo está ligado | Propriedades do `cmd` > desmarcar “Usar console herdado” |
| `0x1bc`, ou só `WSL 2` na tela | O kernel está velho | `wsl --update` |
| `0x8000FFFF` | Falha genérica | `wsl --update`, `wsl --shutdown`, e depois `sfc /scannow` como administrador |
| “não tem distribuições instaladas” | Nenhum Linux **para este usuário** do Windows | `wsl --install -d Ubuntu`, ou entre com o usuário certo |

A última linha engana muita gente. Cada usuário do Windows tem as suas distribuições. Quem abre o terminal com a conta *Administrador* embutida não vê as da conta de todo dia. Elas continuam lá.

## Abria ontem e hoje não

Se o WSL já funcionou, instalar de novo é o pior começo: põe os seus arquivos em risco. Olhe a mensagem.

**“Foi montado como somente leitura como fallback.”** O disco virtual ficou com defeito, em geral por queda de energia ou por falta de espaço no Windows. O Linux abre, e toda gravação falha com `Read-only file system`. A Microsoft publicou o [passo a passo do reparo](https://aka.ms/wsldiskmountrecovery): desligar o WSL, montar o arquivo do disco sem abri-lo e rodar o `e2fsck`, o verificador de discos do Linux. Copie os seus arquivos para fora **antes**.

**Fecha sem mensagem depois de você mexer no `/etc/wsl.conf` ou no `.wslconfig`.** Desfaça a última mudança. O `.wslconfig` fica na sua pasta do Windows: renomeie-o para `.wslconfig.antigo` e rode `wsl --shutdown`.

**Trava ao iniciar.** Abra como `root`, que costuma entrar mesmo quando o seu shell está quebrado, e corrija o arquivo:

```text PowerShell
wsl -d Ubuntu -u root
```

**“O disco virtual está corrompido”** e não há reparo que resolva? Aí entra a cópia do `wsl --export`.

> [!sim] Entre sem o seu shell
>
> `wsl -d Ubuntu -- bash --norc` abre um Bash que não lê o `~/.bashrc`. Se ele entra e o normal não, o defeito está na sua configuração, e não no WSL.

> [!nao] Mexer no arquivo do disco pelo Windows
>
> O `ext4.vhdx` é o seu Linux inteiro. Não o mova pelo Explorador, não o comprima e não o abra com programa de reparo do Windows. Para trocar de lugar, existe `wsl --manage Ubuntu --move D:\wsl\ubuntu`.

> [!atencao] Reiniciar não é desligar
>
> Com a inicialização rápida, “Desligar” no Windows guarda parte do sistema para acordar depois. Depois de ligar um recurso, escolha **Reiniciar**.
