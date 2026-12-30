> [!definicao]
>
> **TLS** é a criptografia do HTTPS: quem está no meio do caminho não lê nem altera. **Autenticação** é provar quem você é, aqui com usuário e senha. O Prometheus traz as duas, **desligadas**.

> [!analogia] A sala dos quadros de luz
>
> Todo prédio tem uma sala com os disjuntores de todos os apartamentos. Ela não guarda joias, então muita gente deixa **destrancada**. Só que, dali, se vê quem está em casa, quem viajou, e dá para apagar o prédio. É por isso que a porta tem chave.

```animacao
sala-dos-disjuntores
```

## O que há para proteger

“São só números.” Sem senha, quem chega à porta 9090 pode:

- ler nomes de servidores, versões, rotas e volume de vendas;
- ver a configuração inteira, em **Status**;
- rodar consultas pesadas até derrubar o servidor;
- com `--web.enable-lifecycle`, **desligá-lo** à distância; com `--web.enable-admin-api`, **apagar** dados.

Essas duas opções vêm desligadas. Ligue só se precisar, e nunca sem senha.

## O arquivo

A senha entra como **hash** *bcrypt*, um embaralhado que não volta ao original. Para gerar:

```bash
htpasswd -nBC 10 sol
```

O programa pergunta a senha e imprime `sol:$2y$10$...`. O arquivo junta certificado e usuários:

```yaml web-config.yml
tls_server_config:
  cert_file: prometheus.crt
  key_file: prometheus.key

basic_auth_users:
  sol: $2y$10$...
```

Confira e suba:

```bash
promtool check web-config web-config.yml
prometheus --config.file=prometheus.yml --web.config.file=web-config.yml
```

```text saída
web-config.yml SUCCESS
```

## Bater na porta

Cinco tentativas, da pior para a melhor:

```text saída
http,  sem senha      400   Client sent an HTTP request to an HTTPS server.
https, sem conferir   000  curl parou com o erro 60
https, sem senha      401   Unauthorized
https, senha errada   401
https, senha certa    200
```

A segunda linha é o `curl` recusando um certificado que ninguém confiável assinou. Resista ao `-k`, que desliga a conferência. Informe a autoridade certa com `--cacert`.

## E ele se trancou do lado de fora

A coleta que o Prometheus faz **de si mesmo** parou:

```text saída
down: server returned HTTP status 400 Bad Request
```

É o susto mais comum. **Todos** os que falavam com ele precisam da chave nova: ele mesmo, o Grafana, outro Prometheus que o vigia. Do lado de quem coleta:

```yaml
scrape_configs:
  - job_name: prometheus
    scheme: https
    tls_config:
      ca_file: prometheus.crt
    basic_auth:
      username: sol
      password_file: senha.txt
    static_configs:
      - targets: ["localhost:9090"]
```

```text saída
up 
```

Use `password_file`, e não `password`. Assim a senha não vai para o Git junto com a configuração.

## Os outros também

O **mesmo formato** de arquivo, com a mesma opção `--web.config.file`, vale para Alertmanager, Node Exporter, Pushgateway e outros exporters oficiais. O Alertmanager merece atenção: sem senha, qualquer um cria um **silêncio** e cala os alertas.

## Certificado dos dois lados

Entre máquinas, dá para trocar a senha por certificado. O servidor passa a exigir um do visitante:

```yaml
tls_server_config:
  cert_file: prometheus.crt
  key_file: prometheus.key
  client_auth_type: RequireAndVerifyClientCert
  client_ca_file: autoridade-interna.crt
```

Chama-se **mTLS**. Compensa quando já existe quem emita e renove certificados sozinho.

## O que ele não tem

O Prometheus não conhece **papéis**. Quem entra vê tudo. Se cada time só pode ver o seu, é preciso outra peça na frente: o [Grafana](/conceitos/papeis-no-grafana) ou um proxy com login.

## Na ordem

- [ ] Porta **fechada** para a internet, sempre
- [ ] Senha e TLS quando o caminho passa por rede que não é só sua
- [ ] `password_file` com permissão só para o usuário do serviço
- [ ] Alerta para certificado perto de vencer
- [ ] Nada de `insecure_skip_verify: true` definitivo

> [!nao] Trocar a senha sem parar
>
> O arquivo `web-config.yml` é relido a cada pedido. Dá para acrescentar o usuário novo, atualizar quem consulta e só então tirar o velho.

> [!atencao] bcrypt pesa de propósito
>
> Cada conferência gasta um pouco de processador, para atrapalhar quem tenta adivinhar. O custo 10 basta. Com 14, cada senha nova demora perto de um segundo.
