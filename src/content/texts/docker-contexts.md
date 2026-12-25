A CLI pode conversar com qualquer daemon. Um **context** é o endereço dele com um apelido.

```ramos
docker CLI
default: esta máquina
homologacao: servidor por SSH
producao: servidor por SSH
```

## Criar e usar

```bash
docker context create homologacao \
  --docker "host=ssh://deploy@homolog.exemplo.com"

docker context ls                    # o * marca o atual
docker --context homologacao ps      # só este comando
docker context use homologacao       # daqui para a frente
docker context use default           # volta
```

O SSH usa as chaves que você já tem. Do outro lado, basta o Docker instalado e um usuário que possa usá-lo.

> [!sim] Prefira o `--context` no comando
>
> Com o `use`, é fácil esquecer onde você está e apagar algo de produção achando que é local. Escrever o destino em cada comando evita o susto.

> [!nao] Abrir a porta 2375
>
> Ela expõe a API **sem senha e sem criptografia**. Robôs procuram por essa porta na internet e, quando acham, têm root na máquina. Use SSH, ou TLS com certificado de cliente.

## Quando o context parece ignorado

A variável `DOCKER_HOST` vence o context selecionado:

```bash
echo "$DOCKER_HOST"
unset DOCKER_HOST
```

> [!atencao] O caminho é o da máquina remota
>
> Em `docker --context homologacao run -v /dados:/dados`, a pasta `/dados` é a do **servidor**, e não a sua.
