## Um modelo

```text RUNBOOK.md
# loja-api

O que faz:     API de pedidos
Se cair:       ninguém finaliza compra
Onde roda:     servidor loja-1, /srv/loja
Painel:        (link)      Logs: (link)

## Está de pé?
docker compose ps
curl -fsS https://api.exemplo.com/health

## Voltar a versão
export TAG=<versão anterior>
docker compose pull api && docker compose up -d --wait api

## Problemas conhecidos
- 502 depois do deploy: o proxy guardou o IP antigo. Reinicie o proxy.
- Disco cheio: ver "Limpar espaço".

## Quem chamar
Time de pagamentos, depois a pessoa de infraestrutura
```

> [!dominio]
>
> Primeiro **restaure** o serviço. Depois, com calma, descubra a causa.

## A rotina

| Quando | O quê |
| --- | --- |
| **Toda semana** | Reconstruir imagens com a base atualizada, olhar o scanner |
| **Todo mês** | `docker system df`, limpar imagens antigas, atualizar o Docker |
| **Todo trimestre** | Restaurar um backup de verdade, ensaiar a volta de versão |

## Atualizar o Docker

```bash
sudo apt update
sudo apt install --only-upgrade docker-ce docker-ce-cli containerd.io
docker version
```

> [!atencao] Os containers param
>
> A atualização reinicia o daemon. Sem `live-restore`, os containers param junto e voltam pela política de restart. Quem está com `no` **não volta**. Leia as notas da versão antes de pular para uma maior.
