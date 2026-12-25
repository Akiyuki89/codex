> [!analogia] A estrada
>
> Você pode ir pelo mato, mas a **estrada** tem asfalto, placa e posto. Ninguém precisa proibir o mato: é só a estrada ser boa.

A ideia geral está em [Platform Engineering](/conceitos/platform-engineering). Aqui, como ela fica com um cluster por baixo.

## O que o dev escreve

```yaml app.yaml
nome: frete
imagem: ghcr.io/loja/frete
porta: 3000
tamanho: pequeno        # vira requests, limits e HPA
publico: true           # vira rota, DNS e HTTPS
banco: postgres         # vira banco, senha e backup
```

## O que a plataforma cria

```ramos
app.yaml
Deployment, com probes e segurança
Service, rota e certificado
HPA e PDB
Painel e alertas
Pipeline e GitOps
```

## Com o que se constrói

| Peça | Exemplos |
| --- | --- |
| **O molde** | Um chart da empresa, Kustomize |
| **A entrega** | Argo CD, Flux |
| **A infraestrutura** | Terraform, Crossplane |
| **A vitrine** | Backstage, Port, ou uma boa página |

> [!sim] Comece pequeno
>
> Um chart bem feito e um repositório modelo já são uma plataforma. O portal bonito vem depois, se fizer falta.

> [!nao] Construir por seis meses e então "lançar"
>
> Ninguém pediu, ninguém usa. Escolha **um** time, resolva a dor dele e siga daí.

> [!atencao] Esconder não é impedir
>
> Quando algo dá errado, o dev precisa conseguir olhar por baixo. Abstração sem saída de emergência vira chamado.
