> [!definicao]
>
> Diagnosticar o **WSL** é descobrir em **qual camada** está o defeito: no Windows, na máquina virtual, na distribuição (o Ubuntu, por exemplo) ou no programa que você abriu. Cada camada tem o seu conserto, e o conserto de uma não resolve a outra.

> [!analogia] O encanador e os registros
>
> A parede da cozinha está molhada. O encanador ruim quebra tudo com a marreta. O bom fecha **um registro de cada vez**: o da cozinha, o do banheiro, o da rua. Quando o relógio da água para de girar, ele sabe em que trecho está o furo. Abre um buraco só, no lugar certo.

```animacao
encanador-dos-registros-wsl
```

## As quatro camadas

```fluxo
Windows: liga a máquina virtual e guarda o disco dela
Máquina virtual: um kernel Linux só, dividido por todas as distribuições
Distribuição: Ubuntu, Debian, ou a do Docker Desktop
Programa: o Git, o Node, o VS Code
```

Repare na segunda linha. **Todas as distribuições usam o mesmo kernel**, a mesma memória e a mesma rede. Por isso, uma mexida feita em uma delas pode aparecer na outra.

## Quatro perguntas, na ordem

Abra o **PowerShell** e pergunte. Nenhum destes comandos altera nada:

```text PowerShell
wsl --version
wsl --status
wsl --list --verbose
```

Uma resposta real do último, em um computador com o Docker Desktop:

```text
  NAME              STATE           VERSION
* docker-desktop    Running         2
  Ubuntu            Running         2
```

| Pergunta | Se a resposta for não |
| --- | --- |
| Os comandos acima respondem? | O problema é do **Windows**. Veja [WSL que não instala ou não abre](/conceitos/wsl-que-nao-instala-ou-nao-abre) |
| A sua distribuição está na lista, com `VERSION` 2? | Ela não foi instalada para este usuário, ou ainda é WSL 1 |
| `wsl -d Ubuntu -- echo oi` escreve `oi`? | O defeito é da **distribuição**: disco, configuração ou systemd |
| O mesmo programa funciona em outra pasta ou outro terminal? | O defeito é do **programa** ou do seu shell |

O asterisco marca a distribuição **padrão**, a que abre quando você digita só `wsl`. Nesse computador, é a do Docker, que não serve para trabalhar. A troca é uma linha:

```text PowerShell
wsl --set-default Ubuntu
```

## Reiniciar, do menor para o maior

| Tentativa | O que derruba |
| --- | --- |
| Fechar e abrir o terminal | Só aquele shell |
| `wsl --terminate Ubuntu` | A distribuição Ubuntu inteira |
| `wsl --shutdown` | **Todas**, com o Docker Desktop e o que estiver rodando |
| Reiniciar o Windows | Tudo. Resolve atualização pendente do sistema |

Salve o seu trabalho antes das três últimas. Um `npm install`, um banco ou um treino no meio do caminho são encerrados na hora.

Mudou o `/etc/wsl.conf` ou o `.wslconfig`? A mudança só vale quando o WSL **para por completo**. Fechar a janela não basta: ele leva uns 8 segundos para desligar. O `wsl --shutdown` garante.

## Atualizar resolve mais do que parece

```text PowerShell
wsl --update
wsl --shutdown
```

O primeiro atualiza o WSL e o kernel. O segundo faz a versão nova entrar em uso. Os programas de dentro do Linux são outro assunto: lá, é `sudo apt update` e `sudo apt upgrade`.

## Copie antes de mexer

A distribuição inteira cabe em um arquivo. Escolha um disco com espaço, porque ele fica do tamanho do que você tem lá dentro:

```text PowerShell
wsl --export Ubuntu D:\copias\ubuntu.tar
```

Para trazê-la de volta, com outro nome e sem tocar na original:

```text PowerShell
wsl --import Ubuntu-copia D:\wsl\ubuntu-copia D:\copias\ubuntu.tar
```

> [!nao] Usar o unregister como se fosse reiniciar
>
> `wsl --unregister Ubuntu` **apaga** a distribuição: projetos, chaves, bancos, tudo. Muito tutorial o sugere no segundo passo. Ele é o último, e só com a cópia feita.

> [!sim] Anote a mensagem inteira
>
> O WSL costuma mostrar um código no fim, como `0x80370102`. Copie antes de fechar a janela. É por ele que se acha a causa em [erros do WSL e soluções](/conceitos/erros-do-wsl-e-solucoes).

> [!atencao] Pergunte também o que mudou
>
> Atualização do Windows, VPN nova, antivírus, um contêiner com permissão demais. Quase todo WSL que “parou do nada” parou depois de alguma coisa.
