> [!definicao]
>
> **Redis Insight** é um programa com janelas e botões para **ver e mexer** nos dados do Redis. É feito pela própria empresa do Redis e não custa nada para uso comum. Ele não guarda os dados: só se conecta a um Redis que já existe.

> [!analogia] A câmera apontada para o quadro
>
> No balcão, a Ana lê o quadro e responde perguntas. O Redis Insight é uma **câmera** ligada a uma televisão na sala do Beto: ele **vê o quadro inteiro**, com zoom e cores, sem perguntar item por item. E a câmera tem um bracinho com giz e apagador, então **mexer ali muda o quadro de verdade**.

```animacao
camera-no-quadro-redis
```

## Instalar

Há instaladores para Windows, macOS e Linux, também nas lojas da Microsoft e da Apple, no Snapcraft e no Flathub. Com Docker, é um comando, tirado da documentação oficial:

```bash
docker run -d --name redisinsight -p 127.0.0.1:5540:5540 redis/redisinsight:latest
```

Depois, abra `http://localhost:5540` no navegador. Acrescentamos `127.0.0.1:` para a tela ficar visível só na sua máquina.

Este artigo segue a documentação oficial. Não rodamos o Insight no nosso laboratório, então aqui não há telas reais, só o mapa do que você vai encontrar.

## Conectar

1. Clique em **Add Redis database**.
2. Preencha **host**, **porta**, e usuário e senha, se houver.
3. Dê um apelido: "Redis da minha máquina".

Se o Insight está em um contêiner e o Redis também, `localhost` não serve: cada caixa tem o seu. Coloque os dois na mesma rede do Docker e use o **nome do contêiner** do Redis como host.

## O que há em cada canto

| Canto | Para quê | Comando parecido |
| --- | --- | --- |
| **Browser** | Ver as chaves em árvore, abrir, editar, mudar o prazo | `SCAN`, `TYPE`, `TTL` |
| **Workbench** | Escrever comandos com sugestões | `redis-cli` |
| **CLI** | Um terminal pequeno, no rodapé | `redis-cli` |
| **Profiler** | Ver cada comando chegando, ao vivo | `MONITOR` |
| **Slow Log** | Os comandos que demoraram | `SLOWLOG GET` |
| **Database Analysis** | Quem ocupa mais memória | `MEMORY USAGE` |
| **Pub/Sub** | Assinar canais e mandar avisos | `SUBSCRIBE`, `PUBLISH` |

## A árvore nasce do nome das chaves

O Browser agrupa pelo **dois-pontos**. Estas quatro chaves:

```text conversa
> SET cliente:7:nome "Rosa"
OK
> SET cliente:7:bairro "Centro"
OK
> SET cliente:8:nome "Ivo"
OK
> SET cardapio:hoje "calabresa"
OK
```

aparecem assim:

```arvore
cardapio
└── hoje
cliente
├── 7
│   ├── bairro
│   └── nome
└── 8
    └── nome
```

É um bom motivo para nomear com capricho. Chaves como `c7n` ficariam todas soltas.

## Um primeiro passeio

1. No terminal, crie as quatro chaves acima.
2. No Browser, clique em atualizar e abra a pasta `cliente`.
3. Clique em `cliente:7:nome` e mude para "Dona Rosa".
4. No terminal, rode `GET cliente:7:nome`. O valor mudou lá também.
5. Abra a **Database Analysis** e veja quem ocupa mais espaço.

> [!nao] Alternativas
>
> O `redis-cli` resolve tudo sem janela nenhuma. No VS Code, há a extensão oficial *Redis for VS Code*. E existem programas da comunidade, com licenças próprias.

> [!atencao] Use um usuário só de leitura em produção
>
> Na tela, apagar é um clique. Crie um usuário do Redis que **só lê** e conecte o Insight com ele. O módulo de segurança mostra como. E evite deixar o Profiler aberto em servidor movimentado: ele usa o `MONITOR`, que pesa bastante.
