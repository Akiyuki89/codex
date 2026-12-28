> [!definicao]
>
> Uma **plataforma** é um conjunto de programas que só faz sentido junto: a porta de entrada, a aplicação, o trabalhador, o banco. Aqui, um arquivo descreve todos, e um comando põe tudo de pé em uma máquina só.

> [!analogia] A trupe de circo
>
> Trapezista, mágico e palhaço chegam cada um no **seu caminhão**, com tudo de que precisam. O apresentador sabe a ordem: primeiro a lona, depois a rede de proteção, só então o trapézio. Se o mágico adoece, entra outro com a mesma cartola, e o espetáculo **não para**.

```animacao
trupe-de-circo-docker
```

## O que vamos construir

Chega uma caixa para o apartamento 12. O porteiro registra, o morador recebe uma mensagem com um **código**, e só leva a caixa quem disser o código.

| Peça | Trabalho | Feita em |
| --- | --- | --- |
| `proxy` | Recebe todo mundo | Nginx |
| `portaria-azul` e `portaria-verde` | A mesma aplicação, em duas versões | Node.js |
| `avisador` | Manda as mensagens | Go |
| `banco` | Guarda | PostgreSQL |
| `migrar` | Prepara o banco e vai embora | Um script |

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Imagem inchada | Baixar 1,6 GB para trocar uma linha | Construção em estágios |
| Invasão que se espalha | Quem entra na portaria chega ao resto | Redes separadas e contêiner trancado |
| Senha vazada | Ela aparece em `docker inspect` e nos registros | Segredo entregue como arquivo |
| Ordem de partida | A aplicação sobe antes do banco e morre | Checagem de saúde e dependências |
| Atualização que derruba | Um segundo e meio sem ninguém atender | Duas cores e um proxy que vira |

## As pastas

```arvore
condominio/
├── compose.yaml  # a planta da plataforma
├── compose.treino.yaml  # um carteiro de mentira
├── exemplo.env
├── preparar.sh  # uma vez por servidor
├── atualizar.sh  # troca de versão
├── voltar.sh  # desfaz a troca
├── portaria/  # Node.js
├── avisador/  # Go
├── banco/  # tabelas e permissões
├── proxy/
├── testes/
└── medir/
```

## A primeira subida

```bash preparar.sh
#!/usr/bin/env bash
# Uma vez por servidor: sorteia as senhas e escolhe a primeira cor.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p segredos proxy/ativo
for quem in dono portaria avisador; do
  [[ -s segredos/senha_$quem ]] || openssl rand -hex 24 >"segredos/senha_$quem"
done
# O contêiner lê o arquivo com outro usuário. Quem protege é a pasta, fechada para os demais.
chmod 700 segredos && chmod 644 segredos/*
[[ -f .env ]] || cp exemplo.env .env
[[ -f proxy/ativo/portaria.conf ]] || echo 'server portaria-azul:3000;' >proxy/ativo/portaria.conf
```

```text exemplo.env
# Copiado para .env por preparar.sh. Quem muda estes valores é o atualizar.sh.
COR=azul
COMPOSE_PROFILES=${COR}
VERSAO_AZUL=1
VERSAO_VERDE=1
VERSAO_AVISADOR=1
```

```bash
chmod +x *.sh banco/*.sh testes/*.sh medir/*.sh
./preparar.sh
export COMPOSE_FILE=compose.yaml:compose.treino.yaml
docker compose build
docker compose up -d --wait
curl -d '{"apto":"12","descricao":"caixa azul"}' http://127.0.0.1:8080/encomendas
```

Antes do `build`, crie as listas exatas de pacotes: `npm install --package-lock-only` dentro de `portaria/` e, dentro de `avisador/`, `go mod init condominio/avisador` seguido de `go mod tidy`. Elas vão para o Git, para que toda construção use as mesmas versões.

Com as imagens prontas e o banco vazio, a plataforma inteira ficou de pé em **5,6 segundos** na nossa máquina.

## Aonde queremos chegar

| Situação | Jeito comum | Este projeto |
| --- | --- | --- |
| Imagem do avisador no disco | 640 MB | 16 MB |
| Reconstruir o avisador depois de mudar uma linha | 18,6 s | 3,2 s |
| Pedidos perdidos ao trocar de versão | 134 | 0 |

> [!atencao] Uma máquina é uma escolha
>
> Se ela parar, tudo para. Em troca, você opera com quatro scripts curtos e entende cada peça. Muita empresa vive bem assim. Quando um servidor não bastar, ou quando a parada dele custar caro, as mesmas imagens vão para o [Kubernetes](/tecnologias/kubernetes).
