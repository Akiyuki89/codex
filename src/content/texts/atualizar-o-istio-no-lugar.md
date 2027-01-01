> [!definicao]
>
> Atualizar **no lugar** é trocar o istiod que existe pelo novo, sem uma segunda cópia ao lado. É mais rápido e ocupa menos. Em troca, **todos** passam a falar com a versão nova no mesmo instante.

> [!analogia] Trocar o pneu na mesma vaga
>
> Você não compra outro carro para trocar um pneu: levanta, troca, abaixa. É rápido, se o **estepe serve** e o macaco está firme. Mas enquanto o carro está no ar, ninguém dirige. E para trocar o motor, a conversa é outra.

```animacao
pneu-na-mesma-vaga-istio
```

## Quando este caminho serve

| | No lugar | Com canário |
| --- | --- | --- |
| Correção pequena (1.32.1 para 1.32.2) | Bom | Também serve |
| Versão menor (1.31 para 1.32) | Só em ambiente pequeno | **Recomendado** |
| Pular uma versão (1.30 para 1.32) | Não | Possível |
| Voltar atrás | Reinstalar a antiga | Girar a tag |
| Instalado com revisão | O `istioctl upgrade` recusa | É o caminho |

## Atualizar de verdade

O laboratório começa na 1.32.1, com um tráfego constante para ver se alguém sente:

```bash
istioctl version
```

```text antes
client version: 1.32.2
control plane version: 1.32.1
data plane version: 1.32.1 (5 proxies)
```

```yaml istio.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: minimal
  values:
    pilot:
      autoscaleMin: 2
```

```bash
istioctl experimental precheck
istioctl upgrade -f istio.yaml -y
```

```text a troca
         Before upgrading, you may wish to use 'istioctl x precheck' to check for upgrade warnings.
- Processing resources for Istio core.
✔ Istio core installed ⛵️
- Processing resources for Istiod.
- Processing resources for Istiod. Waiting for Deployment/istio-system/istiod
✔ Istiod installed 🧠
- Pruning removed resources
✔ Installation complete
```

## Dois tempos

Logo depois do comando:

```bash
istioctl version
```

```text o istiod mudou, os proxies não
client version: 1.32.2
control plane version: 1.32.2
data plane version: 1.32.1 (5 proxies)
```

É o estado **normal** no meio de uma atualização. O istiod pode estar **uma versão à frente** dos proxies; o contrário não vale. Para os proxies trocarem, os pods renascem:

```bash
kubectl rollout restart deployment
istioctl version
```

```text agora sim
client version: 1.32.2
control plane version: 1.32.2
data plane version: 1.32.2 (5 proxies)
```

E o tráfego? Um cliente chamou o `frete` 50 vezes por segundo nos dois momentos:

```text chamadas por resultado (-1 é conexão que nem completou)
troca: 200 = 4500
reinicio: 200 = 2245, 503 = 3
```

Trocar o istiod não passa pelo caminho dos pedidos. O momento delicado é o **reinício**, e aqui o `frete` tem só uma cópia de cada versão. Em produção, tenha pelo menos duas, e deixe o proxy repetir a chamada que falhou ao conectar.

## As opções que somem

O `istioctl upgrade` parte do **zero** e aplica o que você passar. Instalou com `--set` e atualizou sem ele? A opção voltou ao padrão, sem aviso. Por isso o arquivo `istio.yaml` do exemplo: guarde no Git, e use **o mesmo** na instalação e em todas as atualizações.

```ramos
Antes de apertar Enter
O arquivo da instalação está comigo? -> sem ele, pare
São no máximo uma versão menor de diferença? -> senão, vá por etapas
Há duas cópias do istiod? -> com uma, regras e pods novos falham por instantes
O istioctl é da versão NOVA? -> confira com istioctl version
```

## Voltar

A volta é o mesmo comando, com o `istioctl` da versão **antiga**, também no máximo uma versão menor para trás. Depois, outro `rollout restart`: com o istiod antigo, um proxy novo fica à frente, e essa combinação não é garantida.

**No lugar, do começo ao fim**

```fluxo
Cópia das configurações e precheck
istioctl upgrade -f istio.yaml, com duas cópias do istiod
Confira os gráficos por alguns minutos
Reinicie os pods em ondas, namespace por namespace
istioctl version: uma versão só nos dois planos
```

> [!nao] Atualizar o istiod e esquecer os pods
>
> Seis meses depois, há proxies de quatro versões. As correções de segurança estão no proxy, e não chegaram a ninguém. Marque o reinício no mesmo dia, e acompanhe com `istioctl version`.

> [!atencao] Um comando e um reinício
>
> O istiod troca primeiro; os proxies, quando os pods renascem. Bom para correções pequenas, com o arquivo da instalação na mão.
