> [!definicao]
>
> ***Service discovery***, ou descoberta de serviços, é o jeito de o Prometheus **saber sozinho** quais alvos existem agora. Em vez de uma lista fixa no arquivo, ele pergunta a alguém que sempre sabe: o Docker, o Kubernetes, o DNS, a nuvem ou um simples arquivo.

> [!analogia] A lista de convidados na portaria
>
> Se o porteiro tem um papel impresso de manhã, quem foi convidado à tarde não entra. Se ele olha uma **lista na tela, atualizada pela recepção**, basta a recepção digitar o nome. Ninguém precisa trocar o porteiro.

```animacao
lista-na-tela-da-portaria
```

## Por que a lista fixa quebra

Em uma sexta movimentada, a pizzaria liga três cópias extras da API. À meia-noite, desliga. Com endereços escritos à mão:

- as três novas trabalham **sem ninguém olhar**;
- depois de desligadas, viram três alvos “caídos”, e o alerta acorda a Sol à toa.

## O jeito mais simples: um arquivo

O Prometheus vigia um arquivo com a lista. Quem escreve nele pode ser qualquer coisa: um script, uma ferramenta de instalação, uma pessoa.

```yaml prometheus.yml
global:
  scrape_interval: 5s

scrape_configs:
  - job_name: pizzaria
    file_sd_configs:
      - files: ["alvos/*.json"]
```

```json alvos/api.json
[
  {
    "targets": ["localhost:8001"],
    "labels": { "loja": "centro" }
  }
]
```

```text saída
up{instance="localhost:8001", job="pizzaria", loja="centro"} => 1
```

Agora, com o Prometheus **ligado**, trocamos o arquivo por um com a segunda cópia. Segundos depois, sem reiniciar nada:

```text saída
up{instance="localhost:8001", job="pizzaria", loja="centro"} => 1
up{instance="localhost:8002", job="pizzaria", loja="centro"} => 1
```

E se a primeira for retirada da lista?

```text saída
up{instance="localhost:8002", job="pizzaria", loja="centro"} => 1
```

Ela não aparece com valor 0. Ela **deixa de existir** para o Prometheus. É a diferença entre “devia estar aqui e não respondeu” e “não é mais da casa”.

Quem gera o arquivo deve escrever em um nome temporário e depois **renomear**. Assim o Prometheus nunca lê uma lista pela metade.

## As descobertas prontas

O Prometheus sabe conversar com dezenas de fontes. As mais usadas:

| Bloco | A quem ele pergunta |
| --- | --- |
| `file_sd_configs` | um arquivo |
| `http_sd_configs` | um endereço seu, que devolve a lista em JSON |
| `dns_sd_configs` | o DNS, que traduz nomes em endereços |
| `docker_sd_configs` | o Docker da máquina |
| `kubernetes_sd_configs` | o Kubernetes |
| `ec2_sd_configs`, `azure_sd_configs`, `gce_sd_configs` | as nuvens |
| `consul_sd_configs` | o Consul, um catálogo de serviços |

Um exemplo com DNS. No Docker Compose, o nome do serviço responde com o endereço de **todas** as cópias:

```yaml
  - job_name: pizzaria
    dns_sd_configs:
      - names: ["api"]
        type: A
        port: 9100
        refresh_interval: 15s
```

## O que vem junto

Cada descoberta traz informações extras em rótulos que começam com `__meta_`. No Docker, por exemplo, `__meta_docker_container_name` é o nome do contêiner. No Kubernetes, há o nome do *pod*, o *namespace* e muito mais.

Esses rótulos **somem** depois da descoberta. Para guardar algum, é preciso copiá-lo para um rótulo comum. É o trabalho do **relabeling**.

Quer ver o que foi descoberto e o que sobrou? A página `localhost:9090/service-discovery` mostra os dois lados, antes e depois.

## Qual usar

1. **Poucas máquinas fixas:** a lista à mão. Simples e clara.
2. **Máquinas criadas por uma ferramenta**, como Ansible ou Terraform: ela escreve o arquivo do `file_sd`.
3. **Kubernetes:** a descoberta própria ou, melhor, o Prometheus Operator.
4. **Um catálogo seu**, em planilha ou sistema interno: um pequeno endereço para o `http_sd`.

> [!nao] Achar que alvo sumido gera alerta
>
> `up == 0` só pega quem **está na lista** e não responde. Se a descoberta parar de listar todo mundo, nada fica vermelho. Crie também um alerta para “menos cópias do que o esperado” ou com `absent(up{job="pizzaria"})`.

> [!atencao] Descobrir tudo é visitar tudo
>
> A descoberta do Kubernetes sem filtro tenta coletar **cada** porta de cada *pod*, inclusive as que não falam a língua do Prometheus. Sempre combine com uma regra que diga quem fica.
