> [!definicao]
>
> **Instalar o Redis** é colocar dois programas na máquina: o **redis-server**, que fica ligado guardando os dados, e o **redis-cli**, a janela em que você digita ordens para ele.

> [!analogia] Pendurar o quadro na parede
>
> Antes de escrever, o Beto precisa **comprar o quadro** de uma loja de confiança, **pendurar**, e fazer um risco de giz para ver se funciona. A loja é o **repositório oficial**. O selo que prova que o quadro é legítimo é a **chave de assinatura**. O risco de teste é o `PING`.

```animacao
pendurar-o-quadro-redis
```

## Ubuntu e Debian

O Ubuntu tem um pacote `redis` próprio, mas costuma ser antigo. Estes comandos usam o repositório do Redis. São os da documentação oficial; não os executamos aqui:

```bash
sudo apt-get install lsb-release curl gpg
curl -fsSL https://packages.redis.io/keys/deb | sudo gpg --dearmor --yes -o /usr/share/keyrings/redis-archive-keyring.gpg
sudo chmod 644 /usr/share/keyrings/redis-archive-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/redis-archive-keyring.gpg] https://packages.redis.io/deb $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/redis.list
sudo apt-get update
sudo apt-get install redis
```

Linha por linha:

1. Instala três ajudantes: um que diz qual é o seu Linux, um que baixa arquivos e um que confere assinaturas.
2. Baixa o **selo** do Redis e o guarda.
3. Deixa o arquivo do selo legível para o sistema.
4. Anota o endereço da loja, dizendo qual selo vale para ela.
5. Atualiza a lista de pacotes.
6. Instala.

> [!nao] Tutorial antigo falhando?
>
> Em dezembro de 2026, a chave antiga do repositório foi **comprometida e trocada**. Tutoriais que usam `packages.redis.io/gpg` agora dão o erro `NO_PUBKEY`. Use o endereço acima, com `/keys/deb`, e apague a chave antiga, como explica a documentação oficial.

## Ligar junto com a máquina

O `systemctl` é o programa do Linux que liga e desliga serviços:

```bash
sudo systemctl enable --now redis-server
sudo systemctl status redis-server
```

`enable` faz ligar com a máquina; `--now` liga já.

## Rocky Linux, AlmaLinux e Fedora

O repositório oficial tem pacotes para Rocky e Alma, instalados com `dnf`. Siga a página *Install using RPM* da documentação, que também traz a chave nova. No Fedora, o pacote do sistema atual costuma ser o **Valkey**, compatível com os comandos do dia a dia.

## macOS

Com o [Homebrew](https://brew.sh) instalado:

```bash
brew install redis
brew services start redis
```

A segunda linha deixa o Redis ligado sempre que você entrar no Mac. Para desligar, `brew services stop redis`.

## O teste

Em qualquer sistema, abra um terminal:

```bash
redis-cli PING
redis-cli INFO server | grep redis_version
```

```text saída
PONG
redis_version:8.10.3
```

`PONG` quer dizer "estou aqui". Agora confira se os recursos extras vieram:

```bash
redis-cli MODULE LIST | grep -A1 name | grep -vE 'name|--'
```

```text saída
vectorset
bf
timeseries
search
ReJSON
```

São os conjuntos de vetores, a busca, o Bloom, as séries temporais e o JSON. Se a lista vier vazia, a configuração em uso é antiga e não carrega os módulos.

## Se não respondeu

| Mensagem | O que fazer |
| --- | --- |
| `Could not connect … Connection refused` | O servidor não está ligado. Rode o `systemctl` ou o `brew services` |
| `command not found: redis-cli` | A instalação falhou, ou é preciso abrir outro terminal |
| `NOAUTH Authentication required` | Está ligado e pede senha |

> [!atencao] Instalado não é protegido
>
> De fábrica, o Redis instalado no sistema aceita conexões só da própria máquina, e assim deve ficar no começo. A **imagem oficial do Docker** é diferente: ela vem com essa proteção desligada. Nela, publique a porta só para você, com `-p 127.0.0.1:6379:6379`. Antes de abrir para a rede, leia o módulo de segurança desta trilha.
