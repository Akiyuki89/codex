> [!definicao]
>
> O **S3 Object Lock** prende uma versão de um arquivo até uma data. Até lá, ninguém a apaga nem a altera. É o modelo *WORM* (grava uma vez, lê quantas quiser), pedido por leis de guarda de documentos e usado como última defesa contra sequestro de dados.

> [!analogia] A cápsula do tempo
>
> A turma de 2027 enterra uma caixa com cartas, para abrir em 2037. O cimento é por cima, e a data fica gravada. Em 2030 alguém se arrepende do que escreveu, e **não dá**. Nem o diretor abre. Ele pode enterrar **outra** caixa ao lado. Por isso, antes do cimento, todo mundo relê a carta.

```animacao
capsula-do-tempo-aws
```

## Dois modos

| | Governança | Conformidade |
| --- | --- | --- |
| Nome | `GOVERNANCE` | `COMPLIANCE` |
| Quem consegue apagar antes | quem tem `s3:BypassGovernanceRetention`, pedindo de propósito | **ninguém**, nem a conta raiz |
| Encurtar o prazo | com a mesma permissão | não |
| Esticar o prazo | sim | sim |
| Para quê | proteger contra engano, e **testar** | exigência de lei, e backup contra invasor |

No modo de conformidade, a única saída antes do prazo é **encerrar a conta da AWS**. Isso é literal.

Há ainda a **retenção legal** (*legal hold*): um interruptor sem data. Ligou, trava. Desligou, destrava. Serve para "não apague nada deste cliente enquanto o processo correr".

## Testar sem se arrepender

```bash trava.sh
aws s3api create-bucket --bucket quitanda-notas-fiscais --object-lock-enabled-for-bucket \
  --create-bucket-configuration LocationConstraint=sa-east-1 > /dev/null

V=$(aws s3api put-object --bucket quitanda-notas-fiscais --key notas/881.xml --body 881.xml \
  --object-lock-mode COMPLIANCE --object-lock-retain-until-date 2032-01-31T00:00:00Z \
  --query VersionId --output text)

echo "1. apagar a versão:"
aws s3api delete-object --bucket quitanda-notas-fiscais --key notas/881.xml --version-id $V

echo "2. encurtar o prazo:"
aws s3api put-object-retention --bucket quitanda-notas-fiscais --key notas/881.xml \
  --version-id $V --retention Mode=COMPLIANCE,RetainUntilDate=2027-02-01T00:00:00Z

echo "3. esticar o prazo:"
aws s3api put-object-retention --bucket quitanda-notas-fiscais --key notas/881.xml \
  --version-id $V --retention Mode=COMPLIANCE,RetainUntilDate=2033-01-31T00:00:00Z && echo aceito

echo "4. apagar sem dizer a versão:"
aws s3api delete-object --bucket quitanda-notas-fiscais --key notas/881.xml --query DeleteMarker
```

```text saída

aws: [ERROR]: argument of type 'NoneType' is not a container or iterable
1. apagar a versão:

aws: [ERROR]: An error occurred (AccessDenied) when calling the DeleteObject operation: Access Denied because object protected by object lock.
2. encurtar o prazo:

aws: [ERROR]: An error occurred (AccessDenied) when calling the PutObjectRetention operation: Access Denied because object protected by object lock.
3. esticar o prazo:
aceito
4. apagar sem dizer a versão:
true
```

(De um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).) O quarto pedido assusta: **foi aceito**. Ele só pôs uma marca de exclusão por cima, e o conteúdo travado continua embaixo:

```text O que restou
notas/881.xml	8
notas/881.xml	8
notas/881.xml	8
```

Ou seja: a trava protege a **versão**, e não o nome. Um invasor consegue esconder os arquivos ou gravar lixo por cima. Não consegue destruir o que estava lá. Para recuperar, [tire a marca](/conceitos/versionamento-e-protecao-contra-exclusao-no-s3).

## Trava automática no bucket

Marcar arquivo por arquivo dá margem a esquecer. Uma regra padrão cobre tudo o que chegar:

```bash
aws s3api put-object-lock-configuration --bucket quitanda-notas-fiscais \
  --object-lock-configuration '{
    "ObjectLockEnabled": "Enabled",
    "Rule": { "DefaultRetention": { "Mode": "GOVERNANCE", "Days": 30 } }
  }'
```

Vale para os **novos**. Quem já estava lá continua sem trava, e se resolve com uma [operação em lote](/conceitos/inventario-storage-lens-e-operacoes-em-lote-no-s3). O Object Lock exige versionamento e, depois de ligado, não se desliga nem ele nem as versões.

Para evitar o erro de digitar 2072 no lugar de 2027, a política do bucket pode impor um máximo, com a condição `s3:object-lock-remaining-retention-days`.

## Quando o prazo ainda não se sabe

"Guardar por cinco anos **depois que o contrato acabar**": qual é a data? Para isso existe a **retenção variável**. Você liga uma espera (*event hold*) com uma duração. Enquanto ela estiver ligada, o arquivo fica preso. No dia em que você a solta, o S3 soma a duração e fixa a data.

## Um caminho seguro

**Da dúvida ao cimento**

```fluxo
Semana 1 | GOVERNANCE com 1 dia, em um bucket de teste
Semana 2 | GOVERNANCE com 30 dias, nos backups de verdade
Mês 2 | confira o custo e o que a equipe tentou apagar
Mês 3 | COMPLIANCE, com o prazo da lei, só onde é preciso
```

Junte a cada regra um [ciclo de vida](/conceitos/classes-de-armazenamento-e-ciclo-de-vida-no-s3) que apague as versões **depois** do prazo. Ele não fura a trava: espera. Sem ele, os arquivos ficam para sempre, pagos.

Contra um invasor, o desenho completo põe o bucket travado em **outra conta**, com a [replicação](/conceitos/replicacao-e-eventos-do-s3) levando os arquivos para lá.

## Precisa disto?

```ramos
Qual é o medo?
Alguém apaga sem querer -> Versionamento resolve
Um programa com defeito apaga em massa -> Versionamento, sem DeleteObjectVersion para o programa
Um invasor com a senha do administrador -> Object Lock em conformidade, em outra conta
A lei exige prova de que não foi alterado -> Object Lock em conformidade
```

E a LGPD? Um arquivo travado com dados de uma pessoa **não pode ser apagado** se ela pedir. Separe em outro bucket o que tem prazo legal de guarda, e converse com quem cuida do jurídico antes de travar cadastro de cliente.

> [!atencao] Um zero a mais custa uma década
>
> Um teste com 10 TB, modo de conformidade e prazo de 10 anos vira uma conta que ninguém cancela: nem você, nem o suporte da AWS. Use **governança** e **um dia** em tudo o que for teste. Releia a data em voz alta antes de rodar.
