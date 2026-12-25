> [!analogia]
>
> Piloto treina pane no **simulador**. O `kind` é o seu.

```bash
kind create cluster --name lab
kubectl create namespace lab
kubectl config set-context --current --namespace=lab
```

## Primeiros passos

- [ ] **1. Autocura.** Crie um Deployment com 3 réplicas e apague um pod. Quanto demora para voltar?
- [ ] **2. Etiqueta errada.** Troque o selector do Service. O que `endpointslices` mostra?
- [ ] **3. Versão ruim.** Publique uma tag que não existe. O site cai? Volte com `undo`.
- [ ] **4. Configuração.** Mude um ConfigMap usado como variável. Quando o pod percebe?

## Quebrando

- [ ] **5. Memória.** Limite de 64Mi em um processo que usa 200. Qual é o código de saída?
- [ ] **6. Sem lugar.** Peça 500 CPUs. Leia o evento inteiro.
- [ ] **7. Liveness ruim.** Aponte para um endereço que não existe. Quantos reinícios em 5 minutos?
- [ ] **8. Rede.** Aplique "nega tudo". Por que até o nome parou de resolver?

## Operando

- [ ] **9. Drain.** Com 3 réplicas e um PDB de `minAvailable: 3`, esvazie uma máquina.
- [ ] **10. Deploy sob carga.** Laço de `curl` e um `rollout restart`. Conte os erros. Ponha o `preStop` e repita.
- [ ] **11. HPA.** Instale o metrics-server, gere carga e veja subir. Quanto demora para descer?
- [ ] **12. Desastre.** Apague o cluster. Refaça tudo do Git. Quanto tempo levou, e o que faltou?

```bash
kind delete cluster --name lab
```

> [!sim] Certificações
>
> **CKAD**, **CKA** e **CKS** são provas **práticas**, no terminal, com a documentação aberta. Velocidade com o `kubectl` conta: use `--dry-run=client -o yaml` e `kubectl explain`.

> [!nao] Praticar no cluster da empresa
>
> Confira sempre: `kubectl config current-context`.
