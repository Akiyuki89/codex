## Conferir a configuração

O **CIS Docker Benchmark** é uma lista pública de boas práticas para a máquina, o daemon e os containers. O Trivy confere arquivos e imagens sem você ler tudo:

```bash
trivy config .                              # Dockerfile, Kubernetes, Terraform
trivy image --compliance docker-cis-1.6.0 minha-api
```

## Regras que barram

- **No CI:** nada de `latest`, nada de root, só bases da lista aprovada.
- **No registry:** tags imutáveis e varredura automática.
- **No cluster:** só imagens assinadas, e nunca `privileged`.

> [!sim] Uma base do time
>
> Mantenha duas ou três imagens base aprovadas e atualizadas. Fica mais fácil do que revisar o Dockerfile de cada projeto.

## Perceber algo estranho

O **Falco** observa as chamadas do kernel e avisa quando algo foge do normal:

- Um `sh` aberto em um container de produção.
- Um processo lendo `/etc/shadow`.
- Uma conexão para um endereço desconhecido.

## Suspeita de invasão

```fluxo
Isolar: tirar da rede, sem desligar
Guardar as provas: logs, inspect, diff
Congelar: docker pause
Trocar todas as senhas que ele conhecia
Subir um limpo, de uma imagem confiável
Descobrir por onde entrou
```

```bash
docker network disconnect loja api
docker logs api > api.log 2>&1
docker inspect api > api.json
docker diff api > api.diff
docker pause api
docker export api > api.tar
```

> [!nao] `docker rm -f` no susto
>
> Vão embora os arquivos do invasor, os processos e a chance de saber o que ele levou.

> [!atencao] Reiniciar não expulsa ninguém
>
> Se a porta de entrada foi uma falha na aplicação, o container novo tem a mesma. Corrija antes de voltar.
