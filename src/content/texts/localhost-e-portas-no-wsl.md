> [!definicao]
>
> **`localhost`** quer dizer “**este** computador”. No WSL há dois: o Windows e a máquina virtual do Linux. O WSL faz um deles atender pelo outro em **um sentido**, e é por isso que o mesmo endereço funciona de um lado e falha do outro.

> [!analogia] O interfone do sobrado
>
> Numa casa de dois andares, o interfone toca **de baixo para cima**: quem está na sala chama o quarto. Do quarto para a sala não há botão, e é preciso ligar para o número da sala. E quem está **na rua** não usa nenhum dos dois: só entra se alguém instalar uma campainha no portão.

```animacao
interfone-do-sobrado-wsl
```

## Quem alcança quem

No modo padrão, o NAT:

| De | Para | Endereço |
| --- | --- | --- |
| Windows | Servidor no Linux | `localhost:3000` |
| Linux | Servidor no Windows | O IP do Windows visto do Linux |
| Celular na mesma rede | Servidor no Linux | Não alcança, sem ajuste |

O IP do Windows, visto de dentro do Linux, é o da saída padrão:

```bash
ip route show | grep -i default | awk '{print $3}'
```

Ele pode mudar quando o WSL reinicia: não o escreva fixo em um arquivo. O servidor do Windows também precisa aceitar conexões de fora dele, e o firewall do Windows precisa deixar.

No modo **espelhado** (`networkingMode=mirrored`, no Windows 11), o `127.0.0.1` vale nos dois sentidos.

## O servidor abre, e o navegador não

Do mais comum para o mais raro:

1. **O servidor está mesmo de pé?** Dentro do Linux: `curl -I http://localhost:3000`. Se responder `Failed to connect`, o problema é do seu programa.
2. **Em que endereço ele ouve?** Veja com `ss -tlnp | grep 3000`.

```text
LISTEN 0  511  127.0.0.1:3000  0.0.0.0:*  users:(("node",pid=1550,fd=21))
```

`127.0.0.1` é “só para quem está aqui”. O WSL ainda o leva até o `localhost` do Windows. Mas pelo **IP** do Linux ele não responde. Quem precisa ser visto de outro lugar ouve em `0.0.0.0`:

```bash
npm run dev -- --hostname 0.0.0.0
```

Essa é a opção do Next.js. No Vite, é `--host`. No Flask, `--host 0.0.0.0`.

3. **O repasse foi desligado?** Procure `localhostForwarding=false` no `.wslconfig`.
4. **Funcionava antes de o computador dormir?** `wsl --shutdown` refaz a rede.

## Mostrar no celular

Com o servidor em `0.0.0.0`, há dois caminhos.

**Modo espelhado.** O Linux passa a ter o endereço do Windows na rede. Falta liberar a entrada no firewall do Hyper-V, que a página da Microsoft sobre [rede no WSL](https://learn.microsoft.com/windows/wsl/networking#mirrored-mode-networking) ensina.

**Encaminhamento.** No PowerShell como administrador, o Windows recebe na porta 3000 e repassa ao Linux:

```text PowerShell (administrador)
wsl hostname -I
netsh interface portproxy add v4tov4 listenport=3000 listenaddress=0.0.0.0 connectport=3000 connectaddress=172.20.10.5
```

No lugar de `172.20.10.5`, ponha o **primeiro** número que o comando de cima mostrou. Ele muda quando o WSL reinicia, e aí o encaminhamento aponta para o vazio. Para desfazer:

```text PowerShell (administrador)
netsh interface portproxy delete v4tov4 listenport=3000 listenaddress=0.0.0.0
```

> [!atencao] Aberto é aberto para todos
>
> `0.0.0.0` com a porta liberada mostra o seu servidor a **qualquer aparelho** da rede. Em casa, tudo bem. No Wi-Fi do café, com um banco sem senha, não.

## A porta já tem dono

```text
Error: listen EADDRINUSE: address already in use 127.0.0.1:3000
```

Quase sempre é o seu próprio servidor de antes, que ficou vivo. Ache quem é:

```bash
ss -tlnp | grep :3000
```

O `pid` é o número do processo. Confirme o nome dele, e então encerre com `kill 1550`. Se a coluna vier vazia, o dono é de outro usuário: repita com `sudo`.

Nada no Linux? O dono pode estar **no Windows**, ou em um contêiner publicado pelo Docker Desktop:

```text PowerShell
netstat -ano | findstr :3000
docker ps
```

## A porta está livre e mesmo assim é proibida

O Docker responde algo como `Ports are not available`, e o Windows completa com uma frase sobre permissões de acesso do soquete. Ninguém está usando a porta. Ela foi **reservada** pelo próprio Windows, que separa faixas para as máquinas virtuais. Veja quais:

```text PowerShell
netsh interface ipv4 show excludedportrange protocol=tcp
```

Um pedaço de uma resposta real:

```text
Porta Inicial    Porta Final
----------    --------
     49240       49339
     49510       49609
     50000       50059     *
```

A sua porta caiu dentro de uma faixa? O caminho mais simples é **usar outra**. As faixas podem mudar a cada partida, o que explica o erro que some sozinho depois de reiniciar.

> [!sim] Descubra o lado antes de tudo
>
> Rode o mesmo `curl` dentro do Linux e no PowerShell. Se funciona dentro e falha fora, é rede. Se falha nos dois, é o programa.
