> [!definicao]
>
> **Invadir um cluster** é passar de um ponto pequeno, um programa com falha, um painel aberto ou uma credencial vazada, ao controle da **API** do Kubernetes. Quem manda na API cria, lê e apaga tudo.

> [!analogia] O navio de cruzeiro
>
> O passageiro da cabine 212 descobre que o cartão dele abre o corredor da tripulação. No corredor há um quadro com chaves. Uma delas abre a sala de rádio, e do rádio se dão ordens **em nome do capitão**. Ninguém arrombou a ponte de comando. E a sala de rádio fica longe do mar.

```animacao
cartao-da-cabine
```

## O mapa

| Passo | Como acontece | O corte |
| --- | --- | --- |
| entrar | falha no programa; painel sem senha; `kubeconfig` vazado; porta do cluster na internet | atualizar, fechar, expirar |
| usar o crachá | o token do pod está em um arquivo | não montar o token |
| olhar | perguntar “o que eu posso?” | papel mínimo |
| andar | rede livre entre os pods | [NetworkPolicy](/conceitos/networkpolicy) |
| subir | criar um pod com poder, ler segredos | [padrões de segurança](/conceitos/pod-security-standards), RBAC |
| sair para a máquina | pod privilegiado, pasta da máquina | idem |
| sair para a nuvem | [metadados](/conceitos/o-servico-de-metadados-e-o-ssrf) do nó | identidade por carga |

Portas que não podem estar na internet: a API (6443) aberta para o mundo inteiro, o **kubelet** (10250), o **etcd** (2379) e qualquer painel.

## O crachá no bolso

Todo pod recebe, por padrão, um token da conta de serviço `default`. Quase nenhum programa usa. Um portal que só mostra notas **não fala** com a API do Kubernetes. Desligue:

```yaml
apiVersion: v1
kind: ServiceAccount
metadata: { name: portal, namespace: escola }
automountServiceAccountToken: false
```

## Permissões que valem mais do que parecem

| Permissão | Vale |
| --- | --- |
| criar **pods** | usar qualquer conta de serviço e segredo daquele espaço |
| ler **secrets** (`get`, `list`) | todas as senhas do espaço |
| criar `pods/exec` | entrar em qualquer pod |
| `escalate`, `bind`, `impersonate` | dar-se poder, ou fingir ser outro |
| criar tokens de contas de serviço | crachás à vontade |
| `*` em `*` | administrador |

`list` em segredos parece inofensivo, porque é “só a lista”. A resposta traz o **conteúdo**.

Um exame dos papéis, com um cluster inventado:

```py rbac.py
import yaml

docs = list(yaml.safe_load_all(open("rbac.yaml")))
papeis = {(d["kind"], d["metadata"]["name"]): d for d in docs if d["kind"].endswith("Role")}

def tem(r, recurso, *verbos):
    return ("*" in r["resources"] or recurso in r["resources"]) and ("*" in r["verbs"] or set(verbos) & set(r["verbs"])) and not r.get("resourceNames")

for b in (d for d in docs if d["kind"].endswith("Binding")):
    papel, n = papeis[b["roleRef"]["kind"], b["roleRef"]["name"]], []
    for r in papel["rules"]:
        if "*" in r["resources"] and "*" in r["verbs"]:
            n = ["administrador do cluster"]
            break
        if tem(r, "pods", "create"):
            n.append("cria pods: usa qualquer conta do espaço")
        if tem(r, "secrets", "get", "list", "watch"):
            n.append("lê TODOS os segredos do espaço")
    for s in b["subjects"]:
        geral = " <- crachá padrão, de todo pod" if s["name"] == "default" else " <- qualquer pessoa com login" if s["name"] == "system:authenticated" else ""
        print(f"{s['name']:<22}{'; '.join(n) or 'ok'}{geral}")
```

O resultado:

```text saída
default               administrador do cluster <- crachá padrão, de todo pod
esteira               cria pods: usa qualquer conta do espaço
system:authenticated  lê TODOS os segredos do espaço <- qualquer pessoa com login
```

A primeira linha é o cluster perdido. Alguém instalou um painel, “deu erro de permissão”, e a solução copiada de um fórum foi dar `cluster-admin` à conta **padrão**. Desde então, qualquer falha em **qualquer** pod daquele espaço é o fim.

A `esteira` precisa criar implantações. Ela é poderosa por função: trate como administradora daquele espaço, e deixe os padrões de segurança limitarem o **tipo** de pod.

No cluster de verdade: `kubectl auth can-i --list --as=system:serviceaccount:escola:default`.

## Segredo de cluster não é cofre

Um *Secret* é um texto em Base64, guardado no etcd. Três cuidados:

- [ ] cifra em repouso ligada (nos serviços gerenciados, confira);
- [ ] cópia do etcd tratada como senha;
- [ ] segredos importantes vindos de um cofre de fora.

## Uma peça aposentada

O **Ingress NGINX**, porta de entrada de muitos clusters, deixou de receber correções em março de 2026, por decisão do próprio projeto. Continua funcionando, e é aí que mora o perigo: a próxima falha não terá remendo. Migre para a Gateway API ou para outro controlador mantido. (O nome confunde: o NGINX comum segue mantido.)

## Perceber

O registro de **auditoria** da API não vem ligado em cluster próprio. Nos gerenciados, é uma opção. Com ele:

- conta de serviço perguntando o que pode fazer (`selfsubjectrulesreviews`);
- leitura de segredos por quem nunca leu;
- `exec` em produção;
- papel ou ligação novos;
- pod com pasta da máquina ou privilégio;
- pedido anônimo aceito.

- [ ] API fechada por lista de endereços ou rede privada.
- [ ] Token não montado por padrão.
- [ ] Ninguém ligado ao `default`.
- [ ] Rede negada por padrão.
- [ ] Auditoria ligada, enviada para fora.

A Microsoft mantém uma matriz de ameaças própria para Kubernetes, e o ATT&CK tem a de contêineres. Para praticar em um cluster feito para isso, há ambientes como o *Kubernetes Goat*, sempre em rede isolada.

> [!nao] Papéis inventados
>
> O exame leu um arquivo escrito para o artigo. Nenhum cluster foi consultado, e não há comandos de ataque.

> [!atencao] Dois minutos
>
> Procure `cluster-admin` nas ligações do cluster. Cada linha que não seja do próprio sistema precisa de um nome e de um motivo.

## Fontes

- [Kubernetes: boas práticas de RBAC](https://kubernetes.io/docs/concepts/security/rbac-good-practices/)
- [Microsoft: matriz de ameaças para Kubernetes](https://microsoft.github.io/Threat-Matrix-for-Kubernetes/)
- [Kubernetes: aposentadoria do Ingress NGINX](https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/)
