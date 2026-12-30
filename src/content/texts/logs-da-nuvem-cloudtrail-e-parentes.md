> [!definicao]
>
> O **diário da nuvem** registra as chamadas de API: quem, quando, de onde, o quê e se deu certo. Na AWS chama-se **CloudTrail**. No Azure, registro de atividades. No Google Cloud, Cloud Audit Logs.

> [!analogia] O livro da biblioteca, de caneta
>
> O livro anota quem pegou e quem devolveu. Não anota quem **leu** na mesa. E fica no balcão, ao lado da tesoura. Uma diretora esperta fez duas mudanças: uma folha só para a sala de leitura, e, no fim do dia, uma cópia vai para a escola vizinha.

```animacao
livro-de-caneta
```

## O que vem ligado e o que não vem

| Tipo | Exemplo | De fábrica |
| --- | --- | --- |
| gerenciamento | criar usuário, abrir porta | sim, por **90 dias**, só para consulta |
| gerenciamento, guardado | o mesmo, em um bucket seu | não: crie uma trilha |
| **dados** | ler um objeto, chamar uma função | **não**, e custa |
| rede | quem falou com quem | não: *flow logs* |
| dentro da máquina | entradas no Linux | não: é com você |
| consultas de DNS | nomes procurados | não |

O caso doloroso é o terceiro. O bucket ficou aberto, e a pergunta “quem baixou?” não tem resposta. Ligue os eventos de dados **onde há dados pessoais**, e não em tudo.

## Anatomia de uma linha

```bash
jq '{quando: .eventTime, quem: .userIdentity.arn, fez: .eventName, em_quem: .requestParameters.userName, de_onde: .sourceIPAddress, com: .userAgent, mfa: .userIdentity.sessionContext.attributes.mfaAuthenticated}' ev.json
```

```json saída
{
  "quando": "2026-12-30T05:19:07Z",
  "quem": "arn:aws:sts::111122223333:assumed-role/portal/i-0abc",
  "fez": "CreateAccessKey",
  "em_quem": "suporte",
  "de_onde": "203.0.113.44",
  "com": "python-requests/2.32",
  "mfa": "false"
}
```

Leia em voz alta: *o papel do portal, que é uma máquina, criou uma chave para o usuário suporte, a partir de um endereço de fora, com um programa em Python*. Cada pedaço, sozinho, passa. A frase inteira não.

O diário não é instantâneo: leva alguns minutos. E serviços globais, como o IAM, aparecem em **us-east-1**, mesmo que você só trabalhe em São Paulo.

## Provar que não mexeram

O CloudTrail pode gravar, de hora em hora, um arquivo com o resumo dos registros e o resumo do **arquivo anterior**. Uma corrente. A ideia, em casa:

```py corrente.py
import hashlib

def corrente(horas):
    elos, ant = [], "0"
    for h in horas:
        ant = hashlib.sha256((ant + h).encode()).hexdigest()[:12]
        elos.append(ant)
    return elos

original = ["01h: 40 eventos", "02h: 37 eventos", "03h: CreateUser", "04h: 41 eventos"]
guardado = corrente(original)
mexido = list(original)
mexido[2] = "03h: 39 eventos"
for i, (a, b) in enumerate(zip(guardado, corrente(mexido))):
    print(original[i][:3], a, b, "ok" if a == b else "NÃO CONFERE")
```

O resultado:

```text saída
01h 15e4a3a33167 15e4a3a33167 ok
02h 3e8c3a5940d1 3e8c3a5940d1 ok
03h e488c7db598b 966d1babcb43 NÃO CONFERE
04h 2d00764c2606 2e57719430a4 NÃO CONFERE
```

Mexer na terceira hora estraga a terceira **e** as seguintes. O serviço ainda **assina** cada elo. Sem isso, quem alterou poderia refazer a corrente inteira.

## Onde guardar

- [ ] Trilha da **organização**, em todas as regiões: conta nova já nasce registrada.
- [ ] Destino em uma conta separada, onde quase ninguém entra.
- [ ] Bucket com versões e trava contra exclusão por prazo.
- [ ] Validação de integridade ligada.
- [ ] Um ano, ao menos. Invasões se descobrem meses depois.

## Oito alertas para começar

| Alerta | Por quê |
| --- | --- |
| conta raiz usada | não deveria acontecer |
| trilha parada ou alterada | esconder |
| usuário ou chave criados | ficar |
| política de acesso mudada fora da esteira | subir |
| muitas recusas da mesma identidade | olhar |
| entrada no console sem MFA | entrar |
| região nunca usada | lucrar |
| trava de acesso público desligada | vazar |

Serviços como GuardDuty, Defender for Cloud e Security Command Center leem parte disso e avisam. Ligue: o primeiro mês costuma ser gratuito, e o custo de uma escola é pequeno. Confira o preço no seu caso.

## O que o diário não vê

- o que o programa fez **dentro** da máquina;
- o conteúdo do arquivo copiado;
- ações com credencial roubada **em outra** conta sua sem trilha;
- o motivo.

Por isso ele se soma ao registro da [aplicação](/conceitos/logs-que-ajudam-no-dia-do-ataque) e do sistema.

> [!nao] Uma linha de mentira
>
> O evento é inventado, no formato do CloudTrail. A corrente é uma demonstração, e a validação real se faz com `aws cloudtrail validate-logs`.

> [!atencao] Teste a linha mais triste
>
> Pergunte hoje: “quem leu a planilha de matrículas ontem?”. Se ninguém souber responder, você descobriu qual registro ligar primeiro.

## Fontes

- [AWS: o que é o CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html)
- [AWS: validar a integridade](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html)
- [Google Cloud: Cloud Audit Logs](https://cloud.google.com/logging/docs/audit)
