As opções do motor ficam em um arquivo só. No Linux, em `/etc/docker/daemon.json`. No Docker Desktop, em *Settings → Docker Engine*.

O arquivo pode não existir. Nesse caso, valem os padrões.

## Um bom começo para servidor

```json /etc/docker/daemon.json
{
  "log-driver": "local",
  "log-opts": { "max-size": "10m", "max-file": "3" },
  "live-restore": true,
  "default-address-pools": [
    { "base": "10.200.0.0/16", "size": 24 }
  ]
}
```

- **`log-driver`:** o padrão, `json-file`, **não tem limite de tamanho**. O `local` comprime e faz rotação.
- **`live-restore`:** os containers continuam no ar enquanto o daemon reinicia.
- **`default-address-pools`:** de onde saem as faixas de IP das redes. Mude se baterem com a VPN da empresa.

## Aplicar

```bash
sudo dockerd --validate --config-file /etc/docker/daemon.json
sudo systemctl restart docker
docker info --format '{{.LoggingDriver}}'
```

> [!atencao] Valide antes de reiniciar
>
> Uma vírgula sobrando impede o daemon de subir, e com ele todos os containers. O `--validate` avisa sem mexer em nada.

> [!atencao] Containers antigos não mudam
>
> O driver de log é definido na **criação** do container. Os que já existem continuam com o antigo até serem recriados.

> [!nao] `live-restore` com Swarm
>
> Os dois não funcionam juntos. Em um cluster Swarm, deixe essa opção de fora.
