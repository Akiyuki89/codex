> [!definicao]
>
> A ideia: o que você faz à mão no servidor vira um **script**. O GitHub Actions entra por SSH e roda esse script depois dos testes.

> [!analogia] A troca de turno na enfermaria
>
> O novo turno assume, e o antigo **espera na porta** até o primeiro paciente ser atendido. Se o novo não dá conta, o antigo volta na hora.

```animacao
troca-de-turno-vps
```

## 1. O script no VPS

```bash /home/deploy/publicar.sh
#!/usr/bin/env bash
set -euo pipefail

cd "$HOME/recados"
antes=$(git rev-parse HEAD)

git pull --ff-only
cd api
npm ci --omit=dev
pm2 reload recados-api --update-env

for tentativa in 1 2 3 4 5; do
  sleep 2
  if curl -fsS http://127.0.0.1:3000/saude; then
    echo " versão $(git rev-parse --short HEAD) no ar"
    exit 0
  fi
done

echo "A versão nova não respondeu. Voltando." >&2
git reset --hard "$antes"
npm ci --omit=dev
pm2 reload recados-api --update-env
exit 1
```

Testei com duas versões, uma boa e uma quebrada de propósito:

```text
{"ok":true} versão 96a8fe7 no ar

curl: (7) Failed to connect to 127.0.0.1 port 3000
A versão nova não respondeu. Voltando.
HEAD is now at 96a8fe7 v2 boa
```

Na segunda, a API voltou para a versão boa sozinha. Ela ficou fora por cerca de dez segundos, o tempo das cinco tentativas.

O `git reset --hard` apaga mudanças feitas direto no servidor. Nunca edite código lá.

## 2. Uma chave para o robô

No seu computador:

```bash
ssh-keygen -t ed25519 -f robo-recados -N "" -C "github-actions"
ssh-copy-id -i robo-recados.pub deploy@203.0.113.10
ssh-keyscan -t ed25519 203.0.113.10
```

No GitHub, em **Settings**, **Secrets and variables**, **Actions**:

| Tipo | Nome | Valor |
| --- | --- | --- |
| Secret | `VPS_CHAVE` | O arquivo `robo-recados`, inteiro |
| Variable | `VPS_HOST` | `203.0.113.10` |
| Variable | `VPS_IDENTIDADE` | A linha que o `ssh-keyscan` mostrou |

Depois apague os dois arquivos da chave do seu computador.

## 3. O fluxo

```yaml .github/workflows/vps.yml
name: Publicar no VPS
on:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: vps

jobs:
  publicar:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - name: Testar a API
        working-directory: api
        run: npm ci && npm test
      - name: Construir o front
        working-directory: web
        run: npm ci && npm run build
        env:
          VITE_API_URL: https://api.recados.exemplo.com
      - name: Preparar o SSH
        run: |
          install -m 700 -d ~/.ssh
          printf '%s\n' "$CHAVE" > ~/.ssh/id_ed25519
          chmod 600 ~/.ssh/id_ed25519
          printf '%s\n' "$IDENTIDADE" > ~/.ssh/known_hosts
        env:
          CHAVE: ${{ secrets.VPS_CHAVE }}
          IDENTIDADE: ${{ vars.VPS_IDENTIDADE }}
      - name: Publicar a API
        run: ssh deploy@${{ vars.VPS_HOST }} 'bash publicar.sh'
      - name: Publicar o front
        run: rsync -a --delete web/dist/ deploy@${{ vars.VPS_HOST }}:/srv/recados/web/
```

A API vai **antes** do front: o front novo pode precisar de uma rota nova. O script foi testado; o fluxo inteiro, com um VPS de verdade, não.

## Com Docker Compose

Troque o miolo do script por:

```bash
git pull --ff-only
docker compose up -d --build --wait
```

O `--wait` só termina bem se todos ficarem saudáveis.

A Hostinger também tem uma action própria, `hostinger/deploy-on-vps`, que usa a chave de API do painel e o Docker Manager, sem SSH.

> [!sim] Cada robô, uma chave
>
> Para cortar o acesso, apague uma linha em `~/.ssh/authorized_keys`.

> [!nao] `StrictHostKeyChecking=no`
>
> O robô aceita qualquer máquina que responda naquele número, e entrega o seu código a ela.

> [!atencao] Dois donos do mesmo lugar
>
> O `rsync --delete` apaga do destino o que não está na origem. Uploads de usuário nunca moram na pasta do front.
