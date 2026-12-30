> [!definicao]
>
> O **serviço de metadados** é um endereço interno (`169.254.169.254`) que só a própria máquina alcança. Responde quem ela é e entrega a **credencial temporária** do papel dela. Assim o programa não precisa de chave guardada.

> [!analogia] O interfone que só toca dentro do prédio
>
> Do interfone da sala, você pede e a portaria manda subir a chave da garagem. De fora ninguém consegue ligar para lá. Mas o entregador, na porta, pede com jeito: *moça, liga aí e lê para mim o que eles responderem?* A portaria passou a perguntar uma palavra que muda toda hora, e **quem liga por favor** nunca a tem.

```animacao
interfone-da-garagem
```

## O problema

É uma boa invenção: a credencial troca sozinha e não fica no código. O risco aparece quando um programa busca **endereços escolhidos pelo visitante**, como uma prévia de link. Isso é [SSRF](/conceitos/ssrf-o-servidor-que-busca-demais). O pedido sai de dentro da máquina, e o endereço interno responde.

O caso mais conhecido, em 2019, expôs dados de cerca de cem milhões de pessoas de um banco americano. Havia SSRF **e** um papel com permissão de ler muito mais do que precisava.

## As duas versões

| | Versão 1 | Versão 2 |
| --- | --- | --- |
| Pedido | um `GET` simples | primeiro um `PUT`, que devolve um token |
| Depois | nada | `GET` com o token em um **cabeçalho** |
| Prévia de link consegue? | sim | quase nunca: ela só faz `GET`, sem cabeçalho |
| Atravessa um proxy? | sim | recusa se houver `X-Forwarded-For` |
| Vai longe? | sim | o pacote de resposta morre no primeiro salto |

## Em miniatura

Um servidor de mentira em `127.0.0.1` imita as duas versões, com um valor inventado. Do outro lado, um programa ingênuo busca o endereço que lhe derem:

```py previa.py
import urllib.error
import urllib.request as u

BASE = "http://127.0.0.1:8991/latest/credencial"

def previa(url):                                   # o programa ingênuo: busca o que pedirem
    try:
        return u.urlopen(url, timeout=3).read().decode()
    except urllib.error.HTTPError as e:
        return f"{e.code} {e.read().decode()}"

def sdk():                                         # o programa certo: dois passos
    p = u.Request("http://127.0.0.1:8991/latest/api/token", method="PUT", headers={"X-aws-ec2-metadata-token-ttl-seconds": "60"})
    t = u.urlopen(p, timeout=3).read().decode()
    return u.urlopen(u.Request(BASE, headers={"X-aws-ec2-metadata-token": t}), timeout=3).read().decode()

print("  prévia de link:", previa(BASE))
print("  SDK oficial   :", sdk())
```

O resultado:

```text saída
servidor v1
  prévia de link: credencial-inventada-do-papel-portal
  SDK oficial   : credencial-inventada-do-papel-portal
servidor v2
  prévia de link: 401 sem token
  SDK oficial   : credencial-inventada-do-papel-portal
```

A versão 2 não consertou o programa ingênuo. Ele continua buscando qualquer coisa. Ela tirou **o prêmio** mais fácil.

## Exigir em tudo

- [ ] Versão 2 obrigatória como **padrão da conta**, em todas as regiões.
- [ ] Política da organização que recusa máquina criada sem ela.
- [ ] Máquinas antigas: há uma métrica de pedidos sem token. Quando zerar, ligue a exigência.
- [ ] Limite de saltos em **1**. Contêineres com rede própria precisam de 2, ou, melhor, não devem alcançar o endereço.
- [ ] Quem não precisa, desliga o serviço.

No Google Cloud e no Azure, o serviço exige um cabeçalho próprio, com efeito parecido.

## Contêineres pedem outro cuidado

Vinte contêineres na mesma máquina, e todos alcançam o papel **da máquina**. O do blog herda a permissão do pagamento. Bloqueie o endereço para eles e dê um papel **por carga**: no Kubernetes gerenciado, a identidade fica ligada à conta de serviço do pod.

## As outras camadas

1. **O programa**: lista de destinos permitidos, conferida [em cada salto](/conceitos/ssrf-no-laboratorio-e-a-rede-interna).
2. **O papel**: [pequeno](/conceitos/permissoes-demais-no-iam). Se vazar, vale pouco.
3. **A condição**: a credencial da máquina só funciona vinda da **rede** dela.

## Perceber

A credencial de uma máquina usada **fora** da nuvem não tem explicação boa. O GuardDuty tem um aviso só para isso. No diário, procure o papel de uma máquina com endereço de origem que não é o dela.

- pedidos ao `169.254.169.254` nos registros da aplicação;
- um papel de servidor fazendo “quem sou eu?” e listando tudo.

> [!nao] Um endereço de mentira
>
> O servidor é local, e a credencial é um texto. Nenhum serviço de metadados real foi consultado. Os cabeçalhos seguem a documentação da AWS.

> [!atencao] Olhe os antigos
>
> Máquinas novas costumam nascer certas. As de 2020, não. Filtre por “tokens opcionais”.

## Fontes

- [AWS: usar o IMDS](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html)
- [AWS: padrão da conta para novas instâncias](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-IMDS-new-instances.html)
- [Google Cloud: metadados](https://cloud.google.com/compute/docs/metadata/overview)
