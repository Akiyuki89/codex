> [!definicao]
>
> O Redis foi feito para **Linux e macOS**. No Windows, você o coloca dentro de um pequeno Linux, de um destes jeitos: **Docker**, que roda programas em caixas prontas, ou **WSL**, o Linux que a Microsoft oferece dentro do Windows.

> [!analogia] O quadro que só cabe em parede de tijolo
>
> O quadro do Beto precisa de **parede de tijolo** (Linux). A loja nova é toda de **vidro** (Windows). Ele não troca de quadro: traz uma **parede pronta sobre rodinhas**, com o quadro já pendurado (Docker), ou **constrói uma parede** no canto da loja (WSL).

```animacao
parede-na-loja-redis
```

## Caminho 1: Docker

Indicado se você já usa contêineres ou quer testar sem instalar nada no sistema.

1. Instale o **Docker Desktop** e abra.
2. Em um terminal do Windows (PowerShell), rode:

```bash
docker run -d --name meu-redis -p 127.0.0.1:6379:6379 redis:8-alpine
docker exec -it meu-redis redis-cli
```

| Parte | O que faz |
| --- | --- |
| `-d` | Deixa rodando ao fundo |
| `--name meu-redis` | Dá um nome para você usar depois |
| `-p 127.0.0.1:6379:6379` | Liga a porta do Windows à da caixa, só para esta máquina |
| `redis:8-alpine` | A imagem oficial, na versão 8 |
| `docker exec -it … redis-cli` | Abre a janela de comandos dentro da caixa |

Para parar e voltar: `docker stop meu-redis` e `docker start meu-redis`. Para os dados sobreviverem à troca da caixa, use um volume, como em [Redis com Docker](/conceitos/redis-com-docker).

## Caminho 2: WSL

Indicado se você quer um Linux de verdade para programar.

1. Abra o **PowerShell como administrador** e rode:

```bash
wsl --install
```

2. Reinicie o computador. Abra o **Ubuntu** no menu Iniciar e crie um usuário.
3. Dentro dele, siga os passos de [instalação no Ubuntu](/conceitos/instalar-redis-no-linux-e-macos).
4. Ligue o serviço com `sudo systemctl enable --now redis-server`.

## Conferindo

Nos dois caminhos, dentro do `redis-cli`:

```text conversa
> PING
PONG
> SET teste "funciona no Windows"
OK
> GET teste
"funciona no Windows"
```

## Programas do Windows enxergam?

Sim. Tanto o Docker quanto o WSL 2 levam o `localhost` do Windows até o Linux. Seu programa em Node.js ou Python, rodando no Windows, conecta em `localhost:6379`.

## Qual dos dois

```ramos
O que combina com você?
Quero só um Redis, sem mexer no sistema -> Docker
Uso contêineres no trabalho -> Docker
Programo em Linux todo dia -> WSL
Meu computador é antigo e tem pouca memória -> WSL, que costuma pesar menos
```

> [!nao] E o "Redis para Windows" que aparece na busca?
>
> Houve uma versão mantida pela Microsoft, parada na série 3, de 2016. Faltam nela quase todos os recursos desta trilha e dez anos de correções de segurança. Existem produtos pagos compatíveis, como o Memurai, para quem precisa de Windows puro.

> [!atencao] O -p sem endereço abre para a rede
>
> Escrever `-p 6379:6379`, sem `127.0.0.1:` na frente, deixa a porta visível para outros aparelhos da rede. Em casa ou no café, prefira sempre a forma completa.
