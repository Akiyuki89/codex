> [!definicao]
>
> A collection **`kubernetes.core`** faz o Ansible conversar com a **API** de um [cluster Kubernetes](/conceitos/o-que-e-kubernetes). Ele não entra nas máquinas do cluster: manda o pedido, e o Kubernetes cuida do resto.

> [!analogia] O telefone da administradora
>
> Para mudar algo num condomínio grande, você não bate de porta em porta. Liga para a **administradora**, diz como deve ficar, e ela aciona quem for preciso. Você só precisa do **número** e da **senha de cliente**, que são o *kubeconfig*.

```animacao
telefone-da-administradora-ansible
```

## O que é preciso

- A collection `kubernetes.core`, que já vem no pacote `ansible`.
- A biblioteca Python `kubernetes`, **no mesmo ambiente** do Ansible.
- Um arquivo **kubeconfig**, com o endereço do cluster e a credencial.
- O programa `helm`, para os módulos do Helm.

## Um objeto

```yaml cluster.yml
- name: Preparar o cluster da cantina
  hosts: localhost
  gather_facts: false
  module_defaults:
    group/kubernetes.core.k8s:
      kubeconfig: kubeconfig.yaml
  tasks:
    - name: O espaço da cantina existe
      kubernetes.core.k8s:
        state: present
        definition:
          apiVersion: v1
          kind: Namespace
          metadata:
            name: cantina

    - name: O cardápio está no ar
      kubernetes.core.k8s:
        state: present
        template: cardapio.yaml.j2
        wait: true
        wait_timeout: 120
        wait_condition:
          type: Available
          status: "True"

    - name: Olhar o resultado
      kubernetes.core.k8s_info:
        kind: Deployment
        api_version: apps/v1
        name: cardapio
        namespace: cantina
      register: cardapio

    - name: Quantos estão prontos
      ansible.builtin.debug:
        msg: "{{ cardapio.resources[0].status.readyReplicas }} de {{ cardapio.resources[0].spec.replicas }} prontos"
```

```yaml templates/cardapio.yaml.j2
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cardapio
  namespace: cantina
spec:
  replicas: {{ replicas | default(2) }}
  selector:
    matchLabels: { app: cardapio }
  template:
    metadata:
      labels: { app: cardapio }
    spec:
      containers:
        - name: web
          image: nginx:1.30-alpine
          resources:
            limits: { memory: 64Mi }
```

```bash
ansible-playbook cluster.yml
ansible-playbook cluster.yml | grep ok=
```

```text
TASK [O espaço da cantina existe] ***
changed: [localhost]
TASK [O cardápio está no ar] ***
changed: [localhost]
TASK [Olhar o resultado] ***
ok: [localhost]
TASK [Quantos estão prontos] ***
ok: [localhost] =>
    msg: 2 de 2 prontos
localhost                  : ok=4    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
localhost                  : ok=4    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

Tiramos da saída alguns avisos de depreciação, que falam do código da própria collection.

- **`definition`** aceita o objeto direto na tarefa. `src` lê um arquivo pronto, e `template` preenche as lacunas antes.
- **`wait`** com **`wait_condition`** espera o *Deployment* dizer que está disponível.
- **`module_defaults`** evita repetir o `kubeconfig` em cada tarefa.

É o mesmo efeito de um `kubectl apply`, com variáveis, segredos do [Vault](/conceitos/ansible-vault) e a certeza de saber se mudou.

## Um chart do Helm

```yaml chart.yml
- name: Instalar um chart
  hosts: localhost
  gather_facts: false
  tasks:
    - name: O podinfo está instalado
      kubernetes.core.helm:
        name: podinfo
        chart_ref: oci://ghcr.io/stefanprodan/charts/podinfo
        chart_version: 6.9.2
        release_namespace: demo
        create_namespace: true
        kubeconfig: kubeconfig.yaml
        wait: true
        timeout: 3m
        values:
          replicaCount: 1
          ui:
            message: Olá da cantina
```

```bash
ansible-playbook chart.yml | grep ok=
ansible-playbook chart.yml | grep ok=
```

```text
localhost                  : ok=1    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
localhost                  : ok=1    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

**Fixe o `chart_version`.** Sem ele, cada execução pode trazer uma versão nova. O módulo compara melhor o que mudou se o plugin `helm-diff` estiver instalado.

## O papel de cada um

| Trabalho | Ferramenta |
| --- | --- |
| Criar o cluster | [Terraform](/conceitos/ansible-ou-terraform) |
| Preparar as máquinas de um cluster próprio | Ansible |
| Instalar o básico: ingress, certificados, Argo CD | Ansible ou Terraform |
| Publicar as aplicações todo dia | [GitOps](/tecnologias/argocd) |

O Ansible faz o pedido e **vai embora**. Se alguém mexer no cluster depois, ele só saberá na próxima execução. O Argo CD fica de olho o tempo todo.

> [!sim] Um bom uso
>
> Tarefas que misturam mundos: criar o banco na nuvem, gravar a senha num *Secret* do cluster e avisar no chat, tudo na mesma receita.

> [!nao] Um erro comum
>
> Usar `kubectl` dentro de um `shell`. Você perde o `changed` verdadeiro, o `--check` e o tratamento de erro. O módulo `k8s` faz tudo isso.

> [!atencao] O kubeconfig é uma chave-mestra
>
> Ele costuma ter poder total no cluster. Guarde fora do Git, use uma conta com [permissão limitada](/conceitos/rbac-no-kubernetes) ao que a receita faz e prefira credenciais que vencem.
