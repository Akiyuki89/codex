> [!definicao]
>
> Instalar o Grafana é ligar **um programa** que abre um site na porta **3000**. Ele não precisa de banco de dados à parte: guarda dashboards e usuários em um arquivo próprio.

> [!analogia] O apartamento alugado
>
> A chave que vem com o contrato é igual para todo mundo: **troque a fechadura** no primeiro dia. Seus móveis ficam em um **depósito** com o seu nome, e se mudar de prédio eles vão junto. E ninguém deixa a porta da frente **aberta para a rua**.

```animacao
apartamento-alugado
```

## Com Docker Compose

```yaml compose.yaml
services:
  grafana:
    image: grafana/grafana:13.4.1
    ports: ["127.0.0.1:3000:3000"]
    environment:
      GF_SECURITY_ADMIN_PASSWORD__FILE: /run/secrets/senha_grafana
      GF_USERS_ALLOW_SIGN_UP: "false"
    secrets: [senha_grafana]
    volumes:
      - grafana:/var/lib/grafana
    restart: unless-stopped

secrets:
  senha_grafana:
    file: ./senha_grafana.txt

volumes:
  grafana:
```

```bash
openssl rand -base64 24 > senha_grafana.txt
docker compose up -d
```

- **A versão é fixa**, `13.4.1`, e não `latest`. Você escolhe o dia de atualizar.
- **`127.0.0.1:`** deixa a porta visível só para a própria máquina.
- **O volume** guarda dashboards, usuários e histórico. Sem ele, remover o contêiner apaga tudo.
- **`__FILE`** no fim do nome faz o Grafana ler o valor de um arquivo. A senha não aparece no `compose.yaml`.

## No Ubuntu ou Debian

```bash
sudo mkdir -p /etc/apt/keyrings
wget -q -O - https://apt.grafana.com/gpg.key | gpg --dearmor \
  | sudo tee /etc/apt/keyrings/grafana.gpg > /dev/null
echo "deb [signed-by=/etc/apt/keyrings/grafana.gpg] https://apt.grafana.com stable main" \
  | sudo tee /etc/apt/sources.list.d/grafana.list

sudo apt update && sudo apt install grafana
sudo systemctl enable --now grafana-server
```

Ele vira um serviço chamado `grafana-server` e liga junto com a máquina.

## Está no ar?

```bash
curl -s http://localhost:3000/api/health
```

```json resposta
{
  "database": "ok",
  "version": "13.4.1"
}
```

Abra `http://localhost:3000`. Se você não definiu uma senha, o usuário é **`admin`** e a senha também é **`admin`**. A primeira tela pede para trocar. **Não clique em pular.**

## Onde mora cada coisa

| | Docker | Ubuntu |
| --- | --- | --- |
| Configuração | variáveis `GF_…` | `/etc/grafana/grafana.ini` |
| Dados | `/var/lib/grafana` | `/var/lib/grafana` |
| Registro (log) | `docker compose logs` | `journalctl -u grafana-server` |

O que há na pasta de dados de uma instalação nova:

```text
grafana.db    um arquivo SQLite: usuários, dashboards, pastas
plugins/      o que você instalar depois
```

## Configurar por variável

Toda opção do `grafana.ini` vira variável com a mesma regra: **`GF_`**, a seção, a opção, em maiúsculas.

```text
[server]                         GF_SERVER_ROOT_URL
root_url = https://...

[auth.anonymous]                 GF_AUTH_ANONYMOUS_ENABLED
enabled = false
```

Ponto vira sublinhado.

### Para mudar no primeiro dia

- [ ] **Senha do admin**, com um valor longo e sorteado.
- [ ] **`GF_SERVER_ROOT_URL`**, com o endereço público. Sem isso, os links dos alertas apontam para `localhost`.
- [ ] **`GF_USERS_ALLOW_SIGN_UP=false`**, para ninguém criar conta sozinho. Já é o padrão; confirme.
- [ ] **HTTPS** na frente, com um [proxy reverso](/conceitos/nginx-como-proxy-reverso).

## Esqueci a senha do admin

```bash
docker compose exec grafana grafana cli admin reset-admin-password nova-senha
```

A variável `GF_SECURITY_ADMIN_PASSWORD` só vale na **primeira** vez que ele liga. Mudá-la depois não troca a senha de um usuário que já existe.

## Quanto ele gasta

Pouco disco e pouca CPU. A memória fica em algumas centenas de megabytes. O trabalho pesado é do Prometheus, que faz as contas, e do navegador de quem olha.

> [!nao] Porta 3000 aberta na internet
>
> Robôs procuram por ela o dia inteiro e tentam `admin/admin` primeiro. Um Grafana invadido entrega o mapa da sua infraestrutura.

> [!atencao] Para mais de um servidor
>
> O arquivo SQLite atende bem uma instalação só. Para duas cópias do Grafana ao mesmo tempo, troque por PostgreSQL ou MySQL, com as variáveis `GF_DATABASE_…`.
