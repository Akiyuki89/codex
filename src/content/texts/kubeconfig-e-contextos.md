> [!analogia] O controle universal
>
> O mesmo controle serve para a TV da sala e a do vizinho. O **contexto** é o botão que diz qual delas você está comandando.

```ramos
Contexto "producao"
Cluster: o endereço da API
Usuário: a sua credencial
Namespace: a pasta padrão
```

## No dia a dia

```bash
kubectl config get-contexts              # todos, com * no atual
kubectl config current-context           # onde estou?
kubectl config use-context kind-lab      # trocar
kubectl config set-context --current --namespace=loja
```

O arquivo fica em `~/.kube/config`. A variável `KUBECONFIG` aponta para outro.

> [!nao] O acidente clássico
>
> `kubectl delete namespace loja`, achando que era o laboratório. Era produção.

## Como se proteger

- Mostre o contexto no prompt do terminal, com `kube-ps1`.
- Use `kubectx` e `kubens` para trocar sem errar o nome.
- Em produção, tenha por padrão uma credencial **só de leitura**.
- Em script, escreva o destino: `kubectl --context producao -n loja get pods`.

> [!atencao] É uma chave
>
> O kubeconfig pode ter certificado ou token. Permissão `600`, fora do Git, e nunca aceite um de estranhos: ele pode **executar comandos** na sua máquina.
