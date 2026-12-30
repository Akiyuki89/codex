> [!definicao]
>
> ***DCSync*** é pedir ao controlador, pela função normal de **replicação**, as provas de senha das contas, inclusive a da `krbtgt`. ***Golden Ticket*** é usar a chave da `krbtgt` para **fabricar** passes com qualquer nome e qualquer grupo.

> [!analogia] O carimbo da casa da moeda
>
> Um falsário imita a nota, e o caixa treinado percebe o papel. Outro levou a **chapa original**. As notas dele são perfeitas, porque são notas. Trocar os caixas não adianta. Só adianta aposentar a chapa. E avisar que, por um tempo, as notas da chapa **anterior** ainda circulam.

```animacao
chapa-da-casa-da-moeda
```

## DCSync: a função que virou porta

Os controladores copiam as mudanças entre si o tempo todo. Para isso, há uma permissão no topo do domínio: “replicar alterações”, em duas ou três versões. Quem a possui pode pedir os segredos **pela rede**, sem entrar no controlador.

Deveriam tê-la só os controladores. Na prática, ela aparece em contas de sincronização com a nuvem, em ferramentas antigas e em gente que “estava testando”.

Quem você encontra na sua lista?

```bash
awk -F, 'NR>1 && $2=="usuario" { print $1 ": " ($3 ~ /All$/ ? "lê TODOS os segredos" : "lê mudanças, sem segredos") }' direitos.csv
```

```text saída
MSOL_sincronia: lê TODOS os segredos
svc-sharepoint: lê mudanças, sem segredos
svc-inventario: lê TODOS os segredos
```

A conta de sincronia da nuvem costuma precisar, quando a escola sincroniza o resumo das senhas. Isso faz da máquina **dela** uma máquina da camada mais alta. O inventário não precisa.

## O alerta que vale por dez

O evento **4662** registra o uso desse direito, com códigos fixos. A regra: alguém replicou, e **não é** um controlador.

```yaml
title: Replicação do diretório por quem não é controlador
logsource: { product: windows, service: security }
detection:
  replicou:
    EventID: 4662
    Properties|contains: ['1131f6aa-9c07-11d1-f79f-00c04fc2dcd2', '1131f6ad-9c07-11d1-f79f-00c04fc2dcd2']
  controlador: { SubjectUserName|endswith: '$' }
  sincronia: { SubjectUserName: 'MSOL_sincronia' }
  condition: replicou and not controlador and not sincronia
level: critical
```

O filtro pelo `$` é prático e tem um furo: contas de computador comuns também terminam assim. Troque pela lista dos seus controladores assim que puder. E a exceção da sincronia só deve valer se a origem for **o servidor dela**.

Na rede, o sinal é ainda mais limpo: tráfego de replicação saindo de um endereço que não é de controlador.

## Golden Ticket: por que é tão ruim

Lembra do [parque](/conceitos/kerberos-o-parque-de-diversoes-e-os-ingressos)? O papel diz quem você é, e o carimbo prova. Com a chave da gráfica:

- não importa trocar a senha da Eva. O passe não usa a senha da Eva;
- a conta pode nem existir;
- a validade é a que a pessoa escrever.

O parente menor é o *Silver Ticket*: a chave roubada é a de **um serviço**, e o ingresso falso só vale nele. Sem passar pelo controlador, ele quase não deixa registro lá.

## Por que duas trocas

O domínio aceita a chave **atual** e a **anterior**. Sem isso, toda troca derrubaria quem está trabalhando. Um brinquedo mostra o efeito:

```py chapa.py
import hashlib
import hmac

historico = [b"chapa-1"]

def carimba(chave, texto):
    return hmac.new(chave, texto.encode(), hashlib.sha256).hexdigest()

def aceita(texto, selo):
    return any(hmac.compare_digest(selo, carimba(k, texto)) for k in historico[-2:])

ana = ("passe da Ana, emitido hoje", carimba(historico[-1], "passe da Ana, emitido hoje"))
falso = ("diretoria, vale 10 anos", carimba(b"chapa-1", "diretoria, vale 10 anos"))   # a chapa roubada
print("antes          Ana", aceita(*ana), " falso", aceita(*falso))
for n in (2, 3):
    historico.append(f"chapa-{n}".encode())
    if n == 3:                                   # passou o prazo: a Ana já renovou o passe com a chapa 2
        ana = (ana[0], carimba(b"chapa-2", ana[0]))
    print(f"depois da {n - 1}ª   Ana", aceita(*ana), " falso", aceita(*falso))
```

O resultado:

```text saída
antes          Ana True  falso True
depois da 1ª   Ana True  falso True
depois da 2ª   Ana True  falso False
```

Uma troca só não expulsa ninguém. Duas trocas **seguidas**, sem intervalo, expulsam o invasor e também a Ana, junto com todo mundo que está trabalhando. O intervalo mínimo é a validade do passe, 10 horas por padrão, **mais** a replicação entre todos os controladores.

A Microsoft oferece um script próprio para a troca, com modo de simulação. Use-o e treine em uma cópia.

- [ ] Troca de rotina da `krbtgt` uma ou duas vezes por ano. Muitos domínios nunca fizeram.
- [ ] Data da última troca anotada: `Get-ADUser krbtgt -Properties PasswordLastSet`.

## Perceber um passe falso

- ingresso usado sem que exista o **4768** correspondente;
- conta inexistente, desativada ou com nome em formato estranho;
- grupos no ingresso que a conta não tem;
- cifra RC4 em uma rede que usa AES.

O primeiro pede registros de **todos** os controladores em um lugar só.

## O que isso significa para você

Se um dos dois aconteceu, o domínio **não é mais seu**. Trocar a krbtgt sozinha não resolve: quem chegou até ali leu todas as senhas e pode ter deixado outras portas. O plano completo está em [recuperar um domínio invadido](/conceitos/recuperar-um-dominio-invadido).

A boa notícia: os dois são o **fim** de um caminho. Tudo o que os artigos anteriores fecham vem antes.

> [!nao] Só o conceito
>
> Nenhuma replicação nem ingresso foi feito. O programa das chapas é um brinquedo, e os direitos são inventados. A regra Sigma não foi aplicada a um SIEM.

> [!atencao] Faça hoje, sem risco
>
> Consulte a data da última troca da `krbtgt`. Se for a da criação do domínio, você ganhou um projeto, e um bom argumento para ele.

## Fontes

- [Microsoft: recuperar a floresta, trocar a krbtgt](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-reset-the-krbtgt-password)
- [ATT&CK: DCSync](https://attack.mitre.org/techniques/T1003/006/) e [Golden Ticket](https://attack.mitre.org/techniques/T1558/001/)
