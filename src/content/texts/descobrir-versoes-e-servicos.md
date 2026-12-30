> [!definicao]
>
> **Detecção de serviço** é identificar o programa e a versão que respondem em uma porta, pela **conversa**, e não pelo número.

> [!analogia] O sotaque de quem atende o telefone
>
> Está escrito “Recepção” no ramal, mas a voz diz “cozinha, bom dia”. O papel colado no aparelho não manda em nada. Em três palavras você sabe quem é, de onde vem e se está de mau humor. E há quem atenda e fique calado, esperando você falar.

```animacao
sotaque-no-telefone
```

## Dois tipos de atendente

- **Fala primeiro**: SSH, FTP, SMTP, MySQL. Conectou, ele se apresenta.
- **Espera você**: HTTP, TLS, Redis. Sem a pergunta certa, silêncio.

Por isso a ferramenta tem uma lista de perguntas, e compara as respostas com milhares de assinaturas. Com um serviço SSH do laboratório, escondido na porta 8443, que costuma ser de site:

```bash
nmap -sT -p 8443 127.0.0.1 | grep 8443        # só o número
nmap -sT -sV -p 8443 127.0.0.1 | grep 8443    # conversando
```

```text saída
8443/tcp open  https-alt
8443/tcp open  ssh     OpenSSH 9.6p1 Ubuntu 3ubuntu13.20 (Ubuntu Linux; protocol 2.0)
```

O primeiro disse `https-alt`, pelo número. O segundo ouviu o SSH.

Um SSH em porta de site merece uma pergunta. Pode ser alguém driblando o firewall para trabalhar de casa. Pode ser outra pessoa.

## Ouvir com as próprias mãos

Para quem fala primeiro, basta conectar:

```py ouvir.py
import socket
import sys

with socket.create_connection(("127.0.0.1", int(sys.argv[1])), timeout=2) as s:
    s.settimeout(2)
    try:
        print("falou primeiro:", s.recv(100).decode(errors="replace").strip())
    except TimeoutError:
        print("ficou calado: espera uma pergunta")
```

O resultado:

```text saída
falou primeiro: SSH-2.0-OpenSSH_9.6p1 Ubuntu-…
```

## Por fora e por dentro

O cartaz diz uma coisa, e o pacote instalado diz outra:

| Pergunta | Por fora | Por dentro |
| --- | --- | --- |
| Que programa? | assinatura da resposta | `ss -lntp` mostra o processo |
| Que versão? | o que ele declara | `dpkg -S` e `dpkg -s` do pacote |
| Está corrigido? | **não dá para saber** | versão completa do pacote |

A última linha gera a maior parte dos [falsos positivos](/conceitos/analise-de-vulnerabilidades).

De dentro, vá do número ao dono em três passos:

```bash
ss -lntp 'sport = :8443'                 # processo
readlink /proc/PID/exe                   # arquivo
dpkg -S /usr/sbin/sshd                   # pacote que o instalou
```

```text saída
openssh-server: /usr/sbin/sshd
```

Se o terceiro passo responder que **nenhum pacote** é dono do arquivo, alguém o pôs ali à mão. Pode ser legítimo, e precisa de explicação.

## A coluna do “não sei”

Quando a ferramenta não reconhece, aparece `unknown` ou um nome com interrogação. A tendência é pular. Faça ao contrário: **comece por ela**. O conhecido você já sabe cuidar.

```text
47811/tcp open  unknown      <- de quem é?
```

Perguntas na ordem: que processo? desde quando? quem instalou? quem usa? Se ninguém responder em um dia, combine com o time e bloqueie no firewall. Quem precisar aparece.

## Do lado da defesa

A detecção de versão conversa com o serviço de formas esquisitas. Aparece no registro:

- no SSH, conexões que caem antes do login;
- no site, pedidos com método estranho ou caminho que não existe;
- em bancos, erro de protocolo.

De uma origem **interna** e sem aviso, é motivo de telefonema.

- [ ] Todo serviço no inventário com programa, versão e dono.
- [ ] Nenhuma porta “desconhecida” com mais de uma semana.
- [ ] Comparação entre o que se vê de fora e o que o `ss` mostra.
- [ ] Cartaz sem versão onde der, **depois** de atualizar.

> [!nao] Laboratório local
>
> O SSH ficou alguns segundos em `127.0.0.1`, com uma chave criada na hora.

> [!atencao] Escolha uma porta estranha
>
> No próximo resultado, pegue só a mais esquisita e vá até o dono dela. Uma por semana ensina mais que ler a lista inteira.

## Fontes

- [Nmap: detecção de serviço e versão](https://nmap.org/book/vscan.html)
- [Nmap: `-sV`](https://nmap.org/book/man-version-detection.html)
