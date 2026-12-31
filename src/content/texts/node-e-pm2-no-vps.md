> [!definicao]
>
> **PM2** é um gerente de programas Node. Ele liga a API em segundo plano, guarda o log e religa quando ela cai.

> [!analogia] A babá eletrônica
>
> O bebê dorme, e você sai do quarto. A babá eletrônica **fica ouvindo**: chorou, alguém vai lá. Sem ela, você teria de passar a noite sentado ao lado do berço, com o terminal aberto.

```animacao
baba-eletronica-vps
```

## 1. O Node

```bash
curl -fsSL https://deb.nodesource.com/setup_24.x -o nodesource.sh
less nodesource.sh
sudo bash nodesource.sh
sudo apt install -y nodejs git
node --version
```

No teste com Ubuntu 24.04, apareceu `v24.24.0`.

## 2. A API

```bash
git clone https://github.com/ana/recados.git
cd recados/api
npm ci --omit=dev
```

Repositório privado? Crie uma chave no VPS e cadastre em **Deploy keys**, no GitHub, só com leitura.

## 3. As variáveis

```bash
nano .env
chmod 600 .env
```

```properties api/.env
HOST=127.0.0.1
PORT=3000
WEB_URL=https://recados.exemplo.com
```

O `chmod 600` deixa só você ler o arquivo.

## 4. Ligar com o PM2

```bash
sudo npm install -g pm2
pm2 start index.js --name recados-api --node-args="--env-file=.env"
curl http://127.0.0.1:3000/saude
```

O `--env-file` é do próprio Node: ele lê o arquivo sem pacote extra.

## 5. Voltar sozinha depois do reinício

```bash
pm2 save
pm2 startup
```

O `pm2 startup` **imprime um comando** com `sudo`. Copie, cole e rode. Sem isso, a API não volta quando a máquina reinicia.

## O dia a dia

| Comando | Faz |
| --- | --- |
| `pm2 ls` | Lista os programas |
| `pm2 logs recados-api` | Mostra o log |
| `pm2 reload recados-api` | Liga com o código novo |
| `pm2 monit` | Processador e memória ao vivo |
| `pm2 delete recados-api` | Tira da lista |

## Atualizar

```bash
cd ~/recados && git pull
cd api && npm ci --omit=dev
pm2 reload recados-api
```

Em [deploy com GitHub Actions](/conceitos/deploy-no-vps-com-github-actions), isso vira automático.

> [!sim] Limite o tamanho do log
>
> `pm2 install pm2-logrotate`. Sem isso, um log cresce até encher o disco.

> [!nao] `npm start &` e fechar a janela
>
> O programa pode morrer junto com a sessão, ninguém religa, e não há log.

> [!atencao] PM2 ou systemd?
>
> O Linux já traz o [systemd](/conceitos/criando-um-servico-systemd), que faz o mesmo sem instalar nada. PM2 é mais prático com vários projetos Node. Escolha um, e não os dois para a mesma API.
