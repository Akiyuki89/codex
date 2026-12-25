> [!analogia]
>
> O motor é o mesmo. Muda se você compra o carro, aluga com motorista ou monta em casa.

## Nas nuvens

| | GKE | AKS | EKS |
| --- | --- | --- | --- |
| **Ponto forte** | O mais automático | Integração com a Microsoft | Integração com a AWS |
| **Sem cuidar de máquina** | Autopilot | Automatic | Auto Mode |
| **Identidade do pod** | Workload Identity | Workload Identity | Pod Identity |

Para algo menor, DigitalOcean, Linode, Hetzner com K3s e outras custam menos e têm menos peças.

## Leves

| | Para |
| --- | --- |
| **K3s** | VPS, borda, laboratório. Um binário, com quase tudo dentro |
| **k0s**, **MicroK8s** | Ideia parecida |
| **Talos** | Servidor próprio, sem SSH: a máquina inteira é configurada por API |
| **kind**, **minikube** | O seu computador e o CI |

```bash
curl -sfL https://get.k3s.io | sh -
sudo k3s kubectl get nodes
```

> [!sim] Uma VPS e vontade de aprender
>
> K3s com 2 GB de RAM já roda uma aplicação de verdade, com HTTPS. O Traefik vem junto.

## O que muda ao trocar de um para outro

- `StorageClass`, e o driver do disco.
- Anotações do balanceador.
- Como o pod ganha permissão na nuvem.
- O registry e o sistema de logs.

> [!dominio]
>
> Kubernetes não deixa você "livre de nuvem". Deixa **o miolo** portátil. As bordas, você reescreve.
