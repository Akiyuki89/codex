> [!analogia] Moradia
>
> **Namespace** é dividir apartamento: funciona com amigos. **Cluster virtual** é um flat no mesmo prédio. **Cluster separado** é cada um na sua casa: mais caro, e ninguém ouve a TV do outro.

| | Isolamento | Custo | Para |
| --- | --- | --- | --- |
| **Namespace** | Médio | Baixo | Times da mesma empresa |
| **Cluster virtual** (vCluster) | Bom | Médio | Cada um com os seus CRDs |
| **Máquinas separadas** | Bom | Médio | Dados sensíveis |
| **Cluster separado** | Forte | Alto | Produção, clientes externos |

## O kit de cada namespace

- [ ] Role e RoleBinding do time.
- [ ] ResourceQuota e LimitRange.
- [ ] NetworkPolicy negando por padrão.
- [ ] Pod Security em `restricted`.
- [ ] Labels: `time`, `custo`, `ambiente`.

Gere tudo com um chart ou um overlay. O namespace criado à mão, "só para testar", é o que fica sem nada disso.

## O que o namespace não separa

- O **kernel**: uma falha grave atravessa.
- Os **CRDs** e as versões de operators, que são do cluster.
- A **API**: um time que a sobrecarrega atrapalha todos.
- O **upgrade**: todos mudam de versão juntos.

> [!dominio]
>
> Comece com dois clusters: **produção** e o **resto**. A maioria das empresas para aí, e está ótimo.
