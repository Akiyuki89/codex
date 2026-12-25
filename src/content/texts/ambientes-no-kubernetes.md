> [!analogia] O ensaio geral
>
> Mesmo palco, mesma roupa, plateia menor. Se no ensaio a peça é outra, ele **não prova nada**.

## O que pode mudar

| Muda | Não muda |
| --- | --- |
| Réplicas e recursos | A imagem |
| Endereços | As probes |
| Segredos | O `securityContext` |
| Nível de log | As NetworkPolicies |

## Com Helm

```bash
helm upgrade --install loja ./chart -n producao \
  -f values.yaml -f values-producao.yaml
```

O último arquivo vence.

## Promover

```fluxo
O CI gera a imagem e o digest
Staging recebe o digest
Os testes passam
Um pull request leva o mesmo digest para produção
```

```bash
diff <(kubectl kustomize k8s/overlays/staging) \
     <(kubectl kustomize k8s/overlays/producao)
```

Esse `diff` deve caber em uma tela, e cada linha precisa ter um motivo.

> [!nao] Uma branch por ambiente
>
> `staging` e `main` se afastam em um mês, e ninguém mais sabe o que é diferença e o que é esquecimento. Use **pastas** na mesma branch.

> [!sim] Preview por pull request
>
> Um namespace `pr-123` criado no início e apagado no fim. Dê a ele uma cota e um prazo de validade, ou eles se multiplicam.
