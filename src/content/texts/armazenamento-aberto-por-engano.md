> [!definicao]
>
> **Armazenamento aberto** é um espaço de arquivos na nuvem (*bucket*, contêiner de blobs) que qualquer pessoa da internet consegue ler, e às vezes escrever, sem se identificar.

> [!analogia] A mesa da feira na calçada
>
> O dono arrumou as frutas na calçada, para o freguês ver. Certo. Na hora de guardar, faltou espaço dentro, e ele deixou ali também o **caderno do fiado**. Ninguém roubou. Quem passou, leu. E um rapaz com câmera passa por todas as calçadas, todos os dias.

```animacao
caderno-na-calcada
```

## Quatro jeitos de abrir

1. **Política** que permite a todos: `"Principal": "*"`.
2. **Lista de controle** antiga (ACL), objeto por objeto.
3. **Link assinado** com validade longa, repassado ou publicado.
4. **Outro caminho**: uma CDN ou um site na frente, que lê o que não devia.

Há um quinto, de parentesco próximo: permitir “qualquer usuário **autenticado**” do provedor. Parece restrito. Qualquer pessoa cria uma conta em cinco minutos.

## A trava

Na AWS, o *Block Public Access* anula os dois primeiros, mesmo que alguém escreva a política errada. Buckets novos nascem com ele ligado desde 2023. Ligue também na **conta**. Desde novembro de 2025, dá para impor na **organização** inteira. No Azure, o equivalente é proibir o acesso anônimo na conta de armazenamento. No Google Cloud, a prevenção de acesso público.

Quando os níveis discordam, vale o mais restritivo:

```py baldes.py
import json

def exposto(b, trava_conta):
    return (b["politica_todos"] or b["acl_todos"]) and not (b["trava"] or trava_conta)

for ligada in (False, True):
    print("trava da conta", "LIGADA" if ligada else "desligada")
    for b in json.load(open("baldes.json")):
        n = []
        if exposto(b, ligada):
            n.append("PÚBLICO" + (" COM DADOS PESSOAIS" if b["dados"] == "pessoais" else ""))
        elif b["politica_todos"] or b["acl_todos"]:
            n.append("a trava segurou uma regra errada: corrija a regra")
        if b.get("link_dias", 0) > 7:
            n.append(f"link válido por {b['link_dias']} dias")
        if n:
            print(f"   {b['nome']:<14}{'; '.join(n)}")
```

O resultado:

```text saída
trava da conta desligada
   site-publico  PÚBLICO
   fotos-alunos  a trava segurou uma regra errada: corrija a regra
   copias-bd     PÚBLICO COM DADOS PESSOAIS
   relatorios    link válido por 365 dias
trava da conta LIGADA
   site-publico  a trava segurou uma regra errada: corrija a regra
   fotos-alunos  a trava segurou uma regra errada: corrija a regra
   copias-bd     a trava segurou uma regra errada: corrija a regra
   relatorios    link válido por 365 dias
```

Com a trava da conta, o site público também saiu do ar. Por isso o próximo passo vem **antes** dela.

E a trava **não** vê o link de um ano. Ele não é acesso público: é um ingresso ao portador.

## Mostrar algo ao mundo, do jeito certo

**Uma foto pública**

```fluxo
O bucket continua fechado, com a trava ligada
Uma CDN tem permissão para ler SÓ aquela pasta
A página aponta para a CDN
Arquivos pessoais moram em OUTRO bucket
```

E para uma pessoa específica:

- o portal confere se ela pode ver;
- gera um link **assinado**, válido por minutos;
- entrega o link, sem guardá-lo.

Foto de aluno é dado pessoal, e de criança. “O endereço é difícil de adivinhar” não é controle de acesso.

## Aberto para escrever

Menos falado e pior. Alguém troca o arquivo `app.js` que o seu site carrega, e todos os visitantes executam o dele. Ou enche o bucket, e a conta é sua. Também há o bucket **abandonado**: o nome continua citado em um programa seu, outra pessoa o registra, e passa a responder no seu lugar. Apague a citação antes do bucket.

## Perceber

- [ ] Relatório diário de tudo o que é público. A lista certa costuma ter um ou dois itens.
- [ ] Alerta quando a trava for **desligada**.
- [ ] Registro de leitura de objetos nos buckets com dados pessoais. Não vem ligado e tem custo.
- [ ] Versões antigas guardadas, contra troca e exclusão.

De fora, sem credencial, confira o seu próprio endereço:

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://exemplo-da-sua-cdn.example/foto.jpg
```

O bucket, direto, deve responder **403**.

## Se estava aberto

**A gaveta na rua**

```fluxo
Fechar, anotando a hora
Guardar os registros antes que vençam
Descobrir desde quando, e quem leu
Avaliar com a encarregada de dados
Comunicar, se houver risco às pessoas
```

Sem o registro de leitura, a resposta para “quem leu?” é “não sabemos”. A avaliação precisa supor o pior, e a [comunicação à ANPD](/conceitos/comunicar-a-anpd) tem prazo curto.

> [!nao] Quatro baldes inventados
>
> Nenhuma conta foi usada. As regras da trava seguem a documentação da AWS, em versão reduzida. O `curl` é um modelo e não foi executado.

> [!atencao] Dois buckets
>
> Se guardar uma ideia só: público e privado **nunca** no mesmo bucket. Com essa separação, quase todo engano vira um susto pequeno.

## Fontes

- [AWS: bloquear acesso público](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html)
- [AWS: trava em nível de organização](https://aws.amazon.com/about-aws/whats-new/2025/11/amazon-s3-block-public-access-organization-level-enforcement/)
- [Microsoft: impedir acesso anônimo a blobs](https://learn.microsoft.com/en-us/azure/storage/blobs/anonymous-read-access-prevent)
