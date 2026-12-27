> [!definicao]
>
> Um [Droplet](/conceitos/droplets) não sabe publicar sozinho. Aqui, o GitHub constrói a imagem, entra no servidor por **SSH** e manda trocar a versão. É o caminho mais comum em projetos pequenos com um servidor só.

> [!analogia] O entregador com crachá de um dia
>
> O prédio não deixa a porta aberta porque talvez venha uma entrega. O entregador recebe um **crachá que vale hoje**, entra pela porta de serviço, deixa o pacote e sai. Na saída, o crachá é cortado, **mesmo que o pacote tenha caído no chão**.

```animacao
entregador-com-cracha-digitalocean
```

## Preparar o servidor, uma vez

```bash
# no Droplet, como administradora
sudo adduser --disabled-password --gecos "" entrega
sudo usermod -aG docker entrega
sudo install -d -m 700 -o entrega -g entrega /home/entrega/.ssh
sudo install -d -o entrega -g entrega /srv/quiosque
```

```bash
# no seu computador
ssh-keygen -t ed25519 -f chave-entrega -N "" -C "github-entrega"
ssh-keyscan -t ed25519 203.0.113.10 > host-conhecido
```

Ponha `chave-entrega.pub` em `/home/entrega/.ssh/authorized_keys`. Nos segredos do GitHub entram a chave privada (`CHAVE_ENTREGA`) e o conteúdo de `host-conhecido` (`HOST_CONHECIDO`), que é a identidade do servidor. Compare-a com o que o próprio servidor mostra em `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`.

Quem está no grupo `docker` manda na máquina quase como `root`. A chave é só deste servidor e deste uso.

## O script de troca

```bash trocar.sh
#!/usr/bin/env bash
set -euo pipefail
cd /srv/quiosque

nova="$1"
antiga="$(cat versao-atual 2>/dev/null || true)"

subir() {
  VERSAO="$1" docker compose up -d --wait --wait-timeout 60 api
}

docker pull "registry.digitalocean.com/quiosque/api:$nova"

if subir "$nova" && curl -fsS --retry 5 --retry-connrefused \
    http://127.0.0.1:3000/saude > /dev/null; then
  echo "$nova" > versao-atual
  docker image prune -af --filter "until=168h"
  echo "no ar: $nova"
else
  echo "a versão $nova falhou" >&2
  if [ -n "$antiga" ]; then subir "$antiga"; fi
  exit 1
fi
```

No `compose.yaml`, a imagem usa `${VERSAO}`. O servidor precisa ter feito `docker login` no [registro](/conceitos/container-registry-da-digitalocean) com um token **só de leitura**.

## A esteira

```yaml .github/workflows/droplet.yml
name: publicar-droplet
on:
  push:
    branches: [main]

permissions:
  contents: read

concurrency: producao

env:
  SERVIDOR: 203.0.113.10
  FIREWALL: ${{ vars.ID_DO_FIREWALL }}

jobs:
  publicar:
    runs-on: ubuntu-latest
    environment: producao
    steps:
      - uses: actions/checkout@v7
      - uses: digitalocean/action-doctl@v2
        with:
          token: ${{ secrets.DIGITALOCEAN_ACCESS_TOKEN }}

      - name: Construir e enviar a imagem
        run: |
          doctl registry login --expiry-seconds 1200
          docker build -t "registry.digitalocean.com/quiosque/api:$GITHUB_SHA" .
          docker push "registry.digitalocean.com/quiosque/api:$GITHUB_SHA"

      - name: Abrir a porta para este robô
        run: |
          ip="$(curl -fsS https://api.ipify.org)"
          echo "REGRA=protocol:tcp,ports:22,address:$ip/32" >> "$GITHUB_ENV"
          doctl compute firewall add-rules "$FIREWALL" \
            --inbound-rules "protocol:tcp,ports:22,address:$ip/32"

      - name: Trocar a versão
        env:
          CHAVE: ${{ secrets.CHAVE_ENTREGA }}
          HOST: ${{ secrets.HOST_CONHECIDO }}
        run: |
          mkdir -p ~/.ssh
          install -m 600 /dev/null ~/.ssh/chave
          echo "$CHAVE" > ~/.ssh/chave
          echo "$HOST" > ~/.ssh/known_hosts
          ssh -i ~/.ssh/chave "entrega@$SERVIDOR" \
            "/srv/quiosque/trocar.sh $GITHUB_SHA"

      - name: Fechar a porta
        if: always() && env.REGRA != ''
        run: doctl compute firewall remove-rules "$FIREWALL" --inbound-rules "$REGRA"
```

`if: always()` fecha a porta mesmo quando o passo anterior falha. O endereço do robô muda a cada execução, por isso a regra nasce e morre com ela. O token precisa de escopos do registro e de `firewall:update`.

## Sem abrir porta nenhuma

Se preferir não deixar ninguém entrar, inverta: um [timer do systemd](/conceitos/systemd-timers) no Droplet consulta o registro e se atualiza. É mais fechado e mais lento para avisar que falhou. Outra saída é um *runner* do GitHub instalado dentro da sua VPC.

## Haverá um soluço

Com um contêiner só, há alguns segundos sem resposta na troca. Para zero parada, use dois Droplets atrás de um [balanceador](/conceitos/balanceadores-da-digitalocean), um por vez, ou passe para o [App Platform](/conceitos/app-platform).

> [!nao] StrictHostKeyChecking=no
>
> Muitos tutoriais desligam a conferência do servidor. Assim, o robô entrega a versão para qualquer um que se passe por ele. Guarde a identidade no segredo, como acima.

> [!atencao] Se o cancelamento for bruto
>
> Se o GitHub derrubar a execução no meio, a regra pode ficar aberta. Uma vez por semana, liste as regras do firewall e apague as que sobraram.
