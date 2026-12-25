> [!analogia] O zelador especialista
>
> O Deployment é um zelador comum: sabe trocar lâmpada. O **operator de PostgreSQL** é o que também sabe fazer backup, promover a réplica e **não desligar a bomba durante o incêndio**.

```animacao
laco-do-operator
```

## O laço

```go
func (r *SiteReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
    var site lojav1.Site
    if err := r.Get(ctx, req.NamespacedName, &site); err != nil {
        return ctrl.Result{}, client.IgnoreNotFound(err)   // já foi apagado: tudo bem
    }

    dep := &appsv1.Deployment{ObjectMeta: metav1.ObjectMeta{Name: site.Name, Namespace: site.Namespace}}
    _, err := ctrl.CreateOrUpdate(ctx, r.Client, dep, func() error {
        montarDeployment(dep, &site)                       // como deveria ser
        return ctrl.SetControllerReference(&site, dep, r.Scheme)
    })
    if err != nil {
        return ctrl.Result{}, err                          // tenta de novo, com espera
    }
    return ctrl.Result{}, r.atualizarStatus(ctx, &site, dep)
}
```

Repare que ele **não** pergunta "o que mudou?". Ele olha tudo e deixa como deveria ser. Se perder um aviso, o próximo laço conserta.

## Regras de um bom operator

- [ ] Rodar duas vezes dá o mesmo resultado.
- [ ] Marca o dono nos filhos, para serem limpos juntos.
- [ ] Conta o que está acontecendo em `status.conditions`.
- [ ] Só tem permissão para o que usa.
- [ ] Duas réplicas, com eleição de líder: uma trabalha, e a outra espera.
- [ ] Tem finalizer só se criar algo **fora** do cluster.

## Usar um pronto

Olhe se há versão recente, se as falhas são respondidas, como ele se atualiza e **o que acontece com os seus dados se você remover**.

> [!atencao] Um operator é um administrador
>
> Muitos pedem permissão sobre o cluster inteiro. Leia a ClusterRole antes de instalar.

> [!nao] Escrever um para subir três YAMLs
>
> Isso é um chart. Operator vale quando existe **decisão depois** da instalação: failover, backup, reação a eventos.
