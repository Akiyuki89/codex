> [!definicao]
>
> Um **Vault ID** é uma **etiqueta** para a senha do cofre. Com ela, o mesmo projeto usa senhas diferentes: uma para teste, outra para produção. **Rotacionar** é trocar: a senha do cofre, os segredos lá dentro, ou os dois.

> [!analogia] O molho de chaves etiquetado
>
> Num prédio, cada chave tem uma plaquinha: “portaria”, “caixa d'água”, “cofre”. O estagiário recebe só a da portaria. Se alguém perde uma chave, troca-se **aquela** fechadura, e não o prédio inteiro.

```animacao
molho-de-chaves-ansible
```

## Uma senha por ambiente

```bash
echo 'chave-de-teste' > .senha-teste
echo 'chave-de-producao' > .senha-producao
chmod 600 .senha-*

mkdir -p segredos
echo 'token: abc-teste' > segredos/teste.yml
echo 'token: xyz-producao' > segredos/producao.yml

ansible-vault encrypt --vault-id teste@.senha-teste segredos/teste.yml
ansible-vault encrypt --vault-id producao@.senha-producao segredos/producao.yml
head -1 segredos/*.yml
```

```text
Encryption successful
Encryption successful
==> segredos/producao.yml <==
$ANSIBLE_VAULT;1.2;AES256;producao

==> segredos/teste.yml <==
$ANSIBLE_VAULT;1.2;AES256;teste
```

A etiqueta aparece na primeira linha do arquivo, aberta. Ela diz **qual chave** pedir, e não a chave.

O formato é `etiqueta@origem`:

| Origem | A senha vem de |
| --- | --- |
| `teste@.senha-teste` | Um arquivo |
| `teste@prompt` | Uma pergunta na tela |
| `teste@busca-client.py` | Um programa que você escreve |

Para rodar, passe as que você tem, ou deixe a lista no `ansible.cfg`:

```ini
[defaults]
vault_identity_list = teste@.senha-teste, producao@.senha-producao
```

## A senha que não fica no disco

Se o arquivo da senha for **executável**, o Ansible o **roda** e usa o que ele imprimir. Assim, a senha vem de um gerenciador de segredos:

```bash senha-do-cofre.sh
#!/bin/bash
# troque a linha abaixo pelo seu gerenciador, por exemplo:
#   aws secretsmanager get-secret-value --secret-id ansible/vault \
#     --query SecretString --output text
printf '%s' "$COFRE_DA_EQUIPE"
```

```bash
export COFRE_DA_EQUIPE=chave-de-teste
ansible-vault view --vault-password-file ./senha-do-cofre.sh segredos/teste.yml
```

```text
token: abc-teste
```

Quem perde o acesso ao gerenciador perde o acesso ao cofre na mesma hora, sem que ninguém precise trocar arquivo.

Para o script atender a várias etiquetas, o nome dele precisa terminar em `-client`, como `busca-client.py`. O Ansible então o chama com `--vault-id` e o nome da etiqueta. No CI, o mesmo script lê a variável secreta da [esteira](/conceitos/pipeline-do-ansible).

## Trocar a fechadura

```bash
echo 'chave-nova' > .senha-nova && chmod 600 .senha-nova
ansible-vault rekey --vault-id teste@.senha-teste \
  --new-vault-id teste@.senha-nova segredos/teste.yml
ansible-vault view --vault-id teste@.senha-nova segredos/teste.yml
```

```text
Rekey successful
token: abc-teste
```

Com a chave antiga, agora não abre:

```bash
ansible-vault view --vault-id teste@.senha-teste segredos/teste.yml
```

```text
[ERROR]: Failed to view 'segredos/teste.yml': Decryption failed (no vault secrets were found that
could decrypt).
```

## Trocar a fechadura não troca o tesouro

O `rekey` muda a senha **do cofre**. Quem já tinha a chave antiga pode ter lido a senha do banco, e ela continua a mesma. A versão antiga do arquivo também continua no histórico do Git, e abre com a chave antiga.

Saiu alguém da equipe? São **duas** trocas:

**Quando alguém sai**

```fluxo
Troque os segredos de verdade: a senha do banco, os tokens
Grave os valores novos com ansible-vault edit
Troque a senha do cofre com rekey
Rode a receita, para os servidores receberem os valores novos
Confira que o valor antigo parou de funcionar
```

## Trocar a senha do banco sem derrubar a loja

Se você troca a senha no banco e só depois no aplicativo, há um intervalo em que nada conecta. A saída é ter **dois usuários**, que se revezam:

1. O aplicativo usa `loja_a`. Crie `loja_b` com a senha nova.
2. Aponte o aplicativo para `loja_b`, [aos poucos](/conceitos/rolling-update-com-ansible).
3. Quando ninguém mais usar `loja_a`, troque a senha dela.

Na próxima vez, os papéis se invertem.

> [!sim] Troque antes de precisar
>
> Marque uma data, a cada três ou seis meses, e siga a receita acima. Quem treina com calma não descobre o passo que falta no dia do vazamento.

> [!atencao] Quando o Vault fica pequeno
>
> Senha que muda sozinha a cada hora, registro de quem leu o quê, acesso por pessoa: isso o Ansible Vault não faz. Aí é hora de um [cofre externo](/conceitos/segredos-fora-dos-logs), que o Ansible consulta na hora de rodar.
