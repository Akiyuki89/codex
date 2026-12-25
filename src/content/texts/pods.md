> [!analogia] O apartamento
>
> O pod é um **apartamento**, e os containers são os moradores. Eles dividem o endereço (o IP), a campainha (as portas) e a despensa (os volumes). Mas cada um tem o seu quarto: o sistema de arquivos.

```animacao
apartamento-do-pod
```

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: api
  labels:
    app: api
spec:
  containers:
    - name: api
      image: nginx:1.27-alpine
      ports:
        - containerPort: 80
```

## Quando pôr dois containers

> [!sim] Juntos
>
> Um não vive sem o outro: a aplicação e o proxy dela, ou o coletor dos logs dela.

> [!nao] Separados
>
> API e banco. Eles escalam em ritmos diferentes, e reiniciar um não pode derrubar o outro.

A pergunta é: **se eu quiser 10 cópias de um, quero 10 do outro?**

## Pod é descartável

- Ele **não muda de máquina**. Se o node cai, nasce outro pod, com outro nome e outro IP.
- O que estava gravado nele se perde.
- Por isso, você quase nunca cria um pod direto. Cria um [Deployment](/conceitos/pods-e-deployments), que cria os pods.

> [!dominio]
>
> Trate pods como gado, e não como bichos de estimação. Ninguém dá nome nem leva ao veterinário: repõe-se.

> [!atencao] `containerPort` não abre porta nenhuma
>
> É só documentação. Quem escuta é a aplicação, e quem dá acesso é o Service. Ela precisa escutar em `0.0.0.0`, e não em `127.0.0.1`.
