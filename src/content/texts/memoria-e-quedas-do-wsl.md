> [!definicao]
>
> O WSL é uma máquina virtual, e pega **emprestada** a memória do Windows, até um teto. No Gerenciador de Tarefas ele aparece como **`vmmem`** ou `vmmemWSL`. Ali está a soma de tudo: o Ubuntu, o Docker, o banco, o VS Code Server.

> [!analogia] O hóspede e a geladeira
>
> Você deu ao hóspede **metade da geladeira**. Ele vai ao mercado e enche as prateleiras dele, mesmo do que só vai comer na quinta. Não está estragando nada: está à mão. O problema aparece no domingo, quando você chega com o bolo e não há lugar. Dá para combinar uma prateleira **menor**. Só não pequena demais, ou ele joga comida fora para caber.

```animacao
hospede-na-geladeira-wsl
```

## Está cheio mesmo?

```bash
free -h
```

```text
               total        used        free      shared  buff/cache   available
Mem:            15Gi       6.8Gi       282Mi       715Mi       9.3Gi       8.7Gi
Swap:          4.0Gi       3.9Gi        96Mi
```

O `free` de 282 MB assusta à toa. Os 9,3 GB em `buff/cache` são arquivos que o Linux guardou por perto e **devolve se alguém pedir**. A coluna que responde é a **`available`**: ainda cabem 8,7 GB.

Quer saber quem usa mais?

```bash
ps aux --sort=-%mem | head -8
docker stats --no-stream
```

## Pôr um teto

O arquivo é o `.wslconfig`, na sua pasta do Windows. Ele não existe até você criar. No PowerShell, `notepad $env:USERPROFILE\.wslconfig`:

```ini C:\Users\seu-usuario\.wslconfig
[wsl2]
memory=6GB
processors=6
swap=4GB

[experimental]
autoMemoryReclaim=gradual
```

| Linha | Sem ela |
| --- | --- |
| `memory` | Metade da memória do Windows |
| `processors` | Todos os núcleos |
| `swap` | Um quarto da memória. É disco fazendo papel de memória: evita a queda, e é lento |
| `autoMemoryReclaim` | `dropCache`, que solta o cache de uma vez quando o WSL está ocioso. O `gradual` devolve aos poucos |

Rode `wsl --shutdown` para valer, e confira com `free -h` e `nproc`. Prefere uma janela? O aplicativo **WSL Settings** edita o mesmo arquivo.

Em um computador de 16 GB, o padrão já dá 8 GB ao WSL. Se o Windows engasga, baixe para 6 e observe uns dias. Com 8 GB no total, o alívio maior vem de abrir menos contêineres.

> [!atencao] O nome do arquivo trai
>
> O Bloco de Notas gosta de salvar como `.wslconfig.txt`, e o WSL o ignora sem avisar. Confira com `dir $env:USERPROFILE\.wslconfig*`. Já o `/etc/wsl.conf` é **outro** arquivo: fica dentro do Linux e não controla memória.

## O programa morreu do nada

```text
Killed
```

Sem erro e sem explicação. Em um contêiner, a pista é o código de saída **137**. O kernel ficou sem memória e escolheu alguém para encerrar. Confirme:

```bash
sudo dmesg | grep -iE 'out of memory|killed process' | tail
```

O nome do escolhido está ali. Nem sempre é o culpado: às vezes é só o maior da sala. Diminua o que roda junto, aumente o teto, ou baixe o paralelismo, como em `make -j2` no lugar de `make -j`.

Não achou nada no `dmesg`? O 137 só diz que o processo recebeu um encerramento forçado. Pode ter sido o próprio Docker ao parar o contêiner.

## O WSL inteiro caiu

Todas as janelas fecham juntas. As causas mais comuns:

- **O `C:` encheu.** O disco virtual e a memória de troca não têm para onde crescer. Veja [disco cheio no WSL](/conceitos/disco-cheio-no-wsl).
- **Memória no limite dos dois lados.** O Windows também fica sem, e tudo engasga antes de cair.
- **Alguém rodou `wsl --shutdown`**, ou o Docker Desktop reiniciou o motor dele.
- **Uma atualização** do WSL ou do Windows terminou de instalar.

## Ele desliga sozinho quando fecho o terminal

É de propósito. Sem nenhuma sessão aberta, a distribuição para depois de alguns segundos, e a máquina virtual, depois de um minuto. Um `node servidor.js &` deixado para trás não a segura de pé com garantia.

Precisa de algo sempre ligado? Um serviço do Docker Desktop ou um servidor de verdade fazem isso melhor. Para uma tarde de testes, deixe uma janela aberta.

## Lento o tempo todo

| Lento em quê | Suspeito |
| --- | --- |
| `git status`, `npm install`, compilar | O projeto está em `/mnt/c`. Veja [arquivos entre Windows e Linux](/conceitos/arquivos-entre-windows-e-linux-no-wsl) |
| Só para abrir o terminal | O `~/.bashrc` ou o `~/.zshrc`. Meça com `time bash -ic exit` |
| Completar comandos com Tab | As pastas do Windows no `PATH` são lentas de vasculhar |
| Tudo, com o disco em 100% | Troca de memória. Veja a linha `Swap` do `free -h` |

> [!sim] Um peso de cada vez
>
> Compilar, subir dez contêineres e abrir o emulador ao mesmo tempo derruba qualquer teto. Quem espera o primeiro acabar costuma terminar os três mais cedo.
