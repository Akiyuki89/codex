## pods-e-deployments
- O pod é a menor unidade. O Deployment mantém a quantidade desejada de pods e cuida das atualizações.
- Pods são descartáveis e mudam de IP.
- Publique com uma versão fixa, e não com `latest`.

## services-no-kubernetes
- Dá nome e IP fixos a um grupo de pods, escolhidos por etiquetas.
- `ClusterIP` é interno, `NodePort` abre uma porta nos nós, e `LoadBalancer` pede um balanceador externo.
- Etiqueta errada no seletor é um Service sem nenhum destino.
