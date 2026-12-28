> [!definicao]
>
> O WSL tem **a sua própria placa de rede**, virtual, e sai para a internet através do Windows. Quando ele fica sem internet, faltou uma de duas coisas: o **caminho** até a rede, ou o **DNS**, que troca nomes como `github.com` por números. Os sintomas se parecem, e os consertos são diferentes.

> [!analogia] O táxi e a lista telefônica
>
> Você quer visitar a Dona Marta. Se a **rua está interditada**, nenhum táxi chega. Se a rua está livre mas a **lista telefônica sumiu**, o táxi está ótimo: você só não sabe o endereço. Um teste separa os dois casos. Dê ao motorista um endereço que você sabe de cor. Chegou? Então o que falta é a lista.

```animacao
taxi-sem-a-lista-wsl
```

## O teste de dez segundos

Um endereço de cor é um número, como `1.1.1.1`, um serviço público da Cloudflare:

```bash
curl -sI -m 6 https://1.1.1.1 | head -1
getent hosts github.com
```

Com tudo certo, a resposta é parecida com esta:

```text
HTTP/2 301
4.228.31.150    github.com
```

| Número | Nome | O que falta |
| --- | --- | --- |
| Responde | Responde | Nada. O problema é do programa, ou de um proxy |
| **Responde** | Não responde | **DNS** |
| Não responde | Não responde | **Caminho**: VPN, firewall, antivírus |

As mensagens mudam de um programa para outro. Todas estas são do mesmo defeito, com a rede cortada de propósito em um teste:

```text
curl: (6) Could not resolve host: github.com
ping: github.com: Temporary failure in name resolution
fatal: unable to access 'https://github.com/git/git/': Could not resolve host: github.com
getaddrinfo EAI_AGAIN github.com
```

A última é do Node, e aparece no `npm install`.

## Se faltou o DNS

O arquivo que diz a quem perguntar é o `/etc/resolv.conf`. Olhe:

```bash
cat /etc/resolv.conf
```

No Windows 11 atualizado, ele traz `nameserver 10.255.255.254`. Não é um servidor da internet. É o **túnel de DNS**: a pergunta vai direto ao Windows, sem passar pela rede. Tente nesta ordem:

1. `wsl --shutdown` no PowerShell. O arquivo é refeito na volta.
2. Veja se alguém desligou o túnel. No `.wslconfig`, que fica na sua pasta do Windows, a linha certa é:

```ini C:\Users\seu-usuario\.wslconfig
[wsl2]
dnsTunneling=true
```

3. Fixe um DNS à mão. É o último recurso, porque você deixa de acompanhar o Windows. Primeiro, diga ao WSL para não mexer mais no arquivo:

```ini /etc/wsl.conf
[network]
generateResolvConf=false
```

Depois de `wsl --shutdown`, troque o arquivo. Ele é um atalho para outro lugar, e por isso se apaga antes de criar:

```bash
sudo rm /etc/resolv.conf
echo 'nameserver 1.1.1.1' | sudo tee /etc/resolv.conf
```

> [!nao] Editar o resolv.conf e parar por aí
>
> Sem o `generateResolvConf=false`, o WSL escreve tudo de novo na próxima partida. É a origem do “consertei, e no dia seguinte voltou”.

## Se faltou o caminho: VPN

A internet some **quando a VPN conecta** e volta quando ela sai. A VPN reescreve as rotas do Windows, e a rede do WSL não foi convidada. No Windows 11, o ajuste que mais ajuda é o modo **espelhado**, em que o Linux passa a ver as mesmas placas de rede do Windows:

```ini C:\Users\seu-usuario\.wslconfig
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

Rode `wsl --shutdown` e confira com `wslinfo --networking-mode`, que deve dizer `mirrored`.

Ele não é uma cura universal. A documentação da Microsoft lista versões de programas incompatíveis com esse modo, entre elas do OpenVPN e do Bitdefender, e avisa de falhas ao publicar portas de contêineres. Piorou? Apague a linha e volte ao padrão, o NAT.

O **Cisco AnyConnect** muda as rotas de um jeito que impede o NAT. A própria Cisco tem uma página de contorno, para mostrar ao suporte da sua empresa.

## Se faltou o caminho: bloqueio

| Quem bloqueia | Como desconfiar | O que fazer |
| --- | --- | --- |
| Antivírus com firewall | Relatos com Kaspersky, AVG, Avast e Symantec | Procure a permissão para o WSL ou o Hyper-V. Teste desligado **por um minuto**, só para confirmar |
| Regra da empresa | O computador é gerenciado, e regras locais são ignoradas | Só o administrador resolve: ele cria a regra |
| IPv6 desligado pelo registro do Windows | Alguém seguiu um tutorial de “acelerar a internet” | Desfaça, ou desligue só na placa de rede |
| Rede do Docker com a mesma faixa | Um endereço da empresa para de responder com o Docker ligado | Mude a faixa em *Settings > Resources > Network* |

## Proxy da empresa

O navegador navega, e o `apt` e o `npm` param no meio. Em muitas empresas, a saída passa por um **proxy**. Com `autoProxy=true`, o WSL copia o do Windows. Confira se chegou:

```bash
env | grep -i proxy
```

Se o proxy do Windows aponta para `localhost`, o Linux no modo NAT procura no lugar errado, porque o `localhost` dele é ele mesmo. O modo espelhado resolve.

E se o erro falar em **certificado** (`self-signed certificate in certificate chain`)? A rede funciona. A empresa inspeciona o tráfego, e falta instalar o certificado dela no Linux: copie o `.crt` para `/usr/local/share/ca-certificates/` e rode `sudo update-ca-certificates`.

> [!atencao] Não desligue a verificação
>
> `npm config set strict-ssl false` e `git config http.sslVerify false` calam o erro e abrem a porta para qualquer um se passar pelo servidor. Instale o certificado.

> [!sim] Mude uma coisa por vez
>
> Anote o que mudou, rode `wsl --shutdown` e teste de novo com o número e o nome. Com três ajustes juntos, ninguém descobre qual resolveu.
